import assert from 'node:assert/strict'
import {launch} from './browser.mjs'
import {island} from './v031-play.mjs'
import {play,voyage14} from './seas-fixtures.mjs'
import {question} from '../src/domain/content.ts'
import {solve} from './answer-ui.mjs'
import {present} from '../src/ui/model.ts'

const saved=new Map()
voyage14('F02',true,(k,s)=>saved.set(k,s))
const browser=await launch()
const open=async (w,h,reduce)=>{
  const t=await island(browser,w,h,'proof-'+w,reduce)
  const {hit,read,snap,load,reload,p}=t
  try{
    await load(saved.get('story-1-2'))
    await snap('entry')
    await hit('land')
    await snap('dark')
    await hit('wick-rope')
    await solve(hit,question((await read()).activity.issued.item))
    const lit=await read()
    assert.equal(present(lit).reef.left,2)
    await snap('lit')
    await hit('brace',315)
    await snap('hand')
    await p.waitForTimeout(590)
    await snap('ready')
    assert.equal(present(await read()).reef.ready,'rope')
    await hit('secure-rope',540)
    await snap('pulled')
    assert.equal(present(await read()).reef.left,1)
    await reload()
    assert.equal(present(await read()).reef.done,1)
    await load(lit)
    await hit('light',380);await snap('float')
    await hit('float-rope',450)
    assert.equal(present(await read()).reef.done,1)
    const g=play(saved.get('map-1-3'))
    g.act('mission',{key:'F04'});g.act('land')
    await load(g.state)
    await snap('before')
    await hit('light')
    const item=(await read()).activity.issued.item
    await solve(hit,question(item));await snap('nail')
    await reload()
    await hit('guard',520);await snap('fixed')
    const done=await read()
    assert.equal(done.activity.turns.length,2)
    assert.equal(done.activity.keepsake,true)
    assert.equal(done.study.history.length,g.state.study.history.length+1)
    await hit('claim');await snap('prize')
    console.log('PASS',w,h,reduce?'reduced':'motion','lamp, wave, rope, driftwood, F04 at 1-3 with reload')
  }finally{await t.close()}
}
try{
  await open(320,568,true)
  await open(1280,800,false)
}finally{await browser.close()}
