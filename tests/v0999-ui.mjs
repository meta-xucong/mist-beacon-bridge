import {launch} from './browser.mjs'
import {normal,use,readArg} from './v076-fixtures.mjs'
import {planStars} from './tide-strategy.mjs'
import {valid} from '../src/domain/game.ts'
import {island} from './v031-play.mjs'
import {play} from './seas-fixtures.mjs'
import {crowns,travel} from './v069-fixtures.mjs'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const source='artifacts/v0999/verified/touch-fast/'
const from=f=>JSON.parse(readFileSync(source+f+'.json','utf8'))
const browser=await launch()
try{
 const {load,p,go,hit,read,snap,btn,reload,close}=await island(browser,390,844,'interaction')
 const inspect=()=>p.locator('[data-action]:enabled').evaluateAll(xs=>xs.map(x=>x.dataset.action))
 await load(from('before-1-1-sail-1-2'))
 await go('sail-1-2','charge','option-B','light','light','charge')
 const original=await read()
 console.log('count',original.activity.issued.item,await inspect())
 const marks=(await inspect()).filter(id=>id.startsWith('mark-'))
 assert.equal(marks.length,2)
 await go(...marks,'sea-zero')
 await snap('zero')
 await p.setViewportSize({width:844,height:390});await p.waitForTimeout(300);await snap('side')
 await p.setViewportSize({width:390,height:844});await reload()
 await snap('restored')
 const restored=await read()
 assert.ok(restored.writerEpoch>original.writerEpoch)
 assert.deepEqual(restored,{...original,writerEpoch:restored.writerEpoch})
 assert.equal((await inspect()).filter(id=>id.startsWith('mark-')).length,0)
 assert.ok((await inspect()).includes('submitDraft'))
 await hit('submitDraft',400)
 assert.equal((await read()).study.history.length,original.study.history.length+1)
 console.log('PASS restored marks and numeric zero, exactly one submission')
 const before=from('before-1-2-sail-1-3')
 const shot=normal('1-3',play(before).act('sail',{node:'1-3'}),'coast993')
 use(shot,'F02','light');use(shot,'F04','light')
 shot.act('switch',{family:'F02'})
 shot.act('attack',readArg(shot.state.activity,'burst'))
 assert.ok(shot.state.activity.volley.held)
 await load(shot.state)
 await hit('archer-F04');await snap('separate')
 assert.ok((await inspect()).includes('shoot-paw')&&(await inspect()).includes('shoot-star'))
 await hit('shoot-star',500);await snap('chosen-star')
 const separate=await read()
 assert.equal(separate.activity.volley.shot.key,'star')
 assert.equal(separate.activity.volley.shot.family,'F04')
 assert.ok(separate.voyage.lights['1-3'].star)
 console.log('PASS changing archer preserves the choice to take just the star')
 await load(from('before-1-3-sail-1-4'))
 await go('sail-1-4')
 if(await btn('landGuest').count())await hit('landGuest')
 await go('charge','place-B','place-A','place-C','submitDraft','swap-F01','guard','swap-F04','light')
 await go('secure-bubble','swap-F02','prism73-F02-2')
 await snap('pair')
 assert.deepEqual((await inspect()).filter(k=>k.startsWith('shoot-')),['shoot-pair'])
 await hit('shoot-pair',450)
 await snap('gain')
 const gained=await read()
 assert.ok(gained.voyage.lights['1-4'].star&&gained.voyage.lights['1-4'].paw)
 console.log('PASS one release, both stamps')
 const fair=async()=>{await hit('arcade');if(!await btn('lampNight').count())await hit('games-0');await hit('lampNight')}
 const arrows=async(path,prefix='')=>{
   for(const x of path){await hit('gate-0-0-'+prefix+'-'+parseInt(x,12),250);prefix+=x}
 }
 const g=play(crowns())
 travel(g,0,'F03','01562',0)
 await load(g.state);await fair();await arrows('3','01562')
 await snap('six')
 await hit('retryRing')
 assert.equal((await read()).voyage.lanterns.live.pilot,'F03')
 assert.equal((await read()).voyage.lanterns.live.card,0)
 await arrows('5123');await snap('gold')
 assert.equal((await read()).voyage.lanterns.night.album['F03-0'],'5123')
 assert.ok((await inspect()).includes('ringAgain'))
 assert.ok(!(await inspect()).includes('retryRing'))
 await reload();await fair();await hit('ringBook');await snap('return')
 await hit('launchRing')
 assert.equal((await read()).voyage.lanterns.live.pilot,'F03')
 assert.equal((await read()).voyage.lanterns.live.card,1)
 console.log('PASS six steps to four on same chart, reentry keeps the pilot')
 {
   await load(from('harbor-save'))
   await snap('map')
   await go('go-homeward','ledger');await snap('current')
   assert.ok(!(await inspect()).includes('pastScores'))
   await hit('otherScores');await snap('current-early')
   console.log('PASS current-only records')
   const recent=from('harbor-save')
   const route=planStars(5,0,Object.keys(recent.growth.families))
   const old={aid:0,edition:24,log:route.map(a=>''+a.f+a.j+a.relic).join('')}
   recent.voyage.homeward.ports[5].other=old
   assert.ok(valid(recent))
   await p.setViewportSize({width:320,height:568})
   await load(recent)
   await go('go-homeward','ledger')
   const entry=await read()
   await hit('pastScores');await snap('mixed')
   await p.setViewportSize({width:844,height:390});await p.waitForTimeout(300)
   await snap('mixed-side');await hit('pastScores')
   await p.setViewportSize({width:568,height:320});await p.waitForTimeout(400)
   await snap('current-small');await hit('otherScores');await hit('otherScores')
   assert.deepEqual(await read(),entry)
   const prior=from('harbor-save')
   const ports={}
   for(let i=0;i<6;i++){
     const aid=i<2?0:i<4?1:3
     const path=planStars(i,aid,Object.keys(prior.growth.families))
     ports[i]={best:{aid,edition:24,log:path.map(a=>''+a.f+a.j+a.relic).join('')}}
   }
   prior.voyage.homeward={ports,nets:['123','123']}
   assert.ok(valid(prior))
   await p.setViewportSize({width:390,height:844})
   await load(prior);await go('go-homeward','ledger');await snap('old-only')
   assert.ok(!(await inspect()).includes('pastScores'))
   await hit('otherScores');await snap('old-only-early')
   assert.ok(!(await inspect()).includes('pastScores'))
   console.log('PASS old-only and mixed record views, no save mutation')
 }
 await close()
}finally{await browser.close()}