import test from 'node:test'
import assert from 'node:assert/strict'
import {Paint} from '../src/ui/paint.ts'
import {present} from '../src/ui/model.ts'
import {choosingDuel,duelMoves} from '../src/ui/duelMoves.ts'
import {normal,nodes,beats,use,next,purple} from './v076-fixtures.mjs'
import {watch} from '../src/domain/pennants.ts'

function render(m,w,fold,pressed=''){
 const text=[],ctx=new Proxy({fillText:s=>text.push(s)},{
   get:(c,k)=>c[k]??(()=>({addColorStop(){}}))
 })
 const p=new Paint(ctx,{})
 duelMoves(p,{model:m,hover:'',pressed,fold,reduced:true,panel:'play'},w,0,224)
 const buttons=p.buttons.filter(b=>!b.disabled),ids=buttons.map(b=>b.id)
 assert.equal(new Set(ids).size,buttons.length,m.stage.node+' repeated '+ids)
 for(const a of buttons){
   assert.ok(a.x>=0&&a.y>=0&&a.x+a.w<=w+.01&&a.y+a.h<=224.01&&a.w>=36&&a.h>=36,JSON.stringify(a))
   for(const b of buttons)if(a!==b){
     assert.ok(Math.min(a.x+a.w,b.x+b.w)-Math.max(a.x,b.x)<.01||
      Math.min(a.y+a.h,b.y+b.h)-Math.max(a.y,b.y)<.01,m.stage.node+' '+a.id+' / '+b.id)
   }
 }
 assert.ok(!text.some(s=>/雾量\s*≤|未能结伴|−0$|undefined|NaN/.test(s)),JSON.stringify(text))
 return {ids,text,buttons}
}
function check(g){
 const before=structuredClone(g.state),m=present(g.state)
 assert.ok(choosingDuel(m),m.stage.node+' turn '+m.round)
 for(const w of [320,390,568,1000]){
  const {ids,buttons}=render(m,w)
  const skills=m.options.filter(q=>(q.skill!=='burst'||m.energy===2)&&(q.skill!=='guard'||m.reef?.last!=='guard')).map(q=>q.skill)
  assert.deepEqual(ids.filter(id=>['light','guard','burst'].includes(id)),skills)
  assert.equal(ids.includes('signal'),!!m.sea?.available)
  assert.equal(ids.includes('compass'),!!m.reef)
  assert.equal(ids.includes('invite'),false)
  for(const q of m.party)if(q.id!==m.player.id){
    const key=(m.sea&&m.crew?'quickCrew-':'swap-')+q.id
    assert.equal(ids.includes(key),m.canSwap)
    if(m.canSwap)assert.deepEqual(render(m,w,undefined,key).buttons,buttons)
  }
  if(m.openings.length)assert.ok(ids.includes('showRoutes'))
  if(ids.includes('showRoutes')){
    const more=render(m,w,'routes')
    assert.ok(more.ids.includes('foldBack'))
    for(const o of m.openings)assert.ok(more.ids.includes(o.id)&&!ids.includes(o.id))
    assert.deepEqual(render(m,w).buttons,buttons)
  }
 }
 assert.deepEqual(g.state,before)
}
test('V0913 all 18 opening hands, second moves, seats, no misleading invite and every relay',()=>{
 assert.equal(nodes.length,18)
 for(const node of nodes){
  const g=normal(node)
  check(g)
  if(watch(g.state.activity))use(g,...beats(g.state.activity)[0])
  else use(g,g.state.activity.active,'light')
  check(g)
 }
})
test('V0913 folded and expanded blue and gold routes keep the same commands',()=>{
 const g=next(purple('3-3'))
 check(g)
 use(g,...beats(g.state.activity)[0])
 check(g)
})

import {controls} from '../src/ui/deck.ts'
import {play} from './seas-fixtures.mjs'
import {initial} from '../src/domain/model.ts'
import {archive,inspectArchive} from '../src/platform/archive.ts'
import {marks} from './v025-fixtures.mjs'
function actions(s,w,fold){
 const ctx=new Proxy({},{get:(c,k)=>c[k]??(()=>({addColorStop(){}}))})
 const p=new Paint(ctx,{})
 controls(p,{model:present(s),panel:'play',fold,hover:'',pressed:'',reduced:true},w,0,248,true)
 return p.buttons.filter(q=>!q.disabled).map(q=>q.id)
}
test('V0913 legacy fog invitation survives cancellation, unchanged archive accepts V0912',()=>{
 const g=play(initial())
 for(let k=0;k<2;k++){
   g.act('attack',{skill:'light'})
   g.pick()
 }
 for(const w of [320,390]){
   assert.equal(present(g.state).canInvite,true)
   assert.ok(actions(g.state,w).includes('invite'))
   g.act('invite');g.act('cancelInvite')
 }
 const voyage=normal('3-3').state
 const old=archive(voyage).replace('"version":"1.0.0-rc.1"','"version":"0.91.2"')
 assert.ok(inspectArchive(old,voyage.mode))
})
test('V0913 a receipt has only one switch, keeps both exits and cannot be a game command',()=>{
 const s=marks.get('friend'),g=play(s)
 const state=structuredClone(s)
 for(const w of [320,390,768]){
   assert.deepEqual(actions(s,w),['showLoot','firstMate','claim'])
   assert.deepEqual(actions(s,w,'loot'),['foldBack','firstMate','claim'])
 }
 for(const type of ['showRoutes','showPort','showLoot','foldBack'])g.no(type)
 assert.deepEqual(g.state,state)
})
test('V0913 no grey invite or inactive burst on second to fourth island tower',()=>{
 for(const node of ['2-6','3-6','4-6']){
   const g=play(marks.get('story-'+node))
   g.act('land')
   const ids=actions(g.state,390)
   assert.ok(ids.includes('light')&&ids.includes('guard'))
   assert.ok(!ids.includes('burst')&&!ids.includes('invite'))
 }
})
