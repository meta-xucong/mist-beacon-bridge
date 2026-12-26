import {headings,routeOf} from './nets.mjs'
import assert from 'node:assert/strict'
import test from 'node:test'
import {album,champ,marks,official,challenge} from './v025-fixtures.mjs'
import {play} from './seas-fixtures.mjs'
import {archive,inspectArchive} from '../src/platform/archive.ts'
import {valid} from '../src/domain/game.ts'
import {board,trialBest,qualifies,stars,pennants,pennantCount,crowned,gearFor,fire} from '../src/domain/homeward.ts'
import {talentAtSea} from '../src/domain/tactics.ts'
import {values} from '../src/domain/battle.ts'
import {stage} from '../src/domain/content.ts'
import {person} from '../src/ui/model.ts'
import {rehearsal,labView} from '../src/ui/challenge.ts'
import {stagePlan} from '../src/ui/oceanStage.ts'

test('满队结伴只可让本关新伙伴带队，领奖幂等，原队入口保留',()=>{
  const seed=marks.get('friend'),node=seed.activity.node,family=stage(node).family
  const g=play(seed),old=play(seed)
  for(const wrong of [{family:'F02',node},{family,node:'1-3'},{family:'__proto__',node}])g.no('claim',wrong)
  old.act('claim')
  g.act('claim',{family,node});g.no('claim',{family,node});g.reload()
  assert.deepEqual(g.state.growth.squad,[family,...seed.growth.squad.slice(0,2)])
  assert.deepEqual(old.state.growth.squad,seed.growth.squad)
  assert.deepEqual({...g.state.growth,squad:[]},{...old.state.growth,squad:[]})
  assert.deepEqual(g.state.study,seed.study)
  g.act('sail',{node:'2-4'})
  assert.equal(g.state.activity.active,family)
})
test('十家族三阶试用对照真实出招，留在培养页，过期和越阶无效',()=>{
  const g=play(album)
  const forms=new Set()
  g.act('crew')
  for(const id of Object.keys(g.state.growth.families)){
    const cast=form=>values(talentAtSea(id,form).skill,id,1,stage('2-1').element,{node:'2-1',balance:5,sea:{forms:{[id]:form}}})
    for(let n=1;n<=3;n++){
      const a=person(id,n),t=talentAtSea(id,n)
      forms.add(a.index)
      assert.equal(cast(n)[t.key]-cast(1)[t.key],t.value)
    }
  }
  assert.equal(forms.size,30)
  const order={key:'aboard',family:'F09',action:1}
  g.no('evolve',{...order,action:2});g.act('evolve',order);g.reload()
  assert.equal(g.state.voyage.screen,'crew')
  g.no('evolve',order);g.act('evolve',{...order,action:2});g.no('evolve',{...order,action:3})
  const early=play(marks.get('map-1-1'));early.act('crew');early.no('evolve',{...order,family:'F02'})
  assert.deepEqual(album.study,g.state.study)
})
test('两张网分段可续，错路、跨场、重复领取、跳段皆无效',()=>{
  for(const [k,i] of [1,3].entries()){
    const g=play(marks.get('net-'+i))
    const before=g.state
    for(const [action,option] of headings(g,k).entries()){
      const a={area:i,key:'haul',action,option}
      for(const wrong of [{option:headings(g,1-k)[action]},{option:routeOf(g.state.voyage.homeward,k)[action].wrong},{option:'fold'},{action:action+1},{area:2}])g.no('expedition',{...a,...wrong})
      g.act('expedition',a);g.no('expedition',a);g.reload()
      assert.equal(g.state.voyage.homeward.nets[k],'123'.slice(0,action+1))
    }
    g.no('expedition',{key:'haul',area:i,action:3})
    assert.deepEqual(g.state.study,before.study);assert.deepEqual(g.state.growth,before.growth)
  }
})
test('从头完成十二面旗，未进化也能夺冠，最佳、王冠、学习记录独立保留',()=>{
  const g=play(champ),v=()=>g.state.voyage.homeward
  assert.equal(pennantCount(v()),0)
  assert.ok(Object.values(champ.growth.families).every(n=>n===1))
  for(let i=5;i<11;i++)for(const kind of pennants){
    const path=challenge(i,kind)
    official(g,i,path);g.reload()
    const rec=v().ports[i][kind]
    assert.ok(rec&&qualifies(kind,rec,board(i,rec)))
    const after=structuredClone(v().ports[i])
    g.no('expedition',{area:i,key:'cast',action:path.length-1,option:'00',family:'F01'})
    official(g,i,path);assert.deepEqual(v().ports[i],after)
    assert.equal(stars(board(i,after.best)),3)
  }
  assert.equal(pennantCount(v()),12)
  assert.ok(crowned(v()))
  assert.deepEqual(inspectArchive(archive(g.state),'island').voyage.homeward,v())
  assert.deepEqual(g.state.study,champ.study);assert.deepEqual(g.state.growth,champ.growth)
  for(const change of [v=>v.ports[5].solo.log+='101',v=>v.ports[6].bare=v.ports[6].solo,
    v=>v.ports[0].solo=v.ports[5].solo,v=>delete v.ports[10],v=>v.ports[5].solo.edition=22,
    v=>v.ports[5].solo.stars=3,v=>v.ports[5].bare={...v.ports[5].bare,aid:9}]){
    const s=structuredClone(g.state);change(s.voyage.homeward);assert.equal(valid(s),false,String(change))
  }
})
test('试招取战果对应的同旗、同版成绩，无成绩时不构造假战报',()=>{
  const best={log:'010',aid:0},other={...best,edition:24}
  const slot={run:other,best,other}
  assert.equal(trialBest(undefined),undefined)
  assert.equal(trialBest({run:other}),undefined)
  assert.equal(trialBest({run:other,best}),best)
  assert.equal(trialBest(slot,'solo'),other)
  assert.equal(trialBest({...slot,run:best}),best)
  const g=play(champ)
  for(const kind of pennants)official(g,10,challenge(10,kind))
  const port=g.state.voyage.homeward.ports[10]
  assert.equal(trialBest(port),port.best)
  for(const kind of pennants){
    const r=trialBest(port,kind)
    assert.equal(r,port[kind])
    assert.ok(r.log.length>port.best.log.length)
    assert.equal(rehearsal(10,r,-1).turn,r.log.length/3-1)
  }
})
test('最佳战报所有回合可换招，真正的原招逐手一致且只读',()=>{
  const original=structuredClone(champ)
  for(let i=0;i<11;i++){
    const r=champ.voyage.homeward.ports[i].best
    const n=r.log.length/3
    assert.equal(rehearsal(i,r,-1).turn,n-1)
    assert.equal(rehearsal(i,r,n).turn,0)
    for(let t=0;t<n;t++){
      const lab=rehearsal(i,r,t)
      const {prev,original,shot}=labView(i,r,lab)
      assert.deepEqual(original.after,board(i,{...r,log:r.log.slice(0,t*3+3)}))
      for(const tool of prev.spent?[0]:[0,...gearFor(i)])for(let j=0;j<3;j++)if(prev.left[j]){
        assert.deepEqual(shot(1,j,tool).after,fire(prev,1,j,tool))
      }
    }
  }
  assert.deepEqual(champ,original)
})
test('战场在短屏、长屏和横屏保留完整出招区域',()=>{
  for(const [w,h] of [[320,530],[360,604],[390,844],[620,950],[960,700],[1245,700]])for(const open of [false,true]){
    const s=stagePlan(w,h,open&&h>=650)
    assert.ok(s.crystalY+65*s.size<s.end)
    assert.ok(s.dockW>=276&&s.dock+s.dockW<=w)
    if(w>=960)assert.ok(s.b>550)
  }
})
