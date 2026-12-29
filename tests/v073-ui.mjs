import assert from 'node:assert/strict'
import {launch} from './browser.mjs'
import {island} from './v031-play.mjs'
import {normal,paired,readArg,clearObject} from './v073-fixtures.mjs'
import {tell,finishers} from '../src/domain/duel.ts'
import {scaleBook} from '../src/domain/scales.ts'
import {stage} from '../src/domain/content.ts'
import {circuit} from '../src/domain/prism.ts'
const br=await launch()
try{
 const {p,load,read,hit,btn,snap,close,reload}=await island(br,390,844,'features73',true)
 let checks=0
 const matrix=async name=>{
  for(const [width,height] of [[320,568],[640,294],[844,390],[1366,768],[390,844]]){
   await p.setViewportSize({width,height})
   await p.waitForTimeout(350)
   await snap(name+'-'+width)
   const boxes=await p.locator('button[data-action]:enabled').evaluateAll(nodes=>nodes.map(n=>[n.dataset.action,n.getBoundingClientRect().toJSON()]))
   assert.ok(boxes.length)
   for(const [key,a] of boxes){
    if(!/^(lead70-|swap-|read71-|prism73-|shoot-)/.test(key))continue
    assert.ok(a.width>=36&&a.height>=36,JSON.stringify([width,name,key,a.width,a.height]))
    for(const [other,b] of boxes)if(key!==other){
     const x=Math.min(a.right,b.right)-Math.max(a.x,b.x),y=Math.min(a.bottom,b.bottom)-Math.max(a.y,b.y)
     assert.ok(x<1||y<1,JSON.stringify([width,name,key,other,x,y]))
    }
   }
   checks++
  }
 }
 for(const node of ['1-3','1-4','2-1','3-2','4-2']){
   const g=paired(node),a=g.state.activity,player=finishers(a)[0],wire=circuit(a,player)
   await load(g.state)
   await matrix('read-'+node)
   await hit('swap-'+player)
   if(wire){
     await hit('swap-'+a.active)
     assert.deepEqual((await read()).activity,a)
     await hit('swap-'+player)
   }
   await reload()
   const v=await read()
   assert.equal(v.activity.active,player)
   const key=wire?'prism73-'+player+'-'+readArg(v.activity).option:'read71-2-'+player+'-'+tell(a)
   if(wire){
    await matrix('line-'+node)
    assert.equal(await p.locator('[data-action^="prism73-"]:enabled').count(),wire.paths.length)
    assert.equal(await p.locator('[data-action^="read71-"]:enabled').count(),0)
   }
   if(node==='2-1'){
     await p.evaluate(()=>{
       const put=IDBObjectStore.prototype.put
       IDBObjectStore.prototype.put=function(){
         IDBObjectStore.prototype.put=put
         throw new DOMException('full','QuotaExceededError')
       }
     })
     await hit(key)
     await btn('retry').waitFor({state:'attached',timeout:3800})
     await snap('failed')
     assert.deepEqual(await read(),v)
     await hit('retry',510)
   }else await hit(key,510)
   const after=await read()
   assert.equal(after.rev,v.rev+1)
   assert.equal(after.activity.roundsDone,3)
   assert.deepEqual(after.study,v.study)
   assert.equal(after.activity.turns[2].skill,tell(a))
   await snap('shot-'+node)
   console.log('READ',node,tell(a),player)
 }
 const islandOne=normal('1-4')
 islandOne.act('attack',{skill:'light'})
 if(islandOne.state.activity.issued)islandOne.pick()
 clearObject(islandOne)
 await load(islandOne.state)
 await snap('first-choice')
 await hit('swap-F04')
 await matrix('first-free')
 const custom=normal('2-1')
 await load(custom.state)
 await hit('light',410)
 // The first stroke uses the same question as the quick pair.
 if((await read()).activity.issued){
   custom.act('attack',{skill:'light'})
   custom.pick()
   await load(custom.state)
 }
 assert.match(await btn('quickCrew-F04').getAttribute('aria-label'),/合击带贝/)
 await snap('free-choice')
 await hit('quickCrew-F04')
 assert.match(await btn('guard').getAttribute('aria-label'),/合击带贝/)
 await matrix('free-guard')
 await hit('guard',390)
 const self=await read()
 assert.equal(self.activity.roundsDone,2)
 assert.deepEqual(self.activity.turns.map(x=>x.active),['F02','F04'])
 await snap('free-team')
 await hit('swap-F01')
 const leader=(await read()).activity,board=circuit(leader,leader.active)
 assert.ok(board.free)
 assert.equal(board.crossings.length,2)
 assert.equal(board.pearl,undefined)
 await matrix('free')
 const line='prism73-F01-'+readArg(leader).option
 const box=await btn(line).boundingBox()
 await p.mouse.move(box.x+box.width/2,box.y+box.height/2)
 await p.mouse.down()
 await p.waitForTimeout(250)
 await snap('free-preview')
 await p.mouse.move(1,1)
 await p.mouse.up()
 assert.deepEqual((await read()).activity,leader)
 await hit(line,615)
 await snap('free-shot')
 await hit('shoot-star',670)
 await snap('free-paid')
 const choice=await read()
 assert.ok(scaleBook(choice).treasure&&scaleBook(choice).painted)
 assert.equal(choice.growth.shells-self.growth.shells,stage('2-1').shells+5)
 assert.deepEqual(choice.study,self.study)
 await reload()
 assert.deepEqual((await read()).growth,choice.growth)
 const g=paired('2-1'),a=g.state.activity,player=finishers(a)[0],wire=circuit(a,player)
 await p.emulateMedia({reducedMotion:'reduce'})
 await load(g.state)
 await hit('swap-'+player)
 await snap('pearl')
 const before=await read(),command='prism73-'+player+'-'+readArg(before.activity,wire.pearl).option
 await hit(command,480)
 await matrix('chase')
 await reload()
 const middle=await read()
 assert.equal(middle.growth.shells,before.growth.shells)
 assert.equal(middle.activity.roundsDone,3)
 await hit('read71-3-'+player+'-light',530)
 await snap('single')
 assert.equal(await btn('shoot-pair').count(),0)
 await hit('shoot-star',650)
 const win=await read()
 assert.equal(win.activity.phase,'won')
 assert.ok(scaleBook(win).treasure)
 assert.ok(!scaleBook(win).painted)
 assert.equal(win.growth.shells-before.growth.shells,stage('2-1').shells+3)
 assert.deepEqual(win.study,before.study)
 await snap('paid')
 await reload()
 assert.deepEqual((await read()).growth,win.growth)
 await snap('paid-again')
 await close()
 console.log('PASS T159-162',checks,'viewport checks, failed write, reload, undo, pearl')
}finally{await br.close()}
