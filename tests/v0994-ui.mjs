import assert from 'node:assert/strict'
import {launch,readScenes} from './browser.mjs'
import {island} from './v031-play.mjs'
import {normal,use,readArg} from './v076-fixtures.mjs'
import {watch} from '../src/domain/pennants.ts'
import {champ} from './v025-fixtures.mjs'
import {play} from './seas-fixtures.mjs'
import {crowns,travel,solutions} from './v069-fixtures.mjs'
import {completeAlbum,routes} from './v070-fixtures.mjs'
import {starDuo} from '../src/domain/currentCharts.ts'
import {studyLeg,nextQuay} from '../src/domain/lanternTargets.ts'
import {present} from '../src/ui/model.ts'
import {drift,detour} from '../src/domain/lanterns.ts'
import {writeFileSync} from 'node:fs'
const br=await launch()
try{
 const {p,go,load,read,hit,btn,snap,close,reload}=await island(br,390,844,'replay')
 const dims=[[320,568],[568,320],[844,390],[1366,768],[390,844]]
 const screens=[]
 const matrix=async key=>{
   const before=await read()
   for(const [width,height] of dims){
     await p.setViewportSize({width,height})
     await p.waitForTimeout(285)
     await snap(key+'-'+width)
     const buttons=await p.locator('button[data-action]:enabled').evaluateAll(xs=>xs.map(x=>({id:x.dataset.action,...x.getBoundingClientRect().toJSON()})))
     assert.equal(new Set(buttons.map(x=>x.id)).size,buttons.length,key)
     if(['bay','target','album','relay','again','lake','shore'].includes(key)){
       for(const [i,a] of buttons.entries()){
         for(const b of buttons.slice(0,i)){
           const dx=Math.min(a.right,b.right)-Math.max(a.left,b.left)
           const dy=Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)
           assert.ok(dx<=1||dy<=1,[key,width,a.id,b.id,dx,dy].join(' '))
         }
       }
     }
     screens.push({key,width,height,count:buttons.length})
   }
   assert.deepEqual(await read(),before)
 }
 for(const key of ['guard','light']){
   const g=normal('3-2',undefined,'coast993'),f=watch(g.state.activity)
   use(g,f.light,'light')
   if(key==='guard'){
    await load(g.state);await readScenes(p);await matrix('ice')
    for(const id of ['light','guard','burst'])assert.equal(await btn(id).count(),1)
    await reload();await readScenes(p);await snap('ice-reload')
   }
   use(g,f.guard,key);g.act('switch',{family:f.back})
   g.act('attack',readArg(g.state.activity))
   if(!g.state.activity.volley.held)g.act('attack',readArg(g.state.activity,'light'))
   g.act('shoot',{key:'star',family:f.back,action:g.state.activity.roundsDone})
   await load(g.state);await readScenes(p)
   const old=await read()
   await hit('showLoot');await matrix(key==='light'?'clean':'fork')
   await go('foldBack','showLoot','foldBack')
   assert.deepEqual(await read(),old)
 }
 console.log('PASS two thaws, original / alternative, folded twice, unchanged')
 const fair=async()=>{
   await hit('arcade')
   if(!await btn('lampNight').count())await hit('games-0')
   await hit('lampNight')
 }
 await load(champ);await fair()
 await matrix('bay')
 const original=await read()
 await go('bank-0','aimBank','editOar','oar-F03','editPool','pool-0')
 await matrix('target')
 assert.deepEqual(await read(),original)
 await go('lightLaunch','paddle-0--5')
 await matrix('lake')
 const one=await read()
 await reload();await fair()
 assert.deepEqual((await read()).voyage.lanterns,one.voyage.lanterns)
 await hit('moorBack-5');assert.equal((await read()).voyage.lanterns.live.path,'')
 await snap('undo')
 await go('paddle-0--5','paddle-0-5-1','paddle-0-51-2','paddle-0-512-3')
 await matrix('shore')
 const landed=await read(),book=landed.voyage.lanterns
 assert.equal(drift(book.last).end,0)
 const expected=nextQuay(book,present(landed).roster)
 await hit('nextLight')
 await matrix('again')
 assert.deepEqual(await read(),landed)
 assert.equal(expected.side,1)
 await hit('lightLaunch')
 const trip=(await read()).voyage.lanterns.live
 assert.equal(trip.pilot,expected.pilot)
 assert.equal(trip.water,expected.water)
 console.log('PASS both banks, replay after reload, undo and fresh goal',trip.pilot,trip.water)
 const c=play(crowns())
 for(let k=0;k<6;k++)travel(c,k%3,'F01',solutions('F01',k)[0],k)
 await load(c.state);await fair()
 await go('editOar','oar-F01','ringBook')
 const six=await read()
 await matrix('album')
 assert.deepEqual(six.voyage.lanterns,c.state.voyage.lanterns)
 await hit('launchRing')
 assert.notEqual((await read()).voyage.lanterns.live.pilot,'F01')
 const g=play(completeAlbum())
 for(const k of [6,7,8]){
   const who=starDuo(k)[0],paths=routes(who,k)
   travel(g,k%3,who,k===7?paths.at(-1):paths[0],k)
 }
 const choice=studyLeg(g.state.voyage.lanterns)
 await load(g.state);await fair();await go('ringBook','relayBook')
 const old=await read()
 await matrix('relay')
 await hit('bestTide');await snap('longest')
 await go('nextTrace','leaveTrace')
 assert.deepEqual(await read(),old)
 await hit('launchRing')
 const replay=(await read()).voyage.lanterns.live
 assert.equal(replay.pilot,choice.pilot)
 assert.equal(replay.card,choice.card)
 assert.notEqual(replay.pilot,old.voyage.lanterns.relay.rows[choice.card%3].pilot)
 console.log('PASS 6 crowns, 60 maps, relay',g.state.voyage.lanterns.relay.rows.map(detour),choice)
 const slow=play(completeAlbum())
 for(const k of [6,7,8]){
   const who=starDuo(k)[Number(k===7)],paths=routes(who,k)
   travel(slow,k%3,who,k===7?paths.at(-1):paths[0],k)
 }
 const rows=slow.state.voyage.lanterns.relay.rows
 assert.deepEqual(rows.map(detour),[0,2,0])
 await load(slow.state);await fair();await go('ringBook','relayBook')
 const previous=await read()
 await snap('detour')
 await hit('bestTide');await snap('gap');await hit('leaveTrace')
 assert.deepEqual(await read(),previous)
 await hit('launchRing')
 const fresh=(await read()).voyage.lanterns.live
 assert.equal(fresh.card,7);assert.equal(fresh.pilot,starDuo(7)[1])
 console.log('PASS uneven relay 0/2/0 returns to the middle with the shorter par')
 await close()
 writeFileSync(process.argv.includes('--accept999')?'artifacts/v0999/replay/screens.json':process.argv.includes('--accept996')?'artifacts/v0996/replay/screens.json':'artifacts/v0994/replay/screens.json',JSON.stringify(screens,null,2))
 console.log('PASS '+screens.length+' browser states')
}finally{await br.close()}
