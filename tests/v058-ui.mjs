import assert from 'node:assert/strict'
import {resolve} from 'node:path'
import {launch} from './browser.mjs'
import {island} from './v031-play.mjs'
import {champ,album} from './v025-fixtures.mjs'
import {keepsakes,tide,course,grade} from '../src/domain/tides.ts'
import {goldRun} from './v060-pilot.mjs'
import {solve} from './v058-pilot.mjs'
import {writeFileSync} from 'node:fs'
const current=process.argv.includes('--v060')
const browser=await launch()
const rows=[]
try{
 const {p,read,hit,btn,load,reload,snap,close}=await island(browser,390,844,current?'base':'checks',true)
 const dims=[[390,844],[844,390],[320,568],[568,320],[1366,768],[771,221]]
 async function resize(w,h){await p.setViewportSize({width:w,height:h});await p.waitForTimeout(220)}
 async function shots(key,sizes=dims){
   for(const [w,h] of sizes){
     await resize(w,h)
     await snap(key+'-'+w)
     const list=await p.locator('button[data-action]:enabled').evaluateAll(bs=>bs.map(b=>[b.dataset.action,b.getBoundingClientRect().toJSON()]))
     assert.ok(list.length,key)
     for(let i=0;i<list.length;i++){
       const [a,x]=list[i]
       for(const [b,y] of list.slice(i+1)){
         const dx=Math.min(x.right,y.right)-Math.max(x.left,y.left),dy=Math.min(x.bottom,y.bottom)-Math.max(x.top,y.top)
         assert.ok(dx<=1||dy<=1,JSON.stringify({key,w,h,a,b,dx,dy}))
       }
     }
     rows.push({key,w,h,n:list.length})
   }
   await resize(390,844)
 }
 await load(champ,resolve('dist/雾海灯塔队-V0.57.0.html'))
 const v57=await read()
 await reload()
 assert.deepEqual((await read()).voyage.homeward,v57.voyage.homeward)
 assert.match(await p.title(),current?/0\.60\.0/:process.argv.includes('--v059')?/0\.59\.0/:/0\.58\.0/)
 console.log('PASS V0.57 →',await p.title(),keepsakes(await read()).badge)
 await hit('go-homeward');await shots('map')
 await hit('coatRoom');await shots('coat')
 await hit('coat-2');await hit('stream-3');await snap('preview')
 assert.equal((await read()).voyage.tides.badge,2)
 await hit('chartTides');await shots('list')
 await hit('ride-0');await shots('live')
 const r=current?goldRun(0):solve(0)
 for(let n=0;n<r.log.length;n+=2){
   const f=r.log[n]
   await hit('rider-'+f)
   await hit('strike-0-'+n/2+'-'+f+'-'+r.log[n+1])
   if(!n){
     await shots('after',dims.slice(0,2))
     await hit('redoTide');await snap('reset');await hit('stayTide')
     const midway=await read()
     await reload()
     assert.deepEqual((await read()).voyage.tides,midway.voyage.tides)
     await hit('go-homeward');await hit('coatRoom');await hit('ride-0')
   }
 }
 const first=await read()
 assert.equal(grade(tide(0,first.voyage.tides.ports[0].last)),3)
 assert.equal(keepsakes(first).wake,0)
 await shots('finish')
 await hit('ride-0')
 await snap('changed')
 const live=course(0,first.voyage.tides.ports[0])
 assert.equal(live.q,1)
 await hit('rider-2');await hit('strike-1-0-2-0')
 await hit('redoTide');await hit('resetTide')
 assert.deepEqual((await read()).voyage.tides,first.voyage.tides)
 await hit('back')
 if(await btn('chartTides').count())await hit('chartTides')
 await hit('ride-10');await shots('boss',dims.slice(0,2))
 await hit('back')
 if(await btn('ride-10').count())await hit('back')
 await hit('stream-0');await shots('earned',dims.slice(0,2))
 await hit('back');await hit('close')
 await snap('island')
 await hit('shop');await shots('shop',[dims[0],dims[2],dims[4]])
 await hit('coatRoom');await hit('coat-3');await hit('back')
 await reload()
 assert.equal((await read()).voyage.tides.badge,3)
 assert.deepEqual((await read()).study,v57.study)
 await hit('harbor')
 await load(album);await hit('shop');await hit('coatRoom');await snap('locked')
 assert.equal(await btn('chartTides').count(),0)
 await close()
 console.log('PASS legal past save, ship, 11 routes, change, resume, reset, locked, geometry',rows.length)
 writeFileSync(current?'artifacts/v060/base/coverage.json':process.argv.includes('--v059')?'artifacts/v059/checks/coverage.json':'artifacts/v058/checks/coverage.json',JSON.stringify(rows,null,2))
}finally{await browser.close()}
