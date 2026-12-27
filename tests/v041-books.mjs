// Before 0.41. F02 count + longest run, followed by F01. Same voyage14,
// same scoring and joins. The optional raw baseline is checked when present.
import {voyage14,play} from './seas-fixtures.mjs'
import {allQuestions,question,courses} from '../src/domain/content.ts'
import {deskFor,playCard} from '../src/domain/desks.ts'
import {structure} from '../src/domain/study.ts'
import {guidance} from '../src/domain/coaching.ts'
import {relation} from '../src/domain/relations.ts'
import {picture} from '../src/ui/pictures.ts'
import {paperTool} from '../src/ui/paperLab.ts'
import {apparatus} from '../src/domain/manipulatives.ts'
import {command} from '../src/domain/model.ts'
import {apply,valid} from '../src/domain/game.ts'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const base={
  math_1a_rjb:[50,12,48,17],
  math_1b_rjb:[49,12,47,16],
  math_2a_rjb:[51,22,49,18],
  math_2b_rjb:[28,3,26,3],
  math_3a_rjb:[53,29,51,36],
  math_3b_rjb:[52,25,50,24],
  math_4a_rjb:[51,15,49,21],
  math_4b_rjb:[52,25,50,22],
  math_5a_rjb:[49,12,47,13],
  math_5b_rjb:[51,25,49,22],
  math_6a_rjb:[51,25,49,24],
  math_6b_rjb:[51,17,49,22],
  math_7a_rjb:[52,22,50,22],
  math_7b_rjb:[51,17,49,22],
  math_8a_rjb:[53,35,51,28],
  math_8b_rjb:[51,23,49,22],
  math_9a_rjb:[51,23,49,22],
  math_9b_rjb:[52,25,50,22],
  math_bx1_rjb:[51,20,49,22],
  math_bx2_rjb:[51,23,49,22],
  math_xzxbx1_rjb:[52,20,50,22],
  math_xzxbx2_rjb:[49,18,47,17],
  math_xzxbx3_rjb:[52,23,50,22],
  physics_8a_rjb:[53,23,51,22],
  physics_8b_rjb:[49,18,47,17],
  physics_9_rjb:[51,21,49,22],
  physics_bx1_rjb:[53,25,51,22],
  physics_bx2_rjb:[51,29,49,28],
  physics_bx3_rjb:[52,25,50,22],
  physics_xzxbx1_rjb:[52,25,50,22],
  physics_xzxbx2_rjb:[53,35,51,28],
  physics_xzxbx3_rjb:[51,29,49,28],
  chemistry_9a_rjb:[51,17,49,22],
  chemistry_9b_rjb:[51,21,49,22],
  chemistry_bx1_rjb:[52,29,50,22],
  chemistry_bx2_rjb:[51,17,49,22],
  chemistry_xzxbx1_rjb:[51,25,49,22],
  chemistry_xzxbx2_rjb:[52,33,50,22],
  chemistry_xzxbx3_rjb:[51,28,49,22],
  biology_7a_rjb:[52,23,50,22],
  biology_7b_rjb:[53,23,51,22],
  biology_8a_rjb:[53,35,51,28],
  biology_8b_rjb:[54,37,52,30],
  biology_bx1_rjb:[52,21,50,22],
  biology_bx2_rjb:[53,35,51,28],
  biology_xzxbx1_rjb:[52,17,50,22],
  biology_xzxbx2_rjb:[54,37,52,30],
  biology_xzxbx3_rjb:[53,35,51,28],
}
const templates40={"math_1a_rjb":39,"math_1b_rjb":37,"math_2a_rjb":27,"math_2b_rjb":48,"math_3a_rjb":27,"math_3b_rjb":32,"math_4a_rjb":31,"math_4b_rjb":23,"math_5a_rjb":29,"math_5b_rjb":27,"math_6a_rjb":28,"math_6b_rjb":26,"math_7a_rjb":55,"math_7b_rjb":49,"math_8a_rjb":51,"math_8b_rjb":48,"math_9a_rjb":47,"math_9b_rjb":28,"math_bx1_rjb":54,"math_bx2_rjb":48,"math_xzxbx1_rjb":23,"math_xzxbx2_rjb":17,"math_xzxbx3_rjb":21,"physics_8a_rjb":24,"physics_8b_rjb":24,"physics_9_rjb":34,"physics_bx1_rjb":20,"physics_bx2_rjb":20,"physics_bx3_rjb":43,"physics_xzxbx1_rjb":25,"physics_xzxbx2_rjb":20,"physics_xzxbx3_rjb":19,"chemistry_9a_rjb":51,"chemistry_9b_rjb":44,"chemistry_bx1_rjb":50,"chemistry_bx2_rjb":51,"chemistry_xzxbx1_rjb":40,"chemistry_xzxbx2_rjb":48,"chemistry_xzxbx3_rjb":51,"biology_7a_rjb":30,"biology_7b_rjb":27,"biology_8a_rjb":28,"biology_8b_rjb":24,"biology_bx1_rjb":37,"biology_bx2_rjb":39,"biology_xzxbx1_rjb":37,"biology_xzxbx2_rjb":32,"biology_xzxbx3_rjb":35}
const out='artifacts/v041/'
fs.mkdirSync(out,{recursive:true})
const prior=fs.existsSync(out+'before.json')&&JSON.parse(fs.readFileSync(out+'before.json'))
const data=allQuestions.filter(q=>q.ref)
assert.equal(courses.length,48)
assert.equal(data.length,12326)
function longest(types){
  let run=0,max=0
  for(const k of types){run=k==='single'?run+1:0;max=Math.max(max,run)}
  return max
}
const diagrams=q=>q.ref.aid||apparatus(q)||paperTool(q.prompt)||picture(q.prompt)||/^H(?:20|26|33|41)_/.test(q.id)||relation(q.prompt)
function correct(s){
  const g=play(s),i=s.activity.issued,q=question(i.item),a=playCard(q,i).answer
  assert.ok(i.work&&i.first==='none'&&!i.optionOrder.length)
  const options=q.choices.map(x=>x.label)
  let v=0
  while(options.includes(String(v)))v++
  const first=command(s,'pick',{option:String(v)})
  g.act('pick',{option:String(v)})
  assert.ok(valid(g.state))
  const after=g.state.activity.issued
  assert.deepEqual([after.issue,after.work,after.first,after.attempts],[i.issue,i.work,'wrong',1])
  assert.ok(!apply(g.state,first).ok)
  g.no('pick',{option:v+'.0'})
  g.reload()
  assert.deepEqual(g.state.activity.issued,after)
  g.no('pick',{option:'0'+v})
  const right=command(g.state,'pick',{option:a})
  g.act('pick',{option:a})
  assert.ok(!apply(g.state,right).ok)
  g.reload()
  const rows=g.state.study.history.filter(r=>r.issue===i.issue)
  assert.equal(rows.length,1)
  assert.ok(rows[0].first==='wrong'&&rows[0].done&&rows[0].work===i.work)
}
const report=[],summary={}
const measure=(f,book)=>{
  const id=book.id,[old,streak]=base[id].slice(f==='F02'?0:2)
  if(prior){
    const legacy=prior[f][id].map(key=>question(key).format)
    assert.deepEqual([legacy.filter(x=>x==='single').length,longest(legacy)],[old,streak])
    if(f==='F02')assert.equal(new Set(prior[f][id].map(k=>structure(question(k)))).size,templates40[id])
  }
  let checked=0
  const scores=[[],[],[],[]]
  const s=voyage14(f,true,()=>{},true,id,st=>{
    const i=st.activity.issued,q=question(i.item)
    if(q.kind==='base'&&i.purpose!=='invite'){
      const a=Number(st.activity.node[0])-1
      assert.ok(q.ref.rank<=st.activity.courseStep)
      scores[a].push(q.ref.score)
    }
    if(i.work&&!checked){correct(st);checked++}
  })
  const h=s.study.history.filter(h=>h.done&&h.kind!=='invite'),qs=h.map(h=>question(h.id))
  const types=h.map((h,j)=>h.work||qs[j].format),total=types.length
  const diff=scores.map(a=>+(a.reduce((a,b)=>a+b,0)/a.length).toFixed(2))
  const count=key=>types.filter(t=>t===key).length
  const result={old,streak,total,single:count('single'),max:longest(types),axis:count('axis'),rods:count('rods'),write:count('write'),number:count('number'),match:count('match'),sequence:count('sequence'),
    repeats:total-new Set(qs.map(q=>q.id)).size,repeatText:total-new Set(qs.map(q=>q.prompt)).size,groups:new Set(qs.map(q=>q.evidenceId)).size,checked,diff}
  assert.ok(qs.every(q=>q.ref.book===id)&&valid(s))
  assert.equal(total,f==='F02'?55:53)
  assert.equal(checked,1)
  assert.ok(result.max<=4&&result.single/total<.70,JSON.stringify([id,result]))
  assert.deepEqual([result.repeats,result.repeatText],[0,0],id+' '+f)
  assert.ok(diff.every((v,i)=>v>0&&v<=24&&(!i||v>diff[i-1])),id+' '+f+' '+diff)
  const keys=qs.map(structure)
  result.shapes=new Set(keys).size
  result.adjacent=keys.filter((k,i)=>i>0&&keys[i-1]===k).length
  return result
}
for(const book of courses){
  const bank=data.filter(q=>q.ref.book===book.id)
  const shelf={book:book.title,id:book.id,cards:bank.length,eligible:bank.filter(deskFor).length,diagrams:bank.filter(diagrams).length,
    relations:bank.filter(q=>relation(q.prompt)).length,method:bank.filter(q=>guidance(q).source!=='读题').length}
  const f2=measure('F02',book),f1=measure('F01',book)
  report.push({...shelf,F02:f2,F01:f1,previousShapes:templates40[book.id]})
  console.log(book.title,f2.single,f2.max,f1.single,f1.max,f2.repeats,f1.repeats)
}
const total=(rows,k)=>rows.reduce((a,b)=>a+b[k],0)
for(const f of ['F02','F01']){
  const rows=report.map(r=>r[f])
  const out=summary[f]=Object.fromEntries(Object.keys(rows[0]).filter(k=>k!=='diff').map(k=>[k,['streak','max'].includes(k)?Math.max(...rows.map(r=>r[k])):total(rows,k)]))
  console.log(f,JSON.stringify(out))
}
console.log('library',...['cards','eligible','diagrams','relations','method'].map(k=>total(report,k)))
fs.writeFileSync(out+'books.json',JSON.stringify({summary,report},null,2))
const line=['教材','编号','全册题数','可独立求值','有配图或教具的题','其中关系模板命中','有专门解题方法','F02 原题干结构数',...['F02','F01'].flatMap(f=>['原单选','原最长连续','实发','现单选','现最长连续','数线','珠串','新填数','原填数','判断理由','排序','重复题号','重复题干','独立组','首错恢复','四岛平均复杂度','不同题干结构','相邻同结构'].map(k=>f+' '+k))]
const csv=report.map(r=>[r.book,r.id,r.cards,r.eligible,r.diagrams,r.relations,r.method,r.previousShapes,...['F02','F01'].flatMap(f=>Object.values(r[f]).map(v=>Array.isArray(v)?v.join(' → '):v))])
fs.writeFileSync(out+'books.csv','\ufeff'+[line,...csv].map(a=>a.join(',')).join('\r\n')+'\r\n')
