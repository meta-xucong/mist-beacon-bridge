import test from 'node:test'
import assert from 'node:assert/strict'
import {rescue} from './v079-fixtures.mjs'
import {play} from './seas-fixtures.mjs'
import {present} from '../src/ui/model.ts'
import {sailingTeams} from '../src/ui/deck.ts'
import {games,shelf} from '../src/ui/arcade.ts'
import {aimEffect,hasMechanismChoice} from '../src/ui/mechanism.ts'
import {archive,inspectArchive} from '../src/platform/archive.ts'
import {command} from '../src/domain/model.ts'
import {apply} from '../src/domain/game.ts'

const {map,caught,joined,leaf,rope}=rescue()
test('T183 实际双解预演与落盘相符，三个入口不混用，旧档继续，重复提交无效',()=>{
  const s=inspectArchive(archive(leaf).replace('"version":"1.0.0-rc.1"','"version":"0.78.0"'),leaf.mode)
  const model=present(s),r=model.reef
  assert.equal(r.ready,'leaf')
  assert.deepEqual([model.fog,model.hp],[13,28])
  assert.equal(hasMechanismChoice(r),true)
  assert.equal(aimEffect({model,pressed:'secure-leaf'}),undefined)
  assert.equal(aimEffect({model,pressed:'steady-rope'}),undefined)
  for(const [key,option,result] of [['lift','pull',[9,28]],['steady','steady',[12,30]]]){
    const effect=aimEffect({model,pressed:key+'-leaf',hover:'secure-leaf'})
    assert.equal(effect,r[option])
    assert.deepEqual([model.fog-effect.fog,model.hp+effect.health],result)
    const old=command(s,'secure',{key:'leaf',option})
    const g=play(s)
    g.act('secure',{key:'leaf',option})
    g.reload()
    const a=g.state.activity
    assert.deepEqual([a.fog,a.health],result)
    assert.equal(a.roundsDone,s.activity.roundsDone)
    assert.deepEqual(g.state.study,s.study)
    assert.equal(apply(g.state,old).ok,false)
    g.no('secure',{key:'leaf',option})
  }
})
test('T183 只剩收尾或无额外收益时保留单解，有访客任务时保留选择',()=>{
  assert.equal(hasMechanismChoice(present(rope).reef),false)
  const r=present(leaf).reef,full={...r,steady:{...r.steady,health:0,energy:0}}
  assert.equal(hasMechanismChoice(full),false)
  assert.equal(hasMechanismChoice({...full,visitor:{choice:'steady'}}),true)
  assert.equal(hasMechanismChoice({...full,steady:{...full.steady,energy:1}}),true)
  for(const ready of [undefined,'bridge'])assert.equal(hasMechanismChoice({...r,ready}),false)
})
test('T184 队长与首次护绳独立选择，未招募不会凭空得到支援',()=>{
  const m=present(joined)
  for(const [i,team] of sailingTeams(m).entries())for(const help of [true,false]){
    const g=play(joined)
    g.act('claim',i?{}:{family:'F04',node:'1-1'})
    assert.deepEqual(g.state.growth.squad,team.crew.map(a=>a.id))
    g.act('sail',{node:'1-2'})
    assert.equal(present(g.state).guest.pet,'F04')
    const growth=g.state.growth
    g.act('land',{option:'coast76',...help?{family:'F04'}:{}})
    g.reload()
    assert.equal(present(g.state).helper?.pet,help?'F04':undefined)
    assert.deepEqual(g.state.growth,growth)
    g.act('charge');g.pick();g.act('attack',{skill:'light'})
    assert.equal(g.state.activity.roundsDone,1)
    assert.equal(g.state.study.history.length,2)
  }
  const g=play(caught)
  g.act('claim');g.act('sail',{node:'1-2'})
  assert.equal(present(g.state).guest,undefined)
  g.no('land',{family:'F04'})
  g.act('land');g.fight()
  assert.equal(g.state.activity.phase,'won')
})
test('T185 离线、周榜、账号和本机联赛的动作集合与顺序，锁只占一格',()=>{
  for(const host of [{},{online:true,localWeek:true},{online:true,cupMode:'file'},{online:true,cupMode:'file',shipAccount:true}]){
    for(const state of [map,joined,leaf])for(const i of [0,1,2]){
      const all=games({model:present(state),...host},i),unlocked=all.filter(x=>!x.lock)
      const collapsed=shelf(all,i,false),expanded=shelf(all,i,true)
      assert.deepEqual(collapsed.slice(0,-1),unlocked)
      assert.equal(collapsed.at(-1).remaining,all.length-unlocked.length)
      assert.deepEqual(expanded,all.filter(x=>x.lock))
      assert.ok(collapsed.length<=6)
      assert.deepEqual(shelf(unlocked,i,false),unlocked)
      if(i===0&&state===map)assert.deepEqual([collapsed[0].name,collapsed[0].note],['双航线星图','通过 1-1'])
    }
  }
})
