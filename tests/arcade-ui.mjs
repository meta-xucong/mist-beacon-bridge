// Opt-in browser tests of the consolidated menu. Only synthetic, legal saves.
import assert from 'node:assert/strict'
import {mkdir} from 'node:fs/promises'
import {launch} from './browser.mjs'
import {island} from './v031-play.mjs'
import {marks,album,champ,official,challenge} from './v025-fixtures.mjs'
import {play} from './seas-fixtures.mjs'
import {present} from '../src/ui/model.ts'
import {pennants} from '../src/domain/homeward.ts'
import {finishNet,routeOf} from './nets.mjs'

const currentMenu=((process.argv.includes('--v099')||process.argv.includes('--v098')||process.argv.includes('--v097'))||process.argv.includes('--v096')||process.argv.includes('--v095'))
const exitMenu=currentMenu?'close':'back'
const dir=process.argv.includes('--v099')?'artifacts/v099/menu/':process.argv.includes('--v098')?'artifacts/v098/menu/':process.argv.includes('--v097')?'artifacts/v097/menu/':process.argv.includes('--v096')?'artifacts/v096/menu/':currentMenu?'artifacts/v095/menu/':process.argv.includes('--v094')?'artifacts/v094/menu/':'artifacts/nav-review/'
await mkdir(dir,{recursive:true})
const browser=await launch()
try{
 const t=await island(browser,390,844,'menu')
 const {p,load,read,go,hit,btn,reload}=t
 const shot=async id=>p.screenshot({path:dir+id+'.png',scale:'css'})
 const has=async id=>!!await p.locator('[data-action="'+id+'"]:enabled').count()
 // The entry gate is released by the next painted frame, which may be later
 // than 250 ms when two campaigns are running. Never click through the gate.
 const need=async id=>p.locator('[data-action="'+id+'"]:enabled').waitFor({state:'visible',timeout:1500})
 const menu=async id=>{await need('games-0');await need(id)}
 const view=async()=>present(await read())
 // Physical locations in the previous 390 × 844 layout. Removing a label
 // alone should not leave a tappable shortcut or a second, hidden action.
 const quiet=async (anchor,points)=>{
   const before=await read()
   await need(anchor)
   for(const [x,y] of points){
     await p.touchscreen.tap(x,y)
     await p.waitForTimeout(230)
     await need(anchor)
     assert.deepEqual(await read(),before)
   }
 }
 const win=play(marks.get('story-1-6'))
 win.act('land');win.fight();win.act('claim');win.act('harbor')
 await load(win.state)
 await quiet('area-1',[[144,316],[138,447],[337,403]])
 const entry=await btn('arcade').boundingBox()
 for(let i=0;i<2;i++)await p.touchscreen.tap(entry.x+entry.width/2,entry.y+entry.height/2)
 await p.waitForTimeout(250)
 assert.equal(await btn('games-0').count(),1,'double tap must open just the menu')
 await menu('earlyCharts')
 await hit(exitMenu)
 await need('area-1')
 await load(marks.get('map-2-5'))
 await quiet('sail-2-5',[[338,386],[196,624]])
 console.log('PASS old stage hotspots and progress counters are inert, double tap opens only one menu')
 const g=play(champ)
 for(let i=5;i<11;i++)for(const k of pennants)official(g,i,challenge(i,k))
 await load(g.state)
 const base=await read()
 await quiet('go-homeward',[[324,624]])
 await go('go-homeward')
 await need('port-10')
 // The completed chart now has a visible convoy card at the former shortcut.
 if(currentMenu||process.argv.includes('--v094')){
   await need('convoy')
   const b=await btn('convoy').boundingBox()
   assert.ok(b.x<=278&&b.x+b.width>=278&&b.y<=551&&b.y+b.height>=551)
   await quiet('port-10',[[278,593]])
 }else await quiet('port-10',[[278,551]])
 assert.equal(await has('sky'),false)
 await go('arcade')
 await shot('games-complete')
 // Twelve flags do not change the entry point or start a new route.
 await go('sky','back')
 await menu('earlyCharts')
 await go('earlyCharts','back','go-cove','close','roots','pullRoot','back')
 await menu('shore-F05')
 await go('shore-F05','shorePick-F05-2','shoreDone')
 assert.equal((await view()).pets.memories.F05.kind,'harbor')
 await go('shore-F08','shorePick-F08-0','shoreDone')
 assert.equal((await view()).pets.memories.F08.kind,'harbor')
 await go('games-1')
 await shot('pets-complete')
 await go('findMoreCrew','back','flowers','peek-'+(present(g.state).pets.at%3),'offer','back')
 await menu('flowers')
 assert.ok((await view()).pets.crown)
 await go('visitTrail')
 await shot('coat')
 await go('trace-月','trace-星','trace-月','nextTrail','back')
 assert.ok((await view()).rare.includes('F05'))
 await go('wildDoor','close','net-1','back','net-3','back')
 await menu('wildDoor')
 await go('games-2')
 await shot('challenges-complete')
 await go('go-dispatch','close','go-regatta','back','raceDoor','back','pennants','sky','back','back')
 await menu('pennants')
 await go('close')
 await need('port-10')
 await go('close')
 await need('go-homeward')
 const after=await read()
 assert.deepEqual(after.growth,base.growth)
 assert.deepEqual(after.study,base.study)
 assert.deepEqual(after.activity,base.activity)
 assert.deepEqual(after.voyage.homeward,base.voyage.homeward)
 assert.equal(after.voyage.area,base.voyage.area)
 assert.equal(after.voyage.screen,'map')
 console.log('PASS 16 offline games, earned 2 memories, crown and coat; stable chapter, history, points and team')
 await go('crew','arcade','games-0','go-cove','close',exitMenu)
 await need('harbor')
 assert.equal((await read()).voyage.screen,'crew')
 await go('harbor','hub','go-book','detail-F02','arcade')
 await menu('go-dispatch')
 await go('close');await need('arcade')
 await go('close','close','home')
 await go('hub','manifest','close','home')
 await need('go-homeward')
 await load(marks.get('map-1-2'))
 const save=await read()
 await hit('arcade')
 if(await has('unlockList-0')){
   assert.equal(await btn('go-cove').count(),0)
   await hit('unlockList-0')
 }
 assert.equal(await btn('go-cove').isDisabled(),true)
 const card=await btn('go-cove').boundingBox()
 await p.touchscreen.tap(card.x+card.width/2,card.y+card.height/2)
 if(await has('foldShelf-0'))await hit('foldShelf-0')
 await menu('earlyCharts')
 for(const [width,height] of [[320,568],[844,390],[771,221],[1366,768],[390,844]]){
   await p.setViewportSize({width,height})
   await p.waitForTimeout(280)
   await hit('games-1')
   await menu('findMoreCrew')
   await shot('crew-'+width)
   await hit('games-2');await hit('games-0')
 }
 await p.keyboard.press('Escape');await p.waitForTimeout(250)
 await need('sail-1-2')
 assert.deepEqual(await read(),save)
 await hit('sail-1-2');if(currentMenu)assert.equal((await read()).voyage.screen,'fight');else await need('land')
 console.log('PASS locked inputs, map/crew/detail return, keyboard, five viewport sizes, no save on browse')
 // Test a real haul, interrupt and resume from the same collection card.
 for(const [k,i] of [1,3].entries()){
   await load(marks.get('net-'+i))
   const before=await read()
   await go('arcade','games-1','net-'+i)
   if(!k){
     await hit('haul-'+routeOf((await view()).homeward,k)[0].move,300)
     await reload()
     assert.equal((await view()).homeward.nets[k].length,1)
     await go('arcade','games-1','net-'+i)
   }
   await finishNet(i,hit,view,k?0:1)
   await go('back',exitMenu)
   const s=await read()
   assert.equal(s.voyage.homeward.nets[k],'123')
   assert.deepEqual(s.growth,before.growth)
   assert.deepEqual(s.study,before.study)
 }
 await load(album)
 await go('go-homeward','port-0')
 await need('crystal-0-0')
 await go('close','close')
 console.log('PASS both salvage games, interrupted haul, optional returns and new chapter-two battle')
 await t.close()
}finally{await browser.close()}
