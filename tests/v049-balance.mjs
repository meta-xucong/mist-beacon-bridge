// Offline analysis only. Each distinct final chart has equal weight, not a prediction of live win rates.
import assert from 'node:assert/strict'
import {draftPool,assemble,witnesses,assess,verdict} from '../src/domain/ladder.ts'
import {targets} from '../src/domain/festival.ts'
import {trace,preview} from '../src/domain/regatta.ts'

function route(map,w,priority){
  let s=''
  while(true){
    const r=trace(map,w,s),b=r.b
    if(b.end)return assess(map,w,s)
    if(priority==='wave'){
      s+=targets(b).hot
      continue
    }
    const scores=[0,1,2].map(k=>{
      const p=preview(b,map,k)
      if(!p)return -Infinity
      const safety=p.shield?50:0
      return safety+(priority==='pearl'?20*p.take:12*p.lamp+5*p.take)+p.damage.reduce((x,y)=>x+y,0)
    })
    s+=scores.indexOf(Math.max(...scores))
  }
}
const seen=new Set(),scripts=new Map()
const tests=['wave','pearl','lamp']
const outcome=Object.fromEntries(tests.map(t=>[t,{wins:0,three:0,perfect:0}]))
let choices=0,unlike=0,lower=0,better=0,equal=0
for(const boss of [0,1])for(const w of [0,1])for(const [left,right] of draftPool(boss,w)){
  choices++
  const full=[]
  for(const x of left)for(const y of right){
    const map=assemble(x,y),key=JSON.stringify([w,map])
    full.push(key)
    if(seen.has(key))continue
    seen.add(key)
    for(const {line} of witnesses(x.chart,y.chart,w)){
      if(assess(map,w,line).lights===2)scripts.set(line,(scripts.get(line)||0)+1)
    }
    const [wave,,lamp]=tests.map(t=>{
      const s=route(map,w,t)
      outcome[t].wins+=+s.won
      outcome[t].three+=+(s.stars===3)
      outcome[t].perfect+=+(s.stars===3&&s.lights===2)
      return s
    })
    const diff=verdict(1000,1000,lamp,wave).delta[0]
    if(!diff)equal++
    else if(diff>0)better++
    else lower++
  }
  if(new Set(full).size===4)unlike++
}
const most=Math.max(...scripts.values())
assert.equal(choices,unlike)
assert.equal(seen.size,470)
assert(most<seen.size)
for(const t of tests)assert(outcome[t].perfect<seen.size)
console.log(JSON.stringify({choices,unique:seen.size,distinctPerfectRoutes:scripts.size,mostForOneSequence:most,outcome,lampVsWave:{better,equal,lower}},null,2))
