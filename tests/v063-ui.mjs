import assert from 'node:assert/strict'
import {island} from './v031-play.mjs'
import {launch,status} from './browser.mjs'
import {before,final,ninth,mirror,first,fast,duo,fountainStart,newColours} from './v063-fixtures.mjs'
import {keepsakes} from '../src/domain/tides.ts'
import {play} from './seas-fixtures.mjs'
import {voyage} from './v059-pilot.mjs'
const browser=await launch()
try{
 const {p,go,btn,load,hit,read,snap,reload,close}=await island(browser,390,844,'replay63',false)
 const resize=async(width,height)=>{await p.setViewportSize({width,height});await p.waitForTimeout(290)}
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
   for(const [w,h] of [[320,568],[844,390],[1366,768],[390,844]]){
     await resize(w,h)
     await check(name+'-'+w)
   }
 }
 const shots=async(q,log,start=0,stop=log.length)=>{
   for(let n=start;n<stop;n+=2){
     await hit('rider-'+log[n],140)
     await hit(['strike',q,n/2,log[n],log[n+1]].join('-'),230)
   }
 }
 await load(before)
 await go('go-homeward','coatRoom','nightChart','ride-4')
 await shots(final.q,final.log)
 await check('finish')
 await hit('tripShelf')
 await matrix('goals')
 await go('tripSave','tripSave')
 await check('forget')
 await go('tripCancel','tripGoal-1')
 await check('comet')
 await hit('tripGoal-2')
 await check('change')
 await go('tripGoal-0','tripStart','tripTrace')
 await matrix('board')
 await shots(308,mirror[0],0,2)
 await go('tripReset','tripCancel')
 await reload()
 await go('go-homeward','coatRoom','nightChart')
 await check('sky')
 await go('tripShelf','tripStart')
 await check('abandon')
 await go('tripCancel','tripContinue')
 assert.equal((await read()).voyage.tides.journal.run.logs[0],mirror[0].slice(0,2))
 await shots(308,mirror[0],2)
 await check('clear')
 await go('tripNext','tripTrace')
 await shots(317,mirror[1],0,2)
 await check('split')
 await shots(317,mirror[1],2)
 await hit('tripNext')
 await shots(323,mirror[2])
 console.log(await status(p))
 await matrix('record')
 assert.match(await status(p),/新最佳.*1\/3.*15 招.*3\/3.*18 招/)
 const now=await read()
 assert.deepEqual(now.voyage.tides.atlas,ninth.voyage.tides.atlas)
 assert.deepEqual(now.voyage.tides.ports,ninth.voyage.tides.ports)
 assert.deepEqual(now.voyage.tides.journal.pages[8].records[0],mirror)
 await hit('tripInspect-1')
 await matrix('detail')
 for(let k=1;k<6;k++)await hit('tripStep-'+k)
 await check('extra')
 await go('back','back','tripGoal-1','tripStart')
 for(const [n,v] of fast.entries()){
   await shots([308,317,323][n],v)
   if(n<2)await hit('tripNext')
 }
 await check('tie')
 const prev=(await read()).rev
 await go('back','tripGoal-0','tripHistory','tripInspect-2','tripStep-1')
 await check('history-detail')
 await hit('back')
 await check('history')
 await go('tripLeave','tripGoal-2')
 assert.equal((await read()).rev,prev)
 await hit('tripStart')
 for(const [n,v] of duo.entries()){
   await shots([308,317,323][n],v)
   if(n<2)await hit('tripNext')
 }
 await check('triple')
 await hit('back')
 await check('seal')
 await hit('tripNew')
 assert.equal(await btn('tripShelf').count(),1)
 const held=play(now)
 voyage(held,0)
 await load(held.state)
 await go('go-homeward','coatRoom','nightChart','tripShelf')
 await matrix('pin')
 await hit('tripSave')
 await check('replace')
 await go('tripCancel','tripPage-8','tripContinue')
 await check('kept')
 await load(first)
 await go('go-homeward','coatRoom','nightChart','tripShelf')
 await check('early')
 await load(fountainStart())
 await go('go-homeward','coatRoom','nightChart','whaleBook')
 await check('whales')
 await hit('tripDye')
 await check('spray-before')
 assert.match(await status(p),/镜鲸/)
 const preview=(await read()).rev
 await hit('spray-0')
 assert.match(await status(p),/风鲸/)
 await hit('spray-1')
 assert.equal((await read()).rev,preview)
 await hit('tripSaveTint')
 assert.equal(await btn('tripLatest').count(),0)
 assert.equal(await btn('tripWhales').count(),1)
 const dye=newColours(play(await read()))
 await load(dye)
 await go('go-homeward','coatRoom','nightChart','whaleBook','tripDye')
 await matrix('spray')
 const colors=async()=>keepsakes(await read()).stars.sprays[1]
 assert.deepEqual(await colors(),[0,1,2])
 await hit('tripLatest')
 assert.deepEqual(await colors(),[2,1,0])
 await check('latest')
 await go('tripWear','tripSaveTint')
 await check('replace-spray')
 await hit('tripCancel')
 assert.deepEqual(await colors(),[0,1,2])
 await go('tripSaveTint','tripConfirm')
 assert.deepEqual(await colors(),[2,1,0])
 await reload()
 assert.deepEqual(await colors(),[2,1,0])
 await close()
 console.log('PASS 15 → 18, reload, fork, comparison, pin, revisit and first trip')
}finally{await browser.close()}
