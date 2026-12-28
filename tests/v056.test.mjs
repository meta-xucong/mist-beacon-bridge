import test from 'node:test'
import assert from 'node:assert/strict'
import {existsSync} from 'node:fs'
import {campaign} from '../src/domain/content.ts'
import {initial,command} from '../src/domain/model.ts'
import {apply,canInvite,valid} from '../src/domain/game.ts'
import {archive,inspectArchive} from '../src/platform/archive.ts'
import {greet} from './hello.ts'
import {play} from './seas-fixtures.mjs'
import {duet} from '../src/domain/encounter.ts'
import {passage,letterPending} from '../src/domain/seas.ts'
import {lamp,exposed,pathHint,finisher} from '../src/domain/reef.ts'
import {scaleBook} from '../src/domain/scales.ts'
import {hunt,nestLane,targets,wing,lights,doubleShot} from '../src/domain/starBow.ts'
import {pilot} from '../src/domain/pilot.ts'
import {knotNeeded} from '../src/domain/voyage.ts'
import {board,aim,fire,surge,pearlAt,qualifies} from '../src/domain/homeward.ts'
import {present} from '../src/ui/model.ts'
import {shoreProof} from '../src/domain/achievements.ts'
import {judge} from '../server/adventure-proof.mjs'

const personal=existsSync('.local-bank/bank.json')
const known=Object.fromEntries([...Array.from({length:10},(_,i)=>['P'+i,1]),...campaign.map((d,i)=>['R'+i,1])])
const starts=new Map()
function start(node='2-1',legacy=false){
  if(!starts.size){
    const g=play(initial('island'))
    g.act('start');g.act('adopt',{family:'F02'})
    for(const [i,d] of campaign.entries()){
      if(i&&i%6===0)g.act('travel',{area:i/6})
      g.act('sail',{node:d.node});starts.set(d.node,g.state)
      g.act('land');g.fight(()=>{},i>0&&i<5);g.act('claim')
    }
  }
  const g=play(structuredClone(starts.get(node)))
  g.act('land',legacy?{}:{option:'bow'})
  return g
}
function cast(g,skill){
  const a=g.state.activity,o=present(g.state).options.find(v=>v.skill===skill)
  g.act('attack',{skill})
  if(g.state.activity.issued)g.pick()
  const b=g.state.activity
  if(o&&!b.reef)assert.deepEqual([b.health,b.fog,b.energy],[o.health,o.fog,o.energy])
  assert.ok(b.fog<=a.fog,'no new enemy HP')
}
function walk(g,keys,relay=false){
  for(const [i,k] of [...keys].entries()){
    if(relay&&i===1)g.act('switch',{family:g.state.activity.party[1]})
    cast(g,{l:'light',b:'burst',g:'guard'}[k])
  }
  return g
}
function fireAt(g,key,id=g.state.activity.active){
  const a=g.state.activity
  const args={key,family:id,action:a.roundsDone,...key==='paw'&&hunt(g.state)?{area:nestLane(a)}:{}}
  const n=g.state.study.history.length
  g.act('shoot',args)
  assert.equal(g.state.study.history.length,n)
  assert.equal(g.state.activity.phase,'won')
  assert.equal(g.state.activity.fog,0)
  assert.ok(judge(JSON.parse(JSON.stringify(shoreProof(g.state))),false,known))
  g.reload()
  return g.state
}

test('V0.56 同一出港档三站分路，接力、单宠、低雾招募分别记战果，换队不会加题',{skip:!personal},()=>{
  for(const [node,combo,soft] of [['2-1','lg','ll'],['3-2','llb','llg'],['4-4','gl','lgl']]){
    const first=start(node),cards=first.state.study.history.length
    const solo=walk(first,combo),a=solo.state.activity
    assert.ok(duet(a).combo&&a.volley.held&&hunt(solo.state))
    assert.equal(passage(a).boats,2)
    assert.equal(a.outcome,undefined)
    assert.equal(solo.state.study.history.length-cards,Math.ceil(combo.length/2))
    const single=fireAt(solo,'star')
    assert.equal(single.activity.joined,undefined)
    assert.deepEqual(single.voyage.lights[node],{star:a.id})
    const bare=fireAt(walk(start(node),combo),'paw')
    assert.equal(bare.activity.joined,true)
    assert.deepEqual(bare.voyage.lights[node],{paw:a.id})
    const relay=walk(start(node),combo,true),b=relay.state.activity,archer=b.party[0]
    assert.ok(doubleShot(b,archer))
    const spare=play(relay.state)
    const linked=fireAt(relay,'paw',archer)
    assert.equal(linked.activity.joined,true)
    assert.deepEqual(linked.voyage.lights[node],{star:a.id,paw:a.id})
    assert.equal(linked.study.history.length,single.study.history.length)
    assert.ok(linked.voyage.pets.wins[b.party[1]][node])
    const paired=fireAt(spare,'star',archer)
    assert.equal(paired.activity.joined,undefined)
    assert.equal(targets(paired.activity,paired.activity.volley.shot).mate,b.party[2])
    assert.ok(paired.voyage.pets.wins[b.party[2]][node])
    const early=walk(start(node),soft)
    assert.ok(canInvite(early.state))
    const fog=early.state.activity.fog
    greet(()=>early.state,early.act)
    assert.equal(early.state.activity.outcome,'invite')
    assert.equal(early.state.study.history.length-cards,Math.ceil(soft.length/2))
    assert.equal(early.state.activity.fog,fog)
    assert.ok(early.state.activity.joined&&!early.state.activity.volley.shot)
    console.log(node,combo,'single / linked / reserve',single.study.history.length-cards,'cards, early',soft,fog,'fog',passage(early.state.activity).boats,'boats')
  }
})
test('V0.56 暂停与旧协议，末箭前无奖，发射不能跳题、串局、改编号、改雾量或重复',{skip:!personal},()=>{
  const g=start(),{act,no,reload}=g
  const before=structuredClone(g.state.growth)
  act('attack',{skill:'light'})
  no('shoot',{family:'F02',key:'star',action:0})
  g.pick()
  no('shoot',{family:'F02',key:'star',action:1})
  cast(g,'guard')
  const a=g.state.activity,held=a.volley.held
  assert.equal(held,a.fog)
  assert.deepEqual(g.state.growth,before)
  assert.ok(!canInvite(g.state))
  act('harbor');reload();no('shoot',{family:'F02',key:'star',action:2})
  act('resume');reload()
  assert.equal(g.state.activity.fog,held)
  for(const k of ['secure','switch','charge','signal','invite','pick','attack','claim'])no(k,k==='attack'?{skill:'light'}:{})
  const shot={family:'F02',key:'paw',action:2,area:nestLane(a)}
  for(const o of [{area:(shot.area+1)%3},{action:1},{family:'F09'},{key:'star'},{item:'add'},{key:'any'}])no('shoot',{...shot,...o})
  for(const change of [s=>s.activity.fog++,s=>s.activity.volley.held++,s=>delete s.activity.volley,s=>s.activity.turns.at(-1).fog++,
    s=>s.activity.volley.held=++s.activity.fog,s=>s.activity.volley.shot={family:'F09',key:'star'}]){
    const forged=structuredClone(g.state);change(forged);assert.equal(valid(forged),false)
  }
  const old=command(g.state,'shoot',shot)
  const won=fireAt(g,'paw')
  assert.ok(!apply(won,old).ok);no('shoot',shot)
  assert.equal(won.study.bonds.filter(x=>x.run===a.id).length,1)
  assert.equal(inspectArchive(archive(won),won.mode).activity.volley.shot.net,true)
  for(const change of [s=>s.voyage.lights['2-1'].star=a.id,s=>s.voyage.lights['2-1'].paw='bogus',
    s=>s.voyage.lights['3-5']={star:a.id},s=>s.activity.volley.shot.family='F08']){
    const bad=structuredClone(won);change(bad);assert.equal(valid(bad),false)
  }
  const again=play(won);again.act('claim');again.act('sail',{node:'2-1'});again.act('land')
  const res=fireAt(walk(again,'lg'),'paw')
  assert.deepEqual(res.voyage.lights,won.voyage.lights)
  assert.equal(scaleBook(res).gain,0)
  assert.equal(res.growth.shells,won.growth.shells)
  assert.equal(res.study.bonds.length,won.study.bonds.length)
  const legacy=start('2-1',true);cast(legacy,'light');legacy.reload();cast(legacy,'guard')
  assert.equal(legacy.state.activity.phase,'won')
  assert.equal(legacy.state.activity.volley,undefined)
})
function run(isBow,starter,style='ward'){
  const g=play(initial('island')),{act}=g
  act('start');act('adopt',{family:starter})
  const path=[],towers=[]
  for(const [i,d] of campaign.entries()){
    if(i&&i%6===0)act('travel',{area:i/6})
    act('sail',{node:d.node});act('land',isBow?{option:'bow'}:{})
    const start=g.state.study.history.length
    for(let j=0;j<55;j++){
      const a=g.state.activity
      if(a.phase==='won')break
      assert.notEqual(a.phase,'lost',a.node)
      if(a.volley?.held){g.reload();fireAt(g,'star');continue}
      if(a.issued){g.pick();continue}
      if(a.reef){
        if(exposed(a)){
          const before=present(g.state).fog
          act('secure',{key:exposed(a)})
          assert.ok(g.state.activity.fog<=before)
        }else if(finisher(a))cast(g,'burst')
        else if(lamp(a))cast(g,pathHint(a))
        else act('charge')
      }else if(letterPending(a))act('signal',{key:'carry'})
      else if(knotNeeded(a))act('knot',{key:present(g.state).land.order[a.knots]})
      else cast(g,d.type==='守塔'?d.intent[a.roundsDone%3]>=8&&a.fog>15?'guard':a.energy===2?'burst':'light':pilot(a).skill)
    }
    const a=g.state.activity,id=+a.node[0]
    assert.equal(a.phase,'won')
    if(d.type==='守塔'){
      const w=(a.reef??a.sea).wing
      if(isBow)assert.equal(w?.art,style)
      assert.ok(judge(JSON.parse(JSON.stringify(shoreProof(g.state))),false,known))
      towers.push(a.health)
    }else if(i>=2){
      assert.equal(!!a.volley?.shot,isBow)
      path.push([d.initialFog,a.roundsDone,g.state.study.history.length-start])
    }
    const egg=g.state.voyage.pets.nest?.eggs[id]
    if(egg?.run===a.id){
      act('starPet',{key:'touch',area:id,action:0});act('starPet',{key:'touch',area:id,action:1})
      if(isBow&&id===1&&style==='bolt')act('starArt',{area:id,key:style,action:lights(g.state,id).level})
    }
    act('claim')
  }
  return {g,path,towers}
}
test('V0.56 三只初始单宠对照，54 场不提高雾量和题数，塔战和航行实算，试炼排除星伴',()=>{
  for(const id of ['F01','F02','F03']){
    const base=run(false,id),{g,path,towers}=run(true,id)
    assert.deepEqual(path,base.path)
    assert.equal(path.length,18)
    assert.ok(path.every(p=>p[1]+1>=3))
    assert.ok(towers.some((hp,i)=>hp>base.towers[i]))
    if(id!=='F02')continue
    const bolt=run(true,id,'bolt')
    assert.notDeepEqual(towers,bolt.towers)
    const a=g.state.activity
    assert.ok(wing(g.state)?.level===3)
    const w=wing(g.state),take=wing(bolt.g.state)
    const line={edition:33,aid:0,log:''}
    const neutral=board(0,line),guardian=board(0,{...line,wing:w})
    const side=[0,1,2].find(j=>j!==surge(neutral))
    assert.equal(fire(neutral,0,side,0).hearts,2)
    const safe=fire(guardian,0,side,0)
    assert.equal(safe.hearts,3);assert.equal(safe.flew,1)
    const field=board(6,{...line,wing:take}),plain=board(6,line),j=pearlAt(field)
    assert.ok(aim(field,0,j,0).damage[j]>aim(plain,0,j,0).damage[j])
    assert.equal(qualifies('bare',line,{...safe,i:6,won:true,pearls:1}),false)
    const forged=structuredClone(g.state);forged.activity.sea.wing.level=4
    assert.equal(valid(forged),false)
    assert.equal(judge(JSON.parse(JSON.stringify(shoreProof(forged))),false,known),false)
    assert.equal(a.sea.wing.art,'ward')
    g.act('expedition',{key:'cast',action:0,area:0,family:'F02',option:side+'0'})
    g.reload()
    const saved=g.state.voyage.homeward.ports[0].run
    assert.deepEqual(saved.wing,w)
    g.act('harbor');g.act('crew')
    g.act('starArt',{area:1,key:'bolt',action:3})
    g.no('starArt',{area:1,key:'bolt',action:3})
    g.act('harbor')
    assert.deepEqual(g.state.voyage.homeward.ports[0].run,saved)
    assert.equal(wing(g.state).art,'bolt')
    console.log('tower HP before / ward / bolt',base.towers,towers,bolt.towers)
  }
})

test('V0.56 待发重开不带出星光，岛上结伴铺好第二枚蛋的提前出场，原地切换并保存',()=>{
  const g=start('2-1'),{act,no,reload}=g
  walk(g,'lg')
  const shot=command(g.state,'shoot',{key:'star',family:'F02',action:2})
  const old=g.state.activity.id
  act('restart');reload()
  assert.notEqual(g.state.activity.id,old)
  assert.equal(g.state.activity.volley.held,undefined)
  assert.equal(g.state.voyage.lights,undefined)
  assert.ok(!apply(g.state,shot).ok)
  no('shoot',{key:'star',family:'F02',action:0})
  for(const node of ['2-1','2-2','2-3']){
    if(node!=='2-1'){act('sail',{node});act('land')}
    while(!g.state.activity.volley.held){
      const a=g.state.activity
      assert.ok(a.roundsDone<7)
      cast(g,pilot(a).skill)
    }
    const held=g.state.activity.volley.held
    const a=g.state.activity
    assert.ok(held<=a.turns.at(-2).fog)
    const id=a.party.find(k=>doubleShot(a,k))??a.active
    fireAt(g,node==='2-3'&&hunt(g.state)?'paw':'star',id)
    if(node!=='2-3')act('claim')
  }
  if(personal){
    const egg=g.state.voyage.pets.nest.eggs[2]
    assert.equal(egg.run,g.state.activity.id)
    act('starPet',{key:'touch',area:2,action:0})
    no('starArt',{area:2,key:'bolt',action:lights(g.state,2).level})
    act('starPet',{key:'touch',area:2,action:1})
    const level=lights(g.state,2).level
    assert.ok(level>=2)
    const follow=g.state.voyage.pets.nest.active
    if(follow!==2)act('starPet',{key:'follow',area:2,action:follow})
    act('starArt',{area:2,key:'bolt',action:level})
    reload()
    assert.deepEqual(wing(g.state),{art:'bolt',id:2,level})
    assert.deepEqual(wing(inspectArchive(archive(g.state),g.state.mode)),wing(g.state))
    no('starArt',{area:2,key:'ward',action:level-1})
    act('claim')
    no('starArt',{area:2,key:'ward',action:level})
  }
})
