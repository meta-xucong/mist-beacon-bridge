// Two new profiles plus independent replays of legal checkpoints, never a user's data.
import assert from 'node:assert/strict'
import {launch,readScenes} from './browser.mjs'
import {island} from './v031-play.mjs'
import {boardRead} from './voyage-state.mjs'
import {play,voyage14} from './seas-fixtures.mjs'
import {letterPending} from '../src/domain/seas.ts'
import {board} from '../src/domain/homeward.ts'

const saved=new Map()
voyage14('F02',true,(k,s)=>saved.set(k,s))
const hitMove=g=>{g.act('attack',{skill:'light'});if(g.state.activity.issued)g.pick()}
const letter=play(saved.get('story-2-6'))
letter.act('land')
while(!letterPending(letter.state.activity)&&letter.state.activity.roundsDone<5)hitMove(letter)
assert.ok(letterPending(letter.state.activity))
const fire=play(saved.get('story-3-6'))
fire.act('land');hitMove(fire);hitMove(fire)
const browser=await launch()
try{
  for(const [w,h] of [[320,568],[390,844],[1366,768]]){
    const reduced=w!==390
    const trial=await island(browser,w,h,'touchcheck-'+w,reduced)
    const {p,load,hit,btn,go,snap}=trial
    await load()
    await hit('profiles')
    await snap('profiles')
    assert.equal(await btn('mode-pinyin').count(),1)
    await go('mode-pinyin','start','adopt-F02')
    const readStar=()=>boardRead(p,'personal-v1/pinyin')
    const before=await readStar()
    await snap('recommend')
    const q=await btn('practiceDemo').boundingBox()
    await hit('practiceDemo',85)
    // Replay the zero-detail, touch-generated event reported by Android on the
    // newly exposed answer, even if this browser would not normally fire one.
    await btn('try-3').evaluate((el,q)=>{
      const e=new MouseEvent('click',{detail:0,clientX:q.x+q.width/2,clientY:q.y+q.height/2,bubbles:true})
      Object.defineProperty(e,'sourceCapabilities',{value:{firesTouchEvents:true}})
      el.dispatchEvent(e)
    },q)
    await p.waitForTimeout(190)
    assert.equal(await p.locator('[data-action^=try-]:enabled').count(),3)
    await snap('waiting-for-player')
    await hit('try-2')
    assert.equal(await btn('try-3').count(),1)
    await btn('try-3').press('Enter')
    await btn('back').waitFor({timeout:3000})
    await hit('back')
    assert.deepEqual(await readStar(),before)
    await hit('keep-book')
    const after=await readStar()
    assert.equal(after.voyage.school.library,'math_1a_rjb')
    assert.equal(after.study.history.length,0)
    await trial.reload()
    assert.equal(await btn('sail-1-1').count(),1)
    await trial.close()
    console.log('PASS',w,'换档、练习、兼容点击、键盘、教材与重载')

    const t=await island(browser,w,h,'controls-'+w,reduced)
    const playPage=t.p
    if(w===1366)playPage.useTouch=false
    for(const [name,op] of [['post','signal'],['bag','carry-letter']]){
      await t.load(letter.state);await readScenes(playPage)
      await t.snap(name+'-choice')
      assert.equal(await playPage.locator('[data-action^=knot-]').count(),0)
      const prior=await t.read()
      await t.hit(op)
      const sent=await t.read()
      assert.equal(sent.rev,prior.rev+1)
      assert.deepEqual(sent.study,prior.study)
      assert.equal(sent.activity.sea[op==='signal'?'signal':'carry'],prior.activity.roundsDone)
      await t.reload();await readScenes(playPage)
      await t.snap(name+'-mirror')
      assert.equal(await t.btn('carry-letter').count(),0)
      assert.equal(await t.btn('signal').count(),0)
      const resumed=await t.read()
      assert.deepEqual(resumed,{...sent,writerEpoch:resumed.writerEpoch})
      await t.hit('knot-中')
      assert.deepEqual(await t.read(),resumed)
      await t.hit('knot-左')
      assert.equal((await t.read()).activity.knots,1)
    }
    await t.load(saved.get('lock-2-6'));await readScenes(playPage)
    assert.equal(await t.btn('carry-letter').count(),0)
    await t.snap('auto-post')
    await t.load(fire.state)
    assert.match(await t.btn('burst').getAttribute('aria-label'),/小艇会掉队/)
    await t.snap('early-fire')
    await t.hit('signal')
    assert.doesNotMatch(await t.btn('burst').getAttribute('aria-label'),/小艇会掉队/)
    await t.snap('reserved')
    await t.load(saved.get('story-4-6'));await readScenes(playPage)
    await t.snap('chart')
    assert.match(await t.btn('land').getAttribute('aria-label'),/轻击接守击接轻击接大招/)
    await t.hit('land-coast')
    await t.go('signal','light')
    assert.equal((await t.read()).activity.sea.coast,true)
    console.log('PASS',w,'家书两种交付、换宠自动交付、误触镜子和刷新、保火、第四塔沿岸')

    await t.load(saved.get('album'))
    await t.go('go-homeward','port-0')
    const current=await t.read()
    const center=async id=>{
      const b=await t.btn(id).boundingBox()
      return [b.x+b.width/2,b.y+b.height/2]
    }
    const hammer=await center('relic-1'),gem=await center('crystal-0-2')
    const mouse=playPage.mouse
    await mouse.move(...hammer);await mouse.down();await mouse.move(4,Math.floor(h/2),{steps:6});await mouse.up()
    await playPage.waitForTimeout(200)
    assert.deepEqual(await t.read(),current)
    await t.snap('rest')
    await mouse.move(...hammer);await mouse.down();await mouse.move(...gem,{steps:7})
    await playPage.waitForTimeout(140)
    assert.deepEqual(await t.read(),current)
    await t.snap('hammer')
    await mouse.up();await playPage.waitForTimeout(550)
    const actual=await t.read()
    const sea=board(0,actual.voyage.homeward.ports[0].run)
    assert.deepEqual([actual.rev-current.rev,sea.step,sea.pearls,sea.hearts,sea.spent],[1,1,1,3,true])
    await t.snap('strike')
    await t.go('retryPort','resetCrossing')
    await t.hit('relic-1')
    await t.snap('tap-hammer')
    await t.hit('crystal-0-2',450)
    assert.deepEqual((await t.read()).voyage.homeward.ports[0].run,actual.voyage.homeward.ports[0].run)
    await t.go('retryPort','resetCrossing')
    for(let n=0;n<14;n++){
      const id=await playPage.locator('button[data-action^=crystal-][aria-label^=拦浪]:enabled').first().getAttribute('data-action',{timeout:4000})
      await t.hit(id,450)
      const route=(await t.read()).voyage.homeward.ports[0].run
      if(board(0,route).end)break
    }
    const end=await t.read()
    await t.snap('comparison')
    await t.go('compareTurn','endReview')
    assert.deepEqual(await t.read(),end)
    await t.hit('retryPort')
    assert.equal(await t.btn('compareTurn').count(),0)
    await t.close()
    console.log('PASS',w,'拖出取消、拖锤与点锤同结果、只消耗一次、对照回看不写档')
  }
}finally{await browser.close()}
