import test from 'node:test'
import assert from 'node:assert/strict'
import {rescue} from './v079-fixtures.mjs'
import {play} from './seas-fixtures.mjs'
import {present} from '../src/ui/model.ts'
import {directDeparture} from '../src/ui/plot.ts'
import {firstBurst} from '../src/ui/rigging.ts'
import {inspectArchive,archive} from '../src/platform/archive.ts'
import {command} from '../src/domain/model.ts'
import {apply} from '../src/domain/game.ts'

test('V095 一条路从末幕直接出发，选同伴、航路、委托和重玩不代选',()=>{
  const m=present(rescue().story)
  assert.equal(m.guest.pet,'F04')
  assert.equal(directDeparture(m),true)
  assert.equal(directDeparture({...m,guest:undefined}),true)
  for(const patch of [
    {guest:{...m.guest,pet:'F03'}},{stage:{...m.stage,node:'1-3'}},{area:3},
    {index:m.index-1},{job:{}},{screen:'fight'},{isVoyage:false},{skyPort:{}},
    {reef:{pattern:'A'},all:true},{reef:{target:'fast'}}
  ])assert.equal(directDeparture({...m,...patch}),false,JSON.stringify(patch))
})

test('V095 第一岛收尾只收起没有取舍的再点灯，不跳过玩家出击，不改变奖励',()=>{
  const s=rescue().story
  const g=play(s)
  const depart=command(s,'land',{option:'coast76',family:'F04'})
  g.act('land',{option:'coast76',family:'F04'})
  assert.equal(apply(g.state,depart).ok,false)
  g.act('charge');g.pick()
  g.act('attack',{skill:'guard'})
  g.act('secure',{key:'rope'})
  g.act('attack',{skill:'light'})
  const m=present(g.state)
  assert.equal(firstBurst(m),true)
  assert.equal(g.state.activity.phase,'choose')
  for(const patch of [{party:[...m.party,{id:'F10'}]},{total:2},{duel:true},{job:{}},
    {task:{}},{pending:true},{helper:undefined},{reef:{...m.reef,left:1}}])
    assert.equal(firstBurst({...m,...patch}),false)
  const delayed=play(g.state)
  delayed.act('charge');delayed.pick();delayed.act('attack',{skill:'burst'})
  const shot=command(g.state,'attack',{skill:'burst'})
  g.act('attack',{skill:'burst'});g.reload()
  assert.equal(g.state.activity.phase,'won')
  assert.equal(apply(g.state,shot).ok,false)
  assert.equal(delayed.state.study.history.length,g.state.study.history.length+1)
  assert.deepEqual(delayed.state.growth,g.state.growth)
})
test('V095 兼容未出发和已过关的上一版档案，不能凭换版本再次领奖',()=>{
  const {story,joined}=rescue()
  for(const s of [story,joined]){
    const raw=JSON.parse(archive(s))
    assert.equal(raw.version,'0.99.13')
    raw.version='0.94.0'
    const restored=inspectArchive(JSON.stringify(raw),s.mode)
    assert.deepEqual(restored.growth,s.growth)
    assert.deepEqual(restored.study,s.study)
    assert.deepEqual(restored.voyage,s.voyage)
    if(s===joined){
      const first=command(restored,'claim')
      const g=play(restored)
      g.act('claim');g.reload()
      assert.equal(g.state.voyage.screen,'map')
      const before=archive(g.state)
      assert.equal(apply(g.state,first).ok,false)
      assert.equal(archive(g.state),before)
    }
    raw.version='0.95.5'
    assert.throws(()=>inspectArchive(JSON.stringify(raw),s.mode))
  }
})
