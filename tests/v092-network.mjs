import {art} from '../src/ui/sheets.ts'
// A loopback site in a fresh browser profile. No production credentials or network.
import assert from 'node:assert/strict'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {mkdtemp,mkdir,writeFile,readFile} from 'node:fs/promises'
import {resolve} from 'node:path'
import {tmpdir} from 'node:os'
import {launch,tap,readScenes,enrollAtMap} from './browser.mjs'
import {boardRead} from './voyage-state.mjs'
const version=JSON.parse(await readFile('package.json','utf8')).version
const slow=process.argv.includes('--slow')
const cycle=process.argv.includes('--cycle')
const diagnostic=slow||cycle||process.argv.includes('--trace')
const dir=resolve('artifacts/v100/network-'+version+(cycle?'-cycle':slow?'-slow':diagnostic?'-trace':''))
await mkdir(dir,{recursive:true})
const child=spawn(process.execPath,[...(diagnostic?['--import','./tests/v100-network-trace.mjs']:[]),'dist/accounts.mjs'],{windowsHide:true,env:{...process.env,
 MIST_DATA:await mkdtemp(resolve(tmpdir(),'mist-v092-')),MIST_ORIGIN:'',MIST_WEB:resolve('dist/public-game'),MIST_BASE_PATH:'/game/',PORT:'0'}})
child.stderr.on('data',v=>console.error(v.toString().slice(0,90)))
let browser
const data=[]
try{
 const url=String((await once(child.stdout,'data',{signal:AbortSignal.timeout(20000)}))[0]).trim()
 assert(url.startsWith('http://127.0.0.1:')&&url.endsWith('/game/'))
 browser=await launch()
 for(const [name,w,h,bps,latency] of cycle?[['switch',360,740,500000,120]]:slow?[['slow',360,740,200000,200]]:[['desktop',1366,768,1500000,40],['touch',360,740,500000,120]]){
  for(let trial=cycle?3:1;trial<=3;trial++){
   const touch=name!=='desktop'
   const ctx=await browser.newContext({viewport:{width:w,height:h},hasTouch:touch,isMobile:touch,reducedMotion:'reduce'})
   const p=await ctx.newPage()
   const errors=[]
   p.on('pageerror',e=>errors.push(e.message))
   p.on('response',r=>{if(r.status()>=500)errors.push('HTTP '+r.status())})
   p.useTouch=touch
   p.setDefaultTimeout(40000)
   const cdp=await ctx.newCDPSession(p)
   if(slow)await cdp.send('Emulation.setCPUThrottlingRate',{rate:4})
   await cdp.send('Network.enable')
   await cdp.send('Network.emulateNetworkConditions',{offline:false,latency,downloadThroughput:bps,uploadThroughput:200000})
   const guest=p.locator('#crew:not(.busy) button[data-act="guest"]:enabled')
   const start=p.locator('button[data-action="start"]:enabled')
   const enter=async()=>{
     await guest.waitFor()
     if(touch)await guest.tap()
     else await guest.click()
   }
   for(const cold of [true,false]){
     const begin=Date.now()
     if(cold)await p.goto(url,{waitUntil:'commit'})
     else await p.reload({waitUntil:'commit'})
     await guest.waitFor()
     const entrance=Date.now()-begin
     await enter()
     await start.waitFor()
     const playable=Date.now()-begin
     assert.ok((await p.title()).includes('V'+version))
     const transfer=await p.evaluate(()=>{
       const rows=performance.getEntriesByType('resource').filter(r=>/\/(identity\.js|game-[a-f0-9]+\.js|lessons-[a-f0-9]+\.json)(\?|$)/.test(r.name))
       return {files:rows.length,backup:rows.filter(r=>r.name.includes('resume=')).length,
         encoded:rows.reduce((n,r)=>n+r.encodedBodySize,0),wire:rows.reduce((n,r)=>n+r.transferSize,0)}
     })
     const q={name,trial,bps,latency,cold,entrance,playable,...transfer}
     data.push(q)
     console.log('OPEN',JSON.stringify(q))
     await p.waitForFunction(()=>navigator.serviceWorker?.controller!=null,null,{timeout:90000})
     const keys=await p.evaluate(async()=>Promise.all((await caches.keys()).filter(k=>k.startsWith('mist-shell-')).map(async k=>(await (await caches.open(k)).keys()).map(r=>r.url))).then(x=>x.flat()))
     assert.equal(keys.length,art.length+6)
     assert(keys.every(v=>v.startsWith(url)&&!v.includes('/api/')))
   }
   // The third pair also exercises offline reload of an unanswered task.
   if(trial===3){
     for(const id of ['start','adopt-F02','keep-book','dest-1-1','charge'])await tap(p,id)
     const read=()=>boardRead(p,'personal-v1/island')
     const before=await read()
     assert.ok(before.activity.issued)
     await ctx.setOffline(true)
     await p.reload({waitUntil:'commit'})
     await enter()
     await readScenes(p)
     await p.locator('[data-action=option-A]:enabled').waitFor()
     await p.setViewportSize({width:h,height:w});await p.waitForTimeout(300)
     assert.deepEqual((await read()).activity,before.activity)
     await p.setViewportSize({width:w,height:h});await p.waitForTimeout(300)
     await p.screenshot({path:resolve(dir,name+'-offline.png')})
     await tap(p,'option-A',540)
     const after=await read()
     assert.equal(after.rev,before.rev+1)
     await ctx.setOffline(false)
     await p.reload({waitUntil:'commit'})
     await enter()
     await p.waitForSelector('[data-action=pause]')
     assert.deepEqual((await read()).study,after.study)
     assert.deepEqual((await read()).activity,after.activity)
     console.log('PASS guest offline reload, rotate, answer, saved once, reconnect',name)
     if(cycle){
       for(const wait of [0,50,100,120,1,4,8,16,24,120,150,300]){
         console.log('reconnect delay',wait)
         await ctx.setOffline(true)
         await p.waitForFunction(()=>!navigator.onLine)
         await ctx.setOffline(false)
         if(wait)await p.waitForTimeout(wait)
         await p.reload({waitUntil:'commit'})
         await enter()
         await p.waitForSelector('[data-action=pause]')
         assert.deepEqual((await read()).study,after.study)
         assert.deepEqual((await read()).activity,after.activity)
       }
       console.log('PASS 12 rapid reconnect and refresh cycles')
     }
   }
   const probe=await ctx.request.get(url+'healthz')
   assert.deepEqual(await probe.json(),{ok:true,version})
   assert.deepEqual(errors,[])
   await ctx.close()
  }
 }
}finally{
 await writeFile(resolve(dir,'timings.json'),JSON.stringify(data,null,2))
 await browser?.close()
 child.kill()
}
