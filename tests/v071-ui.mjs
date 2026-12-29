import assert from 'node:assert/strict'
import {launch} from './browser.mjs'
import {island} from './v031-play.mjs'
import {album} from './v025-fixtures.mjs'
import {play} from './seas-fixtures.mjs'
import {paired} from './v071-fixtures.mjs'
import {tell,finishers} from '../src/domain/duel.ts'
import {board,surge} from '../src/domain/homeward.ts'
const br=await launch()
try{
 const {p,go,load,read,hit,btn,snap,close,reload}=await island(br,390,844,'features71',true)
 const act=async prefix=>p.locator('[data-action^="'+prefix+'"]:enabled').first().getAttribute('data-action',{timeout:3200})
 const matrix=async name=>{
  for(const [width,height] of [[320,568],[640,294],[844,390],[1366,768],[390,844]]){
   await p.setViewportSize({width,height})
   await p.waitForTimeout(330)
   await snap(name+'-'+width)
   const boxes=await p.locator('button[data-action]:enabled').evaluateAll(nodes=>nodes.map(n=>[n.dataset.action,n.getBoundingClientRect().toJSON()]))
   for(let i=0;i<boxes.length;i++){
    const [key,a]=boxes[i]
    if(!/^(bring-|pilot-|lead70-|swap-|read71-|baton-|duo)/.test(key))continue
    assert.ok(a.width>=36&&a.height>=36,JSON.stringify([width,name,key,a.width,a.height]))
    for(const [other,b] of boxes)if(key!==other){
     const x=Math.min(a.right,b.right)-Math.max(a.x,b.x),y=Math.min(a.bottom,b.bottom)-Math.max(a.y,b.y)
     assert.ok(x<1||y<1,JSON.stringify([width,name,key,other,x,y]))
    }
   }
  }
 }

 for(const node of ['1-3','2-1','3-2','3-4']){
   const g=paired(node),a=g.state.activity
   await load(g.state)
   await matrix('read-'+node)
   const player=finishers(a)[0]
   const swap=await act('swap-')
   assert.ok(swap)
   await hit('swap-'+player)
   await reload()
   const v=await read()
   assert.equal(v.activity.active,player)
   const key='read71-2-'+player+'-'+tell(a)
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
   await snap('shot-'+node)
   console.log('READ',node,tell(a),player)
 }
 const miss=paired('1-3')
 await load(miss.state)
 await hit('read71-2-'+miss.state.activity.active+'-light')
 await matrix('chase')
 await hit(await act('read71-3-'))
 assert.equal((await read()).activity.roundsDone,4)
 const g=play(album)
 for(const [action,family,option] of [[0,'F01','00'],[1,'F02','20']]){
   g.act('expedition',{area:0,action,family,key:action?'cast':'crewCast',option})
 }
 const before=g.state,r=before.voyage.homeward.ports[0].run
 await load(before);await go('go-homeward','port-0')
 await matrix('pilot')
 for(const n of [0,1])assert.equal(await btn('bring-'+n).count(),0)
 await hit(await act('pilot-'),420)
 const log=(await read()).voyage.homeward.ports[0].run.log
 assert.equal(log.length,9)
 assert.ok(![r.log[0],r.log[3]].includes(log[6]))
 await load(before);await go('go-homeward','port-0')
 await hit('helmTeam')
 for(const n of [0,1])assert.equal(await btn('bring-'+n).count(),0)
 await hit('bring-2');await snap('manual')
 await hit('crystal-2-'+surge(board(0,r)),410)
 assert.equal((await read()).voyage.homeward.ports[0].run.log[6],'2')
 await close()
 console.log('PASS T153-155, 30 viewport checks, failed write, reload and both routes')
}finally{await br.close()}
