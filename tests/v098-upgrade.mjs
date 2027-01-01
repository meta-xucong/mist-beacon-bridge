import {readFileSync} from 'node:fs'
// Exercise real cache installation and a same-origin release switch. Both
// server instances listen on the same loopback port with disposable databases.
import assert from 'node:assert/strict'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {mkdtemp} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {resolve} from 'node:path'
import {launch,tap} from './browser.mjs'
import {boardRead} from './voyage-state.mjs'
const browser=await launch(),previous=process.argv[2]
let child,port='0'
async function start(dir){
  const env={...process.env,MIST_BASE_PATH:'/game/',MIST_ORIGIN:'',PORT:port,
    MIST_DATA:await mkdtemp(resolve(tmpdir(),'mist-98-')),MIST_WEB:resolve(dir,'dist/public-game')}
  child=spawn(process.execPath,['--import',new URL('./v098-origin.mjs',import.meta.url).href,
    resolve(dir,'dist/accounts.mjs')],{env,windowsHide:true,stdio:['ignore','pipe','pipe','ipc']})
  const address=String((await once(child.stdout,'data',{signal:AbortSignal.timeout(20000)}))[0]).trim()
  assert(address.startsWith('http://127.0.0.1:'))
  port=new URL(address).port
  return address
}
async function simulate(mode){
  const answer=once(child,'message',{signal:AbortSignal.timeout(3000)})
  child.send(mode)
  assert.equal((await answer)[0],mode)
}
try{
 const url=await start(previous||'.')
 const p=await browser.newPage({viewport:{width:360,height:740},hasTouch:true,isMobile:true,reducedMotion:'reduce'})
 p.setDefaultTimeout(22000)
 const errors=[]
 p.on('pageerror',error=>errors.push(error.message))
 p.useTouch=true
 const read=()=>boardRead(p,'personal-v1/island')
 const guest=async()=>{
   await p.locator('#crew:not(.busy) [data-act=guest]').tap()
   await p.waitForSelector('[data-action=pause]')
 }
 const cache=async(version,dir)=>{
   const manifest=JSON.parse(readFileSync(resolve(dir,'dist/public-game/manifest.json'),'utf8'))
   const webp=Object.keys(manifest).filter(name=>name.endsWith('.webp'))
   const images=Object.keys(manifest).filter(name=>/\.(png|jpg)$/.test(name))
   assert.equal(images.length,webp.length)
   const fixed=['','identity.js','identity.css',...Object.keys(manifest).filter(name=>!name.endsWith('index.html')&&!/\.(webp|png|jpg)$/.test(name))]
   const expected=[webp,images].map(files=>[...files,...fixed].sort())
   const until=Date.now()+24000
   while(Date.now()<until){
    const done=await p.evaluate(async ([v,lists])=>navigator.serviceWorker.controller?.state==='activated'&&
     (await caches.keys()).filter(k=>k.startsWith('mist-shell-')).length===1&&
     (await Promise.all((await caches.keys()).filter(k=>k.startsWith('mist-shell-')).map(async k=>{
       const c=await caches.open(k),r=await c.match(location.href)
       const files=(await c.keys()).map(req=>req.url.startsWith(location.href)?req.url.slice(location.href.length):req.url).sort()
       return r&&lists.some(list=>JSON.stringify(list)===JSON.stringify(files))&&(await r.text()).includes('V'+v+' ')
     }))).some(Boolean),[version,expected])
    if(done)return
    await p.waitForTimeout(100)
   }
   throw Error('No activated cache for '+version)
 }
 await p.goto(url)
 await guest()
 for(const id of ['start','adopt-F02','keep-book','dest-1-1','charge'])await tap(p,id)
 const before=await read()
 assert(before.activity.issued)
 const oldVersion=JSON.parse(readFileSync(resolve(previous||'.','package.json'),'utf8')).version
 await cache(oldVersion,previous||'.')
 if(previous){
   const exit=once(child,'exit');child.kill();await exit
   assert.equal(await start('.'),url)
   await p.reload()
   await guest()
   assert.match(await p.title(),/V0\.99\.12/)
   await cache('0.99.12','.')
   assert.deepEqual((await read()).activity,before.activity)
   console.log('PASS '+oldVersion+' -> 0.99.12, original question survives same-origin upgrade')
 }
 console.log('Active cache',await p.evaluate(async()=>[(await caches.keys()).filter(k=>k.startsWith('mist-shell-')),navigator.serviceWorker.controller.state]))
 await simulate('hang')
 const t=Date.now()
 const landing=await p.reload({waitUntil:'commit'})
 console.log('Landing',landing.status(),landing.fromServiceWorker(),Date.now()-t)
 await guest()
 const elapsed=Date.now()-t
 assert(elapsed>=2200&&elapsed<9000)
 console.log('PASS hung navigation to cached game',elapsed,'ms')
 await simulate('down')
 await p.reload()
 await guest()
 assert.deepEqual((await read()).activity,before.activity)
 await tap(p,'option-B',770)
 const answered=await read()
 assert.equal(answered.rev,before.rev+1)
 await simulate('up')
 await p.reload()
 await guest()
 assert.deepEqual((await read()).activity,answered.activity)
 assert.deepEqual((await read()).study,answered.study)
 console.log('PASS origin unavailable, one answer, restoration and reconnect')
 const repaired=p.waitForResponse(r=>r.url().includes('lessons-')&&r.url().endsWith('?resume=1')&&r.ok())
 await p.evaluate(async()=>{
   const name=(await caches.keys()).find(k=>k.startsWith('mist-shell-'))
   const c=await caches.open(name)
   const request=(await c.keys()).find(r=>r.url.includes('/lessons-'))
   await c.put(request,new Response('wrong size'))
 })
 await p.reload()
 await guest()
 await repaired
 assert.deepEqual((await read()).activity,answered.activity)
 assert.deepEqual(errors,[])
 console.log('PASS damaged cached course recovered by verified static retry')
 await simulate('down')
 await p.reload()
 await guest()
 assert.deepEqual((await read()).activity,answered.activity)
 assert.deepEqual((await read()).study,answered.study)
 console.log('PASS repaired course retained for subsequent offline start')
}finally{
 child?.kill()
 await browser.close()
}
