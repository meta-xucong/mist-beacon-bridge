import test from 'node:test'
import assert from 'node:assert/strict'
import {valid,apply} from '../src/domain/game.ts'
import {command} from '../src/domain/model.ts'
import {memoryOf} from '../src/domain/feint.ts'
import {circuit,freePair,sweep} from '../src/domain/prism.ts'
import {scaleBook} from '../src/domain/scales.ts'
import {flagsReady,formation,watch,scores,freshFlags,validFlags,nextFlags} from '../src/domain/pennants.ts'
import {present} from '../src/ui/model.ts'
import {normal,nodes,next,full,race,beats,use,readArg,clearObject} from './v074-fixtures.mjs'
import {paired as old} from './v073-fixtures.mjs'
import {play} from './seas-fixtures.mjs'
import {album} from './v025-fixtures.mjs'

const rows=nodes.slice(1)
const again=a=>({key:'race74',node:a.node,option:a.id})
function won(s){
 const row=s.voyage.rivals[s.activity.node]
 assert.ok(valid(s))
 assert.ok(row.race)
 return scores(row.race)
}

test('T163 可从轻击或守击开始，必须分工正确。固定双人套路不再通吃',()=>{
 const combos={}
 for(const node of rows){
   const g=normal(node),a=g.state.activity,f=watch(a)
   assert.deepEqual(f,formation(node,[...a.party].reverse(),0))
   const signature=f.light+'/'+f.guard
   combos[signature]=(combos[signature]??0)+1
   for(const gold of [true,false]){
     const b=race(play(g.state),gold),s=b.state
     assert.equal(s.activity.roundsDone,3)
     assert.ok(freePair(s.activity)&&sweep(s.activity))
     assert.ok(scaleBook(s).treasure&&scaleBook(s).painted)
     assert.ok(flagsReady(s.voyage.scales,node))
     assert.equal(s.voyage.rivals[node].race,undefined)
     assert.equal(s.study.history.length-g.state.study.history.length,a.reef?0:1)
     assert.equal(present(s).race,undefined)
     b.reload()
   }
 }
 assert.ok(Math.max(...Object.values(combos))<=4)
 assert.equal(Object.keys(combos).length,6)
})

test('T163 两人首次经过 1-3 不需要第三人，集齐三人重访可正常进入接力赛',()=>{
 const a=normal('1-3').state.activity
 assert.equal(a.party.length,2)
 assert.equal(watch(a),undefined)
 const g=play(album)
 g.act('sail',{node:'1-3'})
 const s=race(normal('1-3',g.state)).state
 assert.deepEqual(won(race(next(s)).state),{current:2,best:2,tier:0})
})

test('T164 完整胜场变换分工。稳接失手可追回，金路一次失手断连，旗帜和最佳保留',()=>{
 for(const node of rows){
   let s=full(node),prev=watch(s.activity),record='',current=0,best=0
   const shells=s.growth.shells
   for(const [gold,miss,gain] of [[true,false,2],[false,false,1],[true,true,0],[false,true,1]]){
     const g=next(s),a=g.state.activity,f=watch(a)
     assert.notEqual(prev.back,f.back)
     assert.equal(present(g.state).race.current,current)
     const b=play(g.state)
     for(const pair of beats(a,gold))use(b,...pair)
     const wire=circuit(b.state.activity,f.back)
     assert.equal(wire.crossings.length,gold?2:1)
     s=race(g,gold,miss).state
     assert.equal(s.activity.roundsDone,miss?4:3)
     assert.equal(s.growth.shells,shells)
     assert.equal(s.study.history.length-b.state.study.history.length,0)
     assert.equal(present(s).race.gain,gain)
     current=gain?current+gain:0
     best=Math.max(best,current)
     record+=gain
     assert.equal(s.voyage.rivals[node].race.tail,record)
     assert.deepEqual(won(s),{current,best,tier:best>=3?1:0})
     g.reload()
     prev=f
   }
 }
})

test('T165 连星超越十二星，直接再战与退回海图重选的题目分配一致，拒绝上一局回调',()=>{
 let s=full('2-2')
 const start=again(s.activity)
 for(let i=1;i<=9;i++){
   const g=play(s),q=again(s.activity)
   g.no('claim',{...q,node:'1-3'})
   g.no('claim',{...q,extra:'1'})
   if(i>1)g.no('claim',start)
   const cb=command(s,'claim',q)
   g.act('claim',q);g.no('claim',q)
   assert.equal(apply(g.state,cb).ok,false)
   assert.equal(g.state.voyage.screen,'story')
   const brief=present(g.state).brief
   g.reload()
   const run=normal('2-2',g.state)
   assert.deepEqual(brief,watch(run.state.activity))
   const manual=next(s)
   for(const k of ['unit','subject','party','health','fog'])assert.deepEqual(run.state.activity[k],manual.state.activity[k])
   const end=race(run,true,i===9)
   const result=end.state,stars=i===9?0:2*i
   assert.deepEqual(won(result),{current:stars,best:Math.min(16,i*2),tier:i<2?0:i<3?1:i<6?2:3})
   assert.equal(result.voyage.rivals['2-2'].race.tail.length,Math.min(6,i))
   assert.equal(Object.keys(result.voyage.pennants).length,1)
   end.no('shoot',{key:'star',action:result.activity.roundsDone,family:result.activity.active})
   end.reload();s=end.state
 }
 const dock=play(s);dock.act('claim');dock.reload()
 assert.equal(present(dock.state).flags['2-2'].tier,3)
})

test('T165 压缩最近六次战果时不舍入或截断此前的纪录',()=>{
 let log=freshFlags(),current=0,best=0
 for(let i=1;i<=10000;i++){
   const v=i%37===0?0:i%2+1
   log=nextFlags(log,v);current=v?current+v:0;best=Math.max(best,current)
   assert.ok(validFlags(log,i))
   assert.deepEqual(scores(log),{current,best,tier:best<3?0:best<6?1:best<12?2:3})
 }
 for(const bad of [{carry:Infinity},{carry:-1},{peak:0},{legs:6},{legs:10001},{tail:'123456'}, {tail:'2121212'},{tail:[]},{score:3}]){
   assert.equal(validFlags({...log,...bad},10000),false)
 }
})

test('T166 选人可撤回，选招后题目和已出手记录锁定，重开不能重抽分工',()=>{
 const g=next(full('2-2')),a=g.state.activity,f=watch(a)
 const alt=a.party.find(id=>id!==a.active)
 g.act('switch',{family:alt});g.act('switch',{family:a.active})
 assert.deepEqual(g.state.activity,a)
 const key=beats(a)[0]
 if(key[0]!==a.active)g.act('switch',{family:key[0]})
 g.act('attack',{skill:key[1]})
 const issued=g.state.activity.issued
 assert.ok(issued)
 g.no('switch',{family:f.back});g.no('claim',again(a))
 g.act('restart');g.reload()
 assert.equal(g.state.activity.issued.item,issued.item)
 assert.deepEqual(watch(g.state.activity),f)
 assert.deepEqual(memoryOf(g.state.activity).race,freshFlags())
})

test('T166 前两棒正确但换错第三人，追击也不能补分',()=>{
 const g=next(full('2-2'))
 for(const pair of beats(g.state.activity,false))use(g,...pair)
 const a=g.state.activity
 assert.notEqual(a.active,watch(a).back)
 g.act('attack',readArg(a));clearObject(g)
 assert.equal(present(g.state).race.gain,0)
 g.act('shoot',{key:'star',family:a.active,action:3})
 assert.equal(won(g.state).current,0)
})

test('T166 历史胜场与最新战报一起回放。删凭据、改关卡或改分不能读入',()=>{
 const s=race(next(full('2-2'))).state
 for(const edit of [
   v=>delete v.scales['2-2~'],v=>delete v.scales['2-2*'],v=>delete v.rivals['2-2'],
   v=>delete v.pennants['2-2'],v=>v.pennants['2-2']=null,v=>v.pennants['2-2'].node='2-5',
   v=>v.rivals['2-2'].race.tail='1',v=>v.rivals['2-2'].race.carry=11,
   v=>v.rivals['2-2'].wins++,v=>v.pennants['2-2'].turns[2].active='F99',
   v=>v.pennants['2-2'].sea.rival.race.tail='1'
 ]){
   const g=structuredClone(s);edit(g.voyage)
   assert.equal(valid(g),false,String(edit))
 }
})
test('T166 在途 V0.73 旧档未被重算，下一次出航才启用',()=>{
 for(const node of ['1-4','2-2','4-2']){
   const g=old(node)
   const a=g.state.activity
   g.reload()
   assert.equal(watch(a),undefined)
   assert.equal(present(g.state).formation,undefined)
   g.act('attack',readArg(a));clearObject(g)
   g.act('shoot',{key:'star',family:a.active,action:3})
   g.reload()
   assert.ok(watch(next(g.state).state.activity))
 }
})
