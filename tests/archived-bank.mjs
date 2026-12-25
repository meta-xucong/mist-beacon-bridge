import {clarify} from '../scripts/clarity.mjs'
// Local-only compatibility replay. The previous private bank is never bundled.
import fs from 'node:fs'
import assert from 'node:assert/strict'
import {installLibrary,question} from '../src/domain/content.ts'
import {apply,valid} from '../src/domain/game.ts'
import {initial,command} from '../src/domain/model.ts'
import {issue} from '../src/domain/study.ts'
import {pack,unpack} from '../src/platform/save.ts'
const read=name=>JSON.parse(fs.readFileSync('.local-bank/'+name+'.json','utf8'))
const archived=read('bank-412')
installLibrary(read('bank'))
const step=(s,op,args={})=>{
  const r=apply(s,command(s,op,args),s.day)
  assert.ok(r.ok,[op,s.activity.issued?.item,r.reason].join(' '))
  return r.state
}
const launch=step(step(initial('island'),'start'),'adopt',{family:'F02'})
let checked=0
for(const c of archived.courses){
  const s=launch.voyage.school.library===c.id?structuredClone(launch):step(launch,'settings',{key:'library',point:c.id})
  s.selection.points=c.points.map(p=>p.id)
  const boat=step(step(s,'sail',{node:'1-1'}),'land')
  for(const old of archived.items.filter(q=>q.ref.book===c.id)){
    const current=question(old.id)
    const expected=structuredClone(old)
    clarify(expected)
    assert.deepEqual(current.choices,expected.choices)
    assert.deepEqual(current.choices.map(c=>c.id),old.choices.map(c=>c.id))
    for(const key of ['point','unit','answer','revision','evidenceId','family','difficulty','kind'])assert.deepEqual(current[key],old[key],old.id+' '+key)
    const attempt=structuredClone(boat)
    // A transfer can only have been issued from a two-star topic.
    if(old.kind==='transfer')attempt.study.stars[old.point]=2
    issue(attempt,old,old.kind==='base'?'practice':old.kind,'light')
    assert.ok(valid(attempt),old.id)
    const restored=unpack(pack(attempt),'island')
    assert.deepEqual(restored.activity.issued,attempt.activity.issued)
    const incorrect=old.choices.find(c=>c.id!==old.answer).id
    const wrong=step(restored,'pick',{option:incorrect})
    const resumed=unpack(pack(wrong),'island')
    assert.equal(resumed.activity.issued.item,old.id)
    assert.ok(resumed.activity.issued.eliminated.includes(incorrect))
    const done=step(resumed,'pick',{option:old.answer})
    assert.equal(done.activity.roundsDone,1)
    assert.equal(done.study.history[0].first,'wrong')
    assert.deepEqual(done.selection.points,s.selection.points)
    checked++
  }
}
assert.equal(checked,412)
console.log('PASS 上版卡片，旧范围、锁题、错选、恢复、订正',checked)
