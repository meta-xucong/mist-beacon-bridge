import assert from 'node:assert/strict'
import test from 'node:test'
import {marks} from './v025-fixtures.mjs'
import {play} from './seas-fixtures.mjs'
import {question} from '../src/domain/content.ts'
import {source,fire,surge,fork,gearFor} from '../src/domain/homeward.ts'
import {present} from '../src/ui/model.ts'
import {practiceAim} from '../src/ui/paths.ts'
import {sailingTeams} from '../src/ui/deck.ts'
import {lastCrossing} from '../src/ui/actionGuide.ts'
import {afterCast} from '../src/ui/pairedCast.ts'
import {forecast,tideChoices,relayOptions} from '../src/ui/portGuide.ts'

test('V0.52.1 两种队长的预览对应真实领取，满队、未满队和回访不重复领奖',()=>{
 const win=play(marks.get('story-1-2'))
 win.act('land');win.fight(()=>{},true)
 for(const state of [win.state,marks.get('friend')]){
  for(const [i,{crew,home}] of sailingTeams(present(state)).entries()){
   const g=play(state)
   const command={family:present(state).stage.family,node:state.activity.node}
   g.no('claim',{...command,node:'4-6'})
   g.act('claim',i?{}:command);g.reload()
   assert.deepEqual(g.state.growth.squad,crew.map(a=>a.id))
   assert.ok(!home||!g.state.growth.squad.includes(home.id)&&!!g.state.growth.families[home.id])
   assert.equal(g.state.growth.shells,state.growth.shells)
   g.no('claim',command)
  }
 }
})
test('V0.52.1 沿岸亮灯后五站均先指轻击，和双船、接力规则一致',()=>{
 for(let level=1;level<6;level++){
   const g=play(marks.get('story-4-'+level))
   g.act('land',{key:'coast'});g.act('signal')
   const m=present(g.state)
   assert.equal(m.route.guide,'light')
   assert.equal(m.routeMove,'light')
   assert.equal(m.escorts[0],true)
   g.act('attack',{skill:'light'});g.pick()
   assert.equal(present(g.state).sea.boats,2)
 }
})
test('V0.52.1 全部后三岛样本逐招核对，雾散、接机关和余招的预告与实际结算相符',()=>{
 const observed=new Set()
 let count=0
 for(const [node,state] of marks){
   if(!/^[2-4]-\d-\d+$/.test(node))continue
   const m=present(state)
   for(const o of m.options.filter(x=>x.card)){
     const g=play(state)
     g.act('attack',{skill:o.skill})
     const view=present(g.state),expected=afterCast(view.castOutcome),issue=g.state.activity.issued
     assert.ok(view.queued.length)
     assert.equal(view.castOutcome.skill,o.skill)
     if(!count){
       const q=question(issue.item)
       if(q.format==='single')g.act('pick',{option:q.choices.find(c=>c.id!==q.answer).id})
       else g.act('hint')
       assert.equal(present(g.state).queued.length,0)
       assert.equal(afterCast(present(g.state).castOutcome),expected)
     }
     g.pick()
     const result=present(g.state)
     const actual=result.phase==='won'?'雾散':result.phase==='lost'?'没体力':result.lighting?'机关':result.echo?'再1招':''
     assert.equal(expected,actual,node+' '+o.skill)
     assert.equal(result.hp,o.health)
     assert.equal(result.fog,o.fog)
     assert.equal(g.state.study.history.filter(h=>h.issue===issue.issue).length,1)
     count++;observed.add(actual)
   }
 }
 assert.ok(['再1招','机关','雾散'].every(v=>observed.has(v)))
 assert.equal(afterCast({fog:5,health:0}),'没体力')
 assert.ok(count>50);console.log('checked paid choices',count)
})
test('V0.52.1 海上试招重放保留起点及方向，二阶与三阶按合法落点切换',()=>{
 for(const j of [0,1,2])for(const far of [false,true]){
   const shot=practiceAim('chase',3,j,far)
   assert.equal(shot.tool,far?9:8)
   const guard=practiceAim('guard',2,shot.j,shot.far)
   assert.equal(guard.tool,5)
   assert.equal(practiceAim('chase',2,j,far).tool,7)
   assert.deepEqual(practiceAim('chase',3,guard.j,guard.far),shot)
 }
})
test('V0.52.1 心、存盾、断绳、珍珠和快捷键逐项对账，跟浪与护船不混淆',()=>{
 const all=Array.from({length:10},(_,i)=>i)
 let hits=0
 const changes=new Set()
 for(let i=0;i<11;i++)for(const aid of [0,3]){
  let b=source(i,aid,33)
  while(!b.end&&b.step<32){
   const actor=b.step?b.previous:1
   const choices=tideChoices(b,actor,all)
   if(fork(b)){
     assert.equal(choices.length,2)
     assert.equal(relayOptions(b,actor,0,all).length,0)
   }
   const before=structuredClone(b)
   const check=(f,j,tool)=>{
     const a=forecast(b,f,j,tool),next=fire(b,f,j,tool)
     assert.equal(a.shields,Number(next.ward)-Number(b.ward))
     assert.equal(a.hearts,next.hearts-b.hearts)
     assert.equal(Number(a.pearl),next.pearls-b.pearls)
     if(next.wave===b.wave)assert.deepEqual(b.left.map((v,k)=>v-a.damage[k]),next.left)
     changes.add(a.shields);hits++
   }
   for(const f of all)for(const j of [0,1,2])if(b.left[j])for(const tool of [0,...gearFor(i)])check(f,j,tool)
   for(const d of choices)check(d.f,d.j,d.tool)
   assert.deepEqual(b,before)
   const pick=choices[0]
   b=pick?fire(b,pick.f,pick.j,pick.tool):fire(b,1,surge(b),0)
  }
 }
 assert.equal(changes.size,3);assert.ok(hits>1000)
 console.log('checked sea moves',hits)
})

test('V0.52.1 1-6 回看区分水泡与大招，挂锚回血不会误算到上一个动作',()=>{
  assert.equal(lastCrossing(present(marks.get('1-6-0'))),undefined)
  for(const [n,skill,icon,hp,effect] of [
    [0,'light',0,-2,'拉扣'], [2,'light',0,-9,'偏航'], [2,'guard',1,0,'可扣紧'],
    [6,'light',0,-2,'可落桥'],[6,'burst',2,2,'可落桥']
  ]){
    const s=marks.get('1-6-'+n),original=structuredClone(s),g=play(s)
    g.act('attack',{skill})
    const expected={actor:'F02',icon,hp,effect}
    assert.deepEqual(lastCrossing(present(g.state)),expected)
    g.reload()
    assert.deepEqual(lastCrossing(present(g.state)),expected)
    if(n===2&&skill==='guard'){
      g.act('secure',{key:'anchor',option:'steady'})
      assert.equal(present(g.state).hp,32)
      assert.equal(lastCrossing(present(g.state)),undefined)
      g.no('secure',{key:'anchor',option:'steady'})
    }
    if(n===6){
      g.act('secure',{key:'bridge'})
      assert.equal(g.state.activity.phase,'won')
      g.no('secure',{key:'bridge'})
    }
    assert.deepEqual(s,original)
  }
})
