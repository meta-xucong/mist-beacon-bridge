import {friendly} from './hello.ts'
import fs from 'node:fs'
import assert from 'node:assert/strict'
import {launch,page,tap,errors,personal} from './browser.mjs'
import {boardRead} from './voyage-state.mjs'
import {solve} from './answer-ui.mjs'
import {installLibrary,campaign,question} from '../src/domain/content.ts'
import {present} from '../src/ui/model.ts'
import {valid} from '../src/domain/game.ts'

assert.ok(personal)
installLibrary(JSON.parse(fs.readFileSync('.local-bank/bank.json','utf8')))
const dir='artifacts/first-island-013/'
fs.mkdirSync(dir,{recursive:true})
const browser=await launch()
try{
console.log('Chrome',browser.version())
for(const [width,height,starter,solo] of [[390,844,'F02',false],[320,568,'F01',true]]){
 const ctx=await browser.newContext({isMobile:true,hasTouch:true,reducedMotion:solo?'reduce':'no-preference'})
 await ctx.addInitScript(()=>localStorage.setItem('harbor-muted','1'))
 const p=await page(ctx,width,height);p.useTouch=true
 if(solo)await p.addStyleTag({content:'canvas{filter:grayscale(1)}'})
 const read=()=>boardRead(p,'personal-v1/island')
 const snap=n=>p.screenshot({path:dir+width+'-'+n+'.png'})
 async function hit(id,ms=310){
   try{await tap(p,id,ms)}catch(e){await snap('error');console.error(id,(await read())?.activity);throw e}
   const bad=await p.locator('button:enabled').evaluateAll(bs=>bs.filter(b=>{
     const r=b.getBoundingClientRect()
     return r.width<47.9||r.height<47.9||r.left<-.1||r.top<-.1||r.right>innerWidth+.1||r.bottom>innerHeight+.1||document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)!==b
   }).map(b=>b.dataset.action))
   assert.deepEqual(bad,[],id)
 }
 const reload=async()=>{const s=await read();await p.reload();await p.waitForSelector('#loading',{state:'hidden'});await p.waitForTimeout(390);if(solo)await p.addStyleTag({content:'canvas{filter:grayscale(1)}'});assert.deepEqual((await read()).activity,s.activity)}
 const answer=async()=>solve(hit,question((await read()).activity.issued.item))
 await hit('start');await hit('adopt-'+starter);await hit('keep-book')
 let q=0,moves=0,steps=0
 for(const d of campaign.slice(0,6)){
   await hit('sail-'+d.node);await hit('land')
   let swapped=false
   for(let i=0;i<44;i++){
     const s=await read(),m=present(s),r=m.reef
     assert.ok(r&&valid(s));assert.notEqual(m.phase,'lost',d.node+' '+m.moves)
     if(m.phase==='won'){
       await snap(d.node+'-win')
       if(m.canInvite&&!solo){
          await hit('friend');await snap(d.node+'-friend')
          if(d.node==='1-2'){
            const rev=(await read()).rev
            await hit('pet-rock');assert.equal((await read()).rev,rev)
            const handle=await p.locator('[data-action="pet-wedge"]').elementHandle()
            const box=await handle.boundingBox()
            await p.waitForTimeout(145)
            assert.deepEqual(await handle.boundingBox(),box)
            await hit('pet-wedge');await reload();await hit('pet-tap')
          }else await friendly(read,hit)
          if((await read()).activity.issued)await answer()
          assert.ok((await read()).activity.joined)
          await p.waitForTimeout(570)
        }
       break
     }
     if(r.ready){
       if(m.boss)await reload()
       await snap(d.node+'-'+r.ready)
       await hit((solo&&(r.steady?.energy||r.steady?.health)?'steady-':'secure-')+r.ready,690);steps++;continue
     }
     if(!r.left){
       if(!m.moves)await snap(d.node+'-start')
       await hit('charge')
       if(d.node==='1-1'&&!m.moves){
         const k=question((await read()).activity.issued.item)
         await snap('quiz')
         await hit('option-'+k.choices.find(c=>c.id!==k.answer).id,420)
         await reload()
       }
       await answer();q++;continue
     }
     if(!m.moves){
       await snap(d.node+'-choose')
       if(m.index===1)await reload()
       if(m.index===0){await hit('compass');await hit('compass')}
     }
     if(m.index===2&&!swapped&&!solo){await hit('swap-F04');swapped=true;continue}
     if(m.index===1&&m.moves.length===1)await reload()
     if(m.boss)await snap('boss-'+m.moves.length)
     const escort=m.boss&&r.object==='ferry'&&!r.current.route&&!solo
     await hit(escort?'light':r.heavy&&r.hint==='guard'?'brace':r.hint,solo?315:850)
     moves++
   }
   assert.equal((await read()).activity.phase,'won')
   if(d.node==='1-6'){
     await reload();const before=await read()
     await hit('roots');await snap('root-demo');await hit('pullHome',620)
     await snap('root-success');await hit('againRoot');await hit('pullRoot');await hit('back')
     assert.deepEqual(await read(),before)
   }
   await hit('claim')
   if(d.node===(solo?'1-5':'1-2')){
     const before=await read()
     const at=before.voyage.pets.at%3
     await snap('grove');await hit('flowers');await snap('find')
     await hit('peek-'+(at+1)%3);await hit('peek-'+at);await snap('flower')
     await hit('offer');await hit('waveCrabAgain');await snap('wave')
     if(!solo){await hit('storeCrown');await hit('wearCrown')}
     await hit('back');await reload()
     const after=await read()
     assert.equal(after.voyage.pets.crown,solo?'kept':'worn')
     assert.deepEqual(after.growth,before.growth);assert.deepEqual(after.study,before.study)
   }
   if(!solo&&d.node==='1-5'){
     await hit('crew')
     const before=await read()
     for(const [family,op] of [['F01','light'],['F03','burst']]){
       await hit('practice-'+family);await snap('try-'+family)
       await hit('pet-guard');await hit('pet-'+op);await reload()
       assert.equal((await read()).voyage.pets.drill,family)
       await hit('practice-'+family);await hit('pet-light');await snap('rehearsed-'+family)
       await hit('evolve-'+family);await hit('back')
     }
     await hit('evolve-F04');await snap('crowned');await hit('back')
     const after=await read()
     assert.deepEqual(before.growth,after.growth);assert.deepEqual(before.study,after.study)
     await hit('harbor')
   }
   if(d.node==='1-3'){
     await p.waitForTimeout(800)
     await snap('evolution')
   }
   if(!solo&&d.node==='1-3'){
     await hit('crew');await hit('evolve-'+starter);await snap('preview');await hit('grow-'+starter);await hit('crew');await hit('harbor')
   }
   console.log(width,d.node,(await read()).activity.health)
 }
 const s=await read()
 assert.equal(s.voyage.screen,'finish');assert.deepEqual([s.growth.xp,s.growth.shells,steps],[70,45,7])
 assert.equal(Object.keys(s.growth.families).length,solo?1:4)
 await snap('finish')
 assert.equal(s.voyage.docking.route,solo?'fast':'escort')
 if(!solo){
   await hit('raceAgain');await snap('finish-race');await hit('back');await hit('dest-1-6')
   await snap('select-tide');await hit('land-B')
   await reload()
   for(let n=0;n<21;n++){
     const stored=await read(),m=present(stored),r=m.reef
     assert.equal(r.pattern,'B')
     if(m.phase==='won')break
     if(r.ready)await hit('secure-'+r.ready,490)
     else if(!r.left){await hit('charge');await answer()}
     else {
       if(stored.activity.roundsDone===1){
         await snap('root-ready');await hit('moor');await reload();await snap('tied')
         assert.equal((await read()).activity.reef.moor,1)
       }
       await hit(r.hint,705)
     }
   }
   const s2=await read()
   assert.equal(s2.activity.phase,'won')
   assert.equal(s2.growth.shells,45)
   assert.equal(s2.voyage.docking.moves,7)
   assert.equal(Object.keys(s2.voyage.crossings).length,2)
   await snap('B-win')
   await hit('claim');await hit('journal');await hit('records');await hit('page-1')
   await snap('records');await hit('page-0');await hit('back');await hit('back')
 }
 if(solo){await hit('raceAgain');await snap('finish-race');await hit('back')}
 await hit('shop')
 for(const key of ['flag','star']){await hit('tryOn-'+key);await snap('demo-'+key);await hit('buy-'+key)}
 await hit('conduct-flag');await reload()
 assert.equal((await read()).growth.shells,0)
 assert.equal((await read()).voyage.guide,'flag')
 await hit('harbor')
 if(!solo){
   await hit('crew')
   const before=(await read()).growth
   await hit('lead-F03');await snap('swap');await hit('back')
   assert.deepEqual((await read()).growth,before)
   await hit('lead-F03');await hit('replace-F04')
   assert.deepEqual((await read()).growth.squad,['F02','F03','F01'])
   await hit('seat-F01');await hit('replace-F02');await hit('harbor')
 }
 await snap('race-map');await hit('go-regatta');await snap('race')
 await hit('inspect-R1');await hit('close')
 await hit('inspect-T1');await hit('close')
 await hit('race-B-escort');await hit('land')
 for(let i=0;i<28;i++){
   const m=present(await read()),r=m.reef
   if(m.phase==='won')break
   if(r.ready)await hit('secure-'+r.ready,510)
   else if(!r.left){await hit('charge');await answer()}
   else{
     if(!solo&&r.heavy&&m.player.id!=='F02'){await snap('bench');await hit('swap-F02');await snap('relay')}
     else if(!solo&&!r.heavy&&r.last==='guard'&&m.player.id!=='F01')await hit('swap-F01')
     const fork=r.object==='ferry'&&!r.current.route
     await hit(fork?'light':r.hint,660)
   }
 }
 const done=await read()
 assert.equal(done.activity.phase,'won')
 assert.equal(done.voyage.docking.route,'escort')
 assert.equal(done.voyage.docking.pattern,'B')
 assert.equal(done.voyage.docking.relays,solo?0:3)
 await snap('race-end');await hit('raceAgain');await snap('race-after')
 await hit('back')
 await hit('area-1')
 if(!solo){
   await hit('pause');await hit('help');await snap('second-help')
   await hit('back');await hit('back')
 }
 await hit('sail-2-1');await hit('land');await hit('light');await answer()
 assert.equal((await read()).activity.roundsDone,1)
 console.log(width,'PASS',q,'questions',moves,'moves',steps,'touches')
 await ctx.close()
}
assert.deepEqual(errors,[])
}finally{await browser.close()}
