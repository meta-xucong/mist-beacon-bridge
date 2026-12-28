import {test} from 'node:test'
import assert from 'node:assert/strict'
import {existsSync} from 'node:fs'
import {greet} from './hello.ts'
import {archive,inspectArchive} from '../src/platform/archive.ts'
import {play,voyage14} from './seas-fixtures.mjs'
import {valid,apply} from '../src/domain/game.ts'
import {initial,command} from '../src/domain/model.ts'
import {campaign,question} from '../src/domain/content.ts'
import {duet,syncOn} from '../src/domain/encounter.ts'
import {passage} from '../src/domain/seas.ts'
import {priceOf} from '../src/domain/outfits.ts'
import {scaleBook} from '../src/domain/scales.ts'
import {practiced} from '../src/domain/study.ts'
import {present} from '../src/ui/model.ts'
import {cargoCount} from '../src/ui/harborLife.ts'
import {losesFireBoat} from '../src/ui/actionGuide.ts'
import {pilot} from '../src/domain/pilot.ts'
import {shoreProof} from '../src/domain/achievements.ts'
import {judge} from '../server/adventure-proof.mjs'

const known=Object.fromEntries([...Array.from({length:10},(_,i)=>['P'+i,1]),...campaign.map((d,i)=>['R'+i,1])])
const starts=new Map()
function board(node='2-1'){
  if(!starts.size)voyage14('F02',false,(key,s)=>starts.set(key,s),false)
  const g=play(structuredClone(starts.get('story-'+node)))
  g.act('land')
  return g
}
function cast(g,skill){
  const a=g.state.activity,m=present(g.state),o=m.options.find(x=>x.skill===skill)
  assert(o)
  const before=scaleBook(g.state).count
  g.act('attack',{skill})
  if(g.state.activity.issued){
    assert.equal(scaleBook(g.state).count,before)
    g.reload();g.pick()
  }
  const b=g.state.activity
  assert.deepEqual([b.health,b.fog,b.energy,duet(b)],[o.health,o.fog,o.energy,o.duet])
  assert.equal(b.turns.length,a.turns.length+1)
}
const skills={l:'light',g:'guard',b:'burst'}
function route(g,path){
  for(const id of path)cast(g,skills[id])
  assert.equal(g.state.activity.phase,'won')
  g.reload()
  return g
}
test('V0.55 同一出港点，错过反制仍可补船，合击省下第二题，预览与实际结果相同',()=>{
  for(const [path,boats,gain] of [['llb',1,0],['lll',2,1],['lg',2,2]]){
    const g=board(),old=g.state.study.history.length
    cast(g,'light')
    if(path.length===3)cast(g,'light')
    const m=present(g.state),o=m.options.find(z=>z.skill===skills[path.at(-1)])
    assert.equal(losesFireBoat(m,o),boats===1)
    route(g,path.at(-1))
    const a=g.state.activity
    assert.equal(passage(a).boats,boats)
    assert.equal(duet(a).combo,gain===2)
    assert.equal(g.state.study.history.length-old,gain===2?1:2)
    assert.equal(scaleBook(g.state).gain,gain)
    assert.ok(judge(JSON.parse(JSON.stringify(shoreProof(g.state))),false,known))
    g.act('claim');g.reload()
    assert.equal(cargoCount(present(g.state)),boats-1)
    assert.equal(g.state.growth.xp,80)
    assert.equal(g.state.growth.shells,51)
  }
})
test('V0.55 三只单宠不靠换人进化，四种怪均能反制。固定选招能走主线，拿不满鲸鳞',()=>{
  for(const starter of ['F01','F02','F03'])for(const rush of [false,true]){
    const g=play(initial('island')),{act}=g
    act('start');act('adopt',{family:starter})
    const kinds=new Set()
    let n=0,questions=0,hits=0
    for(const [i,d] of campaign.entries()){
      if(i&&i%6===0)act('travel',{area:i/6})
      act('sail',{node:d.node});act('land')
      const before=g.state.study.history.length
      if(!syncOn(g.state.activity)){assert(i<2||d.type==='守塔');g.fight()}
      else{
        for(let j=0;j<25&&g.state.activity.phase!=='won';j++){
          const a=g.state.activity,m=present(g.state)
          if(a.issued)g.pick()
          else if(m.reef?.ready)act('secure',{key:m.reef.ready})
          else if(m.reef&&!m.reef.left&&!m.reef.finisher)act('charge')
          else act('attack',{skill:rush?a.energy===2?'burst':'light':m.reef?m.reef.hint:pilot(a).skill})
        }
        const a=g.state.activity,t=duet(a)
        assert.equal(a.phase,'won')
        assert.equal(a.party.length,1)
        kinds.add(t.kind);n+=Number(t.combo)
        questions+=g.state.study.history.length-before;hits+=a.roundsDone
        assert.ok(judge(JSON.parse(JSON.stringify(shoreProof(g.state))),false,known),d.node)
      }
      act('claim');g.reload()
    }
    assert.equal(kinds.size,4)
    assert.deepEqual([n,priceOf(g.state,'whale'),scaleBook(g.state).count],rush?[6,55,10]:[18,9,33])
    if(!rush){assert.equal(questions,22);assert.equal(hits,40)}
    assert.deepEqual([g.state.growth.xp,g.state.growth.shells],[280,180])
  }
})
test('V0.55 先拿护航再补合击，只退新增差价。退货重购、旧命令和低成绩不能刷钱',()=>{
  const g=route(board(),'lll'),{act}=g
  act('claim')
  for(const [node,path] of [['2-2','gl'],['2-3','lg']]){
    act('sail',{node});act('land');route(g,path);act('claim')
  }
  act('shop')
  const before=g.state.growth.shells,price=priceOf(g.state,'whale')
  act('buy',{key:'whale'});act('harbor')
  for(const [path,gain] of [['lg',1],['lg',0],['llb',0]]){
    act('sail',{node:'2-1'});act('land')
    route(g,path)
    assert.equal(scaleBook(g.state).gain,gain)
    assert.equal(priceOf(g.state,'whale'),price-2)
    assert.equal(g.state.growth.shells,before-price+2)
    const stale=command(g.state,'claim')
    act('claim');g.reload()
    assert.equal(apply(g.state,stale).ok,false)
    assert.equal(cargoCount(present(g.state)),3)
  }
  act('shop')
  for(let i=0;i<2;i++){
    act('refund',{key:'whale'});g.reload()
    assert.equal(g.state.growth.shells,before)
    g.no('refund',{key:'whale'});act('buy',{key:'whale'})
    assert.equal(g.state.growth.shells,before-price+2)
  }
})
test('V0.55 伪造反制、跨站粘贴、冒领差价、改旧战、跳过答题均不进档',()=>{
  const g=route(board(),'lg')
  for(const alter of [
    (r,b)=>b.turns[1].skill='light',
    (r,b)=>b.sea.sync=56,
    (r,b)=>b.turns[0].issue++,
    (r,b)=>b.startFog=1,
    (r,b)=>b.phase='choose',
    (r,b)=>b.sea.power={F02:40},
    (r,b)=>r['2-1+']=b,
    (r,b)=>r['2-2']=b,
    (r,b)=>delete r['1-3'].reef.bulbs[0],
    r=>delete r['2-1']
  ]){
    const bad=structuredClone(g.state),r=bad.voyage.scales
    alter(r,r['2-1'])
    assert.equal(valid(bad),false,String(alter))
  }
  const bad=structuredClone(g.state);bad.growth.shells+=2
  assert.equal(valid(bad),false)
  const proof=JSON.parse(JSON.stringify(shoreProof(g.state)))
  proof[7].sync=77;assert.equal(judge(proof,false,known),false)
  delete proof[7].sync;assert.equal(judge(proof,false,known),false)
})
test('V0.55 无新版标记的在途战沿用旧雾量、题号及三招记录，新航程能补领',()=>{
  const g=board(),{act}=g
  delete g.state.activity.sea.sync
  act('attack',{skill:'light'})
  const q=g.state.activity.issued
  g.reload();assert.equal(g.state.activity.issued.item,q.item)
  g.pick();cast(g,'guard')
  assert(g.state.activity.fog>0)
  route(g,'l')
  assert.equal(scaleBook(g.state).gain,0)
  act('claim');act('sail',{node:'2-1'});act('land');route(g,'lg')
  assert.equal(scaleBook(g.state).gain,2)
})
test('V0.55 短航程只复习真正练过的主题，不给第二主题预记学习星',{skip:!existsSync('.local-bank/bank.json')},()=>{
  let seen=0
  voyage14('F02',true,()=>{},true,'physics_8b_rjb',s=>{
    const a=s.activity,i=a.issued
    if(i.item!=='H41_distance')return
    seen++
    assert.deepEqual([a.node,i.purpose,i.wasNew,a.review,practiced(s).length],['2-6','tower',false,false,1])
    assert.ok(s.study.history.some(h=>h.done&&question(h.id)?.evidenceId===i.evidenceId&&h.id!==i.item))
  })
  assert.equal(seen,1)
})

test('V0.55 岸上扶稳后抓宠，海上换人后直接抓宠，低雾招募不丢进度、不虚记接力',()=>{
  const saved={}
  voyage14('F02',false,(k,s)=>{if(k==='1-5-2'||k==='story-2-1')saved[k]=s},true)
  for(const [k,state] of Object.entries(saved)){
    const g=play(state),{act}=g,shore=k==='1-5-2'
    if(shore){
      cast(g,'burst')
      act('secure',{key:'bell',option:'steady'})
    }else{
      act('land')
      cast(g,'light');act('signal');cast(g,'light')
      act('switch',{family:g.state.activity.party[1]})
    }
    const a=g.state.activity,turns=structuredClone(a.turns)
    assert.equal(a.fog,shore?5:2)
    assert.ok(present(g.state).canInvite)
    greet(()=>g.state,act)
    if(g.state.activity.issued)g.pick()
    g.reload()
    const got=g.state.activity
    assert.equal(got.outcome,'invite')
    assert.equal(got.joined,true)
    assert.equal(got.active,a.active)
    assert.deepEqual(got.turns,turns)
    assert.equal(scaleBook(g.state).gain,1)
    const r=g.state.voyage.scales[got.node]
    assert.equal(r.active,turns.at(-1).active)
    if(!shore)assert.equal(passage(r).swaps,0)
    const fake=structuredClone(g.state)
    fake.voyage.scales[got.node].outcome='clear'
    assert.equal(valid(fake),false)
    act('claim');g.reload()
    const exported=inspectArchive(archive(g.state),g.state.mode)
    assert.deepEqual(exported.voyage.scales,g.state.voyage.scales)
  }
})
