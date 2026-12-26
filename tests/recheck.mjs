import fs from 'node:fs'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
import {errors,launch,page,personal,shot,tap,url} from './browser.mjs'
import {solve} from './answer-ui.mjs'
import {boardRead} from './voyage-state.mjs'
import {installLibrary,question} from '../src/domain/content.ts'
assert.ok(personal)
installLibrary(JSON.parse(fs.readFileSync('.local-bank/bank.json','utf8')))
const browser=await launch()
console.log('Chrome',browser.version())
const context=()=>browser.newContext({reducedMotion:'reduce',hasTouch:true,isMobile:true})
let p
const read=()=>boardRead(p,'personal-v1/island')
const hit=(id,ms=310)=>tap(p,id,ms)
const go=async(...ids)=>{for(const id of ids)await hit(id)}
const ready=async()=>{await p.waitForSelector('#loading',{state:'hidden'});await p.waitForTimeout(390)}
const reload=async()=>{await p.reload();await ready()}
const snap=name=>shot(p,'v07-'+name)
const card=async()=>question((await read()).voyage.school.card.item)
const finish=async()=>{await solve(hit,await card(),true);await hit('leaveLesson')}
try{
  const fresh=await context()
  p=await page(fresh,320,568)
  p.useTouch=true
  await go('start','adopt-F02','books','adult-94','stage-J','books-P','readcourse-physics_8a_rjb')
  await snap('book')
  await go('placement-physics_8a_rjb')
  await snap('start')
  await go('startAt-19','select-physics_8a_rjb')
  await reload()
  assert.equal((await read()).voyage.school.confirmed,true)
  await snap('physics-map')
  await go('sail-1-1','land','charge')
  const battle=await read(),q=question(battle.activity.issued.item)
  assert.deepEqual([battle.activity.courseStep,q.ref.book,q.ref.rank],[19,'physics_8a_rjb',19])
  await snap('physics')
  await reload()
  assert.deepEqual((await read()).activity,battle.activity)
  await solve(hit,q)
  await hit('light',610)
  assert.equal((await read()).activity.roundsDone,1)
  console.log('PASS',url,q.id,q.prompt,'1-1',q.ref.rank)
  await fresh.close()
  const ctx=await context()
  const epoch=Date.UTC(2026,11,24,4)
  await ctx.clock.install({time:new Date(epoch)})
  const id='Kmath_1a_rjb_2',old='.local-bank/base06/雾海灯塔队-个人题库.html'
  const choose=()=>go('hub','go-study','study-'+id)
  const later=async n=>{await ctx.clock.setSystemTime(new Date(epoch+n*86400000));await reload();await choose()}
  const legacy=fs.existsSync(old)
  p=await ctx.newPage()
  p.useTouch=true
  p.on('pageerror',e=>errors.push(e.message))
  await p.setViewportSize({width:320,height:568})
  await p.route('http://recheck.test/**',r=>r.fulfill({path:resolve(r.request().url().endsWith('/old')?old:'dist/雾海灯塔队-个人题库.html'),contentType:'text/html;charset=utf-8'}))
  await p.goto('http://recheck.test/'+(legacy?'old':'game'));await ready()
  await go('start','adopt-F02')
  if(!legacy)await hit('keep-book')
  await choose()
  for(let i=0;i<4;i++){await hit('learn-practice');await finish()}
  const ids=[]
  for(let j=0;j<6;j++){
    if(j===4&&legacy){
      const prev=await read()
      await p.goto('http://recheck.test/game');await ready()
      assert.deepEqual((await read()).study,prev.study)
      await hit('keep-book');await choose()
      console.log('PASS 从 V0.6 真实四题耗尽档升级，进度与学习历史保留')
    }
    await go('learn-transfer','lessonHint')
    const q=await card()
    ids.push(q.id)
    assert.equal(q.ref.recipe.startsWith('v7'),j>=4)
    await finish()
    await later(j+1)
    await hit('learn-practice');await finish()
  }
  assert.equal(new Set(ids).size,6)
  await snap('exhausted')
  for(let k=0;k<2;k++){
    await hit('learn-transfer')
    const v=(await read()).voyage.school.card
    assert.ok(!v.wasNew&&v.purpose==='verify'&&ids.includes(v.item))
    if(!k)await snap('verify-first')
    await solve(hit,await card(),true)
    const second=await read()
    assert.equal(second.study.stars[id],2)
    assert.equal(second.voyage.school.card.pairStart,v.issue)
    await go('lessonPause','go-confirmEnd','close','back')
    assert.equal((await read()).rev,second.rev)
    await reload()
    assert.deepEqual((await read()).voyage.school.card,second.voyage.school.card)
    if(!k)await snap('verify-second')
    await solve(hit,await card(),true)
    const round=await read()
    assert.equal(round.study.stars[id],k+2)
    assert.equal(round.study.history.filter(row=>row.passed).length,k+1)
    await snap('result-'+k)
    await hit('leaveLesson')
    if(!k)await later(7)
  }
  await reload()
  await go('hub','go-permit','adult-94','go-trends','page-1')
  await snap('report')
  assert.deepEqual(errors,[])
  console.log('PASS 真实触控消耗六道、隔日复验两轮、第二题重载、三星与家庭报告')
} catch(e){
  if(p&&!p.isClosed()){
    console.error(await p.locator('button').evaluateAll(bs=>bs.map(b=>b.dataset.action)))
    await snap('error')
  }
  throw e
} finally{await browser.close()}
