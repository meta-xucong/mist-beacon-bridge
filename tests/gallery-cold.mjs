// One private Chrome profile per visit. No accounts, gameplay writes or public scores.
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {performance} from 'node:perf_hooks'

const args=process.argv.slice(2)
const count=Number(args.find(x=>x.startsWith('--runs='))?.slice(7)||3)
const mbps=Number(args.find(x=>x.startsWith('--mbps='))?.slice(7)||0)
const direct=args.includes('--direct')
assert(args.includes('--live')&&Number.isInteger(count)&&count>=1&&count<=30&&[0,1,4].includes(mbps),
  'Use --live [--runs=3] [--direct] [--mbps=1|4] [--phone]')
const home='https://case.aiself.vip/'
const previews=new Set(['/ai-business/cover.webp','/mist-beacon/preview560.webp',
  '/mist-beacon/preview960.webp','/ai-campus/case-cover.webp'])
const screens=args.includes('--phone')?[[360,661]]:[[360,661],[771,221],[1366,768]]
const records=[]
for(let i=0;i<count;i++){
  const [width,height]=screens[i%screens.length]
  const mobile=width<1000
  const b=await chromium.launch({channel:'chrome',headless:true,args:direct?['--no-proxy-server']:[]})
  const row={run:i+1,width,height,direct,mbps,retries:0,errors:[]}
  try{
    const p=await b.newPage({viewport:{width,height},isMobile:mobile,hasTouch:mobile,reducedMotion:'reduce'})
    p.setDefaultTimeout(55000)
    if(mbps){
      const cdp=await p.context().newCDPSession(p)
      await cdp.send('Network.enable')
      await cdp.send('Network.emulateNetworkConditions',{offline:false,latency:120,downloadThroughput:mbps*125000,uploadThroughput:200000})
      await cdp.send('Emulation.setCPUThrottlingRate',{rate:4})
    }
    const stamp=()=>Math.round(performance.now()-t)
    const tap=async locator=>mobile?locator.tap():locator.click()
    const requests=[]
    p.on('pageerror',e=>row.errors.push(e.name))
    p.on('request',r=>{
      if(!r.url().startsWith(home))return
      if(r.url()===home+'game/')row.nav=stamp()
      if(r.url().endsWith('?resume=1'))row.retries++
      requests.push({path:new URL(r.url()).pathname,kind:r.resourceType(),method:r.method()})
    })
    p.on('requestfailed',r=>{
      const reason=r.failure()?.errorText
      if(reason!=='net::ERR_ABORTED')row.errors.push(reason+' '+new URL(r.url()).pathname)
    })
    p.on('response',r=>{
      if(r.status()>=400)row.errors.push(r.status()+' '+new URL(r.url()).pathname)
    })
    const t=performance.now()
    await p.goto(home,{waitUntil:'commit'})
    const link=p.locator('.beacon-start[href="/game/"]')
    await link.waitFor()
    await p.waitForFunction(()=>getComputedStyle(document.querySelector('.beacon-start')).display==='flex')
    row.visible=stamp()
    const box=await link.boundingBox()
    assert(box&&box.y>=0&&box.y+box.height<=height+1,'Start link out of frame')
    assert.equal(requests[0]?.path,'/')
    // An eager <img> shares the navigation connection even if its card is off screen.
    // Only the gallery's deferred preview fetches may run while the player is here.
    const checkEntrance=()=>{
      for(const {path,kind,method} of requests.slice(1)){
        if(path==='/game/')break
        assert(previews.has(path)&&kind==='fetch'&&method==='GET',`Unexpected gallery request ${kind} ${path}`)
      }
    }
    checkEntrance()
    await tap(link)
    await p.waitForURL(home+'game/',{waitUntil:'commit'})
    row.arrived=stamp()
    checkEntrance()
    row.transition=row.arrived-row.nav
    await tap(p.locator('[data-act=guest]'))
    row.guest=stamp()
    await tap(p.locator('[data-action=start]'))
    row.play=stamp()
    await p.locator('[data-action=adopt-F01]').waitFor()
    row.pick=stamp()
    assert.equal(requests.filter(r=>r.path==='/game/').length,1)
    assert(row.retries<=3,'Too many recovery attempts')
  }catch(e){row.errors.push(e.message.split('\n')[0].slice(0,100))}
  finally{await b.close()}
  records.push(row)
  console.log(JSON.stringify(row))
}
const summary={count,failed:records.filter(r=>r.errors.length||!r.pick).length,slow:records.filter(r=>r.play>=20000).length}
for(const key of ['visible','transition','guest','play']){
  const ms=records.map(r=>r[key]).filter(Number.isFinite).sort((a,b)=>a-b)
  if(!ms.length)continue
  const middle=(ms[Math.floor((ms.length-1)/2)]+ms[Math.floor(ms.length/2)])/2
  summary[key]={median:middle,p95:ms[Math.ceil(ms.length*.95)-1],max:ms.at(-1)}
}
console.log(JSON.stringify(summary))
if(summary.failed||summary.slow)process.exitCode=1
