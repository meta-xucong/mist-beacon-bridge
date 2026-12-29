// Isolated browser. Listen to the samples actually submitted to Web Audio,
// without opening a microphone or changing system volume.
import assert from 'node:assert/strict'
import {readFileSync,readdirSync,writeFileSync} from 'node:fs'
import {launch,readScenes} from './browser.mjs'
import {island} from './v031-play.mjs'
import {synth,voices} from '../src/platform/chimes.ts'
import {normal,beats,use,readArg,next,purple} from './v076-fixtures.mjs'
import {watchReward} from '../src/domain/mentoring.ts'
import {rescue} from './v079-fixtures.mjs'
const baseline=process.argv[2]?.startsWith('artifacts/')?process.argv[2]:'artifacts/v080/packaged/final'
const b=await launch()
const out={}
try{
 const {p,hit,snap,load,read,btn,close,reload}=await island(b,390,844,'stage',false)
 const get=(node,d='touch-fast')=>{
  const folder=baseline+'/'+d
  return JSON.parse(readFileSync(folder+'/'+readdirSync(folder).find(s=>s===node+'.json'),'utf8'))
 }
 await p.addInitScript(()=>{
  const proto=AudioBufferSourceNode.prototype,start=proto.start,stop=proto.stop
  globalThis.played=[]
  proto.start=function(...args){
   const samples=this.buffer.getChannelData(0)
   globalThis.played.push([samples.length,Math.round(samples[303]*1e5),Math.round(samples[700]*1e5)])
   return start.apply(this,args)
  }
  proto.stop=function(...args){globalThis.played.push('stop');return stop.apply(this,args)}
 })
 const names=new Map(voices.map(name=>{
  const s=synth(name)
  return [[s.length,Math.round(s[303]*1e5),Math.round(s[700]*1e5)].join(),name]
 }))
 const events=async()=> (await p.evaluate(()=>window.played)).map(a=>a==='stop'?a:names.get(a.join())??'unknown')
 const keys=async()=>p.locator('button[data-action]:enabled').evaluateAll(a=>a.map(n=>n.dataset.action))
 const enable=async()=>{await p.evaluate(()=>localStorage.setItem('harbor-muted','0'));await reload()}
 const wait=ms=>p.waitForTimeout(ms)
 const size=async(width,height)=>{await p.setViewportSize({width,height});await wait(320)}
 const nextPage=async(ms=270)=>{
  const k=(await keys()).find(a=>a.startsWith('plot-next-'))
  assert.ok(k,JSON.stringify(await keys()));await hit(k,ms)
 }
 p.manualPlot=true
 await load(get('before-1-1-land'))
 await enable()
 const before=await read()
 await snap('meet')
 await nextPage(188)
 await snap('oil')
 assert.ok((await events()).includes('haul'))
 // Simulate visibility loss during a sound, then re-entry without input.
 await p.evaluate(()=>{
  Object.defineProperty(document,'hidden',{configurable:true,value:true})
  document.dispatchEvent(new Event('visibilitychange'))
 })
 const stops=await events()
 assert.equal(stops.at(-1),'stop')
 await p.evaluate(()=>{
  delete document.hidden
  document.dispatchEvent(new Event('visibilitychange'))
 })
 await wait(100)
 assert.deepEqual(await events(),stops)
 console.log('PASS hide while ringing, no autoplay on resume')
 await nextPage()
 await nextPage(520)
 await snap('map')
 assert.deepEqual(await read(),before)
 out.intro=await events()
 for(const vp of [[320,568],[640,294],[844,390],[1366,768],[390,844]]){
  await size(...vp)
  await snap('map-'+vp[0])
 }
 await nextPage()
 await hit('land',460)
 p.manualPlot=false
 await readScenes(p)
 await snap('unlit')
 await hit('charge')
 const card=await read()
 await snap('question')
 const item=JSON.parse(readFileSync(baseline+'/touch-fast/items.ndjson','utf8').split('\n')[0])
 assert.equal(card.activity.issued.id??card.activity.issued.item,item[2])
 const answer=item[5]
 const miss=(await keys()).find(id=>id.startsWith('option-')&&id!=='option-'+answer)
 assert.ok(miss)
 await hit(miss,440)
 await snap('wrong')
 assert.equal((await events()).at(-1),'wrong')
 assert.ok((await read()).activity.issued)
 assert.equal((await read()).activity.health,card.activity.health)
 await hit('option-'+answer,185)
 await snap('lit-start')
 await wait(790)
 await snap('lit')
 out.lamp=await events()
 assert.equal(out.lamp.at(-1),'ignite')
 console.log('PASS story, wrong then right',out.lamp)
 const r=rescue()
 await load(r.rope)
 await hit('secure-rope',500)
 assert.deepEqual(await events(),[])
 await load(r.rope);await enable()
 await snap('rope')
 await p.evaluate(()=>{
   const put=IDBObjectStore.prototype.put
   IDBObjectStore.prototype.put=function(){IDBObjectStore.prototype.put=put;throw new DOMException('test','QuotaExceededError')}
 })
 await hit('secure-rope')
 await btn('retry').waitFor({state:'attached'})
 assert.ok(!(await events()).includes('latch'))
 assert.equal((await read()).rev,r.rope.rev)
 await hit('retry',420)
 out.rope=await events()
 assert.equal(out.rope.filter(x=>x==='latch').length,1)
 await snap('latched')
 console.log('PASS no sound on muted turn, failed save then one real latch',out.rope)
 for(const [name,g] of [['coach',normal('4-4')],['shelter',next(purple('3-3'))]]){
  for(const step of beats(g.state.activity))use(g,...step)
  const act=readArg(g.state.activity),reward=watchReward(g.state,true)
  const id=act.key==='read71'?'read71-2-'+act.family+'-'+act.skill:act.key+'-'+act.family+'-'+act.option
  await load(g.state);await enable();await readScenes(p)
  await hit(id,620)
  await hit('shoot-star',168)
  await snap(name+'-inflight')
  await wait(1100)
  await snap(name+'-arrival')
  out[name]=await events()
  assert.equal(out[name].at(-1),name)
  assert.equal((await read()).activity.volley.shot.support,reward.target)
  console.log('PASS committed arrow',name,out[name])
 }
 for(const kind of ['touch-fast','desktop-escort']){
  const end=get('before-1-6-claim',kind)
  p.manualPlot=true
  await load(end);await enable()
  await hit('claim',220);await snap(kind+'-approach')
  await wait(850);await snap(kind+'-lamps')
  assert.equal((await read()).voyage.docking.route,end.voyage.docking.route)
  await nextPage(1650)
  await snap(kind+'-finished')
  out[kind]=await events()
  assert.equal(out[kind].at(-1),kind==='touch-fast'?'haven':'convoy')
  await reload()
  assert.deepEqual(await events(),[])
  assert.equal((await read()).voyage.docking.route,end.voyage.docking.route)
 }
 p.manualPlot=false
 await load(r.rope);await enable()
 await hit('sound')
 const clicks=(await events()).length
 await hit('secure-rope')
 assert.equal((await events()).length,clicks)
 await p.addInitScript(()=>{Object.defineProperty(window,'AudioContext',{value:undefined})})
 await load(r.rope);await enable();await hit('secure-rope',440)
 assert.equal((await read()).activity.phase,'won')
 assert.deepEqual(await events(),[])
 console.log('PASS mute preference, silent reload, audio unavailable, both endings')
 writeFileSync('artifacts/v090/sound-events.json',JSON.stringify(out,null,2))
 await close()
}finally{await b.close()}
