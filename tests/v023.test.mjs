import {test} from 'node:test'
import assert from 'node:assert/strict'
import {pullDistance,releasePull} from '../src/ui/pull.ts'
import {earned,forecast,lastCast,nextPort,spentTool,example} from '../src/ui/portGuide.ts'
import {aim,source,board,stars,surge,fire,emptyRoute,gearFor,havens,familyId,goal,catchGoal} from '../src/domain/homeward.ts'
import {planStars} from './tide-strategy.mjs'
import {archive,inspectArchive} from '../src/platform/archive.ts'
import {play,voyage14} from './seas-fixtures.mjs'

function follow(i,aid=0){
  const run={aid,log:''}
  let state=source(i,aid)
  while(!state.end){
    run.log+='1'+surge(state)+'0'
    state=board(i,run)
  }
  return run
}

test('拉环从轻点到 158 连续有效，移出、上推、反向松手和异常坐标取消',()=>{
  for(let k=0;k<=158;k+=.5)assert.notEqual(releasePull(k,0,k,true,k<36),null,String(k))
  for(const [peak,x,y,inside] of [[0,70,42,true],[55,0,0,true],[0,0,159,true],[0,0,24,false],[0,0,-20,true],[0,NaN,11,true],[0,Infinity,45,true]]){
    assert.equal(pullDistance(peak,x,y,inside),null)
    assert.equal(releasePull(peak,x,y,inside,true),null)
  }
  assert.equal(releasePull(0,46,15,true,false),null)
  assert.equal(releasePull(0,0,0,true,false),null)
  assert.equal(releasePull(0,0,24,true,true),24/46)
})
test('仅推荐已开港。早试后可回主线，旧赛道解锁、未完成和夺冠各自处理',()=>{
  const v=emptyRoute()
  assert.equal(nextPort(v,5,false),undefined)
  for(let i=0;i<4;i++){
    const total=6*(i+1)
    assert.equal(nextPort(v,total,false),i)
    v.ports[i]={best:follow(i),run:follow(i)}
    if(i<3)assert.equal(nextPort(v,total,false),undefined)
  }
  assert.equal(nextPort(v,24,false),4)
  v.ports[5]={run:{aid:0,log:'100'}}
  assert.equal(nextPort(v,24,true),5)
  assert.equal(nextPort(v,24,false),4)
  for(let i=4;i<11;i++){
    const solution=planStars(i,3,['F01'])
    v.ports[i]={best:{aid:3,edition:24,log:solution.map(c=>''+c.f+c.j+c.relic).join('')}}
  }
  assert.equal(nextPort(v,24,false),undefined)
  v.ports[1].run={aid:0,log:'100'}
  assert.equal(nextPort(v,24,false),1)
})
test('映月镜 3+4 与实际分伤一致，换波归还工具，回放保留旧晶',()=>{
  const r={aid:3,log:'212'},b=source(4,3)
  const hit=forecast(b,2,1,2)
  assert.deepEqual(hit.damage,[0,3,4])
  assert.equal(hit.total,7)
  assert.match(hit.label,/中3，右4，共7/)
  assert.equal(spentTool(board(4,r),r.log),2)
  assert.deepEqual(board(4,r).left,[3,0,0])
  r.log+='000100'
  const next=board(4,r)
  assert.equal(next.wave,1)
  assert.equal(spentTool(next,r.log),0)
  assert.deepEqual(lastCast(4,r).before.left,[1,0,0])
  assert.deepEqual(lastCast(4,r).damage,[1,0,0])
})
test('三颗星按规则逐颗点亮，缺心与超步可以各自发生',()=>{
  for(const i of havens.keys())for(const won of [false,true])for(const hearts of [1,2,3])for(const extra of [-1,0,1])for(const pearls of [0,1,2]){
    const b={...source(i,0),end:true,won,hearts,step:goal(i)+extra,pearls}
    assert.deepEqual(earned(b),[won,won&&hearts===3,won&&extra<=0&&pearls===catchGoal(i)])
    assert.equal(earned(b).filter(Boolean).length,stars(b))
  }
  const r=follow(10),key=JSON.stringify(r)
  assert.equal(board(10,r).step,28)
  assert.deepEqual(earned(board(10,r)),[true,true,false])
  const card=example(10,r,24,2)
  assert.ok(card.alternative.hit.pearl)
  // Try the illustrated play once per wave, still using the same companion and no helpers.
  const {target,tool}=card.alternative
  assert.deepEqual([card.before.step,target,tool],[1,2,3])
  let retry=source(10,0,22)
  while(!retry.end){
    const take=retry.turn===card.before.turn
    retry=fire(retry,1,take?target:surge(retry),take?tool:0)
  }
  assert.deepEqual([retry.step,retry.pearls,retry.hearts,stars(retry)],[21,2,3,2])
  assert.equal(card.before.spent&&!!card.alternative.tool,false)
  assert.equal(JSON.stringify(r),key)
  assert.equal(example(10,r,24,1),undefined)
  assert.equal(example(10,{aid:0,log:r.log+'100'},24,2),undefined)
})
test('回春抵消受击，超步且无更好的单招时回放真实的第 3、4 招',()=>{
  const b={...source(0,0),hearts:2}
  const hit=forecast(b,1,1,0)
  assert.ok(hit.heal&&hit.hurt)
  assert.equal(hit.hearts,0)
  assert.match(hit.label,/抵消/)
  const run={aid:0,log:'101110120120'}
  const pair=example(0,run,6,2)
  assert.ok(!pair.alternative)
  assert.equal(pair.actual.after.step,3)
  assert.deepEqual(pair.extra.before,pair.actual.after)
  assert.deepEqual(pair.extra.actual.after,board(0,run))
  assert.deepEqual(pair.extra.before.left,[0,0,1])
})
test('十家族各晶各工具逐手核算，包括免伤、单晶、护盾和治疗',()=>{
  let tested=0,ward=false,healed=false
  for(const i of havens.keys())for(const aid of [0,3]){
    let b=source(i,aid)
    while(!b.end){
      for(let f=0;f<10;f++)for(const gear of [0,...gearFor(i)])for(let j=0;j<3;j++)if(b.left[j]){
        const state={...b,hearts:2},p=forecast(state,f,j,gear),after=fire(state,f,j,gear)
        const expected=aim(state,f,j,gear)
        assert.deepEqual(p.damage,expected.damage)
        if(after.wave===state.wave)assert.deepEqual(state.left.map((v,k)=>v-after.left[k]),p.damage)
        assert.equal(after.pearls-state.pearls,Number(p.pearl))
        assert.equal(after.hearts-2,p.hearts)
        assert.equal(p.hearts,Number(p.heal)-Number(p.hurt))
        assert.equal(state.ward&&!after.ward,p.ward)
        if(p.ward)ward=true
        if(p.heal)healed=true
        tested++
      }
      b=fire(b,1,surge(b),0)
    }
  }
  assert.ok(tested>10000&&healed&&ward)
})
test('复盘只读，旧档可导入，重开保留最佳，旧步号和重复终击均拒绝',()=>{
  let fresh
  voyage14('F02',false,(id,s)=>{if(id==='map-2-1')fresh=s})
  const g=play(fresh)
  const dump=archive(g.state)
  assert.equal(JSON.parse(dump).version,'1.0.0-rc.1')
  for(const version of ['0.20.0','0.21.0','0.22.0','0.23.0','0.24.0','0.25.0','0.26.0','0.27.0','0.28.0','0.29.0','0.30.0','0.31.0','0.32.0','0.33.0','0.34.0','0.35.0','0.36.0','0.37.0','0.38.0','0.38.1','0.39.0','0.40.0','0.41.0','0.42.0','0.43.0','0.44.0','0.45.0','0.46.0','0.47.0','0.48.0','0.49.0','0.49.1','0.50.0','0.51.0','0.52.0','0.52.1','0.53.0']){
    assert.ok(inspectArchive(JSON.stringify({...JSON.parse(dump),version}),'island'))
  }
  const path=follow(0)
  for(let i=0;i<path.log.length;i+=3){
    const a={key:'cast',area:0,action:i/3,family:familyId(1),option:path.log.slice(i+1,i+3)}
    g.act('expedition',a);g.no('expedition',a)
  }
  const before=structuredClone(g.state),p=before.voyage.homeward.ports[0]
  for(let j=0;j<3;j++)assert.ok(example(0,g.state.voyage.homeward.ports[0].run,6,2))
  assert.deepEqual(g.state,before)
  g.act('expedition',{key:'retry',area:0,action:p.run.log.length/3})
  g.no('expedition',{key:'retry',area:0,action:0})
  g.reload()
  assert.deepEqual(g.state.voyage.homeward.ports[0].best,p.best)
  assert.deepEqual(g.state.study,fresh.study)
  assert.deepEqual(g.state.growth,fresh.growth)
})
