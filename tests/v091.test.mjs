import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync,existsSync} from 'node:fs'
import {expand} from '../src/domain/compact.ts'
import {edition} from '../scripts/edition.mjs'
import {play} from './seas-fixtures.mjs'
import {initial,command} from '../src/domain/model.ts'
import {apply} from '../src/domain/game.ts'
import {courses,question,cardsFor} from '../src/domain/content.ts'
import cues from '../src/domain/studyCues.json' with {type:'json'}
import {coach,guidance} from '../src/domain/coaching.ts'
import {deskValue,canWrite} from '../src/domain/desks.ts'
import {response} from '../src/domain/response.ts'
import {inspectBook} from '../src/domain/school.ts'
import {familyReport} from '../src/domain/family-report.ts'
import {after} from '../src/domain/study.ts'
import {today,pack} from '../src/platform/save.ts'
import {lines} from '../src/ui/quiz.ts'
import {present} from '../src/ui/model.ts'
import {Paint} from '../src/ui/paint.ts'
import {render} from '../src/ui/render.ts'
import {preferences,inspectPreferences} from '../src/domain/school.ts'
import {railValue} from '../src/ui/draft.ts'

const personal={skip:!courses.length},book='math_1a_rjb'
const start=()=>{
 const g=play(initial('island',today()))
 g.act('start');g.act('adopt',{family:'F02'})
 g.act('settings',{key:'chooseBook',point:book,option:'keep'})
 return g
}
test('0.91 · 保持原值，负号、小数、单位、分数留在同一行',()=>{
 for(const token of ['−12.5厘米','−2/7','-4.5','30℃','100%','24分钟','35平方厘米']){
  const s='甲乙丙丁'+token+'，再看后面。',r=lines(s,5)
  assert.equal(r.join(''),s)
  assert.ok(r.some(x=>x.includes(token)))
 }
})
test('0.91 · 按安装后的题库检查 48 册，原资料不变，六道向量条件齐全，填数与选择判分相同',personal,()=>{
 const raw=existsSync('.local-bank/bank.json')?JSON.parse(readFileSync('.local-bank/bank.json','utf8')).items:
  expand(edition(readFileSync('雾海灯塔队.html','utf8')).bank).items
 const installed=courses.flatMap(c=>cardsFor(c.id))
 assert.equal(installed.length,12326+324)
 let replacements=0,desk=0,zero=0
 for(const row of raw){
  const q=question(row.id)
  // V2.5 already stores one complete vector stem. Check all six, including it.
  if(q.prompt!==row.prompt||row.ref.recipe==='collinear'){
   const revision=cues[row.id]?.[4]
   if(revision?.p){
    assert.equal(q.prompt,revision.p)
    assert.equal(q.answer,row.answer)
    assert.equal(q.evidenceId,row.evidenceId)
    continue
   }
   assert.equal(row.ref.recipe,'collinear')
   assert.deepEqual({...q,prompt:row.prompt},row)
   assert.match(q.prompt,/^向量.+与向量/)
   const [a,b,c]=q.prompt.match(/\d+/g).map(Number)
   assert.equal(a*Number(q.choices.find(x=>x.id===q.answer).label),b*c)
   replacements++
  }
 }
 for(const q of installed){
  assert.doesNotMatch(guidance(q).method,/把算出的数放回/)
  const work=canWrite(q,'practice')
  if(!work)continue
  const i={work,eliminated:[],optionOrder:[]},answer=deskValue(q,i,q.answer)
  assert.equal(response(q,i,q.answer),undefined)
  assert.equal(response(q,i,answer),answer)
  if(answer==='0'){zero++;assert.equal(response(q,i,''),undefined)}
  assert.ok(coach(q,3).includes(answer))
  desk++
 }
 assert.equal(replacements,6)
 assert.equal(desk,9252+82)
 assert.equal(zero,35)
})
test('0.91 · 预览不记题，锁题不能重约，撤销和重载保留题目，晚到命令失败',personal,()=>{
 const g=start(),s=g.state,pre=pack(s)
 for(const c of courses){
  const sample=inspectBook(s,c.id)
  assert.ok(sample.count>0)
  const q=cardsFor(c.id).find(a=>a.prompt===sample.prompt)
  assert.deepEqual(sample.choices,q.choices.map(x=>x.label))
  assert.equal('answer' in sample,false)
 }
 assert.deepEqual(pack(s),pre)
 g.act('sail',{node:'1-1'});g.act('land');g.act('charge')
 const before=structuredClone(g.state.activity.issued),args={key:'chooseBook',point:'math_2a_rjb',option:'keep'}
 const late=command(g.state,'settings',args)
 g.act('settings',args);g.reload();g.no('settings',args)
 g.act('settings',{...args,option:'7'});g.act('settings',{key:'unqueue'});g.reload()
 assert.deepEqual(g.state.activity.issued,before)
 assert.equal(apply(g.state,late).ok,false)
 assert.equal(g.state.study.history.length,0)
})
test('0.91 · 先答错自动线索不算手动求助，重开重试不多记，第三步只记最深一次',personal,()=>{
 const g=start(),pts=courses.find(b=>b.id===book).points
 g.act('lesson',{key:'practice',point:pts[0].id})
 const {item,work}=g.state.voyage.school.card,q=question(item)
 const report=()=>familyReport(g.state,pts)
 g.act('lessonPick',{option:work?'98':q.choices.find(a=>a.id!==q.answer).id})
 assert.deepEqual(report().support,[0,0,0])
 const stale=command(g.state,'lessonHint',{})
 g.act('lessonHint');g.reload();g.act('lessonHint');g.no('lessonHint')
 assert.equal(apply(g.state,stale).ok,false)
 g.act('lessonPick',{option:deskValue(q,{work},q.answer)})
 const r=report()
 assert.deepEqual(r.support,[0,0,1]);assert.equal(r.now.wrong,1)
 assert.equal(r.now.help,0);assert.equal(r.now.corrected,1);assert.equal(r.next.id,q.id)
})
test('0.91 · 按本册实际题组推荐，未完成优先，隔天答对让位，旧版与重复记录不串入',personal,()=>{
 const g=start(),s=g.state,pts=courses.find(b=>b.id===book).points
 const active=cardsFor(book).filter(x=>x.kind==='base')
 const a=active[0],b=active.find(q=>q.point!==a.point)
 s.day='2027-01-03'
 const row=(q,first,n,issue,done=true)=>({day:after(s.day,n),issue,id:q.id,first,kind:'practice',revision:q.revision,evidenceId:q.evidenceId,...done?{done:after(s.day,n)}:{}})
 const report=()=>familyReport(s,pts)
 assert.equal(report().next,undefined)
 s.study.history=[row(a,'wrong',-4,1),row(b,'help',-3,2),row(a,'right',-2,3)]
 assert.equal(report().next.id,b.id)
 assert.equal(report().recovered,1)
 s.study.history.push(row(b,'right',-1,4),row(a,'wrong',0,5,false),row(a,'wrong',0,5,false),
  {...row(a,'help',0,6),revision:99},{...row(b,'help',0,7),evidenceId:'x'},row(b,'help',1,8))
 const r=report()
 assert.deepEqual([r.now.right,r.now.wrong,r.now.help,r.recovered],[2,2,1,2])
 assert.equal(r.next.id,a.id);assert.equal(r.next.done,undefined)
 s.selection.points=[b.point]
 assert.equal(report().next.id,b.id)
 s.day=after(s.day,8)
 assert.equal(report().next,undefined)
})

test('0.91 · 选零和边界能复现，数轴不溢出，拨珠逐位可还原所有值',()=>{
 for(let i=-12;i<=12;i++)assert.equal(railValue('rail-axis','',true,(i+12)/24),String(i))
 for(let i=0;i<100;i++){
  const ten=railValue('rail-tens','',false,(Math.floor(i/10)+.5)/10)
  assert.equal(railValue('rail-units',ten,false,(i%10+.5)/10),String(i))
 }
 assert.equal(railValue('rail-axis','0',false,-.1),undefined)
 assert.equal(railValue('sea-zero','',false),'0')
})
test('0.91 · 家长门槛、书架、预约、报告、草稿与热区在横竖屏内',personal,()=>{
 const g=start()
 const card=question('Q_math_1a_rjb_exe12')
 g.act('lesson',{key:'hands',point:card.point})
 g.act('lessonHint');g.act('lessonPick',{option:card.answer});g.act('leaveLesson')
 const model=present(g.state),plan=preferences(g.state),checked=inspectPreferences(g.state,plan)
 const p=new Paint(new Proxy({},{get:()=>()=>({addColorStop(){},width:0})}),{})
 const other=courses.find(x=>x.id==='math_2a_rjb')
 for(const [w,h] of [[320,530],[390,844],[640,400],[866,400],[1366,768]]){
  function frame(panel,tab=0,over={}){
   render(p,{model,plan,checked,tab,panel,reduced:true,focus:card.point,motion:null,hover:'',pressed:'',stack:[],...over},w,h,100)
   const keys=p.buttons
   for(const [i,a] of keys.entries()){
    assert.ok(a.x>=-.1&&a.y>=-.1&&a.x+a.w<=w+.1&&a.y+a.h<=h+.1,w+' '+panel+' bounds '+a.id)
    for(const b of keys.slice(0,i))assert.ok(Math.min(a.x+a.w,b.x+b.w)-Math.max(a.x,b.x)<=.1||
      Math.min(a.y+a.h,b.y+b.h)-Math.max(a.y,b.y)<=.1,[w,panel,a.id,b.id].join(' '))
   }
   return keys.map(a=>a.id)
  }
  assert.ok(frame('permit').includes('adult-94'))
  assert.ok(frame('shelves').includes('go-trends'))
  const booked={...model,scheduled:other,waiting:{id:other.id,option:'keep',restore:false},locked:true}
  assert.ok(frame('shelves',0,{model:booked}).includes('unqueue'))
  frame('contents',0,{focus:other.id,option:'keep',model:booked,preview:inspectBook(g.state,other.id)})
  assert.ok(p.buttons.find(x=>x.id==='select-'+other.id).disabled)
  assert.equal(frame('family').includes('set-rest'),false)
  assert.equal(frame('family',1).includes('set-rest'),true)
  frame('scope');frame('placement',0,{focus:book})
  assert.ok(frame('trends').includes('reportPractice'))
  for(const i of [1,2])frame('trends',i)
  frame('trail',0,{reviewRow:0})
  assert.ok(frame('bookmark').includes('books'))
  assert.ok(frame('confirmEnd').includes('leaveLesson'))
  assert.ok(frame('mistakes',0,{focus:'help'}).includes('redo-'+card.id))
  assert.ok(frame('mistakes',0,{focus:'wrong'}).includes('back'))
  assert.ok(frame('report').some(id=>id.startsWith('tagFor-')))
  assert.equal(frame('tag').filter(k=>k.startsWith('tag-')).length,6)
 }
})

test('0.91 · 48 册五个起点，当前与后续预览逐项不遗漏，正常和悬挂状态均为只读',personal,async()=>{
 const {familyPanel}=await import('../src/ui/family.ts')
 const {zoomLabel}=await import('../src/ui/quiz.ts')
 const g=start(),model=present(g.state),before=pack(g.state)
 const p=new Paint(new Proxy({},{get:()=>()=>({addColorStop(){},width:0})}),{})
 const base={model:{lesson:{ref:{book}}},voice:true}
 assert.equal(zoomLabel(base),'放大听')
 assert.equal(zoomLabel({...base,muted:true}),'放大')
 assert.equal(zoomLabel({...base,voice:false}),'放大')
 let large=0
 for(const {id} of courses)for(const option of ['keep','1','7','13','19']){
  const preview=inspectBook(g.state,id,option)
  for(const laterExample of [false,true]){
   const prompt=laterExample?preview.later:preview.prompt
   if(!prompt)continue
   const options=laterExample?preview.laterChoices:preview.choices
   if(options.join('').length>=42)large++
   for(const [w,h] of [[320,530],[640,400]]){
    p.buttons=[]
    const text=[]
    p.text=(s)=>text.push(String(s))
    const frame={model:{...model,locked:h===400},focus:id,panel:'contents',preview,laterExample,option}
    familyPanel(p,frame,w,h)
    assert.ok(!p.buttons.some(b=>b.id==='bookTools'))
    assert.ok(p.buttons.some(b=>b.id==='bookSample'&&!b.disabled))
    assert.ok(!p.buttons.some(b=>b.id.startsWith('example-')))
    assert.ok(p.buttons.some(b=>b.id==='placement-'+id))
    assert.ok(p.buttons.some(b=>b.id==='select-'+id))
    assert.ok(!text.join('').includes(prompt))
    text.length=0;p.buttons=[]
    familyPanel(p,{...frame,bookSample:true},w,h)
    assert.ok(p.buttons.some(b=>b.id==='foldSample'))
    for(const item of [prompt,...options])assert.ok(text.join('').includes(item),id+' '+item)
    for(const [i,a] of p.buttons.entries()){
     assert.ok(a.x>=0&&a.y>=0&&a.x+a.w<=w+.1&&a.y+a.h<=h+.1)
     for(const b of p.buttons.slice(0,i))assert.ok(Math.min(a.x+a.w,b.x+b.w)-Math.max(a.x,b.x)<=.1||
       Math.min(a.y+a.h,b.y+b.h)-Math.max(a.y,b.y)<=.1,[id,w,a.id,b.id].join(' '))
    }
   }
  }
 }
 assert.ok(large>=5)
 assert.deepEqual(pack(g.state),before)
})
