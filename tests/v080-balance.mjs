// Run after the isolated touch campaign with --save-states.
import {readdirSync,readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import assert from 'node:assert/strict'
import {normal,beats,use,readArg,next,race,clearObject} from './v076-fixtures.mjs'
import {play} from './seas-fixtures.mjs'
import {watch,scores} from '../src/domain/pennants.ts'
import {doubleShot} from '../src/domain/starBow.ts'
import {progress} from '../src/domain/partnerLevel.ts'
import {watchReward} from '../src/domain/mentoring.ts'
import {tell} from '../src/domain/duel.ts'
import {circuit} from '../src/domain/prism.ts'
const dir=process.argv[2]??'artifacts/v080/packaged/release/touch-fast'
const rows=[],misses=[]
for(const file of readdirSync(dir).filter(x=>/sail-(1-[45]|[234]-[1-5])\.json$/.test(x)).sort()){
 const node=file.split('sail-')[1].slice(0,3),init=play(JSON.parse(readFileSync(dir+'/'+file)))
 const from=init.act('sail',{node}),full=race(normal(node,from),true).state
 for(const repeated of [false,true])for(const gold of [true,false]){
  const g=repeated?next(full):normal(node,from)
  const origin=repeated?full:from
  for(const step of beats(g.state.activity,gold))use(g,...step)
  const base=g.state,team=watch(base.activity)
  const branches=[]
  for(const swap of [false,true]){
   const h=play(base)
   if(swap)h.act('switch',{family:team.back})
   const decision=h.state,actor=decision.activity.active
   h.act('attack',readArg(decision.activity));clearObject(h)
   const w=watchReward(h.state),arrows=doubleShot(h.state.activity,actor)?2:1
   const args={family:actor,key:'star',action:3}
   const legacy=play(h.state)
   legacy.act('shoot',args)
   h.act('shoot',{...args,...w&&{option:'watch80',point:w.target}})
   h.reload()
   const {state:s}=h,a=s.activity
   assert.deepEqual(s.study,base.study)
   assert.deepEqual(legacy.state.growth,s.growth)
   assert.deepEqual(legacy.state.activity.turns,a.turns)
   const gain=s.growth.shells-origin.growth.shells
   assert.equal(gain,repeated?0:swap?11:6)
   assert.equal(a.outcome,'clear')
   assert.equal(a.roundsDone,3)
   assert.equal(arrows,swap?2:1)
   assert.equal(s.study.history.length-origin.study.history.length,1)
   if(w){
    assert.ok(!swap&&w.target!=='flag')
    assert.equal(progress(s,w.target).wins-progress(base,w.target).wins,1)
    assert.equal(progress(legacy.state,w.target).wins,progress(base,w.target).wins)
   }
   branches.push({actor,arrows,gain,hp:a.health,energy:a.energy,stars:scores(s.voyage.rivals[node].race??{carry:0,peak:0,tail:''}).current,
     trainee:w?.target,levelled:w&&progress(s,w.target).before!==progress(s,w.target).level})
   // Counter misses never get a mentor. Try every paid exit, retaining failures.
   const v=decision.activity,wire=circuit(v,actor)
   const alternatives=wire?.exits??['guard','light',...v.energy===2?['burst']:[]]
   for(const skill of alternatives.filter(x=>x!==tell(v))){
    const m=play(decision)
    m.act('attack',readArg(v,skill))
    assert.equal(watchReward(m.state),undefined)
    if(m.state.activity.phase==='choose')clearObject(m)
    if(m.state.activity.phase==='choose'&&!m.state.activity.volley.held){
     m.act('attack',readArg(m.state.activity,'light'));clearObject(m)
    }
    if(m.state.activity.volley?.held)m.act('shoot',{family:actor,key:'star',action:m.state.activity.roundsDone})
    m.reload()
    assert.deepEqual(m.state.study,base.study)
    misses.push({node,swap,repeated,gold,skill,hp:m.state.activity.health,outcome:m.state.activity.outcome??m.state.activity.phase})
   }
  }
  rows.push({node,gold,repeated,stay:branches[0],relay:branches[1]})
 }
}
assert.equal(rows.length,68)
for(const repeated of [false,true]){
 const group=rows.filter(x=>x.repeated===repeated)
 const taught=group.filter(x=>x.stay.trainee)
 assert.ok(taught.length)
 console.log({repeated,pairs:group.length,trained:taught.length,up:taught.filter(x=>x.stay.levelled).length,flagGain:group.filter(x=>x.relay.stars>x.stay.stars).length})
}
console.log('Misses',misses.length,'clears',misses.filter(x=>x.outcome==='clear').length)
mkdirSync('artifacts/v080',{recursive:true})
writeFileSync('artifacts/v080/balance.json',JSON.stringify({rows,misses},null,2))
