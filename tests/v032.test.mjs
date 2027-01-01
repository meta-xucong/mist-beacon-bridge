import test from 'node:test'
import assert from 'node:assert/strict'
import {play,voyage14} from './seas-fixtures.mjs'
import {apply,valid} from '../src/domain/game.ts'
import {command} from '../src/domain/model.ts'
import {allQuestions,question,courses} from '../src/domain/content.ts'
import {missions,replay,goalMet,errand} from '../src/domain/rescue.ts'
import {coach,guidance} from '../src/domain/coaching.ts'
import {paperTool} from '../src/ui/paperLab.ts'
import {present} from '../src/ui/model.ts'
import {render} from '../src/ui/render.ts'
import {Paint} from '../src/ui/paint.ts'
import {viewport} from '../src/app.ts'

const personal={skip:!courses.length}
const cases=[
  ['Q_math_2b_rjb_exe7','发出要减'],
  ['Q_math_2b_rjb_exe3','重合'],
  ['Q_math_2b_rjb_exe4','不能转弯'],
  ['Q_math_2b_rjb_exe11','一组'],
  ['Q_math_2b_rjb_exe15','划掉'],
  ['Q_math_2b_rjb_exe18','多的一组'],
  ['Q_biology_8b_rjb_exe1','化蛹'],
  ['Q_biology_8b_rjb_exe5','有机物'],
  ['Q_biology_8b_rjb_exe7','感染'],
  ['Q_biology_8b_rjb_exe8','记忆'],
  ['Q_biology_xzxbx1_rjb_exe1','三种液体'],
  ['Q_biology_xzxbx1_rjb_exe2','浓度'],
  ['Q_biology_xzxbx1_rjb_exe3','波动'],
  ['Q_math_8a_rjb_exe14','分母'],
  ['Q_ac_math_8a_rjb_ch15_s1_t148','分母'],
  ['Q_ac_math_8a_rjb_ch15_s1_t153','分母'],
  ['Q_ac_math_8a_rjb_ch15_s1_t292','分母'],
  ['Q_ac_math_8a_rjb_ch15_s1_t297','分母'],
  ['Q_ac_math_8a_rjb_ch15_s_15_t313','分母'],
  ['Q_ac_math_8a_rjb_ch15_s_15_t314','分母'],
  ['Q_ac_math_8a_rjb_ch15_s_15_t321','分母'],
  ['Q_ac_math_9b_rjb_ch28_s1_t68','余弦'],
  ['Q_ac_math_9b_rjb_ch28_s1_t74','余弦'],
  ['Q_ac_math_9b_rjb_ch28_s_28_t88','余弦'],
  ['Q_physics_xzxbx2_rjb_exe10','麦克斯韦'],
  ['Q_chemistry_9a_rjb_exe19','排列'],
  ['Q_chemistry_9a_rjb_exe20','气泡'],
  ['Q_chemistry_9a_rjb_exe28','符号'],
  ['Q_chemistry_bx1_rjb_exe9','水解'],
  ['Q_chemistry_xzxbx3_rjb_exe16','亲水'],
]
test('V0.32 原测评的 30 张卡按题意给方法，覆盖四科九册',personal,()=>{
  assert.equal(cases.length,30)
  for(const [id,key] of cases){
    const q=question(id)
    assert.ok(coach(q,2).includes(key),id+' '+coach(q,2))
    // The V2.3 cards can carry their own second-level method. Test what the child sees.
    assert.notEqual(coach(q,1),coach(q,2),id)
    const levels={
      Q_math_2b_rjb_exe7:['先把发出的搬走。','发出要减，补进要加。按箭头一步步搬。'],
      Q_math_8a_rjb_exe14:['看一看「分母」','试着找出让分母变为零的数，把它排除。']
    }[id]
    if(levels)assert.deepEqual([coach(q,1),coach(q,2),q.hint],[...levels,levels[1]])
    else assert.ok(!coach(q,2).includes(q.hint))
    assert.ok(coach(q,3).includes(q.explanation))
  }
  assert.deepEqual(cases.slice(0,6).map(([id])=>paperTool(question(id).prompt)),['搬箱','对折',undefined,'分组','划卡','配对'])
})
test('V0.32 全部可发题卡都有独立求助层，换上无关章节不能改变单选题的二级帮助',personal,()=>{
  const bank=allQuestions.filter(q=>q.ref),volumes=new Set()
  let primary=0
  for(const q of bank){
    const {source}=guidance(q)
    volumes.add(q.ref.book)
    if(/^math_[12][ab]_/.test(q.ref.book)){
      assert.notEqual(source,'读题',q.id)
      primary++
    }
    if(source!=='单题')assert.equal(coach(q,2),coach({...q,hint:'另一章的提示'},2))
    assert.ok(coach(q,1)&&coach(q,2)&&coach(q,3).includes(q.explanation))
  }
  assert.deepEqual([bank.length,volumes.size,primary],[12326+324,48,1063+130])
  const alien={...question(cases[0][0]),prompt:'图案中的两个色块有什么不同？',hint:'除法'}
  assert.equal(guidance(alien).source,'读题')
  assert.doesNotMatch(coach(alien,2),/除法|仓库/)
  for(const prompt of ['角平分线有什么特点？','遗传物质在哪里？','电压表的量程是多少？']){
    const q={...alien,prompt}
    assert.doesNotMatch(coach(q,2),/平均分|亲子|串联/)
  }
})
const screen=(state,panel,width,height,over={})=>{
  const c=new Proxy({},{get:()=>()=>({addColorStop(){},width:0})})
  const p=new Paint(c,{}),{w,h}=viewport(width,height)
  render(p,{model:present(state),panel,motion:null,tab:0,pressed:'',hover:'',reduced:true,...over},w,h,100)
  const buttons=p.buttons.filter(x=>!x.disabled)
  for(const [i,b] of buttons.entries()){
    assert.ok(b.x>=-.1&&b.y>=-.1&&b.x+b.w<=w+.1&&b.y+b.h<=h+.1,'bounds '+b.id)
    assert.equal(p.hit(b.x+b.w/2,b.y+b.h/2)?.id,b.id)
    for(const a of buttons.slice(0,i))assert.ok(Math.min(a.x+a.w,b.x+b.w)-Math.max(a.x,b.x)<=.1||
      Math.min(a.y+a.h,b.y+b.h)-Math.max(a.y,b.y)<=.1,[width,height,a.id,b.id].join(' '))
  }
  return buttons.map(b=>b.id)
}

const frames=new Map()
const album=voyage14('F02',true,(key,state)=>frames.set(key,state))
const sizes=[[320,530],[390,844],[844,390],[1280,800]]
test('V0.32 故事始终位于左上角，挡浪和拉绳是互斥的触点，关动效也能区分',()=>{
  for(const [w,h] of sizes){
    for(const k of ['1-1','1-2','1-6','2-1','4-6']){
      const s=frames.get('story-'+k)
      const keys=screen(s,'play',w,h)
      assert.ok(keys.includes('recap'))
    }
    const g=play(frames.get('story-1-2'))
    g.act('land');g.act('charge');g.pick()
    assert.equal(present(g.state).reef.left,2)
    const start=screen(g.state,'play',w,h)
    assert.ok(start.includes('guard')&&!start.includes('brace')&&!start.includes('secure-rope'))
    g.act('attack',{skill:'guard'})
    const rope=screen(g.state,'play',w,h)
    assert.ok(!rope.includes('brace')&&!rope.includes('guard')&&!rope.includes('secure-rope')&&rope.includes('steady-rope')&&rope.includes('lift-rope'))
    g.no('attack',{skill:'guard'})
    g.act('secure',{key:'rope'})
    g.no('secure',{key:'rope'})
    assert.equal(present(g.state).reef.left,1)
  }
})
function prep(id){
  const g=play(album)
  g.act('mission',{key:id});g.act('land')
  return g
}
function move(g,skill){
  g.act('attack',{skill})
  if(g.state.activity.issued)g.pick()
}
test('V0.32 十份委托按屏幕动作完成，进度、答题和领取一次生效，八份守塔独立',()=>{
  for(const m of missions){
    if(m.elite){
      play(album).no('mission',{key:m.id})
      continue
    }
    const g=prep(m.id)
    if(!m.pet){assert.equal(errand(g.state.activity),undefined);continue}
    assert.equal(errand(g.state.activity),m)
    const before=g.state.study.history.length
    for(let i=0;i<6&&!g.state.activity.outcome;i++){
      const v=present(g.state)
      for(const [w,h] of sizes)screen(g.state,'play',w,h)
      assert.equal(v.job.title,m.title)
      assert.ok(v.work&&!v.work.done)
      move(g,v.suggestion)
      g.reload()
    }
    const a=g.state.activity
    assert.equal(a.phase,'won',m.id)
    assert.equal(goalMet(m,a.turns.slice(0,-1)),false)
    assert.equal(goalMet(m,a.turns),true)
    assert.equal(g.state.study.history.length-before,Math.ceil(a.turns.length/2))
    assert.equal(a.keepsake,true)
    if(m.id==='F04')assert.deepEqual(a.turns.map(t=>t.skill),['light','guard'])
    for(const [w,h] of sizes)screen(g.state,'play',w,h)
    g.act('claim');g.no('claim');g.reload()
    assert.deepEqual(g.state.growth,album.growth)
  }
})
test('V0.32 木楔错误顺序、重载、过期动作、篡改和重复领奖',()=>{
  const g=prep('F04')
  move(g,'guard')
  const old=command(g.state,'attack',{skill:'light'})
  move(g,'light')
  assert.equal(apply(g.state,old).ok,false)
  assert.equal(g.state.activity.outcome,undefined)
  g.act('harbor');g.reload();g.act('resume')
  move(g,'guard')
  assert.equal(g.state.activity.keepsake,true)
  const proof=g.state.voyage.rescue.prizes.F04
  assert.equal(replay(proof).fog,0)
  assert.equal(replay({...proof,turns:[...proof.turns,proof.turns[0]]}),undefined)
  for(const change of [s=>s.activity.id=s.activity.id.replace('F04','F03'),
    s=>s.voyage.rescue.prizes.F04.id=s.activity.id.replace('F04','F05'),
    s=>s.voyage.rescue.prizes.F04.turns[0].fog=0,
    s=>s.voyage.rescue.prizes.F04.turns[1].echo=false]){
    const fake=structuredClone(g.state)
    change(fake);assert.ok(!valid(fake))
  }
  g.act('claim')
  g.act('mission',{key:'F04'});g.act('land')
  move(g,'light');move(g,'guard')
  assert.equal(g.state.activity.phase,'won')
  assert.ok(!g.state.activity.keepsake)
  assert.deepEqual(g.state.voyage.rescue.prizes.F04,proof)
})
test('V0.32 兼容旧委托未结束的木楔和旧凭证，旧规则下达标不会改写回合',()=>{
  const prev=structuredClone(prep('F04').state)
  prev.activity.id=prev.activity.id.replace('/work32/F04','')
  assert.ok(valid(prev))
  const g=play(prev)
  move(g,'light');move(g,'guard');g.reload()
  assert.ok(present(g.state).achieved&&g.state.activity.fog>0)
  g.fight();g.reload()
  assert.ok(g.state.activity.keepsake&&g.state.activity.turns.length>2)
  g.act('claim');g.reload()
  assert.ok(valid(g.state))
})
