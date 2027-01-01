// Local review only. Neither the exported sheet nor reviewer data are part of a build.
import {readFileSync as read,writeFileSync as write,mkdirSync} from 'node:fs'
import assert from 'node:assert/strict'
import {installLibrary,allQuestions,courses} from '../src/domain/content.ts'
if(!process.argv.includes('--fixture'))throw Error('历史审校已封存。请用 node scripts/review99.mjs 从当前发行版生成盲解和复核材料。')
const dir=process.argv.includes('--fixture')?'artifacts/v020/review-fixture/':'artifacts/v020/review/'
mkdirSync(dir,{recursive:true})
installLibrary(JSON.parse(read('.local-bank/bank.json','utf8')))
const cards=allQuestions.filter(q=>q.ref), index=new Map(cards.map(q=>[q.id,q]))
assert.equal(index.size,cards.length)
const entries=option=>{
  const n=process.argv.indexOf(option)
  if(n<0)return new Map()
  const rows=read(process.argv[n+1],'utf8').trim().split(/\r?\n/).filter(Boolean).map(s=>JSON.parse(s))
  assert.ok(rows.length>0)
  const map=new Map()
  for(const r of rows){
    const card=index.get(r.id)
    assert.ok(card&&r.revision===card.revision&&!map.has(r.id),'unknown, repeated or stale review')
    const tally=option==='--errors'
    assert.ok(Object.keys(r).every(k=>(tally?['id','revision','wrong','first','disputed']:['id','revision','solution','drawing','hint','unique']).includes(k)))
    if(tally){
      assert.ok([r.wrong,r.first,r.disputed].every(n=>Number.isSafeInteger(n)&&n>=0)&&r.first>=r.wrong)
    }else assert.ok(typeof r.solution==='string'&&r.solution.trim()&&[r.drawing,r.hint,r.unique].every(v=>typeof v==='boolean'))
    map.set(r.id,r)
  }
  return map
}
const audit=entries('--returns'), stats=entries('--errors'), siblings=new Map()
for(const q of cards)siblings.set(q.evidenceId,(siblings.get(q.evidenceId)??0)+1)
const rows=cards.map(q=>{
  const r=audit.get(q.id),s=stats.get(q.id)
  const reason=!r?'待核':!r.unique||!r.hint||!r.drawing||r.solution!==q.answer?'隔离':'已核'
  return {q,reason,risk:[s?.disputed||0,s?.first?s.wrong/s.first:0,siblings.get(q.evidenceId),Number(q.id.startsWith('H20_'))]}
}).sort((a,b)=>a.q.subject.localeCompare(b.q.subject)||b.risk[0]-a.risk[0]||b.risk[1]-a.risk[1]||b.risk[2]-a.risk[2]||b.risk[3]-a.risk[3]||a.q.id.localeCompare(b.q.id))
const exportRows=(file,list)=>write(dir+file+'.jsonl',list.map(o=>JSON.stringify(o)).join('\n')+'\n')
exportRows('blind',rows.filter(v=>v.reason==='待核').map(({q})=>{
  const {id,revision,prompt,format,choices,reasons,diagram,subject}=q
  return {id,revision,subject,book:q.ref.book,prompt,format,choices,reasons,diagram}
}))
exportRows('after-solve',rows.map(({q,reason})=>({id:q.id,revision:q.revision,reason,answer:q.answer,hint:q.hint,explanation:q.explanation})))
exportRows('hold',rows.filter(v=>v.reason==='隔离').map(({q})=>({id:q.id,revision:q.revision,evidenceId:q.evidenceId})))
const table=courses.map(c=>{
  const list=rows.filter(r=>r.q.ref.book===c.id)
  const count=f=>list.filter(({q})=>f(q)).length
  const diag=count(q=>q.kind==='diagnostic')
  const totals=['已核','待核','隔离'].map(key=>list.filter(r=>r.reason===key).length)
  assert.equal(totals.reduce((a,b)=>a+b),list.length)
  return [c.id,c.title,list.length,...totals,new Set(list.map(v=>v.q.evidenceId)).size,count(q=>q.kind==='base'&&q.format!=='single'),diag,c.points.reduce((n,p)=>n+(p.id==='Kmath_2b_rjb_2'?1:p.prerequisites?.length??0),0),diag?'复查首答与前置':'缺摸底题'].join(',')
})
const csv=['册号,教材,题卡,已核,待核,隔离,计分身份,基础操作题,摸底,前置关系,下一项',...table].join('\n')+'\n'
write(dir+'books.csv','\ufeff'+csv)
if(!stats.size&&!audit.size&&!process.argv.includes('--fixture'))write('docs/下一阶段/V0.20-48册核对.csv','\ufeff'+csv)
const disputed=rows.filter(v=>v.reason==='隔离').length
console.log(courses.length,'册',cards.length,'题卡','已核',audit.size-disputed,'待核',cards.length-audit.size,'隔离',disputed,'实测首答统计',stats.size)
if(disputed)process.exitCode=2
