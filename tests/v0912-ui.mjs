// Isolated browser saves only. Pass --compare with the previous local build
// available to exercise real unfinished greetings across the upgrade.
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
import {launch} from './browser.mjs'
import {island,current} from './v031-play.mjs'
import {friendly} from './hello.ts'
import {normal,beats,use,next,purple,readArg,clearObject} from './v076-fixtures.mjs'
import {watch,scores} from '../src/domain/pennants.ts'
import {watchReward} from '../src/domain/mentoring.ts'
import {bowView,nestLane,hunt} from '../src/domain/starBow.ts'
function aim(g,relay=false){
 const f=watch(g.state.activity)
 for(const step of beats(g.state.activity))use(g,...step)
 if(relay)g.act('switch',{family:f.back})
 g.act('attack',readArg(g.state.activity));clearObject(g)
 assert.ok(hunt(g.state))
 return g.state
}
const browser=await launch()
try{
 const {p,btn,read,load,hit,reload,snap,close}=await island(browser,390,844,'choice',true)
 const gone=async()=>{
   for(const k of ['friend','catchMeter','invite'])assert.equal(await btn(k).count(),0,k)
   assert.equal(await btn('claim').count(),1)
 }
 const streak=aim(next(purple('3-3')))
 if(process.argv.includes('--compare')){
   const prior=resolve('dist/雾海灯塔队-V0.91.1.html')
   await load(streak,prior)
   assert.match(await p.title(),/0\.91\.1/)
   await hit('shoot-star',730)
   await snap('old-win')
   const win=await read()
   await hit('invite')
   const greeting=await read()
   await friendly(read,k=>hit(k,360))
   await snap('old-combined')
   const combined=await read()
   assert.equal(combined.activity.joined,true)
   assert.equal(scores(combined.voyage.rivals['3-3'].race).current,12)
   for(const [i,s] of [win,greeting,combined].entries()){
     await load(s,current)
     assert.match(await p.title(),/(?:0\.91\.[23]|0\.92\.0|1\.0\.0-rc\.1)/)
     if(i===1)await friendly(read,k=>hit(k,360))
     const after=await read()
     assert.equal(!!after.activity.joined,i!==0)
     if(!i)await gone()
     assert.equal(scores(after.voyage.rivals['3-3'].race).current,12)
     assert.deepEqual(after.study,i?combined.study:win.study)
     assert.deepEqual(after.growth,i?combined.growth:win.growth)
     await reload()
     assert.deepEqual((await read()).activity,after.activity)
   }
   console.log('PASS V0.91.1 untouched, greeting and joined saves re-open in the current version')
 }
 for(const [id,held] of [['coach',aim(normal('3-3'))],['cover',streak],['double',aim(normal('2-1'),true)]]){
   await load(held)
   const node=held.activity.node
   const slot=bowView(held).slots.find(x=>x.id===held.activity.active)
   const right=await btn('shoot-star').getAttribute('aria-label')
   const left=await btn('shoot-paw').getAttribute('aria-label')
   assert.ok(right.includes('放走')&&left.includes('上船'))
   await snap(id+'-aim')
   if(id==='double'){
     assert.ok(slot.double&&slot.right.star&&slot.right.paw)
     for(const line of [left,right])assert.ok(line.includes('爪印加一')&&line.includes('星光加一'))
     await p.setViewportSize({width:640,height:294});await p.waitForTimeout(390)
     await snap(id+'-wide')
     await p.setViewportSize({width:390,height:844});await p.waitForTimeout(340)
   }
   const old=await btn('shoot-paw').elementHandle()
   await hit('shoot-star',700)
   const won=await read()
   assert.ok(won.activity.volley.released&&!won.activity.joined)
   await gone()
   await snap(id+'-won')
   await old.evaluate(el=>el.click())
   await p.waitForTimeout(240)
   assert.deepEqual(await read(),won)
   if(id==='coach'){
     const learner=watchReward(held).target
     assert.notEqual(learner,'flag')
     assert.equal(won.voyage.pets.wins[learner][node],held.activity.id)
   }
   await load(held)
   await hit('shoot-paw')
   await hit('bubble-'+nestLane(held.activity),720)
   const rescued=await read()
   assert.ok(rescued.activity.joined&&!rescued.activity.volley.released)
   assert.deepEqual(rescued.study.history,won.study.history)
   assert.equal(rescued.study.bonds.filter(r=>r.run===held.activity.id).length,1)
   if(id==='double')assert.deepEqual(rescued.voyage.lights[node],won.voyage.lights[node])
   if(id==='coach')assert.notEqual(rescued.voyage.pets.wins[watchReward(held).target]?.[node],held.activity.id)
   await snap(id+'-rescued')
   console.log('PASS',id,left,'/',right)
 }
 await close()
}finally{await browser.close()}
