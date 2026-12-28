import {headings} from './nets.mjs'
import test from 'node:test'
import assert from 'node:assert/strict'
import {play,voyage14} from './seas-fixtures.mjs'
import {apply,valid} from '../src/domain/game.ts'
import {command} from '../src/domain/model.ts'
import {board,source,aim,fire,gearFor,surge,allies,emptyRoute,familyId,openPort,stars,crowned,goldFleet,pearlAt} from '../src/domain/homeward.ts'
import {trail,chapters} from '../src/domain/cove.ts'
import {talentsAtSea} from '../src/domain/tactics.ts'
import {values,resolve} from '../src/domain/battle.ts'
import {replay} from '../src/domain/rescue.ts'
import {stage} from '../src/domain/content.ts'
import {pack} from '../src/platform/save.ts'
import {archive,inspectArchive} from '../src/platform/archive.ts'
import {present} from '../src/ui/model.ts'
import {planStars} from './tide-strategy.mjs'

const marks=new Map()
const base=voyage14('F02',true,(key,s)=>marks.set(key,s))
const start=key=>play(structuredClone(marks.get(key)))
const route=g=>g.state.voyage.homeward??emptyRoute()
const get=(g,i)=>board(i,route(g).ports[i]?.run??{aid:allies(route(g)),log:'',edition:33})
const act=(g,area,f,j,tool=0)=>g.act('expedition',{area,action:get(g,area).step,key:'cast',family:familyId(f),option:''+j+tool})
const restart=(g,area)=>g.act('expedition',{area,key:'retry',action:get(g,area).step})
const haul=(g,area)=>{
  const k=area===1?0:1
  for(const [action,option] of headings(g,k).entries()){
    const a={area,action,option,key:'haul'}
    g.act('expedition',a);g.reload();g.no('expedition',a)
  }
}
const solo=(g,i,f)=>{
  for(let step=0;!get(g,i).end;step++){
    assert.ok(step<33)
    act(g,i,f,surge(get(g,i)))
  }
  assert.ok(get(g,i).won)
}
test('逆潮 · 三只初宠分开走全程，不带工具和帮手，不取珠也能通关',()=>{
  for(let f=0;f<3;f++){
    const g=play(voyage14(familyId(f),false))
    const {growth,study,activity}=g.state
    assert.equal(Object.keys(growth.families).length,1)
    for(let i=0;i<11;i++){
      solo(g,i,f)
      g.reload()
      const end=get(g,i)
      assert.equal(end.hearts,3)
      assert.equal(end.wave,Number(i===4||i===10))
      if(i>=5)assert.equal(stars(end),2)
    }
    assert.ok(!crowned(route(g)))
    assert.deepEqual(g.state.growth,growth)
    assert.deepEqual(g.state.study,study)
    assert.deepEqual(g.state.activity,activity)
  }
})
test('逆潮 · 十家配合，四种工具、两次打捞、33 星、重开及便携档往返',()=>{
  const g=start('ending')
  const used=new Set()
  for(let i=0;i<11;i++){
    const path=planStars(i,allies(route(g)),Object.keys(g.state.growth.families),undefined,undefined,33)
    assert.ok(path)
    for(const {j,f,relic} of path){
      const before=get(g,i),preview=fire(before,f,j,relic)
      act(g,i,f,j,relic)
      assert.deepEqual(get(g,i),preview)
      if(relic)used.add(relic)
      if(i===4||i===10)g.reload()
    }
    assert.equal(stars(get(g,i)),3)
    if(i===1||i===3)haul(g,i)
  }
  assert.ok(crowned(route(g)))
  assert.deepEqual([...used].sort(),[1,2,3,4])
  const old=structuredClone(route(g).ports[10].best)
  restart(g,10);solo(g,10,1)
  assert.deepEqual(route(g).ports[10].best,old)
  assert.ok(crowned(route(g)))
  assert.deepEqual(inspectArchive(archive(g.state),g.state.mode).voyage.homeward,route(g))
  assert.deepEqual(g.state.growth,base.growth)
  assert.deepEqual(g.state.study,base.study)
})
test('逆潮 · 解锁阈值、跨关暂停、打捞快照和失败后的出口',()=>{
  const args={key:'cast',area:0,action:0,family:'F02',option:'00'}
  start('map-1-6').no('expedition',args)
  const first=start('map-2-1')
  first.no('expedition',{...args,area:1})
  first.no('expedition',{...args,family:'F10'})
  first.act('expedition',args)
  first.act('sail',{node:'2-1'});first.act('land');first.act('attack',{skill:'light'})
  first.act('harbor');first.no('expedition',{...args,action:1})
  first.reload();first.act('resume');first.pick()
  const g=start('album')
  act(g,0,1,0);const old=get(g,0)
  solo(g,1,1);haul(g,1)
  assert.deepEqual(get(g,0),old)
  restart(g,0);assert.equal(get(g,0).aid,1)
  for(let n=0;n<3;n++){
    const s=get(g,3)
    act(g,3,1,s.left.findIndex((x,j)=>x&&j!==surge(s)))
  }
  assert.equal(get(g,3).hearts,0)
  g.reload();g.no('expedition',{...args,area:3,action:3})
  restart(g,3);solo(g,3,2)
  assert.ok(get(g,3).won)
})
test('逆潮 · 敌对输入、旧回调、重用道具、重复取珠、篡改星数或伪造通关均不生效',()=>{
  const g=start('album')
  const args={key:'cast',area:0,action:0,family:'F02',option:'01'}
  for(const b of [{area:4},{area:10},{area:87},{area:-1},{area:'0'},{family:'__proto__'},{family:'F11'},
    {area:1.2},{key:'retry'},{option:'00 '},{option:'02'},{option:'31'},{option:1},{key:'haul'},
    {point:'F02'},{action:1},{option:'001'},{action:NaN}])g.no('expedition',{...args,...b})
  const stale=command(g.state,'expedition',args)
  g.act('expedition',args)
  assert.equal(apply(g.state,stale).ok,false)
  g.no('expedition',{...args,action:1,option:'11'})
  g.no('expedition',{...args,action:1,option:'00'})
  solo(g,0,1)
  solo(g,1,1)
  g.no('expedition',{area:1,key:'haul',option:'sail',action:0})
  const fake=edit=>{
    const corrupt=structuredClone(g.state)
    edit(corrupt.voyage.homeward)
    assert.equal(valid(corrupt),false)
    assert.throws(()=>pack(corrupt))
  }
  for(const fn of [
    v=>v.ports[0].best.stars=3,v=>v.ports[0].best.log+='100',v=>v.ports[0].run.log='100'.repeat(34),
    v=>v.ports[0].run.aid=2,v=>v.ports[0].best.log='100',v=>v.ports[0].best.pearls=3,
    v=>v.ports[0].best.log='102',v=>v.ports[0].best.log='009',v=>v.nets[0]='132',
    v=>v.ports[4]=v.ports[0],v=>v.ports[10]=v.ports[1],v=>v.nets[1]='123',
    v=>v.ports['01']=v.ports[0],v=>v.ports[0]=null,v=>v.ports=[],v=>v.crown=true])fake(fn)
  const s=source(7,3),j=pearlAt(s)
  assert.equal(fire(s,0,surge(s),3).pearls,0)
  assert.equal(fire(s,0,j,3).pearls,1)
})
test('旧试航十八金不必先过风眼，只开六重潮汐，不补发主线',()=>{
  const g=start('album')
  g.act('mission',{key:'R1'});g.act('land')
  for(let n=0;n<30&&g.state.activity.phase!=='won';n++){
    const a=g.state.activity,m=present(g.state)
    if(m.lighting)g.act('knot',{key:m.land.order[m.knots]})
    else if(a.issued)g.pick()
    else g.act('attack',{skill:a.roundsDone===1?'guard':'light'})
  }
  g.act('claim')
  for(const option of chapters[0].icons)g.act('cove',{area:0,key:'find',option})
  for(let area=0;area<3;area++)for(let i=0;i<6;i++){
    assert.ok(!goldFleet(g.state.voyage.cove))
    if(i)g.act('cove',{key:'next',area})
    const best=Array.from({length:729},(_,n)=>n.toString(3).padStart(6,'0')).map(path=>({path,...trail(area,i,path)}))
      .filter(s=>s.win).sort((a,b)=>a.strokes-b.strokes)[0]
    for(const option of best.path)g.act('cove',{area,key:'sail',option})
  }
  assert.ok(goldFleet(g.state.voyage.cove))
  assert.ok(!openPort(route(g),24,true,4))
  assert.ok(openPort(route(g),24,true,5))
  solo(g,5,1);g.reload();assert.ok(!route(g).ports[4])
})
test('伙伴能力和工具均有实际影响，压低命中风险与落珠数分开计算',()=>{
  const triggered=new Set()
  for(let i=0;i<11;i++){
    for(const f of Array.from({length:10},(_,j)=>j)){
      let b=source(i,0)
      for(let t=0;t<3&&!b.end;t++){
        const j=surge(b)
        for(const n of [0,1,2])if(b.left[n]&&aim(b,f,n,0).gift)triggered.add(f)
        b=fire(b,(f+t+1)%10,(j+1)%3,0)
      }
    }
  }
  assert.equal(triggered.size,10)
  for(let i=0;i<4;i++){
    const b=source(i,0),j=(surge(b)+1)%3
    const modified=aim(b,9,j,gearFor(i)[0]),plain=aim(b,9,j,0)
    if(i===0){
      assert.deepEqual([plain.damage[j],modified.damage[j]],[1,2])
      assert.deepEqual(aim(b,1,j,1).damage,aim(b,1,j,0).damage)
    }
    assert.notDeepEqual(modified,plain)
    if(i===3)assert.equal(modified.hurt,false)
  }
})
test('后三岛擅长招式只在真实换宠后触发，预览和出招、双桨、存档回放同值',()=>{
  for(const area of [2,3,4]){
    const g=start('album'),node=area+'-1'
    g.act('sail',{node});g.act('land')
    assert.equal(g.state.activity.sea.link,22)
    g.act('attack',{skill:'light'});g.pick()
    const n=g.state.study.history.length
    const id='F01',skill=talentsAtSea[id][0]
    g.act('switch',{family:id})
    const a=g.state.activity,m=present(g.state),pre=m[skill]
    assert.equal(m.link.area,area)
    assert.ok(pre.tech.includes(m.link.name))
    const old=values(skill,id,a.rank,stage(node).element,{...a,sea:{forms:a.sea.forms,sky:a.sea.sky}})
    assert.ok(area===3?pre.heal===old.heal+3&&pre.shield===old.shield+3:pre.damage===old.damage+4)
    g.act('attack',{skill});g.reload()
    assert.equal(g.state.activity.fog,Math.max(0,a.fog-pre.damage))
    assert.equal(g.state.study.history.length,n)
    const bad=structuredClone(g.state)
    delete bad.activity.sea.link
    assert.equal(valid(bad),false)
    g.fight();g.reload()
  }
})
test('第四岛先付满两格再返一格，指令、底层结算和旧战报都不能提前借用星涌',()=>{
  const g=start('album')
  g.act('sail',{node:'4-1'});g.act('land')
  g.act('switch',{family:'F01'})
  g.act('attack',{skill:'light'});g.pick()
  const partial=play(g.state)
  partial.act('switch',{family:'F02'})
  partial.no('attack',{skill:'burst'})
  const a=partial.state.activity,d=stage(a.node)
  assert.equal(a.energy,1)
  assert.equal(values('burst','F02',a.rank,d.element,a).energy,-1)
  for(const energy of [0,1]){
    const b={...a,energy}
    assert.throws(()=>resolve(b,'burst',d.intent[1],d.element,b),/INSUFFICIENT_ENERGY/)
  }
  const paid=resolve({...a,energy:2},'burst',d.intent[1],d.element,{...a,energy:2})
  const fake={...a,turns:[...a.turns,{active:'F02',skill:'burst',health:paid.health,fog:paid.fog,incoming:paid.fog?d.intent[1]:0}]}
  assert.equal(replay(fake),undefined)
  g.act('attack',{skill:'light'})
  g.act('switch',{family:'F02'})
  assert.equal(g.state.activity.energy,2)
  g.act('attack',{skill:'burst'});g.pick();g.reload()
  assert.equal(g.state.activity.energy,1)
  assert.equal(replay(g.state.activity).energy,1)
})
