import {island} from './v031-play.mjs'
import {launch} from './browser.mjs'
import {wildJourney} from './v040-route.mjs'
import {poses,fleet,fight,again,stroke} from './v039-crew.mjs'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
const browser=await launch()
try{
  const w=Number(process.argv.find(a=>/^\d+$/.test(a))||320),folder='shore-'+w
  const t=await island(browser,w,w===320?568:w===390?844:768,folder,w===320)
  const {p,go,snap,load,btn,reload,read}=t
  await load(poses.get('map-4-1'))
  await go('go-homeward')
  assert.equal(await btn('wildDoor').count(),0)
  await load(poses.get('map-4-2'))
  await go('crew','findMoreCrew')
  await snap('field')
  await go('wildDoor','wildTab-2')
  await snap('gate')
  assert.equal(await p.locator('[data-action^=wildStep-]').count(),0)
  await go('wildTab-1','close','back','harbor','go-homeward')
  await snap('gate-open')
  const g=fleet()
  fight(g,10,'rush')
  again(g,4);stroke(g,4)
  await load(g.state,resolve('dist/雾海灯塔队-V0.39.html'))
  assert.match(await p.title(),/V0\.39\.0/)
  const old=await read()
  await reload()
  assert.match(await p.title(),/V0\.40\.0/)
  const next=await read()
  for(const key of ['voyage','study','activity','growth','rev'])assert.deepEqual(next[key],old[key])
  console.log('PASS V0.39 → V0.40 mid-boss, gate at 4-1, both entrances')
  await wildJourney({...t,folder:'artifacts/v040/'+folder+'/'})
  await t.close()
}finally{await browser.close()}
