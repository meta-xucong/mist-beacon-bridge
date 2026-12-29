import assert from 'node:assert/strict'
import {existsSync} from 'node:fs'
import {resolve} from 'node:path'
import {island,current} from './v031-play.mjs'
import {launch} from './browser.mjs'
import {play} from './seas-fixtures.mjs'
import {board,surge,emptyRun,current as lanes} from '../src/domain/homeward.ts'
import {album,champ,marks} from './v025-fixtures.mjs'
import {doubleShot} from '../src/domain/starBow.ts'
import {scaleBook} from '../src/domain/scales.ts'
import {moments} from '../src/domain/moments.ts'

const browser=await launch()
try{
 const {p,go,btn,load,hit,read,snap,reload,close}=await island(browser,390,844,'relay62')
 const resize=async(width,height)=>{await p.setViewportSize({width,height});await p.waitForTimeout(290)}
 async function check(name){
   await snap(name)
   const rows=await p.locator('button[data-action]:enabled').evaluateAll(all=>all.map(b=>[b.dataset.action,b.getBoundingClientRect().toJSON()]))
   for(let i=0;i<rows.length;i++){
     const [a,x]=rows[i]
     for(const [b,y] of rows.slice(i+1)){
       assert.ok(Math.min(x.right,y.right)-Math.max(x.left,y.left)<1||Math.min(x.bottom,y.bottom)-Math.max(x.top,y.top)<1,[name,a,b].join(' '))
     }
   }
 }
 const g=play(album)
 g.act('travel',{area:1});g.act('sail',{node:'2-3'})
 const old=play(g.state)
 old.act('land',{option:'bow'});old.act('attack',{skill:'light'})
 const prior=resolve('dist/雾海灯塔队-V0.61.0.html')
 if(existsSync(prior)){
   await load(old.state,prior)
   const a=await read()
   await reload(current)
   assert.deepEqual((await read()).activity,a.activity)
   const currentTitle=await p.title()
   if(process.argv.includes('--v064'))assert.match(currentTitle,/V0\.64\.0/)
   console.log('V0.61.0 ->',currentTitle,'pending question preserved')
 }
 g.act('land',{option:'relay62'});g.act('attack',{skill:'light'});g.pick()
 await load(g.state)
 console.log(g.state.activity.party)
 await check('ice')
 await resize(320,568);await check('ice-small')
 await resize(844,390);await check('ice-wide')
 await resize(390,844)
 assert.match(await btn('quickCrew-F04').getAttribute('aria-label'),/破冰/)
 await hit('quickCrew-F04')
 assert.equal((await read()).activity.active,'F04')
 await check('ice-relay')
 const same=await read()
 await hit('guard',600)
 const ordinary=(await read()).activity
 assert.ok(ordinary.volley.held)
 assert(!ordinary.party.every(f=>doubleShot(ordinary,f)))
 await check('ordinary')
 await hit('shoot-star',850)
 assert(!scaleBook(await read()).painted)
 await check('ordinary-reward')
 await load(same)
 await hit('light',600)
 const a=(await read()).activity
 assert.ok(a.volley.held)
 assert.ok(a.party.every(f=>doubleShot(a,f)))
 await check('shot')
 await reload()
 await hit('shoot-star',850)
 const result=await read()
 assert.equal(scaleBook(result).painted,true)
 assert.ok(moments(result).some(r=>r.who==='F04'&&r.from&&r.node==='2-3'))
 await check('earned')
 await go('claim','crew')
 await check('crew')
 await hit('crewStories')
 await check('memory')
 await resize(320,568);await check('memory-small')
 await resize(844,390);await check('memory-wide')
 await hit('back')
 assert.deepEqual((await read()).growth,result.growth)
 await resize(390,844)
 await go('crewStories','earlierFeat')
 await check('first-friend')
 await go('laterFeat','back')
 const shop=play(result)
 shop.act('claim');shop.act('shop')
 await load(shop.state)
 await check('shop')
 await hit('crewStories')
 await check('shop-story')
 await hit('back')
 assert.deepEqual((await read()).growth,result.growth)
 console.log('ice & album ok')
 const star=play(album)
 star.act('travel',{area:1});star.act('crew')
 for(const action of [0,1])star.act('starPet',{area:1,key:'touch',action})
 star.act('harbor')
 star.act('sail',{node:'2-4'});star.act('land',{option:'relay62'})
 for(let n=0;n<12&&star.state.activity.phase!=='won';n++){
   const a=star.state.activity
   if(a.issued)star.pick()
   else if(a.volley.held)star.act('shoot',{action:a.roundsDone,key:'star',family:a.party[0]})
   else star.act('attack',{skill:'light'})
 }
 star.act('claim');star.act('shop')
 assert.equal(moments(star.state).at(-1).star,1)
 await load(star.state);await reload()
 await check('first-star-shop')
 await hit('crewStories')
 await check('first-star')
 assert.match(await p.locator('#status').textContent(),/挡住 5/)
 await go('earlierFeat','laterFeat','back')
 assert.deepEqual((await read()).voyage.firstStars,star.state.voyage.firstStars)
 console.log('effective star replay after reload')
 const fire=play(album)
 fire.act('travel',{area:2});fire.act('sail',{node:'3-2'});fire.act('land',{option:'relay62'})
 fire.act('attack',{skill:'light'});fire.pick()
 await load(fire.state)
 await check('furnace')
 assert.match(await btn('quickCrew-F04').getAttribute('aria-label'),/加火，.+大招/)
 await go('quickCrew-F04','light')
 await check('furnace-full')
 assert.match(await btn('burst').getAttribute('aria-label'),/破炉/)
 const h=play(marks.get('map-2-1'))
 h.act('crew')
 await resize(320,568)
 await load(h.state)
 await go('sample-F02','compare-2','path-guard','trialCast')
 assert.equal(await p.locator('[data-action^="spark-"]').count(),0)
 await check('guard')
 await hit('path-chase')
 await check('chase')
 await resize(844,390)
 await check('chase-wide')
 await go('path-guard','trialCast')
 await check('guard-wide')
 await hit('back')
 assert.deepEqual((await read()).growth,h.state.growth)
 console.log('guard & chase trials ok')
 await resize(390,844)
 for(const i of [4,10]){
   const game=play(champ)
   game.act('expedition',{area:i,key:'retry',action:game.state.voyage.homeward.ports[i].run.log.length/3})
   const get=s=>board(i,s.voyage.homeward.ports[i].run??emptyRun(s.voyage.homeward))
   while(!get(game.state).wave){
     const b=get(game.state)
     game.act('expedition',{area:i,key:'cast',action:b.step,family:'F01',option:''+surge(b)+0})
   }
   const before=game.state,base=get(before)
   assert(lanes(base))
   for(const t of [24,25]){
     await load(before)
     await go('go-homeward','port-'+i)
     const btn=p.locator('[data-action^="baton-"][data-action$="-'+t+'"]:enabled')
     const name=await btn.getAttribute('aria-label',{timeout:2500})
     assert.match(name,t===24?/反击/:i===4?/断缆/:/避风/)
     if(t===24){
       await check('boss-'+i)
       await resize(844,390);await check('boss-'+i+'-wide')
       await resize(390,844)
     }
     await hit(await btn.getAttribute('data-action'),515)
     await check('boss-'+i+'-'+t)
     const b=get(await read())
     assert.equal(b.step,base.step+1)
     if(t===24){
       assert(b.ward&&b.riposte)
       const j=['左','中','右'].indexOf(name.match(/下次打(.)列反击/)[1])
       assert.notEqual(surge(b),j)
       await hit('crystal-'+b.step+'-'+j,510)
       assert.equal(get(await read()).ward,false)
       await check('counter-'+i)
     }else if(i===4)assert(b.freed)
     assert.deepEqual((await read()).study,before.study)
   }
 }
 console.log('both boss waves, both actions ok')
 await close()
}finally{await browser.close()}
