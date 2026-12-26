import assert from 'node:assert/strict'
import {test} from 'node:test'
import {apply,valid} from '../src/domain/game.ts'
import {initial,command} from '../src/domain/model.ts'
import {courses} from '../src/domain/content.ts'
import {board,emptyRoute,emptyRun,fire,stars,surge} from '../src/domain/homeward.ts'
import {letterPending,orderFor,passage,validFleet} from '../src/domain/seas.ts'
import {activation} from '../src/platform/activation.ts'
import {today} from '../src/platform/save.ts'
import {present} from '../src/ui/model.ts'
import {crossingSteps,starCourse} from '../src/ui/beacons.ts'
import {arrival} from '../src/ui/tale.ts'
import {example} from '../src/ui/portGuide.ts'
import {departure,sequenceFor} from '../src/ui/plot.ts'
import {losesFireBoat} from '../src/ui/actionGuide.ts'
import {play,voyage14} from './seas-fixtures.mjs'

const saved=new Map()
voyage14('F02',true,(k,s)=>saved.set(k,s))
function enter(node,coast=false){
  const g=play(saved.get('story-'+node))
  g.act('land',coast?{key:'coast'}:{})
  return g
}
function hit(g,skill){
  g.act('attack',{skill})
  if(g.state.activity.issued)g.pick()
}
function lock(){
  const g=enter('2-6')
  for(let n=0;n<5&&!letterPending(g.state.activity);n++)hit(g,'light')
  assert.equal(letterPending(g.state.activity),true)
  return g
}

test('V0.37 触摸后浏览器在新控件补发 detail=0 不能替玩家选答案。独立键盘、辅助激活仍可用',()=>{
  const input=activation(),release={clientX:145.6,clientY:397.2,timeStamp:875}
  const compat={...release,detail:0,sourceCapabilities:{firesTouchEvents:true}}
  input.pointer(release)
  assert.equal(input.allow(compat),false)
  assert.equal(input.allow({...release,detail:0,clientX:146,clientY:398}),false)
  assert.equal(input.allow({...release,detail:1}),false)
  assert.equal(input.allow({...release,detail:0,pointerType:'touch'}),false)
  assert.equal(input.allow({...release,detail:0,clientX:0,clientY:0}),true)
  assert.equal(input.allow({...release,detail:0,clientY:460}),true)
  assert.equal(input.allow({...release,detail:0,timeStamp:2000}),true)
  input.pointer({...release,timeStamp:2000})
  assert.equal(input.allow({...compat,timeStamp:2001}),false)
})

test('V0.37 星光号推荐不预写课程，确认后才保存。已有教材不被覆盖',{skip:!courses.length},()=>{
  const g=play(initial('pinyin',today()))
  g.act('start');g.act('adopt',{family:'F02'})
  const m=present(g.state)
  assert.ok(m.boardingBook?.id)
  assert.equal(m.enroll,true)
  assert.equal(g.state.voyage.school?.library,undefined)
  g.act('settings',{key:'enroll',point:m.boardingBook.id,option:'keep'})
  g.reload()
  assert.equal(present(g.state).library.id,m.boardingBook.id)
  assert.equal(g.state.study.history.length,0)
  const book=courses[3].id
  g.act('settings',{key:'chooseBook',point:book,option:'keep'})
  assert.equal(present(g.state).boardingBook.id,book)
})

test('V0.37 先交信再照镜，寄出与自己带回各只提交一次，后续换宠不改决定',()=>{
  for(const self of [false,true]){
    const g=lock(),s=g.state,a=s.activity,first=orderFor(a)[0]
    g.no('knot',{key:first});g.no('signal',{key:'other'})
    const old=command(s,'signal')
    g.act('signal',self?{key:'carry'}:{})
    assert.equal(apply(g.state,old).ok,false)
    g.no('signal');g.no('signal',{key:'carry'});g.reload()
    assert.deepEqual(g.state.study,s.study)
    assert.deepEqual(g.state.growth,s.growth)
    assert.deepEqual(g.state.activity.turns,a.turns)
    assert.equal(g.state.activity.knots??0,0)
    assert.equal(passage(g.state.activity).boats,self?1:2)
    for(const key of orderFor(a)){g.act('knot',{key});g.reload()}
    g.act('switch',{family:a.party.find(f=>f!==a.active)})
    hit(g,'light')
    g.fight()
    assert.match(arrival(present(g.state)),self?/带着信/:/家书出发/)
    g.act('claim');g.reload()
    assert.equal(passage(g.state.voyage.fleet['2-6']).boats,self?1:2)
    g.act('travel',{area:2});g.act('sail',{node:'3-1'})
    assert.match(departure(present(g.state))[0][3],self?/亲手/:/平安/)
  }
})

test('V0.37 已换宠的邮船、V0.36 已解一面镜的存档直接继续。重复、错岛、伪造去向均拒绝',()=>{
  const joined=play(saved.get('lock-2-6'))
  assert.ok(passage(joined.state.activity).swaps)
  assert.equal(letterPending(joined.state.activity),false)
  joined.no('signal',{key:'carry'});joined.act('knot',{key:'左'})
  const g=lock(),prior=g.state
  g.act('signal',{key:'carry'});g.act('knot',{key:'左'})
  const legacy=structuredClone(g.state)
  delete legacy.activity.sea.carry
  assert.equal(valid(legacy),true)
  const old=play(legacy);old.reload();old.no('signal');old.act('knot',{key:'中'})
  for(const x of [0,-1,1.5,NaN,null,'2',{},[],prior.activity.roundsDone-1,prior.activity.roundsDone+1]){
    const s=structuredClone(prior)
    s.activity.sea.carry=x
    assert.equal(validFleet(s),false,String(x))
  }
  const twice=structuredClone(g.state)
  twice.activity.sea.signal=prior.activity.roundsDone
  assert.equal(valid(twice),false)
  const f=enter('3-6')
  f.no('signal',{key:'carry'})
  hit(f,'light')
  const wrong=structuredClone(f.state);wrong.activity.sea.carry=1
  assert.equal(validFleet(wrong),false)
})

test('V0.37 第四岛五组风向按卡片原样出招，沿岸点灯接轻击。两条守塔航线从相反的标记出发',()=>{
  const wind=[['guard','light'],['light','light'],['light','guard'],['guard','light'],['light','light'],['light','guard','light','burst']]
  for(const [i,row] of wind.entries()){
    const node='4-'+(i+1)
    const moves=crossingSteps(present(saved.get('story-'+node)))
    assert.deepEqual(moves,row)
    const g=enter(node)
    for(const move of moves){
      if(i===5){
        const {steps,done}=starCourse(present(g.state))
        assert.equal(steps[done],move)
      }
      hit(g,move)
    }
    assert.equal(passage(g.state.activity).boats,2,node)
    const c=enter(node,true)
    c.act('signal');hit(c,'light')
    assert.equal(passage(c.state.activity).boats,2,node)
    if(i===5){
      assert.deepEqual(orderFor(g.state.activity),['桥','月','火','星'])
      assert.deepEqual(orderFor(c.state.activity),['星','火','月','桥'])
    }
  }
})

test('V0.37 顺序走偏时用实际蓄力修正，不会推荐仍锁住的大招',()=>{
  for(const input of ['g','gl','ll','llg','lg']){
    const g=enter('4-6')
    for(const key of input)hit(g,key==='l'?'light':'guard')
    for(let n=0;n<5&&passage(g.state.activity).boats===1;n++){
      const m=present(g.state)
      if(m.lighting)for(const key of orderFor(g.state.activity))g.act('knot',{key})
      const {steps,done}=starCourse(present(g.state))
      if(steps[done]==='burst')assert.equal(m.energy,2)
      hit(g,steps[done])
    }
    assert.equal(passage(g.state.activity).boats,2,input)
  }
})

test('V0.37 提早开大只有在会失去接火机会时才警告。炉口出现后或先留火不误报',()=>{
  const g=enter('3-6')
  hit(g,'light');hit(g,'light')
  const warn=g=>{const m=present(g.state);return losesFireBoat(m,m.options.find(x=>x.skill==='burst'))}
  assert.equal(warn(g),true)
  const safe=play(g.state);safe.act('signal')
  assert.equal(warn(safe),false)
  hit(g,'light')
  for(const key of orderFor(g.state.activity))g.act('knot',{key})
  assert.equal(warn(g),false)
  hit(g,'burst')
  assert.equal(passage(g.state.activity).boats,2)
})

test('V0.37 两星对照来自同一回合。给出的捞珠动作可用，不改战绩或给未到手的星',()=>{
  const run=emptyRun(emptyRoute())
  for(let j=0;j<20;j++){
    const b=board(0,run)
    if(b.end)break
    run.log+='1'+surge(b)+'0'
  }
  assert.equal(stars(board(0,run)),2)
  const before=structuredClone(run),tip=example(0,run,6,2,[1])
  const {f,target,tool,after}=tip.alternative
  assert.ok(after.pearls>tip.actual.after.pearls)
  assert.deepEqual(fire(tip.before,f,target,tool),after)
  assert.deepEqual(run,before)
  assert.equal(example(0,run,6,1,[1]),undefined)
  assert.equal(sequenceFor(present(saved.get('ending')),'homecoming').length,2)
})
