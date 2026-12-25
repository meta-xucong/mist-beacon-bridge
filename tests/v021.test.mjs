// Game logic only. All fixtures use private, isolated state and the public command path.
import test from 'node:test'
import assert from 'node:assert/strict'
import {play,voyage14} from './seas-fixtures.mjs'
import {chapters,trail} from '../src/domain/cove.ts'
import {apply,valid} from '../src/domain/game.ts'
import {advance,mistLeft} from '../src/ui/mist.ts'
import {present} from '../src/ui/model.ts'
import {command,newLap,resetProfile} from '../src/domain/model.ts'
import {stagePool} from '../src/domain/study.ts'
import {playWeek,matchView} from '../src/domain/contest.ts'
import {sequence} from '../src/domain/voyage.ts'
import {question} from '../src/domain/content.ts'
import {pack,unpack} from '../src/platform/save.ts'
import {archive,inspectArchive} from '../src/platform/archive.ts'
const states=new Map()
const album=voyage14('F03',false,(id,s)=>{if(id==='story-1-6')states.set('crab',s)})
const stage=()=>{
  const g=play(states.get('crab'))
  g.act('land')
  return g
}
function stroke(g,skill){
  if(!present(g.state).reef.left){g.act('charge');g.pick()}
  return g.act('attack',{skill})
}
test('护送的最后一桨可以推船，回放、旧指令和机关需与当时结果一致',()=>{
  const g=stage()
  for(const k of ['light','light','guard'])stroke(g,k)
  g.act('secure',{key:'anchor'})
  stroke(g,'light');stroke(g,'guard')
  const prev=present(g.state)
  assert.deepEqual([mistLeft(prev),prev.reef.left,prev.energy,prev.reef.current.route],[5,1,2,'escort'])
  assert.equal(advance(prev,'burst'),1)
  const replay=command(g.state,'attack',{skill:'burst'})
  stroke(g,'burst');g.reload()
  const m=present(g.state)
  assert.deepEqual([m.hp,m.energy,m.reef.left,mistLeft(m),m.reef.ready],[prev.hp,0,0,4,'ferry'])
  assert.equal(apply(g.state,replay).ok,false)
  const bad=structuredClone(g.state)
  delete bad.activity.turns.at(-1).rescue.surge
  assert.equal(valid(bad),false)
  g.no('secure',{key:'bridge'})
  g.act('secure',{key:'ferry'})
  stroke(g,'light');stroke(g,'light')
  g.act('secure',{key:'bridge'});g.reload()
  assert.equal(g.state.activity.phase,'won')
  assert.equal(mistLeft(present(g.state)),0)
})
test('充能可以稳桩、破浪、拉回偏航和落桥，不会改写两条分线',()=>{
  for(const fast of [true,false]){
    const g=stage()
    stroke(g,'light');stroke(g,'light');stroke(g,'burst')
    assert.equal(present(g.state).reef.ready,'anchor')
    g.act('secure',{key:'anchor'})
    // Another start with a protected crest leaves the energy needed for a fork.
    const h=stage()
    for(const k of ['light','light','guard'])stroke(h,k)
    h.act('secure',{key:'anchor'})
    stroke(h,fast?'burst':'light')
    if(!fast)stroke(h,'burst')
    stroke(h,'light')
    assert.equal(present(h.state).reef.ready,'ferry')
    h.act('secure',{key:'ferry',option:'steady'})
    if(fast)stroke(h,'guard')
    else stroke(h,'light')
    stroke(h,'burst');h.reload()
    assert.equal(present(h.state).reef.current.route,fast?'fast':'escort')
    assert.equal(present(h.state).reef.ready,'bridge')
    h.act('secure',{key:'bridge'})
  }
  const g=stage()
  for(const k of ['light','light','light'])stroke(g,k)
  assert.equal(present(g.state).reef.current.drift,true)
  stroke(g,'burst');g.reload()
  assert.equal(present(g.state).reef.current.drift,false)
  assert.equal(present(g.state).reef.current.missed,true)
})
test('两种周赛穷举，不接受连守，预览逐项等于实际，清雾不计挡浪',()=>{
  for(const storm of [false,true]){
    const play=(r,key)=>playWeek(r,{op:'move',id:r.id,step:r.step,key},()=>'',()=>0,storm)
    const leaves=[]
    let canceled=0
    function visit(r,path,saves){
      assert.ok(path.length<16)
      if(r.phase==='win'||r.phase==='loss'){
        if(r.phase==='win')assert.equal(r.score,100+5*r.health+(10-r.roundsDone)*10+10*saves)
        leaves.push({path,score:r.score??0});return
      }
      if(r.phase==='rope')return visit(play(r,sequence('1-6')[r.rope]),path,saves)
      const m=matchView(r)
      for(const key of ['light','guard','burst']){
        const copy=structuredClone(r),p=m.moves[key]
        if((key==='guard'&&path.endsWith('g'))||(key==='burst'&&r.energy<2)){
          assert.equal(p,undefined)
          assert.throws(()=>play(copy,key),/MOVE/)
          assert.deepEqual(copy,r)
          continue
        }
        const q=question(r.quiz[r.roundsDone])
        const ask=play(copy,key)
        const wrong=q.choices.find(c=>c.id!==q.answer)
        play(ask,wrong.id)
        assert.equal(ask.saved??0,saves)
        assert.equal(ask.resting,r.resting)
        const next=play(ask,q.answer)
        const defend=storm&&m.incoming>=8&&key==='guard'
        if(defend&&!next.fog)canceled++
        const earned=defend&&next.fog>0?1:0
        assert.equal(next.saved??0,saves+earned)
        assert.deepEqual(p,{loss:r.health-next.health,clear:r.fog-next.fog,bonus:earned*10})
        visit(next,path+key[0],saves+earned)
      }
    }
    visit(playWeek(undefined,{op:'start'},()=>'a',()=>0,storm),'',0)
    leaves.sort((a,b)=>b.score-a.score)
    const best=leaves.filter(r=>r.score===leaves[0].score)
    console.log({storm,paths:leaves.length,best,canceled})
    assert.ok(best.every(r=>r.path.includes('l')&&r.path.includes('g')))
    if(storm)assert.ok(canceled)
  }
})
test('逆序合影可补齐，船坞永久换装，挑图不刷奖、不抹半程',()=>{
  const g=play(album)
  for(const area of [3,0]){
    for(const option of chapters[area].icons)g.act('cove',{key:'find',area,option})
    g.reload()
    if(area===3)assert.equal(present(g.state).cove.stories[0],'')
  }
  const race=(area,key,option)=>({area,key,...option?{option}:{}})
  for(const area of [0,1]){
    const path=Array.from({length:729},(_,n)=>n.toString(3).padStart(6,'0')).find(k=>trail(area,0,k).win)
    g.no('cove',race(area,'wear'))
    for(const option of path)g.act('cove',race(area,'sail',option))
    g.act('cove',race(area,'next'))
    assert.equal(g.state.voyage.cove.wear,0)
  }
  const frozen=structuredClone(g.state.voyage.cove.runs)
  g.act('shop')
  g.no('cove',race(2,'wear'));g.no('cove',race(0,'course','0'))
  const old=command(g.state,'cove',race(1,'wear'))
  g.act('cove',race(1,'wear'));g.reload()
  assert.equal(g.state.voyage.cove.wear,1)
  assert.equal(apply(g.state,old).ok,false)
  g.act('cove',race(1,'wear'))
  assert.equal(g.state.voyage.cove.wear,undefined)
  g.act('cove',race(0,'wear'))
  g.act('harbor')
  assert.deepEqual(g.state.voyage.cove.runs,frozen)
  for(const k of ['2','-1','6','00','NaN',0])g.no('cove',race(0,'course',k))
  g.act('cove',race(0,'course','0'))
  g.act('cove',race(0,'sail','0'))
  g.no('cove',race(0,'course','1'));g.reload()
  assert.deepEqual(g.state.study,album.study)
  assert.deepEqual(g.state.growth,album.growth)
})
test('换轮独立存储，单题不锁死，清档与备份不串分',()=>{
  const next=newLap(album,album.day)
  assert.ok(next.recentBase.length)
  const s=unpack(pack(next),'island')
  assert.deepEqual(s.study.history,[])
  assert.deepEqual(s.growth.clears,[])
  assert.equal(resetProfile(s,s.day).recentBase,undefined)
  assert.deepEqual(inspectArchive(archive(next),'island').recentBase,next.recentBase)
  const prior=JSON.parse(archive(album))
  prior.version='0.20.0'
  assert.deepEqual(inspectArchive(JSON.stringify(prior),'island').growth,album.growth)
  const q=question(s.recentBase[0])
  assert.deepEqual(stagePool(s,[q]).map(v=>v.id),[q.id])
  for(const ids of [[q.id,q.id],Array(385).fill(q.id),[],[false],['invalid path']])
    assert.equal(valid({...s,recentBase:ids}),false)
  assert.equal(valid({...album,recentBase:[q.id]}),false)
})

test('旧版周榜不会在改分后混入新榜或复活旧回合',async()=>{
  const {DatabaseSync}=await import('node:sqlite')
  const {league,period}=await import('../server/league.ts')
  const {mkdirSync}=await import('node:fs')
  const {randomUUID}=await import('node:crypto')
  mkdirSync('artifacts/v021',{recursive:true})
  const file='artifacts/v021/isolated-'+randomUUID()+'.sqlite'
  const service=league(file),raw=new DatabaseSync(file)
  try{
    const date=Date.UTC(2026,11,29)
    const {token}=service.request({op:'open'},date)
    raw.prepare('INSERT INTO contest VALUES(?,?,?,?)').run(period(date),1,JSON.stringify({id:'earlier',step:1,score:320}),320)
    const open=service.request({op:'open',token},date)
    assert.deepEqual(open.view.rows,[])
    assert.equal(open.view.best,0)
    assert.equal(open.view.match,undefined)
    const start=service.request({op:'start',token},date)
    assert.notEqual(start.view.match.id,'earlier')
    assert.equal(raw.prepare('SELECT best FROM contest WHERE w=?').get(period(date)).best,320)
    assert.throws(()=>service.request({op:'move',token,id:'earlier',step:1,key:'guard'},date),/STALE/)
  }finally{raw.close();service.close()}
})

test('新航程有限范围和已锁题在错误、存储与下一步间稳定',()=>{
  const next=newLap(album,album.day),g=play(next)
  g.act('adopt',{family:'F02'})
  g.act('sail',{node:'1-1'});g.act('land');g.act('charge')
  const issued=g.state.activity.issued
  const q=question(issued.item)
  const wrong=q.choices.find(c=>c.id!==q.answer)
  g.act('pick',{option:wrong.id});g.reload()
  assert.equal(g.state.activity.issued.item,issued.item)
  assert.equal(g.state.activity.issued.first,'wrong')
  g.no('charge')
  g.pick();g.reload()
  assert.equal(g.state.study.history.filter(row=>row.id===q.id).length,1)
  assert.equal(g.state.study.history[0].first,'wrong')
  assert.deepEqual(g.state.recentBase,next.recentBase)
})
