import assert from 'node:assert/strict'
import test from 'node:test'
import {marks,champ} from './v025-fixtures.mjs'
import {play} from './seas-fixtures.mjs'
import {campaign,question} from '../src/domain/content.ts'
import {debutId,guest} from '../src/domain/debut.ts'
import {apply,valid} from '../src/domain/game.ts'
import {command} from '../src/domain/model.ts'
import {lamp,exposed} from '../src/domain/reef.ts'
import {board,fire,fork,familyId,pearlAt,qualifies,source,stars,surge,drop} from '../src/domain/homeward.ts'
import {markOf} from '../src/domain/sigils.ts'
import {present} from '../src/ui/model.ts'
import {tideChoices,forecast} from '../src/ui/portGuide.ts'
import {shoreProof} from '../src/domain/achievements.ts'
import {judge} from '../server/adventure-proof.mjs'

const crew=Array.from({length:10},(_,k)=>k)
const proofKeys=Object.fromEntries([...crew.map(i=>'P'+i),...Array.from({length:35},(_,i)=>'R'+i)].map(k=>[k,1]))
const json=x=>JSON.parse(JSON.stringify(x))
function start(node,help=false){
  const g=play(marks.get('story-'+node))
  g.act('land',help?{family:guest(g.state).pet}:{})
  return g
}
function first(g){
  const reef=g.state.activity.reef
  if(reef){g.act('charge');g.pick()}
  g.act('attack',{skill:'light'})
  if(!reef)g.pick()
  return g.state.activity
}
test('V0.52 同档每次新结伴都能在下一站立功，满队不换位，不动首通和结伴账',()=>{
  let count=0
  for(const d of campaign){
    const s=marks.get('story-'+d.node),pet=guest(s)?.pet
    if(!pet)continue
    const plain=start(d.node),g=start(d.node,true)
    const a=first(plain),b=first(g)
    assert.deepEqual(b.party,a.party)
    assert.equal(b.active,a.active)
    assert.deepEqual(g.state.growth,plain.state.growth)
    assert.equal(g.state.nextIssue,plain.state.nextIssue)
    assert.equal(debutId(b.id),pet)
    assert.ok(b.health>a.health||b.fog<a.fog||b.energy>a.energy,d.node)
    assert.equal(b.roundsDone,1)
    if(d.node==='1-3'){
      assert.equal(exposed(a),undefined);assert.equal(exposed(b),'leaf')
      assert.equal(lamp(b),1)
      g.no('attack',{skill:'light'})
    }
    g.reload();g.fight();g.reload()
    const record=json(shoreProof(g.state))
    assert.ok(judge(record,false,proofKeys),d.node+' '+record[4])
    const missing={...proofKeys};delete missing['P'+(Number(pet.slice(1))-1)]
    assert.equal(judge(record,false,missing),null)
    if(d.node==='1-3'){
      const fake=structuredClone(record)
      fake[4]=fake[4].replace('F04','F10')
      assert.equal(judge(fake,false,proofKeys),false)
    }
    record[4]='/pal52-F04'+record[4]
    assert.equal(judge(record,false,proofKeys),false)
    assert.equal(g.state.voyage.pets.guest,undefined)
    assert.equal(g.state.growth.xp,s.growth.xp+d.xp)
    g.act('claim');g.no('claim')
    count++
  }
  assert.equal(count,9)
})
test('V0.52 不能借错伙伴、重打已通关或中断重开叠加首招',()=>{
  const s=marks.get('story-1-3'),g=play(s)
  for(const args of [{family:'F09'},{family:'F01'},{family:'F04',skill:'guard'}])g.no('land',args)
  const old=structuredClone(s)
  delete old.voyage.pets.guest
  assert.ok(valid(old));play(old).no('land',{family:'F04'})
  g.act('harbor');g.act('sail',{node:'1-1'})
  g.no('land',{family:'F04'})
  g.act('harbor');g.act('sail',{node:'1-3'});g.act('land',{family:'F04'})
  g.no('land',{family:'F04'})
  g.act('charge');const before=g.state.activity.issued
  g.act('restart');g.act('charge')
  assert.equal(before.item,g.state.activity.issued.item);assert.equal(before.issue,g.state.activity.issued.issue)
  g.pick();g.act('attack',{skill:'light'})
  const saved=structuredClone(g.state)
  assert.ok(debutId(saved.activity.id))
  saved.activity.id=saved.activity.id.replace('F04','F10')
  assert.equal(valid(saved),false)
  g.act('secure',{key:'leaf'})
  g.act('attack',{skill:'light'})
  assert.equal(g.state.activity.turns.filter(t=>t.scene==='夹扣').length,1)
})
test('V0.52 后三岛改招维持同一题，只在首次作答前，旧回调无效，订正后剩一招',()=>{
  for(const node of ['2-1','3-1','4-1','2-6','3-6','4-6']){
    const g=start(node)
    g.act('attack',{skill:'guard'})
    const {study,activity:{issued:old},nextIssue}=g.state
    const q=question(old.item)
    g.no('retarget',{skill:'burst'});g.no('retarget',{skill:'guard'})
    g.no('retarget',{skill:'light',issue:old.issue+1})
    g.no('retarget',{skill:'light',key:'reroll'})
    const a=present(g.state).queued.find(o=>o.skill==='light')
    g.act('retarget',{skill:'light'});g.reload()
    const now=g.state.activity.issued
    assert.notEqual(now.action,old.action)
    assert.deepEqual({...now,action:old.action,skill:'guard'},old)
    assert.deepEqual(g.state.study,study)
    g.no('pick',{action:old.action,option:q.answer})
    g.no('retarget',{skill:'guard',action:old.action})
    const wrong=q.choices.find(c=>c.id!==q.answer)?.id
    if(q.format==='single'&&!now.work){
      g.act('pick',{option:wrong});g.no('retarget',{skill:'guard'})
      assert.equal(g.state.activity.issued.first,'wrong')
    }else g.act('hint')
    g.no('retarget',{skill:'guard'});g.reload();g.pick()
    const v=present(g.state)
    assert.deepEqual([v.fog,v.hp,v.energy,v.echo],[a.fog,a.health,a.energy,true])
    assert.equal(g.state.activity.turns[0].skill,'light')
    g.no('retarget',{skill:'guard'})
    if(!v.lighting){
      g.act('attack',{skill:'guard'})
      assert.equal(g.state.activity.turns[1].echo,true)
      assert.equal(g.state.nextIssue,nextIssue)
    }
    assert.equal(g.state.study.history.filter(t=>t.issue===old.issue).length,1)
    g.reload()
  }
})
test('V0.52 灯火保留两招，无法改灯和邀请，求助不刷首答',()=>{
  const g=start('1-1');g.act('charge')
  g.no('retarget',{skill:'guard'});g.act('hint');g.pick()
  assert.equal(lamp(g.state.activity),2)
  const t=start('2-1');t.act('attack',{skill:'guard'});t.act('hint')
  assert.equal(present(t.state).queued.length,0);t.no('retarget',{skill:'light'})
  t.pick();t.no('retarget',{skill:'guard'})
  const cmd=command(t.state,'attack',{skill:'light'})
  const r=apply(t.state,cmd);assert.ok(r.ok)
  assert.equal(apply(r.state,cmd).ok,false)
})

function cruise(i,k,f=1){
  let b=source(i,0,33),log='',changes=0
  const route=[]
  while(!b.end){
    const choices=tideChoices(b,f,crew)
    const selected=choices[k]
    if(selected)changes++
    const j=selected?.j??surge(b),tool=selected?.tool??0
    f=selected?.f??f
    const hit=forecast(b,f,j,tool)
    log+=''+f+j+(tool?markOf(tool):'0')
    const next=fire(b,f,j,tool)
    assert.equal(next.hearts,b.hearts+hit.hearts)
    assert.equal(next.pearls,b.pearls+Number(hit.pearl))
    assert.deepEqual(board(i,{edition:33,log,aid:0}),next)
    assert.ok(!next.link&&!drop(next))
    route.push({j,f,tool})
    b=next
  }
  return {i,log,changes,route,step:b.step,stars:stars(b),hearts:b.hearts,pearls:b.pearls}
}
test('V0.52 同图同一手跟浪、护船和侧击，十一场可选，两名首领翻浪有第二次机会',()=>{
  const rows=[]
  for(let i=0;i<11;i++){
    const [safe,hold,side]=[-1,0,1].map(k=>cruise(i,k))
    assert.equal(safe.hearts,3);assert.equal(hold.hearts,3)
    assert.equal(side.changes,i===4||i===10?2:1)
    assert.equal(hold.changes,side.changes)
    assert.equal(hold.log.slice(0,3),side.log.slice(0,3))
    assert.ok(side.step<safe.step)
    for(const {log} of [side,hold]){
      const run={edition:33,log,aid:0},b=board(i,run)
      assert.ok(b.won);assert.equal(qualifies('bare',run,b),false)
      assert.equal(qualifies('solo',run,b),false)
      assert.ok(judge(['port',i,run,0],false,proofKeys))
      for(const edition of [undefined,24])assert.equal(board(i,{...run,edition}),undefined)
    }
    rows.push({i,safe,hold,side})
  }
  assert.equal(rows[10].side.pearls,2)
  assert.ok(rows.some(x=>x.side.stars>x.safe.stars))
  assert.ok(rows.some(x=>x.side.stars<x.hold.stars))
  for(const k of ['safe','hold','side'])console.log(k,['step','stars','hearts','pearls'].map(n=>rows.reduce((s,r)=>s+r[k][n],0)))
})
test('V0.52 独自跟浪 110 场可通，孤晶不出现分岔，厚浪有损心和护盾反例',()=>{
  for(let i=0;i<11;i++)for(const f of crew){
    let b=source(i,0,33)
    while(!b.end){
      assert.deepEqual(tideChoices(b,f,[f]),[])
      if(b.left.filter(Boolean).length===1)assert.equal(fork(b),undefined)
      b=fire(b,f,surge(b),0)
    }
    assert.equal(b.hearts,3)
  }
  const i=7,start=source(i,0,33),b=fire(start,1,surge(start),0)
  const [guard,dive]=tideChoices(b,1,crew)
  const save=fire(b,guard.f,guard.j,guard.tool)
  assert.equal(save.ward,true)
  assert.equal(dive.hit.hearts,-1)
  const j=pearlAt(save)
  assert.ok(j>=0)
  const spent=fire(save,1,j,0)
  assert.deepEqual([spent.ward,spent.pearls,spent.hearts],[false,1,3])
  const fresh=tideChoices({...b,hearts:1},1,crew)
  assert.ok(fresh[1].hit.hearts>=0)
})
test('V0.52 伪造时机、换人、落点、步数均拒绝，正式存档与合击分开计',()=>{
  const g=play(champ)
  for(const i of [0,4,7,10]){
    const run=()=>g.state.voyage.homeward.ports[i].run
    g.act('expedition',{area:i,action:run().log.length/3,key:'retry'})
    const act=(n,j,f,k)=>({area:i,action:n,key:'cast',option:String(j)+k,family:familyId(f)})
    let b=source(i,3,33)
    g.no('expedition',act(0,surge(b),1,'m'))
    g.act('expedition',act(0,surge(b),1,0))
    b=board(i,run())
    const {hot,side}=fork(b)
    for(const a of [act(1,hot,0,'m'),act(1,side,1,'m'),act(1,side,1,'n'),act(1,hot,0,'n'),act(1,hot,0,'z')])g.no('expedition',a)
    const cast=act(1,side,0,'n')
    g.act('expedition',cast);g.no('expedition',cast);g.reload()
    b=board(i,run())
    assert.ok(!b.link&&!b.spent&&!b.trained)
    assert.ok(!g.state.voyage.homeward.ports[i].rescue)
    if(!b.end&&!fork(b))g.no('expedition',act(2,surge(b),0,'m'))
  }
})
