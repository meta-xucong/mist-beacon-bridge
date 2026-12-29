import test from 'node:test'
import assert from 'node:assert/strict'
import {Paint} from '../src/ui/paint.ts'
import {present} from '../src/ui/model.ts'
import {counterDeck} from '../src/ui/counterDeck.ts'
import {watchScreen,wheelOptions} from '../src/ui/changeWatch.ts'
import {archive,inspectArchive} from '../src/platform/archive.ts'
import {board,codeOf,pilotAllowed,surge} from '../src/domain/homeward.ts'
import {watchReward} from '../src/domain/mentoring.ts'
import {normal,beats,use,next,purple} from './v076-fixtures.mjs'
import {album} from './v025-fixtures.mjs'

function canvas(){
 const text=[],ctx=new Proxy({fillText:s=>text.push(s)},{
   get:(c,k)=>c[k]??(()=>({addColorStop(){}}))
 })
 const p=new Paint(ctx,{})
 return {p,text}
}
const slots=p=>p.buttons.filter(q=>q.id.startsWith('swap-')).map(q=>[q.id,q.x,q.w])
const screens=[[320,568],[390,844],[568,320],[640,294],[844,390],[1366,768]]
function bounds(p,w,h){
 const buttons=p.buttons.filter(a=>!a.disabled)
 assert.ok(buttons.length>0)
 for(const a of buttons){
  assert.ok(a.x>=0&&a.y>=0&&a.x+a.w<=w+.01&&a.y+a.h<=h+.01&&a.w>=36&&a.h>=36,JSON.stringify(a))
  for(const b of buttons)if(a!==b){
   assert.ok(Math.min(a.x+a.w,b.x+b.w)-Math.max(a.x,b.x)<.01||
    Math.min(a.y+a.h,b.y+b.h)-Math.max(a.y,b.y)<.01,a.id+' / '+b.id)
  }
 }
}

test('V0911 reserve and streak use a single body, stable seats and the real target',()=>{
 for(const [g,flag] of [[normal('4-4'),false],[next(purple('3-3')),true]]){
  for(const step of beats(g.state.activity))use(g,...step)
  const plan=watchReward(g.state,true)
  assert.equal(plan.target==='flag',flag)
  const m=present(g.state)
  for(const w of [320,390,640]){
   const {p,text}=canvas()
   counterDeck(p,{model:m,reduced:true},w,0,260)
   assert.equal(slots(p).length,3)
   assert.equal(text.filter(v=>['带练','单箭','保星','冲星','稳接'].includes(v)).length,0)
   const active=p.buttons.find(q=>q.id==='swap-'+plan.mentor)
   assert.ok(active.disabled)
   if(flag){
    assert.equal(text.filter(v=>v===String(m.race.current)).length,1)
    assert.ok(text.includes('+2'))
   }else{
    assert.ok(active.label.includes(m.roster.find(q=>q.id===plan.target).name))
    assert.equal(text.filter(v=>v==='双箭').length,1)
   }
   const other=m.party.find(q=>q.id!==plan.mentor)
   const b=canvas()
   counterDeck(b.p,{model:{...m,player:other},reduced:true},w,0,260)
   assert.deepEqual(slots(p),slots(b.p))
  }
  const s=archive(g.state)
  const version=JSON.parse(s).version
  assert.equal(version,'1.0.0-rc.1')
  assert.ok(inspectArchive(s.replace('"version":"'+version+'"','"version":"0.91.0"'),g.state.mode))
 }
})

test('V0911 all ports show one layer, legal recommendations, exact costs and complete optional roster',()=>{
 const model=present(album)
 let cases=0,risky=0,triple=0
 for(let i=0;i<11;i++)for(const helm of [1,2,3]){
  const run={aid:0,log:'',edition:33,helm}
  let b=board(i,run)
  for(const f of (helm===3?[0,1]:[0])){
   run.log+=''+f+surge(b)+'0'
   b=board(i,run)
   if(b.end)break
   const u={model:{...model,homeward:{ports:{[i]:{run}}}},tab:f*10,focus:String(i),reduced:true}
   const choices=wheelOptions(u,b,run)
   assert.ok(choices.length&&choices.length<=3)
   const allowed=helm===1?[]:model.roster.map(q=>codeOf(q.id)).filter(q=>q!==f&&pilotAllowed(b,run,q))
   if(choices.length===3)triple++
   if(choices.some(q=>q.hit.hearts<0))risky++
   for(const [w,h] of screens){
    for(const mode of ['recommended','manual','stale']){
     const {p,text}=canvas()
     const helmRoster=mode==='recommended'?undefined:{i,log:run.log+(mode==='stale'?'000':'')}
     assert.equal(watchScreen(p,{...u,helmRoster},w,h,b),true)
     bounds(p,w,h)
     const ids=p.buttons.map(q=>q.id)
     assert.ok(ids.includes('back'))
     if(mode==='manual'&&allowed.length){
      assert.deepEqual(ids.filter(k=>k.startsWith('bring-')).map(k=>Number(k.slice(6))),allowed)
      assert.ok(!ids.includes('helmTeam')&&!choices.some(q=>ids.includes(q.id)))
     }else{
      assert.deepEqual(ids.filter(k=>k!=='back'&&k!=='helmTeam'),choices.map(q=>q.id))
      assert.equal(ids.includes('helmTeam'),allowed.length>0)
      for(const q of choices){
       const button=p.buttons.find(z=>z.id===q.id)
       assert.ok(button.label.endsWith(q.hit.label))
       for(const n of q.hit.damage)if(n)assert.ok(text.includes('−'+n))
       if(q.hit.hearts<0)assert.ok(text.includes('−1'))
      }
     }
     cases++
    }
   }
  }
 }
 assert.ok(triple&&risky)
 console.log({cases,triple,risky})
})
