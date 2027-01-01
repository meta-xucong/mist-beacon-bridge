import assert from 'node:assert/strict'
import {launch} from './browser.mjs'
import {rescue} from './v079-fixtures.mjs'
import {island} from './v031-play.mjs'
import {play,voyage14} from './seas-fixtures.mjs'

const browser=await launch()
const {p,hit,load,close,read,errors,snap,reload}=await island(browser,390,844,'audit95',true)
const actions=async()=>p.locator('button[data-action]:enabled').evaluateAll(rows=>rows.map(b=>b.dataset.action))
const tap=async id=>{
  const b=await p.locator('[data-action="'+id+'"]:enabled').boundingBox()
  assert.ok(b,id+' '+(await actions()))
  await p.touchscreen.tap(b.x+b.width/2,b.y+b.height/2)
}
try {
 const {story}=rescue()
 const g=play(story)
 g.act('land',{option:'coast76',family:'F04'})
 g.act('charge');g.pick();g.act('attack',{skill:'guard'});g.act('secure',{key:'rope'});g.act('attack',{skill:'light'})
 await load(g.state)
 const before=await read()
 await snap('last-burst')
 const ids=await actions()
 assert.ok(ids.includes('burst'),ids)
 for(const id of ['wick','wick-rope','charge'])assert.ok(!ids.includes(id))
 assert.match(await p.locator('#status').textContent(),/一击破雾/)
 const box=await p.locator('[data-action="burst"]').boundingBox()
 await p.touchscreen.tap(box.x+box.width/2,box.y+box.height/2)
 await p.touchscreen.tap(box.x+box.width/2,box.y+box.height/2)
 await p.waitForTimeout(900)
 const won=await read()
 assert.equal(won.rev,before.rev+1)
 assert.equal(won.activity.phase,'won')
 assert.deepEqual(won.study,before.study)
 assert.deepEqual((await actions()).filter(k=>k==='journal'||k==='summary'),['journal'])
 console.log('PASS 1-2 one action, accessible cue, double tap commits once, only one journal')
 await load(story)
 const s=await read()
 await snap('story')
 const button=(await actions()).find(k=>k.startsWith('plot-next-start-'))
 assert.ok(button,await actions())
 await tap(button)
 await p.waitForTimeout(600)
 const landed=await read()
 assert.equal(landed.voyage.screen,'fight')
 assert.equal(landed.rev,s.rev+1)
 assert.match(landed.activity.id,/pal52-/)
 assert.deepEqual(landed.study.history,s.study.history)
 console.log('PASS final scene lands once with crab')
 // 1-6 has a root only on a return trip. Both hulls must be inspectable
 // with no charge, beside the active root and after spending it.
 const replay=play(voyage14('F02',true))
 replay.act('travel',{area:0})
 replay.act('sail',{node:'1-6'})
 replay.act('land',{key:'B'})
 assert.ok(replay.state.activity.reef.root)
 const unlit=replay.state
 replay.act('charge');replay.pick()
 const lit=replay.state
 const wave=replay.act('attack',{skill:'light'})
 for(const [width,height] of [[844,390],[771,221]]){
   await p.setViewportSize({width,height})
   const inspect=async(name,active)=>{
     const b=await read(),key=id=>p.locator('[data-action="'+id+'"]:enabled')
     await snap('root-'+name+'-'+width)
     const tender=await key('seeTender').boundingBox()
     assert.ok(tender)
     const moor=await key('moor').count()?await key('moor').boundingBox():null
     assert.equal(!!moor,active)
     if(moor)assert.ok(moor.x>=tender.x+tender.width)
     // Physical hull centres, independent of the placement of the hit area.
     const points=width===844?[[63,374],[126,372]]:[[103,212],[142,209]]
     for(const [x,y] of points){
       await p.touchscreen.tap(x,y)
       await p.waitForTimeout(275)
       assert.match(await p.locator('#status').textContent(),/客船.*油艇.*灯油/)
       await hit('close')
       assert.deepEqual(await read(),b)
     }
   }
   await load(unlit);await inspect('unlit',false)
   await load(lit);await inspect('lit',true)
   await hit('moor',500);await reload()
   const used=await read()
   assert.equal(used.rev,lit.rev+1)
   assert.equal(used.activity.reef.moor,0)
   await inspect('used',false)
   await load(wave)
   await snap('heavy-'+width)
   const region=async id=>p.locator('[data-action="'+id+'"]:enabled').boundingBox({timeout:2000})
   assert.equal(await p.locator('[data-action="brace"]').count(),0)
   const guard=await region('guard'),root=await region('moor')
   const dx=Math.min(guard.x+guard.width,root.x+root.width)-Math.max(guard.x,root.x)
   const dy=Math.min(guard.y+guard.height,root.y+root.height)-Math.max(guard.y,root.y)
   assert.ok(dx<=0||dy<=0,JSON.stringify({guard,root}))
   console.log('Separated',width,JSON.stringify({guard,root}))
   await hit('moor',400)
   const tied=await read()
   assert.equal(tied.activity.reef.moor,1)
   assert.equal(tied.activity.roundsDone,wave.activity.roundsDone)
   assert.deepEqual(tied.study,wave.study)
   await load(wave)
   await hit('guard',500)
   const blocked=await read()
   assert.equal(blocked.activity.reef.moor,undefined)
   assert.equal(blocked.activity.roundsDone,wave.activity.roundsDone+1)
   assert.equal(blocked.activity.turns.at(-1).skill,'guard')
   assert.deepEqual(blocked.study,wave.study)
   console.log('PASS distinct heavy wave and root',width)
   console.log('PASS replay 1-6',width,'touch both hulls before and after mooring, one save')
 }
 assert.deepEqual(errors,[])
}finally{await close();await browser.close()}
