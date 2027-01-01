// Build the personal edition, then run the touch journey in V0.99.10 with --save-states.
// Only isolated browser origins are used.
// Fresh-save captures supplement the full journeys with alternate and interrupted inputs.
import {readFileSync,mkdirSync} from 'node:fs'
import assert from 'node:assert/strict'
import {launch} from './browser.mjs'
import {island} from './v031-play.mjs'
import {solveIssued} from './answer-ui.mjs'
import {question} from '../src/domain/content.ts'
import {album} from './v025-fixtures.mjs'
import {crowns,travel} from './v069-fixtures.mjs'
import {play} from './seas-fixtures.mjs'
import {drift} from '../src/domain/lanterns.ts'
import {board,fire} from '../src/domain/homeward.ts'
import {dockPreview} from '../src/ui/lampNight.ts'
if(!process.argv.includes('--visual10'))process.argv.push('--visual10')
// v025 fixtures already install the packaged library.
const base=process.argv.includes('--visual12')?'artifacts/v09912/':process.argv.includes('--visual11')?'artifacts/v09911/':'artifacts/v09910/'
const state=(id,route='touch-fast')=>JSON.parse(readFileSync(base+route+'/before-'+id+'.json','utf8'))
const b=await launch(),only=process.argv.find(s=>s.startsWith('--only='))?.slice(7)
const run=k=>!only||only.includes(k)
try{
 if(run('a')){
  const {p,load,hit,read,btn,go,snap,reload,close}=await island(b,390,844,'island',true)
  p.useTouch=true
  await load()
  await go('start','adopt-F02')
  p.manualPlot=true
  await hit('keep-book')
  for(let k=0;k<4;k++){await snap('intro-'+k);await hit('plot-next-start-'+k)}
  p.manualPlot=false
  if(await btn('land').count())await hit('land')
  await snap('wick')
  await hit('charge')
  const i=(await read()).activity.issued
  await snap('question')
  await solveIssued(hit,question(i.item),i)
  await snap('lit')
  await hit('light',720);await snap('first')
  await hit('guard',620);await snap('burst')
  await hit('burst',875);await snap('rescue')
  await hit('invite');await snap('offer')
  const before=await read();await hit('pet-rock');assert.deepEqual(await read(),before)
  await hit('pet-ring');await snap('tow')
  const cast=await read();await reload();assert.deepEqual((await read()).activity,cast.activity)
  if(!await btn('pet-cast').count())await hit('friend')
  await hit('pet-cast',910);await snap('aboard')
  assert.equal((await read()).study.history.length,1)
  console.log('PASS fresh 1-1, one answer, failed gift, rescue, reload and tow')
  await close()
 }
 if(run('b')){
  const {p,go,load,hit,read,snap,btn,close}=await island(b,390,844,'mechanisms',true)
  p.useTouch=true
  for(const [key,action] of [['1-2','secure-rope'],['1-3','lift-leaf'],['1-4','secure-bubble'],['1-5','secure-bell'],['1-6','secure-anchor']]){
    const v=state(key+'-'+action)
    await load(v);await snap(key+'-before')
    await hit(action,740);await snap(key+'-after')
    assert.equal((await read()).study.history.length,v.study.history.length)
  }
  await load(state('1-1-sail-1-2'))
  await go('sail-1-2');await snap('broken')
  await hit('charge');await snap('pair')
  const original=await read()
  await hit('pair-0');await snap('matched')
  assert.deepEqual(await read(),original)
  for(const [width,height] of [[320,568],[568,320],[844,390],[390,844]]){
    await p.setViewportSize({width,height});await p.waitForTimeout(340);await snap('pair-'+width)
  }
  const answer=await read()
  await go('option-B','light','light','charge');await snap('second-question')
  await load(state('1-6-secure-anchor'))
  p.manualPlot=true
  await hit('secure-anchor',850)
  await snap('taut')
  await hit('plot-next-fork-0')
  await snap('paths')
  const same=await read()
  for(const [width,height] of [[320,568],[568,320],[844,390],[1366,768]]){
    await p.setViewportSize({width,height});await p.waitForTimeout(360);await snap('paths-'+width)
  }
  await hit('plot-prev');await hit('plot-next-fork-0');assert.deepEqual(await read(),same)
  assert.ok(answer.activity.issued)
  console.log('PASS six object states, 4 viewports, next/back keeps saved choices')
  await close()
 }
 if(run('c')){
  const {p,load,go,hit,btn,read,snap,reload,close}=await island(b,390,844,'signals',true)
  const find=async s=>p.locator('[data-action^="'+s+'"]:enabled').first().getAttribute('data-action',{timeout:3300})
  await load(album);await go('go-homeward','port-0')
  const id=await find('weigh-assist-'),before=await read()
  await go(id,'testWave-1-2');await snap('try')
  await hit('foldWave');assert.deepEqual(await read(),before)
  await go(id,'testWave-1-2','takeWave-1-0');await snap('real')
  const step=await read(),r=step.voyage.homeward.ports[0].run
  const [f,j]=id.split('-').slice(-2).map(Number)
  assert.deepEqual(board(0,r),fire(board(0,{...r,log:''}),f,j,0))
  assert.equal(r.log.length,3);assert.deepEqual(step.study,before.study)
  const follow=await find('continueWave-')
  const lane=Number(follow.split('-').at(-1))
  for(const [width,height] of [[320,568],[568,320],[844,390],[390,844]]){
    await p.setViewportSize({width,height});await p.waitForTimeout(340);await snap('cross-'+width)
    assert.ok((await btn(follow).getAttribute('aria-label')).includes(['接左','接中','接右'][lane]))
  }
  await hit(follow,555)
  assert.equal((await read()).voyage.homeward.ports[0].run.log.length,6)
  console.log('PASS two-step prediction, cancel, real first move, directional follow-up',lane)
  const w=play(crowns())
  travel(w,0,'F03','012',0)
  const row=w.state.voyage.lanterns.live,port=dockPreview(row,3)
  assert.ok(port);assert.equal(port.full,false)
  await load(w.state)
  await hit('arcade');if(!await btn('lampNight').count())await hit('games-0')
  await hit('lampNight');await snap('missing')
  assert.ok((await btn('gate-0-0-012-3').getAttribute('aria-label')).includes('尚未'))
  await p.setViewportSize({width:568,height:320});await p.waitForTimeout(400);await snap('missing-side')
  await p.setViewportSize({width:390,height:844});await p.waitForTimeout(400)
  await hit('gate-0-0-012-3',550);await snap('early')
  assert.equal(drift({...row,path:row.path+'3'}).total,port.count+Number(port.assisted))
  console.log('PASS unfinished festival dock stays a real exit',port)
  const g=play(crowns())
  travel(g,0,'F03','512',0)
  await load(g.state);await hit('arcade');if(!await btn('lampNight').count())await hit('games-0')
  await hit('lampNight')
  assert.ok((await btn('gate-0-0-512-3').getAttribute('aria-label')).includes('达成目标'))
  await snap('ready')
  await hit('gate-0-0-512-3',650);await snap('perfect')
  assert.equal((await read()).voyage.lanterns.night.album['F03-0'],'5123')
  await close()
 }
 if(run('d')){
  const {p,load,hit,read,snap,close}=await island(b,390,844,'motion',false)
  p.manualPlot=true
  await load(state('1-6-secure-anchor'));await snap('before')
  const root=base+'motion/'
  mkdirSync(root,{recursive:true})
  await hit('secure-anchor',16)
  const start=Date.now(),times=[]
  for(let n=0;n<16;n++){
    const wait=start+100*n-Date.now()
    if(wait>0)await p.waitForTimeout(wait)
    times.push(Date.now()-start)
    await p.screenshot({path:root+'frame-'+n+'.png',clip:{x:0,y:220,width:390,height:280},scale:'css'})
  }
  await snap('after')
  await hit('plot-next-fork-0',860);await snap('choice')
  console.log('PASS motion enabled, anchor transfer(ms)',times.join(','))
  await close()
 }
 if(run('e')){
  // Re-enter the new journey just before accepting a guest. Spend both bolts
  // bracing the post, then compare both anchor choices with the same inputs.
  const {p,load,read,hit,btn,snap,close}=await island(b,390,844,'forkcheck',true)
  await load(state('1-6-landGuest'))
  await hit('landGuest',450)
  for(const id of ['light','light','burst']){
    if(await btn('charge').count()){
      await hit('charge')
      const i=(await read()).activity.issued
      await solveIssued(hit,question(i.item),i)
    }
    await hit(id,600)
  }
  const v=await read()
  assert.equal(v.activity.energy,0)
  p.manualPlot=true
  for(const which of ['lift','steady']){
    await load(v)
    await snap('before-'+which)
    await hit(which+'-anchor',700)
    await hit('plot-next-fork-0')
    await snap('paths-'+which)
    await hit('plot-next-fork-1',520)
    await snap('locked-'+which)
    const prev=await read()
    assert.equal(prev.activity.energy,Number(which==='steady'))
    assert.equal(await p.locator('[data-action="burst"]:enabled').count(),0)
    await p.touchscreen.tap(292,758)
    await p.waitForTimeout(250)
    assert.deepEqual(await read(),prev)
    await hit('light',550)
    const escorted=await read()
    assert.equal(escorted.activity.turns.at(-1).rescue.route,'escort')
    assert.deepEqual(escorted.study,v.study)
  }
  console.log('PASS both low-charge exits, 0/2 and 1/2 block fast, allow escort, no extra question')
  await close()
 }
}finally{await b.close()}
