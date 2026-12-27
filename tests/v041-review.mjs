// Independent review queue. Publish identifiers and coverage, never raw
// prompts, solutions or a synthetic reviewer signature.
import './seas-fixtures.mjs'
import {allQuestions,courses} from '../src/domain/content.ts'
import {deskFor} from '../src/domain/desks.ts'
import {guidance} from '../src/domain/coaching.ts'
import {relation} from '../src/domain/relations.ts'
import {structure} from '../src/domain/study.ts'
import assert from 'node:assert/strict'
import fs from 'node:fs'
const rows=[['教材','题号','同结构卡数','检查内容','原形式','可用表示','检查题意与独立作答','检查图解与数量关系','检查提示层级','结论','复核人','日期']]
const seen=new Set()
for(const c of courses){
  const groups=Object.groupBy(allQuestions.filter(q=>q.ref?.book===c.id),q=>[structure(q),deskFor(q),guidance(q).source,relation(q.prompt)?.shape,q.format].join('|'))
  const sample=Object.values(groups).sort((a,b)=>b.length-a.length)
  const pick=(predicate,kind)=>{
    const choices=sample.find(g=>predicate(g[0])&&!seen.has(g[0].id))
    if(!choices)return
    const q=choices[0]
    seen.add(q.id)
    rows.push([c.title,q.id,choices.length,kind,q.format,deskFor(q)??'原样','','','','待独立复核','',''])
  }
  pick(q=>q.id.startsWith('H41_'),'新增守塔变式')
  pick(q=>!!deskFor(q)&&guidance(q).source==='读题','可写数但仅有通用提示')
  pick(q=>guidance(q).source==='读题','通用提示')
  pick(q=>!!relation(q.prompt),'图与题意')
  pick(q=>!!deskFor(q),'不看选项独立求值')
  pick(q=>q.format==='single'&&!deskFor(q),'保留选项是否必要')
}
assert.equal(new Set(rows.slice(1).map(r=>r[0])).size,48)
assert.equal(seen.size,rows.length-1)
fs.mkdirSync('artifacts/v041',{recursive:true})
fs.writeFileSync('artifacts/v041/review.csv','\ufeff'+rows.map(r=>r.join(',')).join('\r\n')+'\r\n')
console.log('Waiting for independent review',seen.size,'samples in 48 books')
