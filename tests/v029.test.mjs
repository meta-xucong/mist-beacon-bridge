import test from 'node:test'
import assert from 'node:assert/strict'
import {album,marks} from './v025-fixtures.mjs'
import {play} from './seas-fixtures.mjs'
import {greetings} from '../src/domain/companions.ts'
import {apply,valid} from '../src/domain/game.ts'
import {command} from '../src/domain/model.ts'
import {receipt} from '../src/domain/study.ts'
import {question} from '../src/domain/content.ts'
import {present} from '../src/ui/model.ts'
import {arrival,ending,frames} from '../src/ui/tale.ts'
import {convoy,routeMark,landed,distress} from '../src/ui/harborLife.ts'
import {story} from '../src/ui/story.ts'
import {pack,unpack} from '../src/platform/save.ts'
import {Paint} from '../src/ui/paint.ts'
import {render} from '../src/ui/render.ts'
import {nextPort} from '../src/ui/portGuide.ts'

test('24 站无空对白，暴风、桥头短桥、撑桥、先船后路以及外海呼救连贯',()=>{
 assert.equal(story.length,24)
 for(const s of story){
   assert.equal(s.lines.length,2)
   assert.ok(s.lines.every(line=>line.length<=22&&line.length>0),s.title)
   assert.ok(s.event&&s.repair)
 }
 for(const [n,re] of [[0,/暴风.*扯断桥绳/],[1,/短桥/],[4,/树根/],[5,/船先过，再放桥/],[23,/四塔.*外海/]])
   assert.match(story[n].lines.join('')+story[n].event,re)
 assert.match(frames(present(marks.get('story-1-6')))[1].join(''),/客船.*绿星小艇.*灯油/)
 assert.match(ending(present(marks.get('ending'))),/外海/)
})

test('扣锚、开船和落桥由同一次操作记录驱动。两条路均能回看，重战不刷奖',()=>{
 for(const option of ['fast','escort']){
  const g=play(album),start=g.state.growth
  g.act('travel',{area:0})
  g.act('sail',{node:'1-6',key:'A',option});g.act('land')
  const seen=new Set()
  g.fight((s,m)=>{seen.add(m.reef.done);assert.equal(frames(m).length,5)})
  assert.deepEqual([...seen],[0,1,2,3])
  g.reload()
  const m=present(g.state)
  assert.equal(m.reef.current.route,option)
  assert.match(arrival(m),option==='fast'?/左岸/:/两艘/)
  assert.match(frames(m)[3][1],option==='fast'?/左岸/:/两艘/)
  g.act('claim');g.no('claim');g.act('ending')
  assert.match(ending(present(g.state)),option==='fast'?/左岸/:/灯油送到/)
  assert.deepEqual([g.state.growth.shells,g.state.growth.xp],[start.shells,start.xp])
 }
})

test('先求助或订正再结伴，取消重进一次落账，不能重提旧手势或跨场借题',()=>{
 for(const how of ['hint','wrong','correct']){
   const g=play(marks.get('story-1-2'))
   g.act('land')
   g.act('charge')
   if(how==='hint')g.act('hint')
   if(how==='wrong'){
     const q=question(g.state.activity.issued.item)
     g.act('pick',{option:q.choices.find(x=>x.id!==q.answer).id})
   }
   assert.equal(receipt(g.state),undefined)
   g.pick();g.fight()
   const s=g.state,rec=receipt(s)
   assert.ok(rec?.done)
   const fake=structuredClone(s);fake.activity.id+='/other'
   assert.equal(receipt(fake),undefined)
   g.act('invite');g.no('befriend',{family:'F04',key:'tap'})
   g.act('cancelInvite');g.act('invite')
   for(const key of greetings.F04)g.act('befriend',{family:'F04',key})
   g.no('befriend',{family:'F04',key:'tap'});g.no('invite')
   g.reload()
   assert.equal(g.state.study.bonds.at(-1).issue,rec.issue)
   assert.equal(g.state.study.bonds.at(-1).method,'receipt')
   assert.equal(g.state.nextIssue,s.nextIssue)
   assert.deepEqual(JSON.parse(JSON.stringify(s.study.history)),g.state.study.history)
   assert.equal(g.state.growth.xp,s.growth.xp)
   const wrong=structuredClone(g.state);wrong.study.bonds.at(-1).run+='other'
   assert.equal(valid(wrong),false)
 }
})

test('后续伙伴独立港口记忆，满队可选，不改进化、学习或战果，拒绝伪造',()=>{
 const fresh=play(marks.get('map-1-1'))
 fresh.act('crew');fresh.no('rehearse',{family:'F05',key:'ripple'})
 const g=play(album)
 const old=g.state
 assert.equal(old.growth.squad.length,3)
 g.no('rehearse',{family:'F08',key:'kindle'})
 g.act('crew')
 for(const [family,key] of [['F05','ripple'],['F08','kindle']]){
   g.no('rehearse',{family,key:key==='ripple'?'kindle':'ripple'})
   g.no('rehearse',{family,key,option:'skip'})
   const stale=command(g.state,'rehearse',{family,key})
   g.act('rehearse',{family,key});g.reload()
   assert.equal(apply(g.state,stale).ok,false)
   g.no('rehearse',{family,key})
   assert.equal(g.state.voyage.pets.memories[family].kind,'harbor')
   assert.deepEqual(g.state.growth,unpack(pack(old),old.mode).growth)
   assert.deepEqual(g.state.study,unpack(pack(old),old.mode).study)
   const bad=structuredClone(g.state);bad.voyage.pets.memories[family].kind='legacy'
   assert.equal(valid(bad),false)
 }
})

test('镜、火、风各五站两种护航计划。30 条路线均可执行，预览不算送达',()=>{
 for(const i of [2,3,4])for(const n of [1,2,3,4,5])for(const alt of [false,true]){
   const node=i+'-'+n,s=marks.get('map-'+node),g=play(s),ui=()=>({model:present(g.state),sailing:{node,alt}})
   const plan=convoy(node,alt)
   assert.ok(plan.route.saved,node)
   g.act('sail',{node});g.act('land',plan.coast?{key:'coast'}:{})
   if(plan.signal){assert.equal(routeMark(ui()),'signal');g.act('signal');g.no('signal')}
   assert.ok(!g.state.voyage.fleet?.[node])
   for(const skill of plan.actions){
     assert.equal(routeMark(ui()),skill,node)
     g.act('attack',{skill});if(g.state.activity.issued)g.pick()
   }
   assert.equal(ui().model.sea.boats,2,node)
   g.fight();g.act('claim');g.reload()
   const m=present(g.state)
   assert.equal(m.fleet[node],2)
   assert.ok(landed(m)>=1)
   const before=g.state.growth
   g.act('sail',{node});g.act('land')
   while(g.state.activity.phase!=='won'){
     if(g.state.activity.issued)g.pick()
     else g.act('attack',{skill:'light'})
   }
   assert.equal(present(g.state).fleet[node],2)
   assert.deepEqual([g.state.growth.xp,g.state.growth.shells],[before.xp,before.shells])
 }
})

test('回看不泄漏底层按钮，短屏、横屏与桌面有出口；外海剧情取当前局',()=>{
 const p=new Paint(new Proxy({},{get:()=>()=>({addColorStop(){}})}),{})
 const model=present(marks.get('story-1-6'))
 for(const [w,h] of [[320,530],[390,844],[844,530],[1366,768]]){
   for(let tab=0;tab<5;tab++){
     const u={model,panel:'recap',tab,voice:true,stack:[],reduced:true,motion:null,hover:'',pressed:''}
     render(p,u,w,h,777)
     assert.ok(p.buttons.every(b=>b.w>=44&&b.h>=44&&b.x>=0&&b.y>=0&&b.x+b.w<=w&&b.y+b.h<=h))
     assert.ok(p.buttons.some(b=>b.id==='close'))
     assert.ok(!p.buttons.some(b=>b.id==='land'))
   }
 }
 const m=present(album)
 assert.equal(nextPort(m.homeward,24,false),0)
 for(let i=0;i<11;i++)assert.ok(distress(m,i).length)
})

test('各站的船、绳索、回看、战利品和清单按钮避开战斗热区',()=>{
 const p=new Paint(new Proxy({},{get:()=>()=>({addColorStop(){}})}),{})
 let n=0
 for(const [key,s] of marks){
   const model=present(s)
   for(const [w,h] of [[320,530],[350,620],[375,667],[390,844],[410,936],[748,825],[790,580],[804,530],[835,535],[865,668],[1050,840],[1280,690],[1660,915]]){
     render(p,{model,panel:'play',tab:0,stack:[],motion:null,pressed:'',hover:'',reduced:true},w,h,0)
     const active=p.buttons.filter(a=>!a.disabled)
     for(const a of active.filter(a=>/^(seeTender|seeRope|seeFerry|recap|manifest|logPort|tryTool|shore-)/.test(a.id))){
       n++
       for(const b of active)if(a!==b)assert.ok(
         Math.min(a.x+a.w,b.x+b.w)-Math.max(a.x,b.x)<.01||Math.min(a.y+a.h,b.y+b.h)-Math.max(a.y,b.y)<.01,
         [key,w,h,a.id,b.id].join(' '))
     }
   }
 }
 assert.ok(n>2000)
})
