import test from 'node:test'
import assert from 'node:assert/strict'
import {campaign} from '../src/domain/content.ts'
import {valid} from '../src/domain/game.ts'
import {bowView,needsMove,receiver,pilots,targets} from '../src/domain/starBow.ts'
import {board,fire,gearFor,source,surge,stars,weaveAt,woven} from '../src/domain/homeward.ts'
import {relayOptions} from '../src/ui/portGuide.ts'
import {drift,ringId,sixCrowns,tryFork} from '../src/domain/lanterns.ts'
import {ringCourse} from '../src/domain/ringWaters.ts'
import {archive,inspectArchive} from '../src/platform/archive.ts'
import {play} from './seas-fixtures.mjs'
import {album,champ} from './v025-fixtures.mjs'
import {star} from './v067-fixtures.mjs'
import {opener,crowns,solutions,allPaths,pathText,pilots as crew,travel} from './v069-fixtures.mjs'

test('T147 同一批答题和出招记录可换接箭人，双得合并，救援网仍分开',()=>{
 const levels=campaign.filter(d=>/^(1-[345]|[234]-[1-5])$/.test(d.node))
 assert.equal(levels.length,18)
 let paired=0,different=0,links=0,net=0
 for(const {node} of levels){
   const start=opener(node),a=start.activity,action=a.roundsDone
   assert.ok(needsMove(start))
   let contrast=false
   for(const key of ['guard','chase']){
     const family=pilots(a)[0].id,move={key,family,action,option:'pass'}
     const id=receiver(a,family,key)
     const g=play(start)
     if(!id){g.no('intervene',move);continue}
     links++
     g.no('intervene',{...move,option:id})
     g.no('intervene',{...move,action:action+1})
     g.act('intervene',move);g.no('intervene',move)
     const b=g.state.activity
     assert.equal(b.volley.move.pass,id)
     assert.equal(b.fog,a.fog-Math.floor(a.fog*(bowView(g.state).move.expert?2/3:1/2)))
     assert.ok(b.fog>0&&b.fog<=a.fog)
     assert.deepEqual(start.study,g.state.study)
     const forged=structuredClone(g.state)
     forged.activity.volley.move.pass=a.party.find(p=>p!==id)
     assert.equal(valid(forged),false)
     const v=bowView(g.state),slot=v.slots.find(s=>s.id===id)
     assert.ok(slot.double)
     assert.equal(slot.together,!v.net)
     if(v.net)net++
     else paired++
     const other=a.party.find(family=>!targets(b,{key:'star',family}).paw)
     if(other){
       const alt=play(g.state)
       alt.act('shoot',{key:'star',family:other,action})
       assert.equal(alt.state.voyage.lights[node].paw,undefined)
       contrast=true
     }
     g.reload()
     g.act('shoot',{key:'star',family:id,action})
     g.no('shoot',{key:'star',family:id,action})
     assert.deepEqual(g.state.voyage.lights[node],{paw:a.id,star:a.id})
     assert.deepEqual(g.state.activity.turns,a.turns)
     assert.equal(g.state.study.history.length,start.study.history.length)
     assert.equal(g.state.activity.phase,'won')
     assert.deepEqual(g.state.voyage.last.move,b.volley.move)
     g.reload()
   }
   if(contrast)different++
 }
 console.log('T147', {links,different,paired,net})
 assert.ok(different>=6&&paired>0&&net>0)
})

test('T148 十种固定主力与九个港口的真实换招入口',()=>{
 const team=crew.map((_,i)=>i),examples=[]
 let wins=0,perfect=0
 for(let i=0;i<11;i++){
   const b=source(i,0,33),good=new Set()
   for(const f of team){
     let r=b
     for(let n=0;n<36&&!r.end;n++)r=fire(r,f,surge(r),0)
     if(r.won)wins++
     if(stars(r)===3)perfect++
     const fake={aid:0,edition:33,log:''}
     let same=b
     while(!same.end&&same.step<36){
       const k=surge(same)
       fake.log+=''+f+k+0;same=fire(same,f,k,0)
     }
     assert.equal(weaveAt(i,fake),undefined)
     if([4,10].includes(i))continue
     for(const t of [0,...gearFor(i)])for(const {f:g,j} of relayOptions(b,f,t,team)){
       for(const [a,c] of [[f,g],[g,f]]){
         const first=fire(b,a,j,t)
         for(let k=0;k<3;k++)if(first.left[k]&&woven(b,first,fire(first,c,k,0)))good.add([a,j,t,c,k].join(''))
       }
     }
   }
   if(![4,10].includes(i)){
     assert.ok(good.size,'port '+i)
     examples.push(good.size)
   }
 }
 console.log('T148',{wins,perfect,examples})
 assert.equal(wins,110);assert.ok(perfect<110)
})
test('T148 真实过港才留下首份搭档记录，替换为残局或单人记录时拒绝',()=>{
 const g=play(album)
 const cast=(action,family,j)=>g.act('expedition',{area:0,key:'cast',action,family,option:j+'0'})
 const port=()=>g.state.voyage.homeward.ports[0]
 cast(0,'F01',0);cast(1,'F02',2)
 assert.equal(port().weave,undefined)
 let b=board(0,port().run)
 while(!b.end){cast(b.step,'F01',surge(b));b=board(0,port().run)}
 assert.ok(b.won)
 assert.deepEqual(port().weave,port().run)
 assert.deepEqual(weaveAt(0,port().run),{from:0,to:1,at:0})
 const first=port().weave
 g.reload()
 g.act('expedition',{area:0,key:'retry',action:b.step})
 do{
   b=board(0,port().run??{log:'',aid:0,edition:33})
   cast(b.step,'F01',surge(b))
 }while(!board(0,port().run).end)
 assert.deepEqual(port().weave,first)
 for(const entry of [null,{},port().run,{...first,log:first.log.slice(0,6)}]){
   const clone=structuredClone(g.state)
   clone.voyage.homeward.ports[0].weave=entry
   assert.equal(valid(clone),false)
 }
 g.reload()
})

test('T149 逐张独立枚举全部路线，金环、目的岸与三盏亲手收集缺一不可',()=>{
 const fields=new Set(),par=[0,0,0]
 let tests=0
 assert.equal(allPaths.length,38)
 for(const id of crew){
   const prior=new Set()
   for(let k=0;k<6;k++){
     const c=ringCourse(id,k),sol=solutions(id,k)
     fields.add(JSON.stringify([c.lamps,c.buoy,c.side]))
     assert.equal(sol[0]?.length,c.par,id+' '+k)
     par[c.par/2-2]++
     if(k===0)assert.equal(c.par,4)
     if(k===5)assert.equal(c.par,8)
     if(k>0)assert.ok(c.par>=ringCourse(id,k-1).par)
     for(const path of sol){
       assert.ok(!prior.has(path),id+' '+k+' '+path)
       prior.add(path)
     }
     const paths=allPaths.map(pathText)
     const prefixes=new Set(paths.flatMap(p=>Array.from(p,(_,i)=>p.slice(0,i))))
     for(const path of prefixes){
       const b=drift({bay:'old',pilot:id,water:k%3,card:k,star:0,path})
       for(const next of b.open){
         const reachable=paths.filter(p=>p.startsWith(path+next.toString(12))&&p.includes(c.buoy.toString(12)))
         const mask=reachable.reduce((mask,p)=>mask|(p.endsWith('3')?1:2),0)
         assert.equal(b.through[next],mask)
       }
     }
     for(const path of paths){
       const b=drift({bay:'old',pilot:id,water:k%3,card:k,star:0,path})
       assert.equal(b.completed,sol.includes(path),id+' '+k+' '+path)
       tests++
     }
   }
 }
 console.log('T149',{fields:fields.size,par,tests})
 assert.equal(fields.size,60);assert.equal(tests,2280)
})
test('T149 六十张同档，旧六项、星伴、分数和学习不动，回档保留最短',()=>{
 const s=crowns(),g=play(s)
 assert.ok(sixCrowns(s.voyage.lanterns))
 for(const id of crew)for(let k=0;k<6;k++){
   const path=solutions(id,k)[0]
   const l=travel(g,k%3,id,path,k)
   assert.equal(l.night.album[ringId(id,k)],path)
   if(k===5)g.reload()
 }
 const winner=g.state.voyage.lanterns
 assert.equal(Object.keys(winner.night.album).length,60)
 const retry=travel(g,0,'F04','567b',0)
 assert.deepEqual(retry.night.album,winner.night.album)
 assert.deepEqual(retry.best,s.voyage.lanterns.best)
 assert.deepEqual(retry.last,s.voyage.lanterns.last)
 assert.deepEqual(g.state.study,s.study)
 assert.deepEqual(g.state.growth,s.growth)
 assert.deepEqual(g.state.voyage.pets,s.voyage.pets)
 assert.deepEqual(inspectArchive(archive(g.state),g.state.mode).voyage.lanterns,retry)
 g.reload()
})
test('T149 旧水面回访、省步、星伴辅助与试划，越权、重放、跨图、伪造航迹',()=>{
 const x=play(star(champ)),launch={key:'launch',family:'F04',area:0,attempt:0}
 x.no('lantern',launch)
 let steps=0
 for(let i=0;i<6;i++){
   const path=i%2?'01267b':'012673'
   const l=travel(x,i>>1,'F02',path)
   assert.ok(drift(l.last).assist);steps+=path.length
 }
 assert.equal(steps,36)
 x.no('lantern',launch)
 const manual=play(star(champ))
 for(let i=0;i<6;i++){
   const water=i>>1
   const row=crew.slice(0,3).flatMap(pilot=>allPaths.filter(t=>t.length===8).map(t=>({pilot,path:pathText(t),water,star:1,bay:'old'})))
     .find(q=>{const b=drift(q);return b.end===i%2&&b.caught.length===3})
   travel(manual,water,row.pilot,row.path)
 }
 assert.ok(!sixCrowns(manual.state.voyage.lanterns))
 const s=crowns(),g=play(s),original=s.voyage.lanterns.best
 assert.equal(Object.values(original).reduce((n,r)=>n+r.path.length,0),30)
 for(const t of Object.values(original))for(const lamp of drift(t).lights){
   const fork=tryFork(t,lamp)
   assert.ok(t.path.startsWith(fork.path)&&fork.path.length<t.path.length)
   assert.ok(drift(fork).open.length>=2)
 }
 for(const attempt of [-1,1,1.5,6,null,'0'])g.no('lantern',{...launch,attempt})
 g.act('lantern',launch)
 const row={...launch,key:'row',option:'',action:5}
 g.no('lantern',{...row,attempt:3})
 g.no('lantern',{...row,action:7})
 g.act('lantern',row);g.no('lantern',row)
 const t=g.state.voyage.lanterns.live
 assert.equal(t.star,0);g.reload()
 assert.deepEqual(g.state.voyage.lanterns.live,t)
 g.act('lantern',{...launch,key:'back',option:'5'})
 g.act('lantern',{...launch,key:'back',option:''})
 travel(g,0,'F04','59ab',0)
 for(const [key,path] of [['F04-0','567b'],['F04-0','59a'],['F04-0','55ab'],['F11-0','59ab'],['F04-6','59ab']]){
   const r=structuredClone(g.state)
   r.voyage.lanterns.night.album[key]=path
   assert.equal(valid(r),false)
 }
})
