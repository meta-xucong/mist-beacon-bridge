import assert from 'node:assert/strict'
import {launch} from './browser.mjs'
import {island} from './v031-play.mjs'
import {race,beats,readArg,next,full} from './v074-fixtures.mjs'
import {tell} from '../src/domain/duel.ts'
import {watch,scores} from '../src/domain/pennants.ts'
import {play} from './seas-fixtures.mjs'
import {present} from '../src/ui/model.ts'
import {exposed} from '../src/domain/reef.ts'
import {circuit} from '../src/domain/prism.ts'
const br=await launch()
try{
 const {p,load,read,hit,btn,snap,close,reload}=await island(br,390,844,'features74',true)
 let checks=0
 const matrix=async name=>{
  for(const [width,height] of [[320,568],[640,294],[844,390],[1366,768],[390,844]]){
   await p.setViewportSize({width,height})
   await p.waitForTimeout(350)
   await snap(name+'-'+width)
   const boxes=await p.locator('button[data-action]:enabled').evaluateAll(nodes=>nodes.map(n=>[n.dataset.action,n.getBoundingClientRect().toJSON()]))
   assert.ok(boxes.length)
   for(const [key,a] of boxes){
    if(!/^(entry74-|dest-2-2|raceAgain|light|guard|switch|quickCrew-|lead70-|swap-|read71-|prism73-|shoot-)/.test(key))continue
    assert.ok(a.width>=36&&a.height>=36,JSON.stringify([width,name,key,a.width,a.height]))
    for(const [other,b] of boxes)if(key!==other){
     const x=Math.min(a.right,b.right)-Math.max(a.x,b.x),y=Math.min(a.bottom,b.bottom)-Math.max(a.y,b.y)
     assert.ok(x<1||y<1,JSON.stringify([width,name,key,other,x,y]))
    }
   }
   checks++
  }
 }
 for(const [node,gold,miss] of [['2-2',true,false],['1-4',false,true],['4-2',true,true],['2-1',false,false]]){
   const base=full(node)
   const g=next(base),a=g.state.activity,f=watch(a)
   const tag=node+'-'+(gold?'gold':'blue')
   if(node==='2-2'){
     await load(base)
     await snap('unlocked')
     await hit('raceAgain')
     await snap('brief')
     assert.equal((await read()).voyage.screen,'story')
     await hit('land',550)
     assert.deepEqual(watch((await read()).activity),f)
   }
   await load(g.state)
   if(node==='2-2'||node==='1-4')await matrix('first-'+tag)
   else await snap('first-'+tag)
   const alt=a.party.find(id=>id!==a.active)
   const switcher=a.sea?'quickCrew-':'swap-'
   if(a.sea){
     const other=[f.light,f.guard].find(id=>id!==a.active)
     await hit('entry74-'+other)
     assert.equal((await read()).activity.active,other)
     assert.equal((await read()).activity.roundsDone,0)
     await hit(switcher+a.active)
   }
   await hit(switcher+alt)
   await hit(switcher+a.active)
   assert.deepEqual((await read()).activity,a)
   const secure=async()=>{
     const act=(await read()).activity
     if(act.reef&&exposed(act))await hit('secure-'+exposed(act),490)
   }
   for(const [actor,skill] of beats(a,gold)){
     const pre=(await read()).activity
     if(actor!==pre.active)await hit(switcher+actor)
     await snap('choice-'+tag+'-'+pre.roundsDone)
     await hit(skill,460)
     const now=await read()
     if(now.activity.issued){
       const b=play(now)
       b.pick()
       await load(b.state)
     }
     await secure()
     assert.equal((await read()).activity.turns[pre.roundsDone].active,actor)
   }
   await hit('swap-'+f.back)
   await reload()
   const pre=(await read()).activity
   assert.equal(pre.active,f.back)
   const wire=circuit(pre,f.back)
   assert.equal(wire.crossings.length,gold?2:1)
   if(!miss)await matrix('lines-'+tag)
   else await snap('lines-'+tag)
   const option=readArg(pre,miss?wire.exits.find(t=>t!==tell(pre)):tell(pre)).option
   await hit('prism73-'+pre.active+'-'+option,560)
   await secure()
   if(miss){
     await snap('chase-'+tag)
     const key='read71-3-'+pre.active+'-light'
     assert.equal((await btn(key).getAttribute('aria-label')).includes('追回'),!gold)
     await hit(key,560)
     await secure()
   }
   await snap('bow-'+tag)
   const before=await read()
   const arrow=(await btn('shoot-pair').count())?'shoot-pair':'shoot-star'
   if(node==='2-2'){
     await p.evaluate(()=>{
       const put=IDBObjectStore.prototype.put
       IDBObjectStore.prototype.put=function(){
         IDBObjectStore.prototype.put=put
         throw new DOMException('full','QuotaExceededError')
       }
     })
     await hit(arrow)
     await btn('retry').waitFor({state:'attached',timeout:4000})
     await snap('failed')
     assert.deepEqual(await read(),before)
     await hit('retry',790)
   }else await hit(arrow,790)
   const after=await read()
   assert.equal(after.rev,before.rev+1)
   assert.deepEqual(after.study,before.study)
   assert.deepEqual(after.growth.shells,base.growth.shells)
   const total=scores(after.voyage.rivals[node].race)
   assert.equal(total.current,gold?miss?0:2:1)
   await snap('won-'+tag)
   await reload()
   assert.deepEqual((await read()).voyage.rivals,after.voyage.rivals)
   if(node==='2-1'){
     assert.ok(await btn('invite').count())
     assert.equal(await btn('raceAgain').count(),0)
   }else{
     await hit('raceAgain')
     const story=await read()
     assert.equal(story.voyage.screen,'story')
     const role=present(story).brief
     await snap('re-entry-'+tag)
     await hit('land',550)
     assert.deepEqual(watch((await read()).activity),role)
     assert.notEqual(role.back,f.back)
   }
   console.log('RACE',tag,total,miss?'chase':'parry')
 }
 let win=full('2-2')
 for(let j=1;j<=8;j++){
   win=race(next(win),true,j===8).state
   if([2,3,6,7,8].includes(j)){
     await load(win)
     if(j===6)await matrix('record-'+j)
     else await snap('record-'+j)
     await hit('claim',430)
     await snap('map-'+j)
     assert.equal(present(await read()).flags['2-2'].tier,scores(win.voyage.rivals['2-2'].race).tier)
   }
 }
 await matrix('flag')
 const rect=await btn('dest-2-2').boundingBox()
 await p.touchscreen.tap(rect.x+5,rect.y+19)
 await p.waitForTimeout(610)
 await snap('return')
 const from=(await read())
 assert.equal(from.voyage.screen,'story')
 await hit('land',580)
 assert.equal(present(await read()).race.best,14)
 assert.equal(present(await read()).race.current,0)
 await snap('retained')
 await close()
 console.log('PASS T163-166',checks,'viewports, real hit boxes, failure/retry, reload and rematch')
}finally{await br.close()}
