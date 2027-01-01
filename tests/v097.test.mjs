import test from 'node:test'
import assert from 'node:assert/strict'
import {play} from './seas-fixtures.mjs'
import {initial} from '../src/domain/model.ts'
import {cardsFor,courses,question} from '../src/domain/content.ts'
import {guidance,coach} from '../src/domain/coaching.ts'
import {prepareLessons,lessonCue} from '../src/domain/lessonCue.ts'
import {familyReport} from '../src/domain/family-report.ts'
import {after} from '../src/domain/study.ts'
import {archive,inspectArchive} from '../src/platform/archive.ts'
import {deskValue} from '../src/domain/desks.ts'
import {today} from '../src/platform/save.ts'
import {Paint} from '../src/ui/paint.ts'
import {studySketch} from '../src/ui/studySketch.ts'
import before26 from './v23-keys.json' with {type:'json'}
import proof from './v097-review.json' with {type:'json'}
import tutors from '../src/domain/studyCues.json' with {type:'json'}

import supplement from './practice26-keys.json' with {type:'json'}
const snapshot={...before26,...supplement}
const personal={skip:!courses.length}
test('V2.3 · 每个旧读题项仍能追溯，换版、换题和删答案',personal,()=>{
 let second=0
 assert.equal(Object.keys(before26).length,7864)
 assert.equal(Object.keys(supplement).length,324)
 assert.deepEqual(Object.keys(tutors).sort(),Object.keys(snapshot).sort())
 assert.equal(Object.keys(proof).length,1683)
 for(const [id,[answer]] of Object.entries(proof)){
   assert.equal(snapshot[id],answer)
   assert.equal(guidance(question(id)).source,'逐题')
 }
 assert.equal(Object.keys(tutors).length,8188)
 for(const [id,answer] of Object.entries(snapshot)){
   const q=question(id)
   assert.equal(q.answer,answer)
   assert.equal(guidance(q).source,'逐题')
   if(q.revision===2)second++
   const foreign={...q,prompt:q.prompt+'？'}
   assert.equal(prepareLessons([foreign]).rendered[0],foreign)
   assert.equal(lessonCue(id,foreign.prompt),undefined)
   assert.notEqual(guidance({...q,revision:0}).source,'逐题')
   const blind={...q,answer:'',choices:[],reasons:[],explanation:'',hint:''}
   for(const i of [1,2])assert.equal(coach(q,i),coach(blind,i))
 }
 assert.equal(second,43)
 assert.equal(Object.keys(proof).filter(id=>question(id).revision===2).length,38)
 assert.equal(courses.flatMap(c=>cardsFor(c.id)).filter(q=>guidance(q).source==='读题').length,0)
})
test('V2.3 · 每幅图分步和横竖屏可绘，无新增热区、无越界、列和行独立',personal,()=>{
 let rendered=0,old=0,aid=0,known=0
 for(const [id,fields] of Object.entries(tutors)){
   let tag=fields[3]
   const q=question(id)
   if(tag==='aid'){
     assert.equal(typeof q.ref.aid,'string')
     assert.ok(q.ref.aid.trim())
     const numbers=s=>s.match(/\d+(?:\.\d+)?/g)?.map(Number)
     const n=numbers(q.prompt),[a,b,c,d,...extra]=n
     const k=q.ref.recipe,m=numbers(q.ref.aid)
     // The diagram starts from the wallet or group size. The prompt can
     // introduce prices first. Count the flags of the comparison boat once.
     const match=k==='shop'||k==='shop2'?[c,a,b]:k==='tag2'?[b,a]:k==='chicken3'?[a,b,a*c]:
       k==='bell'?[a,0,b]:k==='blocks'?[a,b,c,d]:n
     assert.deepEqual(m,match,id)
     if(k==='blocks'){
       assert.deepEqual([...q.ref.aid.matchAll(/×\s*(\d+)/g)].map(x=>Number(x[1])).sort(),extra.sort())
     }
     if(k==='bell')assert.equal(q.ref.aid,'@clock '+a+' 0 '+b+' 时')
     if(k==='timeSum')assert.equal(q.ref.aid,'@clock '+a+' '+b+' '+c+' 分')
     if(k==='chicken3')assert.equal(c,1)
     aid++
     continue
   }
   if(tag==='known'){tag+=' '+q.ref.recipe+' '+fields[1];known++}
   if(!tag)continue
   const s=question(id).prompt,labels=[]
   const p=new Paint({}, {})
   let shapes=0
   const point=(x,y)=>assert.ok(x>=0&&x<=248&&y>=0&&y<=64,[id,x,y].join(' '))
   p.pane=(x,y,k,w,h,fn)=>{assert.ok(x>=-1e-5&&y>=-1e-5&&k>0);fn()}
   p.text=(v,x,y)=>{point(x,y);assert.doesNotMatch(v,/NaN|undefined/);labels.push(v)}
   p.line=a=>{shapes++;for(let i=0;i<a.length;i+=2)point(a[i],a[i+1])}
   p.circle=(x,y,r)=>{shapes++;point(x-r,y-r);point(x+r,y+r)}
   p.box=(x,y,w,h)=>{shapes++;point(x,y);point(x+w,y+h);assert.ok(w>0&&h>0)}
   assert.equal(studySketch(p,s,tag,0,0,0,300,42),false)
   for(const [w,h] of [[175,43],[300,80],[550,200]])for(const level of [0,1,2,3]){
     shapes=0
     assert.equal(studySketch(p,s,tag,level,0,0,w,h),true)
     assert.ok(shapes>0,id)
     assert.equal(p.buttons.length,0)
   }
   if(tag==='ride')assert.match(coach(question(id),2),/每格5分钟/)
   if(s.includes('第3列'))assert.ok(labels.includes('3')&&labels.includes('5')&&!labels.includes('(3,5)'))
   rendered++;if(id in proof)old++
 }
 assert.equal(old,149)
 const retired=['Q_math_3a_rjb_exe13','Q_math_3a_rjb_exe15','Q_math_4b_rjb_exe7','Q_math_5a_rjb_exe2','Q_math_8b_rjb_exe2']
 for(const id of retired){assert.ok(id in proof);assert.ok(!tutors[id][3]);assert.ok(coach(question(id),2))}
 assert.equal(retired.length+old,154)
 assert.equal(known,938)
 assert.equal(rendered,1193)
 assert.equal(aid,343)
 assert.equal(rendered+aid,1536)
})
const start=()=>{
 const g=play(initial('island',today())),book='math_3a_rjb'
 g.act('start');g.act('adopt',{family:'F02'})
 g.act('settings',{key:'chooseBook',point:book,option:'keep'})
 const s=g.state,pts=courses.find(x=>x.id===book).points
 s.day='2027-01-03'
 const [a,b]=cardsFor(book).filter(x=>x.kind==='base'&&s.selection.points.includes(x.point))
 const row=(q,first,offset,id)=>({id:q.id,day:after(s.day,offset),kind:'practice',first,issue:id,revision:q.revision,evidenceId:q.evidenceId})
 return {s,a,b,row,read:()=>familyReport(s,pts)}
}
test('0.97 · 跨周只在实际日期记完成和订正，跨年复做不重复计算',personal,()=>{
 const {s,a,b,row,read}=start()
 assert.equal(read().span,0)
 const wrong={...row(a,'wrong',-8,1),done:after(s.day,-2),support:2}
 s.study.history=[wrong,wrong]
 const r=read()
 assert.equal(r.span,7)
 assert.deepEqual([r.before.wrong,r.now.wrong,r.now.done,r.now.corrected,r.consolidate,r.pending],[1,0,1,1,1,0])
 assert.deepEqual(r.support,[0,0,0])
 s.study.history.push({...row(a,'right',-1,2),done:after(s.day,-1)},row(b,'help',0,3))
 assert.equal(read().next.id,b.id)
 assert.equal(read().pending,1)
 assert.equal(read().recovered,1)
})
test('0.97 · 当天独立过关不虚增隔天成果，历史保留，复发重新排入，禁用范围与其他册不混入',personal,()=>{
 const {s,a,b,row,read}=start()
 const other=cardsFor('math_1a_rjb')[0]
 s.study.history=[{...row(a,'help',0,1),support:2,done:s.day},{...row(a,'right',0,2),done:s.day},row(other,'wrong',0,3)]
 const r=read()
 assert.ok(r.next.redone)
 assert.deepEqual([r.recovered,r.pending,r.consolidate,r.now.done,r.now.help,r.now.wrong],[0,0,0,2,1,0])
 assert.deepEqual(r.support,[0,1,0])
 s.study.history.push({...row(b,'wrong',0,4),done:s.day},row(a,'wrong',0,5))
 assert.deepEqual([read().next.id,read().pending,read().consolidate],[a.id,1,1])
 s.selection.points=[]
 assert.equal(read().next,undefined)
 assert.equal(read().now.wrong,2)
})

test('0.97 · 换档再回来，旧备份保留本人的题与求助，第二份档各自统计',personal,()=>{
 const make=(family,book)=>{
   const g=play(initial('island',today()))
   g.act('start');g.act('adopt',{family})
   g.act('settings',{key:'chooseBook',point:book,option:'keep'})
   g.act('lesson',{key:'practice',point:g.state.selection.points[0]})
   return g
 }
 const first=make('F02','math_3a_rjb')
 first.act('lessonHint')
 const copy=JSON.parse(archive(first.state))
 assert.equal(copy.version,'0.99.12')
 for(const version of ['0.97.0','0.98.0','0.99.0']){
   const restored=inspectArchive(JSON.stringify({...copy,version}),'island')
   assert.deepEqual(restored.voyage.school.card,first.state.voyage.school.card)
   assert.deepEqual(restored.study.history,first.state.study.history)
   assert.throws(()=>inspectArchive(JSON.stringify({...copy,version,catalog:'other'}),'island'))
 }
 copy.version='0.96.0'
 const other=make('F03','math_5a_rjb')
 const card=other.state.voyage.school.card,q=question(card.item)
 other.act('lessonPick',{option:deskValue(q,card,q.answer)})
 other.act('leaveLesson')
 const right=inspectArchive(archive(other.state),'island')
 const held=inspectArchive(JSON.stringify(copy),'island')
 const report=s=>familyReport(s,courses.find(c=>c.id===s.voyage.school.library).points)
 assert.deepEqual(held.voyage.school.card,first.state.voyage.school.card)
 assert.deepEqual(held.study.history,first.state.study.history)
 assert.equal(held.voyage.school.library,'math_3a_rjb')
 assert.equal(right.voyage.school.library,'math_5a_rjb')
 assert.deepEqual([report(right).now.right,report(right).now.help,report(held).now.right,report(held).now.help],[1,0,0,1])
 assert.equal(report(right).next.id,q.id)
 assert.equal(report(held).next.id,first.state.voyage.school.card.item)
})
