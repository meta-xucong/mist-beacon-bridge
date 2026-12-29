import assert from 'node:assert/strict'
import {launch} from './browser.mjs'
import {island} from './v031-play.mjs'
import {race,drawn,readArg,next,purple} from './v075-fixtures.mjs'
import {tell} from '../src/domain/duel.ts'
import {present} from '../src/ui/model.ts'
import {circuit} from '../src/domain/prism.ts'
const br=await launch()
try{
 const {p,load,read,hit,btn,snap,close,reload}=await island(br,390,844,'features75',true)
 let checks=0
 const matrix=async name=>{
  for(const [width,height] of [[320,568],[640,294],[844,390],[1366,768],[390,844]]){
   await p.setViewportSize({width,height})
   await p.waitForTimeout(350)
   await snap(name+'-'+width)
   const boxes=await p.locator('button[data-action]:enabled').evaluateAll(nodes=>nodes.map(n=>[n.dataset.action,n.getBoundingClientRect().toJSON()]))
   assert.ok(boxes.length)
   for(const [key,a] of boxes){
    if(!/^(twin75-|entry74-|dest-2-2|raceAgain|light|guard|switch|quickCrew-|lead70-|swap-|read71-|prism73-|shoot-)/.test(key))continue
    assert.ok(a.width>=36&&a.height>=36,JSON.stringify([width,name,key,a.width,a.height]))
    for(const [other,b] of boxes)if(key!==other){
     const x=Math.min(a.right,b.right)-Math.max(a.x,b.x),y=Math.min(a.bottom,b.bottom)-Math.max(a.y,b.y)
     assert.ok(x<1||y<1,JSON.stringify([width,name,key,other,x,y]))
    }
   }
   checks++
  }
 }
 const nock=(a,i,aim='x')=>'twin75-'+a.active+'-'+aim+'-'+i
 const fire=async()=>{
   const key=await btn('shoot-pair').count()?'shoot-pair':'shoot-star'
   await hit(key,760)
 }
 for(const node of ['2-2','1-4','4-2']){
   const tide=purple(node),start=next(tide)
   await load(start.state)
   if(node==='2-2'||node==='1-4')await matrix('weave-'+node)
   const frame=drawn(tide),s=frame.state,a=s.activity
   const [one,two]=readArg(a).option.split('').map(Number)
   await load(s)
   await matrix('ready-'+node)
   assert.equal(await p.locator('[data-action^="prism73-"]:enabled').count(),0)
   assert.equal(await p.locator('[data-action^="twin75-"]:enabled').count(),3)
   await hit(nock(a,one))
   assert.deepEqual((await read()).activity,a)
   await matrix('held-'+node)
   await hit(nock(a,one,one))
   assert.deepEqual((await read()).activity,a,'nock/cancel')
   await hit(nock(a,one))
   await hit('pause')
   await hit('back')
   assert.equal(await btn(nock(a,one)).count(),1)
   assert.deepEqual((await read()).activity,a,'pause clears only the local aim')
   await hit(nock(a,one))
   await reload()
   assert.equal(await btn(nock(a,one)).count(),1)
   await hit(nock(a,one))
   const other=a.turns[1].active
   await hit('swap-'+other)
   await hit('swap-'+a.active)
   assert.equal(await btn(nock(a,one)).count(),1)
   const before=await read()
   await hit(nock(a,one))
   const second=node==='4-2'?[0,1,2].find(n=>n!==one&&n!==two):two
   await hit(nock(a,second,one),680)
   const landed=await read()
   assert.equal(landed.rev,before.rev+1)
   assert.deepEqual(landed.study,s.study)
   assert.equal(landed.activity.turns[2].twin,''+one+second)
   await snap('bow-'+node)
   if(node==='2-2'){
     await p.evaluate(()=>{
       const put=IDBObjectStore.prototype.put
       IDBObjectStore.prototype.put=function(){
         IDBObjectStore.prototype.put=put
         throw new DOMException('full','QuotaExceededError')
       }
     })
     await fire()
     await btn('retry').waitFor({state:'attached',timeout:3900})
     assert.deepEqual(await read(),landed)
     await snap('failed')
     await hit('retry',780)
   }else await fire()
   const result=await read(),r=present(result).race
   assert.equal(result.rev,landed.rev+1)
   assert.equal(r.gain,node==='4-2'?0:2)
   assert.equal(result.growth.shells,s.growth.shells)
   await snap('win-'+node)
   await reload()
   assert.deepEqual((await read()).voyage.rivals,result.voyage.rivals)
   console.log('TWIN',node,r.shots,r.gain)
 }
 let s=purple()
 for(let i=0;i<18;i++){
   const run=next(s),cur=present(run.state).race.weave.board
   if(i===2){await load(run.state);await snap('last-patch')}
   const gold=!cur.filled.includes(cur.gold)
   s=race(run,gold).state
   if(i%3===2){
     assert.equal(present(s).race.weave.now.chain,(i+1)/3)
     await load(s)
     if(i===2)await matrix('complete')
     await snap('sail-'+(i+1)/3)
     await hit('claim',450)
     if(i===2)await matrix('map')
     await snap('dock-'+(i+1)/3)
   }
 }
 await hit('dest-2-2')
 await hit('land',530)
 const view=present(await read())
 assert.equal(view.race.weave.start.laps,6)
 await snap('next')
 const blue=drawn(s,false),a=blue.state.activity
 await load(blue.state)
 assert.equal(await p.locator('[data-action^="twin75-"]').count(),0)
 const wire=circuit(a,a.active),bad=wire.paths.find(route=>route.skill!==tell(a))
 await hit('prism73-'+a.active+'-'+bad.start,600)
 await snap('blue-recover')
 await hit('read71-3-'+a.active+'-light',660)
 await fire()
 const rescue=present(await read()).race
 assert.equal(rescue.gain,1)
 assert.equal(rescue.weave.now.chain,0)
 assert.equal(rescue.weave.now.best,6)
 await snap('rescued')
 await close()
 console.log('PASS T167–170',checks,'screen checks, nock/cancel/pause/reload, failed write, six sails, blue recovery')
}finally{await br.close()}
