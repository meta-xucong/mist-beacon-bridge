import assert from 'node:assert/strict'
import {island} from './v031-play.mjs'
import {launch} from './browser.mjs'
import {marks,champ} from './v025-fixtures.mjs'
import {arrival,star} from './v067-fixtures.mjs'
import {litQuay,keepsake} from '../src/domain/lanterns.ts'

const browser=await launch()
try{
  const {p,go,btn,load,hit,read,snap,reload,close}=await island(browser,390,844,'festival67',false)
  const resize=async(width,height)=>{await p.setViewportSize({width,height});await p.waitForTimeout(390)}
  async function check(name){
    await snap(name)
    const rows=await p.locator('button[data-action]:enabled').evaluateAll(all=>all.map(b=>[b.dataset.action,b.getBoundingClientRect().toJSON()]))
    for(let i=0;i<rows.length;i++){
      const [a,x]=rows[i]
      for(const [b,y] of rows.slice(i+1)){
        assert.ok(Math.min(x.right,y.right)-Math.max(x.left,y.left)<1||Math.min(x.bottom,y.bottom)-Math.max(x.top,y.top)<1,[name,a,b].join(' '))
      }
    }
  }
  async function matrix(name){
    for(const [w,h] of [[320,568],[640,221],[640,294],[844,390],[1366,768],[390,844]]){
      await resize(w,h)
      await check(name+'-'+w+(h===221?'-short':''))
    }
  }
  async function row(path){
    for(const c of path){
      const v=(await read()).voyage.lanterns.live
      await hit('paddle-'+v.water+'-'+v.path+'-'+parseInt(c,12),345)
    }
  }
  await load(marks.get('map-1-6'))
  await hit('arcade')
  assert.equal(await btn('lampNight').count(),0)
  const s=arrival('fast')
  await load(s)
  assert.match(await p.title(),/0\.73\.0/)
  await hit('arcade')
  await check('entry')
  await go('lampNight','oar-F01','pool-0')
  await check('fast')
  await hit('lightLaunch')
  await check('first')
  await row('0')
  await check('snag')
  await hit('moorBack-0',405)
  await check('undone')
  await hit('moorBack-')
  assert.equal((await read()).voyage.lanterns,undefined)
  await go('oar-F03','lightLaunch')
  await row('01')
  const saved=await read()
  await go('back','back')
  await reload()
  await go('arcade','lampNight')
  assert.deepEqual((await read()).voyage.lanterns,saved.voyage.lanterns)
  await matrix('route')
  await row('23')
  await matrix('tree')
  assert.deepEqual(litQuay((await read()).voyage.lanterns),[true,false])
  await go('nextLight','oar-F01','pool-2','lightLaunch')
  await row('89ab')
  const end=await read()
  assert.deepEqual(end.growth,s.growth)
  assert.deepEqual(end.study,s.study)
  assert.deepEqual(litQuay(end.voyage.lanterns),[true,true])
  await check('both')
  await go('back','back')
  await check('harbor')
  await matrix('map')
  await reload()
  await go('arcade','lampNight','readLights')
  assert.equal((await read()).rev,end.rev)
  await go('lightAgain','lightLaunch')
  assert.equal((await read()).voyage.lanterns.live.water,2)
  await load(arrival('escort'))
  await go('arcade','lampNight')
  await check('escort')
  await load(star(champ))
  await go('arcade','lampNight','oar-F02')
  await matrix('choose')
  await go('pool-0','lightLaunch')
  await row('0123')
  const book=(await read()).voyage.lanterns
  assert.ok(keepsake(book.last).assist)
  await check('assist')
  await close()
  const calm=await island(browser,320,568,'still67',true)
  await calm.load(champ)
  await calm.go('crew','arcade','lampNight','oar-F03','pool-0','lightLaunch')
  await calm.snap('start')
  await calm.go('paddle-0--5','back','close')
  assert.equal((await calm.read()).voyage.screen,'crew')
  await calm.go('arcade','lampNight','paddle-0-5-1','paddle-0-51-2','paddle-0-512-3')
  await calm.snap('end')
  assert.equal(keepsake((await calm.read()).voyage.lanterns.last).caught.length,3)
  await calm.close()
  console.log('PASS T143 browser, two crossings, undo, reload, both destinations, 10 companions, assist')
}finally{await browser.close()}
