import assert from 'node:assert/strict'
import test from 'node:test'
import {at,nextBow,play,masters,flight,choose,flyArgs,finishFlight} from './v078-fixtures.mjs'
import {solution,runArrow,ringArgs} from './v077-fixtures.mjs'
import {ringView,validRing,wingFill,wingRank} from '../src/domain/starRing.ts'
import {valid,apply} from '../src/domain/game.ts'
import {command} from '../src/domain/model.ts'
import {archive,inspectArchive} from '../src/platform/archive.ts'

const source=masters(),start=nextBow(source).state,node='2-2'
const bank=g=>g.act('shoot',flyArgs(g.state,Number(g.state.activity.volley.draft.at(-1)),true))
function fire(g,miss=false){
 const v=flight(g.state)
 const c=command(g.state,'shoot',flyArgs(g.state,choose(v,miss)))
 g.act('shoot',c.args)
 assert.ok(!apply(g.state,c).ok)
 g.no('shoot',c.args)
 g.reload()
}
test('T179 一战六箭只有一份学习记录、帆纹与胜利，冠路与旧战完全一致',()=>{
 const g=play(start),s=start.study,route=solution(flight(start).track)
 const ordinary=play(start)
 ordinary.act('shoot',{family:start.activity.active,key:'star',action:3})
 assert.equal(s.history.length,source.study.history.length+1)
 for(let i=0;i<6;i++){
   fire(g)
   if(i<5){
     assert.equal(g.state.activity.volley.draft,route.slice(0,i+1))
     assert.deepEqual(at(g.state),at(start))
     assert.equal(g.state.activity.outcome,undefined)
     assert.deepEqual(g.state.study,s)
     assert.equal(g.state.activity.roundsDone,3)
   }
 }
 const actual=g.state
 assert.equal(actual.activity.outcome,'clear')
 assert.equal(actual.rev,start.rev+6)
 assert.deepEqual(actual.study,ordinary.state.study)
 assert.deepEqual(actual.growth,ordinary.state.growth)
 const {ring,...rest}=at(actual)
 assert.deepEqual(rest,at(ordinary.state))
 assert.equal(ring.crowns,1)
 assert.equal(ring.last,route)
 assert.deepEqual(ring.rush,{at:0,extra:5,plumes:6})
 assert.equal(at(actual).ring.sparks,6)
})
test('T180 首箭失误、连续失误、最后失误和全空，蓝羽不换冠',()=>{
 for(const bad of [[0],[0,1],[0,1,2],[0,1,2,3],[0,1,2,3,4],[0,1,2,3,4,5],[5]]){
   const g=play(start)
   for(let n=0;n<6;n++){
     const x=flight(g.state)
     assert.equal(x.bird!==undefined,n>bad[0])
     fire(g,bad.includes(n))
   }
   const r=at(g.state).ring,v=ringView(node,at(g.state),true)
   assert.equal(v.score,6-bad.length)
   assert.equal(v.lit.length,bad[0])
   assert.equal(r.sparks,bad[0])
   assert.equal(r.rush.plumes,v.score)
   assert.equal(r.crowns,0)
   assert.equal(r.chain,0)
   assert.equal(r.last,g.state.activity.volley.shot.flight)
   assert.ok(valid(g.state))
 }
})
test('T180 正确前缀走进死路，下一次落空即可追羽，保留已有星',()=>{
 const g=play(start)
 for(const d of '153')g.act('shoot',flyArgs(g.state,+d))
 assert.equal(flight(g.state).score,3)
 assert.equal(solution(flight(start).track,'153'),undefined)
 fire(g,true)
 assert.notEqual(flight(g.state).bird,undefined)
 const s=finishFlight(g)
 assert.equal(at(s).ring.crowns,0)
 assert.equal(at(s).ring.sparks,3)
 assert.equal(at(s).ring.rush.plumes,5)
})
test('T181 所有命中长翅，银翼不代替连冠，六图重新积羽不掉收藏',()=>{
 assert.deepEqual([0,1,2,3,4,5,6].map(wingRank),['星羽','星羽','星羽','铜翼','铜翼','银翼','极光冠'])
 let s=source,sum=0
 for(let i=0;i<9;i++){
   const fail=i===2?[5]:[]
   s=finishFlight(nextBow(s),fail);sum+=6-fail.length
   const r=at(s).ring
   assert.equal(r.rush.plumes,sum)
   assert.equal(r.chain,i<2?i+1:i-2)
   assert.equal(r.best,Math.max(Math.min(i+1,2),i-2))
   assert.equal(r.crowns,i<2?i+1:i)
   assert.equal(r.rush.extra,(i+1)*5)
   assert.ok(valid(s))
 }
 for(let i=0;i<6;i++){
   assert.deepEqual(wingFill(i*6+5,i),{total:0,lit:5})
   assert.deepEqual(wingFill(36+i*6,i),{total:1,lit:6})
   assert.deepEqual(wingFill(72,i),{total:2,lit:6})
 }
})
test('T182 收帆在每个位置均可续，回港和读档不换落点，分段不刷羽',()=>{
 for(let i=1;i<=5;i++){
   const g=play(start)
   for(let n=0;n<i;n++)fire(g,n===0)
   const v=flight(g.state)
   g.no('restart')
   g.act('harbor');g.reload();g.act('resume')
   assert.deepEqual(flight(g.state),v)
   const old=g.state
   bank(g);g.reload()
   const log=at(g.state).ring
   assert.equal(log.line,v.line)
   assert.equal(log.rush.plumes,i-1)
   assert.equal(log.rush.extra,i-1)
   g.no('shoot',flyArgs(old,+v.line.at(-1),true))
   const h=nextBow(g.state)
   assert.equal(flight(h.state).bird,v.bird)
   assert.deepEqual(flight(h.state).used,v.used)
   h.no('shoot',ringArgs(h.state,choose(v)))
   const final=finishFlight(h)
   assert.equal(at(final).ring.rush.plumes,5)
   assert.equal(at(final).ring.rush.extra,4)
   assert.equal(at(final).ring.last,at(finishFlight(play(start),[0])).ring.last)
 }
})
test('T182 旧档一至五箭逐个接入，旧冠、旧收获、旧箭不能重复给羽',()=>{
 let s=source
 for(let i=0;i<6;i++){
   const legacy=inspectArchive(archive(s).replace('"version":"1.0.0-rc.1"','"version":"0.77.0"'),s.mode)
   const current=finishFlight(nextBow(legacy)),r=at(current).ring
   assert.equal(r.crowns,1)
   assert.deepEqual(r.rush,{at:i,extra:5-i,plumes:6-i})
   s=runArrow(nextBow(s))
 }
 const g=nextBow(s)
 const before=ringView(node,at(g.state),true)
 fire(g);bank(g)
 const result=ringView(node,at(g.state),true)
 assert.deepEqual(result.landings,before.landings)
 assert.equal(result.log.rush.at,6)
 assert.equal(result.log.crowns,1)
 assert.equal(result.log.rush.plumes,1)
 const missed=nextBow(runArrow(play(start),choose(flight(start),true)))
 assert.notEqual(flight(missed.state).bird,undefined)
 assert.equal(at(finishFlight(missed)).ring.rush.plumes,5)
})
test('T182 拒绝无资格、提前领奖、重复伙伴、错位回调、篡改航迹与回执',()=>{
 const g=play(start),v=flight(start),d=choose(v),ok=flyArgs(start,d)
 for(const bad of [{attempt:5},{attempt:0.2},{option:'dock78'},{action:4},{key:'x'},{family:'x'},{option:'ring77'},{extra:true},{area:3}])g.no('shoot',{...ok,...bad})
 fire(g)
 const current=g.state
 const slot=flyArgs(current,d)
 g.no('shoot',slot);g.no('shoot',ringArgs(current,d))
 g.no('shoot',{family:current.activity.active,key:'star',action:3})
 g.no('shoot',flyArgs(current,d^1,true))
 for(const draft of [null,'','00','9','152350','5xx',21,{}]){
   const s=structuredClone(current);s.activity.volley.draft=draft
   assert.equal(valid(s),false,String(draft))
 }
 const done=finishFlight(g)
 for(const edit of [s=>at(s).ring.rush.plumes++,s=>at(s).ring.rush.extra++,s=>at(s).ring.rush.at++,
    s=>delete at(s).ring.rush,s=>s.activity.volley.shot.flight='152351',
    s=>s.voyage.pennants[node].volley.shot.flight='002123',s=>s.activity.volley.draft='1']){
   const s=structuredClone(done)
   edit(s)
   assert.equal(valid(s),false,String(edit))
 }
 for(const value of [null,{},{extra:1,at:0,plumes:7},{extra:5,at:0,plumes:5},{extra:6,at:0,plumes:6}]){
   const x=structuredClone(at(done));x.ring.rush=value
   assert.equal(validRing(x,node),false)
 }
})
