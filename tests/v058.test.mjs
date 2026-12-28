import {goldRun} from './v060-pilot.mjs'
import test from 'node:test'
import assert from 'node:assert/strict'
import {play} from './seas-fixtures.mjs'
import {album,champ} from './v025-fixtures.mjs'
import {solve,options,pilots} from './v058-pilot.mjs'
import {apply,valid} from '../src/domain/game.ts'
import {command} from '../src/domain/model.ts'
import {archive,inspectArchive} from '../src/platform/archive.ts'
import {milestones} from '../src/domain/achievements.ts'
import {board,source,fire,emptyRun,familyId,surge} from '../src/domain/homeward.ts'
import {sailingChoices} from '../src/ui/portGuide.ts'
import {markOf} from '../src/domain/sigils.ts'
import {portOf,course,startTide,tide,stroke,grade,keepsakes,points,rideTide} from '../src/domain/tides.ts'

const input=(q,n,f,j)=>({area:portOf(q),key:'strike',action:n,attempt:q,family:familyId(f),option:String(j)})
function goldLine(q){
  const pick=solve(q)
  if(pick.grade===3)return pick.log
  // Search only the openings not solved by the greedy visual policy.
  function search(b,path=''){
    if(b.end)return grade(b)===3?path:null
    const safe=options(b,pilots).filter(m=>m.hearts>=0)
    safe.sort((a,c)=>Number(c.got)-Number(a.got)||Number(c.next.relay)-Number(a.next.relay)||Number(c.next.ward)-Number(a.next.ward))
    for(const {f,j,next} of safe){
      const result=search(next,path+f+j)
      if(result)return result
    }
  }
  return search(startTide(q,59))
}
function complete(g,i,how='gold'){
  const run=course(i,g.state.voyage.tides?.ports?.[i])
  const log=how==='gold'?(run.v?goldRun(run.q).log:goldLine(run.q)):solve(run.q,how).log
  for(let n=run.log.length;n<log.length;n+=2)g.act('tide',input(run.q,n/2,+log[n],+log[n+1]))
  return tide(i,g.state.voyage.tides.ports[i].last)
}
test('V0.58 同港不同潮向，297 个布局有金章路径，固定跟浪与换人看局分别测',()=>{
  const stats={read:0,wave:0,link:0,copy:0}
  for(let i=0;i<11;i++){
    const openers=[new Set(),new Set(),new Set()]
    for(let n=0;n<27;n++){
      const q=i*27+n,b=startTide(q,59),h=source(i,0,33)
      assert.deepEqual(b.left,h.left)
      const key=JSON.stringify(b.flow)
      openers[b.kind].add(key)
      const log=goldLine(q)
      assert.ok(log,'missing '+q)
      const result=tide(i,{q,log})
      assert.ok(result.won)
      assert.equal(grade(result),3)
      assert.equal(result.wave,i===4||i===10?1:0)
      const wave=solve(q,'surf'),link=solve(q,'link'),read=solve(q)
      assert.equal(wave.b.hearts,3)
      assert.equal(wave.b.won,true)
      stats.wave+=Number(wave.grade===3)
      stats.link+=Number(link.grade===3)
      stats.read+=Number(read.grade===3)
      if(n>=3)stats.copy+=Number(solve(q,solve(i*27+n%3).log).grade===3)
      assert.deepEqual(tide(i,{q,log:read.log}),read.b)
    }
    for(const signatures of openers)assert.equal(signatures.size,9)
  }
  console.log('Gold /297, copied sequence /264',stats)
  assert.equal(stats.wave,0)
  assert.ok(stats.read>stats.link*2&&stats.read>stats.copy*2)
})
test('V0.58 变潮首胜到全金，十一港 33 项战报、永久尾迹与重访。学习、钱包与榜分不变',()=>{
  const g=play(champ),initial=keepsakes(champ)
  assert.ok(initial.badges.every(b=>b.level===1))
  assert.equal(initial.wake,-1)
  g.act('tide',{key:'badge',area:2})
  for(let n=0;n<3;n++)for(let i=0;i<11;i++){
    const b=complete(g,i)
    const c=keepsakes(g.state)
    assert.equal(grade(b),3)
    assert.equal(c.count,11*n+i+1)
    if(c.count===1)assert.equal(c.unlock,1)
    if(c.count===11)assert.equal(c.unlock,2)
    if(c.count===12)g.act('tide',{key:'wake',area:1})
    if(c.count===33)assert.equal(c.unlock,4)
  }
  g.reload()
  const all=keepsakes(g.state)
  assert.equal(all.badge,2)
  assert.equal(all.wake,1)
  assert.equal(all.gold,33)
  assert.ok(all.next.open)
  g.act('tide',{key:'wake',area:3})
  const before=g.state.voyage.tides.ports[0].best
  complete(g,0,'surf')
  assert.deepEqual(g.state.voyage.tides.ports[0].best,before)
  assert.equal(keepsakes(g.state).gold,33)
  assert.deepEqual(g.state.study,champ.study)
  assert.deepEqual(g.state.growth,champ.growth)
  assert.deepEqual(g.state.voyage.homeward,champ.voyage.homeward)
  assert.deepEqual(milestones(champ,g.state),[])
  assert.deepEqual(inspectArchive(archive(g.state),g.state.mode).voyage.tides,g.state.voyage.tides)
  console.log('33 gold, archive extension bytes',JSON.stringify(g.state.voyage.tides).length)
  for(const forge of [b=>delete b.ports[1],b=>b.ports[3].best[1]=b.ports[0].best[1],b=>b.ports[5].last=b.ports[6].last,
    b=>b.ports[7].best[2].log+='00',b=>b.ports[0].last.q=30,b=>b.ports[1].extra=3,b=>b.ports[8].best[2].grade=3]){
    const s=structuredClone(g.state);forge(s.voyage.tides);assert.equal(valid(s),false)
  }
})
test('V0.58 旧档补领、商店、普通在途、胜负重载与换局，未成交的输入没有收益',()=>{
  const a=play(album)
  assert.equal(keepsakes(a.state).badge,-1)
  a.no('tide',{key:'badge',area:0})
  a.no('tide',input(0,0,0,0))
  const g=play(champ)
  g.act('shop');g.act('tide',{key:'badge',area:3});g.no('tide',input(0,0,0,0))
  g.act('harbor')
  const old=g.state.voyage.homeward.ports[0].run
  g.act('expedition',{area:0,key:'retry',action:old.log.length/3})
  g.act('expedition',{area:0,key:'cast',action:0,family:'F01',option:'00'})
  const crossing=g.state.voyage.homeward.ports[0].run
  assert.ok(!board(0,crossing).end)
  const q=270
  let b=startTide(q)
  while(!b.end){
    const hit=options(b,[0]).find(x=>x.hearts<0)
    assert.ok(hit)
    const cmd=input(q,b.step,hit.f,hit.j)
    g.act('tide',cmd)
    b=hit.next
    g.no('tide',cmd)
    g.reload()
    assert.deepEqual(tide(10,g.state.voyage.tides.ports[10].live),b)
  }
  assert.equal(grade(b),0)
  assert.equal(keepsakes(g.state).count,0)
  assert.equal(keepsakes(g.state).next.i,10)
  g.no('tide',input(q,b.step,1,1))
  g.act('tide',{key:'reset',area:10,action:b.step,attempt:q})
  assert.equal(keepsakes(g.state).rows[10].live,false)
  complete(g,10)
  g.reload()
  assert.equal(course(10,g.state.voyage.tides.ports[10]).q,q+1)
  assert.deepEqual(g.state.voyage.homeward.ports[0].run,crossing)
})
test('V0.58 旧回调、跳步、重抽、空切、档案污染、伪造尾迹拒绝',()=>{
  const g=play(champ),v=input(0,0,1,0)
  const old=command(g.state,'tide',v)
  for(const other of [{attempt:1},{area:11},{area:1},{option:'00'},{family:'F11'},{option:1},{action:1},{issue:0},{key:'reset'}])g.no('tide',{...v,...other})
  for(const a of [{key:'badge',area:-1},{key:'wake',area:0},{key:'wake',area:4},{key:'badge',area:1,action:1}])g.no('tide',a)
  g.act('tide',v)
  assert.equal(apply(g.state,old).ok,false)
  g.no('tide',v)
  for(const x of [{badge:4},{wake:0},{ports:{}},{ports:[]},{ports:{0:{live:{q:2,log:'10'}}}},
    {ports:{0:{live:{q:0,log:''}}}},{ports:{0:{live:{q:0,log:'10'},last:null}}},{ports:{1:{best:{},last:{q:27,log:'10'}}}}]){
    const bad=structuredClone(g.state);bad.voyage.tides=x
    assert.ok(!valid(bad))
  }
  g.act('tide',{key:'reset',area:0,action:1,attempt:0})
  assert.ok(!apply(g.state,old).ok)
  g.no('tide',input(1,0,1,0))
  assert.equal(g.state.voyage.tides,undefined)
  let b=startTide(0)
  const diff=pilots.map(f=>stroke(b,f,b.flow.link))
  assert.ok(diff.some(v=>v.hearts<0)&&diff.some(v=>v.hearts===0))
  const safe=stroke(b,1,b.flow.start)
  assert.ok(safe.next.ward&&!safe.next.relay)
  assert.ok(!stroke(safe.next,1,safe.next.flow.start).next.relay)
})
test('V0.58 单港循环不覆盖较高成绩，累计记录有上限，V0.59 继续长潮',()=>{
  const s=structuredClone(champ),p=[]
  for(let n=0;n<29;n++){
    const q=course(0,s.voyage.tides?.ports?.[0]).q,log=solve(q).log
    for(let a=0;a<log.length;a+=2)assert.ok(rideTide(s,input(q,a/2,+log[a],+log[a+1])))
    const row=s.voyage.tides.ports[0],b=tide(0,row.last),top=tide(0,row.best[b.kind])
    assert.equal(course(0,row).q,n<2?n+1:297+(n-2)*11)
    assert.equal(points(top),Math.max(p[b.kind]??0,points(b)))
    p[b.kind]=points(top)
    assert.ok(valid(s))
  }
  assert.equal(Object.keys(s.voyage.tides.ports[0].best).length,3)
})

test('V0.58 先打两路帆，再回到原岛换手补彩鳞。只有对应的船徽镀金',()=>{
  const g=play(champ)
  g.act('tide',{key:'badge',area:1})
  const i=1
  for(const side of [0,1]){
    const old=g.state.voyage.homeward.ports[i].run
    g.act('expedition',{area:i,key:'retry',action:old.log.length/3})
    const v=g.state.voyage.homeward
    let b=board(i,emptyRun(v)),f=1
    while(!b.end){
      const pick=sailingChoices(b,f,pilots,v)[side]
      const j=pick?.j??surge(b),tool=pick?.tool??0
      if(pick)f=pick.f
      g.act('expedition',{area:i,key:'cast',family:familyId(f),action:b.step,option:String(j)+(tool?markOf(tool):0)})
      b=fire(b,f,j,tool)
    }
    assert.ok(b.won)
  }
  let prize=keepsakes(g.state).badges[i]
  assert.ok(prize.port&&prize.blue&&prize.gold&&!prize.rainbow&&prize.level===1)
  g.act('travel',{area:i});g.act('sail',{node:'2-1'})
  const base=g.state.study.history.length
  g.act('land',{option:'bow'});g.act('attack',{skill:'light'});g.pick()
  g.act('switch',{family:g.state.activity.party[1]});g.act('attack',{skill:'guard'})
  g.act('shoot',{action:2,key:'star',family:g.state.activity.party[0]})
  g.reload()
  assert.equal(g.state.study.history.length,base+1)
  const c=keepsakes(g.state)
  assert.deepEqual(c.badges.map(v=>v.level),[1,2,1,1])
  assert.equal(c.badge,1)
  assert.ok(c.badges[1].rainbow)
  g.act('claim')
  assert.equal(keepsakes(g.state).badges[1].level,2)
  assert.equal(inspectArchive(archive(g.state),g.state.mode).voyage.tides.badge,1)
})
