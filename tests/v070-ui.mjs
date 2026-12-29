import assert from 'node:assert/strict'
import {existsSync} from 'node:fs'
import {resolve} from 'node:path'
import {launch} from './browser.mjs'
import {island} from './v031-play.mjs'
import {album} from './v025-fixtures.mjs'
import {play} from './seas-fixtures.mjs'
import {completeAlbum,routes,openingGame} from './v070-fixtures.mjs'
import {board,surge} from '../src/domain/homeward.ts'
import {openings} from '../src/domain/firstWatch.ts'
import {starDuo} from '../src/domain/currentCharts.ts'
import {ringCourse} from '../src/domain/ringWaters.ts'
import {relayScore} from '../src/domain/lanterns.ts'

const br=await launch()
try{
 const {p,go,load,read,hit,btn,snap,close,reload}=await island(br,390,844,'features70',true)
 const act=async prefix=>p.locator('[data-action^="'+prefix+'"]:enabled').first().getAttribute('data-action',{timeout:3200})
 const matrix=async name=>{
  for(const [width,height] of [[320,568],[640,294],[844,390],[1366,768],[390,844]]){
   await p.setViewportSize({width,height})
   await p.waitForTimeout(330)
   await snap(name+'-'+width)
   const boxes=await p.locator('button[data-action]:enabled').evaluateAll(nodes=>nodes.map(n=>[n.dataset.action,n.getBoundingClientRect().toJSON()]))
   for(let i=0;i<boxes.length;i++){
    const [key,a]=boxes[i]
    if(!/^(bring-|stage-|trace-|order-|lead70-|gate-|baton-|launchRing|newTide|bestTide|nextTrace)/.test(key))continue
    assert.ok(a.width>=36&&a.height>=36,JSON.stringify([width,name,key,a.width,a.height]))
    for(const [other,b] of boxes)if(key!==other){
     const x=Math.min(a.right,b.right)-Math.max(a.x,b.x),y=Math.min(a.bottom,b.bottom)-Math.max(a.y,b.y)
     assert.ok(x<1||y<1,JSON.stringify([width,name,key,other,x,y]))
    }
   }
  }
 }
 const s=completeAlbum(),prior=resolve('dist/雾海灯塔队-V0.69.0.html')
 if(existsSync(prior)){
   await load(s,prior);await go('arcade','lampNight','ringBook')
   assert.equal(await btn('relayBook').count(),0)
   await reload()
 }else await load(s)
 await go('arcade','lampNight','ringBook','relayBook')
 await matrix('pick')
 await go('order-1','launchRing')
 const wrong=routes('F01',6)[0]
 for(let i=0;i<wrong.length;i++)await hit('gate-6-0-'+wrong.slice(0,i)+'-'+parseInt(wrong[i],12),335)
 assert.equal((await read()).voyage.lanterns.relay.rows.length,0)
 await matrix('miss')
 await go('nightShelf','order-0','launchRing')
 await matrix('star')
 assert.equal((await read()).voyage.lanterns.live.card,6)
 const step=async(k,path,i)=>hit('gate-'+k+'-'+k%3+'-'+path.slice(0,i)+'-'+parseInt(path[i],12),325)
 const path=routes('F01',6)[0],ring=path.indexOf(ringCourse('F01',6).buoy.toString(12))
 for(let i=0;i<=ring;i++)await step(6,path,i)
 const old=await read()
 await snap('change')
 await reload();await go('arcade','lampNight')
 assert.deepEqual((await read()).voyage.lanterns,old.voyage.lanterns)
 await hit('moorBack-'+path.slice(0,ring+1))
 await snap('undo')
 for(let i=ring;i<path.length-1;i++)await step(6,path,i)
 const pending=await read()
 await p.evaluate(()=>{
   const put=IDBObjectStore.prototype.put
   IDBObjectStore.prototype.put=function(){IDBObjectStore.prototype.put=put;throw new DOMException('No space','QuotaExceededError')}
 })
 await step(6,path,path.length-1)
 await btn('retry').waitFor({state:'visible',timeout:3800})
 assert.deepEqual(await read(),pending)
 assert.equal(await btn('nightShelf').count(),0)
 await hit('retry',560)
 assert.equal((await read()).rev,pending.rev+1)
 await snap('first')
 await hit('ringAgain')
 for(const k of [7,8]){
   const text=routes(starDuo(k)[1],k)[0]
   assert.equal(await btn('newTide').count(),0)
   await go('order-1','launchRing')
   for(let i=0;i<text.length;i++)await step(k,text,i)
   await hit('ringAgain')
 }
 const end=await read()
 assert.deepEqual(end.growth,s.growth)
 assert.deepEqual(end.study,s.study)
 const best=end.voyage.lanterns.relay.best
 assert.deepEqual(relayScore(best),{golds:3,extra:0})
 await matrix('trophies')
 await hit('bestTide')
 await matrix('record')
 await go('nextTrace','trace-2','leaveTrace')
 assert.deepEqual(await read(),end)
 await hit('newTide')
 await reload()
 await go('arcade','lampNight','ringBook','relayBook')
 await snap('next')
 const resumed=await read()
 assert.equal(resumed.voyage.lanterns.relay.page,1)
 assert.deepEqual(resumed.voyage.lanterns.relay.best,best)
 await go('bestTide','nextTrace','leaveAlbum','launchRing')
 assert.equal((await read()).voyage.lanterns.live.card,9)
 console.log('PASS T152: 0.69 album, undo and restore across ring, quota retry, 3 legs, records and next page')
 const g=play(album)
 g.act('expedition',{key:'helmCast',family:'F01',action:0,area:0,option:'00'})
 await load(g.state);await go('go-homeward','port-0')
 await matrix('helm')
 assert.equal(await p.locator('[data-action^="crystal-"]:enabled').count(),0)
 const switchTo=await act('bring-')
 await hit(switchTo)
 await snap('manual')
 const j=surge(board(0,g.state.voyage.homeward.ports[0].run))
 await hit('crystal-1-'+j,490)
 const run=(await read()).voyage.homeward.ports[0].run
 assert.equal(run.log[3],switchTo.slice(6))
 assert.notEqual(run.log[0],run.log[3])
 await load(g.state);await go('go-homeward','port-0')
 await hit(await act('baton-'),520)
 assert.equal((await read()).voyage.homeward.ports[0].run.log.length,6)
 console.log('PASS T151: reload during change, manual and suggested crew')
 for(const node of ['1-3','1-4','3-4']){
   const state=openingGame(node).state
   const plans=openings(state.activity)
   await load(state)
   await matrix('opening-'+node)
   const card=plans[1]
   await hit(card.id,470)
   const a=(await read()).activity
   assert.equal(a.active,card.lead)
   assert.equal(a.issued?.skill??a.turns[0].skill,card.skill)
   await reload()
   assert.deepEqual((await read()).activity,a)
 }
 await close()
 console.log('PASS T150: opening and recovery in all 5 viewports')
}finally{await br.close()}
