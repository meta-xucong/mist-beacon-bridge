import {friendly} from './hello.ts'
import fs from 'node:fs'
import assert from 'node:assert/strict'
import {launch,page,tap,errors,personal,shot,status} from './browser.mjs'
import {boardRead} from './voyage-state.mjs'
import {installLibrary,question} from '../src/domain/content.ts'
import {present} from '../src/ui/model.ts'
import {solveIssued} from './answer-ui.mjs'

assert.ok(personal)
installLibrary(JSON.parse(fs.readFileSync('.local-bank/bank.json','utf8')))
const browser=await launch()
const name='ux-v08/'
fs.mkdirSync('artifacts/'+name,{recursive:true})
let p
const read=()=>boardRead(p,'personal-v1/island')
const el=id=>p.locator('[data-action="'+id+'"]')
const snap=id=>shot(p,name+id)
const hit=async(id,ms=310)=>{
  await tap(p,id,ms)
  const issue=await p.locator('button[data-action]:enabled').evaluateAll(bs=>bs.filter(b=>{
    const r=b.getBoundingClientRect()
    return !r.width||r.left<-.1||r.top<-.1||r.right>innerWidth+.1||r.bottom>innerHeight+.1||document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)!==b
  }).map(b=>b.dataset.action))
  assert.deepEqual(issue,[],id+' 后应能看到并点到每个按钮 '+issue)
}
const go=async(...ids)=>{for(const id of ids)await hit(id)}
const reload=async()=>{await p.reload();await p.waitForSelector('#loading',{state:'hidden'});await p.waitForTimeout(360)}
async function fresh(width,height,reduce=true){
  const ctx=await browser.newContext({reducedMotion:reduce?'reduce':'no-preference',hasTouch:true,isMobile:true})
  await ctx.addInitScript(()=>localStorage.setItem('harbor-muted','1'))
  p=await page(ctx,width,height)
  p.useTouch=true
  await go('start','adopt-F02','keep-book')
  return ctx
}
async function correct(){
  const q=question((await read()).activity.issued.item)
  await solveIssued(hit,q,(await read()).activity.issued)
}
const book='math_2a_rjb',old='math_1a_rjb'
const change=async(id)=>go('books','adult-94','readcourse-'+id,'select-'+id)
try{
  console.log('Chrome',browser.version())
  const ctx=await fresh(320,568)
  await snap('01-map')
  await go('books','adult-94')
  await snap('02-shelf')
  assert.equal(await p.locator('[data-action^="readcourse-"]').count(),12)
  await hit('readcourse-'+book)
  await snap('03-preview')
  assert.equal((await read()).voyage.school.library,old)
  await hit('select-'+book)
  assert.equal((await read()).voyage.school.library,book)
  await go('sail-1-1','land','charge')
  assert.equal(question((await read()).activity.issued.item).ref.book,book)
  await snap('04-grade2')
  await go('pause','harbor')
  const locked=await read()
  await go('books','adult-94','readcourse-'+old)
  await snap('05-upcoming')
  await p.evaluate(()=>{
    const put=IDBObjectStore.prototype.put
    IDBObjectStore.prototype.put=function(...args){
      IDBObjectStore.prototype.put=put
      throw new DOMException('No space','QuotaExceededError')
    }
  })
  await hit('select-'+old)
  assert.deepEqual(await read(),locked)
  await snap('06-save-error')
  await hit('retry',390)
  assert.equal((await read()).voyage.school.pending.id,old)
  await reload()
  await snap('07-queued')
  await go('books','adult-94')
  await snap('08-cancel')
  await hit('unqueue')
  assert.equal((await read()).voyage.school.pending,undefined)
  await change(old)
  await go('flagResume')
  assert.deepEqual((await read()).activity,locked.activity)
  await correct()
  for(let j=0;j<10;j++){
    const m=present(await read())
    if(m.phase==='won')break
    if(m.reef.left)await hit(m.reef.hint)
    else {await hit('charge');await correct()}
  }
  assert.equal((await read()).voyage.school.library,book)
  await hit('claim')
  const changed=await read()
  assert.equal(changed.voyage.school.library,old)
  assert.equal(changed.voyage.school.pending,undefined)
  assert.equal(changed.voyage.school.steps[book],2)
  assert.equal(changed.growth.clears.length,1)
  console.log('PASS 四点换书、真实二上题、回港排队、模拟写满回滚、重试、重载、撤销、原题与原册结算')
  await go('hub','go-permit','adult-94','page-1','go-scope')
  const points=changed.selection.points
  for(const pt of points.slice(1))await hit('scope-'+pt)
  assert.ok(await el('scope-'+points[0]).isDisabled())
  await snap('09-scope')
  await go('stageScope','set-rest','close','home')
  assert.equal((await read()).rev,changed.rev)
  await go('books','adult-94','go-family','page-1','go-scope','scope-'+points.at(-1),'stageScope','set-rest','applyPlan')
  assert.equal((await read()).voyage.school.rest,5)
  assert.equal((await read()).selection.points.length,points.length-1)
  await go('hub','go-study')
  await snap('10-study')
  await go('nextPractice','lessonPause')
  const saved=await read()
  await snap('11-bookmark')
  await go('go-confirmEnd','close','back')
  await reload()
  assert.deepEqual((await read()).voyage.school.card,saved.voyage.school.card)
  await go('lessonPause','go-confirmEnd','leaveLesson')
  assert.equal((await read()).voyage.school.card,undefined)
  await go('hub','go-permit','adult-94','manage','reset','adult-83')
  assert.equal(await el('doReset').count(),0)
  await go('adult-73','back')
  assert.equal((await read()).voyage.school.rest,5)
  console.log('PASS 最后主题保护、取消无写入、一次应用、暂存与明确放弃、删除二次验证')
  await ctx.close()

  // Isolate the pre-rework combat path from the family persistence tests.
  if(!process.argv.includes('--family')){
  const play=await fresh(390,844)
  await hit('dest-1-1')
  await snap('00-story')
  await hit('land')
  await snap('12-skill')
  await hit('charge')
  await snap('13-fish')
  const init=await read()
  assert.equal(await p.locator('[data-action^="mark-"]').count(),5)
  const rect=await el('mark-0').boundingBox()
  await hit('mark-0')
  await p.touchscreen.tap(rect.x+rect.width/2,rect.y+rect.height/2)
  assert.equal(await p.locator('[data-action^="mark-"]:disabled').count(),1)
  await go('mark-1','original','back')
  assert.deepEqual(await read(),init)
  const q=question(init.activity.issued.item)
  await hit('option-'+q.choices.find(c=>c.id!==q.answer).id,420)
  await snap('14-correct')
  assert.equal(await p.locator('[data-action^="mark-"]:disabled').count(),2)
  assert.equal((await read()).activity.issued.first,'wrong')
  await hit('hint')
  await snap('14b-hint')
  await go('mark-2','mark-3','mark-4')
  await correct()
  for(let i=1;i<=6;i++){
    if(i!==1)await go('sail-1-'+i,'land')
    for(let j=0;j<20;j++){
      const m=present(await read())
      assert.notEqual(m.phase,'lost')
      if(m.phase==='won'){
        if(m.canInvite){await snap('15-invite');await hit('friend');await friendly(read,hit);if((await read()).activity.issued)await correct();assert.ok((await read()).activity.joined)}
        break
      }
      if(m.reef.ready){
        const done=m.reef.done
        await hit('secure-'+m.reef.ready,425)
        if(m.boss){await reload();assert.equal(present(await read()).reef.done,done+1)}
      }else if(m.canInvite){await hit('friend');await friendly(read,hit);if((await read()).activity.issued)await correct();assert.ok((await read()).activity.joined)}
      else if(m.reef.left)await hit(m.reef.hint)
      else{await hit('charge');await correct()}
    }
    const result=await read()
    assert.equal(result.activity.phase,'won')
    if(i===2){assert.ok(result.activity.joined);await snap('16-joined')}
    await hit('claim')
  }
  const clear=await read()
  assert.equal(clear.voyage.screen,'finish')
  await snap('18-finish')
  await go('crew','evolve-F02')
  await snap('19-transform')
  assert.equal((await read()).growth.families.F02,1)
  await go('grow-F02','crew','harbor','shop','tryOn-flag')
  await snap('20-shop')
  assert.equal((await read()).growth.shells,45)
  await go('harbor','area-1')
  assert.equal((await read()).voyage.area,1)
  assert.equal((await read()).growth.families.F02,2)
  console.log('PASS 静音少动效、鱼重复点和订正、场景交互、邀请、六站通关、进化、试装未扣费、前往第二岛')
  await go('hub','go-atlas','area-0','dest-1-6','land')
  let rested=false
  for(let turn=0;turn<32;turn++){
    const m=present(await read())
    if(m.phase==='lost')break
    if(m.reef.ready)await hit('secure-'+m.reef.ready,450)
    else if(m.reef.left){
      if(m.reef.last==='guard'){
        assert.ok(await el('guard').isDisabled())
        rested=true
      }
      await hit(m.moves?'light':'guard')
    }
    else {await hit('charge');await correct()}
  }
  assert.equal((await read()).activity.phase,'lost')
  assert.ok(rested)
  await snap('22-guard')
  await go('again','charge')
  assert.equal((await read()).activity.issued.skill,'light')
  assert.equal((await read()).growth.shells,45)
  console.log('PASS 连盾疲劳不可点、连续轻击失利、重试点灯与奖励不变')
  await play.close()
  const animated=await fresh(390,844,false)
  await go('hub','go-dispatch','jobs-F','unlock-F02')
  await go('sail-1-1','land','charge','original','back')
  assert.equal((await read()).activity.issued.first,'none')
  await correct();await p.waitForTimeout(800)
  for(let i=0;i<12;i++){
    const m=present(await read())
    if(m.phase==='won')break
    if(m.reef.left)await hit(m.reef.hint,910)
    else {await hit('charge');await correct()}
  }
  await hit('claim')
  await snap('21-flight')
  await go('hub')
  assert.equal(await el('go-weekInfo').isDisabled(),true)
  assert.equal(await el('net-open').count(),0)
  await hit('home')
  assert.equal((await read()).voyage.school.library,old)
  console.log('PASS 开启动效、未开放任务回主线、离线周赛直接回船')
  await animated.close()
  }
  const oldPath='.local-bank/base07/雾海灯塔队-个人题库.html'
  if(fs.existsSync(oldPath)){
    const legacy=await browser.newContext({hasTouch:true,reducedMotion:'reduce',isMobile:true})
    p=await legacy.newPage()
    p.on('pageerror',e=>errors.push(e.message))
    await p.setViewportSize({width:320,height:568});p.useTouch=true
    await p.route('http://legacy.test/**',r=>r.fulfill({path:r.request().url().endsWith('/before')?oldPath:'dist/雾海灯塔队-个人题库.html',contentType:'text/html;charset=utf-8'}))
    const open=async k=>{await p.goto('http://legacy.test/'+k);await p.waitForSelector('#loading',{state:'hidden'});await p.waitForTimeout(310)}
    await open('before')
    for(const id of ['start','adopt-F02','keep-book','hub','go-permit','adult-94','go-scope'])await tap(p,id,360)
    const points=(await read()).selection.points
    for(const pt of points)await tap(p,'scope-'+pt,350)
    assert.equal((await read()).selection.points.length,0)
    await open('now')
    assert.equal((await read()).selection.points.length,0)
    assert.equal(await el('sail-1-1').count(),0)
    await snap('23-empty')
    await go('go-permit','adult-94','restoreRange','applyPlan')
    await reload()
    assert.deepEqual((await read()).selection.points,points)
    await go('sail-1-1','land','charge')
    assert.equal(question((await read()).activity.issued.item).ref.book,old)
    console.log('PASS 真实 V0.7 空范围档保持原限制，成人确认后恢复')
    await legacy.close()
  }
  assert.deepEqual(errors,[])
}catch(e){
  if(p&&!p.isClosed()){
    await snap('failure')
    console.error(await status(p),await p.locator('button').evaluateAll(bs=>bs.map(b=>b.dataset.action)))
  }
  throw e
}finally{await browser.close()}
