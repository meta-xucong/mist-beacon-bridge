import assert from 'node:assert/strict'
import {resolve} from 'node:path'
import {island} from './v031-play.mjs'
import {launch} from './browser.mjs'
import {marks} from './v025-fixtures.mjs'
import {litQuay} from '../src/domain/lanterns.ts'

const browser=await launch()
try{
  const {p,btn,hit,go,read,load,snap,reload,close,fresh,ready,base}=await island(browser,390,844,'upgrade67',true)
  const file=v=>v===71?resolve('dist/account-game.html'):resolve('dist/雾海灯塔队-V0.'+v+'.0.html')
  await load(marks.get('map-2-1'),file(66))
  await go('arcade')
  assert.match(await p.title(),/0\.66\.0/)
  assert.equal(await btn('lampNight').count(),0)
  const old=await read()
  await reload(file(71))
  assert.ok((await p.title()).includes('V'+JSON.parse((await import('node:fs')).readFileSync('package.json','utf8')).version))
  const current=await read()
  assert.deepEqual(current.study,old.study)
  assert.deepEqual(current.growth,old.growth)
  assert.deepEqual(current.voyage,old.voyage)
  await go('arcade','lampNight','oar-F03','pool-0','lightLaunch','paddle-0--5','paddle-0-5-1','paddle-0-51-2')
  const before=await read()
  const second=await fresh()
  await second.goto(base+'app')
  await ready(second)
  await btn('reopen',second).waitFor({state:'visible',timeout:4800})
  await snap('blocked',second)
  assert.equal(await btn('lampNight',second).count(),0)
  assert.equal(await btn('paddle-0-512-3',second).count(),0)
  await second.close()
  await p.evaluate(()=>{
    const put=IDBObjectStore.prototype.put
    IDBObjectStore.prototype.put=function(){
      IDBObjectStore.prototype.put=put
      throw new DOMException('No space','QuotaExceededError')
    }
  })
  await hit('paddle-0-512-3',410)
  await btn('retry').waitFor({state:'visible'})
  assert.deepEqual(await read(),before)
  assert.equal(await btn('nextLight').count(),0)
  await snap('write-error')
  await hit('retry',530)
  const post=await read()
  assert.equal(post.rev,before.rev+1)
  assert.deepEqual(litQuay(post.voyage.lanterns),[true,false])
  assert.equal(post.voyage.lanterns.last.path,'5123')
  assert.equal(await btn('nextLight').count(),1)
  assert.equal(await btn('retry').count(),0)
  await snap('retry')
  await reload(file(71))
  await go('arcade','lampNight','readLights')
  assert.deepEqual((await read()).voyage.lanterns,post.voyage.lanterns)
  assert.deepEqual((await read()).study,old.study)
  assert.deepEqual((await read()).growth,old.growth)
  await close()
  console.log('PASS same-origin V0.66 to current, second tab blocked, no false landing, one retry, reload')
}finally{await browser.close()}
