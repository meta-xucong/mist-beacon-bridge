// A complete, legal campaign per book. This is independent of the fixed base-draw schedule.
import {voyage14} from './seas-fixtures.mjs'
import {question,courses} from '../src/domain/content.ts'
import {structure,procedure} from '../src/domain/study.ts'
import {valid} from '../src/domain/game.ts'
import assert from 'node:assert/strict'
import fs from 'node:fs'
const table=[['教材','题数','不重复卡号','结构','相邻同结构','隔题同结构','相邻同操作方法','操作种类','选择','填数','排序','配对','第一岛结构','末塔结构','经验']]
assert.equal(courses.length,48)
for(const book of courses){
  let head
  const s=voyage14('F02',true,(key,state)=>{
    if(key==='map-2-1')head=state.study.history.length
  },true,book.id)
  assert.ok(valid(s)&&s.voyage.school.library===book.id&&s.growth.clears.length===24)
  const learn=h=>h.kind!=='invite'&&h.done
  const cards=s.study.history.filter(learn).map(h=>question(h.id))
  assert.ok(cards.length>24&&cards.every(q=>q.ref?.book===book.id),book.id)
  const first=s.study.history.slice(0,head).filter(learn).map(h=>question(h.id))
  const shapes=cards.map(structure),ops=cards.map(q=>q.format)
  const row=[book.title,cards.length,new Set(cards.map(q=>q.id)).size,new Set(shapes).size,
    shapes.filter((v,i)=>v===shapes[i-1]).length,shapes.filter((v,i)=>v===shapes[i-2]).length,
    cards.filter((q,i)=>i&&procedure(q)===procedure(cards[i-1])).length,new Set(ops).size,
    ...['single','number','sequence','match'].map(k=>ops.filter(s=>k===s).length),
    new Set(first.map(structure)).size,new Set(shapes.slice(-4)).size,s.growth.xp]
  console.log(row.join(' '))
  table.push(row)
}
const rows=table.slice(1)
fs.mkdirSync('artifacts/v033',{recursive:true})
fs.writeFileSync('artifacts/v033/四岛实发.csv','\ufeff'+table.map(r=>r.join(',')).join('\r\n'))
console.log('PASS legal campaigns',rows.length,'action counts', [1,2,3,4].map(n=>rows.filter(r=>r[7]===n).length))
console.log('TOTALS',rows.reduce((sum,r)=>sum.map((n,i)=>i?n+r[i]:0),table[0].map(()=>0)))
