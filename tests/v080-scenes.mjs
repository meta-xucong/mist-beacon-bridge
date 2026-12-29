import assert from 'node:assert/strict'
import {launch,readScenes} from './browser.mjs'
import {island} from './v031-play.mjs'
import {play} from './seas-fixtures.mjs'
import {readFileSync,readdirSync} from 'node:fs'
const browser=await launch()
try{
 for(const [skip,kind] of [[true,'touch-fast'],[false,'desktop-escort']]){
  const home=process.argv[2]??'artifacts/v080/packaged/final'
  const dir=home+'/'+kind
  const get=pattern=>JSON.parse(readFileSync(dir+'/'+readdirSync(dir).find(s=>pattern.test(s)),'utf8'))
  const {p,hit,snap,btn,read,load,reload,close}=await island(browser,390,844,'routes',skip)
  const restore=async s=>{await load(s);await readScenes(p)}
  const resize=async(width,height)=>{await p.setViewportSize({width,height});await p.waitForTimeout(320)}
  const old=get(/before-1-6-.*-anchor\.json$/)
  const g=play(old)
  g.act('secure',{key:'anchor'})
  await restore(g.state)
  for(const size of [[320,568],[640,294],[844,390],[1366,768],[390,844]]){
   await resize(...size)
   await snap(kind+'-fork-'+size[0])
   for(const id of ['light','burst']){
    const b=await btn(id).boundingBox()
    assert.ok(b&&b.width>35&&b.height>35,id+' '+size)
   }
  }
  const finish=get(/before-1-6-claim\.json$/),choice=finish.voyage.docking.route
  await restore(finish)
  await snap(kind+'-score')
  await hit('claim',510);await readScenes(p)
  await p.waitForTimeout(1560)
  await snap(kind+'-end')
  assert.equal((await read()).voyage.docking.route,choice)
  const paid=await read()
  await p.clock.setFixedTime(new Date(Date.now()+86400000))
  await reload();await readScenes(p);await p.waitForTimeout(1580)
  await snap(kind+'-end-reload')
  assert.equal((await read()).voyage.docking.route,choice)
  const restored=await read()
  assert.deepEqual(restored.growth,paid.growth)
  assert.deepEqual(restored.study.history,paid.study.history)
  assert.deepEqual(restored.voyage.docking,paid.voyage.docking)
  await hit('harbor')
  console.log('PASS',choice,'stored and replayed',kind)
  await close()
 }
}finally{await browser.close()}
