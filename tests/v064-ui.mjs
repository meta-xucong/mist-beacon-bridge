import assert from 'node:assert/strict'
import {existsSync} from 'node:fs'
import {resolve} from 'node:path'
import {island} from './v031-play.mjs'
import {launch,status} from './browser.mjs'
import {aimed,eggMap,crossing} from './v064-fixtures.mjs'
import {marks} from './v025-fixtures.mjs'
import {present} from '../src/ui/model.ts'
import {lesson,lane} from '../src/ui/sealLesson.ts'
import {nestLane} from '../src/domain/starBow.ts'
const browser=await launch()
const prior=resolve('dist/雾海灯塔队-V0.63.0.html')
try{
 const {p,load,read,btn,go,hit,snap,reload,close}=await island(browser,360,740,'check')
 const resize=async(w,h)=>{await p.setViewportSize({width:w,height:h});await p.waitForTimeout(300)}
 const capture=async name=>{
   await snap(name)
   const rows=await p.locator('button[data-action]:enabled').evaluateAll(list=>list.map(b=>[b.dataset.action,b.getBoundingClientRect().toJSON()]))
   for(const [id,r] of rows){
     if(!/^(hatchAt-|shoot-|starTouch-|learnSeal-|studySeal-|seeTender|seeFerry)/.test(id))continue
     assert.ok(r.width>=40&&r.height>=40,name+' '+id)
     for(const [k,o] of rows)if(k!==id)assert.ok(Math.min(r.right,o.right)-Math.max(r.left,o.left)<1||
       Math.min(r.bottom,o.bottom)-Math.max(r.top,o.top)<1,name+' '+id+' '+k)
   }
 }
 await load(marks.get('story-1-6'))
 for(const [w,h] of [[320,568],[844,390],[390,844]]){
   await resize(w,h)
   await capture('bridge-'+w)
   await go('seeTender','close','seeFerry','close')
 }
 const first=aimed('1-4').state
 if(existsSync(prior)){
   await load(first,prior)
   assert.match(await p.title(),/0\.63\.0/)
   await reload()
   assert.deepEqual((await read()).activity,first.activity)
   console.log('V0.63 to V0.64 pending shot preserved')
 }else await load(first)
 assert.match(await p.title(),/0\.67\.0/)
 await capture('partner')
 const choose=async id=>{await hit('archer-'+id);return btn('shoot-paw').getAttribute('aria-label')}
 const firstLabel=await choose('F02')
 assert.match(firstLabel,/历练|升级/)
 const secondLabel=await choose('F04')
 assert.notEqual(secondLabel,firstLabel)
 await capture('retarget')
 await choose('F02')
 await hit('shoot-paw',610)
 await capture('growth')
 assert.equal((await read()).voyage.pets.wins.F04['1-4'],first.activity.id)
 await reload()
 await capture('restored')
 const net=aimed('2-1',true).state
 await load(net)
 await hit('archer-'+net.activity.party[0])
 await capture('double')
 assert.match(await btn('shoot-paw').getAttribute('aria-label'),/套网/)
 assert.doesNotMatch(await btn('shoot-star').getAttribute('aria-label'),/套网/)
 await hit('shoot-paw')
 await hit('bubble-'+((nestLane(net.activity)+1)%3))
 await hit('unhook')
 assert.deepEqual((await read()).activity,net.activity)
 await hit('shoot-star',720)
 assert.ok(!(await read()).activity.joined)
 await capture('double-right')
 console.log('Shooter, teammate, cancel, double shot and reload OK')
 const map=eggMap()
 await load(map)
 for(const [w,h] of [[320,568],[844,390],[360,740]]){
   await resize(w,h)
   await capture('map-egg-'+w)
   await hit('hatchAt-1')
   await capture('egg-'+w)
   await hit('back')
   const a=await read()
   assert.equal(a.voyage.screen,'map')
   assert.equal(a.voyage.pets.nest.eggs[1].step,0)
 }
 await go('hatchAt-1','starOrb-0')
 const step=s=>s.voyage.pets.nest.eggs[1].step
 assert.equal(step(await read()),1)
 await capture('born')
 await hit('back')
 await reload()
 await capture('map-born')
 await go('hatchAt-1','starTouch-1','returnStars')
 const end=await read()
 assert.equal(step(end),2)
 assert.equal(end.voyage.screen,'map')
 assert.deepEqual(end.study,map.study)
 assert.equal(await btn('hatchAt-1').count(),0)
 console.log('Map to hatch in two taps, cancel and return OK')
 const visit=async i=>{
   await hit('go-homeward')
   if(!await btn('port-'+i).count())await hit(i===4?'rescueMap':'tideMap')
   await hit('port-'+i)
 }
 for(const i of [4,10]){
   for(const t of [25,10,0]){
     const {state,run,result}=crossing(i,t)
     const effect=i===4?'断缆':'避风'
     await resize(390,844)
     await load(state)
     await visit(i)
     const check=async()=>{
       const words=await status(p)
       assert.ok(words.includes((t===25?'接棒':t===10?'合击':'')+effect+'成功'),words)
       assert.ok(!words.includes(effect+'未完成'))
     }
     await check()
     await capture('boss-'+i+'-'+t)
     if(t===25){
       const a=lesson(present(state),i,'rescue',run)
       assert.equal(a.start.step+1,result.rescue.step)
       const j=lane(a.start,'rescue',a.tool)
       await hit('learnSeal-rescue')
       assert.ok((await status(p)).includes('接棒'+effect+'成功'))
       await capture('trial-'+i)
       await hit('sealHit-'+j)
       await capture('practice-'+i)
       await resize(844,390);await capture('practice-wide-'+i)
       await hit('back');await check()
       await capture('boss-wide-'+i)
       await resize(320,568);await capture('boss-small-'+i)
       await reload()
       await visit(i)
       await check()
     }
     const committed=await read()
     assert.deepEqual(committed.voyage.homeward,state.voyage.homeward)
     assert.deepEqual(committed.study,state.study)
   }
   console.log('Boss',i,'normal, baton, duo, trial, rotate, reload OK')
 }
 await close()
}finally{await browser.close()}
