import {hello,train} from './hello.ts'
import assert from 'node:assert/strict'
import test from 'node:test'
import {initial,command,type Game,type Args,type Operation} from '../src/domain/model.ts'
import {apply,valid,canInvite} from '../src/domain/game.ts'
import {clone,island,question,rules,type Skill} from '../src/domain/content.ts'
import {effect,exposed,inspect,lamp,pathHint,secured} from '../src/domain/reef.ts'
import {pack,unpack} from '../src/platform/save.ts'

function step(s:Game,type:Operation,args:Args={}){
  const c=command(s,type,args),r=apply(s,c)
  assert.ok(r.ok,type+' '+s.activity.node+' '+JSON.stringify(args))
  assert.equal(apply(r.state,c).ok,false)
  return r.state
}
function reload(s:Game){
  const restored=unpack(pack(s),s.mode)!
  assert.deepEqual(restored,s)
  return restored
}
function no(s:Game,type:Operation,args:Args={}){
  const old=clone(s),r=apply(s,command(s,type,args))
  assert.equal(r.ok,false,type)
  assert.deepEqual(s,old)
}
const start=(id='F02')=>step(step(initial('island'),'start'),'adopt',{family:id})
const enter=(s:Game,node:string)=>step(step(s,'sail',{node}),'land')
const correct=(s:Game)=>step(s,'pick',{option:question(s.activity.issued!.item).answer})
const play=(s:Game,skill:Skill)=>step(s,'attack',{skill})
function fight(s:Game,style='pull',recruit=false){
  for(let n=0;n<60;n++){
    const a=s.activity
    if(a.phase==='lost'||a.phase==='won')break
    const key=exposed(a)
    if(key){
      no(s,'attack',{skill:'light'})
      no(s,'secure',{key:'bad'})
      no(s,'secure',{key,option:'faster'})
      if(!a.fog){
        no(s,'charge');no(s,'claim');no(s,'invite')
        assert.equal(a.phase,'choose')
        assert.equal(a.turns!.at(-1)!.incoming,0)
      }
      if(key==='bridge'||!a.fog)no(s,'secure',{key,option:'steady'})
      s=step(reload(s),'secure',{key,option:a.fog&&key!=='bridge'&&style==='steady'?'steady':'pull'})
      no(s,'secure',{key});continue
    }
    if(!lamp(a)){
      no(s,'attack',{skill:'light'})
      s=correct(step(s,'charge'));assert.equal(lamp(s.activity),2)
      assert.equal(s.activity.roundsDone,a.roundsDone)
      assert.equal(s.activity.fog,a.fog)
      continue
    }
    no(s,'charge')
    const fixed:Skill[]=['light','guard','light','burst','guard','light','light']
    const skill=style==='fixed'?fixed[a.roundsDone%7]:style==='spam'?'light':pathHint(a)
    const expected=effect(a,skill)
    s=play(s,skill)
    assert.equal(s.activity.health,expected.health)
    assert.equal(s.activity.fog,expected.fog)
    assert.equal(lamp(s.activity),lamp(a)-1)
  }
  if(recruit&&canInvite(s))s=correct(hello(s,step))
  return s
}
for(const family of rules.starters)for(const style of ['pull','steady']){
 test('V0.11 六站 · '+family+' · '+style,()=>{
  let s=start(family),n=0
  for(const d of island){
    const first=enter(s,d.node)
    const bad=fight(first,'spam')
    // Ordinary stations allow raw damage followed by the actual rescue.
    // The bridge still tests steering, wave timing and a controlled landing.
    assert.equal(bad.activity.phase,d.node==='1-6'?'lost':'won',d.node+' · '+family)
    if(['1-2','1-4','1-5'].includes(d.node)){
      assert.equal(bad.activity.turns!.at(-1)?.secured,'pull')
      assert.equal(bad.activity.turns!.at(-1)?.incoming,0)
    }
    if(d.node==='1-6'){
      const fixed=fight(first,'fixed')
      if(fixed.activity.phase==='won'){
        assert.ok(fixed.activity.roundsDone>7)
        assert.equal(fixed.voyage!.docking!.stable,false)
      }else assert.equal(fixed.activity.phase,'lost')
      assert.equal(bad.growth.shells,30)
      assert.equal(step(bad,'begin',{node:d.node}).activity.limit,first.activity.limit+8)
    }
    s=fight(first,style,style==='steady')
    assert.equal(s.activity.phase,'won');n+=secured(s.activity)
    if(d.node==='1-6'){
      assert.ok(s.activity.reef!.bulbs.length>=4)
      assert.deepEqual(s.activity.turns!.filter(t=>t.secured).map(t=>t.exposed),['anchor','ferry','bridge'])
    }
    s=step(reload(s),'claim');no(s,'claim')
    if(d.node==='1-3'&&style==='steady'){
      s=step(s,'crew');s=step(s,'evolve',{family})
      assert.equal(s.growth.families[family],2)
      s=step(s,'crew');no(s,'evolve',{family});s=step(s,'harbor')
      no(s,'shop')
    }
  }
  assert.deepEqual([n,s.growth.clears.length,s.growth.xp,s.growth.shells,s.voyage!.screen],[7,6,70,45,'finish'])
  assert.equal(s.growth.squad.length,style==='steady'?3:1)
  const again=fight(enter(step(s,'harbor'),'1-6'))
  assert.equal(again.activity.reward,false);assert.equal(again.growth.shells,45)
  const second=enter(step(step(again,'claim'),'travel',{area:1}),'2-1')
  assert.equal(second.activity.reef,undefined)
  assert.ok(play(second,'light').activity.issued)
 })
}
test('V0.10 订正、重开、不换题、剩一格退港、旧回调和跨场伪造',()=>{
  let s=step(enter(start(),'1-1'),'charge')
  const i=s.activity.issued!,q=question(i.item),stale=command(s,'pick',{option:q.answer})
  s=step(s,'pick',{option:q.choices.find(c=>c.id!==q.answer)!.id})
  assert.equal(lamp(s.activity),0)
  no(s,'charge');no(s,'attack',{skill:'light'})
  s=step(reload(step(s,'restart')),'charge')
  assert.equal(s.activity.issued!.issue,i.issue)
  assert.equal(s.activity.issued!.first,'wrong')
  assert.equal(apply(s,stale).ok,false)
  s=correct(s)
  assert.equal(s.study.history.filter(r=>r.issue===i.issue).length,1)
  no(s,'attack',{skill:'burst'})
  s=play(s,'light')
  s=step(reload(step(s,'harbor')),'resume')
  assert.equal(lamp(s.activity),1)
  for(const edit of [
    (x:Game)=>x.activity.reef!.bulbs.push({item:i.item,issue:i.issue}),
    (x:Game)=>x.activity.reef!.forms.F02=2,
    (x:Game)=>x.activity.turns![0].exposed='ferry',
    (x:Game)=>x.activity.turns![0].secured='steady',
    (x:Game)=>x.activity.energy++,
    (x:Game)=>x.study.history.find(h=>h.issue===i.issue)!.lampRun='older',
    (x:Game)=>x.activity.fog--
  ]){
    const bad=clone(s);edit(bad);assert.equal(valid(bad),false)
    assert.throws(()=>pack(bad),/BAD_SAVE/)
  }
  s=step(s,'restart');assert.equal(lamp(s.activity),0)
  no(s,'attack',{skill:'light'});no(s,'secure',{key:'bridge'})
})
test('V0.10 接力只换一次，桥板二选一，旧机关与跳步均拒绝',()=>{
  let s=start()
  for(const node of ['1-1','1-2']){
    s=step(fight(enter(s,node),'pull',true),'claim')
  }
  s=correct(step(enter(s,'1-3'),'charge'))
  no(s,'knot',{key:'星'});no(s,'secure',{key:'leaf'})
  s=play(s,'guard');s=step(s,'switch',{family:'F04'})
  no(s,'switch',{family:'F02'})
  s=play(s,'light')
  assert.equal(exposed(s.activity),'leaf')
  const fast=step(s,'secure',{key:'leaf'}),safe=step(s,'secure',{key:'leaf',option:'steady'})
  assert.ok(fast.activity.fog<safe.activity.fog&&safe.activity.health>fast.activity.health)
  assert.equal(valid(reload(safe)),true)
  const fake=clone(fast);fake.activity.turns!.at(-1)!.secured='steady';assert.ok(!valid(fake))
})
test('V0.10 进化对实战预览生效，委托前就能用四种本领',()=>{
  for(const starter of rules.starters){
    let s=start(starter)
    for(const d of island.slice(0,3)){
      // Let the crab earn its own stamp so the joint test can still
      // measure afterburn before the last few points of fog run out.
      if(starter==='F03'&&d.node==='1-3')
        s=step(step(step(s,'crew'),'lead',{family:'F04'}),'harbor')
      s=step(fight(enter(s,d.node),'pull',true),'claim')
    }
    for(const family of [starter,'F04']){
      let prep=step(s,'crew')
      if(prep.growth.squad[0]!==family)prep=step(prep,'lead',{family})
      prep=train(prep,step,family)
      const sample=(grow:boolean)=>{
        const a=enter(step(grow?step(step(prep,'evolve',{family}),'crew'):prep,'harbor'),'1-4')
        let x=correct(step(a,'charge'))
        if(family==='F01')x=play(x,'light')
        if(family==='F02'||family==='F03'){
          x=correct(step(play(play(x,'light'),'light'),'charge'))
          if(family==='F03')x=play(x,'burst')
        }
        return inspect(x.activity).moves
      }
      const a=sample(false),b=sample(true)
      if(family==='F01')assert.ok(b.light.shield>a.light.shield)
      if(family==='F02')assert.ok(b.burst.heal>a.burst.heal&&b.burst.shield>a.burst.shield)
      if(family==='F03')assert.ok(b.guard.damage>a.guard.damage)
      if(family==='F04')assert.ok(b.guard.energy>a.guard.energy)
    }
  }
})
