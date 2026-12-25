import test from 'node:test'
import assert from 'node:assert/strict'
import {play,voyage14,fullBoard} from './seas-fixtures.mjs'
import {valid,apply} from '../src/domain/game.ts'
import {newLap,command} from '../src/domain/model.ts'
import {course} from '../src/domain/crossing.ts'
import {passage} from '../src/domain/seas.ts'
import {present} from '../src/ui/model.ts'
import {rules,question} from '../src/domain/content.ts'

let map
for(const family of rules.starters)for(const coast of [false,true]){
 test('V0.14 三塔双航向 '+family+(coast?' · 引火与换宠':' · 接力与单宠'),()=>{
  const end=voyage14(family,coast,(key,s)=>{
    if(key==='map-2-1')map=s
    if(key==='lock-4-6')assert.deepEqual(present(s).land.order,coast?['星','火','月','桥']:['桥','月','火','星'])
    if(key==='lock-2-6'&&coast)assert.ok(passage(s.activity).swaps)
  })
  assert.equal(Object.keys(end.growth.families).length,coast?10:1)
  const best=present(end).fleet
  assert.equal(Object.keys(best).length,18)
  for(const [node,boats] of Object.entries(best))assert.equal(boats,2,node+' '+family+' '+coast)
  const lap=newLap(end,end.day)
  assert.ok(!lap.voyage.fleet&&!lap.voyage.night)
  for(const alter of [l=>l.turns[0].health++,l=>l.sea.signal=-1,l=>l.sea.coast=1]){
    const fake=structuredClone(end)
    alter(fake.voyage.fleet['2-1'])
    assert.ok(!valid(fake))
  }
 })
}
test('V0.14 六夜两圈及刷新，非指定路线、三格和跳夜不能点灯，原纪录保持',()=>{
  const built=map??voyage14('F02',true)
  const g=play(built)
  g.act('travel',{area:0})
  const base=fullBoard(g.state),game=play(base)
  const {act,no,pick,reload,fight}=game
  const args={node:'1-6',option:'night'}
  no('sail',{...args,key:'B'})
  for(let i=-1;i<13;i++){
    const n=Math.max(0,i)
    act('sail',args)
    no('land',{key:'B'});act('land')
    const c=course(n)
    assert.equal(game.state.activity.reef.night,n)
    const spoof=structuredClone(game.state)
    spoof.activity.reef.night++;assert.ok(!valid(spoof))
    act('charge')
    const item=game.state.activity.issued.item
    act('restart');reload()
    assert.equal(game.state.activity.reef.night,n)
    act('charge');assert.equal(game.state.activity.issued.item,item)
    pick()
    assert.equal(present(game.state).reef.hit,c.crest?2:9)
    if(i<0){
      for(const skill of ['guard','light','light']){
        if(!present(game.state).reef.left){act('charge');pick()}
        act('attack',{skill})
      }
      act('secure',{key:'anchor'});act('attack',{skill:'light'})
    }
    const end=fight()
    assert.equal(end.voyage.night.count,i+1)
    assert.equal(end.voyage.night.last.route,i<0?'escort':c.target)
    assert.deepEqual(end.voyage.crossings,base.voyage.crossings)
    assert.deepEqual(end.voyage.best,base.voyage.best)
    assert.deepEqual(end.growth,base.growth)
    act('claim');no('claim');reload()
  }
  assert.equal(Object.keys(game.state.voyage.night.best).length,12)
  for(const alter of [t=>t.night.count++,t=>delete t.night.best[1],t=>t.night.best[0].aid=true]){
    const bad=structuredClone(game.state);alter(bad.voyage);assert.ok(!valid(bad))
  }
})
test('V0.14 救援订正、换手、余桨续接、旧版锁题及伪独立作答',()=>{
  const base=map??voyage14('F02',true)
  const p=play(base),{act,no,pick,reload}=p
  act('mission',{key:'R1'});act('land')
  const old=structuredClone(p.state);old.activity.id=old.activity.id.replace('/pair14','')
  const legacy=play(old)
  legacy.act('attack',{skill:'light'});legacy.pick();legacy.act('attack',{skill:'guard'})
  assert.ok(legacy.state.activity.issued)
  act('attack',{skill:'light'})
  const i=p.state.activity.issued,q=question(i.item)
  act('pick',{option:q.choices.find(c=>c.id!==q.answer).id})
  no('attack',{skill:'light'})
  pick();act('harbor');reload();act('resume')
  act('switch',{family:p.state.activity.party[1]})
  const before=p.state,stale=command(before,'attack',{skill:'guard'})
  act('attack',{skill:'guard'})
  assert.ok(!apply(p.state,stale).ok)
  assert.deepEqual(before.study,p.state.study)
  assert.equal(before.nextIssue,p.state.nextIssue)
  assert.equal(p.state.activity.turns[0].independent,false)
  assert.equal(p.state.activity.turns[1].echo,true)
  const fake=structuredClone(p.state);fake.activity.turns[1].independent=true
  assert.equal(valid(fake),false)
  const end=p.fight()
  assert.equal(end.activity.turns.filter(t=>t.issue).length,Math.ceil(end.activity.roundsDone/2))
})

test('V0.14 同一场巡夜塔，提前放火、映月备火和恰好半雾',()=>{
  let start
  voyage14('F02',true,(key,s)=>{if(key==='story-3-6')start=s})
  function branch(hold,store){
    const game=play(start),{act,pick,no}=game
    act('land')
    if(store){act('signal');no('signal')}
    for(const skill of hold?['light','guard','light']:['light','light']){
      act('attack',{skill});if(game.state.activity.issued)pick();else assert.equal(game.state.activity.turns.at(-1).echo,true)
    }
    if(hold){
      assert.equal(game.state.activity.fog,48)
      no('attack',{skill:'burst'})
      for(const key of ['二','一','三'])act('knot',{key})
    }
    else assert.ok(game.state.activity.fog>48)
    act('attack',{skill:'burst'});no('signal');if(game.state.activity.issued)pick();else assert.equal(game.state.activity.turns.at(-1).echo,true)
    const first=passage(game.state.activity).boats
    no('signal')
    const end=game.fight()
    return [first,present(end).fleet['3-6']]
  }
  assert.deepEqual(branch(false,false),[1,1])
  assert.deepEqual(branch(true,false),[2,2])
  assert.deepEqual(branch(false,true),[1,2])
})
