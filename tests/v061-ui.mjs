import assert from 'node:assert/strict'
import {existsSync} from 'node:fs'
import {resolve} from 'node:path'
import {launch} from './browser.mjs'
import {island,current} from './v031-play.mjs'
import {startAt} from './v059-pilot.mjs'
import {goldRun} from './v060-pilot.mjs'
import {tide,grade,course} from '../src/domain/tides.ts'
import {play,voyage14} from './seas-fixtures.mjs'
import {nestLane} from '../src/domain/starBow.ts'

// Repeat the wrong first answer, early guard and delayed catch from the
// first-play review. Use a separate blank profile with the real book.
async function bridge(browser,file){
 const {p,load,read,hit,go,btn,close,snap}=await island(browser,360,740,'bridge61',true)
 const label=id=>btn(id).getAttribute('aria-label')
 await load(undefined,file)
 await go('start','adopt-F01','keep-book','sail-1-1','land')
 await go('charge','mark-0','option-A','hint','mark-1','mark-2','mark-3','mark-4')
 await hit('option-B',760)
 assert.match(await label('guard'),/下一浪 8，盾歇一招/)
 await snap('shield')
 await hit('guard',710)
 assert.equal(await btn('guard').isDisabled(),true)
 assert.match(await label('light'),/体力−8/)
 await hit('light',710)
 await go('charge','option-A')
 await hit('light',710)
 await hit('burst',900)
 assert.equal(await label('claim'),'先回港')
 await hit('claim',520)
 assert.deepEqual(Object.keys((await read()).growth.families),['F01'])
 await snap('waiting')
 await go('sail-1-2','land','charge','option-B')
 await hit('guard',750)
 assert.match(await label('lift-rope'),/消雾 5/)
 assert.match(await label('steady-rope'),/蓄力加 1/)
 await snap('rope')
 await hit('steady-rope',830)
 await hit('burst',840)
 await hit('charge')
 assert.match(await label('rail-axis'),/还没选数/)
 assert.equal(await btn('submitDraft').isDisabled(),true)
 const blank=await read()
 await snap('blank')
 await hit('sea-zero')
 assert.match(await label('rail-axis'),/已选 0/)
 assert.equal(await btn('submitDraft').isEnabled(),true)
 await snap('zero')
 assert.deepEqual(await read(),blank)
 await hit('submitDraft',660)
 await hit('light',740)
 await hit('light',870)
 await go('invite','pet-wedge')
 await hit('pet-tap',820)
 assert.match(await label('firstMate'),/苔帽蟹带队/)
 await snap('saved')
 await hit('firstMate',490)
 assert.deepEqual(Object.keys((await read()).growth.families).sort(),['F01','F04'])
 await close()
 console.log('PASS early guard, deferred crab, rope cost, blank vs zero, catch and lead')
}

const browser=await launch()
const page=process.argv.includes('--account-page')?resolve('dist/account-game.html'):current
const prior=resolve('dist/雾海灯塔队-V0.60.0.html')
try{
 await bridge(browser,page)
 const {p,read,snap,load,hit,go,close,reload,btn}=await island(browser,390,844,'clarity',true)
 const status=()=>p.locator('#status').textContent()
 const base=startAt(0).state
 const row=async()=>(await read()).voyage.tides.ports[0]
 const open=async()=>{await go('go-homeward','coatRoom','chartTides','ride-0')}
 const shoot=async(q,line,start=0)=>{
   for(let k=start;k<line.length;k+=2)await go('rider-'+line[k],['strike',q,k/2,line[k],line[k+1]].join('-'))
 }
 await load(base,existsSync(prior)?prior:page)
 await open()
 await shoot(0,goldRun(0).log)
 await go('ride-0')
 await shoot(1,'11')
 const before=await read()
 assert.equal((await row()).live.log,'11')
 await reload(page)
 assert.match(await p.title(),process.argv.includes('--v063')?/0\.63\.0/:process.argv.includes('--v062')?/0\.62\.0/:/0\.61\.0/)
 assert.deepEqual(await row(),before.voyage.tides.ports[0])
 await open()
 const info=await btn('strike-1-1-1-0').getAttribute('aria-label')
 assert.match(info,/左列减2，中列减1，提前碎冠/)
 for(const [w,h] of [[320,568],[844,390],[568,320],[390,844]]){
   await p.setViewportSize({width:w,height:h});await p.waitForTimeout(255)
   await snap('before-'+w)
 }
 assert.deepEqual((await read()).voyage.tides,before.voyage.tides)
 await hit('strike-1-1-1-0')
 assert.match(await status(),/第2招，左列回流到中列，早碎/)
 await snap('broken')
 await reload(page);await open()
 assert.match(await status(),/左列回流到中列/)
 await go('rider-4','strike-1-2-4-2')
 await snap('silver')
 assert.equal(grade(tide(0,(await row()).last)),2)
 assert.match(await status(),/银章/)
 const action=btn('polish-1')
 assert.equal(await action.count(),1)
 assert((await action.boundingBox()).width>118)
 await hit('polish-1')
 assert.equal((await row()).polish.q,1)
 await shoot(1,'1100102221')
 await snap('gold')
 assert.match(await status(),/补金成功/)
 assert.equal(grade(tide(0,(await row()).last)),3)
 assert.equal(course(0,await row()).q,2)
 assert.equal(await action.count(),0)
 assert.deepEqual((await read()).growth,before.growth)
 assert.deepEqual((await read()).study,before.study)
 console.log('PASS same q=1: preview, orientation, reload, 3 silver and 5 gold with no new rewards; prior binary',existsSync(prior))
 let fresh
 voyage14('F02',false,(k,s)=>{if(k==='story-2-1')fresh=s},true)
 const g=play(fresh)
 g.act('land',{option:'bow'});g.act('attack',{skill:'light'});g.pick()
 for(const relay of [false,true]){
   await load(g.state,page)
   if(relay)await go('switch','swap-'+g.state.activity.party[1])
   await hit('guard',450)
   const a=(await read()).activity
   for(const f of a.party){
     await hit('archer-'+f)
     const line=await status()
     assert.match(line,/最后一箭/)
     assert.doesNotMatch(line,/请选择招式|点灯后答对/)
   }
   await hit('archer-'+a.party[0])
   await snap(relay?'double':'single')
   await hit('shoot-paw')
   assert.match(await status(),/海泡泡|重新瞄准/)
   await hit('bubble-'+(nestLane(a)+1)%3)
   await hit('unhook')
   assert.deepEqual((await read()).activity,a)
   await go('shoot-paw','bubble-'+nestLane(a))
   const s=await read()
   assert.equal(s.activity.joined,true)
   assert.equal(!!s.voyage.lights['2-1'].star,relay)
   assert(s.voyage.lights['2-1'].paw)
   await snap('rescued-'+relay)
 }
 console.log('PASS aim, double, cancel, visual status, paw receipt, no extra answers')
 await close()
}finally{await browser.close()}
