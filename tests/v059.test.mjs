import {goldRun,plan} from './v060-pilot.mjs'
import test from 'node:test'
import assert from 'node:assert/strict'
import {startAt,sail,trace,input,voyage} from './v059-pilot.mjs'
import {play} from './seas-fixtures.mjs'
import {pilots,solve,options} from './v058-pilot.mjs'
import {grade,tide,course,portOf,tideId,stroke,startTide,keepsakes,validTides} from '../src/domain/tides.ts'
import {source} from '../src/domain/homeward.ts'
import {archive,inspectArchive} from '../src/platform/archive.ts'
import {command} from '../src/domain/model.ts'
import {apply,valid} from '../src/domain/game.ts'
import {milestones} from '../src/domain/achievements.ts'
const all=startAt().state
const star=s=>keepsakes(s).stars
const row=(s,i)=>s.voyage.tides.ports[i]

test('V0.59 同一港连续六轮旧周期，固定剧本、只跟浪、按预演出手分别计分',()=>{
 const stats={games:0,read:0,wave:0,copy:0,dual:0,shift54:0,shift81:0,readSteps:0,waveSteps:0}
 for(let i=0;i<11;i++){
   const mask=new Set(),logs=[]
   for(let n=0;n<162;n++){
     const q=tideId(i,n),b=startTide(q,59)
     assert.equal(portOf(q),i)
     assert.deepEqual(b.left,source(i,0,33).left)
     assert.equal(b.kind,(n+i)%3)
     if(n>=3)mask.add(JSON.stringify(b.flow))
     if(n>=27)assert.notEqual(b.flow.start,startTide(tideId(i,n-27)).flow.start)
     if(n>=54)stats.shift54+=Number(b.flow.start!==startTide(tideId(i,n-54)).flow.start)
     if(n>=81)stats.shift81+=Number(b.flow.start!==startTide(tideId(i,n-81)).flow.start)
     if(b.flow.second!==undefined){
       stats.dual++
       const list=options(b,pilots)
       for(const j of [b.flow.link,b.flow.second]){
         const m=list.find(x=>x.match&&x.j===j)
         assert.ok(m.next.pilots[1]===m.f&&m.damage[b.flow.start]>0&&!m.hearts)
       }
     }
     const chosen=solve(q)
     logs.push(chosen.log)
     if(n<27)continue
     const copy=solve(q,logs[n-27]),wave=solve(q,'surf')
     stats.games++
     stats.copy+=Number(copy.grade===3)
     stats.read+=Number(chosen.grade===3)
     stats.wave+=Number(wave.grade===3)
     stats.readSteps+=chosen.b.step
     stats.waveSteps+=wave.b.step
     assert.ok(wave.b.won&&wave.b.hearts===3)
     assert.deepEqual(tide(i,{q,log:chosen.log}),chosen.b)
     if(chosen.grade<3){
       let budget=2000
       function goldPath(b){
         if(--budget<0)return false
         if(b.end)return grade(b)===3
         return options(b,pilots).filter(m=>m.hearts>=0).sort((x,y)=>+y.got-x.got||+y.next.relay-x.next.relay||+y.next.ward-x.next.ward).some(m=>goldPath(m.next))
       }
       assert.ok(goldPath(b),'no verified gold route '+q)
     }
   }
   assert.ok(mask.size>=24,'opening variety '+i+': '+mask.size)
   for(const n of [1000,999999,123456789,1e10]){
     const q=tideId(i,n)
     assert.equal(course(i,{last:{q,log:''}}).q,q+11)
     assert.notEqual(startTide(q).flow.start,startTide(q+27*11).flow.start)
   }
 }
 console.log('Long tides',JSON.stringify(stats))
 assert.equal(stats.wave,0)
 assert.ok(stats.shift54>400&&stats.shift81>400&&stats.read>stats.copy*2&&stats.read>stats.games*.9)
})
test('V0.59 旧版第 4 局、27 胜后回卷和中途重开不洗潮，首三场档案不变',()=>{
 for(const n of [2,16,26]){
   const s=structuredClone(all),i=0,r=row(s,i),q=(n+1)%27
   // The incoming book predates crowns. Its three bests and last witness
   // must use the same edition, including when n=2 is also a best.
   for(const entry of Object.values(s.voyage.tides.ports)){
     for(const run of [...Object.values(entry.best),entry.last]){
       delete run.v
       run.log=solve(run.q).log
     }
   }
   r.last={q:n,log:solve(n).log}
   r.live={q,log:solve(q).log.slice(0,2)}
   assert.ok(valid(s))
   const body=JSON.parse(archive(s))
   body.version='0.58.0'
   const g=play(inspectArchive(JSON.stringify(body),s.mode))
   assert.deepEqual(row(g.state,i).live,r.live)
   g.act('tide',{key:'reset',area:i,action:1,attempt:q})
   g.reload()
   assert.deepEqual(course(i,row(g.state,i)),{q,log:''})
   g.no('tide',input(tideId(i,n+1),0,0,0))
   sail(g,i,solve(q).log)
   g.reload()
   const next=course(i,row(g.state,i))
   assert.equal(next.q,tideId(i,n+2))
   assert.ok(valid(g.state))
 }
 const g=play(all),q=course(0,row(g.state,0)).q
 assert.equal(q,297)
 g.act('tide',input(q,0,1,0))
 g.reload()
 g.act('tide',{key:'reset',area:0,attempt:q,action:1})
 assert.deepEqual(g.state.voyage.tides,all.voyage.tides)
})
test('V0.59 末金不算第一灯，旁路、未达标、续战和一人挡浪',()=>{
 const pre=startAt(32)
 assert.equal(star(pre.state),undefined)
 pre.no('tide',{key:'constellation',area:8})
 sail(pre,10,goldRun(272).log)
 const now=star(pre.state)
 assert.equal(now.route.lights.length,0)
 const g=play(all),[easy,hard]=now.gates
 const alternate=3
 assert.ok(!now.gates.some(v=>v.i===alternate))
 sail(g,alternate,solve(course(alternate,row(g.state,alternate)).q).log)
 const miss=solve(course(hard.i,row(g.state,hard.i)).q,'surf')
 assert.ok(miss.b.won&&miss.b.pilots[hard.goal]===-1)
 sail(g,hard.i,miss.log)
 assert.deepEqual(star(g.state),now)
 const stay=trace(g.state,1)
 g.act('tide',input(stay.b.q,0,stay.log[0],stay.log[1]))
 const passed=[]
 for(let k=0;k<3;k++){
   const {i}=star(g.state).gates[0]
   const run=solve(course(i,row(g.state,i)).q,'surf',[0])
   assert.ok(run.b.won&&run.b.pilots[0]===0)
   sail(g,i,run.log)
   g.reload()
   passed.push(i)
 }
 assert.equal(passed[0],easy.i)
 assert.ok([4,10].includes(passed[2]))
 assert.equal(star(g.state).recent.id,0)
 assert.equal(star(g.state).recent.golds,0)
 assert.equal(star(g.state).lap,1)
 assert.equal(row(g.state,hard.i).live.log,stay.log.slice(0,2))
 assert.deepEqual(g.state.growth,all.growth)
 assert.deepEqual(g.state.study,all.study)
 assert.deepEqual(g.state.voyage.homeward,all.voyage.homeward)
 assert.deepEqual(milestones(all,g.state),[])
})
test('V0.59 八图后再行、换色、纪录择优、佩戴、收起和存档体积',()=>{
 const g=play(all),best=[],ports=new Set()
 let count=0
 for(let n=0;n<16;n++){
   const k=n%8,info=voyage(g,k)
   for(const v of info.recent.lights)ports.add(v.i)
   assert.equal(info.lap,n+1)
   if(n===0){
     assert.deepEqual(info.worn,info.recent)
     g.no('tide',{key:'constellation',area:1})
     g.act('tide',{key:'constellation',area:0})
   }else assert.deepEqual(info.worn,info.best[0])
   const old=best[k],a=info.recent
   if(!old||old.golds<a.golds||old.golds===a.golds&&old.steps>a.steps)best[k]=a
   else count++
   assert.deepEqual(info.best[k],best[k])
   g.reload()
 }
 assert.ok(count>0)
 assert.ok(ports.size>=9)
 assert.equal(star(g.state).best.filter(Boolean).length,8)
 g.act('tide',{key:'constellation',area:9})
 g.reload()
 assert.equal(star(g.state).worn,undefined)
 g.act('tide',{key:'constellation',area:8})
 g.reload()
 assert.deepEqual(star(g.state).worn,star(g.state).recent)
 assert.deepEqual(inspectArchive(archive(g.state),g.state.mode).voyage.tides,g.state.voyage.tides)
 const bytes=JSON.stringify(g.state.voyage.tides.atlas).length
 console.log('Atlas 16 trips, 8 patterns, retained old best '+count+' times, visited '+ports.size+' ports, '+bytes+' bytes')
 assert.ok(bytes<3000)
})
test('V0.59 拒绝重复点亮、跨港、跳步、篡改日志、伪造佩戴与同航复用',()=>{
 const g=play(all),{b,log}=trace(g.state,1)
 for(let j=0;j<log.length-2;j+=2)g.act('tide',input(b.q,j/2,log[j],log[j+1]))
 const final=input(b.q,b.step-1,log.at(-2),log.at(-1)),old=command(g.state,'tide',final)
 for(const diff of [{attempt:b.q+11},{attempt:b.q-11},{area:10},{option:'12'},{action:b.step},{score:3}])g.no('tide',{...final,...diff})
 g.act('tide',final)
 assert.ok(!apply(g.state,old).ok)
 g.no('tide',final)
 assert.equal(star(g.state).route.lights.length,1)
 for(const k of [0,8,9])g.no('tide',{key:'constellation',area:k})
 function bad(change){
   const s=structuredClone(g.state),book=s.voyage.tides
   change(book.atlas,book)
   assert.equal(validTides(s),false)
   assert.equal(valid(s),false)
 }
 for(const mutate of [a=>a.path.push(a.path[0]),a=>a.path[0].log+='00',a=>a.path[0].q+=11,
    a=>a.path[0].q=Infinity,a=>a.path[0].pilot=0,a=>a.path=[null],a=>a.wear=9,
    (a,t)=>t.ports[0].hold=144,(a,t)=>delete t.ports[6]])bad(mutate)
 for(const d of [1,0]){
   const r=trace(g.state,d)
   sail(g,r.g.i,r.log)
 }
 voyage(g,6)
 for(const mutate of [a=>a.lap++,a=>a.lap=-1,a=>a.wear=7,a=>a.recent[0].log+='00',
   a=>a.recent.reverse(),a=>delete a.best[6],a=>a.best[0]=a.best[6],
   a=>a.best[3].lap=1,a=>a.best[6].path=[],a=>a.best[6].score=9,
   a=>a.recent[0]=a.best[3].path[0],a=>a.path.push(a.recent[0])])bad(mutate)
 for(const area of [-1,1,10,2.5])g.no('tide',{key:'constellation',area})
})

test('V0.59 第八幅之后三位伙伴轮换收尾，首领第一波不触发，错过仍保留，伪造无效',()=>{
 const g=play(all)
 for(let i=0;i<8;i++){
   assert.equal(star(g.state).chase,undefined)
   voyage(g,i)
 }
 const opened=star(g.state)
 assert.equal(new Set(opened.chase).size,3)
 assert.equal(opened.comet,undefined)
 g.act('tide',{key:'constellation',area:5})
 function chase(miss){
   const lap=star(g.state).lap
   for(let n=0;n<3;n++){
     const s=star(g.state),i=s.gates[0].i,q=course(i,row(g.state,i)).q
     const finisher=s.chase[n]
     const f=miss&&n===2?(finisher+1)%10:finisher
     const {log}=solve(q,'surf',[f])
     for(let k=0;k<log.length;k+=2){
       const before=star(g.state).comet
       g.act('tide',input(q,k/2,f,log[k+1]))
       if(k+2<log.length&&n===2){
         const a=star(g.state)
         assert.equal(a.lap,lap)
         assert.deepEqual(a.comet,before)
       }
     }
     g.reload()
   }
   return star(g.state)
 }
 const won=chase(false)
 assert.deepEqual(won.comet,opened.chase)
 assert.ok(won.justWon)
 assert.notEqual(won.chase[0],opened.chase[0])
 const missed=chase(true)
 assert.deepEqual(missed.comet,won.comet)
 assert.equal(missed.justWon,false)
 assert.equal(missed.wear,5)
 const next=chase(false)
 assert.deepEqual(next.comet,missed.chase)
 assert.notDeepEqual(next.comet,won.comet)
 assert.equal(next.lap,11)
 for(const change of [a=>delete a.orbit,a=>a.orbit.crew='00',a=>a.orbit.start=7,a=>a.orbit.crew='510',
   a=>a.orbit.comet.lap++,a=>a.orbit.comet.path.pop(),a=>a.orbit.comet.path[1].log+='00',a=>delete a.orbit.comet]){
   const s=structuredClone(g.state)
   change(s.voyage.tides.atlas)
   assert.equal(valid(s),false)
 }
 console.log('Catches and re-colour',opened.chase,won.chase,missed.chase)
})

test('V0.59 新局在港口最佳与星图不能出现两份相互冲突的合法日志',()=>{
 const g=play(all)
 // Make the first boss finish a faster gold than the initial harbour
 // record. Then detach the two witnesses from both recent lists.
 for(let n=0;n<3;n++){
   const {i,goal}=star(g.state).gates[0],q=course(i,row(g.state,i)).q
   sail(g,i,plan(q,pilots,{goal}).log)
 }
 voyage(g,1)
 sail(g,4,solve(course(4,row(g.state,4)).q,'surf').log)
 const s=structuredClone(g.state),book=s.voyage.tides
 const run=book.atlas.best[0].path[2],b=tide(4,run)
 assert.deepEqual(run,book.ports[4].best[b.kind])
 assert.notEqual(book.ports[4].last.q,run.q)
 assert.ok(valid(s))
 run.log=solve(run.q,'surf').log
 assert.ok(tide(4,run).won)
 assert.notEqual(run.log,book.ports[4].best[b.kind].log)
 assert.equal(validTides(s),false)
 assert.equal(valid(s),false)
 const fake=structuredClone(g.state)
 fake.voyage.tides.atlas.lap+=60
 assert.equal(validTides(fake),false)
})
