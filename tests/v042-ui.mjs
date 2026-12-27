import {island} from './v031-play.mjs'
import {launch} from './browser.mjs'
import {fleet} from './v039-crew.mjs'
import {needsPractice,drills} from '../src/domain/companions.ts'
import {pairJourney} from './v042-route.mjs'
import assert from 'node:assert/strict'
import {resolve} from 'node:path'

const b=await launch()
try{
  const w=Number(process.argv.find(s=>/^\d+$/.test(s))||320)
  const t=await island(b,w,w===320?568:w===390?844:768,'shore-'+w,w===320)
  const g=fleet()
  await t.load(g.state,resolve('dist/雾海灯塔队-V0.41.html'))
  assert.match(await t.p.title(),/V0\.41\.0/)
  const old=await t.read()
  await t.reload()
  assert.match(await t.p.title(),/V0\.42\.0/)
  assert.deepEqual((await t.read()).voyage,old.voyage)
  await t.go('crew')
  assert.equal(await t.btn('pairDoor').count(),0)
  await t.go('evolve-F02','path-guard','grow-F02')
  await t.hit('trySkill',380)
  await t.go('pairTry','back','back','harbor')
  await pairJourney(t)
  if(w===320){
    g.act('crew')
    for(const family of Object.keys(g.state.growth.families)){
      if(needsPractice(g.state,family))for(const key of drills[family])g.act('rehearse',{key,family})
      for(const action of [1,2])g.act('evolve',{key:'aboard',action,family,option:'guard'})
    }
    g.act('harbor')
    await t.load(g.state)
    await t.go('crew','pairDoor','partner-mate')
    const last=t.btn('sailor-9'),cancel=t.btn('cancelPick')
    assert.equal(await t.p.locator('[data-action^="sailor-"]').count(),10)
    const r=await last.boundingBox()
    assert.ok(r.y+r.height<=(await cancel.boundingBox()).y)
    await t.snap('full-picker')
    await t.go('sailor-9','pairSave')
    assert.equal((await t.read()).voyage.homeward.training.active,'9-brave')
    await t.go('partner-mate','sailor-1','pairSave','back','harbor')
    assert.equal((await t.read()).voyage.homeward.training.active,'1-brave')
    console.log('PASS 320 all ten evolved, last choice and reselect')
  }
  assert.deepEqual(t.errors,[])
  await t.close()
}finally{await b.close()}
