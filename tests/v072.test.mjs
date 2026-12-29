import test from 'node:test'
import assert from 'node:assert/strict'
import {valid} from '../src/domain/game.ts'
import {optionsFor} from '../src/domain/actionPreview.ts'
import {tell,finishers} from '../src/domain/duel.ts'
import {patternFor,memoryOf,validMemory,cards} from '../src/domain/feint.ts'
import {guides,navigator,assignment,meeting} from '../src/domain/guides.ts'
import {board,canLink,fire,codeOf,familyId,previewRun,surge,pilotAllowed,stars,changeWatch,lastCaptain} from '../src/domain/homeward.ts'
import {forecast,example,sailingChoices} from '../src/ui/portGuide.ts'
import {passage} from '../src/domain/seas.ts'
import {markOf} from '../src/domain/sigils.ts'
import {play} from './seas-fixtures.mjs'
import {album,champ} from './v025-fixtures.mjs'
import {normal,paired,nodes,readArg,clearObject} from './v072-fixtures.mjs'
import {paired as legacy} from './v071-fixtures.mjs'

const ten=Array.from({length:10},(_,n)=>n),ports=[5,6,7,8,9,10],roads=[0,1,2]
function respond(g,skill=tell(g.state.activity)){
 const a=g.state.activity,actor=finishers(a)[0]??a.active
 if(actor!==a.active)g.act('switch',{family:actor})
 const args=readArg(g.state.activity,skill)
 g.act('attack',args)
 clearObject(g)
 return actor
}
function finish(g){
 const study=g.state.study,actor=respond(g)
 assert.ok(g.state.activity.volley.held)
 const shot={key:'star',family:actor,action:3}
 g.act('shoot',shot)
 g.no('shoot',shot)
 assert.deepEqual(g.state.study,study)
 assert.ok(valid(g.state))
 g.act('claim');g.no('claim')
}
test('T156 18 个敌人 × 两种配对 × 十二次实际胜利。读招可以连续成功，固定键、双键、三键、四拍循环均失效',()=>{
 let mistakes=0,echo=0
 for(const node of nodes)for(const k of [0,1]){
   let g=paired(node,k),history=''
   for(let win=0;win<12;win++){
     const a=g.state.activity,plan=patternFor(a),skill=tell(a)
     assert.equal(memoryOf(a).wins,win)
     assert.equal(plan.skill,skill)
     assert.ok(optionsFor(a).some(x=>x.skill===skill))
     if(plan.echo){
       echo++;assert.notEqual(plan.echo,skill)
       assert.ok(optionsFor(a).some(x=>x.skill===plan.echo))
     }else assert.ok(!win&&node[0]==='1')
     if(win===1){
       g.reload()
       assert.deepEqual(patternFor(g.state.activity),plan)
       const copy=play(g.state),old=g.state.voyage.rivals[node].last
       respond(copy,old)
       assert.ok(!copy.state.activity.volley.held)
       copy.act('attack',readArg(copy.state.activity,'light'));clearObject(copy)
       assert.ok(copy.state.activity.volley.held)
       assert.deepEqual(copy.state.study,g.state.study)
       mistakes++
     }
     history+=skill[0]
     assert.doesNotMatch(history,/(.)\1$|(...)\2$|(.{4})\3$/,node+' '+history)
     if(win>=3)assert.equal(new Set(history.slice(-4)).size,3)
     finish(g)
     const record=g.state.voyage.rivals[node]
     assert.ok(validMemory(record)&&record.wins===win+1&&record.last===skill)
     if(win<11){
       g.act('sail',{node})
       g=paired(node,k,g.state)
     }
   }
 }
 assert.equal(mistakes,36)
 assert.equal(echo,426)
})
test('T156 低能量、混合开局、拒绝重开重抽与快照篡改，兼容旧对局',()=>{
 for(const node of nodes){
   assert.equal(memoryOf(legacy(node).state.activity),undefined)
   const g=paired(node),a=g.state.activity
   for(const edit of [s=>{memoryOf(s.activity).wins=1},s=>{delete (s.activity.reef??s.activity.sea).rival},s=>{s.voyage.rivals[node]={wins:1,played:'guard',last:'light'}}]){
     const fake=structuredClone(g.state);edit(fake);assert.equal(valid(fake),false)
   }
   const shot=readArg(a)
   g.act('restart');g.reload()
   assert.deepEqual(memoryOf(g.state.activity),memoryOf(a))
   g.no('attack',shot)
   let m=memoryOf(a),history=''
   for(let i=0;i<256;i++){
     const turns=a.turns.map((x,k)=>({...x,skill:cards[(i*7+k+(i>>3))%3]}))
     const skill=patternFor({node,turns,reef:{rival:m}}).skill
     if(!i&&turns[1].skill==='burst')assert.notEqual(skill,'burst')
     history+=skill[0]
     assert.doesNotMatch(history,/(.)\1$|(...)\2$|(.{4})\3$/,history)
     if(i>=3)assert.equal(new Set(history.slice(-4)).size,3)
     m={wins:i+1,played:turns[0].skill,last:skill,...i?{trail:history.slice(-6,-1)}:{}}
     assert.ok(validMemory(m))
   }
 }
})
test('T156 连点双灯，复战按本次来袭救船，背旧答案只能追击',()=>{
 for(const node of ['3-2','3-4']){
   let from
   for(let n=0;n<5;n++){
     const g=normal(node,from)
     for(let k=0;k<2;k++){
       g.act('attack',{skill:'light'})
       if(g.state.activity.issued)g.pick()
     }
     const skill=tell(g.state.activity)
     if(!n)assert.equal(skill,'burst')
     const other=play(g.state)
     respond(other,cards.find(k=>k!==skill))
     other.act('attack',readArg(other.state.activity,'light'))
     assert.equal(passage(other.state.activity).boats,1)
     const actor=respond(g)
     assert.equal(passage(g.state.activity).boats,2)
     g.act('shoot',{key:'star',family:actor,action:3})
     g.act('claim');g.act('sail',{node});from=g.state
   }
 }
})
const base={aid:0,log:'',edition:33,helm:3,charter:'crew'}
const digit=t=>t<10?t:markOf(t)
test('T157 穷举全部三人组和前两棒，后五普通港至少需要五种专长，工具、合击、顺序都绕不开',()=>{
 const available=new Map()
 for(const i of ports){
   const pairs=new Set()
   for(const f of ten){
     const a={...base,log:''+f+surge(board(i,base))+'0'},b=board(i,a)
     for(const h of ten)if(h!==f){
       const legal=navigator(i,f)||navigator(i,h)
       if(legal){
         assert.ok(board(i,{...a,log:a.log+h+surge(b)+'0'}))
         pairs.add(''+f+h)
       }else for(const j of roads)for(let t=0;t<=25;t++)
         assert.equal(board(i,{...a,log:a.log+h+j+digit(t)}),undefined)
     }
   }
   available.set(i,pairs)
 }
 let count=0
 for(const a of ten)for(const b of ten)for(const c of ten)if(a<b&&b<c){
   const team=[a,b,c]
   const passes=ports.slice(0,5).filter(i=>team.some(f=>team.some(g=>available.get(i).has(''+f+g))))
   assert.ok(passes.length<=3)
   count++
 }
 assert.equal(count,120)
})
test('T157 所有外港第一棒无法跳过领航。先手留盾、接手追击与同一动作无专长实测对照',()=>{
 for(const i of ports){
   let stronger=0
   for(const f of ten)for(const j of roads){
     for(const friend of [undefined,1,2,3])for(const art of ['ward','bolt'])for(let tool=0;tool<10;tool++){
       const r={...base,aid:3,friend,wing:{id:1,level:3,art},log:''+f+j+tool}
       const b=board(i,r)
       if(b)assert.ok(!b.end&&b.step===1&&!b.wave)
     }
     const b=board(i,{...base,log:''+f+j+'0'})
     if(navigator(i,f)){
       assert.ok(b.ward&&!meeting(b))
       assert.equal(board(i,{...base,charter:undefined,log:''+f+j+'0'}).ward,false)
     }else{
       assert.ok(meeting(b))
       const choices=sailingChoices(b,f,ten,{ports:{}})
       assert.ok(choices.length&&choices.every(x=>navigator(i,x.f)))
       for(const h of guides(i))for(const j of roads)if(b.left[j]){
         const a=forecast(b,h,j,0),normal=forecast({...b,charter:undefined},h,j,0)
         if(a.total>normal.total)stronger++
       }
     }
   }
   assert.ok(stronger)
 }
})
test('T157 少人借用只在第二棒生效，借后回到原持有人，可正常完成和查战报',()=>{
 for(const i of ports)for(const count of [1,2,3]){
   const team=ten.filter(f=>!navigator(i,f)).slice(0,count),roster=Object.fromEntries(team.map(f=>[familyId(f),1]))
   const run=previewRun({ports:{},nets:['','']},i,team)
   assert.equal(assignment(i,team,false),'local')
   assert.equal(run.charter,'local')
   let b=board(i,run,roster)
   const guest=guides(i)[0]
   assert.equal(board(i,{...run,log:''+guest+'00'},roster),undefined)
   while(!b.end){
     const j=surge(b)
     const f=meeting(b)?guest:team.find(n=>pilotAllowed(b,run,n)&&(!changeWatch(b,run)||count===1||n!==b.previous))
     const tool=count===1&&changeWatch(b,run)&&!meeting(b)?22:0
     if(meeting(b)){
       for(let t=1;t<26;t++)assert.equal(board(i,{...run,log:run.log+f+j+digit(t)},roster),undefined)
       assert.equal(board(i,{...run,log:run.log+team[0]+j+'0'},roster),undefined)
     }
     run.log+=''+f+j+digit(tool)
     b=board(i,run,roster)
     assert.ok(b,JSON.stringify([i,count,run]))
     if(b.step===2){
       assert.equal(lastCaptain(run),team[0])
       for(const hero of team){
         assert.equal(canLink(b,hero),false)
         for(let t=10;t<=21;t++)assert.equal(board(i,{...run,log:run.log+hero+surge(b)+digit(t)},roster),undefined)
       }
     }
   }
   assert.ok(b.won)
   const r=example(i,run,24,2,team,undefined,true)
   if(r){
     const log=run.log.slice(0,3*(r.before.step+1))
     assert.deepEqual(board(i,{...run,log},roster),r.actual.after)
   }
 }
})
test('T158 真实首航与旧港重赛，保存恢复、伪造角色、老命令、重复提交与试航',()=>{
 const g=play(album)
 const team=Object.keys(g.state.growth.families).map(codeOf)
 const cast=(i,n,f,j,key='cast')=>({area:i,action:n,key,family:familyId(f),option:''+j+'0'})
 for(let i=0;i<11;i++){
   let r=previewRun(g.state.voyage.homeward??{ports:{},nets:['','']},i,team),b=board(i,r)
   if(i>=5)assert.equal(r.charter,'crew')
   while(!b.end){
     const f=team.find(x=>!b.step?!navigator(i,x):pilotAllowed(b,r,x)&&(!changeWatch(b,r)||b.previous!==x))
     const j=surge(b),command=cast(i,b.step,f,j,b.step?'cast':'portCast')
     if(meeting(b)){
       const bad=team.find(x=>x!==b.previous&&!navigator(i,x))
       g.no('expedition',cast(i,b.step,bad,j))
       g.no('expedition',cast(i,b.step,f,j,'trialCast'))
       g.no('expedition',cast(i,b.step,f,j,'crewCast'))
     }
     g.act('expedition',command);g.no('expedition',command)
     r=g.state.voyage.homeward.ports[i].run
     assert.deepEqual(board(i,r),fire(b,f,j,0))
     b=board(i,r)
   }
   assert.ok(b.won&&stars(b)>=1)
   assert.equal(assignment(i,team,true),undefined)
   g.reload()
 }
 assert.ok(valid(g.state)&&valid(champ))
 assert.deepEqual(g.state.study,album.study)
})
