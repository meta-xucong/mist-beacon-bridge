import test from 'node:test'
import assert from 'node:assert/strict'
import {champ} from './v025-fixtures.mjs'
import {play} from './seas-fixtures.mjs'
import {command} from '../src/domain/model.ts'
import {apply,valid} from '../src/domain/game.ts'
import {archive,inspectArchive} from '../src/platform/archive.ts'
import {milestones} from '../src/domain/achievements.ts'
import {tideId,portOf,course,stroke,tide,keepsakes,grade,startTide,trick,pace,validTides} from '../src/domain/tides.ts'
import {decide,options,pilots,solve} from './v058-pilot.mjs'
import {startAt,input,voyage,sail} from './v059-pilot.mjs'
import {goldRun,plan} from './v060-pilot.mjs'

const row=(s,i=0)=>s.voyage.tides?.ports?.[i]
const book=s=>keepsakes(s).stars
const gold=startAt().state
const tryAgain=(s,i=0,k=0)=>{
 const best=row(s,i).best[k]
 return {key:'polish',area:i,attempt:best.q,action:best.log.length/2}
}
const cast=(g,q,log,from=0,to=log.length)=>{
 for(let n=from;n<to;n+=2)g.act('tide',input(q,n/2,log[n],log[n+1]))
}
test('V0.60 同局比对旧打法、避开碎冠、提前规划与跟浪；没有改变任何伤害、心、潮向或星星',()=>{
 const m={played:0,old:0,greedy:0,visible:0,planned:0,solo:0,simultaneous:0,side:0,unlit:0}
 for(let i=0;i<11;i++)for(let n=0;n<162;n++){
   const q=tideId(i,n),target=goldRun(q)
   assert.ok(target,'missing plan '+q)
   assert.equal(grade(tide(i,{q,v:60,log:target.log})),3)
   let lights=0,closes=0,b=startTide(q)
   for(let j=0;j<target.log.length;j+=2){
     const hit=stroke(b,+target.log[j],+target.log[j+1])
     if(hit.lit)lights++
     if(hit.closing){
       closes++
       assert.equal(b.left[b.crown],1)
       if(hit.damage.filter(Boolean).length>1)m.simultaneous++
     }
     b=hit.next
   }
   assert.equal(lights,i===4||i===10?2:1)
   assert.equal(closes,lights)
   m.planned++
   if(n<27)continue
   const strategy=solve(q)
   const v=tide(i,{q,v:60,log:strategy.log})
   const old=tide(i,{q,log:strategy.log})
   for(const k of ['hearts','step','ward','hits','relay','won','wave','pilots','left','flow'])assert.deepEqual(v[k],old[k])
   let guard=startTide(q)
   while(!guard.end)guard=decide(guard,pilots,true).next
   const single=tide(i,{q,v:60,log:solve(q,'surf',[0]).log})
   assert.ok(single.won&&single.hearts===3&&grade(single)<3)
   m.solo++;m.played++
   m.old+=+(grade(old)===3);m.greedy+=+(grade(v)===3);m.visible+=+(grade(guard)===3)
   m.unlit+=+v.skipped
   if(v.broken){
     const k=(v.broken-1)*2,prior=tide(i,{q,v:60,log:strategy.log.slice(0,k)})
     const hit=stroke(prior,+strategy.log[k],+strategy.log[k+1])
     assert.ok(hit.early&&!hit.closing)
     if(prior.crown!==+strategy.log[k+1])m.side++
   }
 }
 console.log('SAME SEEDS',JSON.stringify(m))
 assert.equal(m.played,1485);assert.equal(m.old,1462);assert.equal(m.planned,1782)
 assert.ok(m.greedy<m.old*.5&&m.visible>m.greedy&&m.visible<m.old*.85)
 assert.ok(m.side>0&&m.simultaneous>0&&m.unlit>0)
})
test('V0.60 两招银、原局补金与主动退出，换港、连点、旧末击不多结算',()=>{
 const g=play(champ),before=g.state
 const first=sail(g,0,'2251')
 assert.equal(first.hearts,3);assert.ok(first.skipped);assert.equal(grade(first),2)
 const silver=g.state,attempt=tryAgain(silver)
 for(const v of [{attempt:1},{attempt:-1},{area:1},{action:1},{v:60},{score:3},{family:'F01'}])g.no('tide',{...attempt,...v})
 g.act('tide',attempt);g.no('tide',attempt)
 const exit={area:0,key:'leavePolish',attempt:0,action:0}
 g.no('tide',input(1,0,2,2))
 g.no('tide',{...exit,key:'reset'})
 g.act('tide',exit);g.no('tide',exit)
 assert.deepEqual(g.state.voyage.tides,silver.voyage.tides)
 g.act('tide',attempt);cast(g,0,'2251');g.reload()
 assert.equal(row(g.state).polish.log,'2251')
 g.no('tide',input(0,2,2,2))
 g.no('tide',exit)
 g.act('tide',{...exit,key:'reset',action:2})
 cast(g,0,'1012');g.reload()
 const prior=row(g.state).polish
 assert.equal(tide(0,prior).left[first.crown],1)
 cast(g,0,'101280',4)
 const end=input(0,3,8,2),old=command(g.state,'tide',end)
 g.act('tide',end);g.reload();g.no('tide',end)
 assert.ok(!apply(g.state,old).ok)
 g.no('tide',attempt);g.no('tide',tryAgain(g.state))
 const r=row(g.state)
 assert.ok(!r.polish&&r.best[0].log==='10128082'&&r.last.log===r.best[0].log)
 assert.equal(keepsakes(g.state).gold,1);assert.equal(course(0,r).q,1)
 assert.deepEqual(g.state.growth,before.growth)
 assert.deepEqual(g.state.study,before.study)
 assert.deepEqual(g.state.voyage.homeward,before.voyage.homeward)
 assert.deepEqual(milestones(silver,g.state),[])
})
test('V0.60 旧在途按旧判定，低分回补不抹新纪录，补第33金不点航灯',()=>{
 const split=structuredClone(gold)
 delete row(split).last.v
 assert.equal(validTides(split),false)
 const old=play(champ)
 cast(old,0,'22')
 const s=structuredClone(old.state)
 delete row(s).live.v
 const a=JSON.parse(archive(s));a.version='0.59.0'
 const g=play(inspectArchive(JSON.stringify(a),s.mode))
 g.act('tide',{area:0,key:'reset',attempt:0,action:1});g.reload()
 assert.deepEqual(course(0,row(g.state)),{q:0,log:''})
 g.act('tide',input(0,0,2,2));g.act('tide',input(0,1,5,1))
 assert.equal(keepsakes(g.state).gold,1)
 assert.equal(course(0,row(g.state)).v,60)
 const h=play(champ)
 sail(h,0,'2251')
 const next=goldRun(1)
 sail(h,0,next.log)
 const prev=row(h.state).last
 h.act('tide',tryAgain(h.state));cast(h,0,'10128082')
 assert.deepEqual(row(h.state).last,prev);assert.equal(keepsakes(h.state).gold,2)
 const last=startAt(32)
 sail(last,10,solve(272,'surf').log)
 assert.equal(keepsakes(last.state).gold,32)
 last.act('tide',tryAgain(last.state,10,startTide(272).kind))
 cast(last,272,goldRun(272).log)
 assert.equal(keepsakes(last.state).gold,33);assert.equal(book(last.state).route.lights.length,0)
 assert.equal(book(last.state).race,undefined)
})
function trip(g,route,how='best'){
 const before=book(g.state)
 for(let j=0;j<3;j++){
   const s=book(g.state),{i,goal}=s.gates[route>>j&1]
   const q=course(i,row(g.state,i)).q,kind=s.race?.kind
   const path=how==='solo'||how==='two'&&j===2?solve(q,'surf'):
     plan(q,pilots,{kind,goal,budget:1000})??plan(q,pilots,{kind,goal,gold:false,budget:1500})
   assert.ok(path,'unreachable '+q)
   sail(g,i,path.log);g.reload()
   assert.equal(book(g.state).route.lights.length,(j+1)%3)
 }
 const s=book(g.state)
 assert.equal(s.lap,before.lap+1)
 return s
}
test('V0.60 三种鲸的归属、限招、双人、首尾、两珠门槛与三珠上色、最高三金冠',()=>{
 assert.ok(trick(0,4,'00'.repeat(pace[4]))&&!trick(0,4,'00'.repeat(pace[4]+1)))
 assert.ok(trick(1,0,'001002')&&!trick(1,0,'0010'))
 assert.ok(!trick(2,0,'0000')&&trick(2,0,'000010')&&!trick(2,0,'001020'))
 const g=play(gold)
 g.no('tide',{key:'escort',area:3})
 const opening=trip(g,5)
 assert.equal(opening.caught,undefined);assert.equal(opening.race.kind,0)
 const first=trip(g,0)
 assert.equal(first.caught.level,3)
 assert.equal(first.escort,0)
 g.no('tide',{key:'escort',area:1});g.no('tide',{key:'escort',area:0})
 const second=trip(g,0,'solo')
 assert.equal(second.caught.level,2);assert.equal(second.caught.golds,0)
 const third=trip(g,0,'two')
 assert.equal(third.caught.count,2);assert.equal(third.caught.level,1)
 assert.ok(third.whales.every(Boolean))
 g.act('tide',{key:'escort',area:2});g.reload()
 const after=trip(g,0,'solo')
 assert.deepEqual(after.whales[0],first.caught);assert.equal(after.escort,2)
 g.act('tide',{key:'escort',area:3});g.reload()
 const up=trip(g,0)
 assert.equal(up.escort,3);assert.ok(up.whales[1].level>=2)
 assert.deepEqual(inspectArchive(archive(g.state),g.state.mode).voyage.tides,g.state.voyage.tides)
 assert.deepEqual(g.state.study,gold.study)
 assert.deepEqual(milestones(gold,g.state),[])
 console.log('RETAINED',JSON.stringify(up.whales),JSON.stringify(g.state.voyage.tides.atlas).length)
})
test('V0.60 伪造鲸、急领奖、污染回放、降版、非本港证明、假补金一律拒绝',()=>{
 const g=play(gold)
 voyage(g,5)
 trip(g,0)
 for(const change of [
   a=>a.escort=2,a=>a.escort=-1,a=>a.escort='0',a=>a.escort=null,a=>delete a.whales,
   a=>a.whales[1]=a.whales[0],a=>a.whales[0].level=3,a=>a.whales[0].lap++,
   a=>a.whales[0].path.pop(),a=>a.whales[0].path[0].q++,a=>a.whales[0].path[1]=null,
   a=>a.whales[0].path[2].log+='00',a=>delete a.whales[0].path[0].v,a=>a.whales[0].path[1].v=59,
   a=>a.whales[0].path[0].pearls=2,a=>a.whales[0].path[0].lit=true,a=>a.whales[0].path[0].q=Infinity
 ]){
   const s=structuredClone(g.state)
   change(s.voyage.tides.atlas)
   assert.equal(validTides(s),false,String(change))
   assert.equal(valid(s),false,String(change))
 }
 const q=course(0,row(g.state)).q
 for(const v of [{v:59},{v:60},{lit:true},{whales:{}},{option:'3'},{attempt:q+11}])g.no('tide',{...input(q,0,1,0),...v})
 g.act('tide',input(q,0,1,0))
 for(const change of [r=>delete r.live.v,r=>r.hold=q,r=>r.polish=r.live,r=>r.live.v=59,r=>r.live.lit=true]){
   const s=structuredClone(g.state)
   change(row(s));assert.equal(validTides(s),false)
 }
 assert.equal(tide(portOf(q),{q,v:60,log:'30',broken:0}),undefined)
 assert.ok(options(startTide(0),pilots).some(m=>m.early))
})

test('V0.60 同类旧银更快，从本局战果重打，用当前局号升金；旧银不冒领',()=>{
 const g=play(champ)
 sail(g,0,'2251')
 for(const q of [1,2,297])sail(g,0,solve(q,'surf').log)
 const prev=row(g.state)
 assert.equal(prev.last.q,297);assert.equal(prev.best[0].q,0)
 const args={key:'polish',area:0,attempt:297,action:prev.last.log.length/2}
 g.no('tide',{...args,attempt:308})
 g.act('tide',args);g.reload()
 assert.equal(row(g.state).polish.q,297)
 cast(g,297,goldRun(297).log)
 g.no('tide',args)
 assert.equal(row(g.state).last.q,297)
 assert.equal(row(g.state).best[0].q,297)
 assert.equal(course(0,row(g.state)).q,308)
})
test('V0.60 不刷招数也能换彩泉，顺序跟着三位终击伙伴，不同角色相同属性不算三色',()=>{
 const g=play(gold)
 const strokeOrder=actors=>{
   for(const f of actors){
     const {i}=book(g.state).gates[0],q=course(i,row(g.state,i)).q
     sail(g,i,solve(q,'surf',[f]).log)
   }
   g.reload()
   return book(g.state)
 }
 trip(g,5)
 trip(g,0)
 const one=strokeOrder([0,1,2])
 assert.equal(one.caught.golds,0)
 assert.equal(one.caught.rainbow,true)
 assert.deepEqual(one.sprays[1],[0,1,2])
 for(const order of [[0,3,6],[2,1,0]]){
   strokeOrder([0,0,0]);strokeOrder([0,0,0])
   const info=strokeOrder(order)
   assert.deepEqual(info.sprays[1],order[0]===0?[0,1,2]:[2,1,0])
   assert.equal(info.caught.rainbow,order[0]!==0)
 }
 const orig=g.state.voyage.tides.atlas.sprays[1]
 assert.equal(orig.lap,8)
 for(const change of [a=>delete a.sprays,a=>a.sprays={},a=>a.sprays[2]=a.sprays[1],
   a=>a.sprays[1].colors=[1,2,0],a=>a.sprays[1].path.pop(),a=>a.sprays[1].lap=2]){
   const s=structuredClone(g.state)
   change(s.voyage.tides.atlas);assert.ok(!validTides(s))
 }
})
