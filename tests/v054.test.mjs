import test from 'node:test'
import assert from 'node:assert/strict'
import {existsSync} from 'node:fs'
import {play,voyage14} from './seas-fixtures.mjs'
import {valid,apply} from '../src/domain/game.ts'
import {command} from '../src/domain/model.ts'
import {practiced} from '../src/domain/study.ts'
import {effect} from '../src/domain/reef.ts'
import {beast,stance,starOf,encounterEffect,hasTag,pairing,starNames} from '../src/domain/encounter.ts'
import {present} from '../src/ui/model.ts'
import {shoreProof} from '../src/domain/achievements.ts'
import {judge} from '../server/adventure-proof.mjs'

const personal={skip:!existsSync('.local-bank/bank.json')}
const track=new Map()
function board(key){
  if(!track.size)voyage14('F02',true,(key,s)=>track.set(key,s))
  return structuredClone(track.get(key))
}
const touch=(area,action)=>({area,action,key:'touch'})
const follow=(area,action)=>({area,action,key:'follow'})
const wire=x=>JSON.parse(JSON.stringify(x))
const all=Object.fromEntries([...Array.from({length:10},(_,i)=>['P'+i,1]),...Array.from({length:24},(_,i)=>['R'+i,1])])
const crack=(g,area)=>{
  g.act('starPet',touch(area,0));g.reload();g.act('starPet',touch(area,1))
}
test('V0.54 快攻少一题，首塔只能复习练过的一个主题，不能提前记满两主题',personal,()=>{
  let n=0
  voyage14('F02',true,()=>{},true,'biology_bx1_rjb',s=>{
    const i=s.activity.issued
    if(i.item!=='H41_enzyme')return
    n++
    assert.deepEqual([s.activity.node,i.purpose,i.wasNew,!!s.activity.review,practiced(s).length],['1-6','tower',false,false,1])
    assert.ok(s.study.history.some(r=>r.evidenceId===i.evidenceId&&r.done&&r.id!==i.item))
  })
  assert.equal(n,1)
})
test('V0.54 三个初宠都能单宠过四岛，每岛一枚，教学与守塔保留原规则',()=>{
  for(const f of ['F01','F02','F03']){
    const kinds=[],s=voyage14(f,false,(label,s)=>{
      if(!label.startsWith('story-'))return
      const a=s.activity
      if(/-6$|^1-[12]$/.test(a.node))assert.equal(starOf(a),undefined)
      else {assert.equal(starOf(a),0);kinds.push(beast(a))}
    },false)
    assert.deepEqual([kinds.length,new Set(kinds).size],[18,4])
    const nest=s.voyage.pets.nest
    assert.equal(nest.active,0)
    assert.equal(Object.keys(nest.eggs).length,4)
    for(const [id,e] of Object.entries(nest.eggs)){
      assert.match(e.node,new RegExp('^'+id+'-[345]$'))
      assert.equal(e.step,0)
    }
  }
})
test('V0.54 岩盔、冲撞、偷火与镜面改变行动结果，比较同一局面下的反事实',()=>{
  function delta(node,skill,previous,energy=1,hit=8,from='F01',id='F01'){
    const a={node,energy,sea:{sky:0},turns:previous?[{active:from,skill:previous}]:[]}
    const out={damage:7,shield:0,energy:skill==='light'?1:skill==='burst'?-2:0,heal:0}
    const label=encounterEffect(out,a,id,skill,hit)
    return {...out,label,counter:stance(a,hit,id).counter}
  }
  assert.equal(delta('1-3','light').damage,5)
  assert.equal(delta('1-3','light','light').damage,10)
  assert.equal(delta('1-4','guard','light').shield,4)
  assert.equal(delta('1-4','guard','light',1,7).damage,7)
  assert.equal(delta('1-4','guard','light',1,8).damage,11)
  assert.equal(delta('1-5','light','light',2).energy,-1)
  assert.equal(delta('1-5','burst','light',2).damage,11)
  assert.equal(delta('2-2','light','light').damage,3)
  assert.equal(delta('2-2','guard','light').damage,9)
  assert.match(delta('2-2','light','light',1,3,'F02','F01').label,/破镜.*春雨/)
})
test('V0.54 四种双宠效果以第一次实际换手为准，来回换人不能重复触发',()=>{
  const cases=[['F01','F04',0,0,5,0,0],['F02','F04',1,0,2,4,0],['F01','F03',2,4,0,0,0],['F03','F02',3,0,2,0,1]]
  for(const [from,to,index,damage,shield,heal,energy] of cases){
    const a={node:'2-1',sea:{sky:0},turns:[{active:from,skill:'guard'}]}
    const run=(id)=>{const v={damage:0,shield:0,heal:0,energy:0};encounterEffect(v,a,id,'light',2);return v}
    assert.equal(pairing(from,to),index)
    assert.equal(pairing(to,from),index)
    assert.deepEqual(run(to),{damage,shield,heal,energy})
    a.turns.push({active:to,skill:'light'})
    assert.deepEqual(run(from),{damage:0,shield:0,heal:0,energy:0})
  }
})
test('V0.54 首次破壳接力的预览、实际行动、重读和服务器重放一致，旧局延续旧规则',()=>{
  const old=board('1-3-0')
  delete old.activity.reef.sync
  delete old.activity.reef.sky
  const legacy=play(old);legacy.reload()
  assert.equal(present(legacy.state).pose,undefined)
  assert.equal(effect(old.activity,'light').damage,effect(board('1-3-0').activity,'light').damage+2)
  const done=legacy.fight()
  assert.equal(done.voyage.pets.nest,undefined)
  assert.ok(judge(wire(shoreProof(done)),false,all))
  const g=play(board('1-3-1'))
  g.act('switch',{family:'F04'})
  assert.equal(hasTag(g.state.activity.turns),false)
  const a=g.state.activity,m=present(g.state)
  assert.equal(m.pairReady,1)
  assert.match(m.reef.moves.light.tech,/春雨/)
  g.act('attack',{skill:'light'});g.reload()
  const s=g.state
  assert.equal(s.activity.fog,a.fog-m.reef.moves.light.damage)
  assert.equal(present(s).pairWon,1)
  const victory=g.fight(),proof=wire(shoreProof(victory))
  assert.ok(judge(proof,false,all))
  proof[6].sky=9
  assert.equal(judge(proof,false,all),false)
})
test('V0.54 星蛋与胜利一起入档，孵化、破壳后刷新、迟到回调和重复领取',()=>{
  const g=play(board('1-3-0'))
  g.no('starPet',touch(1,0))
  const won=g.fight(),study=won.study,growth=won.growth
  assert.equal(present(won).surprise,1)
  g.reload();g.no('starPet',touch(1,1));g.no('starPet',{...touch(1,0),option:'extra'})
  const stale=command(g.state,'starPet',touch(1,0))
  g.act('starPet',touch(1,0));g.no('starPet',touch(1,0));g.reload()
  assert.equal(apply(g.state,stale).ok,false)
  g.act('claim');g.no('starPet',touch(1,1))
  g.act('crew');g.act('starPet',touch(1,1));g.reload()
  g.no('starPet',touch(1,1));g.no('starPet',touch(1,2));g.no('starPet',follow(1,1))
  assert.equal(g.state.voyage.pets.nest.active,1)
  assert.deepEqual(g.state.study,study);assert.deepEqual(g.state.growth,growth)
  const first=g.state.voyage.pets.nest
  g.act('harbor');g.act('sail',{node:'1-3'});g.act('land')
  g.fight();g.reload()
  assert.deepEqual(g.state.voyage.pets.nest,first)
  assert.equal(present(g.state).surprise,0)
})
test('V0.54 跟随只能在队伍页切换，锁定第二招，错误岛号、篡改与重放无效',()=>{
  const g=play(board('album'))
  g.act('crew')
  for(const i of [0,1.5,5,'1',-1])g.no('starPet',touch(i,0))
  g.no('starPet',follow(1,0))
  for(let k=1;k<=4;k++)crack(g,k)
  assert.equal(g.state.voyage.pets.nest.active,1)
  g.no('starPet',follow(3,2));g.act('starPet',follow(3,1));g.no('starPet',follow(3,1));g.reload()
  const s=g.state
  for(const change of [v=>v.active=7,v=>v.eggs[3].step=0,v=>v.eggs[2].run+='a',v=>v.eggs[2].node='1-1',v=>v.eggs[3].step=5]){
    const copy=structuredClone(s);change(copy.voyage.pets.nest);assert.equal(valid(copy),false)
  }
  g.act('harbor');g.act('sail',{node:'4-1'});g.act('land')
  g.no('starPet',follow(1,3))
  const copy=structuredClone(g.state)
  copy.activity.sea.sky=2;assert.equal(valid(copy),false)
  const rows=[]
  const end=g.fight((s,m)=>{if(!m.task&&m.phase==='choose')rows.push([s.activity.roundsDone,m.light.tech])})
  assert.ok(rows.some(([n,label])=>n===1&&label.includes(starNames[3])))
  assert.ok(rows.every(([n,label])=>n===1||!label.includes(starNames[3])))
  g.reload()
  const proof=wire(shoreProof(end))
  assert.equal(proof[7].sky,3);assert.ok(judge(proof,false,all))
  const noIsland={...all};for(const k of [14,15,16])delete noIsland['R'+k]
  assert.equal(judge(proof,false,noIsland),null)
})

import {pilot} from '../src/domain/pilot.ts'
import {passage} from '../src/domain/seas.ts'
import {stage,rules} from '../src/domain/content.ts'
import {playTurn} from '../src/domain/rescue.ts'
import {values} from '../src/domain/battle.ts'

test('V0.54 伙伴助战提前蓄满，3-2 第二把火不被偷，按要求开大可救船，非引导仍会偷火',()=>{
  const a=board('3-2-0').activity
  delete a.sea.signal
  const move=skill=>{
    const d=stage(a.node),n=a.turns.length
    const {state,forecast}=playTurn(a,a,skill,d.intent[n%d.intent.length],a.turns)
    a.turns.push({active:a.active,skill,health:state.health,incoming:forecast,fog:state.fog})
    Object.assign(a,state)
  }
  move('light');a.energy=2
  assert.equal(pilot(a).skill,'light')
  assert.doesNotMatch(values('light',a.active,a.rank,stage(a.node).element,a).tech,/偷火/)
  move('light')
  assert.equal(a.energy,2)
  assert.equal(pilot(a).skill,'burst')
  assert.match(values('light',a.active,a.rank,stage(a.node).element,a).tech,/偷火/)
  move('burst');assert.equal(passage(a).boats,2)
})
test('V0.54 同一初宠同一关，真实换手能比单打更早遇见稀有星蛋，抢点预览无效',()=>{
  let start
  voyage14('F01',true,(label,s)=>{if(label==='1-3-1'&&!start)start=s})
  const solo=play(start),relay=play(start)
  assert.equal(solo.fight().voyage.pets.nest,undefined)
  relay.act('switch',{family:'F04'})
  assert.equal(relay.state.voyage.pets.nest,undefined)
  assert.equal(relay.fight().voyage.pets.nest.eggs[1].node,'1-3')
})
test('V0.54 星伴分别支援一次，蓄满改追击，连续举盾不能借接力恢复基础盾',()=>{
  const a=board('2-1-0').activity
  const one={...a,active:'F02',turns:[{active:'F02',skill:'guard'}]}
  const calc=(sky,n=0,skill='light',who='F02',ctx=one)=>values(skill,who,a.rank,stage(a.node).element,{...ctx,energy:n,sea:{...a.sea,sky}})
  const base=calc(0)
  assert.equal(calc(1).shield-base.shield,5)
  assert.equal(calc(2).heal-base.heal,4)
  assert.equal(calc(3).damage-base.damage,3)
  assert.equal(calc(4).energy-base.energy,1)
  assert.equal(calc(4,2).damage-calc(0,2).damage,3)
  assert.equal(calc(1,0,'guard','F04').shield,7)
  for(let sky=1;sky<=4;sky++){
    const two={...one,turns:[...one.turns,{active:'F04',skill:'guard'}]}
    assert.deepEqual(calc(sky,1,'light','F04',two),calc(0,1,'light','F04',two))
  }
})
test('V0.54 三初宠、五随行状态、三种换人、十五条航线，首轮与满级回访都能救两船',()=>{
  let total=0
  const record=[]
  for(const starter of ['F01','F02','F03']){
    const map=new Map()
    voyage14(starter,true,(name,s)=>map.set(name,s))
    for(const [name,s] of map){
      if(!/^[2-4]-[1-5]-0$/.test(name))continue
      for(const max of [false,true])for(const sky of [0,1,2,3,4])for(const swap of ['',...s.activity.party.slice(1)]){
        const a=structuredClone(s.activity),d=stage(a.node)
        a.sea.sky=sky;delete a.sea.signal
        if(max){
          a.rank=rules.rankCap
          a.sea.forms=Object.fromEntries(a.party.map(f=>[f,3]))
          a.sea.power=Object.fromEntries(a.party.map(f=>[f,4]))
        }
        for(let n=0;a.fog&&n<15;n++){
          if(swap&&n===1){a.active=swap;a.swapped=true}
          const skill=pilot(a).skill
          const {state,forecast}=playTurn(a,a,skill,d.intent[n%d.intent.length],a.turns)
          Object.assign(a,state,{swapped:false})
          a.turns.push({active:a.active,skill,health:a.health,incoming:forecast,fog:a.fog})
        }
        assert.ok(passage(a).boats===2&&a.health>0&&a.fog===0,[name,max,starter,swap,sky].join('/'))
        total++
        if(!max&&!sky)record.push({starter,node:a.node,swap,turns:a.turns.length,hp:a.health})
      }
    }
  }
  assert.equal(total,1350)
  const pairs=record.filter(b=>b.swap).map(b=>[record.find(a=>!a.swap&&b.starter===a.starter&&a.node===b.node),b])
  const faster=pairs.filter(([a,b])=>b.turns<a.turns).length,safer=pairs.filter(([a,b])=>b.hp>a.hp).length
  console.log('V0.54 matched pairs',pairs.length,'faster',faster,'higher hp',safer)
  assert.ok(faster>0&&safer>0&&faster<pairs.length&&safer<pairs.length)
})
