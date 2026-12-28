import {hello,train} from './hello.ts'
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {command,initial} from '../src/domain/model.ts'
import {apply,canInvite,valid} from '../src/domain/game.ts'
import {exposed,inspect,lamp,pathHint} from '../src/domain/reef.ts'
import {crossing,better,recordKey,filled} from '../src/domain/crossing.ts'
import {question,rules} from '../src/domain/content.ts'
import {pack,unpack} from '../src/platform/save.ts'

function step(s,type,args={}){
 const c=command(s,type,args),r=apply(s,c)
 assert.ok(r.ok,[s.activity.node,type,JSON.stringify(args),s.activity.phase,r.reason].join(' '))
 assert.equal(apply(r.state,c).ok,false)
 return r.state
}
const no=(s,type,args={})=>assert.equal(apply(s,command(s,type,args)).ok,false)
const reload=s=>unpack(pack(s),s.mode)
const enter=(s,node,key)=>step(step(s,'sail',{node}),'land',{key})
function solve(s,wrong=false){
 const q=question(s.activity.issued.item)
 if(wrong){
   s=step(s,'pick',{option:q.choices.find(c=>c.id!==q.answer).id})
   s=reload(s)
 }
 return step(s,'pick',{option:q.answer})
}
const light=s=>lamp(s.activity)?s:solve(step(s,'charge'))
const hit=(s,key)=>step(light(s),'attack',{skill:{L:'light',G:'guard',B:'burst'}[key]})
function finish(s,invite=false,wrong=false){
 for(let n=0;n<50&&s.activity.phase!=='won';n++){
   const a=s.activity,k=exposed(a)
   if(k)s=step(s,'secure',{key:k})
   else if(!lamp(a))s=solve(step(s,'charge'),wrong)
   else s=step(s,'attack',{skill:pathHint(a)})
 }
 if(invite&&canInvite(s))s=solve(hello(s,step))
 return step(s,'claim')
}
function start(family='F02',invite=false,last=5,wrong=false){
 let s=step(step(initial('island'),'start'),'adopt',{family})
 for(let n=1;n<=last;n++)s=finish(enter(s,'1-'+n),invite,wrong)
 return s
}
function run(s,moves,wrong=false){
 for(const move of moves){
   if(!lamp(s.activity))s=solve(step(s,'charge'),wrong)
   const before=crossing(s.activity)
   no(s,'secure',{key:'bridge'})
   s=hit(s,move)
   assert.notEqual(before,crossing(s.activity))
   const key=exposed(s.activity)
   if(key){
     no(s,'attack',{skill:'light'})
     const after=step(reload(s),'secure',{key})
     no(after,'secure',{key})
     s=after
   }
   s=reload(s);assert.ok(s)
 }
 return s
}
for(const family of rules.starters)for(const squad of [false,true]){
 test('六站双潮双航道 · '+family+' · '+(squad?'收集':'单宠'),()=>{
  const map=start(family,squad,5,squad)
  no(step(map,'sail',{node:'1-6'}),'land',{key:'B'})
  const first=enter(map,'1-6')
  const correct=run(first,'LLGBLGL'),fixed=run(first,'LLGBLLL')
  assert.equal(fixed.activity.phase,'choose')
  assert.ok(crossing(fixed.activity).missed)
  assert.equal(finish(fixed).voyage.docking.stable,false)
  let s=step(step(correct,'claim'),'harbor')
  for(const pattern of ['A','B'])for(const fast of [true,false]){
    const open=enter(s,'1-6',pattern==='B'?'B':undefined)
    const moves=(pattern==='A'?'LLG':'LGL')+(fast?'BLGL':'LGLLL')
    const end=run(open,moves,squad)
    const d=end.voyage.docking
    assert.deepEqual([d.pattern,d.route,d.moves,d.stable,d.aid],[pattern,fast?'fast':'escort',fast?7:8,true,false])
    assert.deepEqual([end.activity.phase,end.activity.reef.bulbs.length,end.growth.shells,end.growth.xp],['won',4,45,70])
    assert.deepEqual(end.activity.turns.filter(v=>v.secured).map(v=>v.exposed),['anchor','ferry','bridge'])
    assert.ok(end.voyage.crossings[recordKey(d)])
    assert.deepEqual(run(open,moves,!squad).activity.turns,end.activity.turns)
    if(pattern==='B'){
      const old=run(open,'LLGBLLL')
      assert.ok(crossing(old.activity).missed)
      assert.equal(old.activity.phase,'choose')
    }
    s=step(end,'claim')
  }
  assert.equal(Object.keys(s.voyage.crossings).length,4)
  const next=enter(step(s,'travel',{area:1}),'2-1')
  assert.equal(next.activity.reef,undefined)
  assert.ok(step(next,'attack',{skill:'light'}).activity.issued)
 })
}
test('偏移只一格，重开不换潮、不加援助，纯盾失败后援助分开',()=>{
 const map=step(start('F03',false,6),'harbor')
 const s=enter(map,'1-6','B')
 let z=run(s,'LL')
 assert.equal(inspect(z.activity).hit,0)
 assert.equal(inspect(hit(z,'G').activity).hit,2)
 assert.ok(crossing(z.activity).drift)
 z=hit(z,'L');assert.equal(crossing(z.activity).drift,false)
 assert.equal(crossing(z.activity).bolts,1)
 const restarted=step(z,'restart')
 assert.equal(restarted.activity.reef.pattern,'B')
 assert.equal(restarted.activity.limit,s.activity.limit)
 const pending=step(restarted,'charge'),i=pending.activity.issued
 const reissued=step(step(pending,'restart'),'charge')
 assert.equal(reissued.activity.issued.item,i.item)
 assert.equal(reissued.activity.issued.issue,i.issue)
 for(const edit of [x=>x.reef.pattern='A',x=>x.turns[1].rescue.missed=false,x=>x.turns[0].incoming=9,
    x=>x.reef.edition=10,x=>x.energy=0,x=>x.turns.reverse(),x=>x.id='other']){
   const forged=structuredClone(z);edit(forged.activity);assert.equal(valid(forged),false)
 }
 let lost=s
 for(let n=0;n<40&&lost.activity.phase!=='lost';n++)lost=hit(lost,'G')
 assert.equal(lost.activity.phase,'lost')
 no(lost,'secure',{key:'bridge'})
 const retry=step(lost,'begin',{node:'1-6'})
 assert.equal(retry.activity.reef.pattern,'B')
 assert.ok(retry.activity.limit>s.activity.limit)
 const end=run(retry,'LGLBLGL')
 assert.ok(end.voyage.docking.aid)
 assert.ok(end.voyage.crossings[recordKey(end.voyage.docking)])
 const d=end.voyage.docking
 assert.ok(!better({...d,stable:false,moves:1},d))
 assert.ok(better({...d,hp:d.hp+1},d))
 assert.ok(!better({...d,limit:d.limit+4},d))
})
function evolve(s,family){return step(step(step(train(step(s,'crew'),step,family),'evolve',{family}),'crew'),'harbor')}
test('桥洞抢拉浮木、水下托绳压绳和风火传递只消费一次',()=>{
 const rush=hit(enter(start('F02',false,1),'1-2'),'L')
 assert.equal(inspect(rush.activity).float,'rope')
 const raised=step(reload(rush),'secure',{key:'rope',option:'float'})
 no(raised,'secure',{key:'rope',option:'float'})
 assert.equal(lamp(raised.activity),lamp(rush.activity))
 const coast=evolve(start('F02',true,3),'F02')
 const dive=hit(enter(coast,'1-4'),'L')
 assert.equal(inspect(dive.activity).partner,'F04')
 assert.equal(inspect(dive.activity).float,'bubble')
 const swap=step(reload(dive),'switch',{family:'F04'})
 assert.equal(swap.activity.energy,dive.activity.energy)
 assert.equal(inspect(swap.activity).moves.light.scene,'压绳')
 const lock=hit(swap,'L')
 assert.equal(exposed(lock.activity),'bubble')
 const float=step(dive,'secure',{key:'bubble',option:'float'})
 assert.equal(inspect(float.activity).float,undefined)
 const land=evolve(start('F03',true,4),'F01')
 const fly=step(light(enter(land,'1-5')),'switch',{family:'F01'})
 const wind=hit(hit(fly,'L'),'L')
 assert.equal(inspect(wind.activity).partner,'F03')
 const fire=step(light(reload(wind)),'switch',{family:'F03'})
 assert.equal(inspect(fire.activity).moves.light.scene,'传火')
 const bell=hit(fire,'L')
 assert.equal(exposed(bell.activity),'bell')
 assert.equal(inspect(step(bell,'secure',{key:'bell'}).activity).partner,undefined)
 assert.equal(inspect(hit(light(wind),'L').activity).partner,undefined)
})

// V0.12: start, finish and hit above only use public game commands.
test('相识 · 四种动作、半途退出、错序、同伴和确认回调都不能越过本场',()=>{
 for(const [n,starter,family,keys] of [
  [2,'F02','F04',['wedge','tap']],[3,'F02','F01',['leaf']],
  [4,'F03','F02',['fish','star']],[5,'F01','F03',['sun','moon','sun']]
 ]){
  let s=enter(start(starter,false,n-1),'1-'+n)
  no(s,'invite')
  for(let j=0;j<32&&s.activity.phase!=='won';j++){
   const a=s.activity
   s=exposed(a)?step(s,'secure',{key:exposed(a)}):lamp(a)?step(s,'attack',{skill:pathHint(a)}):light(s)
  }
  const baseline=s
  assert.ok(canInvite(s))
  no(s,'befriend',{family,key:keys[0]})
  s=reload(step(s,'invite'))
  no(s,'claim');no(s,'invite');no(s,'attack',{skill:'light'})
  no(s,'befriend',{family:starter,key:keys[0]});no(s,'befriend',{family,key:'unknown'})
  if(keys.length>1)no(s,'befriend',{family,key:keys[1]})
  assert.deepEqual(step(s,'cancelInvite').activity,baseline.activity)
  for(const key of keys){
    assert.ok(canInvite(s))
    const bad=structuredClone(s)
    bad.activity.contact.push('bad')
    assert.equal(valid(bad),false)
    s=reload(step(s,'befriend',{family,key}))
  }
  assert.equal(s.activity.phase,'invite')
  const card=question(s.activity.issued.item)
  s=step(s,'pick',{option:card.choices.find(x=>x.id!==card.answer).id})
  const saved=s.activity.issued
  s=step(reload(step(s,'cancelInvite')),'invite')
  assert.equal(s.activity.issued.issue,saved.issue);assert.equal(s.activity.issued.first,'wrong')
  s=solve(s)
  assert.equal(s.growth.families[family],1)
  assert.equal(s.growth.xp,baseline.growth.xp);assert.equal(s.growth.shells,baseline.growth.shells)
  no(s,'befriend',{family,key:keys.at(-1)});no(s,'invite')
 }
})
test('低雾 · 不改变灯、体力和题，压楔中断、挂起回港和再来',()=>{
 let s=enter(start('F03',false,1),'1-2')
 s=run(s,'GLL')
 assert.equal(s.activity.phase,'choose');assert.ok(canInvite(s))
 const meet=step(step(s,'invite'),'befriend',{family:'F04',key:'wedge'})
 const suspended=reload(step(meet,'harbor'))
 no(suspended,'claim');no(suspended,'crew')
 const back=step(suspended,'resume')
 assert.deepEqual(back.activity,meet.activity)
 const cancel=step(back,'cancelInvite')
 assert.deepEqual(cancel.activity,s.activity);assert.deepEqual(cancel.study,s.study)
 const ready=step(back,'befriend',{family:'F04',key:'tap'})
 assert.equal(solve(ready).activity.outcome,'invite')
})
test('培养 · 30 经验、新收本人未出手、港口两步恢复与替补',()=>{
 const less=step(start('F02',true,2),'crew')
 no(less,'evolve',{family:'F02'})
 let s=step(start('F02',true,5),'crew')
 assert.equal(s.growth.squad.length,3);assert.equal(Object.keys(s.growth.families).length,4)
 assert.deepEqual(s.voyage.pets.memories.F02,{kind:'fight',act:'清雾',node:'1-1'})
 no(s,'rehearse',{family:'F02',key:'burst'})
 for(const family of ['F01','F04','F03'])no(s,'evolve',{family})
 const old=s
 no(s,'rehearse',{family:'F03',key:'light'})
 s=reload(step(s,'rehearse',{family:'F03',key:'burst'}))
 no(s,'rehearse',{family:'F03',key:'burst'})
 no(s,'evolve',{family:'F03'})
 const left=step(step(s,'harbor'),'crew')
 no(left,'rehearse',{family:'F03',key:'light'})
 const switched=step(s,'rehearse',{family:'F01',key:'light'})
 no(switched,'rehearse',{family:'F03',key:'light'})
 s=step(s,'rehearse',{family:'F03',key:'light'})
 no(s,'rehearse',{family:'F03',key:'burst'})
 assert.deepEqual(s.growth,old.growth);assert.deepEqual(s.study,old.study)
 s=step(s,'evolve',{family:'F03'})
 assert.equal(s.growth.families.F03,2)
 const bad=structuredClone(s);delete bad.voyage.pets.memories.F03
 assert.equal(valid(bad),false)
 let map=step(step(s,'crew'),'harbor')
 const visit=enter(map,'1-1')
 const a=step(light(visit),'switch',{family:'F04'})
 const end=finish(hit(a,'G'))
 assert.deepEqual(end.voyage.pets.memories.F04,{kind:'fight',act:'挡浪',node:'1-1'})
 assert.deepEqual(end.voyage.pets.memories.F02,old.voyage.pets.memories.F02)
})
test('花冠 · 三个阈值，重访不增、跨日不改、缺蟹保留、一次收藏和战力相同',()=>{
 const counts=new Set(),flower=key=>({family:'F04',key})
 for(const starter of rules.starters){
  let s=start(starter,false,1),at=s.voyage.pets.at
  counts.add(at)
  for(const node of ['1-2','1-3','1-4','1-5']){
    no(s,'garland',flower('give'))
    s=finish(enter(s,node))
    const again=finish(enter(s,node))
    const clock=apply(again,command(again,'crew'),'2031-01-02')
    assert.ok(clock.ok);assert.equal(clock.state.voyage.pets.at,at)
    assert.equal(again.voyage.pets.at,at)
    if([2,3,5][at-1]===s.growth.clears.length)break
  }
  const before=s
  s=reload(step(s,'garland',flower('give')))
  assert.equal(s.voyage.pets.crown,'kept')
  assert.deepEqual(s.growth,before.growth);assert.deepEqual(s.study,before.study)
  no(s,'garland',flower('give'));no(s,'garland',flower('wear'))
  s=finish(enter(s,'1-2'),true)
  const own=step(s,'crew')
  assert.equal(own.voyage.pets.memories.F04,undefined)
  const worn=step(own,'garland',flower('wear'))
  no(worn,'garland',flower('wear'));no(worn,'garland',flower('give'))
  const plain=step(worn,'garland',flower('keep'))
  const launch=v=>inspect(enter(step(step(v,'lead',{family:'F04'}),'harbor'),'1-2').activity)
  assert.deepEqual(launch(worn),launch(plain))
  for(const k of [at%3+1,0,4,1.5,null]){
    const bad=structuredClone(s);bad.voyage.pets.at=k;assert.equal(valid(bad),false)
  }
 }
 assert.deepEqual([...counts].sort(),[1,2,3])
})
test('榕根 · 只有已通关后的普通重战，重载、稳一次、再漂、正常扣血、必须手动解扣',()=>{
 const coast=start('F03',false,5),first=enter(coast,'1-6')
 no(light(first),'moor')
 const win=reload(run(first,'LLGLGLLL'))
 assert.equal(win.activity.reef.root,undefined)
 const port=step(step(win,'claim'),'harbor')
 const revisit=enter(port,'1-6','B')
 no(revisit,'moor')
 const edge=hit(revisit,'L')
 const stable=reload(step(edge,'moor'))
 no(stable,'moor')
 const plain=hit(edge,'L'),safe=hit(stable,'L')
 assert.equal(safe.activity.health,plain.activity.health);assert.equal(edge.activity.health-safe.activity.health,9)
 assert.equal(crossing(plain.activity).drift,true)
 assert.equal(crossing(safe.activity).drift,false);assert.equal(crossing(safe.activity).rootUsed,true)
 assert.equal(crossing(safe.activity).post,false);assert.equal(exposed(safe.activity),undefined)
 assert.equal(safe.activity.turns.at(-1).skill,'light');assert.deepEqual(safe.study,plain.study)
 no(light(plain),'moor');no(light(safe),'moor')
 const next=run(safe,'LLL')
 assert.equal(crossing(next.activity).drift,true)
 const won=run(safe,'LLGBLGL')
 assert.equal(won.activity.phase,'won')
 assert.equal(won.activity.reward,false);assert.deepEqual(won.growth,port.growth)
 assert.equal(won.voyage.rescue,undefined)
 assert.deepEqual(won.activity.turns.filter(t=>t.secured).map(t=>t.exposed),['anchor','ferry','bridge'])
 const task=step(step(port,'mission',{key:'R1'}),'land')
 no(task,'moor');assert.equal(task.activity.reef,undefined)
 no(enter(step(port,'travel',{area:1}),'2-1'),'moor')
 for(const edit of [a=>a.reef.moor=0,a=>a.reef.moor=3,a=>a.reef.moor=-1,
    a=>delete a.reef.root,a=>delete a.reef.moor,a=>a.turns[1].rescue.rootUsed=false]){
   const bad=structuredClone(safe);edit(bad.activity);assert.equal(valid(bad),false)
 }
})
test('老档 · 封存旧资格，晚到者不继承，旧重战不添榕根，新开局才有',()=>{
 const old=step(step(start('F01',false,6),'harbor'),'sail',{node:'1-6'})
 delete old.voyage.scales;delete old.voyage.pets;delete old.activity.reef.root;delete old.activity.reef.relay
 old.activity.id=old.activity.id.replace('/pets12/root/c13','')
 assert.ok(valid(old))
 const resumed=step(reload(old),'land')
 no(light(resumed),'moor')
 const m=finish(resumed)
 assert.equal(m.voyage.pets.memories.F01.kind,'legacy')
 assert.ok(enter(m,'1-6').activity.reef.root)
 const crab=step(finish(enter(m,'1-2'),true),'crew')
 no(crab,'evolve',{family:'F04'})
 assert.equal(step(crab,'evolve',{family:'F01'}).growth.families.F01,2)
 assert.equal(step(crab,'garland',{family:'F04',key:'give'}).voyage.pets.crown,'worn')
})

test('0.13 指定航道、目标冻结、实际路线、同招体力、旧航程及援助隔离',()=>{
 const args={node:'1-6',key:'B',option:'escort'}
 no(start('F01'),'sail',args)
 const map=step(start('F02',true,6),'harbor')
 for(const v of [{key:'C'},{option:'quiet'},{node:'1-5'}])no(map,'sail',{...args,...v})
 const open=step(map,'sail',args)
 no(open,'land',{key:'B'})
 const b=step(open,'land')
 const again=step(reload(run(b,'L')),'restart')
 assert.equal(again.activity.reef.target,'escort')
 assert.equal(again.activity.reef.pattern,'B')
 let s=run(again,'LGL')
 assert.equal(pathHint(s.activity),'light')
 s=run(s,'BLGL')
 const d=s.voyage.docking
 assert.equal(recordKey(d),'0.13/1-6/B/fast/solo')
 assert.ok(!s.voyage.crossings['0.13/1-6/B/escort/solo'])
 assert.deepEqual([s.growth.shells,s.growth.xp,s.activity.reward],[45,70,false])
 const bad=structuredClone(s)
 bad.activity.reef.target='fast';assert.ok(!valid(bad))
 const old=structuredClone(b)
 delete old.activity.reef.relay;delete old.activity.reef.target
 old.activity.id=old.activity.id.replace('/c13/goal-B-escort','')
 assert.ok(valid(old))
 const prior=run(reload(old),'LGLBLGL')
 assert.equal(recordKey(prior.voyage.docking),'0.11/1-6/B/fast/solo')
 const modern=run(enter(step(prior,'claim'),'1-6','B'),'LGLBLGL')
 assert.ok(modern.voyage.crossings['0.11/1-6/B/fast/solo'])
 assert.equal(modern.voyage.beforeDock,undefined)
 assert.equal(better({...d,hp:18,limit:20},{...d,hp:27,limit:30}),false)
 assert.equal(better({...d,hp:19,limit:20},{...d,hp:27,limit:30}),true)
})
test('0.13 两席交换、旗和船舵、空余额、旧回调与非法装备',()=>{
 let s=start('F02',true,6)
 const entry=s
 s=step(s,'shop')
 no(s,'conduct',{key:'star'})
 for(const key of ['star','flag']){
   s=step(s,'buy',{key})
   no(s,'buy',{key})
 }
 assert.equal(s.growth.shells,0)
 assert.deepEqual(s.voyage.wear.sort(),['flag','star'])
 s=reload(step(s,'conduct',{key:'star'}))
 no(s,'conduct',{key:'star'});no(s,'conduct',{key:'moon'})
 assert.equal(s.voyage.guide,'star')
 assert.equal(s.growth.shells,0)
 let c=step(step(s,'harbor'),'crew')
 const g=c.growth
 assert.deepEqual(g.squad,['F02','F04','F01'])
 const edit={family:'F03',key:'F04'}
 no(entry,'exchange',edit)
 for(const bad of [{family:'F10'},{key:'F03'},{key:'__proto__'},{family:'F04'}])no(c,'exchange',{...edit,...bad})
 c=reload(step(c,'exchange',edit))
 assert.deepEqual(c.growth.squad,['F02','F03','F01'])
 c=step(c,'exchange',{family:'F01',key:'F02'})
 assert.deepEqual(c.growth.squad,['F01','F03','F02'])
 assert.deepEqual(c.growth.families,g.families)
 assert.deepEqual(c.study,entry.study)
})
test('0.13 换手不能空刷，四家各有作用，重载和逐拍回放验证，实战同招提升',()=>{
 const raw=start('F02',true,6)
 const choose=(id,key='F02')=>step(step(step(raw,'crew'),'exchange',{family:id,key}),'harbor')
 const swap=(z,family)=>step(light(z),'switch',{family})
 const base=choose('F01')
 const standard=run(enter(base,'1-6','B'),'LGLLGLLL')
 let s=run(enter(step(standard,'claim'),'1-6','B'),'L')
 assert.equal(inspect(s.activity).passes.F02,'guard')
 const focus=swap(s,'F02')
 no(focus,'switch',{family:'F04'})
 assert.equal(crossing(focus.activity).relay,undefined)
 const saved=run(reload(focus),'G')
 assert.equal(crossing(saved.activity).relay,'F02')
 const fish=run(swap(saved,'F01'),'LL')
 assert.equal(fish.activity.turns[2].rescue.relay,'F01')
 const back=run(swap(fish,'F02'),'G')
 const win=run(swap(back,'F01'),'LLL')
 const dock=win.voyage.docking
 assert.equal(fish.activity.health,fish.activity.limit)
 assert.equal(inspect(fish.activity).passes.F02,undefined)
 assert.equal(crossing(back.activity).relay,undefined)
 assert.equal(dock.relays,3)
 assert.equal(dock.moves,8)
 assert.deepEqual(win.voyage.beforeDock,standard.voyage.docking)
 assert.ok(better(dock,win.voyage.beforeDock))
 console.log('同招护送',win.voyage.beforeDock.hp,'→',dock.hp,'/',dock.limit)
 const forgeries=[
   z=>z.activity.turns[2].rescue.relay='F03',z=>z.voyage.docking.relays++,
   z=>z.voyage.beforeDock.route='fast',z=>z.voyage.docking.hp++,
   z=>delete z.activity.reef.relay
 ]
 for(const change of forgeries){const broken=structuredClone(win);change(broken);assert.equal(valid(broken),false)}
 const crab=run(swap(s,'F04'),'G')
 assert.equal(crossing(crab.activity).brace,true)
 const shield=run(crab,'LLL')
 assert.equal(crossing(shield.activity).drift,false)
 assert.equal(crossing(shield.activity).brace,false)
 const spark=run(enter(choose('F03','F04'),'1-6'),'LLG')
 const fire=run(swap(spark,'F03'),'B')
 assert.equal(crossing(fire.activity).cover,true)
 const ember=run(fire,'L')
 assert.equal(ember.activity.health,fire.activity.health)
 assert.equal(crossing(ember.activity).cover,undefined)
})
test('0.13 进化队与单宠分别走完四格，普通重战无额外证明',()=>{
 for(const solo of [false,true]){
   let s=start('F02',!solo,6)
   if(!solo){
     s=step(s,'crew')
     if(!s.voyage.pets.memories.F02)s=train(s,step,'F02')
     s=step(step(s,'evolve',{family:'F02'}),'crew')
   }
   s=step(s,'harbor')
   const prizes=s.voyage.rescue?.prizes
   for(const key of ['A','B'])for(const option of ['fast','escort']){
     const args={node:'1-6',key,option}
     const finish=run(step(step(s,'sail',args),'land'),(key==='A'?'LLG':'LGL')+(option==='fast'?'BLGL':'LGLLL'))
     assert.equal(finish.voyage.docking.stable,true)
     assert.deepEqual(finish.voyage.rescue?.prizes,prizes)
     assert.deepEqual([finish.growth.shells,finish.growth.xp],[45,70])
     s=step(finish,'claim')
   }
   assert.equal(Object.keys(s.voyage.crossings).length,4)
   assert.equal(filled(s.voyage.crossings),4)
   const entries=Object.values(s.voyage.crossings)
   assert.equal(filled([{...entries[0],aid:true},{...entries[1],stable:false},{...entries[2],edition:undefined},entries[3]]),1)
 }
})
