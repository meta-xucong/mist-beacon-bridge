import {test} from 'node:test'
import assert from 'node:assert/strict'
import {play,voyage14} from './seas-fixtures.mjs'
import {present} from '../src/ui/model.ts'
import {offshore} from '../src/ui/plot.ts'
import {openingMoves} from '../src/ui/lesson.ts'
import {lessonBoard} from '../src/ui/tideLesson.ts'
import {objects} from '../src/domain/reef.ts'
import {aim,fire,lee,pearlAt,source,surge,tow} from '../src/domain/homeward.ts'
import {questions,score,series,verifyTable} from '../scripts/clarity-score.mjs'

function example(){
  return {id:'test',name:'边界测试',observations:'合成数据仅供测试',
    gates:{wrongMove:true,save:true,stuck:true,double:true},
    checks:questions.map(([k])=>[k,'11111'])}
}
test('V0.38 评分拒绝被改的表格、缺项、重复、偷加权重、未检查的阻断条件和越界分值',()=>{
  assert.equal(questions.length,20)
  assert.throws(()=>verifyTable(questions.slice().reverse()))
  assert.throws(()=>series([example(),example()]))
  for(const change of [
    r=>r.checks.pop(),r=>r.checks[1]=r.checks[0],r=>r.checks[1][1]='21111',
    r=>r.checks[0][1]=11111,r=>r.checks[0][1]='11',r=>r.checks[0][1]='111111',
    r=>r.weight=50,r=>r.gates.double=1,r=>delete r.gates.save,r=>r.observations=''
  ]){
    const r=example()
    change(r)
    assert.throws(()=>score(r))
  }
})
test('V0.38 两域单独超过 90、逐组至少 4 项、四项红线均通过，缺一不可',()=>{
  const r=example()
  for(let j=0;j<5;j++)r.checks[j][1]='01111'
  assert.deepEqual([score(r).story,score(r).game,score(r).total,score(r).ok],[90,100,95,false])
  r.checks[0][1]='11111'
  assert.equal(score(r).ok,true)
  r.checks[10][1]='00111'
  assert.equal(score(r).ok,false)
  for(const key of Object.keys(r.gates)){
    const b=example()
    b.gates[key]=false
    assert.equal(score(b).ok,false)
  }
})
test('V0.38 三种初始伙伴照出发图解开四个机关，换岛后按图拿回邮船与火种。读档不多结算',()=>{
  for(const family of ['F01','F02','F03']){
    const saved=new Map()
    voyage14(family,true,(k,s)=>saved.set(k,s))
    for(const a of [1,2,3])for(let i=a===1?2:1;i<=5;i++){
      const node=a+'-'+i,from=saved.get('story-'+node)
      const path=openingMoves(present(from)),game=play(from)
      game.act('land')
      assert.ok(path.length>0,node)
      for(const skill of path){
        const before=present(game.state)
        if(before.reef&&!before.reef.left){game.act('charge');game.pick()}
        game.act('attack',{skill})
        if(game.state.activity.issued)game.pick()
        game.reload()
      }
      const m=present(game.state)
      if(a===1){
        const key=objects[node][0]
        assert.equal(m.reef.ready,key,node+' '+family)
        game.act('secure',{key});game.no('secure',{key})
        game.reload()
        assert.equal(present(game.state).reef.done,1)
      }else assert.equal(m.sea.boats,2,node+' '+family)
    }
  }
})
test('V0.38 全部港口从真实开局演练，锤珠挡浪、撞浪、避风、熄灯与恢复有对应结果',()=>{
  for(let i=0;i<11;i++){
    const b=lessonBoard(i)
    assert.equal(b.wave,Number(i===4||i===10))
    assert.equal(b.end,false)
    if(!b.wave)assert.deepEqual(b,source(i,0,33))
  }
  const story=offshore({homeward:{ports:{0:{}}}},4).flat().join('')
  assert.match(story,/两波.*每波解三根绳.*第二波.*拖船绳/)
  const a=lessonBoard(0),j=pearlAt(a)
  assert.notEqual(j,surge(a))
  assert.equal(aim(a,0,j,1).damage[surge(a)],2)
  assert.equal(fire(a,0,j,1).pearls,1)
  const b=lessonBoard(4),rope=tow(b)
  assert.notEqual(rope,surge(b))
  assert.equal(aim(b,0,rope,0).release,true)
  assert.ok(aim(b,0,rope,0).damage[surge(b)]>0)
  assert.equal(tow(fire(b,0,rope,0)),-1)
  const c=lessonBoard(10),lane=lee(c,0)
  assert.ok(lane>=0)
  assert.equal(aim(c,0,lane,0).sheltered,true)
  assert.equal(aim(c,0,lane,0).hurt,false)
  const off=fire(c,0,surge(c),0)
  assert.equal(lee(off,0),-1)
  assert.ok(lee(off,3)>=0)
  assert.ok(lee(fire(off,0,surge(off),0),0)>=0)
})
