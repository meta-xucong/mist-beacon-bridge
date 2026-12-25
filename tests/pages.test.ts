import test from 'node:test'
import assert from 'node:assert/strict'
import {updateBoard} from '../src/platform/pages-week.ts'
import {question,lands,allQuestions} from '../src/domain/content.ts'
import {league} from '../server/league.ts'
import type {Order,Weekly} from '../src/platform/week.ts'

const monday=Date.parse('2026-12-20T16:00:00Z')
function fixture(){
  let serial=0,board:Parameters<typeof updateBoard>[0]
  return (id:string,order:Order,now=monday)=>{
    const reply=updateBoard(structuredClone(board),id,order,now,()=>String(++serial),()=>0)
    board=reply.board
    return reply.view
  }
}

function win(send:(cmd:Order)=>Weekly){
  let v=send({op:'start'})
  for(let n=0;n<50&&v.match?.phase!=='win';n++){
    const m=v.match!
    const q=allQuestions.find(q=>q.prompt===m.prompt)
    const key=m.phase==='ask'?q!.answer:m.phase==='rope'?lands[0].order[m.rope]:
      m.incoming>=8&&m.fog>15?'guard':m.energy===2?'burst':'light'
    v=send({op:'move',id:m.id,step:m.step,key})
  }
  assert.equal(v.match?.phase,'win')
  return v
}
test('Pages and the SQLite league agree on score, ties, and personal best',()=>{
  const db=league(':memory:'),call=fixture()
  try{
    for(const id of ['first','second']){
      const token=db.request({op:'open'},monday).token
      call(id,{op:'open'})
      const a=win(order=>call(id,order))
      const b=win(order=>db.request({...order,token},monday).view)
      assert.deepEqual({...a,match:undefined},{...b,match:undefined})
      assert.equal(a.best,265)
      assert.equal(a.rank,1)
      const r=call(id,{op:'start'}).match!
      assert.equal(call(id,{op:'exit',id:r.id,step:r.step}).best,a.best)
    }
    assert.deepEqual(call('first',{op:'open'}).rows.map(r=>r.rank),[1,1])
  }finally{db.close()}
})

test('Pages rejects duplicate and stale orders, never exposes the next answer, rolls over on Monday',()=>{
  const call=fixture(),id='first'
  const go=(order:Order)=>call(id,order)
  assert.throws(()=>go({op:'start'}))
  assert.equal(call(id,{op:'open'},monday-1).period,'2026-12-14')
  assert.equal(go({op:'open'}).period,'2026-12-21')
  assert.throws(()=>call(id,{op:'open'},monday-1))
  const r=go({op:'start'}).match!
  const move:Order={op:'move',id:r.id,step:0,key:'light'}
  assert.throws(()=>go({...move,key:'burst'}))
  assert.throws(()=>go(Object.assign({op:'open' as const},{score:900})))
  const quiz=go(move).match!
  assert.equal(quiz.phase,'ask')
  assert.ok(!('quiz' in quiz)&&!('answer' in quiz))
  assert.throws(()=>go(move))
  assert.deepEqual(go({op:'start'}).match,quiz)
  const q=allQuestions.find(q=>q.prompt===quiz.prompt)!
  assert.equal(question(q.id).answer,q.answer)
  const error={...move,step:1,key:q.choices.find(c=>c.id!==q.answer)!.id}
  assert.deepEqual(go(error).match!.removed,[error.key])
  assert.throws(()=>go({...error,step:2}))
  call('second',{op:'open'})
  assert.throws(()=>call('second',{...move,step:2,key:q.answer}))
  const next=monday+7*86400000
  assert.throws(()=>call(id,{...move,step:2,key:q.answer},next))
  const blank=call(id,{op:'open'},next)
  assert.equal(blank.match,undefined)
  assert.equal(blank.best,0)
})

test('第二周换宠与挡浪奖励，两个环境等分，归档不带答题记录且保留八周',()=>{
  const db=league(':memory:'),call=fixture(),now=monday+604800000
  try{
    const token=db.request({op:'open'},now).token!
    call('first',{op:'open'},now)
    const a=win(order=>call('first',order,now))
    const b=win(order=>db.request({...order,token},now).view)
    assert.ok(a.match?.storm&&a.match.saved)
    assert.equal(a.best,b.best)
    assert.notEqual(a.best,265)
    let board:Parameters<typeof updateBoard>[0]
    for(let i=0;i<13;i++){
      board=updateBoard(board,'a',{op:'open'},now+i*604800000,()=>'',()=>0).board
    }
    assert.ok(board)
    assert.equal(board.history?.length,8)
    assert.ok(!JSON.stringify(board.history).includes('profile'))
  }finally{db.close()}
})
