import {greet} from './hello.ts'
import assert from 'node:assert/strict'
import test from 'node:test'
import {existsSync,readFileSync} from 'node:fs'
import {installLibrary,courses,campaign,question,rules} from '../src/domain/content.ts'
import {apply,valid} from '../src/domain/game.ts'
import {command,initial,newLap,resetProfile} from '../src/domain/model.ts'
import {mission,missions} from '../src/domain/rescue.ts'
import {present} from '../src/ui/model.ts'
import {Paint} from '../src/ui/paint.ts'
import {render} from '../src/ui/render.ts'
import {miniSaves} from '../src/platform/mini-save.ts'
import {memory,pack,unpack} from '../src/platform/save.ts'

const file='.local-bank/bank.json'
const personal=existsSync(file)
if(personal)installLibrary(JSON.parse(readFileSync(file,'utf8')))
const run=(name,fn)=>test('0.9 · '+name,{skip:!personal},fn)
const paint=new Paint(new Proxy({}, {get:()=>()=>({addColorStop(){}})}),{})
function frame(m){
  for(const [width,height] of [[320,530],[390,844],[1100,720]]){
    const u={model:m,panel:'play',marks:[],stack:[],reduced:true,muted:true,pressed:'',hover:'',tab:0,focus:'',toast:'',since:0}
    render(paint,u,width,height,1000)
    const buttons=paint.buttons.filter(b=>!b.disabled)
    const target=m.lighting&&m.area===1&&m.sea?.available?'carry-letter':m.lighting?'knot-'+m.land.order[m.knots]:m.partner?'swap-'+m.partner.id:m.suggestion
    assert.ok(buttons.find(b=>b.id===target),m.stage.node+' '+target)
    for(const b of buttons.filter(b=>b.id.startsWith('knot-')||b.id===target||b.id==='showPath')){
      assert.ok(b.w>=48&&b.h>=48&&b.x>=0&&b.y>=0&&b.x+b.w<=width+.01&&b.y+b.h<=height+.01,b.id)
      for(const v of buttons)if(v!==b)assert.ok(Math.min(v.x+v.w,b.x+b.w)-Math.max(v.x,b.x)<.01||
        Math.min(v.y+v.h,b.y+b.h)-Math.max(v.y,b.y)<.01,v.id+' × '+b.id)
    }
  }
}
function route(family,book,recruit,withJobs=false){
  let s=initial('island')
  const step=(op,args={})=>{
    const r=apply(s,command(s,op,args))
    assert.ok(r.ok,op+' '+JSON.stringify(args)+' '+r.reason)
    s=r.state
  }
  const wrong=(op,args={})=>{
    const r=apply(s,command(s,op,args))
    assert.equal(r.ok,false,op)
    assert.equal(r.state,s)
  }
  const pick=()=>step('pick',{option:question(s.activity.issued.item).answer})
  const fight=()=>{
    step('land')
    for(let i=0;i<42;i++){
      const m=present(s)
      if(m.phase==='won'){
        if(recruit&&m.canInvite){greet(()=>s,step);if(s.activity.issued)pick();assert.ok(s.activity.joined)}
        return
      }
      assert.notEqual(m.phase,'lost',m.stage.node+' '+m.job?.id+' '+family+' '+m.moves)
      if(m.reef){
        if(m.reef.ready)step('secure',{key:m.reef.ready})
        else if(m.reef.left)step('attack',{skill:m.reef.hint})
        else {step('charge');pick()}
        continue
      }
      if(m.lighting){
        if(m.area)frame(m)
        if(m.area===1&&m.sea?.available){wrong('knot',{key:m.land.order[0]});step('signal',{key:'carry'});continue}
        const key=m.land.order[m.knots]
        const old=command(s,'knot',{key})
        wrong('knot',{key:m.land.order[(m.knots+1)%m.land.order.length]})
        wrong('attack',{skill:'light'});wrong('switch',{family:m.party[1]?.id})
        if(!m.job&&!m.knots&&m.area){
          step('harbor');wrong('knot',{key});step('resume')
        }
        step('knot',{key})
        assert.ok(!apply(s,old).ok)
        wrong('knot',{key})
        assert.equal(s.activity.knots,m.knots+1)
        assert.equal(s.activity.roundsDone,m.round-1)
        s=unpack(pack(s),s.mode)
        assert.ok(s)
        continue
      }
      if(m.area&&m.boss)frame(m)
      if(m.partner){step('switch',{family:m.partner.id});continue}
      if(m.canInvite&&recruit)greet(()=>s,step)
      else step('attack',{skill:m.suggestion==='invite'?'light':m.suggestion})
      if(s.activity.issued)pick()
      else assert.ok(s.activity.turns.at(-1)?.echo||s.activity.joined)
    }
    assert.fail('未结束 '+s.activity.node)
  }
  step('start');step('adopt',{family})
  step('settings',{key:'chooseBook',point:book,option:'keep'})
  for(const [i,d] of campaign.entries()){
    if(i&&i%6===0)step('travel',{area:i/6})
    step('sail',{node:d.node})
    fight()
    step('claim')
    wrong('claim')
    assert.equal(s.growth.clears.length,i+1)
    if(d.type==='守塔'&&i>5){
      const turns=s.activity.turns
      if(d.node==='2-6'&&recruit)assert.ok(turns.some((t,i)=>i&&t.active!==turns[i-1].active))
      if(d.node==='3-6')assert.ok(turns.some((t,i)=>i&&t.skill==='burst'&&turns[i-1].fog*2<=d.initialFog),family+' 炉心')
      if(d.node==='4-6')assert.match(turns.map(t=>t.skill[0]).join(''),/lgb|glb/)
    }
  }
  assert.ok(valid(s))
  assert.deepEqual([s.growth.xp,s.growth.shells,s.voyage.screen],[280,180,'finish'])
  if(withJobs){
    step('harbor')
    for(const task of missions.filter(t=>t.node[0]!=='1')){
      step('mission',{key:task.id})
      fight()
      assert.ok(mission(task.id)&&s.voyage.rescue?.prizes[task.id],task.id+' '+present(s).moves)
      step('claim')
    }
  }
  return s
}
let won
run('三名初始伙伴分别独自出海和结伴，按画面指引通关并触发后三塔战术',()=>{
  for(const family of rules.starters)for(const join of [false,true]){
    won=route(family,courses[(rules.starters.indexOf(family)+Number(join))%4].id,join)
  }
})
run('后三岛全部伙伴委托、灯塔救援与终章挑战跟随可见动作达成',()=>{
  route('F02',courses[0].id,true,true)
})
run('重玩隔离、重入不覆盖、旧档、断电、重置与跨轮旧命令',async()=>{
  const s=won??route('F01',courses[2].id,true)
  const legacy=structuredClone(s)
  legacy.voyage.last.ruleVersion=legacy.voyage.last.ruleVersion.replace('0.10.0','0.8.0')
  assert.ok(valid(legacy))
  assert.throws(()=>newLap(initial('island'),s.day))
  const n=newLap(legacy,s.day)
  assert.equal(n.voyage.screen,'starter')
  assert.ok(valid(n))
  assert.equal(n.voyage.school.library,s.voyage.school.library)
  assert.equal(n.study.history.length,0)
  assert.equal(n.growth.clears.length,0)
  assert.equal(n.growth.xp,0)
  for(const lap of [0,1,1.5,3,Infinity,'2'])assert.equal(valid({...n,lap}),false)
  assert.equal(apply(n,command(initial('island'),'adopt',{family:'F02'})).ok,false)
  const data=new Map()
  let fault=false
  const api={setStorageSync(k,v){if(fault&&k.endsWith('lap-2-'))throw Error('disk');data.set(k,v)},getStorageSync:k=>data.get(k)}
  const mini=miniSaves(api)
  data.set('mist-personal-1-island',{slot:0,rev:legacy.rev,previous:null})
  data.set('mist-personal-1-island0',pack(legacy))
  fault=true
  await assert.rejects(mini.open(s.mode,s.day,false,2,n))
  assert.equal((await mini.open(s.mode,s.day)).game.growth.xp,280)
  fault=false
  for(const store of [mini,memory()]){
    const next=await store.open(s.mode,s.day,false,2,n)
    const move=apply(next.game,command(next.game,'adopt',{family:'F01'}))
    assert.ok(move.ok)
    await store.write(move.state)
    assert.equal((await store.open(s.mode,s.day,false,2,n)).game.voyage.starter,'F01')
    const empty=resetProfile(move.state,s.day)
    assert.ok(valid(empty));await store.write(empty)
    assert.equal((await store.open(s.mode,s.day,false,2)).game.growth.clears.length,0)
  }
  assert.deepEqual((await mini.open(s.mode,s.day)).game,legacy)
})
