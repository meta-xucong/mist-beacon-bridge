import assert from 'node:assert/strict'
import {resolve} from 'node:path'
import {writeFileSync,existsSync} from 'node:fs'
import {launch} from './browser.mjs'
import {island,current} from './v031-play.mjs'
import {champ} from './v025-fixtures.mjs'
import {startAt,voyage,sail} from './v059-pilot.mjs'
import {solve} from './v058-pilot.mjs'
import {plan} from './v060-pilot.mjs'
import {course,keepsakes,grade,tide} from '../src/domain/tides.ts'

const page=process.argv.includes('--account-page')?resolve('dist/account-game.html'):current
const old=resolve('dist/雾海灯塔队-V0.59.0.html')
const dims=[[390,844],[320,568],[844,390],[568,320],[771,221],[1366,768]]
const browser=await launch()
const coverage=[]
try{
 const {p,snap,go,hit,read,load,close,reload}=await island(browser,390,844,'checks',false)
 async function check(id,sizes=dims){
   for(const [width,height] of sizes){
     await p.setViewportSize({width,height})
     await p.waitForTimeout(230)
     await snap(id+'-'+width)
     const list=await p.locator('button[data-action]:enabled').evaluateAll(bs=>bs.map(b=>[b.dataset.action,b.getBoundingClientRect().toJSON()]))
     for(const [n,[a,x]] of list.entries()){
       assert.ok(x.width>0&&x.height>0)
       for(const [b,y] of list.slice(n+1))assert.ok(Math.min(x.right,y.right)-Math.max(x.left,y.left)<=1||
         Math.min(x.bottom,y.bottom)-Math.max(x.top,y.top)<=1,[id,width,a,b].join(' '))
     }
     coverage.push({id,width,height,n:list.length})
   }
   await p.setViewportSize({width:390,height:844});await p.waitForTimeout(250)
 }
 const enter=()=>go('go-homeward','coatRoom','chartTides','ride-0')
 const sky=()=>go('go-homeward','coatRoom','nightChart')
 async function shoot(q,log,from=0,to=log.length){
   for(let k=from;k<to;k+=2){
     await hit('rider-'+log[k],175)
     await hit(['strike',q,k/2,log[k],log[k+1]].join('-'),300)
   }
 }
 if(existsSync(old)){
   await load(champ,old)
   assert.match(await p.title(),/0\.59\.0/)
   await enter()
   await shoot(0,'22')
   const live=(await read()).voyage.tides.ports[0].live
   assert.deepEqual(live,{q:0,log:'22'})
   await reload(page)
   await enter()
   await go('redoTide','resetTide')
   await reload(page)
   await enter()
   await shoot(0,'2251')
   const r=(await read()).voyage.tides.ports[0]
   assert.equal(grade(tide(0,r.last)),3)
   assert.equal(course(0,r).v,60)
   console.log('PASS real 0.59 -> '+(process.argv.includes('--v063')?'0.63':process.argv.includes('--v062')?'0.62':process.argv.includes('--v061')?'0.61':'0.60')+', restart and finish under original grade')
 }else console.log('SKIP archived 0.59 binary not present')
 await load(champ,page)
 assert.match(await p.title(),process.argv.includes('--v063')?/0\.63\.0/:process.argv.includes('--v062')?/0\.62\.0/:process.argv.includes('--v061')?/0\.61\.0/:/0\.60\.0/)
 await enter();await hit('rider-2')
 await check('over')
 await shoot(0,'2251')
 assert.equal(keepsakes(await read()).gold,0)
 await check('silver')
 await go('polish-0','back')
 assert.equal((await read()).voyage.tides.ports[0].polish,undefined)
 await hit('ride-0');await check('again',dims.slice(0,2))
 await hit('polish-0')
 await shoot(0,'2251')
 await check('retry',dims.slice(0,2))
 await hit('resetTide')
 await shoot(0,'1012')
 const mid=(await read()).voyage.tides
 await reload(page)
 assert.deepEqual((await read()).voyage.tides,mid)
 await enter();await check('lit')
 await shoot(0,'10128082',4,6)
 await check('closing',dims.slice(0,2))
 await shoot(0,'10128082',6)
 await check('gold')
 const won=await read()
 assert.equal(keepsakes(won).gold,1)
 assert.equal(course(0,won.voyage.tides.ports[0]).q,1)
 assert.deepEqual(won.study,champ.study)
 console.log('PASS overkill, silver, leave, retry, reset, reload, crown and gold')
 const g=startAt()
 voyage(g,5)
 for(const d of [0,1,2]){
   for(let j=0;j<3;j++){
     const c=keepsakes(g.state).stars,{i,goal}=c.gates[d===1?0:d>>j&1],r=course(i,g.state.voyage.tides.ports[i])
     const target=d===1?solve(r.q,'surf',[j]):plan(r.q,undefined,{kind:c.race.kind,goal,budget:1000})??plan(r.q,undefined,{kind:c.race.kind,goal,gold:false,budget:3000})
     assert.ok(target)
     if(j===0||d>0&&j===2){
       await load(g.state,page);await sky()
       await check('hunt-'+d+'-'+j,j?dims:dims.slice(0,2))
       await hit('ride-'+i)
       await shoot(r.q,target.log,0,2)
       await check('rule-'+d+'-'+j,j?dims:dims.slice(0,2))
       await shoot(r.q,target.log,2)
       await check('pearls-'+d+'-'+j,j?dims:dims.slice(0,1))
     }
     sail(g,i,target.log)
     if(j===0||d>0&&j===2)assert.deepEqual((await read()).voyage.tides,g.state.voyage.tides)
   }
   console.log('HARBOUR',keepsakes(g.state).stars.caught)
 }
 await hit('nightChart');await hit('whaleBook')
 await check('friends')
 await hit('escort-2');await snap('twins')
 await hit('escort-3');await snap('hidden')
 await hit('escort-1');await hit('whaleBook')
 await reload(page);await sky()
 assert.equal(keepsakes(await read()).stars.escort,1)
 assert.deepEqual(keepsakes(await read()).stars.sprays[1],[0,1,2])
 await snap('rainbow')
 await go('back','back','close');await snap('harbour')
 await close()
 writeFileSync((process.argv.includes('--v063')?'artifacts/v063/':process.argv.includes('--v062')?'artifacts/v062/':process.argv.includes('--v061')?'artifacts/v061/':'artifacts/v060/')+'checks/coverage.json',JSON.stringify(coverage,null,2))
 console.log('PASS 3 whale types, select, hide, reload and '+coverage.length+' viewport checks')
}finally{await browser.close()}
