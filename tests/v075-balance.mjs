import assert from 'node:assert/strict'
import {mkdirSync,writeFileSync} from 'node:fs'
import {normal,race,next,nodes,purple} from './v075-fixtures.mjs'
import {watch} from '../src/domain/pennants.ts'
import {normal as prior,full as oldFull,next as oldNext,beats,use,readArg,clearObject} from './v074-fixtures.mjs'
import {emptySail,chartSail,advanceSail} from '../src/domain/starSail.ts'
import {pack} from '../src/platform/save.ts'
import {play} from './seas-fixtures.mjs'
import {album} from './v025-fixtures.mjs'

const out='artifacts/v075'
mkdirSync(out,{recursive:true})
const choose=(node,sail=emptySail())=>{
 const {gold,filled}=chartSail(node,sail)
 return !filled.includes(gold)
}
// Compare colour strategies assuming perfect execution for both. Ignore the
// position of the icons only for the fixed patterns.
const routes={}
for(const code of ['111','112','121','122','211','212','221','222','icons']){
 const values=nodes.map(node=>{
   let s=emptySail()
   for(let i=0;i<120;i++){
     const gain=code==='icons'?(choose(node,s)?2:1):Number(code[i%3])
     s=advanceSail(node,s,gain,true)
   }
   return {node,...s}
 })
 const sum=k=>values.reduce((n,s)=>n+s[k],0)
 routes[code]={laps:sum('laps'),perfect:sum('fine'),best:Math.max(...values.map(s=>s.best))}
 if(code==='111'||code==='222')assert.equal(sum('laps'),0)
 if(code==='icons')assert.equal(sum('fine'),40*nodes.length)
 else assert.ok(sum('fine')<40*nodes.length)
}
console.table(routes)
// Play all three single shots in the previous format on the same 17 stages.
// Count awards, including after a failed catch and its free follow-up.
let oldAwards=0
for(const node of nodes.slice(1)){
 const g=oldNext(oldFull(node)),catcher=watch(g.state.activity).back
 for(const [id,skill] of beats(g.state.activity,true))use(g,id,skill)
 g.act('switch',{family:catcher})
 const a=g.state.activity
 for(let i=0;i<3;i++){
   const z=play(g.state)
   z.act('attack',{...readArg(a),option:String(i)})
   clearObject(z)
   if(!z.state.activity.volley?.held){
    z.act('attack',readArg(z.state.activity,'light'))
    clearObject(z)
   }
   z.act('shoot',{key:'star',family:catcher,action:z.state.activity.roundsDone})
   if(z.state.voyage.rivals[node].race.tail==='2')oldAwards++
 }
}
assert.equal(oldAwards,17)
console.log('PASS V0.74',oldAwards,'double stars in 51 ordered attempts')
const results=[],orders={}
let gold=0,blue=0
for(const node of nodes.slice(1)){
 const start=normal(node).state.activity,old=prior(node).state.activity
 assert.equal(start.fog,old.fog)
 assert.equal(start.health,old.health)
 let s=purple(node)
 const legs=[],payment=s.growth.shells
 for(let i=0;i<36;i++){
  const before=s.study.history.length
  const pickGold=choose(node,s.voyage.rivals[node].race.sail)
  const g=race(next(s),pickGold)
  s=g.state
  const r=s.voyage.rivals[node].race
  const order=s.activity.turns[2].twin
  if(pickGold){
   assert.ok(order)
   orders[order]=(orders[order]??0)+1
   gold++
  }else{
   assert.equal(order,undefined)
   blue++
  }
  assert.equal(s.study.history.length-before,1)
  assert.equal(s.growth.shells,payment)
  assert.equal(Number(r.tail.at(-1)),pickGold?2:1)
  assert.equal(r.sail.chain,Math.floor((i+1)/3))
  legs.push({gain:r.tail.at(-1),order,...r.sail})
 }
 results.push({node,legs})
}
assert.equal(Object.keys(orders).length,6)
const fixed=Math.max(...Object.values(orders))
const clockwise=Object.entries(orders).reduce((n,[k,v])=>n+((Number(k[1])-Number(k[0])+3)%3===1?v:0),0)
console.log('PASS',gold,'gold',blue,'blue',orders,{fixed,clockwise,reverse:gold-clockwise})
assert.ok(fixed*4<gold&&Math.max(clockwise,gold-clockwise)*3<gold*2)
let g=play(album)
for(let pass=0;pass<10;pass++){
 const route=pass%2?nodes.slice().reverse():nodes
 for(const node of route){
  g.act('sail',{node})
  g=normal(node,g.state)
  race(g,pass<7||choose(node,g.state.voyage.rivals[node].race.sail))
  g.act('claim')
  g.reload()
 }
}
for(const node of nodes)assert.equal(g.state.voyage.rivals[node].race.sail.chain,1)
const bytes=Buffer.byteLength(JSON.stringify(pack(g.state)))
console.log('PASS 18 concurrent records x 10 visits with reload',bytes)
writeFileSync(out+'/balance.json',JSON.stringify({routes,results,gold,blue,orders,bytes,oldAwards,fixed,clockwise},null,2))
