import test from 'node:test'
import assert from 'node:assert/strict'
import {full,normal,nodes,next,drawn,race,readArg,purple,clearObject} from './v075-fixtures.mjs'
import * as old from './v074-fixtures.mjs'
import {play} from './seas-fixtures.mjs'
import {album} from './v025-fixtures.mjs'
import {valid,apply} from '../src/domain/game.ts'
import {command} from '../src/domain/model.ts'
import {patternFor} from '../src/domain/feint.ts'
import {move} from './v070-fixtures.mjs'
import {openings} from '../src/domain/firstWatch.ts'
import {watch,scores} from '../src/domain/pennants.ts'
import {present} from '../src/ui/model.ts'
import {circuit} from '../src/domain/prism.ts'
import {chartSail,emptySail,twinHits,advanceSail,validSail} from '../src/domain/starSail.ts'
import {archive,inspectArchive} from '../src/platform/archive.ts'

const log=s=>s.voyage.rivals[s.activity.node].race
function release(g,cmd){
 g.act('attack',cmd);clearObject(g)
 if(!g.state.activity.volley?.held){
   g.act('attack',readArg(g.state.activity,'light'))
   clearObject(g)
 }
 const a=g.state.activity
 const shot={key:'star',family:a.active,action:a.roundsDone}
 g.act('shoot',shot)
 g.no('shoot',shot)
 g.reload()
 assert.ok(valid(g.state))
 return g.state
}
test('T167 每个三人关卡六种双弓顺序，唯有两箭都接对得双星',()=>{
 for(const node of nodes.slice(1)){
  const s=full(node),g=drawn(s),a=g.state.activity,c=circuit(a,a.active),plan=patternFor(a)
  assert.ok(c.twin)
  let hit=0,miss=0,primary=0
  for(const x of c.paths)for(const y of c.paths)if(x!==y){
   const cmd={...readArg(a),option:String(x.start)+y.start}
   const shots=twinHits(node,a.sea?.rival.wins??a.reef.rival.wins,cmd.option)
   assert.deepEqual(shots,{first:x.skill,second:y.skill})
   const ok=x.skill===plan.skill,echo=y.skill===plan.echo
   const win=release(play(g.state),cmd)
   const v=present(win)
   assert.deepEqual(v.race.shots,[ok,echo])
   assert.equal(v.race.gain,ok&&echo?2:0)
   assert.equal(scores(log(win)).current,v.race.gain)
   assert.equal(win.activity.roundsDone,ok?3:4)
   assert.equal(win.growth.shells,s.growth.shells)
   assert.deepEqual(win.study,g.state.study)
   assert.equal(win.activity.turns[2].twin,cmd.option)
   if(!ok)miss++
   else if(echo)hit++
   else primary++
  }
  assert.deepEqual([hit,primary,miss],[1,1,4])
 }
})
test('T167 蓝路、两人、原主线与错误第三人不能误用双弦',()=>{
 assert.equal(normal('1-3').state.activity.party.length,2)
 for(const node of ['1-4','2-2','3-2','4-4']){
   const s=full(node),b=drawn(s,false)
   assert.equal(readArg(b.state.activity).key,'prism73')
   b.no('attack',{...readArg(b.state.activity),key:'twin75',option:'01'})
   assert.equal(present(race(next(s),false,true).state).race.gain,1)
   const g=drawn(s),a=g.state.activity,cmd=readArg(a)
   g.act('switch',{family:a.turns[0].active})
   g.no('attack',cmd)
   g.no('attack',{...cmd,family:g.state.activity.active})
   assert.equal(readArg(g.state.activity).key,'prism73')
   const win=release(g,readArg(g.state.activity))
   assert.equal(scores(log(win)).current,0)
 }
})
test('T168 达到十二星当场保留升旗，下一局从空帆启航，重复不清图案，不把追击算作无瑕',()=>{
 const s=purple(),start=log(s)
 assert.equal(start.sail,undefined)
 assert.equal(present(s).race.weave,undefined)
 assert.equal(present(next(s).state).race.weave.board.filled.length,0)
 let t=s
 for(let i=0;i<3;i++)t=race(next(t),true).state
 assert.equal(log(t).sail.path,'22')
 assert.equal(log(t).sail.clean,false)
 assert.equal(log(t).sail.laps,0)
 const after=race(next(t),false).state
 assert.deepEqual(log(after).sail,{...emptySail(),laps:1})
 assert.equal(present(after).race.weave.done,true)
 const miss=race(next(after),true,true).state
 assert.equal(scores(log(miss)).current,0)
 assert.equal(log(miss).sail.laps,1)
 assert.equal(log(miss).sail.clean,false)
 assert.ok(present(next(miss).state).race.weave)
})
test('T168 每个蓝路追击位置都能保留那枚帆纹，第三枚也能结算',()=>{
 for(let slot=0;slot<3;slot++){
   let s=purple()
   for(let j=0;j<3;j++){
     const b=present(next(s).state).race.weave.board
     const gold=j===slot?false:j===0||b.filled.includes(b.blue)
     assert.ok(!b.filled.includes(gold?b.gold:b.blue))
     s=race(next(s),gold,j===slot).state
   }
   assert.equal(log(s).sail.laps,1)
   assert.equal(log(s).sail.fine,0)
 }
})
test('T168 六个轮次以后仍有不同图案搭配，连续无瑕后最后一枚用追击也能完帆',()=>{
 let s=purple()
 for(let n=0;n<9;n++){
   const board=present(next(s).state).race.weave.board
   s=race(next(s),!board.filled.includes(board.gold),n===8).state
 }
 assert.deepEqual(log(s).sail,{laps:3,fine:2,chain:0,best:2,path:'',clean:true})
 const g=play(s)
 g.act('claim')
 g.reload()
 assert.equal(present(g.state).flags['2-2'].sail.laps,3)
})
test('T169 首帆至长跑状态保持有解。留场、错序和两色重复不增加连续无瑕数',()=>{
 for(const node of nodes){
   let s=emptySail(),steps=6
   for(let n=0;n<1200;n++){
     const b=chartSail(node,s)
     assert.ok(b&&b.blue!==b.gold)
     assert.ok(!b.filled.includes(b.blue)||!b.filled.includes(b.gold))
     const gain=n%31===0?0:n%7===0?2:b.filled.includes(b.gold)?1:2
     s=advanceSail(node,s,gain,n%23!==0)
     assert.ok(validSail(s,++steps),JSON.stringify({node,n,s}))
   }
   assert.ok(s.laps>300)
 }
})
test('T169 满奖快捷组合与两条接力路线逐拍相同，错人和重复命令无效',()=>{
 for(const node of nodes.slice(1)){
  const s=full(node)
  for(const gold of [false,true]){
   const g=next(s),a=g.state.activity,f=watch(a)
   const start=openings(a)
   assert.deepEqual(start.map(v=>v.skill),['light','guard'])
   const lead=start.find(v=>v.route===(gold?'gold':'blue'))
   assert.equal(f[lead.skill],lead.lead)
   assert.equal(f[lead.reply],lead.mate)
   assert.equal(f.gold===lead.lead,gold)
   const alt=play(g.state)
   if(f.back!==a.active){
    alt.act('switch',{family:f.back})
    assert.equal(openings(alt.state.activity).length,0)
    alt.no('attack',move(lead))
   }
   g.no('attack',{...move(lead),skill:lead.reply})
   g.act('attack',move(lead))
   if(g.state.activity.issued)g.pick()
   clearObject(g)
   g.no('attack',move(lead))
   const cards=openings(g.state.activity)
   assert.equal(cards.length,1)
   assert.equal(cards[0].route,lead.route)
   g.act('attack',move(cards[0]))
   clearObject(g)
   assert.deepEqual(g.state.activity.turns,drawn(s,gold).state.activity.turns)
   g.act('switch',{family:f.back})
   const win=release(g,readArg(g.state.activity))
   assert.equal(present(win).race.gain,gold?2:1)
  }
 }
})
test('T170 拒绝单箭旧命令、错位、额外参数、旧回调和同弓连击',()=>{
 const g=drawn(full('2-2')),a=g.state.activity,cmd=readArg(a)
 for(const option of [undefined,null,'1','11',-1,12,'00','33','1.2','02 ','00\n','002','__proto__','12\n',{},'10x'])
   g.no('attack',{...cmd,option})
 for(const e of [{action:1},{family:a.turns[0].active},{skill:'light'},{key:'prism73',option:'1'},{key:'read71'}])
   g.no('attack',{...cmd,...e})
 const prior=command(g.state,'attack',cmd)
 g.act('attack',cmd)
 assert.equal(apply(g.state,prior).ok,false)
 g.no('attack',cmd)
 assert.equal(g.state.activity.roundsDone,3)
})
test('T170 篡改箭序、分数和完帆记录后不得恢复',()=>{
 const win=race(next(purple())).state
 const row=v=>v.rivals['2-2'].race
 for(const edit of [
   v=>delete v.twin75,
   v=>delete v.pennants['2-2'].turns[2].twin,
   v=>v.pennants['2-2'].turns[0].twin='01',
   v=>v.pennants['2-2'].turns[2].twin='22',
   v=>row(v).sail.clean=false,v=>row(v).sail.laps++,
   v=>row(v).sail.path='222',v=>row(v).sail.path=1,v=>row(v).sail.fine=-1,
   v=>row(v).sail.best=1,v=>row(v).sail.chain=6,v=>delete row(v).sail,
   v=>row(v).tail='112222'
 ]){
   const copy=structuredClone(win);edit(copy.voyage)
   assert.equal(valid(copy),false,String(edit))
 }
})
test('T170 V0.74 最高旗在途仍可单箭收弓，新版再战才织帆，跨岛后仍能恢复',()=>{
 let s=old.full('2-2')
 for(let i=0;i<6;i++)s=old.race(old.next(s)).state
 const before=old.next(s)
 const backup=archive(before.state).replace('"version":"1.0.0-rc.1"','"version":"0.74.0"')
 const resumed=play(inspectArchive(backup,s.mode))
 s=old.race(resumed).state
 assert.equal(log(s).sail,undefined)
 assert.equal(scores(log(s)).best,14)
 const newRun=race(next(s))
 assert.equal(log(newRun.state).sail.path,'2')
 newRun.act('claim')
 newRun.act('sail',{node:'1-4'})
 const other=race(normal('1-4',newRun.state))
 other.act('claim')
 other.reload()
 assert.equal(present(other.state).flags['2-2'].sail.path,'2')
})
test('T170 原来只有两位的 1-3 在三人入队后也能织帆',()=>{
 const g=play(album)
 g.act('sail',{node:'1-3'})
 let s=race(normal('1-3',g.state)).state
 for(let j=0;j<7;j++)s=race(next(s)).state
 assert.equal(log(s).sail.path,'2')
})
