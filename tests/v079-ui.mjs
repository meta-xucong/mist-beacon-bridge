import assert from 'node:assert/strict'
import {launch,readScenes} from './browser.mjs'
import {island} from './v031-play.mjs'
import {play} from './seas-fixtures.mjs'
import {rescue} from './v079-fixtures.mjs'
import {present} from '../src/ui/model.ts'

const br=await launch()
try{
 const {p,hit,btn,snap,read,load,reload,close}=await island(br,390,844,'fork',true)
 const s=rescue()
 const point=async id=>{
   const b=await btn(id).boundingBox()
   assert.ok(b&&b.width>=36&&b.height>=36,id)
   return [b.x+b.width/2,b.y+b.height/2]
 }
 const restore=async data=>{await load(data);await readScenes(p)}
 const wait=(t=230)=>p.waitForTimeout(t)
 const resize=async(width,height)=>{await p.setViewportSize({width,height});await wait(310)}
 const at=async()=>{const {activity:a,rev,study}=await read();return [a.fog,a.health,rev,a.roundsDone,study.history.length]}
 await restore(s.leaf)
 const saved=await read(),n=saved.study.history.length
 await hit('secure-leaf')
 await snap('preview')
 await p.keyboard.press('Enter');await wait()
 assert.deepEqual(await read(),saved)
 for(const id of ['lift-leaf','steady-leaf','secure-leaf']){
   await p.mouse.move(...await point(id));await p.mouse.down();await wait()
   await snap('hold-'+id)
   await p.mouse.move(4,150,{steps:4});await p.mouse.up();await wait()
   assert.deepEqual(await read(),saved)
 }
 await p.mouse.move(...await point('steady-leaf'));await p.mouse.down()
 await resize(640,294);await p.mouse.up()
 assert.deepEqual(await read(),saved)
 await reload()
 for(const [width,height] of [[640,294],[844,390],[1366,768],[320,568],[390,844]]){
   await resize(width,height)
   for(const id of ['secure-leaf','lift-leaf','steady-leaf'])await point(id)
   await snap('leaf-'+width)
 }
 await hit('lift-leaf')
 assert.deepEqual(await at(),[9,28,saved.rev+1,2,n])
 await reload()
 assert.deepEqual(await at(),[9,28,saved.rev+1,2,n])
 await restore(s.leaf)
 await btn('steady-leaf').focus()
 await p.keyboard.press('Enter');await wait(480)
 assert.deepEqual(await at(),[12,30,saved.rev+1,2,n])
 await restore(s.leaf)
 await p.evaluate(()=>{
   const put=IDBObjectStore.prototype.put
   IDBObjectStore.prototype.put=function(){
     IDBObjectStore.prototype.put=put
     throw new DOMException('full','QuotaExceededError')
   }
 })
 await hit('steady-leaf')
 await btn('retry').waitFor({state:'attached'})
 assert.deepEqual(await read(),saved)
 await hit('retry',700)
 assert.deepEqual(await at(),[12,30,saved.rev+1,2,n])
 console.log('PASS fork: 13/28 → 9/28 or 12/30, no extra turn, no extra study, cancel, Enter, rotation, reload, quota retry')
 for(const drag of [true,false]){
   await restore(s.rope)
   assert.equal(await btn('steady-rope').count(),0)
   if(drag){
     const [x,y]=await point('secure-rope')
     await p.mouse.move(x,y);await p.mouse.down()
     await p.mouse.move(x,y+65,{steps:6});await p.mouse.up();await wait(480)
   }else await hit('secure-rope',480)
   assert.equal((await read()).activity.phase,'won')
   assert.equal((await read()).rev,s.rope.rev+1)
 }
 for(const leader of ['firstMate','claim'])for(const assist of (process.argv.includes('--v093')||process.argv.some(a=>a==='--accept996'||a==='--accept999'))?['landGuest']:['land','landGuest']){
   await restore(s.joined)
   await hit(leader)
   await hit('sail-1-2')
   const head=leader==='firstMate'?'F04':'F02'
   const before=await read()
   assert.equal(before.growth.squad[0],head)
   await snap('start-'+head)
   if(process.argv.some(a=>a==='--accept996'||a==='--accept999')){
     assert.equal(before.voyage.screen,'fight')
     assert.equal(await btn('landGuest').count(),0)
     assert.equal(present(before).helper?.pet,'F04')
     assert.ok(await btn('charge').count())
     continue
   }
   if(process.argv.includes('--v093')){
     assert.equal(await btn('land').count(),0)
     const label=await btn(assist).getAttribute('aria-label')
     assert.ok(label.startsWith(present(before).squad[0].name))
     assert.match(label,/护盾加6，消雾3/)
   }else for(const id of ['land','landGuest'])assert.ok((await btn(id).getAttribute('aria-label')).startsWith(present(before).squad[0].name))
   await hit(assist)
   const state=await read()
   assert.deepEqual(state.growth,before.growth)
   assert.equal(present(state).helper?.pet,assist==='land' ? undefined:'F04')
 }
 console.log('PASS one outcome: tap/drag, both captains and their available sail controls')
 // The leader is already on stage. Keep one shield on the rope until it is pulled.
 const g=play(s.joined)
 g.act('claim',{family:'F04',node:'1-1'})
 g.act('sail',{node:'1-2'});g.act('land',{option:'coast76',family:'F04'})
 g.act('charge');g.pick()
 await restore(g.state)
 await resize(844,390);await snap('crab-wave')
 await hit('guard',520)
 await resize(390,844);await snap('crab-rope')
 await hit('secure-rope')
 await hit('steady-rope',410)
 const paid=await read()
 assert.equal(paid.activity.energy,2)
 assert.equal(paid.activity.roundsDone,1)
 await snap('crab-joined')
 await hit('burst',580)
 assert.equal((await read()).activity.roundsDone,2)
 console.log('PASS crab leader guard → steady +1 → burst')
 await restore(s.map)
 const start=await read()
 await hit('arcade')
 for(const [w,h] of [[320,568],[640,294],[844,390],[1366,768],[390,844]]){
   await resize(w,h)
   await hit('games-1')
   await point('findMoreCrew')
   await hit('games-0')
   assert.equal(await btn('earlyCharts').count(),0)
   await hit('unlockList-0')
   assert.ok(await btn('earlyCharts').isDisabled())
   await snap('locks-'+w)
   await p.touchscreen.tap(...await point('earlyCharts'));await wait()
   await hit('foldShelf-0')
   assert.deepEqual(await read(),start)
 }
 await hit('close')
 assert.deepEqual(await read(),start)
 await close()
 console.log('PASS five viewports, locked activity stays inert and close preserves the full save')
}finally{await br.close()}
