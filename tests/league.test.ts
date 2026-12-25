import test from 'node:test'
import assert from 'node:assert/strict'
import {league,period} from '../server/league.ts'
import {allQuestions,lands} from '../src/domain/content.ts'
import type {Weekly} from '../src/platform/week.ts'
const monday=Date.parse('2026-12-20T16:00:00Z')
test('服务端发局、断线、重发、每周上海零点、两人同分与重开保留最佳',()=>{
  const db=league(':memory:')
  try{
    assert.equal(period(monday-1),'2026-12-14')
    assert.equal(period(monday),'2026-12-21')
    const call=(body:Parameters<typeof db.request>[0])=>db.request(body,monday)
    const a=call({op:'open'}).token!,b=call({op:'open'}).token!
    assert.notEqual(a,b)
    const first=call({op:'start',token:a}).view.match!
    const action={op:'move' as const,token:a,id:first.id,step:0,key:'light'}
    assert.throws(()=>call({...action,key:'burst'}))
    assert.throws(()=>call({...action,token:b}))
    assert.throws(()=>call(Object.assign({op:'open' as const},{score:9999})))
    assert.throws(()=>call({op:'open',token:'invalid'}))
    const q=call(action).view.match!
    assert.throws(()=>call(action))
    assert.equal(q.phase,'ask')
    assert.ok(!('answer' in q)&&!('quiz' in q))
    assert.deepEqual(call({op:'start',token:a}).view.match,q)
    assert.throws(()=>db.request({...action,step:1},monday+7*86400000))
    function win(token:string):Weekly{
      let v=call({op:'start',token}).view
      for(let i=0;i<40&&v.match!.phase!=='win';i++){
        const r=v.match!
        const item=allQuestions.find(q=>q.prompt===r.prompt)
        const key=r.phase==='rope'?lands[0].order[r.rope]:r.phase==='ask'?
          (r.round===1&&!r.removed.length?item!.choices.find(c=>c.id!==item!.answer)!.id:item!.answer):
          r.incoming>=8&&r.fog>15?'guard':r.energy===2?'burst':'light'
        v=call({op:'move',token,id:r.id,step:r.step,key}).view
      }
      assert.equal(v.match!.phase,'win')
      return v
    }
    const one=win(a),two=win(b)
    assert.ok(one.best>0)
    assert.equal(two.best,one.best)
    assert.deepEqual(two.rows.map(it=>it.rank),[1,1])
    assert.ok(!JSON.stringify(two).includes(a))
    const again=call({op:'start',token:a}).view.match!
    assert.notEqual(again.id,first.id)
    const exit=call({op:'exit',token:a,id:again.id,step:0}).view
    assert.equal(exit.best,one.best)
    assert.throws(()=>call({op:'exit',token:a,id:again.id,step:0}))
    const next=db.request({op:'open',token:a},monday+7*86400000).view
    assert.deepEqual([next.best,next.rank,next.match,next.rows.length],[0,0,undefined,0])
  }finally{db.close()}
})

test('隔离船号接续仅一次，换码、过期与删除不影响另一人',()=>{
  const db=league(':memory:')
  try{
    const a=db.request({op:'open'},monday).token!,b=db.request({op:'open'},monday).token!
    const active=db.request({op:'start',token:a},monday).view
    const issue=()=>db.boat({op:'issue',token:a},monday).code!
    const old=issue(),code=issue()
    assert.throws(()=>db.boat({op:'restore',code:old},monday))
    const token=db.boat({op:'restore',code},monday+1).token!
    assert.throws(()=>db.request({op:'open',token:a},monday+1))
    assert.throws(()=>db.boat({op:'restore',code},monday+1))
    assert.deepEqual(db.request({op:'open',token},monday+1).view,active)
    const expired=db.boat({op:'issue',token},monday+1).code!
    assert.throws(()=>db.boat({op:'restore',code:expired},monday+600001))
    assert.ok(db.boat({op:'forget',token},monday+600002).erased)
    assert.throws(()=>db.request({op:'open',token},monday+600003))
    assert.notEqual(db.request({op:'open',token:b},monday+600003).view.alias,active.alias)
  }finally{db.close()}
})
