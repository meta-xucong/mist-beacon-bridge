import test from 'node:test'
import assert from 'node:assert/strict'
import {play,voyage14} from './seas-fixtures.mjs'
import {aim,board,emptyRun,familyId,fire,gearFor,havens,lee,pearlAt,personalBest,source,stars,surge,tow} from '../src/domain/homeward.ts'
import {pilot} from '../src/domain/pilot.ts'
import {passage} from '../src/domain/seas.ts'
import {stage} from '../src/domain/content.ts'
import {tidePath} from '../src/domain/currents.ts'
import {present} from '../src/ui/model.ts'
import {valid} from '../src/domain/game.ts'
import {relayOptions,lastCast,forecast} from '../src/ui/portGuide.ts'
import {planStars} from './tide-strategy.mjs'

const marks=new Map()
const album=voyage14('F02',true,(k,s)=>{if(k.startsWith('story'))marks.set(k,s)})
function start(node){
  const g=play(marks.get('story-'+node))
  g.act('land')
  return g
}
function cast(g,skill){
  const m=present(g.state),pre=m[skill],a=g.state.activity
  g.act('attack',{skill})
  if(g.state.activity.issued)g.pick()
  const now=g.state.activity
  assert.equal(now.fog,Math.max(0,a.fog-pre.damage))
  assert.equal(now.health,Math.min(a.limit,a.health+pre.heal)-(now.fog?Math.max(0,stage(now.node).intent[a.roundsDone%3]-pre.shield):0))
  assert.equal(present(g.state).sea.boats===2,m.escorts[['light','guard','burst'].indexOf(skill)])
}
test('三岛十五场从同一存档比较固定打法和看航道，仍由真实答题供桨',()=>{
  const rows=[]
  for(let k=2;k<=4;k++)for(let n=1;n<=5;n++){
    const node=k+'-'+n
    const tryPath=fixed=>{
      const g=start(node)
      const before=g.state.study.history.length
      while(g.state.activity.fog){
        const a=g.state.activity,d=stage(node)
        const skill=fixed?d.intent[a.roundsDone%3]>=8&&a.fog>15?'guard':a.energy===2?'burst':'light':pilot(a).skill
        cast(g,skill)
        assert.ok(g.state.activity.health)
      }
      const a=g.state.activity
      assert.equal(g.state.study.history.length-before,Math.ceil(a.roundsDone/2))
      g.reload()
      return [a.turns.map(t=>t.skill[0]).join(''),passage(a).boats,a.health]
    }
    const fixed=tryPath(true),guide=tryPath(false)
    assert.equal(guide[1],2,node)
    rows.push([node,...fixed,...guide])
  }
  assert.ok(rows.filter(r=>r[2]===1).length>=3)
  assert.ok(rows.filter(r=>r[4]==='lglb').length<10)
  console.log('固定与航道',JSON.stringify(rows))
})
test('折射只从拨镜那手开始，炉火抢送与破甲有取舍，星帆接错仍可再接',()=>{
  const mirror=start('2-1')
  cast(mirror,'light')
  const first=mirror.state.activity.turns[0]
  mirror.act('signal')
  mirror.no('signal')
  assert.equal(tidePath(mirror.state.activity).lane,'light')
  cast(mirror,'light')
  mirror.reload()
  assert.deepEqual(mirror.state.activity.turns[0],first)
  assert.equal(passage(mirror.state.activity).boats,2)
  for(const n of [1,2,3,4,5]){
    const g=start('3-'+n)
    cast(g,'light')
    const fast=play(g.state)
    if(n%2===0){
      const late=play(g.state)
      cast(late,'guard')
      late.act('signal');late.no('signal');late.reload()
      assert.equal(passage(late.state.activity).boats,1)
      g.act('signal')
    }
    cast(g,'guard');cast(fast,'light')
    assert.equal(passage(g.state.activity).boats,2)
    assert.equal(passage(fast.state.activity).boats,1)
    assert.ok(g.state.activity.health>fast.state.activity.health)
    assert.ok(present(fast.state).burst.tech.includes('破甲'))
    cast(fast,'burst')
    assert.equal(passage(fast.state.activity).boats,n%2===0?2:1)
  }
  const wind=start('4-2')
  cast(wind,'guard');cast(wind,'light')
  assert.equal(passage(wind.state.activity).boats,1)
  cast(wind,'light')
  assert.equal(passage(wind.state.activity).boats,2)
})
function follow(i,f,edition=24,waveOnly=false){
  let b=source(i,0,edition)
  const run=edition===24?{aid:0,log:'',edition}:{aid:0,log:''}
  while(!b.end&&!(waveOnly&&b.wave)){
    const j=surge(b)
    run.log+=''+f+j+0
    b=fire(b,f,j,0)
    assert.deepEqual(board(i,run),b)
  }
  return {b,run}
}
test('十家族、不带道具都能跟浪，泡盔獭末战安全解最多 18 招，单宠仍可夺冠',()=>{
  for(let f=0;f<10;f++)for(const i of havens.keys()){
    const {b}=follow(i,f)
    assert.ok(b.won&&b.hearts===3&&!b.pearls)
    if(i>=5)assert.equal(stars(b),2)
  }
  assert.equal(follow(10,1,22).b.step,28)
  assert.ok(follow(10,1).b.step<=18)
  for(const i of havens.keys()){
    let b=source(i,3)
    for(const {j,f,relic} of planStars(i,3,['F01']))b=fire(b,f,j,relic)
    assert.equal(stars(b),3)
  }
})
test('断缆仅一次，灯线转向只随回合，满珠仍可避风，单晶不虚构珠',()=>{
  const {b,run}=follow(4,1,24,true)
  const j=tow(b)
  assert.ok(j>=0&&j!==surge(b))
  const cut=aim(b,1,j,0)
  assert.ok(cut.release&&!cut.hurt&&cut.damage[surge(b)]===2)
  const next=fire(b,1,j,0)
  assert.ok(next.freed&&tow(next)===-1)
  assert.deepEqual(board(4,{...run,log:run.log+'1'+j+'0'}),next)
  assert.equal(tow(follow(4,1,22,true).b),-1)
  const eye=follow(10,1,24,true).b,target=lee(eye,0)
  assert.equal(target,pearlAt(eye))
  assert.ok(target>=0&&aim(eye,1,target,0).sheltered&&!aim(eye,1,target,0).hurt)
  const b2=fire(eye,1,target,0)
  assert.equal(b2.pearls,1);assert.equal(lee(b2,0),-1)
  assert.equal(lee(b2,3),pearlAt(b2))
  const full={...eye,pearls:2}
  assert.equal(fire(full,1,lee(full,0),0).pearls,2)
  const solo={...full,left:[0,0,4]}
  assert.equal(lee(solo,0),-1);assert.equal(pearlAt(solo),-1)
  assert.ok(aim(solo,1,2,0).wind>0)
})

test('接力不推荐未获得伙伴，预览不写档，重排同伴仍保持相同快捷键',()=>{
  const crew=[0,1,2,3,4,7,8,9]
  for(const i of havens.keys()){
    const {b}=follow(i,1,24,true)
    const start=b.end?source(i,0):b,old=structuredClone(start)
    for(const tool of [0,...gearFor(i)]){
      const opts=relayOptions(start,1,tool,crew)
      assert.deepEqual(opts,relayOptions(start,1,tool,crew.toReversed()))
      assert.deepEqual(relayOptions(start,1,tool,[1]),[])
      for(const m of opts){
        assert.ok(crew.includes(m.f)&&m.f!==1)
        const next=fire(start,m.f,m.j,tool)
        assert.equal(next.hearts-start.hearts,m.hit.hearts)
        assert.equal(next.pearls-start.pearls,Number(m.hit.pearl))
        assert.deepEqual(m.hit,forecast(start,m.f,m.j,tool))
      }
      assert.deepEqual(start,old)
    }
  }
})
test('同一港保留两版最佳，旧局按旧规则续战，新局拒绝错版和重复结算',()=>{
  const base=structuredClone(album),v=base.voyage.homeward={nets:['',''],ports:{}}
  for(let i=0;i<=10;i++){
    const {run}=follow(i,1,22)
    v.ports[i]={run,best:structuredClone(run)}
  }
  const old=structuredClone(v.ports[10].best)
  v.ports[10].run.log=old.log.slice(0,-3)
  assert.ok(valid(base))
  const g=play(base)
  const act=(n,j)=>g.act('expedition',{area:10,key:'cast',action:n,family:'F02',option:j+'0'})
  act(27,old.log.at(-2));g.reload()
  const slot=()=>g.state.voyage.homeward.ports[10]
  assert.equal(lastCast(10,slot().run).before.edition,22)
  g.act('expedition',{area:10,action:28,key:'retry'})
  for(const s of [0,1]){
    let b=board(10,emptyRun(g.state.voyage.homeward))
    while(!b.end){act(b.step,surge(b));b=board(10,slot().run)}
    g.no('expedition',{area:10,key:'cast',action:b.step-1,family:'F02',option:'00'})
    assert.deepEqual(personalBest(slot(),22),old)
    assert.equal(personalBest(slot(),33).log.length,54)
    for(const alter of [x=>x.best.edition=25,x=>x.other.edition=33,x=>x.run.edition=0,x=>x.other.log='120']){
      const corrupt=structuredClone(g.state)
      alter(corrupt.voyage.homeward.ports[10])
      assert.equal(valid(corrupt),false)
    }
    if(!s)g.act('expedition',{area:10,key:'retry',action:b.step})
  }
  g.reload()
  assert.deepEqual(g.state.study,album.study)
})
