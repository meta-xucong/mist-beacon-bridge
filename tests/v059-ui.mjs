import assert from 'node:assert/strict'
import {resolve} from 'node:path'
import {writeFileSync} from 'node:fs'
import {launch} from './browser.mjs'
import {island,current} from './v031-play.mjs'
import {startAt,voyage} from './v059-pilot.mjs'
import {solve} from './v058-pilot.mjs'
import {course,keepsakes} from '../src/domain/tides.ts'
import {wardrobe,dressed} from '../src/domain/outfits.ts'
import {codeOf} from '../src/domain/homeward.ts'

const page=process.argv.includes('--account-page')?resolve('dist/account-game.html'):current
const dims=[[390,844],[320,568],[844,390],[568,320],[771,221],[1366,768]]
const browser=await launch()
const coverage=[]
try{
 const {p,snap,hit,read,load,close,reload}=await island(browser,390,844,'orbit',false)
 async function check(id,sizes=dims){
   for(const [width,height] of sizes){
     await p.setViewportSize({width,height})
     await p.waitForTimeout(250)
     await snap(id+'-'+width)
     const list=await p.locator('button[data-action]:enabled').evaluateAll(bs=>bs.map(b=>[b.dataset.action,b.getBoundingClientRect().toJSON()]))
     for(const [n,[a,x]] of list.entries()){
       assert.ok(x.width>0&&x.height>0)
       for(const [b,y] of list.slice(n+1)){
         assert.ok(Math.min(x.right,y.right)-Math.max(x.left,y.left)<=1||
            Math.min(x.bottom,y.bottom)-Math.max(x.top,y.top)<=1,[id,width,a,b].join(' '))
       }
     }
     coverage.push({id,width,height,n:list.length})
   }
   await p.setViewportSize({width:390,height:844});await p.waitForTimeout(300)
 }
 const g=startAt()
 // A genuine 0.58 client plays the first shot of the fourth tide. Keep that
 // same origin and IndexedDB, then upgrade the code and reset it twice.
 const legacy=structuredClone(g.state)
 for(const r of Object.values(legacy.voyage.tides.ports)){
   delete r.last.v
   for(const run of Object.values(r.best))delete run.v
 }
 await load(legacy,resolve('dist/雾海灯塔队-V0.58.0.html'))
 await hit('go-homeward');await hit('coatRoom');await hit('chartTides');await hit('ride-0')
 await hit('rider-1');await hit('strike-3-0-1-0')
 const part=(await read()).voyage.tides
 assert.equal(part.ports[0].live.q,3)
 await reload(page)
 assert.match(await p.title(),process.argv.includes('--v060')?/0\.60\.0/:/0\.59\.0/)
 assert.deepEqual((await read()).voyage.tides,part)
 const enter=async()=>{await hit('go-homeward');await hit('coatRoom');await hit('nightChart')}
 await enter();await check('first')
 await hit('ride-0')
 await hit('redoTide');await hit('resetTide')
 await reload(page)
 await enter();await hit('ride-0')
 await hit('rider-1');await hit('strike-3-0-1-0')
 assert.deepEqual((await read()).voyage.tides,part)
 console.log('PASS played 0.58 in-flight q3 → current same origin, reset, continue')
 const flag=wardrobe.find(v=>v.slot===0&&v.area===3).id
 g.act('shop')
 if(!g.state.growth.purchased.includes(flag))g.act('buy',{key:flag})
 if(!dressed(g.state).includes(flag))g.act('equip',{key:flag})
 assert.ok(dressed(g.state).includes(flag))
 g.act('harbor')
 for(let n=0;n<8;n++)voyage(g,n)
 await load(g.state,page)
 await enter();await check('eight')
 const chart=s=>keepsakes(s).stars
 const expected=chart(g.state).chase
 for(let n=0;n<3;n++){
   const s=await read(),c=chart(s),i=c.gates[0].i,f=expected[n],q=course(i,s.voyage.tides.ports[i]).q
   if(n===2)await check('fork')
   await hit('ride-'+i)
   if(f!==codeOf(s.growth.squad[0]))await hit('rider-'+f)
   const {log}=solve(q,'surf',[f])
   for(let k=0;k<log.length;k+=2){
     await hit(['strike',q,k/2,f,log[k+1]].join('-'),310)
     if(!(n+k)){
       await check('closer')
       const mid=(await read()).voyage.tides
       await reload(page)
       assert.deepEqual((await read()).voyage.tides,mid)
       await enter();await hit('ride-'+i)
     }
   }
   const r=chart(await read())
   if(n<2)assert.equal(r.route.lights[n].finisher,f)
   if(n===2){assert.deepEqual(r.comet,expected);await check('reward')}
   await hit('nightChart')
 }
 await hit('pattern-5');await check('pin')
 assert.equal(chart(await read()).wear,5)
 await hit('pattern-8');await hit('pattern-9')
 assert.equal(chart(await read()).worn,undefined)
 await hit('pattern-8')
 await reload(page)
 assert.deepEqual(chart(await read()).comet,expected)
 await enter();await snap('return')
 await hit('back');await hit('back');await hit('close')
 await snap('home')
 await close()
 writeFileSync(process.argv.includes('--v060')?'artifacts/v060/orbit/coverage.json':'artifacts/v059/orbit/coverage.json',JSON.stringify(coverage,null,2))
 console.log('PASS 8 shapes, finale with 3 specific pets, 2 boss waves, equip + latest + hide + reload; layout count',coverage.length)
}finally{await browser.close()}
