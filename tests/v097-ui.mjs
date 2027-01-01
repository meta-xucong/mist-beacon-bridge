import assert from 'node:assert/strict'
import {resolve} from 'node:path'
import {existsSync} from 'node:fs'
import {play} from './seas-fixtures.mjs'
import {initial} from '../src/domain/model.ts'
import {today} from '../src/platform/save.ts'
import {question} from '../src/domain/content.ts'
import {deskValue} from '../src/domain/desks.ts'
import {launch} from './browser.mjs'
import {island,current} from './v031-play.mjs'
import {solveIssued} from './answer-ui.mjs'

// All the preparatory records come from actual play commands in disposable slots.
function reach(book,start,which,part){
 const g=play(initial('island',today()))
 g.act('start');g.act('adopt',{family:'F02'})
 g.act('settings',{key:'chooseBook',point:book,option:start})
 const point='K'+book+'_'+which
 for(let j=0;j<12;j++){
   const transfer=part.startsWith('列车')&&g.state.study.stars[point]===2
   g.act('lesson',{key:transfer?'transfer':'practice',point})
   const i=g.state.voyage.school.card,q=question(i.item)
   if(q.prompt.includes(part))return {state:g.state,q,i}
   g.act('lessonPick',{option:deskValue(q,i,q.answer)})
   g.act('leaveLesson')
 }
 throw Error('Could not reach '+part)
}
const b=await launch()
try{
 {
  const {p,load,go,hit,snap,read,reload,close}=await island(b,390,844,'scheduled')
  const {state,q,i}=reach('math_3a_rjb','13',1,'8时05分')
  await load(state)
  await hit('lessonHint')
  const given=await read()
  const book=async()=>{
    await hit('lessonPause')
    if(p.viewportSize().width>640){
      await snap('bookmark')
      await hit('go-confirmEnd');await snap('confirm')
      await hit('home')
      assert.deepEqual((await read()).voyage.school.card,given.voyage.school.card)
      await hit('lessonPause')
    }
    await go('books','adult-94')
  }
  const reserve=async()=>{
   await book()
   await go('readcourse-math_5a_rjb','placement-math_5a_rjb','startAt-19')
   await snap('choice')
   await hit('select-math_5a_rjb')
   await reload()
   const s=await read()
   assert.equal(s.voyage.school.pending.id,'math_5a_rjb')
   assert.equal(s.voyage.school.library,'math_3a_rjb')
   assert.deepEqual(s.voyage.school.card,given.voyage.school.card)
   assert.deepEqual(s.study.history,given.study.history)
  }
  await reserve()
  await book();await snap('queue')
  await p.setViewportSize({width:844,height:390});await p.waitForTimeout(400);await snap('wide-queue')
  await hit('unqueue')
  assert.equal((await read()).voyage.school.pending,undefined)
  await reserve()
  await solveIssued(hit,q,i,true)
  assert.equal((await read()).voyage.school.library,'math_3a_rjb')
  await hit('leaveLesson')
  const last=await read()
  assert.equal(last.voyage.school.library,'math_5a_rjb')
  assert.equal(last.voyage.school.pending,undefined)
  assert.equal(last.study.history.at(-1).first,'help')
  await go('books','adult-94','go-trends');await snap('other-week')
  assert.equal(await p.locator('button[data-action="reportPractice"]').count(),0)
  await close()
  console.log('PASS held lesson, queue, cancel, retry, own history and book switch after completion')
 }
 const old=resolve('dist/雾海灯塔队-V0.96.0.html')
 for(const [name,book,start,which,part] of [
  ['time','math_3a_rjb','13',1,'8时05分'],['ride','math_3a_rjb','13',1,'列车9时15分'],['walk','math_5a_rjb','19',4,'32米走廊'],
  ['loop','math_5a_rjb','19',4,'周长120米'],['count','math_3a_rjb','13',4,'参观熊猫馆'],
  ['scale','chemistry_9b_rjb','1',3,'pH为']
 ]){
  const {p,load,go,hit,snap,read,reload,close}=await island(b,390,844,'guide')
  const {state,q,i}=reach(book,start,which,part)
  const len=state.study.history.length
  if(name==='time'&&existsSync(old)){
    await load(state,old)
    await go('lessonHint','lessonHint');await snap('prior-method')
    const prev=await read()
    await reload(current)
    assert.equal((await read()).voyage.school.card.item,i.item)
    assert.deepEqual((await read()).study.history,prev.study.history)
    await snap('continued')
  }
  await load(state)
  await snap(name+'-start')
  await hit('lessonHint');await snap(name+'-look')
  await hit('lessonHint');await snap(name+'-method')
  const once=await read()
  assert.equal(once.study.history.length,len+1)
  assert.equal(once.study.history.at(-1).support,2)
  await hit('original');await snap(name+'-zoom');await hit('back')
  await p.setViewportSize({width:844,height:390});await p.waitForTimeout(450)
  await snap(name+'-wide')
  await reload()
  assert.deepEqual((await read()).study.history,once.study.history)
  await hit('lessonHint')
  await snap(name+'-answer')
  await solveIssued(hit,q,i,true)
  const finish=await read()
  assert.equal(finish.study.history.length,len+1)
  assert.equal(finish.study.history.at(-1).support,3)
  assert.equal(finish.study.history.at(-1).first,'help')
  assert.ok(finish.study.history.at(-1).done)
  await hit('leaveLesson')
  await go('books','adult-94','go-trends')
  const s=await read()
  await hit('reportPractice')
  const again=await read()
  assert.equal(again.voyage.school.card.item,i.item)
  assert.deepEqual(s.study.history,again.study.history)
  await solveIssued(hit,q,again.voyage.school.card,true)
  await hit('leaveLesson')
  assert.equal(await p.locator('button[data-action="reportPractice"]').count(),1)
  await snap(name+'-redone')
  if(name==='time'){
    await hit('go-mistakes');await snap('review-help')
    await hit('review-wrong');await snap('review-empty')
    await hit('back')
    await hit('go-report');await snap('review-topic')
    const tag=await p.locator('button[data-action^="tagFor-"]').first().getAttribute('data-action')
    await hit(tag);await snap('review-reason')
  }
  const final=await read()
  assert.equal(final.study.history.length,len+2)
  assert.equal(final.study.history.at(-1).first,'right')
  if(q.kind==='transfer'){
    assert.equal(final.study.history.at(-1).kind,'practice')
    assert.equal(final.study.stars[q.point],finish.study.stars[q.point])
    assert.deepEqual(final.study.transfer[q.point],finish.study.transfer[q.point])
  }
  await close()
  console.log('PASS',name,q.id)
 }
}finally{await b.close()}
