import assert from 'node:assert/strict'
import {mkdirSync,writeFileSync} from 'node:fs'
import {normal,race,next,nodes,use,readArg,clearObject,full} from './v074-fixtures.mjs'
import {normal as legacy} from './v073-fixtures.mjs'
import {watch,scores,formation} from '../src/domain/pennants.ts'
import {freePair} from '../src/domain/prism.ts'
import {play} from './seas-fixtures.mjs'
const out='artifacts/v074'
mkdirSync(out,{recursive:true})
const results=[],fixed={}
for(const node of nodes.slice(1)){
 const start=normal(node).state,prior=legacy(node).state
 const ids=[...start.activity.party].sort()
 assert.equal(start.activity.fog,prior.activity.fog)
 assert.equal(start.activity.health,prior.activity.health)
 for(const i of ids)for(const j of ids)if(i!==j){
  for(const light of [true,false]){
   const pair=light?[[i,'light'],[j,'guard']]:[[j,'guard'],[i,'light']]
   const key=pair.map(a=>a.join('-')).join('/')
   const row=fixed[key]??={before:0,after:0,repeat:0,seen:0}
   for(const [label,seed] of [['before',prior],['after',start]]){
    const g=play(seed)
    for(const p of pair)use(g,...p)
    if(freePair(g.state.activity))row[label]++
   }
   for(let n=1;n<=300;n++){
    const f=formation(node,ids,n)
    if(f.light===i&&f.guard===j)row.repeat++
    row.seen++
   }
  }
 }
 let s=race(play(start)).state
 const legs=[],payment=s.growth.shells
 for(let n=1;n<=30;n++){
  const g=next(s),a=g.state.activity,f=watch(a)
  assert.notEqual(f.back,watch(s.activity).back)
  const gold=n%3!==1,miss=n%7===0
  const before=s.study.history.length
  s=race(g,gold,miss).state
  const row=s.voyage.rivals[node].race
  const score=scores(row)
  assert.equal(row.legs,n)
  assert.equal(Number(row.tail.at(-1)),gold?miss?0:2:1)
  assert.equal(s.growth.shells,payment)
  legs.push({n,...f,goldFirst:gold,miss,mark:row.tail.at(-1),...score,questions:s.study.history.length-before,shells:s.growth.shells-start.growth.shells})
 }
 assert.equal(new Set(legs.map(x=>x.back)).size,3)
 assert.equal(new Set(legs.map(x=>x.gold===x.light)).size,2)
 assert.equal(new Set(legs.map(x=>x.light+'-'+x.guard)).size,6)
 results.push({node,legs})
}
const high=Math.max(...Object.values(fixed).map(v=>v.after))
assert.ok(high<=4)
console.table(fixed)
writeFileSync(out+'/balance.json',JSON.stringify({fixed,results},null,2))
console.log('PASS 12 openings x 17 battles x 2 versions, 17 x 30 full rematches. Fixed opener max',high,'/17')

// Keep all 18 late-game receipts in the same save and alternate the order,
// so that evidence from another island is verified after every landing.
import {album} from './v025-fixtures.mjs'
import {pack} from '../src/platform/save.ts'
let voyage=play(album)
for(let pass=0;pass<3;pass++){
 const route=pass%2?nodes.slice().reverse():nodes
 for(const node of route){
   voyage.act('sail',{node})
   voyage=normal(node,voyage.state)
   race(voyage,pass!==2,pass===2)
   voyage.act('claim')
   voyage.reload()
   if(pass)assert.equal(voyage.state.voyage.rivals[node].race.tail,pass===1?'2':'21')
 }
 const v=voyage.state.voyage
 assert.equal(Object.keys(v.pennants).length,pass?18:0)
 console.log('SAVE pass',pass,Object.keys(v.pennants).length,'pennants',Buffer.byteLength(JSON.stringify(pack(voyage.state))),'bytes')
}

// Conservative play may finish a stage, but may not collect race stars.
import {valid} from '../src/domain/game.ts'
import {tell} from '../src/domain/duel.ts'
let low=100,ran=0,loss=0
for(const node of nodes.slice(1)){
 const seed=next(full(node)).state
 for(const one of ['light','guard'])for(const two of ['light','guard','burst']){
  if(one==='guard'&&two==='guard')continue
  const g=play(seed)
  use(g,seed.activity.active,one)
  if(two==='burst'&&g.state.activity.energy<2)continue
  use(g,seed.activity.active,two)
  const a=g.state.activity
  if(a.health){
    const wrong=tell(a)==='light'?'burst':'light'
    g.act('attack',readArg(a,wrong));clearObject(g)
  }
  low=Math.min(g.state.activity.health,low)
  if(!g.state.activity.health){
    g.act('begin',{node});g.reload()
    assert.deepEqual(watch(g.state.activity),watch(seed.activity))
    loss++
  }else{
    const b=g.state.activity
    g.act('attack',readArg(b,'light'));clearObject(g)
    g.act('shoot',{family:b.active,key:'star',action:4})
    assert.equal(scores(g.state.voyage.rivals[node].race).current,0)
    assert.ok(valid(g.state))
  }
  ran++
 }
}
console.log({low,ran,loss})
assert.ok(ran>=68)
