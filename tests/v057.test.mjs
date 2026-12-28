import test from 'node:test'
import assert from 'node:assert/strict'
import {album,champ,marks} from './v025-fixtures.mjs'
import {play} from './seas-fixtures.mjs'
import {apply,valid} from '../src/domain/game.ts'
import {command} from '../src/domain/model.ts'
import {convoyGoal,expedition,current,emptyRun,board,fire,surge,pearlAt,source,familyId,score,stars,qualifies,relayHits} from '../src/domain/homeward.ts'
import {archive,inspectArchive} from '../src/platform/archive.ts'
import {sailingChoices,forecast} from '../src/ui/portGuide.ts'
import {markOf} from '../src/domain/sigils.ts'
import {scaleBook} from '../src/domain/scales.ts'
import {judge} from '../server/adventure-proof.mjs'
import {marks as milestones} from '../src/domain/achievements.ts'
const all=Array.from({length:10},(_,k)=>k)
const known=Object.fromEntries([...all.map(i=>'P'+i),...Array.from({length:35},(_,i)=>'R'+i)].map(k=>[k,1]))
const opts=(i,b,f,j,t)=>({area:i,key:'cast',action:b.step,family:familyId(f),option:String(j)+(t?markOf(t):0)})
function restart(g,i){
  const r=g.state.voyage.homeward?.ports[i]?.run
  if(r)g.act('expedition',{area:i,key:'retry',action:r.log.length/3})
}
function route(g,i,side,pilot,lead=1){
  restart(g,i)
  const view=()=>g.state.voyage.homeward??{nets:['',''],ports:{}}
  let b=board(i,emptyRun(view())),f=lead,paths=[]
  while(!b.end){
    const pick=side>=0&&sailingChoices(b,f,all,view(),pilot)[side%2]
    const other=pearlAt(b)>=0?pearlAt(b):b.left.findIndex((n,k)=>n&&k!==surge(b))
    const [j,t]=pick?[pick.j,pick.tool]:[side===2&&b.riposte&&other>=0?other:surge(b),0]
    if(pick){f=pick.f;paths.push(pick.name)}
    const h=forecast(b,f,j,t)
    const after=fire(b,f,j,t)
    assert.equal(b.hearts+h.hearts,after.hearts)
    assert.equal(Number(b.ward)+h.shields,+after.ward)
    const a=opts(i,b,f,j,t)
    g.act('expedition',a)
    const run=view().ports[i].run
    assert.deepEqual(board(i,run),after)
    if(t){
      g.no('expedition',a)
      assert.ok(!qualifies('bare',run,after)&&!qualifies('solo',run,after))
    }
    b=after
  }
  assert.ok(b.won)
  const run=view().ports[i].run
  const proof=['port',i,run,0]
  assert.deepEqual(judge(proof,false,known),{...milestones(proof),['T'+i]:stars(b)})
  return {log:run.log,paths,hearts:b.hearts,stars:stars(b),steps:b.step,pearls:b.pearls}
}
test('V0.57 榕桥与碎冰雨首击后三路，地形改变实际落点。十只在十一港跟浪仍有出口',()=>{
  const delta=[]
  for(const i of [0,7]){
    let b=source(i,0,33)
    b=fire(b,1,surge(b),0)
    const [guard,dive]=sailingChoices(b,1,all,{})
    const states=[fire(b,1,surge(b),0),fire(b,guard.f,guard.j,24),fire(b,dive.f,dive.j,25)]
    assert.equal(new Set(states.map(a=>a.left.join())).size,3)
    assert.ok(states[1].ward&&states[2].pearls&&!states[0].ward)
    delta.push([i,states.map(x=>[x.left.join(),x.hearts,x.ward,x.pearls])])
  }
  console.log('PILOTS',JSON.stringify(delta))
  for(const i of all.concat(10))for(const f of all){
    let b=source(i,0,33)
    while(!b.end){
      assert.deepEqual(sailingChoices(b,f,[f],{}),[])
      b=fire(b,f,surge(b),0)
    }
    assert.ok(b.won&&b.hearts===3)
  }
})
test('V0.57 同档固定、护帆、侧路各十一港。收齐十只后立功，保留双路最好战报和旧王冠',()=>{
  const totals=[]
  for(const side of [-1,0,1,2]){
    const g=play(album),rows=[]
    for(let i=0;i<11;i++)rows.push(route(g,i,side))
    const book=g.state.voyage.homeward.banners
    if(side<0)assert.equal(book,undefined)
    else assert.equal(Object.keys(book.ports).length,11)
    assert.deepEqual(g.state.study,album.study)
    assert.deepEqual(g.state.growth,album.growth)
    totals.push([side,rows.reduce((s,r)=>s+r.steps,0),rows.reduce((s,r)=>s+r.stars,0),rows.reduce((s,r)=>s+r.pearls,0),rows.reduce((s,r)=>s+r.hearts,0)])
    g.reload()
  }
  console.log('PER ROUTE side steps stars pearls hp',totals)
  const g=play(champ)
  for(const side of [0,1])for(let i=0;i<11;i++)route(g,i,side,i%10,(i+1)%10)
  const book=g.state.voyage.homeward.banners
  assert.equal(Object.keys(book.ports).length,22)
  assert.equal(Object.keys(book.crew).length,20)
  const first=structuredClone(book.crew)
  for(const side of [0,1])for(const i of [3,4,10]){
    route(g,i,side)
    const k=i*2+side
    assert.ok(score(board(i,g.state.voyage.homeward.banners.ports[k]))>=score(board(i,book.ports[k])))
  }
  g.reload()
  assert.deepEqual(g.state.voyage.homeward.banners.crew,first)
  assert.deepEqual(g.state.study,champ.study)
  assert.deepEqual(g.state.growth,champ.growth)
  assert.ok(inspectArchive(archive(g.state),g.state.mode))
  for(const corrupt of [v=>delete v.banners,v=>delete v.banners.crew[1],v=>v.banners.ports[22]=v.banners.ports[0],
    v=>v.banners.ports[1]=v.banners.ports[0],v=>v.banners.crew[2].i=10,v=>v.banners.crew[2]=v.banners.crew[3]]){
    const bad=structuredClone(g.state);corrupt(bad.voyage.homeward)
    assert.equal(valid(bad),false)
  }
})
test('V0.57 未赢不挂帆，旧回调、伪换手、假目标、二次接力均拒绝。重开、重载与首领换波',()=>{
  const g=play(champ),i=10
  restart(g,i)
  let b=source(i,3,33)
  const run=()=>g.state.voyage.homeward.ports[i]?.run
  g.no('expedition',opts(i,b,2,0,24))
  g.act('expedition',opts(i,b,1,surge(b),0))
  b=board(i,run())
  const {hot,side}=current(b)
  for(const a of [opts(i,b,1,side,25),opts(i,b,1,hot,24),opts(i,b,2,side,24),opts(i,b,2,hot,25)])g.no('expedition',a)
  const a=opts(i,b,2,hot,24),old=command(g.state,'expedition',a)
  g.act('expedition',a);g.reload()
  b=board(i,run())
  assert.equal(current(b),undefined)
  g.no('expedition',opts(i,b,1,surge(b),24))
  assert.equal(g.state.voyage.homeward.banners,undefined)
  restart(g,i)
  assert.ok(!apply(g.state,old).ok)
  assert.ok(!g.state.voyage.homeward.banners)
  const row=route(g,i,1)
  assert.equal(relayHits(row.log).length,2)
  assert.ok(row.paths.includes('避风'))
})
test('V0.57 同档 2-1 先拿满普通奖励，再补真接力。只选射手不加贝，重打和篡改无效',()=>{
  const g=play(marks.get('story-2-1'))
  const coast=relay=>{
    g.act('land',{option:'bow'});g.act('attack',{skill:'light'});g.pick()
    const actor=g.state.activity.party[1]
    if(relay)g.act('switch',{family:actor})
    g.act('attack',{skill:'guard'})
    const a=g.state.activity
    g.act('shoot',{key:'star',action:2,family:relay?a.party[0]:actor})
    g.reload()
  }
  coast(false)
  assert.equal(scaleBook(g.state).rainbow.length,0)
  const {shells}=g.state.growth
  for(let n=0;n<2;n++){
    g.act('claim');g.act('sail',{node:'2-1'});coast(true)
    assert.equal(scaleBook(g.state).gain,0)
    assert.equal(scaleBook(g.state).painted,!n)
    assert.equal(g.state.growth.shells,shells+2)
    assert.deepEqual(scaleBook(g.state).rainbow,['2-1'])
  }
  for(const edit of [s=>delete s.voyage.scales['2-1*'],s=>s.voyage.scales['2-1*']=s.voyage.scales['2-1'],s=>s.growth.shells+=2]){
    const bad=structuredClone(g.state);edit(bad);assert.equal(valid(bad),false)
  }
})

test('V0.57 蓝帆盾反完全按预演扣除。旧盾、工具、重复点按不送第二次反击',()=>{
  let checks=0
  for(const i of all.concat(10))for(const f of all){
    const s=source(i,0,33),a=fire(s,1,surge(s),0)
    const b=fire(a,f===1?2:f,surge(a),24)
    const hot=surge(b),j=b.left.findIndex((n,k)=>n>0&&k!==hot)
    if(j<0)continue
    const h=forecast(b,f,j,0),next=fire(b,f,j,0)
    assert.ok(h.damage[hot]>0&&h.damage[j]>0&&h.ward&&h.hearts===0)
    assert.ok(!next.riposte&&!next.ward)
    assert.equal(h.trick,'反击')
    assert.notEqual(forecast(b,f,j,1).trick,'反击')
    const free={...b};delete free.riposte
    assert.notEqual(forecast(free,f,j,0).trick,'反击')
    checks++
  }
  assert.ok(checks>90)
})
test('V0.57 十人收集后，十一港循环换手，全 110 组可完成，三船滚动，跨港交换见证拒绝',()=>{
  const s=structuredClone(champ),v=s.voyage.homeward,targets=new Set()
  assert.equal(convoyGoal(v,9),undefined)
  assert.equal(convoyGoal(album.voyage.homeward??{ports:{}},10),undefined)
  let previous
  for(let n=0;n<110;n++){
    const t=convoyGoal(v,10),{i,f,side}=t
    assert.ok(f!==previous?.f&&i!==previous?.i)
    targets.add(i+'-'+f)
    const r=v.ports[i]?.run
    if(r)assert.ok(expedition(s,{area:i,key:'retry',action:r.log.length/3}))
    let b=board(i,emptyRun(v)),actor=(f+1)%10
    while(!b.end){
      const decision=b.step===1
      if(decision)actor=f
      const j=decision&&side?current(b).side:surge(b)
      assert.ok(j>=0)
      assert.ok(expedition(s,opts(i,b,actor,j,decision?24+side:0)))
      b=board(i,v.ports[i].run)
    }
    assert.ok(b.won)
    assert.equal(v.banners.convoy.length,Math.min(n+1,3))
    assert.equal(v.banners.convoy.at(-1).f,f)
    if(n<4||n%11===10)assert.ok(valid(s))
    previous=t
  }
  assert.equal(targets.size,110)
  assert.deepEqual(convoyGoal(v,10),{i:0,f:0,side:0})
  assert.deepEqual(s.study,champ.study)
  assert.deepEqual(s.growth,champ.growth)
  for(const forge of [a=>a.reverse(),a=>a.push(a[0]),a=>a[2].f=11,a=>a[1].run.log='']){
    const bad=structuredClone(s);forge(bad.voyage.homeward.banners.convoy)
    assert.ok(!valid(bad))
  }
})
