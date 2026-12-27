import {island} from './v031-play.mjs'
import {launch,readScenes} from './browser.mjs'
import {rematch} from './v039-duel.mjs'
import {poses,fleet} from './v039-crew.mjs'
import assert from 'node:assert/strict'
const s=fleet().state
const browser=await launch()
try{
  const width=Number(process.argv.find(v=>/^\d+$/.test(v))||320),folder='duel-'+width
  const t=await island(browser,width,width===320?568:width===390?844:768,folder,width===320)
  const {go,read,p,hit,snap,btn}=t
  const mid=Array.from(poses.entries()).find(([k,d])=>k.startsWith('3-6-')&&d.activity.turns?.length&&!d.activity.issued&&!d.activity.swapped&&d.activity.party.length>1)
  assert.ok(mid)
  await t.load(mid[1]);await readScenes(p)
  const before=await read()
  await hit('switch')
  await snap('swap')
  if(await btn('swapTry-1').count())await hit('swapTry-1')
  await snap('swap2')
  assert.deepEqual((await read()).activity,before.activity)
  await hit('close')
  if(process.argv.includes('--from-0381')){
    const {resolve}=await import('node:path')
    await t.load(s,resolve('dist/雾海灯塔队-V0.38.1.html'))
    assert.match(await p.title(),/V0\.38\.1/)
    await hit('go-homeward')
    if(!await btn('port-4').count())await hit('rescueMap')
    await go('port-4','retryPort')
    await hit('crystal-0-1',420)
    const old=await read()
    await snap('old')
    await t.reload()
    assert.match(await p.title(),/V0\.(39|40)\.0/)
    const next=await read()
    for(const key of ['voyage','growth','study','activity','rev'])assert.deepEqual(next[key],old[key])
    await hit('go-homeward')
    if(!await btn('port-4').count())await hit('rescueMap')
    await hit('port-4')
    await snap('migrated')
    assert.ok(await btn('duo').count())
    await go('duo','duoMove-11','duoAim-0')
    await hit('duoCast-1',460)
    assert.equal((await read()).voyage.homeward.ports[4].run.log.at(-1),'B')
    console.log('PASS browser V0.38.1 → current in-progress boss, then linked strike')
  }
  await t.load(s)
  const a=await read()
  await rematch({...t,folder:'artifacts/v039/'+folder+'/'})
  assert.deepEqual((await read()).growth,a.growth)
  await t.close()
}finally{await browser.close()}
