import test from 'node:test'
import assert from 'node:assert/strict'
import {play,voyage14,fullBoard} from './seas-fixtures.mjs'
import {train} from './hello.ts'
import {valid,apply} from '../src/domain/game.ts'
import {initial,command} from '../src/domain/model.ts'
import {rules,question} from '../src/domain/content.ts'
import {present} from '../src/ui/model.ts'
import {stray} from '../src/domain/crossing.ts'

const states=new Map()
voyage14('F02',true,(id,s)=>{if(!states.has(id))states.set(id,s)})
const from=id=>play(structuredClone(states.get(id)))
function corrupt(s,edit){
  const fake=structuredClone(s)
  edit(fake)
  assert.equal(valid(fake),false)
}
function sail(g,node){
  g.act('sail',{node})
  g.act('land')
}
function light(g){
  if(!present(g.state).reef.left){g.act('charge');g.pick()}
  g.act('attack',{skill:'light'})
}
function evolve(g){
  g.act('crew')
  train(g.state,(_,op,args)=>g.act(op,args),'F02')
  g.act('evolve',{family:'F02'});g.act('crew');g.act('harbor')
}
test('三只初宠第一次攒满：轻击收不了尾，大招胜利',()=>{
  for(const family of rules.starters){
    const g=play(initial('island'))
    g.act('start');g.act('adopt',{family})
    sail(g,'1-1');light(g);light(g)
    const m=present(g.state)
    assert.ok(m.fog>m.reef.moves.light.damage)
    assert.equal(m.energy,2)
    g.act('charge');g.pick();g.act('attack',{skill:'burst'})
    assert.equal(g.state.activity.phase,'won')
  }
})
test('零雾先救援再结算，退回旧场剩一时保留原有回放和学习记录',()=>{
  for(const node of ['1-2','1-4','1-5']){
    for(const old of [false,true]){
      const g=from('map-'+node)
      sail(g,node)
      if(old)g.state.activity.id=g.state.activity.id.replace('/buoy15/','/')
      g.reload()
      for(let j=0;j<10&&!present(g.state).reef.ready;j++)light(g)
      const a=g.state.activity,r=present(g.state).reef
      assert.ok(r.finish,node)
      assert.equal(a.fog,Number(old))
      const b=structuredClone(g.state.growth)
      g.no('charge');g.no('attack',{skill:'light'});g.no('secure',{key:'bridge'});g.no('claim')
      if(!old){
        g.no('secure',{key:r.ready,option:'steady'})
        corrupt(g.state,s=>delete s.activity.turns.at(-1).exposed)
      }
      g.reload()
      assert.deepEqual(b,g.state.growth)
      const c=command(g.state,'secure',{key:r.ready})
      g.act('secure',{key:r.ready})
      assert.equal(g.state.activity.phase,'won')
      assert.equal(apply(g.state,c).ok,false)
      g.no('secure',{key:r.ready})
      g.reload();g.act('claim');g.no('claim')
    }
  }
})
test('后三岛：错题订正、免费招、换宠、刷新、旧指令及伪造题凭据',()=>{
  const g=from('map-2-1')
  sail(g,'2-1')
  const {act,pick,no,reload}=g
  act('attack',{skill:'light'})
  const q=question(g.state.activity.issued.item)
  assert.equal(q.format,'single')
  act('pick',{option:q.answer==='A'?'B':'A'})
  no('attack',{skill:'guard'});pick()
  const before=g.state.study.history.length
  assert.ok(present(g.state).echo)
  reload()
  act('switch',{family:g.state.activity.party[1]})
  no('pick',{option:q.answer})
  const c=command(g.state,'attack',{skill:'light'})
  act('attack',{skill:'light'})
  assert.equal(g.state.activity.roundsDone,2)
  assert.equal(apply(g.state,c).ok,false)
  assert.equal(g.state.study.history.length,before)
  assert.equal(g.state.activity.turns[0].independent,false)
  assert.equal(g.state.activity.turns[1].echo,true)
  corrupt(g.state,s=>s.activity.turns[0].issue++)
  corrupt(g.state,s=>s.activity.turns[1].echo=false)
  corrupt(g.state,s=>s.activity.sea.forms.F02=3)
  reload()
  g.fight()
  assert.equal(g.state.study.history.length-before+1,Math.ceil(g.state.activity.roundsDone/2))
})
test('旧 sea14 在途关保留一题一招，下一场启用双桨',()=>{
  const g=from('map-2-1')
  sail(g,'2-1')
  const a=g.state.activity
  a.id=a.id.replace('/wake24/link22/sea15','/sea14')
  delete a.sea.sync
  delete a.sea.link
  delete a.sea.forms
  g.act('attack',{skill:'light'});g.reload();g.pick()
  assert.ok(!present(g.state).echo)
  g.act('attack',{skill:'guard'});assert.ok(g.state.activity.issued)
  g.reload();g.fight();g.act('claim');g.reload()
  sail(g,'2-2');assert.ok(present(g.state).paired)
})
test('进化后真正轮换出招并救两船才记星灯，单人重打不覆盖战绩',()=>{
  const g=from('map-2-1')
  evolve(g)
  sail(g,'2-1');g.act('signal')
  assert.ok(!present(g.state).sea.beacon)
  g.act('attack',{skill:'light'});g.pick()
  g.act('switch',{family:g.state.activity.party[1]})
  assert.ok(!present(g.state).sea.beacon)
  g.act('attack',{skill:'light'})
  assert.ok(present(g.state).sea.beacon)
  g.fight();g.act('claim');g.reload()
  assert.deepEqual(present(g.state).beacons,['2-1'])
  const b=g.state.growth.xp
  sail(g,'2-1')
  for(let i=0;i<12&&g.state.activity.phase!=='won';i++){
    if(g.state.activity.issued)g.pick()
    else g.act('attack',{skill:'light'})
  }
  g.act('claim');g.reload()
  assert.equal(g.state.growth.xp,b)
  assert.deepEqual(present(g.state).beacons,['2-1'])
})
test('按图寻找三种稀有装饰，走错无损、刷新继续、重复无奖励',()=>{
  from('map-2-1').no('trace',{family:'F05',key:'月'})
  for(const area of [2,3,4]){
    const g=from('map-'+area+'-2')
    const h=present(g.state).habitat
    assert.ok(h,area+'')
    const family=h.family,start=g.state.growth
    g.no('trace',{family,key:[...h.keys].find(k=>k!==h.path[0])})
    g.no('trace',{family:'F01',key:h.path[0]})
    for(const key of h.path){g.act('trace',{family,key});g.reload()}
    assert.ok(present(g.state).rare.includes(family))
    g.no('trace',{family,key:h.path[0]})
    assert.deepEqual(g.state.growth,start)
    corrupt(g.state,s=>s.voyage.trails[family]+='火')
  }
})
test('十二夜乘客：预览不改档，按援助动作点亮星象，反复领取不加钱',()=>{
  const a=from('map-2-1');a.act('travel',{area:0})
  const g=play(fullBoard(a.state))
  const xp=g.state.growth.xp,shells=g.state.growth.shells
  for(let n=0;n<12;n++){
    g.act('sail',{node:'1-6',option:'night'});g.act('land')
    for(let j=0;j<35&&g.state.activity.phase!=='won';j++){
      const snapshot=JSON.stringify(g.state)
      const r=present(g.state).reef
      assert.equal(JSON.stringify(g.state),snapshot)
      if(r.ready){
        const args={key:r.ready,option:stray(n,r.ready)||'pull'}
        g.act('secure',args);g.no('secure',args);g.reload()
      }else if(r.left)g.act('attack',{skill:r.hint})
      else{g.act('charge');g.pick()}
    }
    g.act('claim');g.no('claim');g.reload()
    assert.equal(Object.keys(g.state.voyage.night.sky).length,n+1)
    assert.deepEqual([g.state.growth.xp,g.state.growth.shells],[xp,shells])
  }
  corrupt(g.state,s=>s.voyage.night.sky[0]='pull/pull')
})

test('接力示范限每岛首站和镜塔，后续有手动换宠和个人取舍',()=>{
  for(const n of [2,3,4]){
    const g=from('map-'+n+'-1')
    evolve(g)
    for(const station of [1,2]){
      sail(g,n+'-'+station)
      g.act('attack',{skill:'light'});g.pick()
      const m=present(g.state)
      assert.equal(!!m.partner,station===1)
      assert.equal(m.canSwap,true)
      assert.equal(m.sea.relay,false)
      g.act('switch',{family:g.state.activity.party[1]})
      assert.equal(present(g.state).sea.relay,false)
      g.act('attack',{skill:'guard'})
      assert.equal(present(g.state).sea.relay,true)
      g.fight();g.act('claim');g.reload()
    }
  }
})
