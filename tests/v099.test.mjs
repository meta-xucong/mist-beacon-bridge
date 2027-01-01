import {test} from 'node:test'
import assert from 'node:assert/strict'
import {blind,checked,accept,status,response,sheet} from '../scripts/review99-rules.mjs'
import {answerCode} from '../src/domain/response.ts'
const meta={version:'test',manifest:'edition'}
const q={id:'item',stamp:'revision',format:'single',choices:[{id:'A'},{id:'B'}],answer:'B'}
const index=new Map([[q.id,q],['alt',{...q,id:'alt'}]])
const row={id:q.id,stamp:q.stamp,solution:'B'}
const pack=(...entries)=>({...meta,kind:blind,entries})
const pass={...row,unique:true,drawing:true,steps:true}
test('0.99 · 逐题回执先盲解、后审校、分歧隔离，不接受事后改答',()=>{
  const attempts=accept(pack(row),meta,index,blind)
  const report=sheet(meta,checked,new Map([[row.id,pass]]))
  assert.throws(()=>accept(report,meta,index,checked))
  const reviews=accept(report,meta,index,checked,undefined,attempts)
  assert.equal(status(q,reviews.get(row.id)),'已核')
  assert.equal(status(q,undefined),'待审')
  assert.equal(status(q,{...pass,solution:'A'}),'隔离')
  for(const k of ['unique','drawing','steps'])assert.equal(status(q,{...pass,[k]:false}),'隔离')
  for(const edit of [{drawing:'true'},{unique:1},{steps:undefined},{solution:'A'},{memo:'x'}]){
    assert.throws(()=>accept({...report,entries:[{...pass,...edit}]},meta,index,checked,undefined,attempts))
  }
})
test('0.99 · 同题号过期、混版、重复或错一行都不改变原件',()=>{
  const prior=accept(pack(row),meta,index,blind)
  const alt={...row,id:'alt'}
  for(const data of [{...pack(alt),version:'old'},{...pack(alt),manifest:'old'},pack(row),pack(alt,alt),pack(alt,{...row,id:'unknown'}),pack({...alt,stamp:'old'}),pack({...alt,solution:null}),pack({...alt,answer:'B'}),pack()]){
    assert.throws(()=>accept(data,meta,index,blind,prior))
    assert.deepEqual([...prior.values()],[row])
  }
  assert.equal(accept(pack(alt),meta,index,blind,prior).size,2)
})
test('0.99 · 盲答四种格式与游戏接收范围一致',()=>{
  for(const format of ['single','match','sequence','number']){
    const card={...q,format}
    for(const input of ['A','AA','B','Z','BC','ABC','CCC','CBA','ACD','',null,true,{},-1,'-10','0.0023','000.10','1e2','10000000','-0','-.1','0.00001']){
      assert.equal(response(card,input),answerCode(card,input))
    }
  }
})
