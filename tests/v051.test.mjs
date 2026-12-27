import {judge} from '../server/adventure-proof.mjs'
import {shoreProof} from '../src/domain/achievements.ts'
import test from 'node:test'
import assert from 'node:assert/strict'
import {marks,album,champ} from './v025-fixtures.mjs'
import {orderFor} from '../src/domain/seas.ts'
import {play} from './seas-fixtures.mjs'
import {fight} from './v039-crew.mjs'
import {valid} from '../src/domain/game.ts'
import {lamp} from '../src/domain/reef.ts'
import {crossing} from '../src/domain/crossing.ts'
import {present} from '../src/ui/model.ts'
import {advance,mistLeft,strokesToWave} from '../src/ui/mist.ts'
import {games} from '../src/ui/arcade.ts'
import {stampCount,nextPrint} from '../src/ui/field.ts'
import {cargoCount,landed} from '../src/ui/harborLife.ts'
import {sighting,printRoute} from '../src/domain/footprints.ts'
import {board,fire,drop,stars,sealProgress,source,lee,surge,tow} from '../src/domain/homeward.ts'
import {lesson,tryHit} from '../src/ui/sealLesson.ts'

const m=g=>present(g.state)
function strike(g,skill){
  if(!lamp(g.state.activity)){
    g.no('attack',{skill})
    g.act('charge');g.pick()
  }
  const view=m(g),delta=advance(view,skill)
  g.act('attack',{skill})
  assert.equal(mistLeft(m(g)),mistLeft(view)-delta)
}
function missed(old=false){
  const seed=structuredClone(marks.get('story-1-6'))
  if(old)seed.activity.id=seed.activity.id.replace('/winch51','')
  assert.ok(valid(seed))
  const g=play(seed)
  g.act('land')
  for(let n=0;n<3;n++)strike(g,'light')
  assert.ok(crossing(g.state.activity).drift)
  assert.equal(mistLeft(m(g)),9)
  g.reload()
  return g
}

test('V0.51 漏挡后留力，拉回即见大浪，举盾保住两格，不能跳过扣锚或抹去偏航',()=>{
  const g=missed(),before=g.state.activity.health
  g.no('secure',{key:'anchor'})
  strike(g,'light')
  g.reload()
  const v=m(g)
  assert.equal(v.reef.current.bolts,2)
  assert.equal(v.reef.current.drift,false)
  assert.equal(v.reef.hint,'guard')
  assert.equal(strokesToWave(v),0)
  assert.equal(v.reef.hit,9)
  assert.equal(v.energy,2)
  g.act('charge');g.pick()
  assert.deepEqual(m(g).options.map(o=>o.skill).sort(),['burst','guard'])
  strike(g,'guard')
  assert.equal(m(g).reef.ready,'anchor')
  assert.equal(m(g).hp,before)
  assert.equal(m(g).energy,2)
  assert.equal(g.state.activity.roundsDone,5)
  g.no('attack',{skill:'burst'})
  g.fight();g.reload()
  assert.ok(crossing(g.state.activity).missed)
})
test('V0.51 双火抢救省一招，扣锚仍需操作，记录重放拒绝假稳桩或假火花',()=>{
  const g=missed()
  assert.equal(advance(m(g),'burst'),1)
  strike(g,'burst')
  assert.equal(m(g).energy,0)
  assert.equal(g.state.activity.roundsDone,4)
  assert.equal(m(g).reef.ready,'anchor')
  g.reload()
  for(const change of [a=>a.turns.at(-1).rescue.missed=false,a=>a.energy=2,a=>a.id=a.id.replace('/winch51','')]){
    const s=structuredClone(g.state)
    change(s.activity);assert.ok(!valid(s))
  }
  g.act('secure',{key:'anchor'})
  g.no('secure',{key:'anchor'})
  g.fight();g.reload()
  assert.ok(crossing(g.state.activity).missed)
})
test('V0.51 实际战报必须能复算，不接受伪造机会、混用夜航或无关航次',()=>{
  for(const skill of ['light','burst']){
    const g=missed()
    strike(g,skill)
    g.fight()
    const record=JSON.parse(JSON.stringify(shoreProof(g.state)))
    assert.ok(judge(record,false,{}))
    for(const change of [p=>p[4]=p[4].replace('/winch51',''),p=>p[4]+='/winch51',p=>p[6].night=1,p=>p[11][3][2]=9,p=>p[1]=4]){
      const bad=structuredClone(record);change(bad)
      assert.equal(judge(bad,false,{}),false)
    }
  }
})
test('V0.51 旧档偏航保留原浪序，推荐合法大招而不要求空等',()=>{
  const g=missed(true)
  strike(g,'light');g.reload()
  assert.equal(strokesToWave(m(g)),2)
  assert.equal(m(g).reef.hint,'burst')
  strike(g,'burst')
  assert.equal(m(g).reef.ready,'anchor')
  g.fight();g.reload()
})
test('V0.51 两名首领三星无合击、先合击、精准合击和低心胜的判定各自独立',()=>{
  for(const i of [4,10]){
    const g=play(champ),run=g.state.voyage.homeward.ports[i].run
    const original=board(i,run)
    assert.equal(stars(original),3);assert.equal(drop(original),undefined)
    assert.deepEqual(sealProgress(original,'rush'),{linked:false,effect:true,earned:false})
    const first=fight(g,i,'rush')
    assert.equal(drop(first),'rush')
    assert.equal(drop({...first,hearts:2}),undefined)
    assert.equal(drop({...first,won:false}),undefined)
    const second=fight(g,i,'rescue')
    assert.equal(drop({...second,hearts:1}),'rescue')
    assert.equal(drop({...second,link:{...second.link,precise:false}}),undefined)
    assert.equal(drop({...second,won:false}),undefined)
    g.reload()
  }
})
test('V0.51 本局试招重用真实落点，错过后用隔离练习，不改战报和奖品',()=>{
  const g=play(champ)
  for(const i of [4,10]){
    const run=g.state.voyage.homeward.ports[i].run
    for(const key of ['rush','rescue']){
      const saved=structuredClone(g.state)
      const a=lesson(m(g),i,key,run)
      assert.ok(a.historic)
      const b=a.start
      assert.notEqual(b.previous,a.f)
      assert.equal(b.wave,Number(key==='rescue'))
      assert.equal(tryHit(a,4),undefined)
      const lane=key==='rush'?surge(b):i===4?tow(b):lee(b,a.tool)
      const hit=tryHit(a,lane)
      assert.deepEqual(hit.next,fire(b,a.f,lane,a.tool))
      assert.ok(hit.effect)
      if(key==='rescue'){
        const miss=b.left.findIndex((n,j)=>n&&j!==lane)
        assert.equal(tryHit(a,miss).effect,false)
      }
      assert.equal(lesson({...m(g),roster:m(g).roster.slice(0,1)},i,key,run),undefined)
      assert.deepEqual(g.state,saved)
    }
    fight(g,i,'rush')
    const alt=lesson(m(g),i,'rescue',g.state.voyage.homeward.ports[i].run)
    assert.equal(alt.historic,false)
    assert.equal(alt.start.wave,1)
    assert.equal(alt.start.link,undefined)
    g.reload()
  }
  assert.equal(lesson(m(g),0,'rush'),undefined)
  assert.equal(drop(source(0,0,33)),undefined)
})
test('V0.51 满伙伴零星印、十次碰爪、重复领、重进和卡片数量',()=>{
  const g=play(album)
  g.act('crew')
  const count=n=>{
    const v=m(g)
    assert.equal(v.roster.length,10)
    assert.equal(stampCount(v),n+'/10')
    assert.equal(games({model:v},1).find(a=>a.id==='findMoreCrew').note,'星印 '+n+'/10')
  }
  count(0)
  for(let n=1;n<=10;n++){
    const {id:family,route,found}=nextPrint(m(g))
    assert.equal(found,'')
    for(const [action,key] of [...route+'*'].entries()){
      g.act('followPrint',{family,action,key});g.no('followPrint',{family,action,key})
      if(action<2)count(n-1)
    }
    g.reload();count(n)
  }
})
test('V0.51 远岛旧足迹可恢复，新档不提前追踪、不跳错关，无印不准碰爪',()=>{
  const g=play(marks.get('map-1-1'))
  g.act('crew')
  const family='F10',path=printRoute(family)
  g.no('followPrint',{family,action:0,key:path[0]})
  const s=structuredClone(g.state)
  s.voyage.fieldbook={paths:{},tracks:{F10:path}}
  assert.ok(valid(s))
  const old=play(s);old.reload()
  assert.equal(sighting(old.state,family).found,path)
  assert.equal(sighting(old.state,family).next,undefined)
  for(const node of ['1-1','4-1'])old.no('sail',{family,node})
  old.no('followPrint',{family,action:2,key:'*'})
  assert.equal(nextPrint(present(marks.get('map-1-2'))).id,'F04')
})
test('V0.51 同一岛前五件和六站双船独立，单船不冒充双船',()=>{
  const g=play(marks.get('story-3-6'))
  g.act('land')
  const hit=skill=>{g.act('attack',{skill});if(g.state.activity.issued)g.pick()}
  hit('light');hit('light');hit('burst')
  for(const key of orderFor(g.state.activity))g.act('knot',{key})
  for(let j=0;j<8&&m(g).phase!=='won';j++)hit('light')
  g.act('claim');g.reload()
  const one=m(g)
  const paired=play(album)
  paired.act('travel',{area:2})
  const both=m(paired)
  assert.equal(one.fleet['3-6'],1)
  assert.equal(cargoCount(one),5);assert.equal(cargoCount(both),5)
  assert.ok(landed(one)<6)
  assert.equal(landed(both),6)
  assert.equal(landed(one),one.island.filter(d=>one.fleet[d.node]===2).length)
})
