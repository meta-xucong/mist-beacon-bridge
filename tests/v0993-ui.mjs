// Local browser only. Reopen a cleared port via the original retry command.
import {champ} from './v025-fixtures.mjs'
import {play} from './seas-fixtures.mjs'
import {launch,readScenes} from './browser.mjs'
import {island} from './v031-play.mjs'
import assert from 'node:assert/strict'
const browser=await launch()
try{
 const {p,hit,read,snap,load,close}=await island(browser,390,844,'ports')
 const enabled=async()=>p.locator('[data-action]:enabled').evaluateAll(els=>els.map(b=>b.dataset.action))
 const dims=[[390,844],[320,568],[568,320],[844,390],[1366,768]]
 const series=async(name)=>{
   const original=await read()
   for(const [width,height] of dims){
     await p.setViewportSize({width,height})
     await p.waitForTimeout(240)
     await snap(name+'-'+width)
     const keys=await enabled()
     assert.equal(keys.length,new Set(keys).size)
     assert.ok(!keys.some(s=>s.startsWith('shadow-assist-')))
     if(name==='tools')assert.equal(keys.filter(k=>k.startsWith('relic-')).length,4)
     if(name==='crew')assert.equal(keys.filter(k=>k.startsWith('bring-')).length,10)
     if(name==='normal'||name==='boss')assert.ok(keys.includes('teamTide')&&!keys.some(x=>x.startsWith('bring-')))
   }
   await p.setViewportSize({width:390,height:844})
   await p.waitForTimeout(240)
   assert.deepEqual(await read(),original)
   console.log('OK',name,'five viewports, no writes')
 }
 const start=async i=>{
   const g=play(champ),row=g.state.voyage.homeward.ports[i]
   if(row?.run)g.act('expedition',{key:'retry',area:i,action:row.run.log.length/3})
   await load(g.state)
   await hit('go-homeward')
   if((await enabled()).includes('tideMap'))await hit('tideMap')
   await hit('port-'+i,450)
   await readScenes(p)
   return read()
 }
 let original=await start(10)
 await series('boss')
 await hit('tideKit')
 await series('tools')
 await hit('foldKit')
 await hit('teamTide')
 await series('crew')
 await hit('foldTide')
 await hit('tideKit')
 await hit('relic-2')
 assert.ok((await enabled()).includes('tideKit'))
 await hit('tideKit')
 await hit('relic-2')
 await hit('teamTide')
 await hit('bring-3')
 assert.ok((await enabled()).includes('teamTide'))
 assert.deepEqual(original,await read())
 await hit('tideKit');await hit('relic-1')
 await hit('crystal-0-0',920)
 const saved=await read()
 assert.equal(saved.voyage.homeward.ports[10].run.log,'301')
 console.log('PASS equipped and cancelled, swapped manually, one tool and exactly one committed stroke')
 original=await start(9)
 await series('normal')
 const trials=(await enabled()).filter(k=>k.startsWith('weigh-assist-'))
 assert.ok(trials.length)
 for(const key of trials){
   await hit(key,420)
   await snap('test-'+key)
   await hit('foldWave',310)
   assert.deepEqual(original,await read())
 }
 await hit(trials.at(-1).slice(6),950)
 assert.equal((await read()).voyage.homeward.ports[9].run.log.length,3)
 console.log('PASS',trials.length,'rehearsals reversible, chosen branch fires exactly once')
 await close()
}finally{await browser.close()}
