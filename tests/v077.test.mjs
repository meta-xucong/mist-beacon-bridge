import test from 'node:test'
import assert from 'node:assert/strict'
import {fullColour,ringTrack,ringView,validRing,traceRing,nextRing,spent} from '../src/domain/starRing.ts'
import {validSail} from '../src/domain/starSail.ts'
import {ringOffer} from '../src/domain/starBow.ts'
import {apply,valid} from '../src/domain/game.ts'
import {command} from '../src/domain/model.ts'
import {archive,inspectArchive} from '../src/platform/archive.ts'
import {drills,needsPractice} from '../src/domain/companions.ts'
import {nativePath} from '../src/domain/relay.ts'
import {present} from '../src/ui/model.ts'
import {album} from './v025-fixtures.mjs'
import {circuit} from '../src/domain/prism.ts'
import {watch} from '../src/domain/pennants.ts'
import {normal,race,next,beats,use,readArg,nodes} from './v076-fixtures.mjs'
import {startFrom,travel,at,storyFrom} from './v076-crew.mjs'
import {play} from './seas-fixtures.mjs'
import {toBow,nextBow,solution,runArrow,ringArgs,lightAll} from './v077-fixtures.mjs'
const node='2-2',start=startFrom(album),five=travel(start,5),six=travel(five,1)
test('T175 蓝金开局按星数排序，战后起手和技能与卡片一致',()=>{
 const first=new Set()
 for(const stage of ['1-4','2-2','3-2','4-2']){
  let s=startFrom(album,stage)
  for(let i=0;i<5;i++){
   const g=next(s),m=present(g.state)
   assert.deepEqual(m.openings.map(o=>o.route),['blue','gold'])
   for(const [j,c] of m.openings.entries()){
     first.add(c.skill+'-'+j)
     const v=play(g.state)
     v.act('attack',{family:c.lead,skill:c.skill,key:'pair70',action:0})
     if(v.state.activity.issued)v.pick()
     const a=v.state.activity.turns[0]
     assert.deepEqual([a.active,a.skill],[c.lead,c.skill])
     assert.equal(present(v.state).race.gold,!!j)
   }
   s=race(g).state
  }
 }
 assert.equal(first.size,4)
})
test('T175 18 关蓝金两路换人不改变已看到的光路，只有正确伙伴能用双弦',()=>{
 for(const stage of nodes){
   const ready=startFrom(album,stage)
   for(const gold of [false,true]){
     const g=next(ready)
     const {back}=watch(g.state.activity)
     for(const pair of beats(g.state.activity,gold))use(g,...pair)
     const a=g.state.activity,old=readArg(a)
     const line=circuit(a,a.active)
     assert.ok(line&&!line.twin&&!line.third)
     assert.equal(line.crossings.length,gold?2:1)
     for(const actor of a.party){
       const x=circuit(a,actor)
       assert.deepEqual(x.exits,line.exits)
       assert.deepEqual(x.paths,line.paths)
       assert.equal(!!x.twin,gold&&actor===back)
       assert.equal(x.free,actor===back)
     }
     g.no('attack',{...old,key:'twin75',option:'01'})
     g.act('switch',{family:back})
     g.no('attack',old)
     g.reload()
     const move=readArg(g.state.activity)
     assert.equal(move.option[0],old.option)
     g.act('attack',move)
     g.no('attack',move)
     assert.equal(g.state.activity.turns[2].skill,line.paths[+old.option].skill)
   }
 }
})
test('T176 先收第六面，逐星收弓与原收弓题目、战果和原星图一致',()=>{
 const early=nextBow(five)
 assert.equal(ringOffer(early.state),undefined)
 early.no('shoot',ringArgs(early.state,0))
 let s=six
 const before=at(six)
 for(let i=0;i<3;i++){
   const g=nextBow(s),original=play(g.state)
   const {option,...rest}=ringArgs(g.state,solution(ringView(node,at(s)).track,at(s).ring?.line)[i])
   original.act('shoot',rest)
   s=runArrow(g)
   const {ring,...plain}=at(s),{ring:prior,...comparison}=at(original.state)
   assert.deepEqual(plain,comparison)
   assert.equal(s.study.history.length,original.state.study.history.length)
   assert.equal(s.study.history.length,six.study.history.length+i+1)
   assert.equal(s.growth.shells,six.growth.shells)
   assert.equal(ring.sparks,i+1)
   assert.equal(ring.line.length,(i+1)%3)
 }
 assert.equal(at(s).laps,before.laps+1)
 assert.equal(at(s).ring.short,1)
 assert.equal(at(s).ring.crowns,0)
 assert.equal(at(s).ring.last.length,3)
})
test('T176 普通收弓不动星盘，重开不改盘，已用席位换人后仍然已用',()=>{
 let s=runArrow(nextBow(six))
 const old=at(s).ring
 const q=storyFrom(s),index=Number(old.line[0])>>1
 q.act('exchange',{node,key:q.state.growth.squad[index],family:Object.keys(q.state.growth.families).find(id=>!q.state.growth.squad.includes(id)),option:'sky76'})
 const g=normal(node,q.state)
 const m=present(g.state).race.weave
 toBow(g,!m.board.filled.includes(m.board.gold))
 assert.deepEqual(ringOffer(g.state).ring,old)
 g.no('shoot',ringArgs(g.state,index*2))
 g.act('shoot',{key:'star',family:g.state.activity.active,action:3})
 assert.deepEqual(at(g.state).ring,old)
 const a=nextBow(g.state)
 a.act('restart')
 assert.deepEqual(present(a.state).race.weave.start.ring,old)
})
test('T176 合法换位与转向，短盘、长盘真解及错误选择，任意一组三箭限用一次',()=>{
 for(const long of [false,true])for(let j=0;j<90;j++){
   const t=ringTrack(node,j,long),line=solution(t)
   assert.equal(line.length,t.size)
   assert.equal(traceRing(t,line).lit.length,t.size)
   assert.equal(new Set(t.marks).size,t.size)
   assert.deepEqual(spent(line),[])
   assert.ok(!t.marks.includes(t.start))
 }
})
test('T177 全彩需 18 颗，短盘未完先走完，下一盘升级',()=>{
 let s=structuredClone(at(six))
 const k=nextRing(node,s,s,0)
 s.ring=k
 s.sky.album='abc'.repeat(5)+'abC'
 assert.equal(fullColour(s),false)
 s.sky.album=s.sky.album.toLowerCase()
 assert.equal(fullColour(s),true)
 assert.equal(ringView(node,s).track.size,3)
 for(const d of [2,4])s.ring=nextRing(node,s,s,d)
 assert.equal(ringView(node,s).track.size,6)
 assert.equal(ringView(node,s,true).track.size,3)
})
test('T177 全彩后六次连续夺冠，错过一轮不掉收藏，下一巡可继续',()=>{
 const g=play(album)
 g.act('crew')
 for(const id of Object.keys(g.state.growth.families)){
   if(needsPractice(g.state,id))for(const key of drills[id])g.act('rehearse',{family:id,key})
   for(let action=g.state.growth.families[id];action<3;action++)g.act('evolve',{family:id,action,key:'aboard',option:nativePath(id)})
 }
 g.act('harbor')
 let s=lightAll(travel(startFrom(g.state),6))
 const picture=at(s).sky.album,bank=s.growth.shells,records=new Set()
 assert.equal(picture.length,18)
 for(let n=0;n<8;n++){
   const v=ringView(node,at(s)),t=v.track
   assert.equal(t.size,6)
   records.add(JSON.stringify(t))
   const miss=['024024','135135','420420','531531'].find(k=>traceRing(t,k).lit.length<6)
   const path=n===6?miss:solution(t)
   for(const d of path)s=runArrow(nextBow(s),Number(d))
   const k=at(s).ring
   assert.equal(k.crowns,n<6?n+1:n)
   assert.equal(k.chain,n<6?n+1:n-6)
   assert.equal(k.best,Math.min(6,n+1))
   assert.equal(k.last,path)
   assert.equal(s.growth.shells,bank)
   assert.equal(at(s).sky.album,picture)
   assert.ok(valid(s))
 }
 assert.equal(records.size,8)
})
test('T178 旧档、重复命令、多余参数和无效席位',()=>{
 const old=inspectArchive(archive(six).replace('"version":"1.0.0-rc.1"','"version":"0.76.0"'),six.mode)
 assert.deepEqual(at(old),at(six))
 const g=nextBow(old),prev=g.state
 const ok=ringArgs(prev,0)
 for(const change of [{option:'ring'},{family:'F91'},{key:'right'},{option:true},{area:3},{action:4},{extra:true}])g.no('shoot',{...ok,...change})
 const cmd=command(prev,'shoot',ok)
 const s=runArrow(g,0)
 assert.equal(apply(s,cmd).ok,false)
 assert.deepEqual(at(inspectArchive(archive(s),s.mode)),at(s))
 const next=nextBow(s)
 for(const d of [0,1])next.no('shoot',ringArgs(next.state,d))
 for(const digit of [0,1,-1,6,1.5,NaN])assert.equal(nextRing(node,at(s),at(s),digit),undefined)
})
test('T178 篡改航迹、领奖回执、方向和星数均拒绝',()=>{
 const s=runArrow(nextBow(six))
 for(const edit of [
   x=>at(x).ring.line='00',x=>at(x).ring.line='9',x=>at(x).ring.line='',x=>at(x).ring.sparks=6,
   x=>at(x).ring.crowns=1,x=>at(x).ring.long=true,x=>at(x).ring.rounds=-1,x=>at(x).ring.last='abc',
   x=>delete x.voyage.pennants[node].volley,x=>delete at(x).ring,
   x=>x.voyage.pennants[node].volley.shot.key='bad',x=>x.voyage.pennants[node].volley.shot.family='F88',
   x=>x.voyage.pennants[node].volley.extra=true
 ]){
   const a=structuredClone(s);edit(a)
   assert.equal(valid(a),false,String(edit))
 }
 assert.equal(validRing({...at(s),ring:null},node),false)
 assert.equal(validSail(at(s),s.voyage.rivals[node].race.legs),true)
})
