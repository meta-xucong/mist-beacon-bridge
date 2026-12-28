// Replay a real, interrupted V0.56 crossing on the same origin in V0.57.
// No production account or local browser profile is used.
import assert from 'node:assert/strict'
import {resolve} from 'node:path'
import {launch} from './browser.mjs'
import {island} from './v031-play.mjs'
import {album} from './v025-fixtures.mjs'
import {board,codeOf,surge} from '../src/domain/homeward.ts'
import {tideChoices} from '../src/ui/portGuide.ts'
const previous=resolve(process.argv.find(a=>a.endsWith('.html'))??'dist/雾海灯塔队-V0.56.0.html')
const browser=await launch()
try{
 for(const k of [0,1]){
   const {p,read,hit,load,reload,close,snap}=await island(browser,390,844,'upgrade'+k)
   await load(album,previous)
   assert.match(await p.title(),/0\.56\.0/)
   await hit('go-homeward');await hit('port-0');await hit('crystal-0-0',420)
   const s=await read(),b=board(0,s.voyage.homeward.ports[0].run)
   const choice=tideChoices(b,b.previous,Object.keys(s.growth.families).map(codeOf))[k]
   await hit(choice.id,475)
   const before=await read()
   const log=before.voyage.homeward.ports[0].run.log
   assert.ok(log.endsWith(k?'n':'m'))
   await snap('v056')
   await reload()
   assert.match(await p.title(),/0\.5[78]\.0/)
   const after=await read()
   assert.deepEqual(after.voyage.homeward,before.voyage.homeward)
   assert.deepEqual(after.growth,before.growth)
   assert.deepEqual(after.study,before.study)
   await hit('go-homeward');await hit('port-0');await snap('v057')
   assert.equal(await p.locator('button[data-action^="baton-"]').count(),0)
   let st=board(0,after.voyage.homeward.ports[0].run)
   while(!st.end){
     await hit('crystal-'+st.step+'-'+surge(st),355)
     st=board(0,(await read()).voyage.homeward.ports[0].run)
   }
   assert.ok(st.won)
   await hit('retryPort',305)
   await hit('crystal-0-0',375)
   assert.equal(await p.locator('button[data-action^="baton-"]').count(),2)
   await hit(await p.locator('button[data-action^="baton-"]').first().getAttribute('data-action'),410)
   const now=await read()
   await reload()
   assert.deepEqual((await read()).voyage.homeward,now.voyage.homeward)
   console.log('PASS V0.56 to V0.57 old fork and new replay',log,now.voyage.homeward.ports[0].run.log)
   await close()
 }
}finally{await browser.close()}
