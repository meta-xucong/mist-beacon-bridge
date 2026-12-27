import assert from 'node:assert/strict'
import {test} from 'node:test'
import {album,poses,fleet,again,port,stroke,fight,get} from './v039-crew.mjs'
import {needsPractice,drills} from '../src/domain/companions.ts'
import {play,fullBoard} from './seas-fixtures.mjs'
import {valid} from '../src/domain/game.ts'
import {archive,inspectArchive} from '../src/platform/archive.ts'
import {goal,codeOf,stars,board,canLink,drop,familyId,fire,lee,qualifies,source,surge,tow} from '../src/domain/homeward.ts'
import {knownSkills,markOf,prize,readTool} from '../src/domain/sigils.ts'
import {forecast,lastCast,example} from '../src/ui/portGuide.ts'
import {labView,rehearsal} from '../src/ui/challenge.ts'
import {present} from '../src/ui/model.ts'

test('四岛首领重战 · 两种稳航和三个双船接力强化合击，旧战报不升级',()=>{
  const prior=play(album)
  prior.act('travel',{area:0})
  stroke(prior,0);stroke(prior,0,10)
  const run=structuredClone(port(prior,0).run),start=board(0,run)
  assert.ok(!knownSkills(prior.state).includes(14))
  const g=play(fullBoard(prior.state))
  assert.ok(knownSkills(g.state).includes(14))
  g.act('crew')
  for(const family of g.state.growth.squad){
    if(needsPractice(g.state,family))for(const key of drills[family])g.act('rehearse',{family,key})
    g.act('evolve',{family,key:'aboard',action:1,option:'guard'})
  }
  g.act('harbor')
  for(const area of [1,2,3]){
    const node=(area+1)+'-6'
    g.act('travel',{area});g.act('sail',{node});g.act('land',area===3?{key:'coast'}:{})
    if(present(g.state).sea?.available)g.act('signal')
    g.act('attack',{skill:'light'})
    if(g.state.activity.issued)g.pick()
    const a=g.state.activity
    g.act('switch',{family:a.party.find(f=>f!==a.active)})
    g.fight()
    assert.ok(present(g.state).sea.beacon,node)
    g.act('claim');g.reload()
    assert.ok(knownSkills(g.state).includes(14+area))
  }
  assert.deepEqual(get(g,0),start)
  assert.deepEqual(port(g,0).run,run)
  for(let area=0;area<4;area++){
    again(g,area);stroke(g,area);stroke(g,area,14+area)
    g.reload()
    assert.equal(get(g,area).link.tool,14+area)
  }
})

test('四岛同招比较不写档，切换伙伴后预报一致',()=>{
  let seen=new Set(),better=0,worse=0
  for(const [k,s] of poses){
    if(!/^[1-4]-[1-6]-\d+$/.test(k))continue
    const orig=structuredClone(s),m=present(s)
    if(!m.canSwap||!m.options.length||m.reef?.ready||m.lighting)continue
    for(const [n,a] of m.party.entries()){
      if(a.id===m.player.id)continue
      const g=play(s)
      g.act('switch',{family:a.id})
      const choices=present(g.state).options
      assert.deepEqual(m.swaps[n],choices)
      seen.add(k[0])
      for(const q of choices){
        const ref=m.options.find(v=>v.skill===q.skill)
        if(!ref)continue
        if(q.fog<ref.fog||q.health>ref.health)better++
        if(q.fog>ref.fog||q.health<ref.health)worse++
      }
    }
    assert.deepEqual(s,orig)
  }
  assert.ok(seen.size>=3&&better>0)
  console.log('SWAP',seen.size,better,worse)
})

test('正常 · 两阶段互斥奖励，跨港使用、重战不复制，试招和备份复原',()=>{
  const g=fleet(),truth=[]
  for(const i of [4,10]){
    for(const k of ['rush','rescue']){
      const before=knownSkills(g.state),tool=i===10?(k==='rush'?18:19):undefined
      assert.ok(!before.includes(prize(i,k)))
      const b=fight(g,i,k,tool),proof=port(g,i)[k]
      assert.equal(drop(b),k);assert.deepEqual(proof,port(g,i).run)
      assert.ok(knownSkills(g.state).includes(prize(i,k)))
      assert.equal(knownSkills(g.state).length,before.length+1)
      assert.ok(!qualifies('bare',proof,b)&&!qualifies('solo',proof,b))
      const original=structuredClone(g.state),n=Math.floor(proof.log.search(/[A-L]/)/3)
      const pos=rehearsal(i,proof,n)
      const sample=labView(i,proof,pos).original
      assert.deepEqual(sample.after,board(i,{...proof,log:proof.log.slice(0,n*3+3)}))
      assert.equal(lastCast(i,{...proof,log:proof.log.slice(0,n*3+3)}).tool,b.link.tool)
      example(i,proof,24,2)
      assert.deepEqual(g.state,original)
      truth.push([i,k,b.step,b.hearts,proof.log])
      fight(g,i,k,tool)
      assert.deepEqual(port(g,i)[k],proof)
      g.reload()
    }
  }
  for(const t of [18,19,20,21]){
    again(g,8);stroke(g,8);stroke(g,8,t)
    g.reload();assert.equal(get(g,8).link.tool,t)
  }
  assert.deepEqual(g.state.growth,album.growth)
  assert.deepEqual(g.state.study,album.study)
  assert.ok(inspectArchive(archive(g.state),'island'))
  console.log('PROOF',truth)
})
test('边界 · 单宠旧版、空船、换波、最后一绳、扣心、溢出、预测和实际逐列一致',()=>{
  let checked=0
  for(let i=0;i<11;i++)for(const aid of [0,3])for(const hp of [1,3]){
    const first=source(i,aid,33)
    assert.equal(canLink(first,1),false)
    for(const edition of [22,24])assert.equal(canLink({...first,edition,previous:0},1),false)
    for(const wave of [0,1])for(const left of [[1,0,0],[2,5,3]])for(let f=0;f<10;f++){
      const b={...first,left,step:2,turn:1,hearts:hp,previous:(f+1)%10,wave}
      for(let tool=10;tool<=21;tool++)for(let j=0;j<3;j++)if(left[j]){
        assert.equal(readTool(markOf(tool)),tool)
        const v=forecast(b,f,j,tool),out=fire(b,f,j,tool)
        assert.equal(hp+v.hearts,out.hearts)
        assert.equal(canLink(out,b.previous),false)
        assert.equal(out.link.tool,tool)
        assert.ok(!out.trained&&!out.spent)
        if(out.wave===wave)assert.deepEqual(out.left,left.map((q,k)=>q-v.damage[k]))
        checked++
      }
    }
  }
  assert.equal(board(0,{aid:0,log:'01010A'}),undefined)
  assert.equal(board(0,{aid:0,edition:33,log:'01010A'},{F01:1}),undefined)
  console.log('CHECKS',checked)
})
test('找漏洞 · 同一人、越权、重复提交、伪造奖励证据和坏战报被拒绝',()=>{
  const g=fleet()
  again(g,4)
  const tryShot=(f,tool)=>{
    const b=get(g,4),args={key:'cast',area:4,action:b.step,family:familyId(f),option:String(surge(b))+tool}
    g.no('expedition',args)
  }
  tryShot(0,'A');stroke(g,4)
  const old=get(g,4).previous,other=old===0?1:0
  tryShot(old,'B')
  for(const bad of ['Z','a','I','J','K','L','AA','/','-1'])tryShot(other,bad)
  stroke(g,4,11);tryShot(old,'C')
  again(g,4);assert.ok(!port(g,4).rush)
  fight(g,4,'rush')
  const altered=mutate=>{
    const s=structuredClone(g.state)
    mutate(s.voyage.homeward.ports)
    assert.equal(valid(s),false)
  }
  altered(p=>{p[4].rescue=p[4].rush})
  altered(p=>{p[4].rush.log='000'})
  altered(p=>{p[4].rush.log=p[4].rush.log.replace('A','I')})
  altered(p=>{p[0].rush=p[4].rush})
  altered(p=>{p[4].rush.extra=true})
  fight(g,4,'rescue')
  fight(g,10,'rush',18)
  altered(p=>{delete p[4].rush})
  assert.ok(valid(g.state))
})
test('空放、第二波未命中目标和失败无奖，换波不会重置已使用状态',()=>{
  for(const i of [4,10]){
    const b={...source(i,0,33),step:1,turn:1,previous:0,wave:1}
    const j=surge(b)
    assert.ok(i===4?j!==tow(b):lee(b,10)<0)
    const out=fire(b,1,j,10)
    assert.equal(drop({...out,won:true}),undefined)
    assert.equal(drop({...out,won:false,link:{...out.link,wave:0}}),undefined)
    assert.equal(drop({...out,won:true,hearts:2,link:{...out.link,wave:0}}),undefined)
    const shift=fire({...b,wave:0,left:[1,0,0]},1,0,10)
    assert.equal(shift.wave,1);assert.equal(canLink(shift,2),false)
  }
})

test('找漏洞 · 真实可赢的同源和跨首领循环证据仍不能解锁',()=>{
  const g=fleet()
  fight(g,4,'rush')
  fight(g,4,'rush',18)
  const same=structuredClone(g.state)
  same.voyage.homeward.ports[4].rush=port(g,4).run
  assert.equal(drop(board(4,same.voyage.homeward.ports[4].rush)),'rush')
  assert.equal(valid(same),false)
  fight(g,10,'rush',18)
  fight(g,4,'rush',20)
  const cycle=structuredClone(g.state)
  cycle.voyage.homeward.ports[4].rush=port(g,4).run
  assert.ok([4,10].every(i=>drop(board(i,cycle.voyage.homeward.ports[i].rush))==='rush'))
  assert.equal(valid(cycle),false)
  assert.ok(valid(g.state))
})

// Bound the frontier so the audit stays cheap. No strategy data is shipped to the game.
function witness(i,route,team){
  let pool=[{b:source(i,0,33),log:''}]
  for(let n=0;n<goal(i);n++){
    const layer=new Map()
    for(const {b,log} of pool)for(const f of team)for(let j=0;j<3;j++){
      if(!b.left[j])continue
      const allowed=canLink(b,f)&&b.wave===Number(route==='rescue')
      const picks=[0,...b.spent?[]:[1,2,3,4],...allowed?[10,11,12,13]:[]]
      for(const k of picks){
        const a=fire(b,f,j,k)
        if(a.hearts!==3||a.link?.wave&&!a.link.precise||route==='rush'&&a.wave&&!a.link)continue
        const trail=log+f+j+(k<10?k:markOf(k))
        if(a.won&&stars(a)===3&&drop(a)===route)return trail
        if(a.end)continue
        const score=30*a.wave+8*a.pearls-a.left.reduce((x,y)=>x+y,0)-Number(a.spent)-Number(!!a.link)*.5
        const key=[a.wave,a.pearls,a.left,a.spent,a.freed,!!a.link,a.turn].join('/')
        if(!layer.has(key))layer.set(key,{score,b:a,log:trail})
      }
    }
    pool=Array.from(layer.values()).sort((x,y)=>y.score-x.score).slice(0,20)
  }
}
test('进阶打法 · 两个首领两种奖励都能同时满心、三星，无打捞助力和培养加成',()=>{
  const g=fleet()
  for(const i of [4,10])for(const k of ['rush','rescue']){
    const team=Object.keys(g.state.growth.families).map(codeOf)
    const log=witness(i,k,team)
    assert.ok(log,i+' '+k)
    again(g,i)
    for(let p=0;p<log.length;p+=3)g.act('expedition',{area:i,key:'cast',family:familyId(Number(log[p])),action:p/3,option:log.slice(p+1,p+3)})
    const b=get(g,i)
    assert.equal(stars(b),3);assert.equal(drop(b),k);assert.equal(b.aid,0)
    assert.equal(b.trained,undefined)
    console.log('THREE',i,k,b.step,b.pearls,log)
  }
})
test('招式差异 · 每种合击都在可到达的相同局面里提供可衡量的收益',()=>{
  const useful=new Set(),unique=new Set(),frontier=[14,15,16,17,18,19,20,21]
  let samples=0
  for(let i=0;i<11;i++)for(let leader=0;leader<5;leader++){
    let b=source(i,0,33)
    for(let n=0;n<10&&!b.end;n++){
      const danger=surge(b),side=b.left.findIndex((x,k)=>x&&k!==danger)
      b=fire(b,leader,n===1&&i>1&&side>=0?side:danger,0)
      if(b.end)break
      for(let f=0;f<10;f++)for(let j=0;j<3;j++){
        if(!b.left[j]||!canLink(b,f))continue
        samples++
        const utility=k=>{
          const a=forecast(b,f,j,k)
          return a.total+a.hearts*6+Number(a.release)
        }
        const base=utility(0),scores=frontier.map(utility)
        for(let k=10;k<=21;k++)if(utility(k)>base)useful.add(k)
        for(const [at,value] of scores.entries())if(scores.every((v,t)=>t===at||v<value))unique.add(frontier[at])
      }
    }
  }
  console.log('DIVERSITY',samples,Array.from(useful),Array.from(unique))
  assert.equal(useful.size,12)
  assert.ok(unique.size>=4)
})
