import assert from 'node:assert/strict'
import test from 'node:test'
import {animated,carry,PaintClock} from '../src/ui/pacing.ts'
import {present,type Frame} from '../src/ui/model.ts'
import {initial} from '../src/domain/model.ts'

test('动作调度在不同刷新频率下保持节奏，待机降频，强制重绘和时钟回拨立即生效',()=>{
  for(const hz of [60,90,120,144]){
    for(const active of [false,true]){
      const clock=new PaintClock()
      let n=0
      for(let j=0;j<hz*3;j++)if(clock.paint(Math.round(j*1000/hz),false,active))n++
      assert.ok(Math.abs(n-(active?180:90))<=1,hz+' Hz '+active+' '+n)
      assert.ok(clock.paint(3000,true,active))
      assert.ok(clock.paint(3001,true,active))
      assert.ok(clock.paint(500,false,active))
    }
  }
})
test('慢绘制优先简化粒子，持续过载才降频，负载下降后恢复',()=>{
  const clock=new PaintClock()
  for(let j=0;j<5;j++)clock.sample(28)
  assert.equal(clock.lean,true)
  clock.paint(0,true,true)
  assert.equal(clock.paint(17,false,true),true)
  for(let j=0;j<6;j++)clock.sample(29)
  clock.paint(100,true,true)
  assert.equal(clock.paint(117,false,true),false)
  for(let j=0;j<36;j++)clock.sample(3)
  assert.equal(clock.lean,false)
  clock.paint(600,true,true)
  assert.equal(clock.paint(617,false,true),true)
})
test('余波只保存颜色、时刻与格挡标志，不重放命令，不跨场、跨题或跨减动',()=>{
  const model=present(initial('island','2026-12-25'))
  const current={...model,screen:'fight' as const,lighting:false,afterWin:false}
  const u={model:current,reduced:false,panel:'play',motion:{start:100,kind:'burst',damage:5,taken:2,heal:0}} as Frame
  const before=JSON.stringify(current)
  assert.equal(animated(u,234),true)
  u.tails=carry(u,current,274)
  assert.deepEqual(u.tails,[{at:274,guard:false,element:current.player.element}])
  for(let i=0;i<30;i++)u.tails=carry(u,current,280+i)
  assert.equal(u.tails?.length,2)
  assert.equal(carry(u,{...current,task:{} as NonNullable<Frame['model']['task']>},302),undefined)
  assert.equal(carry(u,{...current,screen:'map'},302),undefined)
  assert.deepEqual(carry(u,current,990),[])
  u.reduced=true
  assert.equal(carry(u,current,300),undefined)
  assert.equal(animated(u,301),false)
  assert.equal(JSON.stringify(current),before)
})
