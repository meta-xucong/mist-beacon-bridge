import test from 'node:test'
import assert from 'node:assert/strict'
import {normal,beats,use,readArg,clearObject,nodes} from './v076-fixtures.mjs'
import {play} from './seas-fixtures.mjs'
import {command} from '../src/domain/model.ts'
import {apply,valid} from '../src/domain/game.ts'
import {watch} from '../src/domain/pennants.ts'
import {needsChase} from '../src/domain/duel.ts'
import {watchReward} from '../src/domain/mentoring.ts'
import {forecast,example} from '../src/ui/portGuide.ts'
import {present} from '../src/ui/model.ts'
import {board,changeWatch,surge,pilotAllowed,fire,havens,gearFor,isBossPort} from '../src/domain/homeward.ts'
import {archive,inspectArchive} from '../src/platform/archive.ts'

function opening(node){
 const g=normal(node,undefined,'coast991')
 for(const pair of beats(g.state.activity))use(g,...pair)
 return g
}
test('同档双手配合多消雾，招式预告和实际一致。旧档、回读与错误版本分开',()=>{
 let cases=0
 for(const node of nodes){
  const g=normal(node,undefined,'coast991'),a=g.state.activity
  if(!watch(a))continue
  const old=normal(node),m=a.reef??a.sea
  assert.equal(m.rival.relay,true)
  const missing=structuredClone(g.state)
  delete (missing.activity.reef??missing.activity.sea).rival.relay
  assert.equal(valid(missing),false)
  assert.equal((old.state.activity.reef??old.state.activity.sea).rival.relay,undefined)
  const broken=structuredClone(g.state)
  ;(broken.activity.reef??broken.activity.sea).rival.relay=1
  assert.equal(valid(broken),false)
  const plan=beats(a)
  for(const game of [old,g]){
   use(game,...plan[0])
   const [id,skill]=plan[1]
   const view=present(game.state),i=game.state.activity.party.indexOf(id)
   const hit=view.swaps[i].find(o=>o.skill===skill)
   assert.equal(hit.cover,game===g)
   use(game,id,skill)
   assert.equal(game.state.activity.health,hit.health)
   assert.ok(game.state.activity.fog>0)
   game.reload()
  }
  assert.equal(g.state.study.history.length,old.state.study.history.length)
  assert.ok(g.state.activity.fog<=old.state.activity.fog,node)
  const retry=play(g.state),f=watch(g.state.activity).back
  retry.act('switch',{family:f})
  const act=readArg(retry.state.activity)
  retry.no('attack',{...act,option:'3'})
  const c=command(retry.state,'attack',act)
  retry.act('attack',act)
  assert.equal(apply(retry.state,c).ok,false)
  clearObject(retry)
  assert.ok(retry.state.activity.volley.held)
  assert.ok(valid(inspectArchive(archive(retry.state),retry.state.mode)))
  assert.ok(valid(inspectArchive(archive(old.state).replace('"version":"0.99.13"','"version":"0.99.0"'),old.state.mode)))
  ++cases
 }
 assert.ok(cases>=15)
})
test('单人应对重复招式时换人能立即收尾，不换可以免费追回，实际出手才计数',()=>{
 let quick=0,follow=0
 for(const node of nodes){
  const g=normal(node,undefined,'coast991'),a=g.state.activity
  if(!watch(a))continue
  const f=a.active
  use(g,f,'light');use(g,f,'light')
  const before=g.state,b=before.activity,q=before.study.history.length
  const chase=needsChase(b,f)
  if(chase){
   const alt=play(before),other=b.party.find(x=>!needsChase(b,x))
   alt.act('switch',{family:other})
   assert.equal(needsChase(alt.state.activity,other),false)
   alt.act('attack',readArg(alt.state.activity));clearObject(alt)
   assert.ok(alt.state.activity.volley?.held)
   assert.equal(alt.state.study.history.length,q)
  }
  g.act('attack',readArg(b));clearObject(g)
  assert.ok(g.state.activity.health>=b.health)
  assert.equal(!!g.state.activity.volley?.held,!chase)
  if(chase){
   ++follow
   g.reload()
   g.no('attack',readArg(g.state.activity,'guard'))
   g.act('attack',readArg(g.state.activity,'light'));clearObject(g)
  }else ++quick
  assert.ok(g.state.activity.volley.held)
  assert.equal(g.state.study.history.length,q)
 }
 assert.ok(quick&&follow)
})
test('带练预演、接双箭、过期回调与实得成长严格分开',()=>{
 const g=opening('3-3'),before=g.state,plan=watchReward(before,true)
 assert.ok(plan)
 assert.equal(present(before).reply.direct,true)
 const other=play(before)
 other.act('switch',{family:watch(before.activity).back})
 assert.ok(present(other.state).lines)
 other.no('attack',readArg(before.activity))
 other.act('attack',readArg(other.state.activity))
 assert.equal(watchReward(other.state),undefined)
 g.act('attack',readArg(before.activity));clearObject(g)
 assert.deepEqual(plan,watchReward(g.state))
 const shot={family:plan.mentor,key:'star',action:3,option:'watch80',point:plan.target}
 g.no('shoot',{...shot,point:plan.mentor})
 const prior=present(g.state).roster.find(p=>p.id===plan.target).growth.wins
 g.act('shoot',shot)
 g.no('shoot',shot)
 g.reload()
 assert.equal(present(g.state).roster.find(p=>p.id===plan.target).growth.wins,prior+1)
})
test('十一港的同一前缀预演等于实战。挡浪会回击一次，换手、道具、破晶与旧航程不受罚',()=>{
 let total=0,reviews=0
 for(let i=0;i<havens.length;i++){
  const run={edition:33,helm:3,swell:true,aid:0,log:''}
  const old={edition:33,helm:3,aid:0,log:''}
  let spills=0,f=1,b=board(i,run)
  while(!b.end&&b.step<32){
   if(changeWatch(b,run)||b.step===2)f=[0,1,2,3,4,5,6,7,8,9].find(k=>k!==b.previous&&pilotAllowed(b,run,k))
   const j=surge(b),hit=forecast(b,f,j,0)
   const after=fire(b,f,j,0)
   assert.equal(b.hearts+hit.hearts,after.hearts)
   if(hit.spill){
    assert.equal(hit.hurt,true)
    assert.equal(b.hearts,3)
    assert.ok(hit.damage[j]<b.left[j])
    assert.equal(forecast(b,(f+1)%10,j,0).hurt,false)
    assert.equal(forecast(b,f,j,gearFor(i)[0]).hurt,false)
    assert.equal(forecast({...b,hearts:1},f,j,0).hurt,false)
    assert.equal(forecast({...b,ward:true},f,j,0).hurt,false)
    spills++
   }
   run.log+=''+f+j+'0'
   b=board(i,run)
   assert.deepEqual(b,after)
  }
  total+=spills
  assert.ok(b.won&&spills<=1)
  old.log=run.log
  assert.equal(board(i,old).hearts,3)
  assert.equal(board(i,{...run,swell:false}),undefined)
  assert.equal(board(i,{...run,helm:2}),undefined)
  if(!isBossPort(i)){
   const saved=structuredClone(run)
   const r=example(i,run,24,b.hearts<3?1:2,undefined,undefined,true)
   assert.ok(r?.routes?.length)
   for(const a of r.routes){
    const log=run.log.slice(0,r.before.step*3)+a.f+a.target+a.tool
    assert.deepEqual(board(i,{...run,log}),a.after)
   }
   assert.deepEqual(saved,run)
   reviews++
  }
 }
 assert.equal(reviews,9);assert.ok(total>=3)
})

test('不能用固定的轻守或守轻顺序替代所有换人，误选后不锁死',()=>{
 for(const order of [['light','guard'],['guard','light']]){
  let clean=0,slow=0
  for(const node of nodes){
   const g=normal(node,undefined,'coast991'),f=g.state.activity.active
   if(!watch(g.state.activity))continue
   for(const k of order)use(g,f,k)
   const a=g.state.activity,model=present(g.state)
   assert.ok(!model.reply.echo&&model.reply.direct)
   const alternatives=a.party.filter(k=>!model.chasing.includes(k))
   assert.ok(alternatives.length)
   for(const id of a.party){
    const choice=play(g.state)
    if(id!==f)choice.act('switch',{family:id})
    const hit=readArg(choice.state.activity)
    choice.act('attack',hit);clearObject(choice)
    assert.equal(!!choice.state.activity.volley?.held,alternatives.includes(id))
    if(!choice.state.activity.volley?.held){
      choice.act('attack',readArg(choice.state.activity,'light'))
      clearObject(choice)
      assert.ok(choice.state.activity.volley.held)
    }
    assert.equal(choice.state.study.history.length,g.state.study.history.length)
    if(id===f)alternatives.includes(f)?clean++:slow++
   }
  }
  assert.ok(clean&&slow)
 }
})
