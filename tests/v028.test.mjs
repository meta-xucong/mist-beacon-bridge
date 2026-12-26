import test from 'node:test'
import assert from 'node:assert/strict'
import {board,source,fire,gearFor,stars,pearlAt,surge} from '../src/domain/homeward.ts'
import {glide,voyage,freshSky,validSky,layout} from '../src/domain/starlight.ts'
import {example,forecast,lastCast,relayOptions} from '../src/ui/portGuide.ts'
import {beadRoute} from '../src/ui/tideFeedback.ts'
import {labView,rehearsal} from '../src/ui/challenge.ts'
import {demonstrating,channelHeight} from '../src/ui/courseRibbon.ts'
import {tidePath} from '../src/domain/currents.ts'
import {passage} from '../src/domain/seas.ts'
import {explore} from './v027-fixtures.mjs'
import {marks} from './v025-fixtures.mjs'
import {play} from './seas-fixtures.mjs'
import {allQuestions} from '../src/domain/content.ts'
import {present} from '../src/ui/model.ts'
import {mistLeft} from '../src/ui/mist.ts'
import {render} from '../src/ui/render.ts'
import {Paint} from '../src/ui/paint.ts'
import {viewport} from '../src/app.ts'
import {solve} from './v026-fixtures.mjs'

const crew=Array.from({length:10},(_,i)=>i)
test('the ship, the guide and the completed route agree, including after a reload',()=>{
  for(let area=2;area<=4;area++)for(let level=1;level<=5;level++){
    const node=area+'-'+level
    let two=0,one=0
    for(const a of ['guard','light'])for(const b of ['guard','light'])for(const c of ['guard','light','burst']){
      const moved={id:'island/'+node+'/wake24/test',node,sea:{},turns:[a,b,c].map(skill=>({skill,active:'F02'}))}
      const r=tidePath(moved)
      if(area===3&&b==='light'&&c==='light'){
        assert.equal(r.guide,level%2?'guard':'burst')
        assert.equal(tidePath({...moved,turns:[...moved.turns,{skill:r.guide,active:'F02'}]}).saved,true)
      }
      assert.equal(passage(moved).boats,r.saved?2:1)
      assert.deepEqual(tidePath(JSON.parse(JSON.stringify(moved))),r)
      if(r.saved)two++
      else one++
      const frame={model:{route:r,index:level-1,round:1,cleared:level-1,phase:'choose'}}
      assert.ok(channelHeight(frame,241)>=48)
      assert.equal(demonstrating(frame),level===1)
      frame.model.round++
      assert.ok(!demonstrating(frame))
      assert.ok(demonstrating({...frame,compass:true}))
    }
    assert.ok(two&&one,node)
  }
})

test('third move on the current crossing: two pips with a relay vs one without, no writes',()=>{
  const run={log:'101110120120',edition:24,aid:0}
  assert.equal(stars(board(0,run)),2)
  const copy=structuredClone(run)
  const r=example(0,run,6,2,[1,2])
  assert.equal(r.steps,4)
  assert.equal(r.before.step,2)
  assert.deepEqual(r.actual.hit.damage,[0,0,1])
  assert.equal(r.alternative.f,2)
  assert.deepEqual(r.alternative.hit.damage,[0,0,2])
  assert.equal(r.alternative.after.step,3)
  assert.equal(stars(r.alternative.after),3)
  const action=relayOptions(r.before,1,0,[1,2])[0]
  assert.deepEqual(action.hit,r.alternative.hit)
  const cursor=rehearsal(0,run,r.before.step)
  for(const f of [2,1,2]){
    const b=labView(0,run,{...cursor,f,j:2,current:true})
    assert.deepEqual(b.prev,r.before)
    assert.equal(b.trial.after.won,f===2)
  }
  for(const team of [[1],[1,-1,10,2.2]]){
    assert.equal(example(0,run,6,2,team).alternative,undefined)
  }
  assert.equal(example(0,run,6,2,crew,'solo').alternative,undefined)
  assert.deepEqual(run,copy)
})

test('both editions, all ports and crews: forecast the actual target, splash, pearl, hearts and shield',()=>{
  let count=0,risk=0,free=0,released=0
  for(const edition of [22,24])for(let i=0;i<=10;i++)for(let aid=0;aid<=3;aid++){
    let b=source(i,aid,edition)
    while(!b.end){
      const copy=structuredClone(b)
      for(const f of crew)for(const tool of [0,...gearFor(i)]){
        for(let j=0;j<3;j++)if(b.left[j]){
          const h=forecast(b,f,j,tool),a=fire(b,f,j,tool)
          if(b.wave===a.wave)assert.deepEqual(b.left.map((n,k)=>n-h.damage[k]),a.left)
          assert.equal(a.hearts-b.hearts,h.hearts)
          assert.equal(a.pearls-b.pearls,+h.pearl)
          assert.equal(a.ward,b.ward&&!h.ward)
          assert.equal(h.total,h.damage.reduce((n,x)=>n+x))
          if(h.pearl&&h.hearts<0)risk++
          if(h.pearl&&h.sheltered)free++
          if(h.release)released++
          count++
        }
        for(const m of relayOptions(b,f,tool,crew)){
          assert.deepEqual(m.hit,forecast(b,m.f,m.j,tool))
          assert.ok(m.hit.hearts>=0&&m.f!==f)
        }
      }
      assert.deepEqual(b,copy)
      assert.notEqual(pearlAt(b),surge(b))
      b=fire(b,1,surge(b),0)
    }
  }
  assert.ok(risk&&free&&released)
  console.log({count,risk,free,released})
  assert.deepEqual(beadRoute(70,340,350,366,0),[70,340])
  assert.deepEqual(beadRoute(70,340,350,366,1).map(Math.round),[350,91])
  const hit=lastCast(4,{edition:24,aid:3,log:'212'})
  assert.deepEqual(hit.damage,[0,3,4])
  assert.deepEqual(hit.before.left,[3,3,4])
})

const args=(s,key,option)=>({key,action:s.line.length,area:s.at,option})
const step=(s,key,option)=>glide(s,args(s,key,option))
const finish=(s,path)=>{for(const k of path)assert.ok(step(s,'land',String('ABCDE'.indexOf(k))))}

test('a saved ninth chart can change the last tap, but the trophy is monotonic',()=>{
  const s=freshSky()
  for(let i=0;i<8;i++){
    finish(s,explore(i).full)
    assert.ok(step(s,'map',String(i+1)))
  }
  finish(s,'DCBCCEDB')
  assert.equal(voyage(s,8,s.line).stars,2)
  const before=structuredClone(s)
  const cmd=args(s,'refork',s.line)
  for(const bad of [{option:'DCBCCEDA'},{area:7},{action:7},{best:9},{option:8},{key:'undo'}]){
    assert.equal(glide(s,{...cmd,...bad}),false)
    assert.deepEqual(s,before)
  }
  assert.ok(glide(s,cmd))
  assert.ok(!glide(s,cmd))
  assert.equal(s.line,'DCBCCED')
  assert.deepEqual(s.log,before.log)
  assert.deepEqual(s.drift,before.drift)
  assert.ok(validSky(s,300))
  assert.ok(!step(s,'land','5'))
  finish(s,'A')
  assert.ok(voyage(s,8,s.line).full)
  const best=structuredClone(s)
  assert.ok(step(s,'refork',s.line))
  finish(s,'B')
  assert.deepEqual(s.log,best.log)
  assert.deepEqual(s.drift,best.drift)
  assert.ok(validSky(s,300))
  s.log[8]=s.log[8].slice(0,-1)
  assert.equal(validSky(s,300),false)
  assert.equal(s.line.length,8)
  assert.equal(step(s,'refork',s.line),false)
})

test('no stars, unfinished line or missing record cannot claim a completed fork. Legacy chart stays six rows',()=>{
  const s=freshSky()
  assert.ok(!step(s,'refork',''))
  finish(s,explore(0).zero)
  assert.ok(!step(s,'refork',s.line))
  assert.ok(step(s,'undo',s.line))
  assert.equal(s.log.length,0)
  const line=solve(0).simple.path
  const old={at:0,line,log:[line],drift:{},skin:0}
  assert.ok(step(old,'refork',line))
  assert.equal(layout(old).length,6)
  assert.equal(old.from,1)
  assert.ok(validSky(old,30))
  assert.ok(step(old,'land',line.at(-1)))
  assert.deepEqual(old.log,[line])
  assert.ok(validSky(old,30))
})

// Use the actual drawing code to test the transformed and normal hit maps, independent of CSS.
const controls=(model,width,height,draft='')=>{
  const ctx=new Proxy({}, {get:()=>()=>({addColorStop(){},width:0})})
  const p=new Paint(ctx,{}),{w,h}=viewport(width,height)
  render(p,{model,draft,panel:'play',motion:null,tab:0,pressed:'',hover:'',reduced:true},w,h,100)
  const buttons=p.buttons.filter(x=>!x.disabled)
  for(const [i,b] of buttons.entries()){
    assert.ok(b.x>=-.1&&b.y>=-.1&&b.x+b.w<=w+.1&&b.y+b.h<=h+.1,'bounds '+b.id)
    assert.equal(p.hit(b.x+b.w/2,b.y+b.h/2)?.id,b.id)
    for(const a of buttons.slice(0,i)){
      const dx=Math.min(a.x+a.w,b.x+b.w)-Math.max(a.x,b.x)
      const dy=Math.min(a.y+a.h,b.y+b.h)-Math.max(a.y,b.y)
      assert.ok(dx<=.1||dy<=.1,[model.task?.format,width,height,a.id,b.id,dx,dy].join(' '))
    }
  }
  return buttons.map(b=>b.id)
}
test('1-6 final mist seal blocks ordinary attacks. No extra charge or reward on replay',()=>{
  const g=play(marks.get('story-1-6'))
  g.act('land')
  let seal=0
  g.fight((s,m)=>{
    if(m.phase!=='choose'||mistLeft(m)!==1)return
    seal++
    assert.equal(m.reef.ready,'bridge')
    const rev=s.rev
    for(const skill of ['light','guard','burst'])g.no('attack',{skill})
    for(const [w,h] of [[320,530],[390,844],[844,390]]){
      const ids=controls(m,w,h)
      assert.ok(ids.includes('secure-bridge'))
      assert.ok(!ids.some(id=>['charge','light','guard','burst'].includes(id)))
    }
    g.reload()
    assert.equal(g.state.rev,rev)
  })
  assert.equal(seal,1)
  g.no('secure',{key:'bridge'})
})
test('battle question panels transform every tile and answer, including draft and help',()=>{
  const g=play(marks.get('story-1-1'))
  g.act('land');g.act('charge')
  const base=present(g.state)
  const seen=new Set()
  for(const q of allQuestions){
    if(!q.ref||seen.has(q.format))continue
    seen.add(q.format)
    for(const draft of ['',q.answer.slice(0,1)])for(const hintLevel of [0,1,3]){
      const task={...base.task,id:q.id,format:q.format,prompt:q.prompt,hint:q.hint??'',ref:q.ref,hintLevel,reasons:q.reasons,
        choices:q.choices.map(a=>({key:a.id,label:a.label,removed:false}))}
      for(const [w,h] of [[320,530],[844,390],[1366,768]]){
        const ids=controls({...base,task},w,h,draft)
        assert.ok(ids.some(id=>/^(option-|place-|digit-|concept-|reason-)/.test(id)),q.format)
      }
    }
  }
  if(allQuestions.some(q=>q.ref))assert.deepEqual([...seen].sort(),['match','number','sequence','single'])
})
