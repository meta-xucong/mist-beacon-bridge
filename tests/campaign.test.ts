import {letterPending} from '../src/domain/seas.ts'
import {hello,train} from './hello.ts'
import {lamp,pathHint,exposed,secured} from '../src/domain/reef.ts'
import test from 'node:test'
import assert from 'node:assert/strict'
import {initial,command,type Operation,type Game,type Args} from '../src/domain/model.ts'
import {campaign,decoration,supply,allQuestions,families,home,rankOf,rules,question} from '../src/domain/content.ts'
import {apply,canInvite} from '../src/domain/game.ts'
import {sequence,knotNeeded} from '../src/domain/voyage.ts'
import {reconcile,type Withdrawal} from '../src/domain/updates.ts'
import {pack,unpack} from '../src/platform/save.ts'
import {after,transferFor,report,allowed,issue,complete,firstAnswer} from '../src/domain/study.ts'
const step=(s:Game,op:Operation,args:Args={},day=s.day)=>{
  const c=command(s,op,args),r=apply(s,c,day)
  if(!r.ok)throw Error([s.activity.node,s.voyage?.screen,op,JSON.stringify(args),r.reason].join(' '))
  assert.equal(apply(r.state,c).ok,false)
  return unpack(pack(r.state),s.mode)!
}
const refuse=(s:Game,op:Operation,args:Args={})=>assert.equal(apply(s,command(s,op,args)).ok,false)
const start=(id='F02',m:'island'|'pinyin'='island')=>step(step(initial(m),'start'),'adopt',{family:id})
const go=(s:Game,node:string)=>step(step(s,'sail',{node}),'land')
const hit=(s:Game,skill:Args['skill']='light',help=false)=>{
  if(s.activity.reef&&exposed(s.activity))return step(s,'secure',{key:exposed(s.activity)})
  if(s.activity.reef&&lamp(s.activity))return step(s,'attack',{skill:pathHint(s.activity)})
  let a=s.activity.reef?step(s,'charge'):step(s,'attack',{skill})
  if(!a.activity.issued){assert.equal(a.activity.turns!.at(-1)?.echo,true);return a}
  if(help)a=step(a,'hint')
  return step(a,'pick',{option:question(a.activity.issued!.item).answer})
}
function beat(s:Game,recruit=true,help=false){
  let count=0
  while(s.activity.phase!=='won'){
    const a=s.activity
    assert.ok(count++<28)
    if(a.phase==='lost'){
      s=step(s,'begin',{node:a.node});continue
    }
    if(knotNeeded(a)){
      refuse(s,'attack',{skill:'light'})
      if(letterPending(a)){s=step(s,'signal',{key:'carry'});continue}
      s=step(s,'knot',{key:sequence(a.node)[a.knots!]});continue
    }
    const d=campaign.find(k=>k.node===a.node)!
    s=hit(s,d.intent[a.roundsDone%3]>=8&&a.fog>15?'guard':a.energy===2?'burst':'light',help)
  }
  if(recruit&&canInvite(s)){
    s=hello(s,step)
    s=step(s,'pick',{option:question(s.activity.issued!.item).answer})
  }
  return step(s,'claim')
}
for(const family of rules.starters)for(const mode of ['island','pinyin'] as const)
test('A08 D06 D08 四岛全通 '+family+' '+mode,()=>{
  let s=start(family,mode)
  for(const [ix,d] of campaign.entries()){
    const area=home(d.node)
    if(ix%6===0) s=step(s,'travel',{area})
    refuse(s,'travel',{area:area+1})
    if(ix<23)refuse(s,'sail',{node:campaign[ix+1].node})
    s=go(s,d.node)
    assert.equal(s.activity.rank,d.referenceRank)
    s=beat(s,true,mode==='pinyin')
    const boss=d.type==='守塔'
    if(boss){
      assert.equal(s.voyage!.screen,'finish')
      assert.deepEqual([s.growth.xp,s.growth.shells,rankOf(s.growth.xp)],[(area+1)*70,45,[3,5,8,10][area]])
      assert.equal(s.activity.reef?secured(s.activity):s.activity.knots,sequence(d.node).length)
      s=step(s,'shop')
      if(area<3)refuse(s,'buy',{key:decoration[area*2+2].id})
      for(const item of decoration.filter(o=>o.area===area)){
        s=step(s,'buy',{key:item.id})
        refuse(s,'buy',{key:item.id})
      }
      assert.equal(s.growth.shells,0)
      s=step(s,'harbor')
    }
    if(ix===15||boss){
      s=step(s,'crew')
      for(const family of Object.keys(s.growth.families)){
        s=train(s,step,family)
        const max=ix>=15?3:2
        while(s.growth.families[family]<max)s=step(step(s,'evolve',{family}),'crew')
        refuse(s,'evolve',{family})
      }
      s=step(s,'harbor')
    }
  }
  if(mode==='pinyin')assert.equal(report(s).independent,0)
  assert.equal(s.growth.purchased.length,8)
  assert.equal(s.growth.clears.length,24)
  assert.deepEqual(Object.keys(s.growth.families).sort(),families.map(k=>k.id))
  assert.equal(Object.values(s.growth.families).reduce((x,y)=>x+y),30)
  s=step(s,'travel',{area:0})
  if(s.growth.squad[0]!=='F02')s=step(step(step(s,'crew'),'lead',{family:'F02'}),'harbor')
  s=hit(go(s,'1-1'))
  assert.equal(s.activity.health,48)
  while(s.activity.phase==='choose')s=hit(s)
  assert.deepEqual([s.activity.phase,s.activity.reward,s.growth.xp],['won',false,280])
  s=beat(s)
  s=beat(go(s,'4-6'))
  assert.equal(s.growth.shells,0)
  assert.equal(s.voyage!.screen,'map')
})
test('家庭范围、空范围、跨科逐战轮换、两科均可恢复',()=>{
  let s=start()
  s=step(s,'settings',{key:'scope',point:'T'})
  refuse(s,'settings',{key:'scope',point:'A'})
  // Load the former empty state without relying on an unsafe command.
  s.selection.points=[];s.selection.learned=[];s.selection.subjects=[];s.selection.units=[]
  refuse(s,'sail',{node:'1-1'})
  for(const p of ['S','Y'])s=step(s,'settings',{key:'scope',point:p})
  for(const subject of ['M','Y','M','M','Y']){
    s=go(s,'1-1');assert.equal(s.activity.subject,subject)
    s=step(s,'charge')
    assert.equal(question(s.activity.issued!.item).point,subject==='M'?'S':'Y')
    refuse(s,'settings',{key:'scope',point:'S'})
    s=step(step(s,'restart'),'charge')
    s=step(s,'pick',{option:question(s.activity.issued!.item).answer})
    s=beat(s)
  }
})
test('A02 摸底不进普通窗口，不改十格',()=>{
  let s=start()
  for(const p of ['T','A'])s=step(s,'settings',{key:'know',point:p})
  s=step(s,'settings',{key:'check'})
  for(let i=0;i<2;i++)s=beat(go(s,'1-1'))
  assert.deepEqual(s.study.history.map(q=>q.id),['M29','M30','M31','M32'])
  assert.equal(report(s).independent,0)
  assert.equal(s.selection.slots.M,1)
  assert.deepEqual(s.study.stars,{})
})
const lesson=(s:Game,key:string,point='A')=>step(s,'lesson',{key,point})
const finishCard=(s:Game)=>{
  const i=s.voyage!.school!.card!
  return step(s,'lessonPick',{option:question(i.item).answer})
}
test('三星必须跨日和换题族，工作章与特效按家族限一次',()=>{
  let s=start()
  for(let i=0;i<4;i++)s=step(finishCard(lesson(s,'practice')),'leaveLesson')
  assert.equal(s.study.stars.A,2)
  s=step(s,'pin',{key:'work',point:'A',family:'F02'})
  refuse(s,'pin',{key:'work',point:'A',family:'F02'})
  refuse(s,'pin',{key:'shine',point:'A',family:'F02'})
  s=step(finishCard(lesson(s,'transfer')),'leaveLesson')
  assert.equal(transferFor(s,'A'),undefined)
  assert.equal(s.study.stars.A,2)
  s=step(s,'lesson',{key:'transfer',point:'A'},after(s.day,1))
  s=step(finishCard(s),'leaveLesson')
  assert.equal(s.study.stars.A,3)
  s=step(s,'pin',{key:'shine',point:'A',family:'F02'})
  refuse(s,'pin',{key:'shine',point:'A',family:'F02'})
})
test('A05 回补后回到原点且短练不改变航行奖励',()=>{
  let s=lesson(start(),'remedy')
  assert.equal(s.voyage!.school!.card!.item,'M04')
  s=finishCard(s)
  s=lesson(s,'retry')
  assert.equal(question(s.voyage!.school!.card!.item).point,'A')
  s=step(finishCard(s),'leaveLesson')
  assert.equal(s.growth.xp,0)
  refuse(s,'lesson',{key:'remedy',point:'A'})
})
const revoke=(id:string):Withdrawal=>({id,revision:question(id).revision,reason:'answer'})
test('E07 失效修订撤回、重算并保留历史工作章，不重领',()=>{
  let s=start()
  for(let i=0;i<4;i++)s=step(finishCard(lesson(s,'practice')),'leaveLesson')
  s=step(s,'pin',{key:'work',point:'A',family:'F02'})
  assert.equal(s.study.stars.A,2)
  const next=reconcile(s,[revoke('M03')])
  assert.equal(next.study.stars.A,1)
  assert.equal(next.study.masteryWindows.A.length,3)
  assert.equal(next.voyage?.school?.pins?.['work-A'],'F02')
  assert.deepEqual(next.growth,s.growth)
  assert.ok(unpack(pack(next),next.mode))
  assert.equal(reconcile(next,[revoke('M03')]),next)
  assert.notEqual(lesson(next,'practice').voyage?.school?.card?.item,'M03')
})
test('B07 题面撤回时保留行动和题位，拒绝旧选项，短练同步撤回',()=>{
  const s=step(go(start(),'1-1'),'charge')
  const old=s.activity.issued!,stale=command(s,'pick',{option:question(old.item).answer})
  const t=reconcile(s,[revoke(old.item)])
  assert.equal(t.activity.issued!.skill,old.skill)
  assert.equal(t.activity.issued!.slot,old.slot)
  assert.notEqual(t.activity.issued!.item,old.item)
  assert.equal(t.activity.roundsDone,0)
  assert.deepEqual(s.selection,t.selection)
  assert.equal(apply(t,stale).ok,false)
  assert.ok(unpack(pack(t),t.mode))
  const a=lesson(start(),'practice'),i=a.voyage!.school!.card!
  const updated=reconcile(a,[revoke(i.item)])
  assert.notEqual(updated.voyage!.school!.card!.item,i.item)
  assert.ok(unpack(pack(updated),updated.mode))
})
test('退出保留首答，损坏与伪造学习卡均不能结算',()=>{
  const s=step(lesson(start(),'practice'),'lessonHint')
  const left=step(s,'leaveLesson')
  assert.equal(left.study.history[0].first,'help')
  assert.equal(go(left,'1-1').voyage?.screen,'fight')
  s.voyage!.school!.card!.item='Y01'
  refuse(s,'lessonPick',{option:'A'})
  assert.throws(()=>pack(s))
})
test('A06 B05 B06 E03 四次基础、跨日迁移、三封来信和求助重新排期',()=>{
  const setup=()=>{
    let s=lesson(start(),'practice')
    const i=s.voyage!.school!.card!
    assert.equal(i.item,'M01')
    const bad=i.optionOrder.find(o=>o!==question(i.item).answer)
    s=step(s,'lessonPick',{option:bad})
    return step(finishCard(s),'leaveLesson')
  }
  const card=(s:Game,key:string,wait:number,id:string,help=false)=>{
    let a=step(s,'lesson',{key,point:'A'},after(s.day,wait))
    assert.equal(a.voyage?.school?.card?.item,id)
    if(help)a=step(a,'lessonHint')
    return step(finishCard(a),'leaveLesson')
  }
  let s=card(setup(),'mail',1,'M02')
  s=card(card(s,'practice',0,'M03'),'practice',0,'M10')
  assert.equal(s.study.stars.A,2)
  assert.deepEqual(s.study.masteryWindows.A,[0,1,1,1])
  s=card(s,'transfer',0,'M13')
  let failed=card(s,'transfer',1,'M14',true)
  assert.equal(failed.study.transfer.A.streak,0)
  assert.equal(failed.study.stars.A,2)
  assert.equal(apply(failed,command(failed,'lesson',{key:'transfer',point:'A'}),after(failed.day,1)).ok,false)
  failed=card(failed,'mail',1,'M11')
  assert.ok(transferFor(failed,'A'))
  s=card(s,'transfer',1,'M14')
  assert.equal(s.study.stars.A,3)
  s=card(s,'mail',2,'M11')
  const late=card(s,'mail',7,'M12',true)
  assert.equal(late.study.mail.A.step,0)
  assert.equal(late.study.mail.A.due,after(late.day,1))
  assert.equal(late.study.stars.A,3)
  assert.equal(card(s,'mail',7,'M12').study.mail.A.step,3)
  const first=card(setup(),'mail',5,'M02')
  assert.equal(first.study.mail.A.due,after(first.day,3))
  refuse(first,'lesson',{key:'mail',point:'A'})
  assert.equal(card(first,'mail',3,'M11').study.mail.A.due,after(first.day,10))
})
test('B01 B02 B03 C04 E01 题量分界、单迁移题、同题异册、旧身份与选择顺序',()=>{
  assert.deepEqual([0,1,5,6,19,20].map(supply),['暂无可用题','重复练习','重复练习','小题包','小题包','常规练习'])
  const old=start()
  old.study.seen.push('E-M16')
  const s=reconcile(old)
  const q=question('M11')
  assert.deepEqual(s.study.seen,['E-M11'])
  assert.equal(allowed(s,{...q,unit:'MA2'}),false)
  assert.equal(allowed(s,q),true)
  issue(s,q,'practice','light')
  assert.equal(s.activity.issued!.wasNew,false)
  s.activity.issued!.optionOrder=['C','A','B']
  assert.equal(q.choices.find(k=>k.id===q.answer)!.label,'15')
  assert.equal(question('M19').choices.find(k=>k.id===question('M19').answer)!.label,'17')
  firstAnswer(s,s.activity.issued!,'right');complete(s,s.activity.issued!)
  assert.equal(s.study.masteryWindows.A,undefined)
  let a=start()
  for(let i=0;i<4;i++)a=step(finishCard(lesson(a,'practice')),'leaveLesson')
  a=reconcile(a,allQuestions.filter(q=>q.point==='A'&&q.kind==='transfer'&&q.id!=='M13').map(q=>revoke(q.id)))
  a=step(finishCard(lesson(a,'transfer')),'leaveLesson')
  assert.equal(a.study.stars.A,2)
  assert.equal(apply(a,command(a,'lesson',{key:'transfer',point:'A'}),after(a.day,1)).ok,false)
})
test('C06 观察、标签和已学标记不发星，撤回某点全部待答候选时安全暂停',()=>{
  let s=step(start(),'settings',{key:'know',point:'A'})
  s=step(s,'tag',{point:'A',key:'漏看条件'})
  assert.deepEqual(s.study.stars,{})
  s=step(go(s,'1-1'),'charge')
  const t=reconcile(s,allQuestions.filter(q=>q.point==='A').map(q=>revoke(q.id)))
  assert.ok(t.waiting)
  assert.equal(t.activity.issued,null)
  assert.ok(unpack(pack(t),t.mode))
  refuse(t,'attack',{skill:'light'})
})
