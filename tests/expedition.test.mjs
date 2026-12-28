import {letterPending} from '../src/domain/seas.ts'
import {greet,exercises} from './hello.ts'
import {reconcile} from '../src/domain/updates.ts'
import {cardsFor} from '../src/domain/content.ts'
import {lamp,pathHint,exposed,secured} from '../src/domain/reef.ts'
import {mission,missions,nextTactic,goalMet} from '../src/domain/rescue.ts'
import test from 'node:test'
import {resolve,values} from '../src/domain/battle.ts'
import {courseStep,issue,invitation} from '../src/domain/study.ts'
import {mistakes} from '../src/domain/school.ts'
import fs from 'node:fs'
import assert from 'node:assert/strict'
import {campaign,installLibrary,courses,question,home,lands,rankOf,rules} from '../src/domain/content.ts'
import {initial,command} from '../src/domain/model.ts'
import {apply,canInvite,valid,projection} from '../src/domain/game.ts'
import {sequence,knotNeeded} from '../src/domain/voyage.ts'
import {taskFor,reportFor} from '../src/domain/school.ts'
import {after,report} from '../src/domain/study.ts'
import {unpack,pack} from '../src/platform/save.ts'
if(fs.existsSync('.local-bank/bank.json')){
const bank=JSON.parse(fs.readFileSync('.local-bank/bank.json','utf8'))
installLibrary(bank)
let s
function step(op,args={},day=s.day){
    const r=apply(s,command(s,op,args),day)
    assert.ok(r.ok,[s.activity.node,op,r.reason].join(' '))
    s=r.state
}
// Produce the exact pre-0.29 state after the final tap. Invitation
// selection and issuance still exist to support old saves and fallback.
function legacyGreeting(){
 const card=invitation(s)
 step('invite')
 step('befriend',{family:'F04',key:'wedge'})
 s.activity.contact.push('tap')
 issue(s,card,'invite',null)
 s=unpack(pack(s),s.mode)
 assert.equal(valid(s),true)
}
function start(id=courses[0].id,family='F02'){
    s=initial('island')
    step('start');step('adopt',{family})
    if(s.voyage.school.library!==id)step('settings',{key:'library',point:id})
}
function sail(d){
    if(s.voyage.screen==='finish')step('travel',{area:home(d.node)})
    step('sail',{node:d.node});step('land')
}
function wrong(q){
  if(q.format==='number')return q.answer==='1'?'2':'1'
  if(q.format==='sequence')return q.answer==='ACB'?'BCA':'ACB'
  if(q.format==='match')return q.answer==='AC'?'BC':'AC'
  return q.choices.find(c=>c.id!==q.answer).id
}
function clear(d,method='ok',invite=true){
    sail(d); const qs=[]
    for(let n=0;n<45&&s.activity.phase!=='won';n++){
      const a=s.activity
      if(a.phase==='lost'){step('begin',{node:d.node});continue}
      if(letterPending(a)){step('signal',{key:'carry'});continue}
      if(knotNeeded(a)){step('knot',{key:sequence(d.node)[a.knots]});continue}
      if(a.reef&&exposed(a)){step('secure',{key:exposed(a)});continue}
      if(a.reef&&lamp(a)){step('attack',{skill:pathHint(a)});continue}
      if(a.reef)step('charge')
      else step('attack',{skill:d.intent[a.roundsDone%3]>=8&&a.fog>15?'guard':a.energy===2?'burst':'light'})
      if(!s.activity.issued){assert.equal(s.activity.turns.at(-1)?.echo,true);continue}
      const q=question(s.activity.issued.item)
      qs.push(q)
      if(method==='help')step('hint')
      if(method==='wrong')step('pick',{option:wrong(q)})
      step('pick',{option:q.answer})
    }
    if(invite&&canInvite(s)){
      const issued=s.nextIssue
      greet(()=>s,step)
      if(s.activity.issued)step('pick',{option:question(s.activity.issued.item).answer})
      else {
        assert.equal(s.study.bonds.at(-1).method,'receipt')
        assert.equal(s.nextIssue,issued)
      }
      assert.ok(s.activity.joined)
    }
    step('claim')
    if(d.type==='守塔'){
      assert.ok(valid(s));s=unpack(pack(s),s.mode);assert.ok(s)
    }
    return qs
}


function practice(p,how='ok',kind='practice') {
 step('lesson',{key:kind,point:p})
 const q=question(s.voyage.school.card.item)
 if(how==='wrong')step('lessonPick',{option:wrong(q)})
 if(how==='help')step('lessonHint')
 step('lessonPick',{option:q.answer});step('leaveLesson')
 return q
}

const refuse=(op,args,day=s.day)=>assert.equal(apply(s,command(s,op,args),day).ok,false,op)
const dayBy=(n,p)=>step('settings',{key:'target',point:p},after(s.day,n))
test('0.4 · 换册从一站起，胜利才推进，改起点不改地图与旧册',()=>{
  start()
  for(const d of campaign.slice(0,18))clear(d)
  step('travel',{area:3})
  const base=s
  for(const c of courses.slice(1)){
    s=base
    step('settings',{key:'library',point:c.id})
    sail(campaign[18]);step('attack',{skill:'light'})
    assert.equal(question(s.activity.issued.item).ref.rank,1)
    step('restart')
    assert.equal(courseStep(s),1)
    refuse('settings',{key:'startAt',point:'19'})
  }
  s=base
  const key='library',point=courses[1].id
  step('settings',{key,point})
  clear(campaign[18])
  assert.equal(courseStep(s),2)
  step('settings',{key,point:courses[0].id})
  assert.equal(courseStep(s),19)
  step('settings',{key,point})
  assert.equal(courseStep(s),2)
  refuse('settings',{key:'startAt',point:'88'})
  step('settings',{key:'startAt',point:'13'})
  assert.equal(courseStep(s),13)
  assert.equal(s.growth.clears.length,19)
  const bad=structuredClone(s);bad.voyage.school.steps[point]=25
  assert.equal(valid(bad),false)
})
test('0.4 · 31、32、60 天和回拨，确认日期不补奖，错题重做不刷组',()=>{
  start()
  const p=s.selection.points[0],q=practice(p,'wrong')
  const original=s
  assert.equal(mistakes(s)[0].id,q.id)
  refuse('lesson',{point:'M01',key:'revisit'})
  practice(q.id,'ok','revisit')
  assert.deepEqual(s.study.masteryWindows[p],[0])
  dayBy(31,p)
  assert.ok(!s.dateHold&&taskFor(s,p,'mail'))
  for(const n of [32,60,-1]){
    s=original; const date=after(s.day,n)
    dayBy(n,p)
    assert.ok(s.dateHold&&!taskFor(s,p,'mail'))
    practice(p)
    s=unpack(pack(s),s.mode)
    assert.equal(s.study.history.at(-1).day,date)
    refuse('settings',{key:'calendar',point:original.day})
    refuse('settings',{key:'calendar',point:date},'2026-02-30')
    const confirm=command(s,'settings',{key:'calendar',point:date})
    step('settings',confirm.args)
    assert.ok(!s.dateHold&&!apply(s,confirm).ok)
    assert.equal(s.study.mail[p].step,0)
    assert.equal(s.study.mail[p].due,after(date,1))
    dayBy(1,p);assert.ok(taskFor(s,p,'mail'))
  }
})
test('0.4 · 全部主题先错两次能重新达到二星，预留信和迁移失败重验',()=>{
  for(const c of courses)for(const p of c.points){
    start(c.id)
    for(let i=0;i<6;i++)practice(p.id,i<2?'wrong':'ok')
    assert.equal(s.study.stars[p.id],2,p.name)
    for(const gap of [1,3,7]){dayBy(gap,p.id);practice(p.id,'ok','mail')}
    assert.equal(s.study.mail[p.id].step,3,p.name)
    if(p.capacity.stars===3){
      practice(p.id,'ok','transfer')
      dayBy(1,p.id);practice(p.id,'wrong','transfer')
      dayBy(1,p.id);refuse('lesson',{point:p.id,key:'transfer'})
      practice(p.id)
      const x=practice(p.id,'ok','transfer')
      refuse('lesson',{point:p.id,key:'transfer'})
      dayBy(1,p.id)
      assert.notEqual(practice(p.id,'ok','transfer').family,x.family)
      assert.equal(s.study.stars[p.id],3)
    }
  }
})
for(const balance of [4,5])test('0.'+balance+' · 推荐打法不靠援助胜72场，连守不再通吃',()=>{
  const victories=[]
  for(const mode of ['tactics','guard']){
    let wins=0
    for(const active of rules.starters)for(const d of campaign){
      const rank=d.referenceRank,limit=rules.startHp+rules.hpGain*(rank-1)
      const a={active,rank,limit,health:limit,fog:d.initialFog,energy:0,roundsDone:0,balance,node:d.node,turns:[]}
      while(a.fog&&a.health){
        const incoming=d.intent[a.roundsDone%3],skill=mode==='guard'||incoming>=8&&a.fog>15?'guard':a.energy===2?'burst':'light'
        Object.assign(a,resolve(a,skill,incoming,d.element,a))
        a.turns.push({active,skill})
      }
      if(!a.fog)wins++
    }
    victories.push(wins)
  }
  console.log('V0.'+balance+' 推荐和连守胜场',victories)
  assert.equal(victories[0],72);assert.ok(victories[1]<72)
  start()
  for(const d of campaign.slice(0,5))clear(d)
  sail(campaign[5])
  step('charge');step('pick',{option:question(s.activity.issued.item).answer})
  step('attack',{skill:'guard'})
  step('switch',{family:s.growth.squad[1]})
  step('attack',{skill:'guard'})
  assert.equal(s.activity.turns[1].incoming,2)
  assert.equal(s.activity.health,s.activity.limit-2)
  const fake=structuredClone(s)
  fake.activity.turns[1].health+=8
  assert.equal(valid(fake),false)
})

function solve(m,options={}){
 const prior=structuredClone(s.growth),steps=options.sequence??({
  F01:'GL',F02:'LL',F03:'LLB',F04:'LG',F05:'LG',F06:'LLGB',F07:'LLB',F08:'LGLG',F09:'LGLB',F10:'LGL',
  R1:'LG',R2:'LL',R3:'LGLLGB',R4:'LGLB',T1:'LGLBG',T2:'LLB',T3:'LGLBLGLB',T4:'LGLBLGLB'
 })[m.id]
 step('mission',{key:m.id})
 assert.equal(s.activity.node,m.node)
 if(m.pet)assert.equal(s.activity.active,m.pet)
 step('land')
 refuse('mission',{key:m.id});refuse('invite')
 for(let i=0;i<40&&s.activity.phase!=='won';i++){
  const a=s.activity
  assert.notEqual(a.phase,'lost',m.id+' 体力耗尽')
  if(knotNeeded(a)){
   step('knot',{key:sequence(a.node)[a.knots]});continue
  }
  const n=a.roundsDone
  if(n>0&&n<=2&&['R2','T2'].includes(m.id))step('switch',{family:a.party.find(id=>id!==a.active)})
  const move=steps[n]??(campaign.find(d=>d.node===a.node).intent[n%3]>=8?'G':a.energy===2?'B':'L')
  step('attack',{skill:({L:'light',G:'guard',B:'burst'})[move]})
     if(n%2){
     assert.equal(s.activity.issued,null)
     assert.equal(s.activity.turns.at(-1).echo,true)
     refuse('hint')
     continue
   }
   if(options.assisted)step('hint')
  if(!n){
   const q=s.activity.issued.item
   step('harbor');refuse('mission',{key:m.id})
   s=unpack(pack(s),s.mode);step('resume')
   assert.equal(s.activity.issued.item,q)
  }
  step('pick',{option:question(s.activity.issued.item).answer})
 }
 assert.equal(s.activity.phase,'won')
 assert.equal(!!s.activity.keepsake,!options.noPrize,m.id+' '+s.activity.turns.map(t=>t.skill+' '+t.fog))
 assert.deepEqual(s.growth,prior)
 step('claim')
 refuse('claim')
 s=unpack(pack(s),s.mode)
}

test('0.5 · 伙伴委托、双路线、特殊救援、终章与重访，不重复发奖',()=>{
  start()
  refuse('mission',{key:'F02'});refuse('mission',{key:'R1'});refuse('mission',{key:'__proto__'})
  refuse('train',{family:'F02',key:'support'})
  const order=missions.filter(m=>!m.elite)
  for(const d of campaign){
    clear(d)
    if(s.voyage.screen==='finish')step('harbor')
    for(const m of order.filter(m=>m.node===d.node))solve(m)
    if(d.node==='1-6')refuse('mission',{key:'T1'})
  }
  assert.equal(Object.keys(s.voyage.rescue.prizes).length,14)
  const before=structuredClone(s.voyage.best)
  for(const id of Object.keys(s.growth.families)){
    step('train',{family:id,key:'support'})
    refuse('train',{family:id,key:'support'})
    step('train',{family:id,key:'signature'})
    for(let i=1;i<3;i++){
      step('crew')
      if(exercises[id]&&!s.voyage.pets.memories[id])for(const key of exercises[id])step('rehearse',{family:id,key})
      step('evolve',{family:id});step('crew');step('harbor')
    }
  }
  solve(mission('T1'),{assisted:true,noPrize:true})
  for(const m of missions.filter(m=>m.elite))solve(m)
  assert.equal(Object.keys(s.voyage.rescue.prizes).length,18)
  for(const m of missions)solve(m,{noPrize:true})
  assert.deepEqual(s.voyage.best,before)
  assert.equal(s.growth.xp,280);assert.equal(s.growth.shells,180)
  for(const mutate of [
    r=>r.prizes.F01.node='1-1',r=>r.prizes.R4.turns[0].fog--,r=>r.styles.F02='mega',r=>delete r.prizes.R1,
    r=>r.prizes.T4.turns.forEach(t=>t.independent=false),
    r=>r.prizes.T4.turns[0].independent=false,
    r=>r.prizes.T1.turns[1].issue=r.prizes.T1.turns[0].issue,
    r=>Object.assign(r.prizes.T1.turns[0],{issue:r.prizes.F01.turns[0].issue,item:r.prizes.F01.turns[0].item})
  ]){
    const bad=structuredClone(s);mutate(bad.voyage.rescue);assert.ok(!valid(bad))
  }
})
test('0.5 · 单人换位限制、暂回港、重开与现场配装',()=>{
  start()
  for(const d of campaign.slice(0,12))clear(d,'ok',false)
  step('harbor')
  refuse('mission',{key:'R2'})
  solve(mission('F02'))
  step('mission',{key:'R1'});step('land')
  step('attack',{skill:'light'})
  const lock=s.activity.issued.item
  refuse('giveUp');step('restart');assert.equal(s.activity.mission,'R1');refuse('giveUp')
  step('attack',{skill:'guard'});assert.equal(s.activity.issued.item,lock)
  step('harbor')
  refuse('train',{family:'F02',key:'support'})
  const fake=structuredClone(s);fake.activity.training.F02.level=3
  assert.ok(!valid(fake))
  refuse('giveUp');step('resume');refuse('giveUp')
  step('pick',{option:question(lock).answer})
  const altered=structuredClone(s)
  altered.activity.turns[0].independent=false
  assert.ok(!valid(altered))
  const past=structuredClone(s.study.history),progress=structuredClone(s.growth)
  step('giveUp')
  assert.equal(s.voyage.screen,'map');assert.equal(s.activity.mission,undefined)
  assert.deepEqual(s.study.history,past);assert.deepEqual(s.growth,progress)
  assert.deepEqual(s.activity.party,s.growth.squad)
  assert.ok(!s.voyage.rescue.prizes.R1);refuse('giveUp')
  solve(mission('R1'))
})

test('0.5 · 终章进度有明确的下一步，次数达标后仍需满足时机和独立首答',()=>{
  const t=mission('T3')
  const moves=['light','light','burst','light','light','burst'].map(skill=>({skill,fog:98,independent:true,active:'F02'}))
  assert.equal(nextTactic(t,[]),'大招 0/2')
  assert.equal(nextTactic(t,moves.slice(0,4)),'大招 1/2')
  assert.equal(nextTactic(t,moves),'后半程开大')
  assert.ok(!goalMet(t,moves))
  moves[4].fog=t.fog/2
  assert.equal(nextTactic(t,moves),'')
  assert.ok(goalMet(t,moves))
  for(const x of moves.slice(1))x.independent=false
  assert.ok(!goalMet(t,moves))
})

test('0.5 · 控制变量核对十种专长、支援和四座灯塔的实际数值',()=>{
  const prev=(skill,active='F02')=>({skill,active})
  const examples=[
    ['F01','guard',[],'shield'],['F02','burst',[prev('light')],'heal'],
    ['F03','light',[],'damage'],['F04','light',[prev('guard')],'damage'],
    ['F05','light',[prev('light')],'damage'],['F06','guard',[prev('light')],'heal'],
    ['F07','light',[prev('light')],'damage'],['F08','burst',[],'shield'],
    ['F09','burst',[prev('guard')],'damage'],['F10','light',[],'damage']
  ]
  for(const [id,skill,turns,key] of examples){
    const ctx={node:'1-3',balance:5,turns}
    for(const level of [1,2,3]){
      const forecast=(move,style)=>values(move,id,10,'水',{...ctx,training:style?{[id]:{level,style}}:{}})
      assert.equal(forecast(skill,'signature')[key]-forecast(skill)[key],level+1,id)
      assert.equal(forecast('burst','support').heal-forecast('burst').heal,level,id)
    }
  }
  for(const [node,skill,turns,expected] of [
    ['1-6','guard',[prev('light')],[0,2,0]],
    ['2-6','light',[prev('light','F03')],[5,2,0]],
    ['3-6','burst',[prev('light')],[6,0,3]],
    ['4-6','burst',[prev('guard'),prev('light')],[6,4,0]]
  ]){
    const run=balance=>values(skill,'F02',10,'水',{balance,turns,node,fog:12})
    assert.deepEqual(['damage','shield','heal'].map(k=>run(5)[k]-run(4)[k]),expected)
  }
})

test('0.5 · 开局、通关后切换 47 册，求助或订正走完整条主线',()=>{
  for(const method of ['help','wrong']){
    start()
    const before=s
    const fought=campaign.map(d=>clear(d,method))
    const after=s
    assert.equal(s.growth.xp,280)
    const rows=s.study.history.filter(h=>h.kind!=='invite')
    assert.equal(rows.length,fought.flat().length)
    assert.ok(fought.every(cards=>cards.length>=1)&&rows.every(r=>r.done&&r.first===method))
    if(method==='help')for(const [base,d] of [[before,campaign[0]],[after,campaign[23]]]){
      for(const c of courses.slice(1)){
        s=base
        if(s.voyage.screen==='finish')step('harbor')
        step('settings',{key:'library',point:c.id})
        sail(d);if(s.activity.reef)step('charge');else step('attack',{skill:'light'})
        const q=question(s.activity.issued.item)
        assert.deepEqual([q.ref.book,q.ref.rank],[c.id,1])
      }
    }
  }
})

test('结伴 · 取消和读档保留首错，撤题可退出，不再发首胜',()=>{
 start();clear(campaign[0],'ok',false)
 sail(campaign[1])
 while(s.activity.phase!=='won'){
   const a=s.activity
   if(exposed(a))step('secure',{key:exposed(a)})
   else if(lamp(a))step('attack',{skill:pathHint(a)})
   else {step('charge');step('pick',{option:question(s.activity.issued.item).answer})}
 }
 const prev=question(s.study.history.at(-1).id),shells=s.growth.shells
 legacyGreeting()
 const locked=s.activity.issued,q=question(locked.item)
 assert.notEqual(q.prompt,prev.prompt);assert.notEqual(q.evidenceId,prev.evidenceId)
 step('pick',{option:wrong(q)});step('cancelInvite')
 s=unpack(pack(s),s.mode)
 const saved=s
 step('claim');step('settings',{key:'library',point:courses[1].id})
 assert.equal(s.activity.pausedInvite,undefined)
 s=saved
 assert.ok(canInvite(s));greet(()=>s,step)
 assert.equal(s.activity.issued.first,'wrong')
 assert.equal(s.activity.issued.issue,locked.issue)
 assert.deepEqual(s.activity.issued.optionOrder,locked.optionOrder)
 const r=command(s,'pick',{option:q.answer})
 step('pick',{option:q.answer})
 assert.equal(apply(s,r).ok,false)
 assert.equal(s.growth.shells,shells)
 assert.equal(s.study.bonds[0].method,'card')
 assert.equal(s.study.history.at(-1).first,'wrong')
 assert.equal(canInvite(s),false)
})
test('结伴 · 无独立正确熟题时只关联本场凭据，保留订正',()=>{
 start()
 clear(campaign[0],'help',false)
 clear(campaign[1],'wrong')
 const b=s.study.bonds.at(-1)
 assert.equal(b.method,'receipt')
 const h=s.study.history.find(h=>h.issue===b.issue)
 assert.ok(h.done);assert.equal(h.first,'wrong');assert.equal(h.battleRun,b.run)
 assert.ok(!report(s).invites&&!report(s).right)
 assert.ok(valid(unpack(pack(s),s.mode)))
 const bad=structuredClone(s);bad.study.bonds[0].run+='X'
 assert.equal(valid(bad),false)
})
test('个人题库 · 巨蟹第三灯不会反复强制抽取已独立重答的旧错题',()=>{
 start(courses[0].id,'F03')
 for(const d of campaign.slice(0,5))clear(d,'ok',false)
 const wrongs=clear(campaign[5],'wrong',false)
 step('harbor')
 const first=clear(campaign[5],'ok',false)
 const second=clear(campaign[5],'ok',false)
 assert.ok(s.activity.review)
 assert.ok(wrongs.some(q=>q.id===first[2].id))
 assert.notEqual(second[2].id,first[2].id)
})
test('结伴 · 全册只剩一个可用组，独立正确也不连问，撤题后仍能领奖',()=>{
 start()
 const bank=cardsFor(s.voyage.school.library)
 const one=bank.find(q=>q.kind==='base'&&q.ref.rank===1&&!q.mailOrder&&s.selection.points.includes(q.point))
 assert.ok(one)
 s=reconcile(s,bank.filter(q=>q.evidenceId!==one.evidenceId).map(q=>({id:q.id,revision:q.revision,reason:'rights'})))
 clear(campaign[0])
 clear(campaign[1])
 const b=s.study.bonds[0]
 assert.equal(b.method,'receipt')
 const paid=s.growth.shells
 assert.equal(question(b.item).evidenceId,one.evidenceId)
 assert.equal(s.study.history.find(h=>h.issue===b.issue).first,'right')
 s=reconcile(s,[{id:b.item,revision:question(b.item).revision,reason:'answer'}])
 assert.ok(valid(unpack(pack(s),s.mode)))
 assert.equal(s.growth.shells,paid)
})

test('V0.12 低雾邀请首错在直接重开和暂退重开时都绑定原题',()=>{
  start(courses[0].id,'F03');clear(campaign[0],'ok',false);sail(campaign[1])
  const bridge=()=>{
    for(const skill of ['guard','light','light']){
      if(!lamp(s.activity)){step('charge');step('pick',{option:question(s.activity.issued.item).answer})}
      step('attack',{skill})
      if(exposed(s.activity))step('secure',{key:exposed(s.activity)})
    }
    assert.equal(s.activity.phase,'choose');assert.ok(canInvite(s))
  }
  bridge();legacyGreeting()
  const q=question(s.activity.issued.item)
  step('pick',{option:wrong(q)})
  const saved=s,locked=s.activity.issued,stale=command(s,'pick',{option:q.answer})
  for(const cancelled of [false,true]){
    s=saved
    if(cancelled)step('cancelInvite')
    step('restart');refuse('invite')
    s=unpack(pack(s),s.mode)
    assert.deepEqual(s.activity.pausedInvite,locked)
    step('restart');bridge();step('invite')
    assert.notEqual(s.activity.issued.action,locked.action)
    assert.deepEqual({...s.activity.issued,action:locked.action},locked)
    assert.equal(apply(s,stale).ok,false)
    step('pick',{option:q.answer})
    assert.equal(s.study.history.find(h=>h.issue===locked.issue).first,'wrong')
    assert.equal(s.study.bonds.length,1)
  }
})
}
