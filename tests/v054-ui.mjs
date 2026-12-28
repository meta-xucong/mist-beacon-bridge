import assert from 'node:assert/strict'
import {launch,page,url} from './browser.mjs'
import {fileURLToPath} from 'node:url'
import {island} from './v031-play.mjs'
import {play,voyage14} from './seas-fixtures.mjs'

const states=new Map()
voyage14('F02',true,(key,s)=>states.set(key,s))
const file=fileURLToPath(url)
const b=await launch()
try{
 const ctx=await b.newContext()
 const lobby=await page(ctx,390,844)
 assert.match(await lobby.title(),/0\.5[456]\.0/)
 assert.equal(await lobby.locator('button[data-action=start]:enabled').count(),1)
 console.log('Fresh',lobby.url(),b.version())
 await ctx.close()
 const {load,p,snap,hit,go,read,btn,close,reload}=await island(b,390,844,process.argv[2]||'sizes',false)
 const photos=async (name,action)=>{
   for(const [width,height] of [[320,568],[568,320],[771,221],[1366,768],[390,844]]){
     await p.setViewportSize({width,height});await p.waitForTimeout(260)
     if(name==='crew'&&height<530)await p.screenshot({path:'artifacts/v054/'+(process.argv[2]||'sizes')+'/crew-'+width+'.png'})
     else await snap(name+'-'+width)
     const boxes=await p.locator('button[data-action]:enabled').evaluateAll(bs=>bs.map(b=>[b.dataset.action,b.getBoundingClientRect().toJSON()]))
     if(action)assert.ok(boxes.some(([id])=>id===action),name+' '+width+' '+action)
     for(const [id,r] of boxes)if(/^(?:star|captain|bench|place|follow|returnStars)/.test(id)){
       assert.ok(r.x>=-1&&r.y>=-1&&r.right<=width+1&&r.bottom<=height+1,name+' '+id+' '+width)
       assert.ok(r.width>30&&r.height>30,[name,width,id,r.width,r.height].join('/'))
       for(const [key,v] of boxes)if(v!==r){
         const dx=Math.min(r.right,v.right)-Math.max(r.x,v.x),dy=Math.min(r.bottom,v.bottom)-Math.max(r.y,v.y)
         assert.ok(dx<=1||dy<=1,[width,name,key,id,dx,dy].join('/'))
       }
     }
   }
   console.log('PASS',name)
 }
 const g=play(states.get('1-3-1'))
 g.act('switch',{family:'F04'})
 await load(g.state,file);await photos('snail','light')
 await load(g.fight(),file)
 await photos('prize','starEgg-1')
 await hit('starEgg-1')
 await photos('egg','starOrb-0')
 await hit('starOrb-0')
 await photos('born','starTouch-1')
 const one=await read()
 await reload(file)
 assert.deepEqual((await read()).voyage.pets.nest,one.voyage.pets.nest)
 await go('starEgg-1','starTouch-1')
 await photos('follow','returnStars')
 await hit('returnStars')
 const k=play(states.get('album'))
 k.act('crew')
 for(const area of [1,2,3,4])for(const action of [0,1])k.act('starPet',{area,action,key:'touch'})
 await load(k.state,file)
 await photos('crew','starNest')
 await hit('starNest')
 await photos('team','starEgg-4')
 const guard=(await read()).growth.squad[1]
 await hit('bench-'+guard)
 await photos('reserves','place-F03')
 await hit('place-F03')
 await snap('mixed')
 await go('starEgg-4','follow-1')
 await photos('fox','returnStars')
 await hit('returnStars');await hit('back')
 const s=await read()
 assert.equal(s.growth.squad[1],'F03')
 assert.equal(s.voyage.pets.nest.active,4)
 await reload(file)
 assert.deepEqual((await read()).voyage.pets.nest,s.voyage.pets.nest)
 await load(states.get('2-2-0'),file)
 await photos('mirror','light')
 await load(states.get('1-4-2'),file)
 await photos('horn','guard')
 await load(states.get('1-5-2'),file)
 await photos('lantern')
 await close()
 console.log('V0.54 touch, size, slot change, reload OK')
}finally{await b.close()}
