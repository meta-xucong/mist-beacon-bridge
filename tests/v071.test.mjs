import test from 'node:test'
import assert from 'node:assert/strict'
import {valid,canInvite} from '../src/domain/game.ts'
import {intercept} from '../src/domain/relay.ts'
import {optionsFor} from '../src/domain/actionPreview.ts'
import {inDuel,tell,finishers,impact} from '../src/domain/duel.ts'
import {openings} from '../src/domain/firstWatch.ts'
import {bowView,doubleShot} from '../src/domain/starBow.ts'
import {earnsRainbow} from '../src/domain/scales.ts'
import {board,surge,changeWatch,pilotTurn} from '../src/domain/homeward.ts'
import {passage} from '../src/domain/seas.ts'
import {relayOptions} from '../src/ui/portGuide.ts'
import {markOf} from '../src/domain/sigils.ts'
import {play} from './seas-fixtures.mjs'
import {album} from './v025-fixtures.mjs'
import {openingGame} from './v070-fixtures.mjs'
import {normal,nodes,paired,clearObject,readArg} from './v071-fixtures.mjs'

function read(g,skill=tell(g.state.activity),family=g.state.activity.active){
 if(family!==g.state.activity.active)g.act('switch',{family})
 g.act('attack',readArg(g.state.activity,skill))
 clearObject(g)
 return g.state.activity
}

test('T153 四岛全部 36 条推荐开局都要观察第三击，一张题支持失手追回。贫能不要求大招',()=>{
 const signs=new Set()
 let distinct=0
 for(const node of nodes)for(const k of [0,1]){
   const g=paired(node,k),prefix=g.state,a=prefix.activity
   assert.ok(inDuel(a)&&a.roundsDone===2&&a.fog>0&&!a.volley.held,node)
   assert.deepEqual(openings(a),[])
   assert.ok(!canInvite(prefix))
   const move=tell(a),options=optionsFor(a)
   signs.add(move)
   assert.ok(options.some(x=>x.skill===move))
   assert.ok(a.energy>=2||move!=='burst')
   const w=play(prefix),miss=options.find(x=>x.skill!==move).skill
   const next=read(w,miss)
   assert.ok(!next.volley.held&&next.fog<a.fog&&next.fog>0,node+' '+k+' '+miss)
   w.reload()
   const finish=read(w,'light')
   assert.ok(finish.volley.held&&!finish.issued)
   assert.ok(!earnsRainbow(finish)&&!finish.party.some(id=>doubleShot(finish,id)))
   assert.deepEqual(w.state.study,prefix.study)
   const actor=finishers(a)[0]
   if(actor!==a.turns[0].active)distinct++
   assert.ok(actor&&actor!==a.active)
   const got=read(g,move,actor)
   assert.ok(got.volley.held&&got.roundsDone===3)
   assert.deepEqual(g.state.study,prefix.study)
   assert.deepEqual(bowView(g.state).slots.filter(x=>x.double).map(x=>x.id),[actor])
   g.act('shoot',{key:'star',family:actor,action:3})
   g.reload()
   assert.ok(earnsRainbow(g.state.activity)&&valid(g.state))
   g.no('shoot',{key:'star',family:actor,action:3})
 }
 assert.ok(distinct>0)
 assert.equal(signs.size,3)
 assert.equal(nodes.length,18)
})
test('T153 自选技能树逐条重放，无二击提前结束、无入场外的第二次扣题，超量伤害保留追击',()=>{
 const branches=[0,0,0,0,0]
 for(const node of nodes){
   const g=normal(node),start=g.state.activity
   assert.equal(inDuel(openingGame(node).state.activity),false)
   for(const n of [0,1]){
     const a={...start,turns:Array(n).fill({active:start.active,skill:'light'})}
     for(const fog of [6,9,24,98])assert.equal(impact(a,fog,'burst',9999),Math.ceil(fog/2))
   }
   const visit=from=>{
     const a=from.activity
     if(a.volley.held){
       assert.ok(a.roundsDone===3||a.roundsDone===4)
       branches[a.roundsDone]++
       return
     }
     const choices=optionsFor(a)
     assert.ok(choices.length&&a.roundsDone<4&&!a.issued)
     if(a.roundsDone===2)assert.ok(choices.some(x=>x.skill===tell(a)))
     for(const move of choices){
       if(a.roundsDone===3&&move.skill!=='light')continue
       const branch=play(from)
       if(a.roundsDone>=2)read(branch,move.skill)
       else{
         branch.act('attack',{skill:move.skill})
         if(branch.state.activity.issued){assert.equal(a.roundsDone,0);branch.pick()}
         clearObject(branch)
       }
       assert.ok(valid(branch.state))
       visit(branch.state)
     }
   }
   visit(g.state)
 }
 assert.deepEqual(branches.slice(3),[88,157])
})
test('T154 不换手可胜，但无双箭。换人未出手、错误角色、重复出招、提前伸网及回合伪造均无效',()=>{
 let different=0
 for(const node of nodes){
   const g=paired(node),a=g.state.activity,args=readArg(a)
   g.no('invite');g.no('befriend')
   g.no('shoot',{key:'star',family:a.active,action:2})
   g.no('attack',{skill:tell(a)})
   g.no('attack',{...args,action:1})
   g.no('attack',{...args,key:'pair70'})
   g.no('attack',{...args,action:NaN})
   g.no('attack',{...args,option:'0'})
   const wrong=play(g.state),actor=finishers(a)[0]
   wrong.act('switch',{family:actor})
   wrong.no('attack',args)
   const next=read(g)
   assert.ok(next.volley.held&&!earnsRainbow(next))
   assert.ok(next.party.every(id=>!doubleShot(next,id)))
   g.no('attack',args)
   const bad=structuredClone(g.state)
   bad.activity.turns[2].skill=tell(a)==='light'?'guard':'light'
   assert.equal(valid(bad),false)
   const other=a.party.find(id=>id!==a.active&&!finishers(a).includes(id))
   if(other){
     const alt=paired(node)
     assert.equal(earnsRainbow(read(alt,tell(a),other)),false)
     different++
   }
 }
 assert.ok(different>0)
})
test('T154 手选三人路线也可获得精准奖励，不需要走推荐的前两招',()=>{
 const g=normal('2-1')
 for(const family of ['F02','F04']){
   if(g.state.activity.active!==family)g.act('switch',{family})
   g.act('attack',{skill:'guard'})
   if(g.state.activity.issued)g.pick()
 }
 const b=read(g,'burst','F01')
 assert.ok(!intercept(b))
 assert.ok(earnsRainbow(b)&&doubleShot(b,'F01'))
 assert.ok(!doubleShot(b,'F04'))
 g.reload()
 assert.ok(valid(g.state))
})
test('T154 熔炉连续加火，破壳带回两船，失手能通关但错过护送',()=>{
 for(const node of ['3-2','3-4']){
   const g=normal(node)
   for(let i=0;i<2;i++){
     g.act('attack',{skill:'light'})
     if(g.state.activity.issued)g.pick()
   }
   assert.equal(tell(g.state.activity),'burst')
   const other=play(g.state)
   assert.equal(passage(read(g,'burst')).boats,2)
   read(other,'light')
   assert.equal(passage(read(other,'light')).boats,1)
 }
})
test('T155 11 港 × 90 对首发顺序逐一验证。第三棒两名原搭档不能通过任意水路、工具或合击代打',()=>{
 let checks=0,passed=0
 for(let i=0;i<11;i++)for(let f=0;f<10;f++)for(let g=0;g<10;g++)if(f!==g){
   let run={aid:0,log:'',edition:33,helm:3},b=board(i,run)
   for(const hand of [f,g]){
     assert.ok(!b.end)
     run.log+=String(hand)+surge(b)+'0'
     b=board(i,run)
   }
   if(b.end)continue
   assert.ok(pilotTurn(b,run))
   checks++
   const third=Array.from({length:10},(_,k)=>k).find(k=>k!==f&&k!==g)
   for(const used of [f,g])for(const j of [0,1,2])if(b.left[j]){
     for(let t=0;t<=25;t++)assert.equal(board(i,{...run,log:run.log+used+j+(t<10?t:markOf(t))}),undefined)
   }
   while(!b.end){
     const actor=b.step===2?third:changeWatch(b,run)?(b.previous+1)%10:b.previous
     run.log+=String(actor)+surge(b)+'0'
     b=board(i,run)
     assert.ok(b)
   }
   if(b.won)passed++
 }
 assert.equal(checks,990)
 assert.equal(passed,990)
})
test('T155 真实存档恢复、先前版本续航、少人出口、拒绝伪装挑战和重放',()=>{
 const g=play(album)
 const cast=(action,family,key='cast',option='00')=>({area:0,action,family,key,option})
 g.no('expedition',cast(0,'F01','trialCast'))
 g.act('expedition',cast(0,'F01','crewCast'))
 g.no('expedition',cast(1,'F01'))
 g.act('expedition',cast(1,'F02','cast','20'))
 g.reload()
 const r=g.state.voyage.homeward.ports[0].run
 assert.equal(r.helm,3)
 assert.deepEqual(relayOptions(board(0,r),1,0,[2,3,4,5]),[])
 assert.equal(board(0,r,{F01:1,F02:1}),undefined)
 assert.ok(board(0,{...r,helm:2},{F01:1,F02:1}))
 assert.ok(board(0,{...r,helm:1,log:'000'},{F01:1}))
 assert.equal(board(0,{...r,helm:4}),undefined)
 const j=surge(board(0,r)),ok=cast(2,'F03','cast',j+'0')
 for(const who of ['F01','F02'])g.no('expedition',{...ok,family:who})
 g.act('expedition',ok)
 g.no('expedition',ok)
 g.reload()
 const fake=structuredClone(g.state)
 fake.voyage.homeward.ports[0].run.log=r.log+'0'+j+'0'
 assert.equal(valid(fake),false)
 assert.ok(valid(g.state))
})
