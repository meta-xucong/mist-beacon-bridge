import test from 'node:test'
import assert from 'node:assert/strict'
import {existsSync} from 'node:fs'
import {marks,champ} from './v025-fixtures.mjs'
import {aimed,shoot} from './v064-fixtures.mjs'
import {play} from './seas-fixtures.mjs'
import {bowView,needsMove,targets,pilots,intervention} from '../src/domain/starBow.ts'
import {board,source,fire,surge,isBossPort,stars} from '../src/domain/homeward.ts'
import {guest} from '../src/domain/debut.ts'
import {apply,valid} from '../src/domain/game.ts'
import {command} from '../src/domain/model.ts'
import {example} from '../src/ui/portGuide.ts'
import {present} from '../src/ui/model.ts'
import {render} from '../src/ui/render.ts'
import {Paint} from '../src/ui/paint.ts'
import {archive,inspectArchive} from '../src/platform/archive.ts'
import {countTitle,countAt} from '../src/ui/pictures.ts'
import {inspectBook} from '../src/domain/school.ts'
import {question,campaign,courses} from '../src/domain/content.ts'
import {originalTask} from '../src/ui/quiz.ts'
const canvas=()=>new Paint(new Proxy({},{get:(target,key)=>target[key]??(()=>({addColorStop(){}}))}),{})
const six=['1-3','1-4','2-3','3-2','4-1','4-4']
const boot=(node,choose=true)=>{
 const from=marks.get('story-'+node),g=play(from)
 const extra=choose?guest(from):null
 g.act('land',{option:'coast65',...extra?{family:extra.pet}:{}})
 for(let i=0;i<40;i++){
   const a=g.state.activity
   if(a.volley?.held)return g
   if(a.issued){g.pick();continue}
   if(a.reef){
     const r=present(g.state).reef
     if(r.ready)g.act('secure',{key:r.ready})
     else if(!r.left)g.act('charge')
     else g.act('attack',{skill:r.hint})
   }else g.act('attack',{skill:a.roundsDone?'guard':'light'})
 }
 assert.fail(node)
}
const cast=(g,key,family=g.state.activity.active)=>{
 const before=g.state,action=before.activity.roundsDone
 const args={family,key,action}
 g.act('intervene',args)
 const a=g.state.activity
 assert.equal(a.fog,before.activity.fog-intervention(a).damage)
 assert.deepEqual(a.turns,before.activity.turns)
 assert.deepEqual(g.state.study,before.study)
 assert.deepEqual(g.state.growth,before.growth)
 assert.deepEqual(g.state.voyage.pets,before.voyage.pets)
 assert.deepEqual(g.state.voyage.lights,before.voyage.lights)
 g.no('intervene',args)
 return a
}
test('T138 · 18 ordinary battles, two routes under identical inputs, one paid log',()=>{
 let contrast=0,mates=0
 for(const d of campaign.filter(d=>/^(1-[345]|[234]-[1-5])$/.test(d.node))){
   const s=boot(d.node).state
   assert.ok(needsMove(s))
   const a=s.activity,choices=pilots(a)
   const results=[]
   for(const key of ['guard','chase']){
     const g=play(s),hero=choices.find(p=>p.guest||p.path===key)??choices[0]
     const move=cast(g,key,hero.id)
     const saved=bowView(g.state)
     assert.equal(saved.pending,false)
     assert.equal(saved.move.key,key)
     if(saved.move.support)mates++
     const aims=a.party.map(family=>targets(move,{family,key:'star'}))
     const done=shoot(g,'paw')
     assert.equal(done.activity.phase,'won')
     if(saved.move.support)assert.equal(done.voyage.pets.wins[saved.move.support][d.node],a.id)
     assert.deepEqual(done.voyage.last.move,move.volley.move)
     assert.deepEqual(done.activity.turns,a.turns)
     assert.equal(done.study.history.length,s.study.history.length)
     results.push([aims,done.voyage.lights[d.node],done.voyage.pets.wins,saved.net&&saved.move.safe])
   }
   if(six.includes(d.node)){
     if(JSON.stringify(results[0])!==JSON.stringify(results[1]))contrast++
     console.log('paired',d.node,a.roundsDone,a.fog,choices.map(x=>x.id),results.map(x=>[!!x[1].paw,!!x[1].star,x[3]]))
   }
 }
 assert.ok(contrast>=4)
 assert.ok(mates>0)
 console.log('distinct/6',contrast,'passengers',mates)
})
test('T138 · old archive, reload before and after intervention, resume, stale or forged commands',()=>{
 const legacy=aimed('1-4')
 const restored=play(inspectArchive(archive(legacy.state).replace('"version":"1.0.0-rc.1"','"version":"0.64.0"'),legacy.state.mode))
 assert.ok(!needsMove(restored.state))
 shoot(restored,'star')
 const g=boot('1-4'),a=g.state.activity
 const args={family:a.active,key:'guard',action:a.roundsDone}
 g.no('shoot',{...args,key:'star'})
 g.no('intervene',{...args,action:args.action-1})
 g.no('intervene',{...args,key:'attack'})
 g.no('intervene',{...args,family:'F99'})
 g.no('intervene',{...args,support:'F04'})
 g.no('attack',{skill:'light'})
 g.reload()
 const old=command(g.state,'intervene',args)
 cast(g,'guard')
 assert.equal(apply(g.state,old).ok,false)
 const saved=g.state.activity
 g.act('harbor');g.reload();g.no('intervene',args);g.act('resume')
 assert.deepEqual(g.state.activity,saved)
 for(const bad of [s=>s.activity.fog++,s=>s.activity.volley.move.family='F99',s=>s.activity.volley.move.support='F10',
   s=>delete s.activity.volley.move,s=>s.activity.volley.move.gold=100]){
   const forged=structuredClone(g.state)
   bad(forged)
   assert.ok(!valid(forged))
 }
 const won=shoot(g,'star')
 const fake=structuredClone(won)
 fake.voyage.last.move.key='chase'
 assert.equal(valid(fake),false)
 g.no('intervene',args)
})
test('T138 · responsive targets, a single legal pilot can still take both routes',()=>{
 const s=boot('2-3').state
 for(const [w,h] of [[320,568],[390,844],[844,390],[1366,768]]){
   const p=canvas()
   render(p,{model:present(s),panel:'play',tab:0,stack:[],motion:null,reduced:true,pressed:'',hover:''},w,h,1000)
   const buttons=p.buttons.filter(x=>!x.disabled)
   for(const id of ['cast-guard','cast-chase',...pilots(s.activity).map(x=>'pilot-'+x.id)]){
     const b=buttons.find(b=>b.id===id)
     assert.ok(b&&b.w>=43&&b.h>=43&&b.x>=0&&b.y>=0&&b.x+b.w<=w+1&&b.y+b.h<=h+1,id)
     for(const o of buttons)if(o!==b)assert.ok(o.x+o.w<=b.x+1||o.y+o.h<=b.y+1||b.x+b.w<=o.x+1||b.y+b.h<=o.y+1,id+' '+o.id)
   }
 }
})
test('T139 · a single set of counters including groups, left and right match; keep equations and orientation',()=>{
 if(!existsSync('.local-bank/bank.json'))return
 for(const [k,num] of [[1,6],[2,7],[3,3],[29,4]]){
   const q=question('Q_math_1a_rjb_exe'+k)
   const p=canvas(),lines=[]
   p.text=t=>lines.push(t)
   originalTask(p,{model:{task:q},reduced:true},q.prompt,'',0,0,0,305,153)
   assert.equal(p.buttons.filter(b=>b.id.startsWith('mark-')).length,num)
   assert.ok(!/[★●Ⅰ▲]/.test(lines.join('')))
 }
 for(const k of ['fruit','color']){
   const order=[4,1,0,2,3]
   assert.deepEqual(order.map(i=>countAt(k,order,i,5)),k==='fruit'?[1,2,1,2,3]:[1,1,2,3,1])
 }
 for(const text of ['3★2＝？','42 ○ 37，圆圈里填什么？','在●左边放▲，●左边是什么？','★ + ★ = 6'])assert.equal(countTitle(text),text)
})
test('T140 · every ordinary port, same prefix and participants, first missed and full star, no progress writes',()=>{
 const ports=champ.voyage.homeward.ports,before=JSON.stringify(ports)
 let full=0,miss=0
 for(let i=0;i<11;i++){
   if(isBossPort(i))continue
   let state=source(i,0,33),log=''
   while(!state.end&&state.step<33){
     const j=surge(state)
     log+='0'+j+'0'
     state=fire(state,0,j,0)
   }
   for(const run of [ports[i].best,{aid:0,edition:33,log}]){
     const final=board(i,run)
     assert.ok(final.won)
     if(stars(final)===3)full++;else miss++
     const star=final.hearts<3?1:2
     const r=example(i,run,24,star,[0,1,2,3,4,5,6,7,8,9],undefined,true)
     const code=run.log.slice(0,r.before.step*3)
     assert.deepEqual(board(i,{...run,log:code}),r.before)
     assert.deepEqual(board(i,{...run,log:run.log.slice(0,code.length+3)}),r.actual.after)
     assert.ok(r.routes.length,'routes '+i)
     for(const route of r.routes){
       assert.ok(run.log.match(/.../g).some(x=>Number(x[0])===route.f))
       assert.deepEqual(route.after,board(i,{...run,log:code+route.f+route.target+route.tool}))
     }
     const bare=example(i,run,24,star,[0,1,2],'bare',true)
     assert.ok(bare.routes.every(p=>p.tool===0))
   }
 }
 assert.equal(JSON.stringify(ports),before)
 assert.ok(full>=9&&miss>0)
 assert.equal(example(0,{aid:0,log:'000'},24,1,[0],undefined,true),undefined)
})

test('T139 · current/later previews cover every available book without changing the chosen book',()=>{
 if(!courses.length)return
 const start=marks.get('map-1-1'),before=structuredClone(start)
 for(const c of courses){
   const sample=inspectBook(start,c.id)
   assert.ok(sample?.prompt&&sample?.later,c.id)
   assert.notEqual(sample.prompt,sample.later)
 }
 assert.deepEqual(start,before)
})
