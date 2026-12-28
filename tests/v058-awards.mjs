// Reach the last award by playing 32 legitimate rounds, then use browser
// inputs on the final two-wave harbour. Never write a user's save.
import assert from 'node:assert/strict'
import {launch} from './browser.mjs'
import {island} from './v031-play.mjs'
import {champ} from './v025-fixtures.mjs'
import {play} from './seas-fixtures.mjs'
import {goldRun} from './v060-pilot.mjs'
import {keepsakes} from '../src/domain/tides.ts'
import {familyId} from '../src/domain/homeward.ts'
const g=play(champ)
for(let n=0;n<3;n++)for(let i=0;i<11;i++){
  if(n===2&&i===10)break
  const q=i*27+n,{log}=goldRun(q)
  for(let k=0;k<log.length;k+=2)g.act('tide',{key:'strike',area:i,attempt:q,action:k/2,family:familyId(+log[k]),option:log[k+1]})
}
g.act('tide',{key:'wake',area:0})
g.reload()
assert.equal(keepsakes(g.state).gold,32)
const browser=await launch()
try{
 const {hit,load,read,snap,reload,close}=await island(browser,390,844,'last',false)
 await load(g.state)
 await hit('go-homeward');await hit('coatRoom');await hit('chartTides')
 await snap('before')
 await hit('ride-10')
 const {log}=goldRun(272)
 for(let n=0;n<log.length;n+=2){
   await hit('rider-'+log[n])
   await hit(['strike',272,n/2,log[n],log[n+1]].join('-'),360)
 }
 await snap('reward')
 const s=await read()
 assert.equal(keepsakes(s).unlock,4)
 assert.equal(keepsakes(s).wake,0)
 await hit('wearNew');await snap('worn')
 await reload()
 assert.equal(keepsakes(await read()).wake,3)
 await hit('go-homeward');await hit('coatRoom');await snap('aurora')
 await hit('stream-2');await snap('feather')
 await hit('stream-3');await hit('chartTides');await snap('trophies')
 assert.equal(keepsakes(await read()).gold,33)
 await hit('ride-10');await snap('after')
 await close()
 console.log('PASS 33 gold, two rewards, keep preferred, wear new, reload, switch back and revisit')
}finally{await browser.close()}
