import {mkdirSync,readFileSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {spawnSync} from 'node:child_process'
const dir='artifacts/v020/review-fixture/'
mkdirSync(dir,{recursive:true})
const run=(expected,...args)=>{
  const result=spawnSync(process.execPath,['scripts/review20.mjs','--fixture',...args],{encoding:'utf8',windowsHide:true})
  assert.equal(result.status,expected,result.stderr)
  return result.stdout
}
const file=(name,rows)=>{
  const path=dir+name+'.jsonl'
  writeFileSync(path,rows.map(x=>JSON.stringify(x)).join('\n'))
  return path
}
const read=name=>readFileSync(dir+name+'.jsonl','utf8').trim().split('\n').map(x=>JSON.parse(x))
assert.match(run(0),/12284/)
const blind=read('blind')
assert.equal(blind.length,12284)
assert.ok(blind.every(q=>!['answer','explanation','hint'].some(k=>k in q)))
const key=read('after-solve').slice(0,2)
const data=key.map(({id,revision,answer},n)=>({id,revision,solution:n?'dummy':answer,hint:true,drawing:true,unique:true}))
const signal=file('wrong',[{id:blind[4].id,revision:blind[4].revision,first:20,wrong:15,disputed:1}])
run(2,'--returns',file('results',data),'--errors',signal)
assert.equal(read('blind')[0].id,blind[4].id)
assert.deepEqual(read('hold').map(v=>v.id),[key[1].id])
run(1,'--returns',file('bad',[data[0],data[0]]))
run(1,'--returns',file('bad',[{...data[0],revision:0}]))
run(1,'--errors',file('bad',[{...read('wrong')[0],name:'fixture'}]))
console.log('PASS 全册盲解无答案、争议排序、错答隔离、冲突版本、重复与身份字段拒绝，仅合成回填')
