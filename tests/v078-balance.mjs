import assert from 'node:assert/strict'
import {writeFileSync,mkdirSync} from 'node:fs'
import {ringTrack,nextSpot,traceFlight,traceRing,spent} from '../src/domain/starRing.ts'
const total={boards:0,paths:0,recovery:0,earlyMiss:0,crowns:0,silver:0,bronze:0,low:0,greedy:0}
const fixed=new Map(),slots=[0,1,2,3,4,5]
const stages=['1-3','1-4','1-5',...[2,3,4].flatMap(i=>[1,2,3,4,5].map(j=>i+'-'+j))]
const legal=Array.from({length:8},(_,mask)=>slots.filter(d=>!(mask&(1<<(d>>1)))))
for(const node of stages)for(let j=0;j<128;j++){
 const t=ringTrack(node,j,true)
 let gold=0,tries=0
 const play=(line,pos,mask,hits,score)=>{
   const depth=line.length
   if(depth===6){
     tries++
     const won=hits===6
     assert.equal(won,traceRing(t,line).lit.length===6)
     if(won){
       gold++;fixed.set(line,1+(fixed.get(line)??0))
     }else if(score===5)total.silver++
     else if(score>=3)total.bronze++
     else total.low++
     return
   }
   const moves=legal[mask]
   const v=traceFlight(t,line)
   assert.equal(v.score,score)
   assert.equal(v.lit.length,hits)
   let catchable=0
   for(const d of moves){
     const to=nextSpot(t,pos,depth,d)
     const star=hits===depth&&t.marks.includes(to)&&!v.lit.includes(to)
     const wing=v.bird===to
     if(wing)catchable++
     if(!depth&&!star)total.earlyMiss++
     play(line+d,to,depth===2?0:mask|1<<(d>>1),hits+Number(star),score+Number(wing||star))
   }
   if(hits!==depth){
     total.recovery++
     assert.equal(catchable,1,'no unique feather '+node+' '+j+' '+line)
   }else assert.equal(v.bird,undefined)
 }
 play('',t.start,0,0,0)
 assert.ok(gold>0)
 assert.equal(tries,2304)
 total.boards++;total.paths+=tries;total.crowns+=gold
 let greedy=''
 for(let i=0;i<6;i++){
   const v=traceFlight(t,greedy),p=slots.filter(d=>!spent(greedy).includes(d>>1))
   const aim=p.find(d=>{
     const k=nextSpot(t,v.pos,i,d)
     return v.bird!==undefined?k===v.bird:t.marks.includes(k)&&!v.lit.includes(k)
   })
   greedy+=aim??p[0]
 }
 total.greedy+=Number(traceFlight(t,greedy).lit.length===6)
}
total.bestFixed=Math.max(...fixed.values())
assert.deepEqual([total.crowns,total.greedy,total.bestFixed],[7100,472,21])
mkdirSync('artifacts/v078',{recursive:true})
writeFileSync('artifacts/v078/balance.json',JSON.stringify(total,null,2))
console.log(total)
