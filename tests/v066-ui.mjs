import assert from 'node:assert/strict'
import {island} from './v031-play.mjs'
import {launch} from './browser.mjs'
import {play} from './seas-fixtures.mjs'
import {voyage} from './v059-pilot.mjs'
import {handoff} from '../src/domain/duet.ts'
import {crowned,tactic,sea,page} from './v066-fixtures.mjs'
import {representatives} from '../src/domain/voyageReplay.ts'
const browser=await launch()
try{
 const {p,go,btn,load,hit,read,snap,reload,close}=await island(browser,390,844,'replay66',false)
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
 const file=crowned(),start=file.state,route=tactic(start),post=page(start).path
 const ship=()=>go('go-homeward','coatRoom','nightChart')
 await load(start)
 assert.match(await p.title(),/0\.67\.0/)
 await ship()
 const rev=(await read()).rev
 await go('tripGallery','back')
 assert.equal(await btn('tripShelf').count(),1)
 await go('tripShelf','tripGoal-1','tripGallery','tripStar-2','back','back')
 assert.equal(await btn('tripStart').getAttribute('aria-label'),'挑战流星 ›')
 await hit('back')
 await go('tripGallery','tripStar-1','back')
 assert.equal((await read()).rev,rev)
 await matrix('stars')
 await go('tripStar-0','tripGoal-3')
 await matrix('choose')
 await hit('tripStart')
 for(const [i,log] of route.entries()){
   const {q}=post[i],link=handoff(q,log)
   for(let step=0;step<log.length/2;step++){
     const actor=log[step*2],lane=log[step*2+1]
     await hit('rider-'+actor)
     const strike=['strike',q,step,actor,lane].join('-')
     if(step+1===link.step){
       console.log('cooperate',i,link,await btn(strike).getAttribute('aria-label'))
       if(i!==1)await matrix('use-'+link.kind)
     }
     await hit(strike)
     if(!i&&!step){
       await reload();await ship();await go('tripShelf','tripContinue')
     }
   }
   await check('done-'+i)
   if(i<2)await hit('tripNext')
 }
 await matrix('compare')
 await go('tripInspect-0')
 const step=handoff(post[0].q,route[0]).step-1
 for(let k=0;k<step;k++)await hit('tripStep-'+(k+1))
 await check('paired')
 await go('back','back')
 await check('linked')
 const saved=await read()
 assert.deepEqual(sea(saved).journal.run.logs,route)
 assert.deepEqual(sea(saved).atlas,sea(start).atlas)
 const later=play(saved)
 voyage(later,0)
 await load(later.state)
 await ship()
 await go('tripShelf','tripSave')
 await matrix('replace')
 await go('tripCancel','tripSave','tripConfirm','tripStart')
 await reload();await ship()
 const keep=representatives(sea(await read()))[0]
 assert.equal(keep.page.lap,8)
 assert.ok(keep.crown&&keep.linked)
 await go('tripGallery')
 await check('kept')
 await go('tripStar-0','tripGoal-3','tripHistory','tripInspect-2')
 await check('saved-route')
 const swapped=(await read()).rev
 await go('back','back','back','back')
 assert.equal(await btn('tripShelf').count(),1)
 assert.equal((await read()).rev,swapped)
 await close()
 console.log('PASS set out, reload mid-duet, 3 ports, both kinds of handoff, old crown, pin replacement, old records on ship')
}finally{await browser.close()}
