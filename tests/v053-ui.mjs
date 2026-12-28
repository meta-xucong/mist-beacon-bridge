import assert from 'node:assert/strict'
import {launch,tap,page,errors} from './browser.mjs'
import {solveIssued} from './answer-ui.mjs'
import {boardRead} from './voyage-state.mjs'
import {installLibrary,question} from '../src/domain/content.ts'
import {readFileSync,mkdirSync} from 'node:fs'
import {progress} from '../src/domain/partnerLevel.ts'
import {exposed,finisher,lamp,pathHint} from '../src/domain/reef.ts'
installLibrary(JSON.parse(readFileSync('.local-bank/bank.json','utf8')))
const dir='artifacts/v053/'+(process.argv[2]||'new')+'/'
mkdirSync(dir,{recursive:true})
const b=await launch()
try{
 const p=await page(await b.newContext({hasTouch:true,isMobile:true}),390,844)
 p.useTouch=true
 const read=()=>boardRead(p,'personal-v1/island')
 const hit=async(k,w=365)=>{await tap(p,k,w)}
 const snap=async name=>{
   const {width,height}=p.viewportSize()
   await p.screenshot({path:dir+name+'-'+width+'.png',scale:'css'})
   const boxes=await p.locator('button[data-action]:enabled').evaluateAll(buttons=>buttons.map(b=>[b.dataset.action,b.getBoundingClientRect().toJSON()]))
   for(const [id,r] of boxes){
     assert.ok(r.x>=-1&&r.y>=-1&&r.right<=width+1&&r.bottom<=height+1,name+' '+id)
     for(const [key,v] of boxes)if(key!==id){
       const dx=Math.min(r.right,v.right)-Math.max(r.x,v.x),dy=Math.min(r.bottom,v.bottom)-Math.max(r.y,v.y)
       assert.ok(dx<=1||dy<=1,[width,name,key,id,dx,dy].join('/'))
     }
   }
   console.log('PASS',name,width,boxes.map(([id])=>id).join(' '))
 }
 const sizes=async name=>{
   for(const [width,height] of [[320,568],[568,320],[771,221],[1366,768],[390,844]]){
     await p.setViewportSize({width,height});await p.waitForTimeout(210);await snap(name)
   }
 }
 const answer=async()=>{const i=(await read()).activity.issued;await solveIssued(hit,question(i.item),i)}
 for(const k of ['start','adopt-F02','keep-book','sail-1-1'])await hit(k)
 await snap('story')
 await hit('land');await hit('charge');await answer()
 await sizes('battle');await hit('light',780);await snap('counter')
 await hit('guard',650);await sizes('finish')
 assert.ok(finisher((await read()).activity))
 await hit('burst',870)
 assert.ok(await p.locator('.honor-flash').evaluateAll(items=>items.every(el=>getComputedStyle(el).clipPath!=='none')))
 await sizes('win')
 const win=await read()
 assert.equal(progress(win,'F02').level,2)
 assert.equal(win.study.history.length,1)
 assert.equal(win.growth.xp,10)
 await hit('invite');await sizes('net')
 const before=await read();await hit('pet-rock');assert.deepEqual(await read(),before)
 await hit('pet-ring');await sizes('throw')
 const staged=await read()
 await p.reload();await p.waitForTimeout(640)
 assert.deepEqual((await read()).activity,staged.activity)
 await hit('leavePet');await hit('friend');await hit('pet-ring')
 await hit('pet-cast',900);await sizes('joined')
 const caught=await read()
 assert.equal(caught.study.history.length,1)
 assert.equal(caught.study.bonds.length,1)
 assert.equal(caught.growth.shells,6)
 assert.equal(progress(caught,'F04').level,1)
 const relay=process.argv.includes('--relay')
 await hit(relay?'claim':'firstMate',1100);await snap('map')
 await hit('crew');await snap('party');await hit('harbor')
 await hit('sail-1-2');await snap('rope');await hit(relay?'land':'landGuest')
 await hit('charge');await answer();await snap('claw')
 await hit('brace',620);await snap('pull')
 assert.equal(exposed((await read()).activity),'rope')
 if(relay){
   await hit('secure-rope');await hit('light',690);await sizes('relay')
   const offer=await read()
   assert.equal(offer.activity.fog,12)
   assert.equal(progress(offer,'F04').wins,0)
   await hit('swap-F04');await p.reload();await p.waitForTimeout(600)
   assert.equal((await read()).activity.active,'F04')
   assert.deepEqual((await read()).study,offer.study)
   await snap('ready')
   await hit('compare');await snap('test-burst')
   assert.equal(await p.locator('button[data-action^=sample-]:enabled').count(),1)
   await hit('back');await hit('burst',820)
   assert.equal((await read()).activity.phase,'won')
   assert.equal((await read()).study.history.length,2)
 }
 for(let i=0;i<15;i++){
   const a=(await read()).activity
   if(a.phase==='won')break
   if(a.issued)await answer()
   else await hit(exposed(a)?'secure-'+exposed(a):finisher(a)?'burst':lamp(a)?pathHint(a):'charge')
 }
 await p.waitForTimeout(720);await snap('trained')
 const trained=await read()
 assert.equal(progress(trained,'F04').level,2)
 assert.ok(await p.locator('[data-action=claim]:enabled').count())
 assert.equal(trained.growth.xp,20)
 assert.equal(trained.study.bonds.length,1)
 assert.deepEqual(errors,[])
 console.log('PASS one card, counter, finisher, rescue, cancel, retry, real growth',relay?'relay, preview and saved swap':'new lead and support')
}finally{await b.close()}
