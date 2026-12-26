import assert from 'node:assert/strict'
import {test} from 'node:test'
import {play,voyage14} from './seas-fixtures.mjs'
import {present} from '../src/ui/model.ts'
import {describeMove,moveName} from '../src/ui/actionGuide.ts'
import {skills} from '../src/domain/actionPreview.ts'
import {plans} from '../src/domain/rescue.ts'
import {sequence} from '../src/domain/voyage.ts'
import {question} from '../src/domain/content.ts'
import {bridgeDone} from '../src/ui/actionGuide.ts'

const saved=new Map()
voyage14('F02',true,(k,s)=>saved.set(k,s))
const seen=new Set()
let count=0
function verify(s,label){
  const frozen=JSON.stringify(s),m=present(s)
  const locked=m.phase!=='choose'||m.lighting||m.reef&&(!m.reef.left||m.reef.ready)
  if(locked){assert.deepEqual(m.options,[],label);return}
  assert.ok(m.options.length,label)
  for(const skill of skills){
    const o=m.options.find(o=>o.skill===skill),sim=play(s),why=label+' '+skill
    if(!o){
      if(skill==='burst')sim.no('attack',{skill})
      else assert.ok(skill==='guard'&&(m.work?.tired||m.reef?.last==='guard'||m.reef?.object==='ferry'&&!m.reef.current?.route),why)
      continue
    }
    assert.ok(!/NaN|undefined/.test(describeMove(m,o)),why)
    assert.ok(moveName(m,skill),why)
    sim.act('attack',{skill})
    assert.equal(!!sim.state.activity.issued,o.card,why)
    if(o.card)sim.pick()
    const dest=present(sim.state)
    assert.deepEqual([o.health,o.fog,o.energy],[dest.hp,dest.fog,dest.energy],why)
    if(m.reef){
      assert.deepEqual(o.rescue,dest.reef.current,why)
      if(o.health&&dest.phase==='choose')assert.equal(o.object||'',dest.reef.ready||'',why)
    }else{
      assert.equal(o.locks,dest.lighting,why)
      assert.equal(o.partner,!!dest.sea&&m.sea?.boats===1&&dest.sea.boats===2,why)
    }
    if(m.work)assert.deepEqual(o.work,dest.work,why)
    if(m.job){
      assert.equal(o.task,dest.achieved,why)
      assert.equal(o.missed,!dest.fog&&!dest.achieved,why)
    }
    count++
    seen.add(m.stage.node)
  }
  assert.equal(JSON.stringify(s),frozen,label)
}
test('Preview vs committed turns across the four islands, including locks, swaps and direct moves',()=>{
  for(const [k,s] of saved)if(/^([1-4]-|lock-)/.test(k))verify(s,k)
  assert.equal(seen.size,24)
  console.log('Verified actual campaign actions',count)
})
test('Each partner job can be completed with the depicted objects and retains progress',()=>{
  let before=count
  for(const id of Object.keys(plans)){
    const g=play(saved.get('album'))
    g.act('mission',{key:id});g.act('land')
    g.fight((s,m)=>{
      if(!s.activity.issued)verify(s,id+' '+m.round)
    })
    g.reload()
    const end=present(g.state)
    assert.ok(end.work.done&&end.achieved,id)
    assert.equal(end.work.at,plans[id].length)
    assert.deepEqual(end.options,[])
  }
  console.log('Verified actual partner actions',count-before)
})
test('All lighthouse and elite tasks, including giving up a keepsake to clear fog early',()=>{
  const before=count,g=play(saved.get('album'))
  let misses=0
  for(const [id,path] of Object.entries({R1:'LG',R2:'LL',R3:'LGLLGB',R4:'LGLB',T1:'LGLBG',T2:'LLB',T3:'LGLBLGLB',T4:'LGLBLGLB'})){
    g.act('mission',{key:id});g.act('land')
    if(id==='R2'){
      const wrong=play(g.state)
      for(let i=0;i<25&&wrong.state.activity.phase==='choose';i++){
        const a=wrong.state.activity,m=present(wrong.state)
        if(m.lighting){wrong.act('knot',{key:sequence(a.node)[a.knots]});continue}
        const act=m.options.find(o=>o.skill==='light')
        if(act.missed){misses++;verify(wrong.state,'abandon '+id)}
        wrong.act('attack',{skill:'light'})
        if(wrong.state.activity.issued)wrong.pick()
      }
      assert.ok(!wrong.state.activity.keepsake)
    }
    for(let i=0;i<40&&g.state.activity.phase==='choose';i++){
      const a=g.state.activity,n=a.roundsDone,m=present(g.state)
      if(m.lighting){g.act('knot',{key:sequence(a.node)[a.knots]});continue}
      if(['R2','T2'].includes(id)&&n>0&&n<=2)g.act('switch',{family:a.party.find(k=>k!==a.active)})
      verify(g.state,id+' '+n)
      const step=path[n]??(m.revenge>=8?'G':a.energy===2?'B':'L')
      g.act('attack',{skill:({L:'light',G:'guard',B:'burst'})[step]})
      if(g.state.activity.issued)g.pick()
    }
    assert.ok(g.state.activity.keepsake,id)
    g.act('claim')
  }
  assert.ok(misses)
  console.log('Verified actual lighthouse and elite actions',count-before)
})
test('The two routes, stalled waves and a drift keep the eleven work cells in sync',()=>{
  for(const route of ['escort','fast']){
    const g=play(saved.get('story-1-6'))
    g.act('land')
    const progress=()=>bridgeDone(present(g.state))
    let fork=0,drift=false
    assert.equal(progress(),0)
    for(let i=0;i<40&&g.state.activity.phase!=='won';i++){
      const m=present(g.state),r=m.reef,was=progress()
      assert.ok(was>=0&&was<11)
      if(r.ready){
        g.act('secure',{key:r.ready})
        assert.equal(progress(),was+1)
      }else if(!r.left){
        g.act('charge')
        assert.deepEqual(present(g.state).options,[])
        g.pick()
        assert.equal(progress(),was)
      }else{
        const crossing=r.object==='ferry'&&!r.current.route
        const lose=route==='escort'&&!drift&&r.object==='anchor'&&r.heavy
        const skill=lose?'light':crossing?route==='fast'?'burst':'light':r.hint
        const option=m.options.find(x=>x.skill===skill)
        assert.ok(option)
        if(crossing){
          assert.ok(!m.options.some(x=>x.skill==='guard'))
          fork++
        }
        g.act('attack',{skill})
        const after=present(g.state).reef
        assert.deepEqual(after.current,option.rescue)
        if(lose){
          drift=true
          assert.ok(after.current.drift)
          assert.equal(progress(),was)
        }
        if(r.current.drift)assert.equal(progress(),was)
        if(crossing)assert.equal(progress(),was+(route==='fast'?2:1))
      }
      g.reload()
    }
    assert.equal(progress(),11)
    assert.equal(fork,1)
    assert.equal(present(g.state).reef.current.route,route)
    assert.equal(drift,route==='escort')
  }
})
test('Collecting the star lights out of order and correcting a wrong answer must keep separate records',()=>{
  const g=play(saved.get('album'))
  g.act('mission',{key:'F09'});g.act('land')
  for(const [i,skill] of ['light','light','burst','guard'].entries()){
    const m=present(g.state),o=m.options.find(v=>v.skill===skill)
    assert.equal(o.work.lights,[1,1,2,3][i])
    g.act('attack',{skill})
    if(i===0){
      const issued=g.state.activity.issued
      const q=question(issued.item)
      const wrong=q.choices.find(c=>c.id!==q.answer)
      g.act('pick',{option:wrong.id})
      assert.deepEqual(present(g.state).options,[])
      g.reload()
      assert.equal(g.state.activity.issued.first,'wrong')
      assert.equal(g.state.activity.roundsDone,0)
    }
    if(g.state.activity.issued)g.pick()
    const next=present(g.state)
    assert.equal(next.work.lights,o.work.lights)
    if(!i)assert.equal(next.independent,0)
  }
  assert.ok(g.state.activity.keepsake)
})
