// Render every installed course without writing a save or copying prompts into the report.
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import assert from 'node:assert/strict'
import {installLibrary,cardsFor,courses} from '../src/domain/content.ts'
import {coach} from '../src/domain/coaching.ts'
import {apparatus,blankSlate} from '../src/domain/manipulatives.ts'
import {Paint} from '../src/ui/paint.ts'
import {bookSample} from '../src/ui/model.ts'
import {originalTask} from '../src/ui/quiz.ts'
import {picture,countTitle} from '../src/ui/pictures.ts'
const library=JSON.parse(readFileSync('.local-bank/bank.json','utf8'))
installLibrary(library)
const p=new Paint(new Proxy({},{get:(target,key)=>target[key]??(()=>({addColorStop(){},width:10}))}),{})
let lines=[]
p.text=s=>lines.push(s)
const totals={books:courses.length,items:0,frames:0,illustrations:0,redrawn:0,repeat:0,kept:0,matchedAid:0}
const cases={Q_math_1a_rjb_exe1:[6,'左组'],Q_math_1a_rjb_exe2:[7,'三角形'],Q_math_1a_rjb_exe3:[3,'3'],Q_math_1a_rjb_exe29:[4,'8'],Q_math_1b_rjb_exe8:[5,'梨'],Q_math_1b_rjb_exe24:[5,'3']}
const rows=[]
const payload=/★{2}|●{2}|▲{2}|Ⅰ{2}|苹果、梨、苹果、梨、梨|红、黄、红、蓝、红/
for(const book of courses){
  const all=cardsFor(book.id),row={id:book.id,cards:all.length,pictures:0,revised:0}
  rows.push(row)
  assert.ok(all.length&&bookSample(book))
  for(const q of all){
    ++totals.items
    const s=q.prompt,cap=countTitle(s),pic=picture(s),aid=q.ref?.aid
    if(pic){++totals.illustrations;row.pictures++}
    if(aid&&!aid.startsWith('@')&&payload.test(aid)&&payload.test(s))totals.matchedAid++
    const go=cases[q.id]
    if(cap!==s){
      ++totals.redrawn;row.revised++
      assert.ok(go&&pic,q.id)
      assert.equal(q.choices.find(c=>c.id===q.answer)?.label,go[1])
    }else if(/[★●▲Ⅰ○△□≠×÷]/.test(s))++totals.kept
    for(const [w,h,level] of [[298,167,0],[363,182,1],[422,220,2],[303,206,3]]){
      const task={...q,kit:apparatus(q),hintLevel:level}
      const u={model:{task},sketch:blankSlate(),marks:[],reduced:true,since:0}
      lines=[];p.buttons=[]
      try{originalTask(p,u,s,coach(q,level),level,0,0,w,h)}
      catch(e){console.error(q.id,w);throw e}
      totals.frames++
      const marks=p.buttons.filter(x=>x.id.startsWith('mark-'))
      if(marks.length&&payload.test(lines.join(''))){console.log('echo',q.id);totals.repeat++}
      if(!go)continue
      assert.equal(marks.length,go[0],q.id)
      assert.equal(new Set(marks.map(b=>b.id)).size,marks.length)
      for(const b of marks)assert.ok(b.x>=-1&&b.y>=-1&&b.x+b.w<=w+1&&b.y+b.h<=h+1,q.id)
      if(pic.kind==='sticks')assert.ok(marks.slice(0,pic.a).every(b=>b.x+b.w<=w/2)&&marks.slice(pic.a).every(b=>b.x>=w/2))
      if(pic.kind==='pair')for(let i=0;i<pic.b;i++)assert.equal(marks[i].x,marks[pic.a+i].x)
    }
  }
}
assert.equal(totals.books,48)
assert.equal(totals.repeat,0)
assert.equal(totals.redrawn,Object.keys(cases).length)
mkdirSync('artifacts/v065',{recursive:true})
writeFileSync('artifacts/v065/bank.json',JSON.stringify({totals,rows},null,2))
console.log(totals)
