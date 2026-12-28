import test from 'node:test'
import assert from 'node:assert/strict'
import {play,voyage14} from './seas-fixtures.mjs'
import {question} from '../src/domain/content.ts'
import {sighting} from '../src/domain/footprints.ts'
import {initial,command} from '../src/domain/model.ts'
import {valid,apply,canInvite} from '../src/domain/game.ts'
import {progress,powerAt} from '../src/domain/partnerLevel.ts'
import {finisher,finishingPartner,lamp,effect} from '../src/domain/reef.ts'
import {present} from '../src/ui/model.ts'
import {shoreProof,milestones} from '../src/domain/achievements.ts'
import {judge} from '../server/adventure-proof.mjs'

function enter(family='F02') {
  const g=play(initial('island'))
  g.act('start');g.act('adopt',{family})
  g.act('sail',{node:'1-1'});g.act('land')
  return g
}
const attack=(g,skill)=>g.act('attack',{skill})
function burst(g) {
  g.act('charge');g.pick()
  attack(g,'light');attack(g,'guard')
  return attack(g,'burst')
}
const ring={family:'F04',key:'ring'},cast={family:'F04',key:'cast'}
function catchCrab(g) {
  g.act('invite');g.act('befriend',ring)
  return g.act('befriend',cast)
}

for(const id of ['F01','F02','F03'])test('1-1 / '+id+' 救援前先打雾怪，反击后同一题直接收尾',()=>{
  const g=enter(id)
  g.no('attack',{skill:'light'});g.no('invite')
  g.act('charge');g.no('attack',{skill:'burst'});g.pick()
  g.no('attack',{skill:'burst'})
  attack(g,'light')
  const a=g.state.activity
  const guard=effect(a,'guard'),hit=effect(a,'light')
  assert.ok(hit.damage>guard.damage)
  assert.ok(guard.health>hit.health)
  assert.equal(guard.power,2)
  attack(g,'guard');g.reload()
  assert.equal(lamp(g.state.activity),0)
  assert.ok(finisher(g.state.activity))
  for(const skill of ['light','guard'])g.no('attack',{skill})
  g.no('invite')
  const fin=attack(g,'burst')
  assert.deepEqual([fin.activity.fog,fin.activity.roundsDone,fin.activity.reef.bulbs.length,lamp(fin.activity)],[0,3,1,0])
  assert.deepEqual([fin.growth.xp,fin.growth.shells,fin.study.history.length],[10,6,1])
  assert.equal(progress(fin,id).level,2)
  assert.equal(canInvite(fin),true)
  g.reload()
  const end=catchCrab(g)
  assert.deepEqual(end.growth.squad,[id,'F04'])
  assert.equal(progress(end,'F04').wins,0)
  assert.deepEqual([end.growth.xp,end.growth.shells,end.study.history.length],[10,6,1])
  g.no('invite');g.no('befriend',cast)
  g.reload()
})

test('没有满能时不能抢招，玩家也能放弃终结、再做一题',()=>{
  const g=enter()
  g.act('charge');g.pick();attack(g,'guard');attack(g,'guard')
  assert.equal(finisher(g.state.activity),false)
  for(const skill of ['light','burst','guard'])g.no('attack',{skill})
  const q=enter()
  q.act('charge');q.act('hint');q.pick();attack(q,'light');attack(q,'light')
  assert.ok(finisher(q.state.activity))
  q.act('charge');q.no('attack',{skill:'burst'});q.pick()
  assert.equal(attack(q,'burst').activity.reef.bulbs.length,2)
  assert.ok(canInvite(q.state));q.reload()
})

test('不耗灯贝，选错、撤回、读档、旧操作和重复收网不会改变奖励',()=>{
  const g=enter()
  burst(g);g.act('invite')
  const old=command(g.state,'befriend',ring)
  g.no('befriend',cast);g.no('befriend',{family:'F04',key:'rock'})
  g.no('befriend',{family:'F01',key:'ring'})
  g.act('befriend',ring);g.reload()
  assert.deepEqual(g.state.activity.contact,['ring'])
  g.act('cancelInvite');g.no('befriend',cast)
  g.act('invite')
  assert.equal(apply(g.state,old).ok,false)
  g.act('befriend',ring);g.no('befriend',ring)
  g.act('befriend',cast);g.reload()
  assert.equal(g.state.study.bonds.length,1)
  assert.equal(g.state.growth.shells,6)
  g.act('claim',{family:'F04',node:'1-1'});g.no('claim')
  assert.equal(g.state.growth.squad[0],'F04')
})

test('首站放走后第二站仍能交朋友，掉头回去也不会再捉一次',()=>{
  const g=enter()
  burst(g);g.act('claim')
  g.act('sail',{node:'1-2'});g.act('land')
  assert.equal(g.fight(()=>{},true).activity.joined,true)
  g.act('claim');g.act('sail',{node:'1-1'});g.act('land')
  const end=g.fight()
  assert.ok(!canInvite(end));g.no('invite')
  assert.equal(progress(end,'F02').wins,2)
  assert.equal(progress(end,'F02').earned,false)
  assert.equal(end.growth.xp,20)
  g.reload()
})

test('抓到不等于参战，小蟹首次护绳立功，新队长重访也能升级而不刷首奖',()=>{
  const g=enter()
  burst(g);catchCrab(g);g.act('claim')
  g.act('sail',{node:'1-2'});g.act('land',{family:'F04'})
  const win=g.fight()
  assert.equal(progress(win,'F02').wins,2)
  assert.equal(progress(win,'F04').wins,1)
  g.act('claim');g.act('sail',{node:'1-1'});g.act('land')
  g.act('charge');g.pick();g.act('switch',{family:'F04'})
  const replay=g.fight()
  assert.equal(progress(replay,'F04').wins,2)
  assert.equal(progress(replay,'F02').earned,false)
  assert.equal(replay.growth.xp,20)
  assert.equal(replay.growth.shells,12)
  assert.equal(replay.activity.reward,false)
  g.no('invite');g.reload()
})

const wire=x=>JSON.parse(JSON.stringify(x))
test('个人成长有实战效果，云端成绩可复算，旧档保留通关记录且不凭空获得参与记录',()=>{
  const g=enter()
  const won=burst(g),joined=catchCrab(g)
  assert.ok(judge(wire(shoreProof(won)),false,{P1:1}))
  const proof=milestones(won,joined).find(x=>x.proof[0]==='pet').proof
  assert.deepEqual(proof,['pet',3,1,0])
  assert.equal(judge(proof,false,{P1:1}),null)
  assert.ok(judge(proof,false,{P1:1,R0:1}))
  assert.equal(judge(['pet',4,1,0],false,{R0:1}),false)
  g.act('claim')
  const older=structuredClone(g.state)
  delete older.voyage.pets.wins
  assert.ok(valid(older))
  assert.equal(progress(older,'F02').level,1)
  g.act('sail',{node:'1-2'});g.act('land')
  g.act('charge');g.pick();attack(g,'light');attack(g,'light')
  const a=g.state.activity,plain=structuredClone(a)
  delete plain.reef.power
  assert.equal(effect(a,'burst').damage,effect(plain,'burst').damage+1)
  const copy=structuredClone(g.state)
  copy.activity.reef.power.F02=2
  assert.equal(valid(copy),false)
  const win=g.fight()
  const p=wire(shoreProof(win)),known={P1:1,R0:1,P3:1}
  assert.ok(judge(p,false,known))
  p[6].power.F02=5
  assert.equal(judge(p,false,known),false)
  g.reload()
})

test('四岛换手、成长阈值、守塔隔离和读档',()=>{
  assert.deepEqual([0,1,2,3,5,6,9,10,24].map(powerAt),[0,1,1,2,2,3,3,4,4])
  const checkpoints=new Map()
  const album=voyage14('F02',true,(id,s)=>{if(id.startsWith('story-'))checkpoints.set(id,s)})
  for(const s of checkpoints.values()){
    const a=s.activity,field=a.reef??a.sea
    if(a.node.endsWith('-6'))assert.equal(field?.power,undefined)
    if(a.node==='2-1')assert.equal(field.power.F02,3)
    assert.ok(valid(s))
  }
  assert.equal(progress(album,'F02').level,5)
  const forged=structuredClone(album)
  forged.voyage.pets.wins.F02['4-7']='extra'
  assert.equal(valid(forged),false)
  assert.equal(present(album).roster.find(p=>p.id==='F02').growth.level,5)
})

test('拒绝提前接触、移走原题起点、入队前的功劳和伪造出航序号',()=>{
  const g=enter()
  g.act('charge');g.pick();attack(g,'light');attack(g,'light')
  const tooSoon=structuredClone(g.state)
  tooSoon.activity.contact=['ring']
  assert.equal(valid(tooSoon),false)
  const moved=structuredClone(g.state)
  moved.activity.friendStart++
  assert.equal(valid(moved),false)
  attack(g,'burst');catchCrab(g);g.act('claim')
  const s=g.state
  for(const serial of [1,2,3,Number(s.study.bonds[0].run.split('/')[2]),s.rev+5,'NaN']){
    const v=structuredClone(s)
    v.voyage.pets.wins.F04={'1-1':v.profile+'/1-1/'+serial+'/pets12/dawn15/r11-shore'}
    assert.equal(valid(v),false,'serial '+serial)
  }
})

test('首题错了可以订正再捕捉，记录仍然是首次答错，图鉴记住真正的相遇地',()=>{
  const g=enter()
  const q=question(g.act('charge').activity.issued.item)
  g.act('pick',{option:q.choices.find(opt=>opt.id!==q.answer).id})
  g.no('attack',{skill:'light'});g.no('invite')
  g.reload();g.pick()
  attack(g,'light');attack(g,'guard');attack(g,'burst')
  const end=catchCrab(g)
  assert.equal(end.study.history[0].first,'wrong')
  assert.equal(end.study.history.length,1)
  assert.equal(end.study.bonds[0].issue,end.activity.reef.bulbs[0].issue)
  assert.equal(sighting(end,'F04').first,'1-1')
  assert.equal(sighting(end,'F04').found,'')
  g.reload()
})

test('猎场首胜、护绳支援、旧关重打三份记录交给本地裁判，只有新里程碑加分',()=>{
  const g=enter()
  const cleared=burst(g),joined=catchCrab(g),known={P1:1}
  const merge=proof=>{
    const result=judge(wire(proof),false,known)
    assert.ok(result)
    Object.assign(known,result)
  }
  merge(shoreProof(cleared))
  merge(milestones(cleared,joined).find(e=>e.proof[0]==='pet').proof)
  assert.ok(known.P3&&known.R0)
  g.act('claim')
  g.act('sail',{node:'1-2'});g.act('land',{family:'F04'})
  const bridge=g.fight()
  assert.equal(bridge.activity.id.includes('/pal52-F04/'),true)
  merge(shoreProof(bridge))
  assert.ok(known.R1)
  g.act('claim');g.act('sail',{node:'1-1'});g.act('land')
  const snapshot={...known},again=g.fight()
  merge(shoreProof(again))
  assert.deepEqual(known,snapshot)
  assert.equal(progress(again,'F02').wins,2)
})

function shortBridge(starter='F02',choice='pull'){
  const g=enter(starter)
  burst(g);catchCrab(g);g.act('claim')
  g.act('sail',{node:'1-2'});g.act('land')
  g.no('switch',{family:'F04'})
  g.act('charge');g.pick()
  attack(g,'guard');g.no('switch',{family:'F04'})
  g.act('secure',{key:'rope',option:choice});attack(g,'light')
  return g
}

test('差一点时新伙伴接力破雾，试招和换人不会提前结算，读档可直接用大招',()=>{
  for(const starter of ['F01','F02']){
    const g=shortBridge(starter)
    const before=g.state,a=before.activity
    assert.equal(a.fog,12)
    assert.equal(effect(a,'burst').fog,1)
    assert.equal(finishingPartner(a),'F04')
    g.no('attack',{skill:'burst'});g.no('switch',{family:'F05'})
    const old=command(before,'switch',{family:'F04'})
    g.act('switch',{family:'F04'});g.reload()
    assert.equal(apply(g.state,old).ok,false)
    g.no('switch',{family:starter});g.no('attack',{skill:'light'})
    assert.deepEqual(before.study,g.state.study)
    assert.equal(progress(g.state,'F04').wins,0)
    assert.equal(finisher(g.state.activity),true)
    const opts=present(g.state).options
    assert.deepEqual(opts.map(q=>[q.skill,q.fog,q.health]),[['burst',0,28]])
    const win=attack(g,'burst')
    assert.equal(win.activity.health,opts[0].health)
    assert.equal(win.activity.roundsDone,3)
    assert.equal(win.activity.reef.bulbs.length,1)
    assert.equal(progress(win,'F04').level,2)
    assert.equal(progress(win,starter).wins,2)
    assert.ok(judge(wire(shoreProof(win)),false,{R0:1,P0:1,P1:1,P3:1}))
    g.reload()
  }
})

test('接力只补本人打不完的最后一击，不能无限换人或跳过第二题',()=>{
  for(const g of [shortBridge('F03'),shortBridge('F02','steady')]){
    assert.equal(finishingPartner(g.state.activity),undefined)
    g.no('switch',{family:'F04'})
  }
  const g=shortBridge()
  g.act('charge');g.no('switch',{family:'F04'})
  g.pick();g.act('switch',{family:'F04'})
  const end=attack(g,'burst')
  assert.equal(end.activity.reef.bulbs.length,2)
  assert.equal(end.activity.phase,'won')
})
