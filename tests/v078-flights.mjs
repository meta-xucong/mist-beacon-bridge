import assert from 'node:assert/strict'
import {play,at,nextBow,flight,choose,flyArgs} from './v078-fixtures.mjs'

export async function flights({deep,p,load,read,hit,snap,btn,reload,matrix}){
 const start=nextBow(deep).state
 async function failWrite(id){
   const saved=await read()
   await p.evaluate(()=>{
     const save=IDBObjectStore.prototype.put
     IDBObjectStore.prototype.put=function(){
       IDBObjectStore.prototype.put=save
       throw new DOMException('full','QuotaExceededError')
     }
   })
   await hit(id)
   await btn('retry').waitFor({state:'attached',timeout:5000})
   assert.deepEqual(await read(),saved)
   await hit('retry',840)
 }
 async function run(label,bad,steps){
   await load(start)
   const reference=play(start)
   for(let i=0;i<steps;i++){
     const saved=await read(),v=flight(saved),d=choose(v,bad.includes(i))
     assert.equal(v.line.length,i)
     assert.deepEqual(saved.study,start.study)
     if(label==='gold'&&[0,2,3].includes(i)||label==='silver'&&[1,4,5].includes(i))await matrix(label+i,'bow')
     const id=saved.activity.party[d>>1],direction='wind78-'+i+'-'+id+'-'+d%2
     await hit('archer-'+id)
     assert.deepEqual(await read(),saved)
     assert.equal(await btn(direction).isEnabled(),true)
     if(!bad.includes(i))assert.match(await btn(direction).getAttribute('aria-label'),v.bird===undefined?/有星星/:/有羽星/)
     await snap(label+'-aim'+i)
     if(label==='gold'&&(i===2||i===5))await failWrite(direction)
     else await hit(direction,480)
     const current=await read()
     const expected=reference.act('shoot',flyArgs(reference.state,d))
     assert.equal(current.rev,saved.rev+1)
     assert.deepEqual(current.study,expected.study)
     assert.deepEqual(current.activity.volley,expected.activity.volley)
     assert.deepEqual(at(current),at(expected))
     assert.equal(await btn(direction).count(),0)
     if(i<5){
       assert.equal(current.activity.outcome,undefined)
       assert.deepEqual(at(current),at(start))
       if(label==='silver'&&i===1){
         await hit('pause')
         assert.equal(await btn('restart').count(),0)
         await snap('paused')
         await hit('back',400)
       }
       await reload()
       assert.deepEqual((await read()).activity.volley,current.activity.volley)
     }
   }
   if(steps===6){
     const s=await read()
     assert.equal(s.activity.outcome,'clear')
     assert.equal(s.rev,start.rev+6)
     assert.equal(at(s).ring.crowns,label==='gold'?1:0)
     assert.equal(at(s).ring.rush.plumes,6-bad.length)
     await snap(label+'-won')
     await reload()
     await hit('raceAgain',730)
     await hit('skyBook')
     await matrix(label+'-atlas')
     await hit('skyWind')
     if(label==='gold')await matrix('gold-overview')
     await hit('skyHistory')
     await matrix(label+'-history')
     await hit('skyBack');await hit('skyBack')
     assert.deepEqual(at(await read(),'2-2'),at(s))
   }else{
     const prior=await read()
     await hit('dock78-'+steps,600)
     await reload()
     const partial=await read()
     assert.equal(partial.activity.outcome,'clear')
     assert.equal(at(partial).ring.line,prior.activity.volley.draft)
     const continuation=nextBow(partial).state
     await load(continuation)
     assert.equal(flight(await read()).bird,flight(prior).bird)
     assert.deepEqual(flight(await read()).used,flight(prior).used)
     await snap('resume')
   }
   console.log('PASS',label,steps,'arrows')
 }
 await load(start)
 await hit('plain77',720)
 assert.equal(at(await read()).ring,undefined)
 await run('gold',[],6)
 await run('silver',[0],6)
 await run('early',[0],2)
}