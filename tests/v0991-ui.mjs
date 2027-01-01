const current994=process.argv.includes('--accept994')
const current993=current994||process.argv.includes('--accept993')
import {album} from './v025-fixtures.mjs'
import {board,codeOf,changeWatch,pilotAllowed,surge,familyId} from '../src/domain/homeward.ts'
import {launch,readScenes} from './browser.mjs'
import assert from 'node:assert/strict'
import {island} from './v031-play.mjs'
import {normal,beats,use,readArg} from './v076-fixtures.mjs'
import {watchReward} from '../src/domain/mentoring.ts'
import {watch} from '../src/domain/pennants.ts'
import {play} from './seas-fixtures.mjs'
import {existsSync,readFileSync} from 'node:fs'
const polish=current993||process.argv.includes('--accept992')
const b=await launch()
try{
const {load,hit,read,p,snap,close}=await island(b,390,844,'focus')
const file=(polish?'artifacts/v0'+(current994?'994':current993?'993':'992')+'/verified/':'artifacts/v099/verified/release/')+'touch-fast/before-3-2-sail-3-3.json'
const from=existsSync(file)?play(JSON.parse(readFileSync(file))).act('sail',{node:'3-3'}):undefined
const g=normal('3-3',from,polish?(current993?'coast993':'coast992'):'coast991')
const formation=watch(g.state.activity)
for(const beat of current993?[[formation.light,'light'],[formation.guard,'guard']]:beats(g.state.activity,true))use(g,...beat)
const s=g.state,f=watch(s.activity).back,t=watchReward(s,true)
assert.ok(t)
const dims=[[390,844],[320,568],[568,320],[844,390],[1366,768]]
const sizes=async id=>{
 const original=await read()
 for(const [width,height] of dims){
  await p.setViewportSize({width,height})
  await p.waitForTimeout(235)
  await snap(id+'-'+width)
 }
 await p.setViewportSize({width:390,height:844})
 await p.waitForTimeout(220)
 assert.deepEqual(await read(),original)
}
await load(s);await readScenes(p)
await sizes('mentor')
await hit('swap-'+f,360)
await sizes('relay')
await hit('swap-'+s.activity.active,360)
const move=readArg((await read()).activity)
await hit('read71-2-'+move.family+'-'+move.skill,860)
await sizes('bow')
await hit('shoot-star',300)
const name=await p.locator('[data-action^="fireBow-"][data-action$="-star"]:enabled').first().getAttribute('data-action',{timeout:2200})
await hit(name,950)
const final=await read()
assert.equal(final.voyage.pets.wins[t.target]['3-3'],s.activity.id)
await snap('result')
console.log('PASS P0 3-3',t,final.growth.shells-s.growth.shells)

if(polish){
  await load(album)
  await hit('go-homeward')
  await hit('port-0')
  await readScenes(p)
  const untouched=await read()
  const take=async prefix=>{
    const item=p.locator('[data-action^="'+prefix+'"]:enabled').first()
    const key=await item.getAttribute('data-action',{timeout:3500})
    await hit(key,490)
    return key
  }
  await take('weigh-assist-')
  await hit('testWave-1-1')
  await sizes('preview')
  await hit('foldWave')
  assert.deepEqual(await read(),untouched)
  await take('weigh-assist-')
  await hit('testWave-1-1')
  await hit('takeWave-1-0',1100)
  await sizes('baton')
  const row=async()=>(await read()).voyage.homeward.ports[0].run
  assert.equal((await row()).log.length,3)
  assert.equal((await row()).precision,true)
  const chosen=await take('continueWave-1-')
  const [,step,who,lane]=chosen.split('-')
  assert.equal((await row()).log.slice(3),who+lane+'0')
  assert.equal(step,'1')
  console.log('PASS forecast cancel no writes, commit only first, next hand explicit',chosen)
}

// Start again from an isolated, playable pre-port snapshot. No grants.
const sea=play(album),owned=Object.keys(sea.state.growth.families).map(codeOf)
let actor=1,row,battle,frames=0
for(let turn=0;turn<27;turn++){
 const live=row??{aid:0,edition:33,log:''}
 const b=board(0,live)
 if(b.end){assert.ok(b.won);break}
 if(changeWatch(b,live)||b.step===2)actor=owned.find(k=>k!==b.previous&&pilotAllowed(b,live,k))
 const a={key:b.step?'cast':'portCast',area:0,action:b.step,family:familyId(actor),option:''+surge(b)+'0'}
 sea.act('expedition',a)
 sea.no('expedition',a)
 row=sea.state.voyage.homeward.ports[0].run
 assert.equal(row.swell,true)
 battle=board(0,row)
 if(!battle.end)frames++
}
assert.ok(battle.won&&frames>=2)
await load(sea.state);await hit('go-homeward');await hit('port-0',430)
const record=await read()
await hit(battle.hearts<3?'seeHeart':'seePace',460)
await sizes('sea')
await hit('recastOriginal',220)
await snap('original')
assert.equal(await p.locator('[data-action=retryPort]').count(),0)
const keys=await p.locator('[data-action^="recast-"]:enabled').evaluateAll(els=>els.map(b=>b.dataset.action))
assert.ok(keys.length)
for(const k of keys){
 await hit(k,240);await snap('pick-'+k)
 assert.deepEqual(await read(),record)
}
await hit('probeReview',310);await snap('laboratory')
const probe=p.locator('[data-action^="probe-"]:enabled').first()
await hit(await probe.getAttribute('data-action',{timeout:2400}))
await hit('back')
assert.ok(await p.locator('[data-action=recastOriginal]:enabled').count())
await p.keyboard.press('Escape')
await p.waitForTimeout(350)
assert.equal(await p.locator('[data-action=recastOriginal]').count(),0)
assert.ok(await p.locator('[data-action=showPort]:enabled').count())
assert.deepEqual(await read(),record)
console.log('PASS P1: all replay targets, original and free rehearsal, return to the same replay, Escape; no writes')

await close()
}finally{await b.close()}