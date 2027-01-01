import test from 'node:test'
import assert from 'node:assert/strict'
import {normal,beats,use,readArg,clearObject,nodes} from './v076-fixtures.mjs'
import {play} from './seas-fixtures.mjs'
import {album} from './v025-fixtures.mjs'
import {valid,apply} from '../src/domain/game.ts'
import {command} from '../src/domain/model.ts'
import {watch,matches} from '../src/domain/pennants.ts'
import {needsChase,tell} from '../src/domain/duel.ts'
import {watchReward} from '../src/domain/mentoring.ts'
import {present} from '../src/ui/model.ts'
import {forecast} from '../src/ui/portGuide.ts'
import {archive,inspectArchive} from '../src/platform/archive.ts'
import {previewRun,emptyRoute,codeOf,board,surge,changeWatch,pilotAllowed,gearFor,fire,pearlAt,havens,stars} from '../src/domain/homeward.ts'
import {wing} from '../src/domain/starBow.ts'

const fresh=node=>normal(node,undefined,'coast992')
const field=a=>a.reef??a.sea

test('阵形与接应位按已出手的前缀计算，固定两手和第三人不能包办全部普通关',()=>{
 const wins=new Map(),flexible=new Map()
 let scenes=0
 for(const n of nodes){
  const g=fresh(n),a=g.state.activity,f=watch(a)
  if(!f){assert.equal(field(a).rival?.tactics,undefined);continue}
  assert.equal(field(a).rival.tactics,true)
  const ids=[...a.party].sort()
  for(const one of ids)for(const two of ids)for(const x of ['light','guard'])for(const y of ['light','guard','burst']){
    const steps=[{active:one,skill:x},{active:two,skill:y}]
    if(steps.some(s=>matches(f,s)))assert.equal(needsChase(a,f.back,steps),false)
    const start=[ids.indexOf(one),x,ids.indexOf(two),y].join('-')
    flexible.set(start,(flexible.get(start)??0)+Number(ids.some(id=>!needsChase(a,id,steps))))
    if(y==='burst')continue
    for(const last of ids){
      const key=[ids.indexOf(one),x,ids.indexOf(two),y,ids.indexOf(last)].join('-')
      wins.set(key,(wins.get(key)??0)+Number(!needsChase(a,last,steps)))
    }
  }
  for(const beat of beats(a))use(g,...beat)
  for(const id of ids)assert.equal(needsChase(g.state.activity,id),false)
  g.act('switch',{family:f.back})
  const b=g.state.activity
  g.act('attack',readArg(b));clearObject(g)
  assert.ok(g.state.activity.volley.held,n)
  assert.equal(g.state.activity.roundsDone,3)
  g.reload()
  scenes++
 }
 assert.equal(scenes,17)
 assert.equal(flexible.size,54)
 assert.ok(Math.max(...flexible.values())<scenes)
 assert.equal(wins.size,108)
 assert.ok(Math.max(...wins.values())<scenes)
})

test('换头像不改阵位，慢收没有虚假带练或双箭，第四手不多做题',()=>{
 let slow=0,fast=0
 for(const n of nodes){
  const g=fresh(n),a=g.state.activity
  if(!watch(a))continue
  const [A,B,C]=[a.active,...a.party.filter(x=>x!==a.active)]
  use(g,A,'light');use(g,B,'guard')
  const original=g.state,m=present(original)
  if(m.chasing.includes(B))assert.equal(m.watchReward,undefined)
  assert.ok(!m.finishers.some(f=>m.chasing.includes(f)))
  g.act('switch',{family:C});g.act('switch',{family:A});g.act('switch',{family:C})
  assert.deepEqual(present(g.state).chasing,m.chasing)
  const c=command(g.state,'attack',readArg(g.state.activity))
  g.act('attack',c.args);clearObject(g)
  assert.ok(!apply(g.state,c).ok)
  assert.equal(!!g.state.activity.volley.held,!m.chasing.includes(C))
  if(m.chasing.includes(C)){
    assert.equal(watchReward(g.state),undefined)
    g.reload()
    g.act('attack',readArg(g.state.activity,'light'));clearObject(g)
    slow++
  }else fast++
  assert.equal(g.state.study.history.length,original.study.history.length)
  assert.ok(g.state.activity.volley.held)
  g.reload()
 }
 assert.deepEqual([fast,slow],[2,15])
})

test('新旧战斗各自回读，不能单独删除或伪造开战标记，带练不随射手转移',()=>{
 const old=normal('3-3',undefined,'coast991'),g=fresh('3-3')
 for(const b of beats(g.state.activity)){use(g,...b);use(old,...b)}
 const restored=inspectArchive(archive(old.state).replace('"version":"0.99.4"','"version":"0.99.1"'),old.state.mode)
 assert.ok(valid(restored))
 assert.equal(field(restored.activity).rival.tactics,undefined)
 for(const game of [old,g]){
   const bad=structuredClone(game.state)
   const memory=field(bad.activity).rival
   if(memory.tactics)delete memory.tactics
   else memory.tactics=true
   assert.equal(valid(bad),false)
 }
 const plan=watchReward(g.state,true)
 assert.ok(plan)
 const other=play(g.state)
 other.act('switch',{family:watch(g.state.activity).back})
 other.act('attack',readArg(other.state.activity));clearObject(other)
 assert.equal(watchReward(other.state),undefined)
 other.no('shoot',{key:'star',action:3,family:other.state.activity.active,option:'watch80',point:plan.target})
 g.act('attack',readArg(g.state.activity));clearObject(g)
 assert.deepEqual(watchReward(g.state),plan)
 const shot={family:plan.mentor,key:'star',action:3,option:'watch80',point:plan.target}
 g.act('shoot',shot);g.no('shoot',shot);g.reload()
})

test('十一港十种首发，随意换手与看落点同可通关，保心、盾和珠兑现到下一手',()=>{
 const home=album.voyage.homeward??emptyRoute(),team=Object.keys(album.growth.families).map(codeOf)
 const totals=[]
 let shields=0,pearls=0,risks=0
 for(const careful of [false,true]){
   let starsWon=0,full=0
   for(const starter of team)for(let i=0;i<havens.length;i++){
    const run={...previewRun(home,i,team,false,wing(album)),helm:3,log:''}
    assert.equal(run.precision,true)
    let f=starter,b=board(i,run),loss=0
    while(!b.end){
      if(changeWatch(b,run)||b.step===2)f=team.find(k=>k!==b.previous&&pilotAllowed(b,run,k))
      const j=surge(b)
      if(b.step>=3&&f===b.previous&&forecast(b,f,j,0).hurt){
        const options=team.filter(k=>k!==f&&pilotAllowed(b,run,k))
        if(careful)options.sort((x,y)=>{
          const a=forecast(b,x,j,0),c=forecast(b,y,j,0)
          return Number(a.hurt)-Number(c.hurt)||c.total-a.total
        })
        f=options[0]??f
      }
      const hit=forecast(b,f,j,0),after=fire(b,f,j,0)
      assert.equal(b.hearts+hit.hearts,after.hearts)
      assert.equal(Number(b.ward)+hit.shields,Number(after.ward))
      if(hit.spill&&hit.hurt){
        risks++
        loss++
        assert.equal(b.hearts,3)
        assert.ok(hit.damage[j]<b.left[j])
        assert.equal(forecast({...b,ward:true},f,j,0).hurt,false)
        assert.equal(forecast(b,f,j,gearFor(i)[0]).hurt,false)
      }
      if(hit.brace){
        shields++
        assert.ok(hit.match&&f!==b.previous&&after.ward&&!hit.hurt)
        const k=pearlAt(after)
        if(k>=0&&k!==surge(after)&&!after.end){
          const side=fire(after,f,k,0)
          assert.equal(side.pearls,after.pearls+1)
          assert.equal(side.hearts,3)
          pearls++
        }
      }
      run.log+=''+f+j+'0'
      b=board(i,run)
      assert.deepEqual(b,after)
    }
    assert.ok(b.won&&loss<=1)
    assert.equal(b.pearls,0)
    starsWon+=stars(b)
    full+=Number(b.hearts===3)
   }
   totals.push({starsWon,full})
 }
 assert.ok(shields&&pearls&&risks)
 assert.equal(totals[1].full,110)
 assert.ok(totals[1].starsWon>totals[0].starsWon)
})

test('三舵回浪的开局、旧记录、少人、试航和重复提交分开',()=>{
 const g=play(album),team=Object.keys(album.growth.families).map(codeOf),v=album.voyage.homeward??emptyRoute()
 assert.equal(previewRun(v,0,team.slice(0,2)).precision,undefined)
 assert.equal(previewRun(v,0,team,true).precision,undefined)
 const shot={area:0,action:0,key:'portCast',family:'F02',option:'00'}
 g.act('expedition',shot);g.no('expedition',shot)
 const run=g.state.voyage.homeward.ports[0].run
 assert.equal(run.precision,true)
 assert.ok(board(0,run))
 for(const invalid of [{swell:undefined},{precision:1},{helm:2},{edition:24}]){
   assert.equal(board(0,{...run,...invalid}),undefined)
 }
 for(const old of [{precision:undefined},{precision:undefined,swell:undefined}]){
   const row={...run,...old}
   assert.equal(board(0,row).precision,undefined)
   assert.deepEqual(previewRun({ports:{0:{run:row}}},0,team),row)
 }
 g.reload()
})

test('首次一幕交代回家、熄灯、救蟹与修桥，回看可以找回整段来龙去脉',async()=>{
 const {departure,sequenceFor}=await import('../src/ui/plot.ts')
 const {marks}=await import('./v025-fixtures.mjs')
 const m=present(marks.get('story-1-1')),live=departure(m),retell=sequenceFor(m,'retell')
 assert.equal(live.length,1)
 assert.equal(live[0][0],'signal')
 assert.match(live[0].join(''),/小蟹.*暴风吹灭四座灯塔.*妈妈.*回家.*答对出两招.*小蟹.*修桥/)
 assert.match(retell.flat().join(''),/红旗客船.*妈妈.*桥绳.*巨蟹.*雾怪.*小蟹/)
 assert.equal(retell.length,6)
 assert.equal(retell[3][0],'lamps')
 assert.match(retell[3].join(''),/客船.*走一程/)
})