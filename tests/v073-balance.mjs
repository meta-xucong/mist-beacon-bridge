import {normal,paired,nodes,readArg,clearObject} from './v073-fixtures.mjs'
import {circuit,spare} from '../src/domain/prism.ts'
import {tell,finishers} from '../src/domain/duel.ts'
import {memoryOf} from '../src/domain/feint.ts'
import {optionsFor} from '../src/domain/actionPreview.ts'
import {play,voyage14} from './seas-fixtures.mjs'
import {doubleShot} from '../src/domain/starBow.ts'
import {scaleBook} from '../src/domain/scales.ts'
import {writeFileSync,mkdirSync} from 'node:fs'
import assert from 'node:assert/strict'
// Rebuild all positions from the campaign. The control strategies below
// only compare input columns against each settled position, without
// changing the opponent history from the successful run.
mkdirSync('artifacts/v073',{recursive:true})
const evidence=[]
for(const node of nodes)for(const k of [0,1]){
 let g=paired(node,k),last
 for(let visit=0;visit<12;visit++){
   const s=g.state,a=s.activity,hero=finishers(a)[0],b=circuit(a,hero),skill=tell(a),input=b?.paths.find(x=>x.skill===skill)?.start
   assert.equal(memoryOf(a).wins,visit)
   if(b)assert.ok(input!==undefined)
   const rec={node,k,visit,skill,input,hero,crew:a.party.length,third:!!spare(a),actors:a.turns.map(t=>t.active),prefix:a.turns.map(t=>t.skill),routes:b?.paths.map(x=>x.skill),sameColumn:b?.exits.indexOf(skill)===input,repeat:last===input,parts:b?.crossings}
   last=input
   g.act('switch',{family:hero})
   g.act('attack',readArg(g.state.activity));clearObject(g)
   assert.ok(doubleShot(g.state.activity,hero))
   g.act('shoot',{key:'star',family:hero,action:3})
   assert.equal(scaleBook(g.state).painted,!visit)
   assert.deepEqual(g.state.study,s.study)
   evidence.push(rec)
   if(visit<11){g.act('claim');g.act('sail',{node});g=paired(node,k,g.state)}
 }
}
const all=evidence.filter(t=>t.parts)
function summarize(rows){
 let buckets={}
 for(const t of rows)(buckets[t.node+'-'+t.k]??=[]).push(t)
 const counts=arr=>[0,1,2].map(j=>arr.filter(t=>t.input===j).length)
 const strongest=Object.values(buckets).reduce((r,arr)=>r+Math.max(...counts(arr)),0)
 return {total:rows.length,fixed:counts(rows),sameColumn:rows.filter(t=>t.sameColumn).length,last:rows.filter(t=>t.repeat).length,bestPerOpener:strongest,
 fixedAcrossAll:Object.values(buckets).filter(a=>new Set(a.map(t=>t.input)).size===1).length}
}
const visits=all.filter(t=>t.visit)
const report={wins:evidence.length,first:summarize(all.filter(t=>!t.visit)),visits:summarize(visits),all:summarize(all)}
assert.equal(report.wins,432)
assert.equal(report.visits.total,396)
assert.equal(report.visits.fixedAcrossAll,0)
assert.ok(report.visits.sameColumn<report.visits.total/4)
assert.ok(Math.max(...report.visits.fixed)<report.visits.total/2)
console.log(report)
writeFileSync('artifacts/v073/compare.json',JSON.stringify({report,evidence}))

const starters=[]
for(const node of nodes){
 const s=normal(node).state
 for(const x of s.activity.party)for(const skill of ['light','guard']){
  const g=play(s)
  if(g.state.activity.active!==x)g.act('switch',{family:x})
  if(!optionsFor(g.state.activity).some(t=>t.skill===skill))continue
  g.act('attack',{skill});if(g.state.activity.issued)g.pick();clearObject(g)
  for(const y of s.activity.party)if(y!==x){
   const h=play(g.state);h.act('switch',{family:y})
   const other=skill==='guard'?'light':'guard'
   if(!optionsFor(h.state.activity).some(t=>t.skill===other&&t.health))continue
   h.act('attack',{skill:other});clearObject(h)
   const a=h.state.activity,z=spare(a)
   if(z){
    const board=circuit(a,z)
    if(board.free)starters.push({node,x,y,z,skill,other,k:tell(a),lane:board.paths.find(t=>t.skill===tell(a)).start})
   }
  }
 }
}
function counts(key){
 const buckets={}
 for(const row of starters){
   const id=key(row)
   buckets[id]=(buckets[id]||0)+1
 }
 return Object.entries(buckets).sort((a,b)=>b[1]-a[1])
}
assert.equal(starters.length,78)
assert.equal(new Set(starters.map(t=>t.node)).size,17)
console.log('Total',starters.length,'best',counts(t=>t.x+' '+t.y+' '+t.skill).slice(0,4),'fixed lane',counts(t=>t.x+' '+t.y+' '+t.skill+' '+t.lane).slice(0,4),'distribution',counts(t=>t.lane))
writeFileSync('artifacts/v073/free-list.json',JSON.stringify(starters))

const solo=new Map()
voyage14('F02',true,(id,s)=>solo.set(id,s),false)
let successes=0
for(const node of nodes){
 let g=normal(node,solo.get('story-'+node))
 for(let i=0;i<2;i++){
  assert.equal(g.state.activity.party.length,1)
  for(let t=0;t<2;t++){
   g.act('attack',{skill:'light'})
   if(g.state.activity.issued)g.pick()
   clearObject(g)
  }
  const a=g.state.activity
  assert.equal(spare(a),undefined)
  assert.equal(!!circuit(a,a.active),i>0)
  g.act('attack',readArg(a))
  clearObject(g)
  g.act('shoot',{key:'star',family:a.active,action:3})
  g.reload()
  assert.ok(!scaleBook(g.state).treasure&&!scaleBook(g.state).painted)
  g.act('claim')
  successes++
  if(!i){g.act('sail',{node});g=normal(node,g.state)}
 }
}
assert.equal(successes,36)
console.log('single',successes)
