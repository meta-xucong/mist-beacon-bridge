import {solveIssued} from './answer-ui.mjs'
import fs from 'node:fs'
import assert from 'node:assert/strict'
import {installLibrary,question} from '../src/domain/content.ts'
import {after} from '../src/domain/study.ts'
installLibrary(JSON.parse(fs.readFileSync('.local-bank/bank.json','utf8')))
import { boardRead } from './voyage-state.mjs'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
process.env.PLAY_URL=pathToFileURL(resolve('dist/雾海灯塔队-个人题库.html')).href
const {errors,launch,page,shot,tap}=await import('./browser.mjs')
const browser=await launch()
console.log('Chrome',browser.version())
try {
 for(const offset of [32,31]) {
  const ctx=await browser.newContext({reducedMotion:'reduce',hasTouch:true,isMobile:true})
  const time=Date.UTC(2026,11,24,4)
  await ctx.clock.install({time:new Date(time)})
  const p=await page(ctx,320,568);p.useTouch=true
  const read=()=>boardRead(p,'personal-v1/island')
  const hit=async(...ids)=>{for(const id of ids)await tap(p,id,350)}
  const answer=async q=>{await solveIssued(id=>hit(id),q,(await read()).voyage.school.card,true);await hit('leaveLesson')}
  const learn=()=>hit('hub','go-study','study-Kmath_1a_rjb_1')
  await hit('start','adopt-F02','keep-book')
  await learn()
  await hit('learn-practice','lessonHint')
  const q=question((await read()).voyage.school.card.item)
  await answer(q)
  const last=await read()
  console.log('day0',last.day,last.study.history.at(-1).first,last.study.mail[q.point].due)
  await ctx.clock.setSystemTime(new Date(time+offset*86400000))
  await p.reload();await p.waitForSelector('#loading',{state:'hidden'});await p.waitForTimeout(350)
  await learn()
  const mail=p.locator('[data-action="learn-mail"]')
  console.log('after offset',offset,'mail enabled',await mail.isEnabled())
  await hit('learn-practice')
  const next=question((await read()).voyage.school.card.item)
  await answer(next)
  const fresh=await read()
  console.log('save',fresh.day,!!fresh.dateHold,'last attempt',fresh.study.history.at(-1).day)
  assert.equal(fresh.study.history.at(-1).day,after(last.day,offset))
  assert.equal(!!fresh.dateHold,offset>31)
  if(offset===32){
    await hit('close','go-mistakes')
    await shot(p,'return-notebook')
    await hit('redo-'+q.id);await answer(q)
    await hit('close','close','go-permit','adult-94','go-calendar')
    await shot(p,'return-calendar')
    await hit('confirmDay')
    assert.ok(!(await read()).dateHold)
    await hit('page-1','go-pace','pace-7','applyPlan')
    assert.equal((await read()).voyage.school.steps.math_1a_rjb,7)
    console.log('PASS 核对日历、回练与选择起点')
  }
  await ctx.close()
 }
 assert.deepEqual(errors,[])
}finally{await browser.close()}
