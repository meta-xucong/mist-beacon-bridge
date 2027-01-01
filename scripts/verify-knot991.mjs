const current994=process.argv.includes('--accept994')
const current993=current994||process.argv.includes('--accept993')
import {launch} from '../tests/browser.mjs'
import {mirrorMini} from '../tests/v098-mini.mjs'
import {play} from '../tests/seas-fixtures.mjs'
import {pack} from '../src/platform/save.ts'
import {valid} from '../src/domain/game.ts'
import {knotNeeded} from '../src/domain/voyage.ts'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const latest=current993||process.argv.includes('--accept992')
const dir=latest?'artifacts/v0'+(current994?'994':current993?'993':'992')+'/verified/touch-fast/':'artifacts/v0991/accepted/touch-fast/'
const g=play(JSON.parse(readFileSync(dir+'before-4-5-sail-4-6.json')))
g.act('sail',{node:'4-6'})
g.act('land',{option:latest?(current993?'coast993':'coast992'):'coast991'})
const stop=Symbol()
let prev
try{
 g.fight((s,m)=>{
  if(knotNeeded(s.activity)&&s.activity.knots===1)throw stop
  prev=s
 })
}catch(e){if(e!==stop)throw e}
const state=g.state
assert.equal(state.activity.knots,1)
assert.equal(prev.rev+1,state.rev)
assert.ok(valid(state))
const browser=await launch()
let view
const errors=[]
try{
 const web=await browser.newPage()
 const wrapper={async newPage(opts){
  view=await browser.newPage(opts)
  view.on('pageerror',e=>errors.push(String(e)))
  return view
 }}
 await mirrorMini(wrapper,web,dir)
 // A separate test context with the journal for only this checkpoint.
 await view.evaluate(({a,b,rev})=>{
  const key='mist-personal-1-island'
  wx.setStorageSync(key+0,a)
  wx.setStorageSync(key+1,b)
  wx.setStorageSync(key,{slot:1,previous:rev-1,rev})
 },{a:pack(prev),b:pack(state),rev:state.rev})
 for(let i=0;i<10;i++){
  const t=Date.now()
  await web.reload()
  const loaded=await view.evaluate(()=>window.save())
  assert.deepEqual(loaded,JSON.parse(JSON.stringify(state)))
  assert.deepEqual(errors,[])
  console.log(i+1,loaded.activity.node,'knots',loaded.activity.knots,'rev',loaded.rev,'ms',Date.now()-t)
 }
 await view.screenshot({path:latest?'artifacts/v0'+(current994?'994':current993?'993':'992')+'/reload-4-6.png':'artifacts/v0991/reload-4-6.png'})
 console.log('PASS 10 reloads at the first knot in 4-6, forced subpackage retry, unchanged activity, voyage, study and growth')
}finally{await browser.close()}
