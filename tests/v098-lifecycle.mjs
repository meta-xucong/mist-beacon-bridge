// Run against the static edition in isolated, disposable browser profiles.
import assert from 'node:assert/strict'
import {readdir,mkdir} from 'node:fs/promises'
import {resolve} from 'node:path'
import {webkit,firefox,chromium} from 'playwright'
import {launch,tap} from './browser.mjs'
import {boardRead} from './voyage-state.mjs'

const root=process.argv[2],engine=process.argv[3]||'chrome'
const files=new Set(await readdir(root)),base='https://mist.test/play/'
const out=resolve(process.argv.includes('--v099')?'artifacts/v099':'artifacts/v098',engine)
await mkdir(out,{recursive:true})
const history=process.argv.includes('--bfcache')
const browser=await (history?chromium.launch({channel:'chrome',ignoreDefaultArgs:['--disable-back-forward-cache']}):engine==='chrome'?launch():({webkit,firefox})[engine].launch())
try{
 const p=await browser.newPage({viewport:{width:360,height:740},hasTouch:!process.argv.includes('--mouse'),
   ...(engine==='firefox'?{}:{isMobile:true}),deviceScaleFactor:3,reducedMotion:'reduce'})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.setDefaultTimeout(16000)
 p.useTouch=!process.argv.includes('--mouse')
 await p.route('**/*',async route=>{
   const url=route.request().url(),file=url.slice(base.length).split('?')[0]||'index.html'
   if(url===base+'away')return route.fulfill({contentType:'text/html',body:'<title>Other page</title>'})
   if(!url.startsWith(base)||!files.has(file))return route.abort()
   await route.fulfill({path:resolve(root,file)})
 })
 await p.addInitScript(legacy=>{
   window.audit={starts:0,stops:0,db:[],quota:0}
   if(legacy){
     delete Object.hasOwn
     delete Array.prototype.at
     delete String.prototype.at
     delete String.prototype.replaceAll
     delete HTMLImageElement.prototype.decode
     delete Crypto.prototype.randomUUID
     if(window.speechSynthesis)window.speechSynthesis.cancel=()=>{throw Error('speech unavailable')}
   }
   const audio=window.AudioContext||window.webkitAudioContext
   audit.audio=!!audio
   if(audio){
     const suspend=audio.prototype.suspend,resume=audio.prototype.resume
     audio.prototype.suspend=function(){audit.stops++;return suspend.call(this)}
     audio.prototype.resume=function(){audit.starts++;return resume.call(this)}
   }
   window.audit.events=[]
   for(const name of ['pointerdown','lostpointercapture','pointerup','pointercancel','click'])document.addEventListener(name,e=>audit.events.push([e.type,e.target?.id,e.isPrimary,e.clientX,e.clientY]),true)
   const open=IDBFactory.prototype.open,write=IDBObjectStore.prototype.put
   IDBFactory.prototype.open=function(...args){
     const req=open.apply(this,args)
     req.addEventListener('success',()=>{audit.db.push(req.result)})
     return req
   }
   IDBObjectStore.prototype.put=function(...args){
     if(window.noSpace&&args[1]==='personal-v1/island'){
       audit.quota++
       throw new DOMException('test quota','QuotaExceededError')
     }
     return write.apply(this,args)
   }
 },engine==='chrome')
 await p.goto(base)
 const read=()=>boardRead(p,'personal-v1/island')
 const option=p.locator('[data-action=option-B]:enabled')
 const snap=name=>p.screenshot({path:resolve(out,name+'.png'),scale:'css'})
 await p.waitForSelector('[data-action=start]')
 console.log(engine,browser.version(),'start',await p.title())
 try{
   for(const id of ['start','adopt-F02','keep-book','dest-1-1','charge'])await tap(p,id,520)
 }catch(e){
   await snap('stuck')
   console.log('input',errors,await p.evaluate(()=>[audit.events.slice(-5),document.querySelector('#status').textContent.slice(0,90)]))
   throw e
 }
 await option.waitFor()
 const before=await read()
 assert(before.activity.issued)
 await snap('quiz')
 const box=await option.boundingBox()
 await p.mouse.move(box.x+box.width/2,box.y+box.height/2)
 await p.mouse.down()
 if(history){
   await p.evaluate(()=>{
     window.transitions=[]
     for(const k of ['pagehide','visibilitychange','freeze','resume','pageshow']){
       window.addEventListener(k,e=>window.transitions.push([k,document.visibilityState,e.persisted]),true)
     }
   })
   await p.goto(base+'away')
   await p.setViewportSize({width:740,height:360})
   await p.waitForTimeout(1550)
   await p.goBack({waitUntil:'commit'})
   await p.mouse.up()
   await option.waitFor()
   const events=await p.evaluate(()=>window.transitions)
   console.log('Real history round trip',JSON.stringify(events))
   for(const type of ['freeze','resume'])assert(events?.some(([k])=>k===type),type)
   assert(events.some(([k,v,persisted])=>k==='pageshow'&&v==='visible'&&persisted))
   assert.deepEqual(await read(),before)
   await snap('history-return')
   await tap(p,'option-B',700)
   assert.equal((await read()).rev,before.rev+1)
   assert.deepEqual(errors,[])
   console.log('PASS real freeze, back through history, original task, one save')
 }else{
   await p.evaluate(()=>{
     window.dispatchEvent(new Event('pagehide'))
     document.dispatchEvent(new Event('freeze'))
     window.dispatchEvent(new Event('orientationchange'))
     document.querySelector('#wrap').style.display='none'
     window.dispatchEvent(new Event('resize'))
   })
   await p.setViewportSize({width:740,height:360})
   await p.mouse.up()
   await p.waitForTimeout(1400)
   await p.evaluate(()=>{
     document.querySelector('#wrap').style.display=''
     window.dispatchEvent(new Event('pageshow'))
     document.dispatchEvent(new Event('resume'))
     window.dispatchEvent(new Event('pageshow'))
     const canvas=document.querySelector('canvas')
     canvas.dispatchEvent(new Event('contextlost'))
     canvas.dispatchEvent(new Event('contextrestored'))
   })
   await option.waitFor()
   await snap('restored')
   assert.deepEqual(await read(),before)
   for(const [width,height] of [[320,568],[812,375],[360,740],[915,412],[390,844]]){
     await p.setViewportSize({width,height})
     await p.waitForTimeout(260)
     const button=await option.boundingBox()
     assert(button&&button.x>=0&&button.y>=0&&button.x+button.width<=width+1&&button.y+button.height<=height+1)
     assert(await p.evaluate(()=>{const c=document.querySelector('canvas');return c.width*c.height<=2404000}))
   }
   const sound=await p.evaluate(()=>[audit.starts,audit.stops,audit.audio])
   console.log('PASS duplicate hide/show, collapsed surface, context restored, no ghost release, audio resume/suspend',sound)
   if(sound[2]){assert.equal(sound[1],1);assert(sound[0]>=1)}
   else console.log('No Web Audio in this build, testing silent fallback')
   // Fail one real write. No automatic repeat or false success is allowed.
   await p.evaluate(()=>{window.noSpace=true})
   await tap(p,'option-B',800)
   await snap('quota')
   assert.equal(await p.evaluate(()=>audit.quota),1)
   assert.deepEqual(await read(),before)
   await p.evaluate(()=>{window.noSpace=false})
   if(engine!=='chrome'){
     await tap(p,'back',380)
     await p.reload()
     await option.waitFor()
     assert.deepEqual((await read()).activity,before.activity)
     console.log('PASS full storage, cancel and reload leave original question intact')
   }
   // Evict the physical connection, leaving the save itself untouched.
   await p.evaluate(()=>{for(const db of audit.db)db.close()})
   await tap(p,engine==='chrome'?'retry':'option-B',850)
   const after=await read()
   assert.equal(after.rev,before.rev+1)
   await p.reload()
   await p.waitForSelector('[data-action=pause]')
   assert.deepEqual((await read()).activity,after.activity)
   console.log('PASS dead connection reopened and action committed once, reload keeps the same state',engine==='chrome'?'explicit retry after quota':'answer after recovery')
   assert.deepEqual(errors,[])
 }
}finally{await browser.close()}
