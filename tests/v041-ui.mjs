import assert from 'node:assert/strict'
import {resolve} from 'node:path'
import {island} from './v031-play.mjs'
import {launch,readScenes} from './browser.mjs'
import {voyage14} from './seas-fixtures.mjs'
import {question} from '../src/domain/content.ts'
import {playCard,keyLimits} from '../src/domain/desks.ts'
import {entries} from './answer-ui.mjs'
const samples={}
for(const book of ['math_1a','math_7a','physics_8b','biology_bx1']){
  voyage14('F02',true,()=>{},true,book+'_rjb',s=>{
    const i=s.activity.issued,q=question(i.item)
    if(q.id.startsWith('H41_'))samples[q.id]??=s
    if(!i.work)return
    const answer=Number(playCard(q,i).answer)
    if(i.work==='axis'&&book==='math_1a'&&answer===0)samples.zero??=s
    if(i.work==='rods'&&book==='math_1a'&&answer>10)samples.rods??=s
    if(i.work==='axis'&&answer<0)samples.negative??=s
    if(i.work==='axis'&&q.ref.recipe==='netF')samples.force??=s
    if(i.work==='write'&&answer>=100)samples.write??=s
  })
}
console.log('cases',Object.keys(samples))
const b=await launch()
try{
 const t=await island(b,320,568,'counter-320',true),{p,hit,load,read,btn,snap,reload}=t
 const open=async s=>{assert.ok(s);await load(s);await readScenes(p);await p.waitForTimeout(320)}
 const rail=async(id,k,drag=false,cancel=false)=>{
   const z=await btn('rail-'+id).boundingBox(),x=z.x+z.width*k,y=z.y+z.height*.5
   if(!drag)await p.touchscreen.tap(x,y)
   else{
     await p.mouse.move(z.x+4,y);await p.mouse.down()
     await p.mouse.move(x,y,{steps:5})
     if(cancel)await p.mouse.move(x,z.y-18)
     await p.mouse.up()
   }
   await p.waitForTimeout(210)
 }
 const ended=async(s,first)=>{
   const rows=(await read()).study.history.filter(h=>h.issue===s.activity.issued.issue)
   assert.equal(rows.length,1)
   assert.ok(rows[0].done)
   assert.equal(rows[0].first,first)
 }
 for(const name of ['zero','rods','negative','force','write','H41_distance','H41_enzyme']){
   console.log('play',name)
   const s=samples[name]
   await open(s)
   const i=s.activity.issued,q=question(i.item),card=playCard(q,i),a=Number(card.answer)
   await snap(name)
   assert.equal(await btn('submitDraft').isDisabled(),true)
   if(i.work)assert.equal(await p.locator('[data-action^="option-"]').count(),0)
   const saved=await read()
   if(name==='zero'){
     await rail('axis',.5,true,true)
     assert.equal(await btn('submitDraft').isDisabled(),true)
     await rail('axis',.5)
     await snap('six')
     assert.deepEqual(await read(),saved)
     await hit('submitDraft',430)
     await snap('miss')
     const bad=(await read()).activity.issued
     assert.deepEqual(bad.eliminated,['6'])
     assert.equal(await btn('submitDraft').isDisabled(),true)
     await reload()
     await readScenes(p);await snap('restore')
     assert.deepEqual((await read()).activity.issued,bad)
     await rail('axis',.5)
     assert.equal(await btn('submitDraft').isDisabled(),true)
     await hit('sea-zero')
   }else if(name==='rods'){
     await rail('tens',(Math.floor(a/10)+.5)/10)
     await rail('units',(a%10+.5)/10,true)
     await snap('beads')
     await hit('keyDesk');await snap('typed')
     await hit('backDesk')
     assert.deepEqual(await read(),saved)
   }else if(i.work==='axis'){
     assert.ok(keyLimits(q.ref.book).signed)
     await rail('axis',(a+12)/24,true)
     await snap(name+'-draft')
     assert.deepEqual(await read(),saved)
   }else{
     if(name==='write'){
       await hit('digit-8')
       await hit('submitDraft',420)
       await snap('wrong-digit')
     }
     for(const key of entries(card))await hit(key,175)
     await snap(name+'-draft')
   }
   await hit('submitDraft',470)
   await ended(s,name==='zero'||name==='write'?'wrong':'right')
 }
 // Load an untouched 0.40 multiple choice card in 0.40, then upgrade
 // the same origin without injecting a replacement snapshot.
 const old=structuredClone(samples.rods),i=old.activity.issued,q=question(i.item)
 delete i.work;i.optionOrder=q.choices.map(c=>c.id)
 await load(old,resolve('dist/雾海灯塔队-V0.40.html'))
 assert.match(await p.title(),/0\.40\.0/)
 await readScenes(p);await snap('old')
 const before=(await read()).activity.issued
 await reload();await readScenes(p)
 assert.deepEqual((await read()).activity.issued,before)
 await snap('upgraded')
 await hit('option-'+q.answer,420);await ended(old,'right')
 await t.close()
 console.log('PASS 320 × 568 rails, switch, cancel, wrong, restore, negative, typed, both new towers, 0.40 → 0.41')
}finally{await b.close()}
