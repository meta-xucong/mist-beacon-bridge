import test from 'node:test'
import assert from 'node:assert/strict'
import {play} from './seas-fixtures.mjs'
import {before,ninth,first,fast,mirror,duo,fountainStart,newColours} from './v063-fixtures.mjs'
import {sail,voyage} from './v059-pilot.mjs'
import {command} from '../src/domain/model.ts'
import {familyId} from '../src/domain/homeward.ts'
import {apply,valid} from '../src/domain/game.ts'
import {archive,inspectArchive} from '../src/platform/archive.ts'
import {usedPair,chart,choices,courseMap,scoreLine,position,compare,topLine,canRace,goalTitles,savedTint} from '../src/domain/voyageReplay.ts'
import {keepsakes,startTide,validTides} from '../src/domain/tides.ts'
import {options} from './v058-pilot.mjs'
const book=s=>s.voyage.tides
const journal=s=>book(s).journal
const heat=s=>journal(s).run
const place=s=>position(chart(book(s),heat(s).lap),heat(s))
const compareAt=(s,goal,logs)=>scoreLine(book(s).atlas,chart(book(s),8),goal,logs)
const start=(g,k=0,lap=8,restart=false)=>g.act('tide',{key:restart?'tripRestart':'tripStart',area:lap,action:k})
const input=(s,key)=>{
 const {leg,board}=place(s)
 return {area:heat(s).lap,key,action:board.step,attempt:board.q,issue:leg}
}
const shot=(s,pair)=>({...input(s,'tripCast'),family:familyId(+pair[0]),option:pair[1]})
const cast=(g,log)=>{for(let k=0;k<log.length;k+=2)g.act('tide',shot(g.state,log.slice(k,k+2)))}
const race=(g,route)=>{
 route.forEach((log,i)=>{
   if(i)g.act('tide',input(g.state,'tripNext'))
   cast(g,log)
   assert.ok(place(g.state).clear)
 })
 assert.ok(place(g.state).done)
 g.reload()
}
const bad=(s,actions)=>{
 for(const [i,change] of actions.entries()){
   const copy=structuredClone(s);change(journal(copy),book(copy))
   assert.equal(validTides(copy),false,'corrupt '+i)
 }
}
test('V0.63 第九趟同序同局号，15 招流星与 18 招三金珠各赢一次。独立分榜不重复发奖',()=>{
 const g=play(ninth),s=g.state,p=chart(book(s),8)
 assert.deepEqual(choices(book(s)),[8])
 assert.deepEqual(p.path.map(r=>r.q),[308,317,323])
 assert.deepEqual(courseMap(book(s).atlas,p).finish,[0,5,3])
 assert.deepEqual(p.teams,Array(3).fill('0123456789'))
 assert.deepEqual([fast,mirror].map(logs=>compareAt(s,0,logs).rows.map(v=>v.pearl)),[[2,0,0],[2,2,2]])
 assert.deepEqual([fast,mirror].map(logs=>compareAt(s,1,logs).count),[3,3])
 assert.ok(compare(compareAt(s,0,mirror),compareAt(s,0,fast))>0)
 assert.ok(compare(compareAt(s,1,mirror),compareAt(s,1,fast))<0)
 start(g);race(g,mirror)
 assert.deepEqual(heat(g.state).previous,fast)
 const pb=g.state
 assert.deepEqual(topLine(chart(book(pb),8),0),mirror)
 assert.deepEqual(topLine(chart(book(pb),8),1),fast)
 for(const [k,logs] of [[0,fast],[1,mirror],[1,fast],[0,mirror]]){
   start(g,k);race(g,logs)
   assert.equal(heat(g.state).previous,undefined)
   assert.deepEqual(chart(book(g.state),8).records,{0:mirror})
 }
 assert.deepEqual(keepsakes(g.state),keepsakes(ninth))
 assert.deepEqual(book(g.state).atlas,book(s).atlas)
 assert.deepEqual(book(g.state).ports,book(s).ports)
 assert.deepEqual(g.state.growth,s.growth)
 assert.deepEqual(g.state.study,s.study)
 assert.deepEqual(journal(inspectArchive(archive(pb),pb.mode)),journal(pb))
 const fixed=['112110201222','11201020122211221221','102210221122112011211022']
 assert.equal(compareAt(s,2,fixed).count,1)
 assert.equal(usedPair(p,fixed,2,[2,1]),true)
 assert.equal(usedPair({...p,teams:['12','12','12']},fixed,2,[2,1]),false)
 start(g,2);race(g,duo)
 const card=chart(book(g.state),8)
 assert.deepEqual([0,1,2].map(k=>compareAt(g.state,k,topLine(card,k)).count),[3,3,3])
 assert.deepEqual(book(g.state).atlas,book(ninth).atlas)
 console.log('SAME COURSE 308/317/323',fast,mirror,duo,'FIXED PAIR',compareAt(s,2,fixed).count)
})
test('V0.63 只重打本港，离开后正式航程、收藏和旧重赛可以同在。继续不换题或换潮',()=>{
 const g=play(ninth)
 start(g,0);cast(g,fast[0])
 g.act('tide',input(g.state,'tripNext'));cast(g,fast[1].slice(0,2))
 const paused=heat(g.state)
 voyage(g,1)
 g.act('tide',{key:'tripPin',area:9})
 voyage(g,2)
 g.reload()
 assert.deepEqual(choices(book(g.state)),[10,9,8])
 assert.deepEqual(heat(g.state),paused)
 assert.equal(place(g.state).board.q,317)
 g.act('tide',input(g.state,'tripReset'))
 assert.deepEqual(heat(g.state).logs,[fast[0],''])
 g.no('tide',{key:'tripStart',area:9,action:1})
 g.no('tide',{key:'tripPin',area:10})
 g.act('tide',{key:'tripRepin',area:10})
 assert.deepEqual(choices(book(g.state)),[10,8])
 g.act('tide',{key:'tripUnpin',area:10})
 start(g,2,10,true)
 assert.deepEqual(choices(book(g.state)),[10])
 assert.deepEqual(Object.keys(journal(g.state).pages),['10'])
 g.no('tide',{key:'tripPin',area:8})
 g.reload()
})
test('V0.63 旧档无快照只提供可证明的角色，第一趟没有鲸，半途导入和异版记录不擅自升级',()=>{
 const legacy=structuredClone(first)
 delete book(legacy).journal
 const imported=inspectArchive(archive(legacy).replace('"version":"1.0.0-rc.1"','"version":"0.62.0"'),legacy.mode)
 const g=play(imported),a=book(g.state).atlas,p=chart(book(g.state),0)
 assert.deepEqual(goalTitles(a,p),['金章','换尾','换阵'])
 const roster=p.path.map((_,i)=>[...new Set(p.path.slice(0,i+1).flatMap(r=>r.log.split('').filter((_,k)=>!(k%2))))].sort().join(''))
 assert.deepEqual(p.teams,roster)
 const crew=roster[0]
 assert.equal(canRace({...p,teams:['1','10','10']},1,a),false)
 assert.equal(canRace({...p,teams:['0','01','01']},2),false)
 assert.equal(chart({...book(g.state),atlas:{...a,recent:a.recent.map(({q,log})=>({q,log}))}},0),undefined)
 start(g,0,0)
 const off=[...'0123456789'].find(f=>!crew.includes(f))
 if(off)g.no('tide',shot(g.state,off+'0'))
 race(g,p.path.map(r=>r.log))
 assert.deepEqual(book(g.state).atlas,book(legacy).atlas)
 const mid=structuredClone(before)
 delete book(mid).journal
 const m=play(mid)
 sail(m,4,fast[2]);m.reload()
 assert.equal(chart(book(m.state),8).path[2].q,323)
})
test('V0.63 已输、赢了却没点亮都不能跳港。失败可重试，不推进正式航图',()=>{
 const g=play(ninth)
 start(g)
 const seek=(b,lit,depth,log='')=>{
   if(b.end)return b.won===lit&&(!lit||b.pilots[0]<0)?log:undefined
   if(!depth)return
   for(const v of options(b,[0,1,2])){
     if(lit&&v.next.pilots[0]>=0)continue
     const z=seek(v.next,lit,depth-1,log+v.f+v.j)
     if(z)return z
   }
 }
 for(const target of [false,true]){
   const log=seek(startTide(308),target,6);assert.ok(log)
   cast(g,log);g.reload()
   assert.ok(place(g.state).board.end&&!place(g.state).clear)
   g.no('tide',input(g.state,'tripNext'))
   g.no('tide',shot(g.state,'11'))
   g.act('tide',input(g.state,'tripReset'))
   assert.equal(place(g.state).log,'')
 }
 assert.deepEqual(book(g.state).atlas,book(ninth).atlas)
})
test('V0.63 主动收藏彩泉，之后同类新色到达也能切回原色，收起再戴持续保留',()=>{
 const g=play(fountainStart())
 const colors=()=>keepsakes(g.state).stars.sprays[1]
 assert.deepEqual(colors(),[0,1,2])
 g.no('tide',{key:'tripTint',area:1,action:1})
 g.act('tide',{key:'tripTint',area:2,action:1})
 newColours(g)
 g.reload()
 assert.deepEqual(colors(),[0,1,2])
 g.act('tide',{key:'tripLatest',area:2})
 assert.deepEqual(colors(),[2,1,0])
 g.act('tide',{key:'tripWear',area:2})
 assert.deepEqual(colors(),[0,1,2])
 g.act('tide',{key:'escort',area:3})
 g.reload()
 g.act('tide',{key:'escort',area:1})
 assert.deepEqual(colors(),[0,1,2])
 bad(g.state,[j=>delete j.tint,j=>j.tint.lap=0,j=>j.tint.path.pop(),j=>j.tint.colors=[1,2,0]])
 g.no('tide',{key:'tripTint',area:5,action:1})
 g.act('tide',{key:'tripRetint',area:5,action:1})
 assert.deepEqual(savedTint(journal(g.state)).colors,[2,1,0])
 g.no('tide',{key:'tripLatest',area:2})
})
test('V0.63 外部成绩、队伍、错港、旧步骤、空列、重复提交和过期档被拦截',()=>{
 const g=play(ninth)
 for(const v of [-1,4,null,1.2,'1',NaN])g.no('tide',{key:'tripStart',area:8,action:v})
 g.no('tide',{key:'tripStart',area:8,action:2,family:'F01'})
 start(g,2);const s=g.state,args=shot(s,fast[0]),cmd=command(s,'tide',args)
 for(const patch of [{area:7},{issue:1},{attempt:323},{action:1},{option:'3'},{option:'-1'},{family:'F11'},{family:'F1'},{key:'tripNext'},{point:'99'}])
   g.no('tide',{...args,...patch})
 g.act('tide',args)
 g.no('tide',args)
 for(const c of [cmd,{...cmd,writerEpoch:'x'},{...cmd,commandId:'late'}])assert.equal(apply(g.state,c).ok,false)
 const empty=place(g.state).board.left.indexOf(0)
 if(empty>=0)g.no('tide',shot(g.state,'0'+empty))
 start(g,0,8,true);race(g,mirror)
 const snap=g.state
 for(const key of ['tripNext','tripReset'])g.no('tide',input(g.state,key))
 bad(snap,[j=>j.pages[8].path.reverse(),j=>j.pin=7,j=>j.pages[8].path[0].q++,j=>j.pages[8].teams[0]='0',
   j=>j.run.previous=mirror,j=>j.run.previous[2]='02',j=>j.pages[8].records[0]=fast,
   j=>j.run.logs[0]+='21',j=>j.run.logs[1]=7,j=>j.pages[8].team='012',j=>j.run.count=100,
   j=>j.pages[8].path[2].v=59,j=>j.run.lap=2,j=>j.pages[8].records[2]=['11','22','00'],
   j=>j.run.logs=[null],j=>j.pages[8].teams[2]='1123',j=>j.run.goal=1])
 assert.ok(valid(snap))
})
