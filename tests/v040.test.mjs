import assert from 'node:assert/strict'
import {test} from 'node:test'
import {poses,fleet,again,port,stroke,fight,get} from './v039-crew.mjs'
import {play,voyage14} from './seas-fixtures.mjs'
import {valid,apply} from '../src/domain/game.ts'
import {command} from '../src/domain/model.ts'
import {archive,inspectArchive} from '../src/platform/archive.ts'
import {aim,fire,board,source,qualifies,surge,pearlAt,familyId} from '../src/domain/homeward.ts'
import {bonded,habitat,species,nextSite,unlocked} from '../src/domain/wild.ts'
import {forecast} from '../src/ui/portGuide.ts'

const v=g=>g.state.voyage.homeward
const site=(g,id)=>v(g)?.wild?.sites[id]
function befriend(g,area,reverse=false){
  while(!bonded(v(g)??{},area)){
    const path=site(g,area)?.path??'',h=habitat(area,g.state.lap??1,path)
    const key=h.ready?'*':String(h.options.at(reverse?-1:0))
    const args={area,key,action:path.length}
    const old=g.state,first=command(old,'explore',args)
    g.act('explore',args)
    assert.equal(apply(g.state,first).ok,false)
    assert.equal(site(g,area).path,path+key)
    g.no('explore',args)
    assert.ok(valid(g.state))
    if(h.ready||!path)g.reload()
  }
}
function aboard(g,area,key='board'){
  const args={area,key,action:v(g).wild.active??0}
  g.act('explore',args);g.no('explore',args)
}
function reject(s,alter){
  const copy=structuredClone(s)
  alter(copy.voyage.homeward)
  assert.equal(valid(copy),false,alter.toString())
}
test('相遇按地点开放，单宠也能结伴，旧进度、学习记录和成长不变',()=>{
  const early=play(poses.get('map-4-1')),args={area:1,action:0,key:'2'}
  early.no('explore',args)
  const g=play(poses.get('map-4-2'))
  assert.equal(g.state.growth.clears.length,19)
  g.act('crew');befriend(g,1);aboard(g,1)
  g.act('harbor');g.reload()
  assert.deepEqual(species.map(id=>unlocked(v(g),19,id)),[true,false,false])
  for(const area of [2,3])g.no('explore',{...args,area})
  assert.equal(nextSite(v(g),19),1)
  const solo=play(voyage14('F01',false))
  assert.equal(Object.keys(solo.state.growth.families).length,1)
  const prev=structuredClone(solo.state)
  befriend(solo,1);aboard(solo,1)
  for(const k of ['growth','study','activity'])assert.deepEqual(solo.state[k],prev[k])
  assert.equal(v(solo).wild.active,1)
  assert.deepEqual(inspectArchive(archive(solo.state),'island').voyage.homeward,v(solo))
})
test('轮次与动作树，三种线索可走通，管道可换序且锁定后不会再转',()=>{
  for(const id of species)for(let lap=1;lap<=6;lap++){
    const walk=path=>{
      const a=habitat(id,lap,path)
      assert.deepEqual([...a.order].sort(),[0,1,2])
      if(a.ready){
        assert.equal(a.options.length,0)
        assert.equal(path.length,id===2?6:3)
        assert.ok(habitat(id,lap,path+'*').caught)
        return 1
      }
      let count=0
      for(const k of a.options){
        if(id===2)assert.ok(a.turns[k]>0&&a.turns[k]<4)
        count+=walk(path+k)
      }
      return count
    }
    assert.equal(walk(''),id===2?60:1)
  }
})
test('每次出航只锁一位，换伴、离队、重开与转波分别处理',()=>{
  const g=fleet()
  for(const id of species)befriend(g,id,true)
  aboard(g,1)
  again(g,1);stroke(g,1,0,0)
  const first=get(g,1)
  assert.ok(first.helped&&first.hearts===3)
  assert.equal(site(g,1).photo,undefined)
  aboard(g,2);g.reload()
  assert.deepEqual(get(g,1),first)
  while(!get(g,1).end)stroke(g,1)
  const photo=structuredClone(site(g,1).photo)
  assert.ok(photo)
  again(g,1);stroke(g,1)
  assert.equal(get(g,1).friend,2)
  aboard(g,2,'stay');again(g,1)
  assert.equal(get(g,1).friend,undefined)
  aboard(g,1);fight(g,1)
  assert.deepEqual(site(g,1).photo,photo)
  aboard(g,3)
  const last=fight(g,4)
  assert.equal(last.wave,1);assert.ok(last.helped)
  const r=port(g,4).run
  for(let i=last.helped;i<=last.step;i++)assert.equal(board(4,{...r,log:r.log.slice(0,i*3)}).helped,last.helped)
  assert.deepEqual(site(g,3).photo.run,r)
  assert.equal(site(g,2).photo,undefined)
  again(g,5);aboard(g,2)
  for(let j=0;j<10&&!get(g,5).end;j++){
    const b=get(g,5),lane=b.left.findIndex((n,k)=>n&&k!==surge(b)&&k!==pearlAt(b))
    stroke(g,5,0,lane<0?surge(b):lane)
  }
  assert.equal(site(g,2).photo,undefined)
  g.reload()
})
test('助战只在需要时出现，已有盾先挡，只有主目标击碎且有剩余列才触发霞翼鲸',()=>{
  let b=source(2,2,33,1)
  assert.equal(aim(b,1,0,0).help,undefined)
  b=fire(b,1,0,0)
  assert.ok(!b.ward&&!b.helped)
  assert.equal(forecast(b,1,0,0).help,1)
  b=fire(b,1,0,0)
  assert.equal(b.hearts,3);assert.equal(b.helped,2)
  const n=b.left.findIndex((x,k)=>x&&k!==surge(b))
  assert.ok(aim(b,1,n,0).hurt)
  const w=source(7,0,33,3)
  assert.equal(aim(w,1,1,0).help,undefined)
  assert.equal(aim({...w,left:[0,1,0]},1,1,0).help,undefined)
  const x=aim({...w,left:[5,1,5]},1,1,0)
  assert.deepEqual(x.damage,[1,1,1]);assert.equal(x.help,3)
  const rabbit=source(4,0,33,2)
  assert.equal(aim(rabbit,1,0,20).help,undefined)
})
test('同一局面比较逐珠与月贝兔，预报、伤害和正式战报一致，不把扫到的珍珠当作捞珠',()=>{
  const first=fire(source(5,0,33,2),1,1,0)
  const j=pearlAt(first),hot=surge(first)
  const compare=(friend,k)=>{
    const b={...first,friend},a=forecast(b,3,j,k),out=fire(b,3,j,k)
    assert.deepEqual(out.left,b.left.map((hp,l)=>hp-a.damage[l]))
    assert.equal(out.pearls,1)
    return a.damage[hot]
  }
  assert.deepEqual([compare(undefined,20),compare(2,0),compare(2,20)],[0,1,3])
  assert.equal(fire(first,1,hot,3).pearls,0)
  assert.equal(fire(first,1,hot,3).helped,undefined)
  const g=fleet()
  fight(g,10,'rush');befriend(g,2);aboard(g,2);again(g,5)
  stroke(g,5);stroke(g,5,20,pearlAt(get(g,5)))
  while(!get(g,5).end)stroke(g,5)
  assert.equal(get(g,5).helped,2)
  assert.equal(site(g,2).photo.run.log[5],'K')
  assert.equal(site(g,2).photo.run.friend,2)
  assert.equal(qualifies('bare',port(g,5).run,get(g,5)),false)
  g.reload()
  assert.ok(valid(g.state))
})

test('边界 · 输出封顶时不虚报立功，失败没有留影',()=>{
  const b={...source(0,0,33,2),left:[1,2,2]}
  assert.equal(aim(b,1,pearlAt(b),1).help,undefined)
  const g=fleet()
  befriend(g,1);aboard(g,1)
  again(g,9)
  for(let k=0;k<8&&!get(g,9).end;k++){
    const b=get(g,9),j=b.left.findIndex((n,i)=>n&&i!==surge(b))
    stroke(g,9,0,j>=0?j:surge(b))
  }
  assert.ok(get(g,9).helped&&get(g,9).end&&!get(g,9).won)
  assert.equal(site(g,1).photo,undefined)
  g.reload()
})
test('探访不能跳步、重复结伴、抢占旧写入或操作当前战斗',()=>{
  const g=play(poses.get('map-4-2')),first={area:1,action:0,key:'2'}
  for(const bad of [{area:'1'},{area:4},{area:-1},{key:'02'},{key:'*'},{key:2},{key:'board'},{action:1},{action:null},{option:'2'}])g.no('explore',{...first,...bad})
  const late=command(g.state,'explore',first)
  g.act('crew')
  assert.equal(apply(g.state,late).ok,false)
  const race={...command(g.state,'explore',first),writerEpoch:-1}
  assert.equal(apply(g.state,race).ok,false)
  g.act('explore',first)
  g.no('explore',{...first,key:'*',action:1})
  g.no('explore',{...first,key:'2',action:1})
  befriend(g,1)
  g.no('explore',{area:1,key:'*',action:3})
  g.act('harbor');g.act('sail',{node:'4-2'})
  g.no('explore',{...first,key:'board'})
  const f=fleet()
  befriend(f,2);aboard(f,2)
  f.no('explore',{area:2,key:'stay',action:0})
  again(f,5)
  f.no('expedition',{area:5,key:'trialCast',family:'F01',action:0,option:'10'})
  assert.equal(board(0,{aid:0,friend:1,log:'100'}),undefined)
  assert.equal(board(0,{aid:0,edition:33,friend:4,log:'100'}),undefined)
})
test('旗帜挑战保留原条件，途中切换不会替换参赛者',async()=>{
  const {champ,challenge}=await import('./v025-fixtures.mjs')
  const g=play(champ)
  befriend(g,1);aboard(g,1)
  const path=challenge(5,'solo')
  for(const trial of [false,true]){
    again(g,5)
    for(const [n,{f,j,relic}] of path.entries()){
      const a={area:5,action:n,key:trial&&!n?'trialCast':'cast',family:familyId(f),option:''+j+relic}
      g.act('expedition',a)
      g.no('expedition',{...a,action:n+1,key:'trialCast'})
      assert.equal(get(g,5).friend,trial?undefined:1)
    }
    assert.equal(qualifies('solo',port(g,5).run,get(g,5)),trial)
    assert.equal(!!port(g,5).solo,trial)
    g.reload()
  }
})
test('找漏洞 · 过早到访、坏动作、伪造或删除留影、冒用同行资格全部拒绝',()=>{
  const g=fleet()
  befriend(g,3);aboard(g,3)
  fight(g,2)
  const s=g.state
  reject(s,v=>{v.wild.active=1})
  reject(s,v=>{v.wild.sites[3].path='120**'})
  reject(s,v=>{v.wild.sites[3].path='021*'})
  reject(s,v=>{v.wild.sites[3].arrival.log='000'})
  reject(s,v=>{v.wild.sites[3].arrival.extra=true})
  reject(s,v=>{delete v.wild.sites[3].arrival})
  reject(s,v=>{v.wild.sites[3].photo.run.log='000'})
  reject(s,v=>{v.wild.sites[3].photo.i=11})
  reject(s,v=>{delete v.wild.sites[3].photo.run.friend})
  reject(s,v=>{delete v.wild.sites[3].photo})
  reject(s,v=>{v.ports[2].run.friend=2})
  reject(s,v=>{v.wild.sites[1]={path:'201*',photo:v.wild.sites[3].photo}})
  reject(s,v=>{v.wild.sites[3].photo.run.friend='3'})
  reject(s,v=>{v.wild.sites[2]={path:'000'}})
  assert.ok(valid(s))
})
test('找漏洞 · 新的最佳战报不能取代相遇凭证，拒绝物种自证、跨物种循环、与战利品互证',()=>{
  const g=fleet()
  befriend(g,2);befriend(g,3)
  const witness=structuredClone(site(g,3).arrival)
  aboard(g,3);fight(g,10,'rush')
  assert.deepEqual(site(g,3).arrival,witness)
  reject(g.state,v=>{v.wild.sites[3].arrival=v.ports[10].run})
  fight(g,4,'rush')
  aboard(g,2);fight(g,10,'rush')
  reject(g.state,v=>{
    v.wild.sites[3].arrival=v.ports[10].run
    v.wild.sites[2].arrival=v.ports[4].run
  })
  aboard(g,2,'stay')
  fight(g,10,'rush',18)
  reject(g.state,v=>{v.wild.sites[3].arrival=v.ports[10].run})
  assert.ok(valid(g.state))
  g.reload()
})
