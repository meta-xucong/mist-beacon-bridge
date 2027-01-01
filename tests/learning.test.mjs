import {clarify,aid} from '../scripts/clarity.mjs'
import test from 'node:test'
import fs from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {createHash} from 'node:crypto'
import {expand} from '../src/domain/compact.ts'
import assert from 'node:assert/strict'
import {courses,installLibrary,question} from '../src/domain/content.ts'
import {command,initial} from '../src/domain/model.ts'
import {apply,valid} from '../src/domain/game.ts'
import {mistakes,reportFor,taskFor} from '../src/domain/school.ts'
import {reconcile} from '../src/domain/updates.ts'
import {after,issue} from '../src/domain/study.ts'
import {answerCode,soundFormat} from '../src/domain/response.ts'
import {coach} from '../src/domain/coaching.ts'
import cues97 from '../src/domain/studyCues.json' with {type:'json'}
import {familyReport} from '../src/domain/family-report.ts'
import {unpack,pack} from '../src/platform/save.ts'
import {Paint} from '../src/ui/paint.ts'
import {drawExample} from '../src/ui/guide.ts'
import {battleQuiz,handsOn,quizHeight} from '../src/ui/quiz.ts'
import {editDraft} from '../src/ui/draft.ts'
import {entries} from './answer-ui.mjs'

if(fs.existsSync('.local-bank/bank.json')){
const bank=JSON.parse(fs.readFileSync('.local-bank/bank.json'))
installLibrary(bank)
const topics=courses.flatMap(c=>c.points)
const all=bank.items.filter(q=>q.kind==='transfer'),added=all.filter(q=>q.format!=='single')
const formats=['number','sequence','match']
const invalid={
  number:['1e2','0x3','+12','NaN','-.3','10000000','0.00001','1.','Infinity','0 ',' 0'],
  sequence:['AAA','ABCX','XY','AC','AA','ABA','123'],
  match:['A','A-','ABX','XY','AA ','11']
}
const ctx=new Proxy({},{get:()=>()=>({addColorStop(){}})})
const paint=new Paint(ctx,{})
let s
function step(type,args={},date=s.day){
  const result=apply(s,command(s,type,args),date)
  assert.ok(result.ok,[type,result.reason,s.activity.node].join(' '))
  s=result.state
}
function reject(type,args={}){
  const prev=structuredClone(s)
  assert.equal(apply(s,command(s,type,args)).ok,false,type)
  assert.deepEqual(prev,s)
}
function begin(point){
  const book=courses.find(c=>c.points.some(p=>p.id===point))
  s=initial('island','2026-12-23')
  step('start');step('adopt',{family:'F02'})
  if(book!==courses[0])step('settings',{key:'library',point:book.id})
}
function learn(point,key='practice'){
  step('lesson',{key,point})
  return question(s.voyage.school.card.item)
}
function answer(q){step('lessonPick',{option:q.answer});step('leaveLesson')}
function promote(point){
  begin(point)
  reject('lesson',{point,key:'transfer'})
  for(let n=0;n<4;n++)answer(learn(point))
  assert.equal(s.study.stars[point],2)
}
function nextDay(point,n=1){step('settings',{key:'target',point},after(s.day,n))}
test('0.7 · 149 个主题、894 个题族、862 道交互卡、447 步图例、旧卡一致',()=>{
  assert.deepEqual([courses.length,topics.length,bank.items.length,added.length,all.length],[48,149,12596,862,894])
  assert.equal(new Set(bank.items.map(q=>q.evidenceId)).size,3276)
  assert.deepEqual(formats.map(f=>added.filter(q=>q.format===f).length),[599,23,240])
  assert.equal(new Set(added.map(q=>q.point)).size,149)
  for(const p of topics){
    const group=all.filter(q=>q.point===p.id)
    assert.equal(group.length,6)
    assert.equal(new Set(group.map(q=>q.family)).size,6)
    assert.equal(new Set(group.map(q=>q.evidenceId)).size,6)
    assert.ok(p.tip&&p.guide&&p.visual&&p.capacity.stars===3)
    assert.ok(p.example&&p.worked&&p.example!==p.worked)
    assert.ok(!all.some(q=>q.prompt===p.example))
    for(let j=0;j<3;j++)assert.ok(drawExample(paint,p.visual,j,27,100,266),p.name)
  }
  for(const q of bank.items){
    const levels=[1,2,3].map(level=>coach(q,level))
    assert.ok(levels.every(Boolean),q.id)
    assert.ok(levels[2].includes(q.explanation))
    assert.equal(coach(q,0),'')
  }
  const old='.local-bank/base06/bank.json'
  if(fs.existsSync(old)){
    const prev=JSON.parse(fs.readFileSync(old)).items
    // The archived V0.6 ledger predates the reviewed V2.6 wording. Match
    // every new field to the pinned edition, and keep the old answer checks.
    const data=gunzipSync(fs.readFileSync('assets/lessons-v26.json.gz'))
    assert.equal(createHash('sha256').update(data).digest('hex'),'b6cc0c42e71f0887b0e000089313f1e0315e809cb08787e8ff5872cf8ea35ced')
    const reviewed=expand(JSON.parse(data))
    assert.deepEqual(bank,reviewed)
    const cards=new Map(reviewed.items.map(q=>[q.id,q]))
    assert.equal(prev.length,11974)
    for(const prior of prev){
      const q=structuredClone(prior)
      clarify(q)
      const card=cards.get(prior.id)
      assert.ok(card,prior.id)
      for(const field of ['prompt','explanation','hint'])q[field]=card[field]
      q.choices=q.choices.map((c,i)=>({...c,label:card.choices[i].label}))
      if(q.ref.recipe==='collinear'&&q.prompt.startsWith('('))q.prompt='向量'+q.prompt.replace('与','与向量')
      const figure=aid(q)
      if(figure)q.ref.aid=figure
      const patch=cues97[prior.id]?.[4]
      if(patch?.p)q.prompt=patch.p
      if(patch?.e)q.explanation=patch.e
      if(patch?.c)q.choices=q.choices.map((c,i)=>({...c,label:patch.c[i]}))
      if(patch?.r)q.reasons=patch.r
      assert.deepEqual(question(prior.id),q,prior.id)
      assert.equal(prior.answer,q.answer)
      assert.deepEqual(prior.choices.map(c=>c.id),q.choices.map(c=>c.id))
    }
  }
})
test('0.6 · 各主题连续两天首答升星，三星不再发新卡，未提交离开不换题',()=>{
  for(const {id} of topics){
    promote(id)
    const q=learn(id,'transfer')
    step('leaveLesson')
    assert.equal(reportFor(s,id).freshTransfers,6)
    assert.equal(learn(id,'transfer').id,q.id)
    answer(q)
    assert.equal(s.study.transfer[id].streak,1)
    reject('lesson',{point:id,key:'transfer'})
    nextDay(id)
    const q2=learn(id,'transfer')
    assert.notEqual(q.family,q2.family)
    answer(q2)
    assert.equal(s.study.stars[id],3)
    nextDay(id)
    assert.equal(taskFor(s,id,'transfer'),undefined)
  }
})
test('0.6 · 每条同册补习关联能做完、回原主题、在关闭前置时退回合法题',()=>{
  const links=topics.filter(p=>p.prerequisites.length)
  assert.equal(links.length,49)
  for(const p of links){
    const prior=p.prerequisites[0]
    begin(p.id)
    assert.ok(s.selection.points.includes(prior))
    const q=learn(p.id,'remedy')
    assert.equal(q.point,prior)
    step('lessonPick',{option:q.answer})
    assert.equal(s.voyage.school.follow,p.id)
    assert.equal(s.study.stars[p.id]??0,0)
    const retry=learn(p.id,'retry')
    assert.equal(retry.point,p.id)
    answer(retry)
    reject('lesson',{key:'remedy',point:p.id})
    nextDay(p.id)
    step('settings',{key:'scope',point:prior})
    assert.equal(learn(p.id,'remedy').point,p.id)
  }
})
test('0.6 · 求助只记主动点开的最深一步，旧记录与非法深度不填补',()=>{
  const id=courses[0].points[1].id
  begin(id)
  const report=()=>familyReport(s,courses[0].points)
  for(const n of [1,2,3]){
    const q=learn(id)
    for(let i=0;i<n;i++)step('lessonHint')
    answer(q)
  }
  assert.deepEqual(report().support,[1,1,1])
  assert.deepEqual(report().byTopic.get(id),[1,1,1])
  const q=learn(id)
  step('lessonPick',{option:q.choices.find(c=>c.id!==q.answer).id})
  assert.deepEqual(report().support,[1,1,1])
  step('lessonHint')
  answer(q)
  assert.deepEqual(report().support,[1,2,1])
  assert.equal(report().now.wrong,1)
  assert.equal(report().now.help,3)
  s=unpack(pack(s),s.mode)
  assert.deepEqual(report().support,[1,2,1])
  delete s.study.history[0].support
  s.study.history[1].support=4
  assert.deepEqual(report().support,[0,1,1])
})
test('0.6 · 禁止伪造、半答、重放和重复试错，断电订正与重练不刷星',()=>{
  for(const format of formats){
    const q=added.find(q=>q.format===format&&q.ref.recipe.endsWith('t1')),id=q.point
    promote(id)
    assert.equal(learn(id,'transfer').id,q.id)
    const card=s.voyage.school.card,prev=s.study.history.length
    for(const option of [null,undefined,'','A',[],3,...invalid[format]])reject('lessonPick',{option})
    reject('lessonPick',{option:q.answer,attempt:2})
    reject('lessonPick',{option:q.answer,issue:card.issue-1})
    const fake=structuredClone(s)
    fake.voyage.school.card.optionOrder.push('Z')
    assert.equal(valid(fake),false)
    const wrong=format==='match'?q.answer[0]+(q.answer[1]==='C'?'A':'C'):format==='number'?'99991':q.answer.split('').reverse().join('')
    const stale=command(s,'lessonPick',{option:q.answer})
    step('lessonPick',{option:wrong})
    assert.ok(!apply(s,stale).ok)
    reject('lessonPick',{option:wrong})
    if(format==='number')reject('lessonPick',{option:'099991.00'})
    assert.equal(s.study.history.length,prev+1)
    step('lessonHint');step('lessonHint');reject('lessonHint')
    s=unpack(pack(s),s.mode)
    assert.equal(s.voyage.school.card.hintLevel,3)
    answer(q)
    assert.equal(s.study.history.at(-1).first,'wrong')
    assert.equal(mistakes(s)[0].id,q.id)
    const progress=structuredClone(s.study.transfer)
    assert.equal(learn(q.id,'revisit').id,q.id)
    assert.ok(!s.voyage.school.card.wasNew)
    s=unpack(pack(s),s.mode)
    answer(q)
    assert.deepEqual(s.study.transfer,progress)
    assert.equal(s.study.stars[id],2)
    assert.equal(reportFor(s,id).freshTransfers,5)
    nextDay(id)
    reject('lesson',{point:id,key:'transfer'})
    answer(learn(id))
    assert.notEqual(learn(id,'transfer').id,q.id)
    step('lessonHint');step('leaveLesson')
    assert.equal(s.study.transfer[id].streak,0)
  }
})
test('0.7 · 迁移耗尽、难度上限和冻结日期不补星，基础练习仍可用',()=>{
  const id=added[0].point
  promote(id)
  step('settings',{key:'level'})
  assert.equal(s.selection.difficultyCap,1)
  reject('lesson',{point:id,key:'transfer'})
  step('settings',{key:'level'})
  nextDay(id,32)
  assert.ok(s.dateHold)
  reject('lesson',{point:id,key:'transfer'})
  step('settings',{key:'calendar',point:s.day})
  for(let j=0;j<4;j++){
    const q=learn(id,'transfer')
    step('lessonHint');answer(q);nextDay(id)
    answer(learn(id))
  }
  assert.equal(s.study.stars[id],2)
  assert.equal(reportFor(s,id).freshTransfers,2)
  for(let j=0;j<2;j++){
    const q=learn(id,'transfer')
    assert.ok(q.ref.recipe.startsWith('v7'))
    step('lessonHint');answer(q);nextDay(id);answer(learn(id))
  }
  assert.equal(reportFor(s,id).freshTransfers,0)
  assert.equal(s.study.stars[id],2)
  assert.ok(taskFor(s,id,'transfer'))
  assert.ok(taskFor(s,id,'practice'))
})
test('0.7 · 862 题均可在窄屏两种入口操作，三级提示、数字和组合无损往返',()=>{
  for(const q of added){
    assert.ok(soundFormat(q))
    assert.equal(soundFormat({...q,answer:'Z'}),false)
    assert.equal(soundFormat({...q,format:'single'}),false)
    assert.equal(editDraft('','negate'),'-')
    const input=entries(q).reduce(editDraft,'')
    assert.equal(answerCode(q,input),q.answer)
    for(const level of [0,1,2,3])for(const [w,h] of [[320,530],[390,762],[960,700]]){
      const hint=coach(q,level),choices=q.choices.map(c=>({...c,key:c.id,removed:false}))
      const frame={draft:input,model:{player:{id:'F03'},task:{...q,skill:'light',hintLevel:level,hint,choices,rejected:[],purpose:'transfer'}}}
      const probe=()=>{
        assert.ok(paint.buttons.some(b=>b.id==='submitDraft'&&!b.disabled))
        for(const b of paint.buttons){
          assert.ok(b.w>=48&&b.h>=48&&b.x>=0&&b.y>=0&&b.x+b.w<=w+.001&&b.y+b.h<=h+.001,[q.id,b.id,b.x,b.y].join(' '))
          if(!b.disabled)assert.equal(paint.hit(b.x+b.w/2,b.y+b.h/2)?.id,b.id)
        }
      }
      paint.buttons=[]
      const height=quizHeight(frame,w,h)
      battleQuiz(paint,frame,w,h-height,height)
      probe()
      paint.buttons=[]
      handsOn(paint,frame,{...q,title:q.prompt,hint,removed:[]},27,72,Math.min(454,w-54),328)
      probe()
    }
  }
})
test('0.6 · 每种新题战斗非法提交无出招，合法提交结算一次且跨重开锁定',()=>{
  for(const format of formats){
    const q=added.find(r=>r.format===format&&r.ref.recipe.endsWith('t1'))
    promote(q.point)
    step('sail',{node:'1-1'});step('land')
    issue(s,q,'transfer','light')
    assert.ok(valid(s))
    const fog=s.activity.fog,old=command(s,'pick',{option:q.answer})
    for(const option of invalid[format])reject('pick',{option})
    step('restart');step('charge')
    assert.equal(s.activity.issued.item,q.id)
    assert.equal(s.activity.fog,fog)
    assert.ok(!apply(s,old).ok)
    const once=command(s,'pick',{option:q.answer})
    step('pick',{option:q.answer})
    assert.ok(!apply(s,once).ok)
    assert.equal(s.activity.roundsDone,0)
    step('attack',{skill:'light'})
    assert.equal(s.activity.roundsDone,1)
    assert.ok(s.activity.fog<fog)
    assert.equal(s.study.transfer[q.point].streak,1)
  }
})
test('0.6 · 七天本册报告跨月跨年、求助、独立零分、跨日订正、隔日恢复、无样本',()=>{
  const course=courses[0],id=course.points[0].id
  begin(id)
  s.day='2027-01-02'
  const report=()=>familyReport(s,course.points)
  assert.equal(report().now.independent,0)
  const q=bank.items.find(q=>q.point===id&&q.kind==='base')
  const row=(days,first,done=days,kind='practice',item=q)=>s.study.history.push({id:item.id,day:after(s.day,days),done:after(s.day,done),first,kind,repeat:first==='right'})
  row(-14,'right');row(-13,'wrong');row(-7,'wrong',-6)
  row(-6,'right');row(-3,'help');row(-3,'right')
  row(-2,'wrong',0);row(-1,'right');row(0,'right')
  row(1,'wrong');row(0,'right',0,'invite');row(0,'wrong',0,'diagnostic')
  row(0,'help',0,'practice',bank.items.find(q=>q.ref.book===courses[1].id))
  const snapshot=structuredClone(s),r=report()
  assert.equal(r.recent.length,7)
  assert.deepEqual([r.before.right,r.before.independent,r.before.corrected],[0,2,1])
  assert.deepEqual([r.now.right,r.now.wrong,r.now.help,r.now.done,r.now.corrected,r.now.repeat,r.now.fresh,r.recovered],[4,1,1,7,2,4,2,1])
  assert.equal(r.focus,id)
  assert.deepEqual(s,snapshot)
  s.study.history=[]
  row(0,'help');row(0,'right')
  assert.equal(report().recovered,0)
  row(-2,'wrong',0)
  assert.equal(report().recovered,0)
})

// Model a player who asked for a hint on every fresh transfer, then passed remediation.
function exhaust(id,n=6){
  promote(id)
  for(let j=0;j<n;j++){
    const q=learn(id,'transfer')
    assert.equal(s.voyage.school.card.purpose,'transfer')
    step('lessonHint');answer(q)
    nextDay(id);answer(learn(id))
  }
}
test('0.7 · 48 册的四档起点立即作用于第一关，换册、同册、读档与锁题',()=>{
  for(const book of courses)for(const rank of [1,7,13,19]){
    begin(courses[0].points[0].id)
    assert.ok(!s.voyage.school.confirmed)
    const args={key:'enroll',point:book.id,option:String(rank)}
    const progress=structuredClone(s.growth)
    step('settings',args)
    assert.equal(s.voyage.school.confirmed,true)
    assert.deepEqual(s.growth,progress)
    const other=courses[book===courses[0]?1:0].id
    step('settings',{...args,point:other,option:'keep'})
    step('settings',{...args,option:'keep'})
    s=unpack(pack(s),s.mode)
    step('sail',{node:'1-1'});step('land');step('charge')
    const q=question(s.activity.issued.item)
    assert.deepEqual([s.activity.courseStep,q.ref.book,q.ref.rank],[rank,book.id,rank])
    reject('settings',{...args,point:other})
  }
  begin(topics[0].id)
  for(const option of [undefined,'0','2','24','19.0',''])reject('settings',{key:'enroll',point:courses[0].id,option})
  reject('settings',{key:'enroll',point:'unknown',option:'7'})
  step('settings',{key:'startAt',point:'19'})
  step('sail',{node:'1-1'})
  assert.equal(s.activity.courseStep,19)
})
test('0.7 · 旧版四道用尽的 149 个主题可直接做两道新题晋升',()=>{
  for(const {id} of topics){
    exhaust(id,4)
    for(let k=0;k<2;k++){
      const q=learn(id,'transfer')
      assert.ok(q.ref.recipe.startsWith('v7'))
      assert.equal(s.voyage.school.card.wasNew,true)
      answer(q)
      if(!k)nextDay(id)
    }
    assert.equal(s.study.stars[id],3)
    assert.equal(reportFor(s,id).checks,0)
  }
})
function half(id){
  const first=learn(id,'transfer'),card=s.voyage.school.card
  assert.equal(card.purpose,'verify')
  assert.equal(card.wasNew,false)
  const once=command(s,'lessonPick',{option:first.answer})
  step('lessonPick',{option:first.answer})
  assert.ok(!apply(s,once).ok)
  assert.equal(s.study.stars[id],2)
  s=unpack(pack(s),s.mode)
  const other=s.voyage.school.card
  assert.equal(other.pairStart,card.issue)
  assert.equal(other.wasNew,false)
  return [first,question(other.item)]
}
test('0.7 · 149 个主题耗尽后各两日双题复验、断点续做、四个题族、报告与满星收口',()=>{
  for(const {id} of topics){
    exhaust(id)
    const used=new Set()
    for(let j=0;j<2;j++){
      const [first,second]=half(id)
      used.add(first.family);used.add(second.family)
      assert.equal(reportFor(s,id).transfer,j)
      answer(second)
      const r=reportFor(s,id)
      assert.deepEqual([r.transfer,r.checks,r.freshTransfers,r.stars],[j+1,j+1,0,j+2])
      assert.equal(familyReport(s,topics).checks,j+1)
      reject('lesson',{key:'transfer',point:id})
      nextDay(id)
    }
    assert.equal(used.size,4)
    assert.equal(taskFor(s,id,'transfer'),undefined)
  }
})
test('0.7 · 复验拒绝伪造身份与跨日拼接，主动作废不计错，求助后补基础',()=>{
  const id=topics[0].id
  exhaust(id)
  const [first,q]=half(id),before=reportFor(s,id)
  for(const fields of [{pairStart:0},{wasNew:true},{item:first.id,evidenceId:first.evidenceId},{verifyDay:after(s.day,1)},{pairStart:undefined},{purpose:'practice',pairStart:undefined,verifyDay:undefined}]){
    const fake=structuredClone(s)
    Object.assign(fake.voyage.school.card,fields)
    assert.ok(!valid(fake),JSON.stringify(fields))
  }
  const pick=command(s,'lessonPick',{option:q.answer})
  assert.equal(apply(s,pick,after(s.day,1)).ok,false)
  assert.equal(apply(s,pick,after(s.day,32)).ok,false)
  step('leaveLesson',{},after(s.day,1))
  const afterExit=reportFor(s,id)
  assert.deepEqual([afterExit.total,afterExit.help,afterExit.checks],[before.total,before.help,0])
  assert.equal(afterExit.blocked,true)
  reject('lesson',{key:'transfer',point:id})
  nextDay(id)
  reject('lesson',{key:'transfer',point:id})
  answer(learn(id))
  const [,second]=half(id)
  step('lessonHint')
  s=unpack(pack(s),s.mode)
  answer(second)
  assert.equal(reportFor(s,id).transfer,0)
  nextDay(id);answer(learn(id))
  answer(half(id)[1])
  nextDay(id)
  const due=reportFor(s,id).verifyDue
  if(due>s.day)nextDay(id,3)
  answer(half(id)[1])
  assert.equal(s.study.stars[id],3)
})
test('0.7 · 重练刷新冷却，未满三日不发复验，日期回拨重新确认后仍可出题',()=>{
  const id=topics[0].id
  exhaust(id)
  const cards=all.filter(q=>q.point===id)
  for(const q of cards)answer(learn(q.id,'revisit'))
  const due=after(s.day,3)
  assert.equal(reportFor(s,id).verifyDue,due)
  nextDay(id,2)
  reject('lesson',{point:id,key:'transfer'})
  nextDay(id)
  assert.equal(taskFor(s,id,'transfer').point,id)
  nextDay(id,-9)
  assert.ok(s.dateHold)
  reject('lesson',{point:id,key:'transfer'})
  step('settings',{key:'calendar',point:s.day})
  assert.equal(reportFor(s,id).verifyDue,after(s.day,3))
  nextDay(id,3)
  answer(half(id)[1])
  assert.equal(reportFor(s,id).transfer,1)
})
test('0.7 · 旧册早于出航已设高起点，沿用后胜利推进且不增加其他地图奖励',()=>{
  begin(topics[0].id)
  const book=courses[0].id
  s.voyage.school.steps[book]=19
  delete s.voyage.school.custom
  delete s.voyage.school.confirmed
  s=unpack(pack(s),s.mode)
  step('settings',{key:'enroll',point:book,option:'keep'})
  step('sail',{node:'1-1'});step('land')
  assert.equal(s.activity.courseStep,19)
  while(s.activity.phase==='choose'){
    if(s.activity.roundsDone%2===0){
      step('charge')
      step('pick',{option:question(s.activity.issued.item).answer})
    }
    step('attack',{skill:'light'})
  }
  assert.equal(s.activity.phase,'won')
  step('claim')
  assert.equal(s.voyage.school.steps[book],20)
  assert.deepEqual(s.growth.clears,['1-1'])
  step('sail',{node:'1-2'})
  assert.equal(s.activity.courseStep,20)
})
test('0.7 · 最后一张新题和隔日复验可合并，两者不复用同一题族',()=>{
  const id=topics[1].id
  exhaust(id,5)
  const fresh=learn(id,'transfer')
  answer(fresh)
  assert.equal(reportFor(s,id).transfer,1)
  nextDay(id)
  const [a,b]=half(id)
  assert.equal(new Set([fresh.family,a.family,b.family]).size,3)
  answer(b)
  assert.deepEqual([s.study.stars[id],reportFor(s,id).checks],[3,1])
})
test('0.7 · 撤回锁定的末张迁移题，短练可转复验，战斗保留题位与招式',()=>{
  const id=topics[0].id
  const revoke=q=>[{id:q.id,revision:q.revision,reason:'answer'}]
  exhaust(id,5)
  const backup=structuredClone(s)
  const last=learn(id,'transfer')
  s=reconcile(s,revoke(last))
  assert.ok(!s.waiting&&!s.voyage.school.card)
  s=unpack(pack(s),s.mode)
  assert.ok(half(id).every(q=>q.id!==last.id))
  s=backup
  step('sail',{node:'1-1'});step('land')
  issue(s,last,'transfer','light')
  const before=s.activity.issued,stale=command(s,'pick',{option:last.answer})
  s=reconcile(s,revoke(last))
  s=unpack(pack(s),s.mode)
  const next=s.activity.issued
  assert.equal(next.skill,before.skill)
  assert.equal(next.slot,before.slot)
  assert.equal(next.purpose,'practice')
  assert.equal(question(next.item).kind,'base')
  assert.equal(apply(s,stale).ok,false)
  step('pick',{option:question(next.item).answer})
  assert.equal(s.study.stars[id],2)
})
test('0.7 · 撤回复验中的任一题，孤立的半轮不再计入家庭报告',()=>{
  const id=topics[1].id
  exhaust(id)
  const [a,b]=half(id)
  const mid=structuredClone(s)
  answer(b)
  const done=structuredClone(s)
  for(const q of [a,b]){
    const remove=[{id:q.id,revision:q.revision,reason:'answer'}]
    for(const source of [mid,done]){
      s=reconcile(source,remove)
      s=unpack(pack(s),s.mode)
      assert.ok(s&&!s.waiting&&!s.voyage.school.card)
      assert.deepEqual([s.study.stars[id],reportFor(s,id).checks,familyReport(s,topics).checks],[2,0,0])
      nextDay(id,3)
      assert.ok(half(id).every(v=>v.id!==q.id))
    }
  }
})
test('0.7 · 复验首错可订正，但两种题位都不能以订正换星',()=>{
  const id=topics[0].id
  exhaust(id)
  const backup=structuredClone(s)
  for(const second of [false,true]){
    s=structuredClone(backup)
    const q=second?half(id)[1]:learn(id,'transfer')
    const wrong=q.choices.find(c=>c.id!==q.answer)?.id
    const args={option:wrong}
    const stale=command(s,'lessonPick',args)
    step('lessonPick',args)
    assert.ok(!apply(s,stale).ok)
    reject('lessonPick',args)
    s=unpack(pack(s),s.mode)
    answer(q)
    assert.equal(reportFor(s,id).checks,0)
    assert.equal(reportFor(s,id).blocked,true)
    assert.equal(s.study.stars[id],2)
    assert.equal(s.study.history.at(-1).first,'wrong')
    assert.equal(s.study.history.at(-1).done,s.day)
    answer(learn(id))
    reject('lesson',{point:id,key:'transfer'})
    nextDay(id)
    assert.ok(taskFor(s,id,'transfer'))
  }
})

test('0.13 轨迹、订正、跨两周、第31/32/60天、日期回拨与预约换册',()=>{
  const c=courses[0],id=c.points[0].id
  begin(id)
  const report=()=>familyReport(s,c.points)
  const day=s.day
  assert.equal(report().span,0)
  const q=learn(id)
  step('lessonPick',{option:q.choices.find(k=>k.id!==q.answer).id})
  assert.equal(report().traces.get(id)[0].done,undefined)
  assert.equal(report().span,1)
  step('lessonPick',{option:q.answer},after(day,1));step('leaveLesson')
  let r=report()
  assert.deepEqual([r.span,r.now.right,r.now.wrong,r.now.corrected,r.traces.get(id)[0].done],[2,0,1,1,s.day])
  const q2=learn(id);step('lessonHint');answer(q2)
  assert.equal(report().traces.get(id)[0].first,'help')
  assert.equal(report().now.independent,1)
  const stars=structuredClone(s.study.stars)
  for(const n of [15,31,32,60]){
    step('settings',{key:'target',point:id},after(day,n-1))
    if(s.dateHold)step('settings',{key:'calendar',point:s.day})
    assert.deepEqual(s.study.stars,stars)
    assert.equal(report().span,7)
    assert.equal(report().now.wrong,0)
    assert.equal(report().now.help,0)
    s=unpack(pack(s),s.mode)
  }
  const t=learn(id)
  step('settings',{key:'chooseBook',point:courses[1].id,option:'1',restore:false})
  assert.equal(s.voyage.school.library,c.id)
  assert.equal(s.voyage.school.pending.id,courses[1].id)
  step('lessonPick',{option:t.answer})
  assert.equal(report().now.independent,1)
  assert.equal(report().traces.get(id)[0].prompt,t.prompt)
  step('leaveLesson')
  assert.equal(s.voyage.school.library,courses[1].id)
  assert.equal(familyReport(s,courses[1].points).now.independent,0)
  assert.equal(report().traces.size,0)
  step('settings',{key:'library',point:c.id})
  assert.equal(report().now.independent,1)
  const old=structuredClone(s.study.stars)
  nextDay(id,-1)
  assert.ok(s.dateHold)
  assert.equal(report().now.independent,0)
  step('settings',{key:'calendar',point:s.day})
  assert.deepEqual(s.study.stars,old)
})
test('0.13 第2、4、11天来信和新情境分别核对，结伴不抬高成绩',()=>{
  const c=courses[0],id=c.points[0].id
  begin(id)
  const day=s.day,q=learn(id)
  step('lessonPick',{option:q.choices.find(k=>k.id!==q.answer).id})
  answer(q)
  for(let j=0;j<4;j++)answer(learn(id))
  let mails=0,transfers=0
  let lastDay=1
  for(const n of [2,4,5,11,12]){
    nextDay(id,n-lastDay);lastDay=n
    assert.equal(s.day,after(day,n-1))
    if(n===4||n===11){
      assert.equal(s.study.mail[id].due,after(s.day,1))
      reject('lesson',{point:id,key:'mail'})
    }else{
      assert.equal(s.study.mail[id].due,s.day)
      answer(learn(id,'mail'))
      assert.equal(s.study.mail[id].step,++mails)
    }
    if(n===2||n===4){
      const transfer=learn(id,'transfer')
      assert.equal(transfer.kind,'transfer')
      answer(transfer);transfers++
    }else reject('lesson',{point:id,key:'transfer'})
    assert.equal(s.study.stars[id],n===2?2:3)
    s=unpack(pack(s),s.mode)
    console.log('第',n,'天，累计来信',mails,'新情境',transfers,'星',s.study.stars[id])
  }
  const report=()=>familyReport(s,c.points)
  const r=report()
  s.study.bonds=['receipt','card'].map((method,i)=>({method,item:q.id,issue:i,run:'run',family:'F02'}))
  s.study.history.push({kind:'invite',id:q.id,first:'right',day:s.day,done:s.day})
  assert.deepEqual(report().now,r.now)
  assert.deepEqual([report().receipts,report().cards],[1,1])
  s.withdrawn={[q.id]:q.revision}
  assert.equal(report().receipts,0)
})
test('0.13 抽样提示按对象选择，不拿钟面解观察题、平均速度解圆周题',()=>{
  for(const [prompt,key] of [[/玩具车头/,'车头'],[/门牌是22/,'增加4'],[/向心加速度.+国际单位/,'平方'],[/完整的十/,'整捆']]){
    const q=bank.items.find(q=>prompt.test(q.prompt))
    assert.ok(q&&coach(q,2).includes(key))
  }
})
}
