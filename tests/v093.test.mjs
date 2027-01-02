import test from 'node:test'
import assert from 'node:assert/strict'
import {archive,inspectArchive} from '../src/platform/archive.ts'
import {present} from '../src/ui/model.ts'
import {duelPreview,choosingDuel} from '../src/ui/duelMoves.ts'
import {wheelOptions} from '../src/ui/changeWatch.ts'
import {fire,board,surge} from '../src/domain/homeward.ts'
import {play} from './seas-fixtures.mjs'
import {rescue} from './v079-fixtures.mjs'
import {normal,nodes,beats,use} from './v076-fixtures.mjs'
import {album} from './v025-fixtures.mjs'

test('V093 护绳首招对照两位队长和两招，重载不重放，旧档不补发',()=>{
 const {joined}=rescue()
 for(const captain of ['F02','F04'])for(const skill of ['light','guard']){
   const run=withCrab=>{
     const g=play(joined)
     g.act('claim',captain==='F04'?{family:'F04',node:'1-1'}:{})
     g.act('sail',{node:'1-2'})
     const m=present(g.state)
     assert.equal(m.squad[0].id,captain)
     assert.deepEqual([m.guest.shield,m.guest.damage],[6,3])
     g.act('land',{option:'coast76',...withCrab?{family:'F04'}:{}})
     const old=archive(g.state).replace('"version":"0.99.13"','"version":"1.0.0-rc.1"')
     const before=inspectArchive(old,g.state.mode)
     assert.deepEqual(before.activity,g.state.activity)
     assert.equal(present(before).helper?.pet,withCrab?'F04':undefined)
     g.act('charge');g.pick()
     const option=present(g.state).options.find(o=>o.skill===skill)
     g.act('attack',{skill})
     const now=g.state.activity
     assert.deepEqual([now.health,now.fog,now.energy],[option.health,option.fog,option.energy])
     assert.equal(now.roundsDone,1)
     g.reload()
     g.no('land',{family:'F04'})
     assert.deepEqual(g.state.activity,now)
     return g.state
   }
   const a=run(false),b=run(true)
   assert.equal(a.activity.fog-b.activity.fog,3)
   assert.equal(b.activity.health-a.activity.health,skill==='light'?6:0)
   assert.equal(b.study.history.length,a.study.history.length)
 }
})

test('V093 18 场普通战，头像预演与真实换人逐招匹配，滑走与展开接力不改变状态',()=>{
 let compared=0
 for(const node of nodes){
   const g=normal(node)
   for(let turn=0;turn<2;turn++){
     const state=g.state,model=present(state)
     assert.ok(choosingDuel(model))
     const before=structuredClone(state)
     const key=model.sea&&model.crew?'quickCrew-':'swap-'
     for(const [i,pet] of model.party.entries()){
       const u={model,panel:'play',pressed:key+pet.id,hover:''}
       assert.equal(duelPreview({...u,fold:'routes'}),-1)
       assert.equal(duelPreview({...u,pressed:''}),-1)
       if(!model.canSwap||pet.id===model.player.id){assert.equal(duelPreview(u),-1);continue}
       assert.equal(duelPreview(u),i)
       const copy=play(structuredClone(state))
       copy.act('switch',{family:pet.id})
       assert.deepEqual(present(copy.state).options,model.swaps[i])
       compared++
     }
     assert.deepEqual(state,before)
     if(!turn)use(g,...model.formation?beats(state.activity)[0]:[state.activity.active,'light'])
   }
 }
 assert.ok(compared>=36)
})

test('V093 换舵预报逐根比对真实出手，含失心、捞珠与下一浪',()=>{
 const model=present(album)
 let casts=0,hurt=0,pearls=0
 for(let i=0;i<11;i++)for(const helm of [1,2,3]){
   const run={aid:0,log:'',edition:33,helm}
   let b=board(i,run)
   for(const f of helm===3?[0,1]:[0]){
     run.log+=''+f+surge(b)+'0'
     b=board(i,run)
     if(!b||b.end)break
     const u={model:{...model,homeward:{ports:{[i]:{run}}}},tab:f*10,focus:String(i)}
     const before=structuredClone(b)
     for(const a of wheelOptions(u,b,run)){
       const after=fire(b,a.f,a.j,a.tool)
       assert.equal(b.hearts+a.hit.hearts,after.hearts)
       assert.equal(Number(a.hit.pearl),after.pearls-b.pearls)
       assert.deepEqual(b.left.map((n,k)=>n-a.hit.damage[k]),b.wave===after.wave?after.left:[0,0,0])
       casts++;hurt+=Number(a.hit.hearts<0);pearls+=Number(a.hit.pearl)
     }
     assert.deepEqual(b,before)
   }
 }
 assert.ok(casts>30&&hurt&&pearls)
})
