import {test} from 'node:test'
import assert from 'node:assert/strict'
import {play,voyage14} from './seas-fixtures.mjs'
import {apply} from '../src/domain/game.ts'
import {command} from '../src/domain/model.ts'
import {passage,orderFor} from '../src/domain/seas.ts'
import {present} from '../src/ui/model.ts'
import {bridgeLoad,lampJourney} from '../src/ui/transfer.ts'
import {lessonBoard} from '../src/ui/tideLesson.ts'
import {forecast} from '../src/ui/portGuide.ts'
import {fire,surge,lee,pearlAt} from '../src/domain/homeward.ts'

const saved=new Map()
voyage14('F02',true,(k,s)=>saved.set(k,s))
function enter(node){
  const game=play(saved.get('story-'+node))
  game.act('land')
  return game
}
test('V0.38.1 锚未提交不承重，绳未拉紧不松钳，减动静帧直接显示完整交接',()=>{
  const start=bridgeLoad(false,0)
  for(let k=-10;k<=110;k++){
    const q=k/100,b=bridgeLoad(true,q)
    assert.deepEqual(bridgeLoad(false,q),start)
    assert.equal(b.roots+b.release,1)
    if(b.release>0){assert.equal(b.hook,1);assert.equal(b.slack,0)}
    if(k>0)assert.ok(b.slack<=bridgeLoad(true,q-.01).slack+1e-8)
  }
  assert.equal(bridgeLoad(true,1).roots,0)
  assert.equal(bridgeLoad(true,1).release,1)
  const g=enter('1-6')
  let before
  g.fight((s,m)=>{if(m.reef.ready==='anchor')before??=s})
  assert.ok(before)
  const h=play(before)
  const old=command(before,'secure',{key:'anchor'})
  h.no('secure',{key:'ferry'})
  h.act('secure',{key:'anchor'})
  h.no('secure',{key:'anchor'})
  h.reload()
  assert.equal(apply(h.state,old).ok,false)
  assert.equal(h.state.rev,before.rev+1)
  assert.equal(present(h.state).reef.done,1)
})
test('V0.38.1 船灯从船头挂点抬起，仅落一次，减动和长帧仍在炉口',()=>{
  assert.deepEqual(lampJourney(-.5),{x:-100,y:7,arrived:false})
  assert.deepEqual(lampJourney(1.5),{x:78,y:-15,arrived:true})
  for(let i=1;i<=100;i++){
    const prev=lampJourney((i-1)/100),next=lampJourney(i/100)
    assert.ok(next.x>=prev.x)
    if(prev.arrived)assert.ok(next.arrived)
    if(next.arrived)assert.ok(next.x>76&&Math.abs(next.y+15)<1)
  }
  assert.ok(lampJourney(.5).y<-40)
})
test('V0.38.1 漏接绿旗艇也能把窑点亮，错火、旧回调和重进不会多点一次',()=>{
  for(const catchBoat of [false,true]){
    const g=enter('3-6')
    function hit(skill){
      g.act('attack',{skill})
      if(g.state.activity.issued)g.pick()
    }
    hit('light');hit('light');hit(catchBoat?'light':'burst')
    assert.equal(present(g.state).lighting,true)
    assert.equal(passage(g.state.activity).boats,1)
    const order=orderFor(g.state.activity)
    assert.equal(order.join(''),'二一三')
    const base=g.state
    for(const [i,key] of order.entries()){
      const old=command(g.state,'knot',{key})
      g.no('knot',{key:order[(i+1)%3]})
      g.act('knot',{key})
      g.reload()
      assert.equal(apply(g.state,old).ok,false)
      assert.equal(g.state.activity.knots,i+1)
      assert.equal(g.state.rev,base.rev+i+1)
      assert.deepEqual(g.state.study,base.study)
    }
    assert.equal(present(g.state).lighting,false)
    if(catchBoat)hit('burst')
    for(let n=0;n<8&&present(g.state).phase!=='won';n++)hit('light')
    assert.equal(present(g.state).phase,'won')
    assert.equal(passage(g.state.activity).boats,catchBoat?2:1)
  }
})
test('V0.38.1 风眼只剩一列时，三种起手伙伴都没有假避风盾或假珍珠',()=>{
  for(const f of [0,1,2]){
    let b=lessonBoard(10)
    while(!b.end&&b.left.filter(Boolean).length>1)b=fire(b,f,surge(b),0)
    assert.equal(b.left.filter(Boolean).length,1)
    const j=surge(b)
    for(const tool of [0,1,2,3,4]){
      const next=forecast(b,f,j,tool)
      assert.equal(lee(b,tool),-1)
      assert.equal(pearlAt(b),-1)
      assert.equal(next.sheltered,false)
      assert.equal(next.pearl,false)
      assert.equal(next.damage.filter(Boolean).length,1)
    }
  }
})
test('V0.38.1 风眼引火灯的三处伤害与下一回合余量一致，灭灯时无避风盾',()=>{
  const a=lessonBoard(10),b=fire(a,0,surge(a),0)
  assert.equal(lee(b,0),-1)
  const j=lee(b,3)
  assert.ok(j>=0)
  for(const target of [0,1,2]){
    const preview=forecast(b,0,target,3),after=fire(b,0,target,3)
    assert.equal(preview.sheltered,target===j)
    assert.equal(preview.damage.filter(Boolean).length,3)
    assert.deepEqual(b.left.map((v,k)=>v-preview.damage[k]),after.left)
    assert.equal(preview.total,preview.damage.reduce((sum,n)=>sum+n,0))
  }
})
