// Check real menus, the back stack and a clean save in both orientations.
import assert from 'node:assert/strict'
import {launch} from './browser.mjs'
import {island} from './v031-play.mjs'
import {existsSync} from 'node:fs'
import {resolve} from 'node:path'
const b=await launch()
try{
 const {p,load,go,snap,read,close}=await island(b,390,844,'family')
 const previous=resolve('dist/雾海灯塔队-V0.98.0.html')
 if(existsSync(previous)){
   const {p,load,go,snap,close}=await island(b,390,844,'family')
   await load(undefined,previous)
   await go('start','adopt-F02','keep-book','books','adult-94','go-family')
   await snap('before-settings')
   await go('home','hub')
   await p.setViewportSize({width:844,height:390});await p.waitForTimeout(550)
   // Keep the actual pre-fix clip for visual comparison. Only the new panel must fit.
   await p.screenshot({path:'artifacts/v099/family/before-hub.png',scale:'css'})
   await close()
 }
 await load()
 await go('start','adopt-F02','keep-book')
 const before=await read()
 const ids=()=>p.locator('button[data-action]:enabled').evaluateAll(a=>a.map(e=>e.dataset.action))
 const screens=async(name,want,omit)=>{
   for(const [width,height] of [[320,568],[568,320],[744,360],[844,390],[390,844],[1366,768]]){
     await p.setViewportSize({width,height});await p.waitForTimeout(480)
     const live=await ids()
     for(const k of want)assert.ok(live.includes(k),name+' missing '+k)
     for(const k of omit)assert.ok(!live.includes(k),name+' duplicate '+k)
     assert.equal(new Set(live).size,live.length)
     await snap(name+'-'+width)
   }
   console.log('PASS',name,(await ids()).join(' '))
 }
 await go('pause')
 await screens('pause',['books','back'],['go-permit'])
 await go('books','adult-94','go-family')
 await screens('settings',['page-1','manage','home'],['books','go-report','go-trends'])
 await go('page-1','page-0','manage','back','close')
 await screens('shelf',['go-family','go-trends','readcourse-math_1a_rjb'],['go-permit'])
 await go('go-trends','go-report','close','close','close','back')
 assert.deepEqual(await read(),before)
 await go('hub')
 await screens('hub',['go-permit'],['books'])
 await go('go-permit','adult-94')
 await screens('family',['books','go-trends','page-1','manage'],['go-report'])
 for(let i=0;i<3;i++){
   await go('books')
   assert(!(await ids()).includes('go-family'))
   assert((await ids()).includes('readcourse-math_1a_rjb'))
   await go('close')
   assert((await ids()).includes('manage'))
 }
 await go('go-trends','go-report','close','close','home')
 assert.deepEqual(await read(),before)
 await close()
 console.log('PASS two paths, 30 layouts, 3 returns without nesting or progress changes')
}finally{await b.close()}
