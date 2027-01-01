// Compare the same opening and answer before choosing the third hand.
// Retain actual rewards after saving and reopening, not estimates on a card.
import assert from 'node:assert/strict'
import {writeFileSync} from 'node:fs'
import {play} from '../tests/seas-fixtures.mjs'
import {normal,nodes,use,readArg} from '../tests/v076-fixtures.mjs'
import {watchReward} from '../src/domain/mentoring.ts'
import {watch} from '../src/domain/pennants.ts'
import {shoreStroke} from '../src/domain/relay.ts'
import {sweep} from '../src/domain/prism.ts'
import {passage} from '../src/domain/seas.ts'

const data=[]
for(const node of nodes.filter(n=>n[0]!=='1')){
 const initial=normal(node,undefined,'coast993').state
 const g=play(initial),a=initial.activity,f=watch(a),first=shoreStroke(a,0)
 use(g,f[first],first)
 use(g,first==='light'?f.guard:f.light,shoreStroke(g.state.activity,1))
 const preview=watchReward(g.state,true)
 assert.ok(preview)
 for(const stay of [true,false]){
   const v=play(g.state)
   if(!stay)v.act('switch',{family:f.back})
   v.act('attack',readArg(v.state.activity))
   const hand=v.state.activity.active,aid=watchReward(v.state)
   assert.deepEqual(aid,stay?preview:undefined)
   const shot={key:'star',family:hand,action:3}
   const teach={...shot,option:'watch80',point:preview.target}
   if(!stay)v.no('shoot',teach)
   v.act('shoot',stay?teach:shot)
   v.no('shoot',stay?teach:shot)
   v.reload()
   const end=v.state,b=end.activity
   assert.equal(b.phase,'won')
   assert.equal(passage(b).boats,2)
   assert.equal(sweep(b),!stay)
   assert.equal(end.voyage.pets.wins?.[preview.target]?.[node]===b.id,stay)
   const gain=end.growth.shells-initial.growth.shells,questions=end.study.history.length-initial.study.history.length
   assert.equal(questions,1)
   data.push({node,hand,mode:stay?'mentor':'team',gain,questions,target:aid?.target,steps:b.roundsDone})
 }
}
assert.equal(data.length,30)
writeFileSync('artifacts/v0993/experience/choices.json',JSON.stringify(data,null,2))
for(const k of ['mentor','team']){
 const rows=data.filter(d=>d.mode===k)
 console.log(k,rows.length,'battles,',rows.reduce((s,r)=>s+r.gain,0),'shells,',rows.filter(r=>r.target).length,'mentor credits,',rows.reduce((s,r)=>s+r.questions,0),'questions')
}
