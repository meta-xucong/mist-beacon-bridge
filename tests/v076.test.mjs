import test from 'node:test'
import assert from 'node:assert/strict'
import {valid,apply} from '../src/domain/game.ts'
import {command} from '../src/domain/model.ts'
import {archive,inspectArchive} from '../src/platform/archive.ts'
import {nativePath} from '../src/domain/relay.ts'
import {drills,needsPractice} from '../src/domain/companions.ts'
import {chartSail,emptySail,validSail} from '../src/domain/starSail.ts'
import {actor,sign,liftStar,beacon,skyRoster,newFlight,lightFigure,vivid,target} from '../src/domain/voyageStars.ts'
import {chartCourse} from '../src/domain/skyCourse.ts'
import {present} from '../src/ui/model.ts'
import {play} from './seas-fixtures.mjs'
import {album} from './v025-fixtures.mjs'
import {plans,best,planFor} from './v076-plans.mjs'
import {travel,startFrom,storyFrom,cross,at,makeTeam,sailOne} from './v076-crew.mjs'
import {race,normal,next,purple,nodes} from './v076-fixtures.mjs'
import * as prev from './v075-fixtures.mjs'

function train(level=3){
 const g=play(album)
 g.act('crew')
 for(const id of g.state.growth.squad){
   if(needsPractice(g.state,id))for(const key of drills[id])g.act('rehearse',{family:id,key})
   for(let action=1;action<level;action++)g.act('evolve',{family:id,action,key:'aboard',option:nativePath(id)})
 }
 g.act('harbor');g.reload()
 return g.state
}
const start=startFrom(album)
test('T171 十二星后的第一面，三人精准点星与普通无瑕帆分别判定。预演不写档',()=>{
 let s=start
 const saved=structuredClone(s)
 const course=present(storyFrom(s).state).skyPort.course
 assert.deepEqual(s,saved)
 for(const bad of [undefined,[],{},0,'0','1111','3',' 2','23','1\n'])assert.equal(chartCourse(course,bad),undefined)
 for(const plan of planFor(s)){
   const projected=chartCourse(course,plan.key)
   assert.deepEqual(projected.sail,plan.after)
   const win=cross(s,plan.key)
   assert.deepEqual(at(win),plan.after)
   assert.equal(at(win).sky.teams,Number(new Set(plan.heroes.filter(Boolean)).size===3))
   assert.equal(at(win).fine,1)
   assert.equal(at(win).sky.lights,0)
   assert.equal(win.study.history.length-s.study.history.length,3)
   assert.equal(win.growth.shells,s.growth.shells)
   assert.ok(valid(win))
 }
})
test('T171 有颜色约束的二棒与三棒代接，不能借两次或挤掉未点星的先手',()=>{
 const f={light:'F01',guard:'F02',back:'F03',gold:'F01'}
 const s={...emptySail(),path:'2',sky:{...newFlight(),stars:'A'}}
 for(const gold of [true,false]){
  const lead=gold?f.light:f.guard,mate=gold?f.guard:f.light
  s.sky.stars=sign(lead)
  const branch=gold?'chase':'guard'
  const rig={forms:{[mate]:1,F03:2},crew:{[mate]:branch,F03:branch}}
  assert.equal(liftStar(s,f,rig,gold).via,0)
  rig.forms[mate]=2
  assert.equal(liftStar(s,f,rig,gold).hero,mate)
  assert.equal(liftStar(s,f,rig,!gold).via,1)
  rig.crew[mate]=gold?'guard':'chase'
  assert.equal(liftStar(s,f,rig,gold).via,0)
  rig.forms.F03=3
  assert.equal(liftStar(s,f,rig,gold).via,3)
  const spent={...s,sky:{...s.sky,stars:'AB',help:2},path:'21'}
  assert.equal(liftStar(spent,f,rig,gold).via,0)
 }
})
test('T172 实际进化和培养路径能使同局同色收获不同。首岛、海战、迎风重放与预演一致',()=>{
 const promoted=train(),other=play(promoted)
 other.act('crew')
 for(const id of promoted.growth.squad)other.act('choosePath',{family:id,key:nativePath(id)==='guard'?'chase':'guard',action:3})
 other.act('harbor')
 let changed=0,changedPath=0
 for(const node of ['1-4','2-2','3-4','4-2']){
   let bare=startFrom(album,node),good=startFrom(promoted,node),swapped=startFrom(other.state,node)
   for(let i=0;i<3;i++){
     const before=planFor(bare),after=planFor(good),flip=planFor(swapped)
     const better=after.find((x,j)=>x.after.sky.teams-(at(good)?.sky.teams??0)>before[j].after.sky.teams-(at(bare)?.sky.teams??0))
     const diff=after.find((x,j)=>x.heroes.join()!==flip[j].heroes.join())
     const choice=better??diff??best(after),index=after.indexOf(choice)
     if(better)changed++
     if(choice.heroes.join()!==flip[index].heroes.join())changedPath++
     for(const [s,plan] of [[bare,before[index]],[good,choice],[swapped,flip[index]]]){
       const port=present(storyFrom(s).state).skyPort
       assert.deepEqual(chartCourse(port.course,choice.key).sail,plan.after)
     }
     bare=cross(bare,choice.key);good=cross(good,choice.key);swapped=cross(swapped,choice.key)
     assert.deepEqual(at(bare),before[index].after)
     assert.deepEqual(at(good),choice.after)
     assert.deepEqual(at(swapped),flip[index].after)
   }
 }
 assert.ok(changed&&changedPath)
})
test('T172 战前换队保留原题、进度和目标，错位、复用命令和开战后重排被拒绝',()=>{
 const g=storyFrom(start)
 const prev=g.state,cmd={node:'2-2',option:'sky76',key:'F04',family:'F07'}
 for(const edit of [{key:'F07'},{family:'F01'},{family:'F99'},{family:'constructor'},{action:3},{node:'2-1'},{key:'F08'},{option:''}]){
   g.no('exchange',{...cmd,...edit})
 }
 const issued=command(prev,'exchange',cmd)
 const {study,growth,selection,activity}=prev
 g.act('exchange',cmd);g.reload()
 assert.deepEqual(g.state.growth.squad,['F02','F07','F01'])
 assert.deepEqual(g.state.activity.party,g.state.growth.squad)
 assert.deepEqual(g.state.study,study);assert.deepEqual(g.state.selection,selection)
 assert.equal(g.state.nextIssue,prev.nextIssue)
 assert.equal(g.state.activity.courseStep,activity.courseStep)
 assert.equal(g.state.growth.shells,growth.shells)
 assert.equal(apply(g.state,issued).ok,false)
 const b=normal('2-2',g.state)
 b.no('exchange',{...cmd,key:'F07',family:'F04'})
 const v=race(b).state
 assert.ok(valid(v));assert.ok(at(v).sky)
})
test('T173 18 关、三到十位伙伴与多轮星图。每座三位不重样，每一轮覆盖名单',()=>{
 for(const node of nodes)for(let n=3;n<=10;n++){
   const roster='ABCDEFGHIJ'.slice(0,n),span=3*Math.ceil(n/3)
   assert.ok(skyRoster(roster))
   for(let r=0;r<64;r++){
     const ids=Array.from({length:span},(_,j)=>beacon(node,r*span+j,roster))
     assert.equal(new Set(ids).size,n)
     assert.ok(ids.every(v=>roster.includes(sign(v))&&actor(sign(v))===v))
     for(let i=0;i<span;i+=3)assert.equal(new Set(ids.slice(i,i+3)).size,3)
   }
 }
 for(const bad of ['AAJ','BCA','A','F01','ABC\n',null,1,['A']])assert.equal(skyRoster(bad),false)
})
test('T173 从五帆到第二座星图，跨岛、领奖、存取和当前伙伴目标一致',()=>{
 let s=travel(start,5)
 assert.equal(present(next(s).state).race.weave.sky.aim,'')
 s=travel(s,1)
 assert.equal(at(s).sky.lights,0)
 for(let i=0;i<15&&at(s).sky.lights<4;i++){
   const chosen=makeTeam(s)
   const win=sailOne(s,chosen)
   assert.deepEqual(at(win),chosen.after)
   const b=play(win);b.reload()
   s=b.state
 }
 assert.ok(at(s).sky.lights>=4)
 const g=play(s);g.act('claim');g.act('sail',{node:'4-1'})
 const x=race(normal('4-1',g.state))
 x.act('claim');x.reload()
 assert.deepEqual(x.state.voyage.rivals['2-2'].race,s.voyage.rivals['2-2'].race)
})
test('T173 星座收藏保留最佳的完整合影，高分替换、低分与平分保留，新增伙伴不重抽已点亮者',()=>{
 let k=newFlight()
 const finish=ids=>{
  for(const v of ids)k={...k,...lightFigure(k,actor(v.toUpperCase()),!!vivid(v))}
 }
 finish('aBC')
 for(let i=0;i<5;i++)finish('DEF')
 assert.equal(k.album.length,18)
 for(const [line,expected] of [['GHI','aBC'],['GhI','aBC'],['GhI'.toLowerCase(),'ghi'],['dEf','ghi']]){
   finish(line)
   assert.equal(k.album.slice(0,3),expected)
   for(let j=0;j<5;j++)finish('DEF')
 }
 const one=beacon('2-2',1,'ABCD')
 const sky={...newFlight(),trail:sign(one),lights:1,teams:1}
 const sail={...emptySail(),laps:7,fine:1,chain:1,best:1,sky}
 assert.notEqual(target('2-2',sail,'ABCD'),one)
 assert.ok(validSail(sail,27))
 for(const edit of [{trail:'AB'},{album:'AB'},{aim:'A'},{album:'abc'},{trail:'z'}])
   assert.equal(validSail({...sail,sky:{...sky,...edit}},27),false)
 const completed={...sail,laps:9,fine:3,chain:3,best:3,sky:{...newFlight(),teams:3,lights:3,album:'abC'}}
 assert.ok(validSail(completed,33))
 assert.equal(validSail({...completed,sky:{...completed.sky,album:'aBC'.replace('B','A')}},33),false)
})
test('T174 旧的半帆和旧战先收尾，首面不补发，下一面才接星',()=>{
 const p=prev.purple()
 const old=prev.race(prev.next(p))
 const doc=archive(old.state).replace('"version":"1.0.0-rc.1"','"version":"0.75.0"')
 let s=inspectArchive(doc,p.mode)
 assert.equal(at(s).sky,undefined)
 for(let i=0;i<2;i++){
   const board=chartSail('2-2',at(s))
   const g=next(s)
   assert.equal(present(g.state).race.weave.sky,undefined)
   s=race(g,!board.filled.includes(board.gold)).state
   assert.equal(at(s).sky,undefined)
 }
 assert.equal(at(s).laps,1)
 assert.ok(present(next(s).state).race.weave.sky)
 assert.equal(at(cross(s,'2')).sky.teams,0)
})
test('T174 失手、重复帆纹和第四拍追击不代接，不伪造合力与星图',()=>{
 const sample=purple()
 const once=race(next(sample),false,true).state
 assert.equal(at(once).sky.stars,'-')
 assert.equal(at(once).sky.help,0)
 const a=cross(sample,'22')
 const wrong=race(next(a),true,true).state,again=cross(a,'2')
 for(const s of [wrong,again]){
   assert.deepEqual(at(s).sky,at(a).sky)
   assert.equal(at(s).clean,false)
   const win=cross(s,'1')
   assert.equal(at(win).sky.teams,0)
 }
})
test('T174 拒绝替换本局名单、星位、代接标识、星座数和重复收弓',()=>{
 const s=cross(start,'22')
 for(const change of [{stars:'AA'},{stars:'AZ'},{stars:'A'},{aim:'A'},{teams:1},{lights:1},{help:3},{extra:1}]){
   const sail=structuredClone(at(s))
   Object.assign(sail.sky,change)
   assert.equal(validSail(sail,8),false)
 }
 for(const edit of [
   g=>at(g).sky.stars='CB',
   g=>at(g).sky.lights=1,
   g=>delete at(g).sky,
   g=>g.activity.sea.rival.orbit='AAC',
   g=>g.voyage.pennants['2-2'].sea.rival.orbit='A',
   g=>g.voyage.sky76=false,
 ]){
    const v=structuredClone(s);edit(v)
    assert.equal(valid(v),false,String(edit))
 }
 play(s).no('shoot',{key:'star',family:s.activity.active,action:3})
})
