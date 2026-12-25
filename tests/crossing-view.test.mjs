import assert from 'node:assert/strict'
import test from 'node:test'
import {play,voyage14,fullBoard} from './seas-fixtures.mjs'
import {advance,boats,mistLeft,strokesToWave} from '../src/ui/mist.ts'
import {present} from '../src/ui/model.ts'

let start,hub
voyage14('F02',true,(id,s)=>{
  if(id==='1-6-0'&&!start)start=s
  if(id==='map-2-1')hub=s
})
const home=play(hub).act('travel',{area:0})
const read=g=>present(g.state)
function light(g){
  const n=mistLeft(read(g))
  g.act('charge')
  assert.equal(mistLeft(read(g)),n)
  g.pick()
  assert.equal(mistLeft(read(g)),n)
  assert.equal(read(g).reef.left,2)
}
function stroke(g,skill){
  if(!read(g).reef.left)light(g)
  const m=read(g),delta=advance(m,skill)
  g.act('attack',{skill})
  assert.equal(mistLeft(read(g)),mistLeft(m)-delta)
  return delta
}
function run(g,route){
  let prev=11
  const ready=[],drops=[]
  for(let i=0;i<25;i++){
    const m=read(g),r=m.reef
    assert.equal(mistLeft(m),prev)
    assert.equal(boats(r.current),r.current.route==='escort'?2:1)
    if(m.phase==='won')break
    if(r.ready){
      ready.push([r.ready,prev])
      g.no('attack',{skill:'light'})
      g.act('secure',{key:r.ready})
      g.no('secure',{key:r.ready})
      prev--
    }else{
      const fork=r.object==='ferry'&&!r.current.route
      const delta=stroke(g,fork&&route?(route==='fast'?'burst':'light'):r.hint)
      assert.ok(delta>=0&&delta<=2)
      drops.push(delta)
      prev-=delta
    }
    g.reload()
    assert.equal(mistLeft(read(g)),prev)
  }
  assert.deepEqual(ready,[['anchor',8],['ferry',4],['bridge',1]])
  assert.equal(read(g).phase,'won')
  assert.equal(prev,0)
  const voyage=g.state.voyage
  const record=read(g).reef.night===undefined?voyage.docking:voyage.night.last
  assert.equal(record.route,read(g).reef.current.route)
  if(route)assert.equal(record.route,route)
  assert.equal(drops.filter(n=>n===2).length,record.route==='fast'?1:0)
  g.act('claim')
  g.no('claim')
}
test('首领两种浪序和两条航路逐招核对，读档、答题、无效操作不改变进度',()=>{
  for(const key of ['A','B'])for(const option of ['escort','fast']){
    const g=play(home)
    g.act('sail',{node:'1-6',key,option})
    g.act('land')
    run(g,option)
  }
})
test('夜航的浪序和两种落闸方向也按真实开关进度消雾',()=>{
  const g=play(fullBoard(home))
  for(let i=0;i<12;i++){
    g.act('sail',{node:'1-6',option:'night'})
    g.act('land')
    run(g)
    assert.equal(g.state.voyage.night.count,i+1)
  }
})
test('偏航、拉回和已满的绳扣都不能虚报消雾，恢复后仍能离港',()=>{
  const g=play(start)
  assert.equal(mistLeft(read(g)),11)
  g.no('secure',{key:'bridge'})
  assert.equal(stroke(g,'light'),1)
  assert.equal(stroke(g,'light'),1)
  assert.equal(stroke(g,'light'),0)
  assert.equal(read(g).reef.current.drift,true)
  g.reload()
  assert.equal(stroke(g,'light'),0)
  assert.equal(read(g).reef.current.drift,false)
  assert.equal(strokesToWave(read(g)),2)
  assert.equal(stroke(g,'light'),0)
  assert.equal(strokesToWave(read(g)),1)
  assert.equal(stroke(g,'light'),0)
  assert.equal(strokesToWave(read(g)),0)
  assert.equal(mistLeft(read(g)),9)
  assert.equal(stroke(g,'guard'),1)
  assert.equal(read(g).reef.ready,'anchor')
  g.fight()
  assert.equal(mistLeft(read(g)),0)
})
