import test from 'node:test'
import assert from 'node:assert/strict'
import trace from '../reference/03-test/bridge-trace.json' with {type:'json'}
import fixtures from '../reference/03-test/scope-fixtures.json' with {type:'json'}
import {initial,command,type Command,type Game,type Operation,type Args} from '../src/domain/model.ts'
import {checkContent,allQuestions,clone,question} from '../src/domain/content.ts'
import {lowFog,resolve,bonus} from '../src/domain/battle.ts'
import {projection,apply,canInvite,valid} from '../src/domain/game.ts'
import {report,next,after} from '../src/domain/study.ts'

function ok(s:Game,type:Operation,args:Args={},day=s.day){
  const res=apply(s,command(s,type,args),day)
  assert.ok(res.ok,JSON.stringify(res))
  assert.ok(valid(res.state))
  return res.state
}
const hit=(s:Game,option=question(s.activity.issued!.item).answer)=>ok(s,'pick',{option})
const attack=(s:Game,skill:Args['skill']='light')=>ok(s,'attack',{skill})
const turn=(s:Game,skill:Args['skill']='light')=>hit(attack(s,skill))
function rejected(s:Game,c:Command){
  const before=JSON.stringify(s)
  const res=apply(s,c)
  assert.equal(res.ok,false);assert.equal(res.state,s);assert.equal(JSON.stringify(s),before)
}
function replay(steps:typeof trace.main|typeof trace.branchFromRev5,s=initial()){
  for(const step of steps){
    const c=step.send as Command
    const r=apply(s,c)
    assert.ok(r.ok,c.commandId); s=r.state
    assert.ok(valid(s))
    for(const [k,v] of Object.entries(step.expect))assert.deepEqual(projection(s)[k as keyof ReturnType<typeof projection>],v,c.commandId+' '+k)
    if(s.rev===2){ s=clone(s);assert.equal(s.study.mail.A.due,'2026-12-25');assert.deepEqual(s.activity.issued?.eliminated,['A']) }
    rejected(s,c)
  }
  return s
}
test('A03/C02/C05 · 7 步邀请、4 步大招分支、逐命令重放',()=>{
  const main=replay(trace.main)
  const alt=replay(trace.branchFromRev5,replay(trace.main.slice(0,5)))
  for(const s of [main,alt]){
    assert.equal(s.study.history[0].first,'right')
    assert.equal(s.growth.squad.join(','),'F02,F04')
    assert.deepEqual(s.study.stars,{A:1,T:1})
    assert.equal(report(s).corrected,1)
    assert.equal(canInvite(s),false)
    const won=turn(turn(turn(ok(s,'begin',{node:'1-2'}))))
    assert.equal(won.growth.xp,20)
    assert.equal(won.growth.shells,12)
    assert.equal(won.activity.reward,false)
  }
})
test('A04/C01 · 拼音、主动求助、订正和只剩一个选项',()=>{
  let s=attack(initial('words'))
  assert.equal(s.activity.issued?.item,'Y01')
  s=ok(s,'hint');s=hit(s,'B');s=hit(s,'C')
  assert.equal(s.activity.issued?.hintLevel,2);assert.equal(s.activity.fog,24)
  rejected(s,command(s,'pick',{option:'B'}))
  s=attack(hit(s));assert.equal(s.activity.issued?.item,'Y02')
  s=hit(s)
  assert.equal(report(s).independent,1);assert.equal(report(s).help,1)
  assert.equal(s.study.mail.Y.cycle,1)
  s=hit(ok(s,'invite'))
  assert.equal(report(s).independent,1)
})
test('B01 · 交接包四种范围、单题重练和空池',()=>{
  for (const f of fixtures.cases){
    const s=initial()
    for (const [path,val] of Object.entries(f.overrides)){
      const [p,k]=path.split('.')
      Object.assign(s[p as keyof Game] as object,{[k]:val})
    }
    const enabled:string[]|null=f.eligibleBaseOverride
    const bank=allQuestions.filter(q=>!enabled || enabled.includes(q.id))
    assert.equal(next(s,bank)?.q.id??null,f.expectedFirst)
    if(!bank.length)rejected(s,command(s,'attack',{skill:'light'}))
    if(bank.length===1)assert.equal(next(turn(s),bank)?.q.id,'M01')
  }
})
test('B04/D01…04 · 邀请边界、治疗、护盾、克制、先手清雾',()=>{
  assert.deepEqual([8,7,0].map(n=>lowFog(n)),[false,true,false])
  const a={...initial().activity,health:29,fog:25,energy:2}
  assert.deepEqual(resolve(a,'burst',6),{health:24,fog:8,roundsDone:1,energy:0})
  assert.equal(resolve({...a,fog:17},'burst',6).health,30)
  const b=resolve({...a,fog:24,health:26},'guard',3)
  assert.deepEqual(b,{health:26,fog:18,roundsDone:1,energy:2})
  assert.deepEqual(resolve({...a,...b},'light',6),{health:20,fog:9,roundsDone:2,energy:2})
  assert.equal(resolve({...a,active:'F03',health:1,fog:21},'burst',9).health,1)
  assert.deepEqual(resolve({...a,active:'F01',health:30,fog:30},'burst',9),{health:26,fog:13,roundsDone:1,energy:0})
})
test('D05 · 换宠一次、共享能量，拒绝强制大招',()=>{
  const s=ok(turn(initial('team')),'switch',{family:'F03'})
  rejected(s,command(s,'switch',{family:'F02'}));rejected(s,command(s,'attack',{skill:'burst'}))
  assert.equal(s.activity.energy,1)
  assert.equal(turn(s).activity.fog,4)
})
test('满队邀请不挤掉随行伙伴，新增家族留港',()=>{
  const s=hit(ok(turn(turn(initial('team'))),'invite'))
  assert.equal(s.activity.joined,true)
  assert.equal(s.growth.families.F04,1)
  assert.deepEqual(s.growth.squad,['F02','F03','F01'])
})
test('D07 · 险境、援助、非战败重开、再次战败与胜利去援助',()=>{
  let s=turn(initial('danger'))
  assert.equal(s.activity.phase,'lost')
  s=ok(s,'begin',{node:'1-2'})
  assert.equal(s.activity.health,38)
  s=ok(s,'restart');assert.equal(s.activity.limit,38)
  s.activity.health=1
  s=ok(turn(s),'begin',{node:'1-2'})
  assert.equal(s.activity.limit,44);assert.equal(bonus(3),14)
  s=ok(turn(turn(turn(s))),'begin',{node:'1-2'})
  assert.equal(s.activity.limit,30)
})
test('C03/C07 · 重开绑原题、丢弃跨档和过期输入、不可换招跳题',()=>{
  const s=hit(attack(initial()),'A')
  const b=attack(ok(s,'restart'),'guard')
  assert.equal(b.activity.issued?.issue,1)
  assert.equal(b.activity.issued?.first,'wrong')
  assert.equal(b.activity.phase,'correct')
  rejected(b,command(b,'pick',{option:'A'}))
  for(const args of [{option:'B',action:1},{option:'B',issue:2},{option:'B',attempt:3},{option:'?'}])rejected(b,command(b,'pick',args))
  rejected(b,command(b,'attack',{skill:'light'}))
  rejected(b,{...command(b,'pick',{option:'B'}),profile:'other'})
  rejected(b,{...command(b,'pick',{option:'B'}),writerEpoch:3})
  const done=hit(b)
  assert.equal(done.activity.fog,18)
  assert.equal(report(done).independent,1)
})
test('取消邀请与重复领取',()=>{
  const s=turn(turn(initial()))
  const back=ok(ok(s,'invite'),'cancelInvite')
  assert.equal(back.activity.phase,'choose');assert.ok(canInvite(back))
  const defeated=turn(back,'burst')
  const invite=ok(defeated,'invite')
  rejected(invite,command(invite,'restart'))
  const leave=ok(invite,'cancelInvite')
  assert.equal(leave.activity.phase,'won')
  assert.ok(!canInvite(leave));assert.equal(leave.growth.xp,20)
})
test('复习按实际日期推进，旧题不作新证据',()=>{
  const s=replay(trace.main.slice(0,5))
  const day=after(s.day,5)
  const mail=ok(s,'attack',{skill:'burst'},day)
  assert.equal(mail.activity.issued?.item,'M02')
  assert.equal(hit(mail).study.mail.A.due,after(day,3))
  assert.equal(ok(mail,'hint').study.mail.A.step,0)
  assert.equal(ok(mail,'hint').study.mail.A.due,after(day,1))
})
test('E02 · 发五道普通题后保留三个复习位',()=>{
  let s=initial();s.selection.points=['A'];s.selection.mode='fixed'
  for(let n=0;n<6;n++){
    if(s.activity.phase==='won')s=ok(s,'begin',{node:'1-2'})
    s=attack(s)
    assert.equal(s.activity.issued?.wasNew,n<5)
    if(!n)s=hit(s,'A')
    s=hit(s)
  }
  for(const id of ['M02','M11','M12'])assert.ok(!s.study.seen.includes('E-'+id))
  assert.equal(s.study.stars.A,2)
})
test('拒绝把内部渠道、歧义答案、坏引用误装进游戏',async()=>{
  const {default:pack}=await import('../reference/01-data/demo.json',{with:{type:'json'}})
  assert.throws(()=>checkContent('production'))
  const v=clone(pack);v.items[0].answer='D';assert.throws(()=>checkContent('internal-test',v))
  const b=clone(pack);b.items[0].point='X';assert.throws(()=>checkContent('internal-test',b))
  const k=clone(pack);k.items[0].choices[1].label=k.items[0].choices[0].label;assert.throws(()=>checkContent('internal-test',k))
})
