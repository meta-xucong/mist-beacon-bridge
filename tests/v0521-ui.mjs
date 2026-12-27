import {launch,readScenes} from './browser.mjs'
import {island} from './v031-play.mjs'
import {album,marks,champ} from './v025-fixtures.mjs'
import {play} from './seas-fixtures.mjs'
import {present} from '../src/ui/model.ts'
import {mkdirSync} from 'node:fs'
const dir='artifacts/v0521/'+(process.argv[2]||'review')+'/'
mkdirSync(dir,{recursive:true})
import assert from 'node:assert/strict'
import {sailingTeams} from '../src/ui/deck.ts'
import {solveIssued} from './answer-ui.mjs'
import {question} from '../src/domain/content.ts'
const b=await launch()
try {
const t=await island(b,390,844,'v0521'),{p,load,hit,read,go,btn}=t
const snap=async n=>{
await p.waitForTimeout(280)
const items=await p.locator('button[data-action]:enabled').evaluateAll(a=>a.map(b=>b.dataset.action))
const boxes=await p.locator('button[data-action]:enabled').evaluateAll(a=>a.map(b=>[b.dataset.action,b.getBoundingClientRect().toJSON()]))
const {width,height}=p.viewportSize()
for(const [id,r] of boxes){
 assert.ok(r.x>=-1&&r.y>=-1&&r.right<=width+1&&r.bottom<=height+1,n+' '+id)
 for(const [key,v] of boxes)if(key!==id){
  const dx=Math.min(r.right,v.right)-Math.max(r.x,v.x),dy=Math.min(r.bottom,v.bottom)-Math.max(r.y,v.y)
  assert.ok(dx<=1||dy<=1,n+' overlap '+id+' '+key+' '+dx+' '+dy)
 }
}
assert.ok(items.length)
assert.deepEqual(t.errors,[])
await p.screenshot({path:dir+n+'.png',scale:'css'})
}
const resize=async(w,h)=>{await p.setViewportSize({width:w,height:h});await p.waitForTimeout(230)}

if(!process.argv.includes('--sea')){
  await load()
  await hit('start')
  await hit('adopt-F02',170)
  const score=p.locator('.honor-flash')
  assert.match(await score.innerText({timeout:1800}),/伙伴分.*6/)
  await snap('score')
  for(const [skill,health] of [['light',28],['burst',32]]){
    await load(marks.get('1-6-6')); await snap('winch-offer')
    await hit(skill,400)
    const state=await read()
    assert.equal(state.activity.health,health)
    assert.equal(state.activity.turns.at(-1).skill,skill)
    assert.equal(state.activity.turns.at(-1).exposed,'bridge')
    await snap('winch-'+skill)
    await t.reload()
    for(const [w,h] of [[320,568],[568,320],[390,844]]){
      await resize(w,h)
      await snap('winch-'+skill+'-'+w)
    }
    assert.deepEqual((await read()).activity,state.activity)
    await hit('secure-bridge',400)
    assert.equal((await read()).activity.phase,'won')
  }
  console.log('PASS partner score, water and burst at the same winch, rotate, reload and finish')
}
const win=play(marks.get('story-1-2'));win.act('land');win.fight(()=>{},true)
const aria=id=>btn(id).getAttribute('aria-label',{timeout:2600})
if(!process.argv.includes('--sea')){
for(const [state,name] of [[win.state,'invite'],[marks.get('friend'),'full']]){
 const m=present(state)
 for(const [i,id] of ['firstMate','claim'].entries()){
  await load(state)
  const team=sailingTeams(m)[i]
  const label=await aria(id)
  assert.ok(label.includes(team.crew.map(a=>a.name).join('、')))
  if(team.home)assert.ok(label.includes(team.home.name))
  if(!i){
    await snap(name)
    await resize(320,568);await snap(name+'-320')
    await resize(568,320);await snap(name+'-568')
    await resize(390,844)
  }
  await hit(id);await t.reload()
  const saved=await read()
  assert.deepEqual(saved.growth.squad,team.crew.map(a=>a.id))
  assert.equal(saved.growth.shells,state.growth.shells)
  assert.deepEqual(saved.study,state.study)
  console.log('PASS',label)
 }
}
await load(album);await go('crew','sample-F02','compare-3','path-chase')
const current=await read()
await go('spark-2');await snap('bounce')
await resize(568,320);await snap('trial-wide')
await resize(771,221);await snap('trial-low')
await resize(390,844)
await hit('trialCast')
await go('spark-2','spark-1');await snap('far')
await hit('trialCast');await snap('again')
await hit('path-guard');await snap('compare')
await go('compare-2','path-chase','spark-0');await snap('near')
await go('compare-3','compare-1')
await resize(568,320);await snap('starter-wide');await hit('back')
await resize(390,844)
assert.deepEqual(await read(),current)
for(const [idx,id] of ['land','land-coast'].entries()){
 await load(marks.get('story-4-2'));await readScenes(p);await snap('course')
 await hit('bringGuest');await snap('ready')
 if(idx===0)await hit('bringGuest')
 await hit(id);await t.reload()
 const a=(await read()).activity
 assert.equal(!!a.sea.coast,!!idx)
 assert.equal(a.id.includes('/pal52-F10/'),!!idx)
}
console.log('PASS trial, same target replay, choose guest on both routes')
}
if(!process.argv.includes('--first')){
 await load(marks.get('ending'))
 const before=await read()
 await hit('newLap');await snap('lap')
 await resize(568,320);await snap('lap-wide');await resize(771,221);await snap('lap-low')
 await hit('back');assert.deepEqual(await read(),before)
 await resize(390,844)
 await load(album);await go('go-homeward','port-0')
 await snap('harbor')
 await hit('crystal-0-0',500);await snap('decide')
 const cost=await aria('crystal-1-2')
 const dives=p.locator('[data-action^="fork-"]:enabled')
 assert.equal(await dives.count(),2)
 assert.equal(await p.locator('[data-action^="assist-"]:enabled').count(),0)
 await dives.last().hover()
 await snap('hover')
 assert.equal(await aria('crystal-1-2'),cost)
 const played=await read()
 await hit('retryPort');await snap('retry');await resize(568,320);await snap('retry-wide');await resize(390,844)
 await hit('keepCrossing');assert.deepEqual(await read(),played)
 await hit('close');await snap('resume')
 await hit('port-0');assert.deepEqual(await read(),played)
 await hit('relic-1')
 assert.equal(await dives.count(),0)
 await go('retryPort','keepCrossing')
 assert.equal(await dives.count(),0)
 await go('retryPort','resetCrossing');await snap('replay')
 assert.equal((await read()).voyage.homeward.ports[0]?.run,undefined)
 console.log('PASS stable direct prediction, resume, cancel, real retry')
 for(const [id,caption,key] of [['2-1-0','再1招','echo'],['2-1-2','雾散','finish'],['3-6-2','机关','lock']]){
   await load(marks.get(id));await snap(key+'-move')
   await hit('light')
   assert.match(await aria('changeCast'),new RegExp(caption))
   await snap(key+'-quiz')
   const initial=await read()
   await hit('changeCast');await snap(key+'-pick')
   await hit('cancelCast');assert.deepEqual(await read(),initial)
   await t.reload()
   assert.match(await aria('changeCast'),new RegExp(caption))
   await hit('original');await snap(key+'-zoom');await resize(568,320);await snap(key+'-wide');await hit('back');await resize(390,844)
   const i=(await read()).activity.issued
   await solveIssued(hit,question(i.item),i);await snap(key+'-result')
   const m=present(await read())
   if(key==='echo')assert.ok(m.echo)
   if(key==='finish')assert.equal(m.phase,'won')
   if(key==='lock')assert.ok(m.lighting)
 }
 await load(marks.get('4-3-0'));await snap('coast')
 await load(album);await go('arcade','games-2');await snap('locks')
 console.log('PASS projections, cancel changes, rotate, reload, solve and real result')
}
await t.close()
}finally{await b.close()}
