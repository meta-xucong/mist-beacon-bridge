// Fixed draw schedule: do not count diagnostic/transfer/letters as base draws.
// This isolates selection, separate from the two actual campaigns.
import {initial,command} from '../src/domain/model.ts'
import {apply} from '../src/domain/game.ts'
import {assignSubject} from '../src/domain/school.ts'
import {installLibrary,campaign,courses} from '../src/domain/content.ts'
import {stagePool,pool,structure} from '../src/domain/study.ts'
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import assert from 'node:assert/strict'
installLibrary(JSON.parse(readFileSync('.local-bank/bank.json','utf8')))
const out='artifacts/v033/'
mkdirSync(out,{recursive:true})
const table=[['册','抽取','结构','相邻同结构','隔一题同结构','相邻同主题','首岛结构','分糖','操作种类','末塔结构','重复卡号']]
for(const book of courses){
  let s=initial('island','2026-12-24')
  for(const [op,args] of [['start',{}],['adopt',{family:'F03'}],['settings',{key:'chooseBook',point:book.id,option:'keep'}]]){
    const r=apply(s,command(s,op,args));assert.ok(r.ok,book.id);s=r.state
  }
  Object.assign(s.activity,assignSubject(s))
  const base=pool(s),draws=[]
  for(const [i,d] of campaign.entries()){
    const tower=d.type==='守塔'
    Object.assign(s.activity,{courseStep:i+1,node:d.node})
    for(let j=0;j<(tower?4:i===3||i===4?3:2);j++){
      s.activity.roundsDone=j*2
      const [q]=stagePool(s,base,tower)
      assert.equal(q.ref.book,book.id)
      assert.ok(q.ref.rank<=i+1&&q.difficulty<=s.selection.difficultyCap)
      assert.equal(q,stagePool(s,base,tower)[0])
      draws.push(q)
      s.study.history.push({id:q.id,kind:tower?'tower':'practice',done:true,first:'right',evidenceId:q.evidenceId})
      if(!s.study.seen.includes(q.evidenceId))s.study.seen.push(q.evidenceId)
    }
  }
  const shapes=draws.map(structure),head=shapes.slice(0,16)
  const row=[book.title,shapes.length,new Set(shapes).size,
    shapes.filter((v,i)=>v===shapes[i-1]).length,shapes.filter((v,i)=>v===shapes[i-2]).length,
    draws.filter((q,i)=>q.point===draws[i-1]?.point).length,new Set(head).size,head.filter(s=>s.includes('颗糖平分')).length,
    new Set(draws.map(q=>q.format)).size,new Set(shapes.slice(-4)).size,shapes.length-new Set(draws.map(q=>q.id)).size]
  table.push(row)
  if(book.id==='math_2b_rjb'){
    console.log('二下',row,draws.slice(0,16).map(q=>q.prompt),shapes.slice(-4))
    assert.ok(row[6]>=10&&row[7]<=3&&row[9]>=3)
  }
}
writeFileSync(out+'选题间隔.csv','\ufeff'+table.map(r=>r.join(',')).join('\r\n'))
assert.equal(table.length,49)
console.log('PASS 48 册固定抽取，24 站各抽 2–4 张。合计',table.slice(1).reduce((a,r)=>a.map((v,i)=>i?v+r[i]:''),table[0].map(()=>0)))
