import test from 'node:test'
import assert from 'node:assert/strict'
import {aimed,shoot,eggMap,crossing} from './v064-fixtures.mjs'
import {marks} from './v025-fixtures.mjs'
import {play} from './seas-fixtures.mjs'
import {bowView,nestLane} from '../src/domain/starBow.ts'
import {board,aim,fire,drop,sealProgress,surge,current} from '../src/domain/homeward.ts'
import {command} from '../src/domain/model.ts'
import {apply} from '../src/domain/game.ts'
import {archive,inspectArchive} from '../src/platform/archive.ts'
import {present} from '../src/ui/model.ts'
import {Paint} from '../src/ui/paint.ts'
import {render} from '../src/ui/render.ts'
import {lesson,lane,tryHit} from '../src/ui/sealLesson.ts'
import {pendingStar} from '../src/ui/starPets.ts'
import {spoils,rescueBanner} from '../src/ui/duo.ts'

const canvas=(hooks={})=>new Paint(new Proxy(hooks,{get:(target,key)=>target[key]??(()=>({addColorStop(){}}))}),{})
const ui=(s,over={})=>({model:present(s),panel:'play',tab:0,stack:[],motion:null,reduced:true,pressed:'',hover:'',...over})

test('T135 从攻击到救出逐帧检查，捕捉圈和伤害不在同一帧，小蟹无伤',()=>{
 const g=play(marks.get('story-1-1'))
 g.act('land',{option:'relay62'})
 g.fight()
 const s=g.state,u=ui(s,{reduced:false,fx:{type:'attack',win:true,start:2000},motion:{kind:'burst',damage:4,taken:0,heal:0,start:2000}})
 assert.ok(u.model.wild&&u.model.canInvite)
 const snapshots=[]
 for(let n=0;n<=1650;n+=15){
   const labels=[],pets=[],bursts=[]
   // Victory confetti at both sprite positions run on a separate clock.
   const p=canvas({fillRect(x,y,w,h){if(x===-2&&y===-5&&h>=8&&h<=11)bursts.push(h)}})
   p.text=text=>labels.push(text)
   p.sprite=(i,x,y,size)=>pets.push({i,size})
   render(p,u,390,844,2000+n)
   const floating=labels.some(t=>String(t).includes('重击！'))
   const free=pets.some(t=>t.i===4&&t.size>85)
   assert.ok(!(floating&&free),'同屏 '+n)
   assert.equal(bursts.length,0,'救援礼花与动物重叠 '+n)
   snapshots.push({floating,free})
 }
 assert.ok(snapshots.some(s=>s.floating))
 assert.ok(snapshots.at(-1).free)
})

test('T135 同岸排队，巨蟹在桥的承重点，重载与低动效均可点船和桥绳',()=>{
 for(const [w,h] of [[320,568],[390,844],[844,390],[1366,768]]){
   const s=marks.get('story-1-6'),p=canvas()
   render(p,ui(s),w,h,700)
   const [oil,ferry,rope]=['seeTender','seeFerry','seeRope'].map(id=>p.buttons.find(v=>v.id===id))
   assert.ok(oil.x+oil.w<=ferry.x+.01&&ferry.x+ferry.w*.5<rope.x+rope.w*.5)
   for(const v of [oil,ferry,rope])assert.ok(v.w>=43&&v.h>=43)
 }
})

test('T136 单箭、双箭、网兜和额外历练，所有射手预览和本局收据一致',()=>{
 let net=0,pair=0,both=0
 for(const [node,relay] of [['1-3',false],['1-4',false],['2-1',false],['2-1',true]]){
   const s=aimed(node,relay).state,before=structuredClone(s)
   const b=bowView(s)
   for(const q of b.slots)for(const key of ['paw','star']){
     const g=play(s),planned=key==='paw'?q.left:q.right
     if(planned.net){
       g.no('shoot',{family:q.id,key,action:s.activity.roundsDone,area:(nestLane(s.activity)+1)%3})
       net++
     }
     const a=shoot(g,key,q.id),v=bowView(a)
     assert.equal(!!a.activity.joined,planned.net)
     assert.equal(v.star,planned.star)
     assert.equal(v.paw,planned.paw)
     assert.equal(a.study.history.length,s.study.history.length)
     if(planned.mate){
       assert.equal(a.voyage.pets.wins[planned.mate][node],a.activity.id)
       pair++
     }
     if(q.double){
       both++
       if(key==='star')assert.ok(!a.activity.joined)
     }
     assert.deepEqual(s,before)
   }
 }
 assert.ok(net&&pair&&both)
})
test('T136 满印记重游可清雾，不重复承诺未增加的历练、星与爪',()=>{
 const g=aimed('1-4')
 shoot(g,'paw')
 const old=g.state
 g.act('claim');g.act('sail',{node:'1-4'})
 const t=aimed('1-4',false,g.state)
 const slot=bowView(t.state).slots[0]
 assert.ok(!slot.left.paw&&!slot.left.mate)
 const result=shoot(t,'paw',slot.id)
 assert.deepEqual(result.voyage.lights,old.voyage.lights)
 assert.equal(result.growth.shells,old.growth.shells)
})
test('T136 旧版有蛋存档恢复、破壳拒绝重入，结伴沿用原来的主动跟随规则',()=>{
 const s=eggMap(),d=archive(s)
 assert.equal(JSON.parse(d).version,'1.0.0-rc.1')
 const g=play(inspectArchive(d.replace('"version":"1.0.0-rc.1"','"version":"0.63.0"'),s.mode))
 assert.equal(pendingStar(present(g.state)),1)
 const args={area:1,key:'touch',action:0}
 g.no('starPet',args);g.act('crew')
 const twice=command(g.state,'starPet',args)
 g.no('starPet',{...args,action:1})
 g.act('starPet',args);g.reload();g.no('starPet',args)
 assert.equal(apply(g.state,twice).ok,false)
 assert.equal(g.state.voyage.pets.nest.active,0)
 g.act('starPet',{...args,action:1});g.reload()
 assert.equal(pendingStar(present(g.state)),undefined)
 assert.equal(g.state.voyage.pets.nest.active,1)
 assert.deepEqual(g.state.study,s.study)
})

test('T137 普通、接棒和精准合击三种救援，战报、试招前缀和奖品分别核对',()=>{
 for(const i of [4,10])for(const tool of [0,25,10]){
   const {start,run,result:b,state}=crossing(i,tool)
   const save=structuredClone(state)
   assert.equal(b.rescue.step,start.step+1)
   assert.equal(b.rescue.tool,tool)
   assert.equal(drop(b),tool===10?'rescue':undefined)
   const p=canvas(),u=ui(state)
   rescueBanner(p,u,b,180,58,190);spoils(p,u,b,16,253,328)
   const effect=i===4?'断缆':'避风'
   assert.ok(p.heading.includes((tool===25?'接棒':tool===10?'合击':'')+effect+'成功'))
   assert.ok(!p.heading.includes(effect+'未完成'))
   assert.ok(p.buttons.find(v=>v.id===(tool===10?'study':'learn')+'Seal-rescue'))
   const l=lesson(u.model,i,'rescue',run)
   assert.deepEqual(l.start,start)
   assert.equal(l.f,b.rescue.f)
   const j=lane(start,'rescue',l.tool)
   assert.ok(tryHit(l,j).effect)
   assert.equal(tryHit(l,-1),undefined)
   assert.deepEqual(state,save)
   assert.equal('rescue' in run,false)
 }
})
test('T137 合击打偏、后续另招救船，禁止拼合两招或用历史战果覆盖当局',()=>{
 for(const i of [4,10]){
   const first=crossing(i,10),{start}=first
   const miss=surge(start)
   assert.ok(!aim(start,1,miss,10).release&&!aim(start,1,miss,10).sheltered)
   let b=fire(start,1,miss,10)
   assert.equal(b.rescue,undefined)
   for(let n=0;n<5&&!b.rescue;n++){
     const v=current(b)
     b=fire(b,0,v?.kind==='rope'||v?.kind==='lee'?v.side:surge(b),0)
   }
   assert.ok(b.rescue)
   while(!b.end&&b.step<33)b=fire(b,0,surge(b),0)
   assert.ok(b.won)
   assert.equal(sealProgress(b,'rescue').earned,false)
   assert.equal(drop(b),undefined)
   const again=crossing(i,25,first.state)
   assert.deepEqual(again.state.voyage.homeward.ports[i].rescue,first.run)
   assert.equal(drop(board(i,again.run)),undefined)
   assert.equal(again.result.rescue.tool,25)
 }
})
