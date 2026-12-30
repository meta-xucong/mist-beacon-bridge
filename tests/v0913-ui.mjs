import {resolve} from 'node:path'
import {writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {launch,readScenes} from './browser.mjs'
import {island,current} from './v031-play.mjs'
import {normal,beats,use,next,purple} from './v076-fixtures.mjs'
import {present} from '../src/ui/model.ts'
const browser=await launch()
const results={}
try{
 const v93=process.argv.includes('--v093')
 const prior=resolve(v93?'dist/雾海灯塔队-V1.0.0-rc.1.html':'dist/雾海灯塔队-V0.91.2.html')
 const {p,btn,read,load,hit,reload,snap,close}=await island(browser,390,844,'same',true)
 const ids=()=>p.locator('button[data-action]:enabled').evaluateAll(bs=>bs.map(b=>b.dataset.action))
 const shot=async n=>{await snap(n);results[n]=await ids()}
 async function resize(w,h){
   await p.setViewportSize({width:w,height:h})
   await p.waitForTimeout(250)
 }
 const cases=[]
 for(const node of ['1-4','2-3','3-3','4-2']){
   const g=normal(node)
   cases.push([node,g.state])
   const [x]=beats(g.state.activity)
   use(g,...x)
   cases.push([node+'-2',g.state])
 }
 cases.push(['gold',next(purple('3-3')).state])
 for(const [name,s] of cases){
   const m=present(s)
   console.log(name,'crew',m.party.map(v=>v.id).join('/'),'formation',m.formation,'openings',m.openings.map(a=>a.id),'partner',m.partner?.id,'sig',m.sea?.available,'o',m.options.map(o=>[o.skill,o.fog,o.health,o.energy,o.duet?.combo,o.link]))
   if(process.argv.includes('--compare')){
     await load(s,prior);await readScenes(p);await shot('old-'+name)
   }
   await load(s,current);await readScenes(p)
   const before=await read()
   await shot('main-'+name)
   assert.equal(await btn('invite').count(),0)
   const more=await btn('showRoutes').count()
   if(v93){
     assert.equal(more,Number(!!m.openings.length))
     assert.ok(!results['main-'+name].some(k=>['compare','switch'].includes(k)))
     if(results['old-'+name])assert.ok(results['main-'+name].length<=results['old-'+name].length)
   }
   if(more){
     await hit('showRoutes')
     await shot('routes-'+name)
     for(const a of m.openings)assert.ok((await ids()).includes(a.id))
     assert.deepEqual(await read(),before)
     if(name==='3-3'){
       await reload()
       await readScenes(p)
       assert.equal(await btn('showRoutes').count(),1)
       assert.deepEqual((await read()).activity,before.activity)
     }else{
       if(name==='gold'){
         await p.keyboard.press('Escape');await p.waitForTimeout(350)
       }else await hit('foldBack')
       assert.deepEqual(await read(),before)
       assert.deepEqual(await ids(),results['main-'+name])
     }
   }
   if(name==='1-4'||name==='3-3'||name==='gold'){
     for(const [w,h] of [[320,568],[568,320],[640,294],[844,390],[1366,768]]){
       await resize(w,h)
       await shot(name+'-'+w)
       if(more){
         await hit('showRoutes')
         await shot('more-'+name+'-'+w)
         await hit('foldBack')
       }
     }
     await resize(390,844)
   }
   if(name==='3-3'){
     const hand=results['main-'+name].find(id=>id.startsWith('quickCrew-'))
     const r=await btn(hand).boundingBox()
     const x=r.x+r.width/2,y=r.y+r.height/2
     const saved=await read()
     await p.mouse.move(x,y);await p.mouse.down();await p.waitForTimeout(230)
     await shot('held')
     await p.mouse.move(10,10,{steps:6});await p.mouse.up()
     assert.deepEqual(await read(),saved)
     await hit(hand)
     assert.equal((await read()).activity.active,hand.slice(10))
     await shot('swapped')
   }
 }
 if(v93&&process.argv.includes('--compare')){
   const rows=Object.keys(results).filter(k=>k.startsWith('main-')&&k!=='main-gold')
   assert.equal(rows.length,8)
   const total=prefix=>rows.reduce((n,k)=>n+results[k.replace('main-',prefix)].length,0)
   assert.ok(total('main-')<total('old-'))
   console.log('V093 same save',total('old-'),total('main-'))
 }
 writeFileSync(v93?'artifacts/v093/same/view.json':process.argv.includes('--v100')?'artifacts/v100/same/view.json':'artifacts/v0913/same/view.json',JSON.stringify(results,null,2))
 await close()
 console.log('PASS V0913 isolated plain, assisted, gold, preview, drag cancel, keyboard, resize, reload, real switch')
}finally{await browser.close()}
