// Open an actual V0.99.3 page in an isolated context. Keep its storage when
// replacing it with V0.99.4. Observe normal-motion and reduced-motion states.
import assert from 'node:assert/strict'
import {resolve} from 'node:path'
import {launch,readScenes} from './browser.mjs'
import {island} from './v031-play.mjs'
import {normal,use} from './v076-fixtures.mjs'
import {watch} from '../src/domain/pennants.ts'
import {champ} from './v025-fixtures.mjs'
import {play} from './seas-fixtures.mjs'
import {travel} from './v069-fixtures.mjs'
const b=await launch()
try{
 const {p,btn,go,load,read,hit,reload,snap,close}=await island(b,390,844,'upgrade',false)
 const old=resolve('dist/雾海灯塔队-V0.99.3.html'),latest=resolve('dist/雾海灯塔队-V0.99.4.html')
 const g=normal('3-2',undefined,'coast993')
 use(g,watch(g.state.activity).light,'light')
 await load(g.state,old);await readScenes(p)
 assert.ok((await p.title()).includes('0.99.3'))
 const before=await read()
 await snap('ice-old')
 await reload(latest);await readScenes(p)
 assert.ok((await p.title()).includes('0.99.4'))
 await snap('ice-now')
 assert.deepEqual(await read(),{...before,writerEpoch:before.writerEpoch+1})
 await hit('light',830)
 const next=await read()
 assert.equal(next.activity.turns.length,2)
 assert.equal(next.study.history.length,before.study.history.length)
 console.log('PASS 3-2 V0.99.3 to V0.99.4, two light strokes, no extra question')
 const fair=async()=>{
   await hit('arcade')
   if(!await btn('lampNight').count())await hit('games-0')
   await hit('lampNight')
 }
 const a=play(champ)
 travel(a,0,'F03','5')
 await load(a.state,old);await fair()
 const water=await read()
 await snap('lake-old')
 await reload(latest);await fair()
 await snap('lake-now')
 assert.deepEqual(await read(),{...water,writerEpoch:water.writerEpoch+1})
 await hit('paddle-0-5-1',45)
 await snap('move')
 await p.setViewportSize({width:844,height:390});await p.waitForTimeout(550)
 await snap('turn')
 await hit('moorBack-51',560)
 assert.deepEqual((await read()).voyage.lanterns,water.voyage.lanterns)
 await p.setViewportSize({width:390,height:844});await p.waitForTimeout(400)
 await go('paddle-0-5-1','paddle-0-51-2','paddle-0-512-3')
 await p.waitForTimeout(820)
 await snap('delivered')
 const out=await read()
 assert.equal(out.voyage.lanterns.last.path,'5123')
 assert.deepEqual(out.study,water.study);assert.deepEqual(out.growth,water.growth)
 await close()
 console.log('PASS old crossing resumed, rotated during animation, undo, three lanterns')
}finally{await b.close()}