import test from 'node:test'
import assert from 'node:assert/strict'
import {play,voyage14} from './seas-fixtures.mjs'
import {chapters,trail,goldGoal} from '../src/domain/cove.ts'
import {pack} from '../src/platform/save.ts'
import {command} from '../src/domain/model.ts'
import {apply} from '../src/domain/game.ts'

const states=new Map()
const from=voyage14('F02',true,(id,s)=>states.set(id,s))
test('首岛到达之前不能跳关，满队不挤走原伙伴，重读状态不能重复领奖',()=>{
  play(states.get('map-1-6')).no('cove',{key:'find',area:0,option:'leaf'})
  const g=play(from)
  for(const [area,chapter] of chapters.entries()){
    g.no('cove',{key:'find',area,option:chapter.icons[2]})
    for(const option of chapter.icons){
      const args={key:'find',area,option},old=command(g.state,'cove',args)
      g.act('cove',args);g.reload()
      assert.equal(apply(g.state,old).ok,false)
      g.no('cove',args)
    }
  }
  assert.deepEqual(g.state.growth,from.growth)
  assert.deepEqual(g.state.study,from.study)
  g.no('cove',{key:'sail',area:2,option:'0'})
  g.no('cove',{key:'sail',area:-1,option:'0'})
  for(const area of [0,1]){
    for(let i=0;i<7;i++){
      const lap=g.state.voyage.cove.runs[area].lap
      assert.equal(lap,i)
      const best=Array.from({length:729},(_,n)=>n.toString(3).padStart(6,'0')).map(path=>({path,...trail(area,i,path)})).filter(z=>z.win).sort((a,b)=>a.strokes-b.strokes)[0]
      for(const option of best.path)g.act('cove',{key:'sail',area,option})
      g.reload()
      assert.ok(g.state.voyage.cove.runs[area].records[i%6])
      g.no('cove',{key:'sail',area,option:'1'})
      if(!i&&!area)g.act('cove',{key:'wear',area})
      assert.equal(g.state.voyage.cove.wear,undefined)
      g.act('cove',{key:'next',area})
    }
  }
  assert.deepEqual(g.state.study,from.study)
  assert.deepEqual(g.state.growth,from.growth)
  for(const edit of [v=>v.runs[0].records[0]='555555',v=>v.runs[2].records[0]='012111',v=>v.wear=2,v=>v.stories[2]='231']){
    const bad=structuredClone(g.state);edit(bad.voyage.cove)
    assert.throws(()=>pack(bad))
  }
})
test('所有水道都有可达解、两种以上有效成绩和失败路径',()=>{
  for(const id of [0,1,2])for(let i=0;i<6;i++){
    const paths=Array.from({length:729},(_,n)=>trail(id,i,n.toString(3).padStart(6,'0')))
    assert.ok(new Set(paths.filter(p=>p.win).map(p=>p.strokes)).size>1)
    assert.ok(paths.some(p=>!p.win))
    assert.equal(Math.min(...paths.filter(p=>p.win).map(p=>p.strokes)),goldGoal(id,i))
    if(!id)assert.equal(trail(id,i,'111111').win,false)
  }
})
test('耗尽体力不能追加航迹，放弃后不能跳进下一张图',()=>{
  const g=play(from)
  for(const option of chapters[0].icons)g.act('cove',{key:'find',area:0,option})
  const sail=option=>g.act('cove',{key:'sail',area:0,option})
  for(const k of '211')sail(k)
  assert.equal(trail(0,0,'211').hp,0)
  g.no('cove',{key:'sail',area:0,option:'1'})
  const fake=structuredClone(g.state)
  fake.voyage.cove.runs[0].path+='1'
  assert.throws(()=>pack(fake))
  g.no('cove',{key:'next',area:0})
  g.act('cove',{key:'again',area:0});g.reload()
  g.no('cove',{key:'next',area:0})
  for(const k of '100022')sail(k)
  g.act('cove',{key:'next',area:0})
  g.no('cove',{key:'next',area:0})
})
