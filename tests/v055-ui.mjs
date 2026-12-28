import assert from 'node:assert/strict'
import {scaleBook} from '../src/domain/scales.ts'
import {friendly} from './hello.ts'
import {launch} from './browser.mjs'
import {island} from './v031-play.mjs'
import {play,voyage14} from './seas-fixtures.mjs'
import {question} from '../src/domain/content.ts'
import {passage} from '../src/domain/seas.ts'
import {solveIssued} from './answer-ui.mjs'
import {resolve} from 'node:path'
import {writeFileSync} from 'node:fs'
const map=new Map()
voyage14('F02',false,(k,s)=>map.set(k,s),false)
const b=await launch()
const result={}
try{
for(const [name,plan] of [['rush','llb'],['escort','lgl'],['late','lll']]){
 const {p,load,read,hit,snap,close}=await island(b,390,844,'audit55',true)
 await load(map.get('story-2-1'),resolve('dist/雾海灯塔队-个人题库.html'))
 console.log(await p.title())
 await hit('land')
 for(const [i,skill] of Array.from(plan).entries()){
   const s=await read()
   if(s.activity.phase==='won'||s.activity.volley?.held)break
   await snap(name+'-'+i)
   if(name==='rush'&&i===2){
     const label=await p.locator('[data-action=burst]').getAttribute('aria-label')
     assert.match(label,/小艇会掉队/)
   }
   if(name==='escort'&&i===1)assert.match(await p.locator('[data-action=guard]').getAttribute('aria-label'),/撞回合击/)
   await hit(({l:'light',g:'guard',b:'burst'})[skill])
   const q=(await read()).activity.issued
   if(q)await solveIssued(hit,question(q.item),q)
 }
 if((await read()).activity.volley?.held)await hit('shoot-star',620)
 const v=await read(),a=v.activity
 await snap(name+'-win')
 if(a.phase==='won'){await hit('claim');await snap(name+'-map')}
 const receipt=scaleBook(v)
 assert.equal(receipt.gain,{rush:0,escort:2,late:1}[name])
 assert.equal(a.phase,'won')
 assert.equal(passage(a).boats,name==='rush'?1:2)
 assert.equal((await read()).voyage.screen,'map')
 const stat={scales:receipt.count,price:receipt.price,gain:receipt.gain,questions:v.study.history.length-map.get('story-2-1').study.history.length,boats:passage(a).boats,hp:a.health,xp:v.growth.xp,money:v.growth.shells,phase:a.phase,moves:a.turns.map(t=>t.skill),next:(await read()).voyage.screen}
 console.log(stat)
 result[name]=stat
 if(name==='rush'){
   const again=async(node,steps)=>{
     await hit('dest-'+node)
     await hit('land')
     for(const id of steps){
       await hit(id)
       const q=(await read()).activity.issued
       if(q)await solveIssued(hit,question(q.item),q)
     }
     if((await read()).activity.volley?.held)await hit('shoot-star',620)
     assert.equal((await read()).activity.phase,'won')
     await hit('claim')
   }
   await again('2-2',['guard','light'])
   await p.setViewportSize({width:1366,height:768});await p.waitForTimeout(340)
   await snap('gap')
   assert.match(await p.locator('[data-action=dest-2-1]').getAttribute('aria-label'),/小艇避风/)
   assert.match(await p.locator('[data-action=dest-2-2]').getAttribute('aria-label'),/已送达/)
   await again('2-1',['light','guard'])
   await snap('recovered')
   const n=scaleBook(await read()).count
   assert.equal(n,stat.scales+4)
   assert.match(await p.locator('[data-action=dest-2-1]').getAttribute('aria-label'),/已送达/)
   await hit('shop');await hit('tryOn-whale');await snap('discount')
   assert.equal(scaleBook(await read()).price,75-2*n)
 }
 await close()
}
const captures={}
voyage14('F02',false,(key,state)=>{
  if(key==='1-5-2'||key==='story-2-1')captures[key]=state
},true)
for(const [k,s] of Object.entries(captures)){
 const g=play(s),shore=k==='1-5-2'
 if(shore){
   g.act('attack',{skill:'burst'})
   g.act('secure',{key:'bell',option:'steady'})
 }else{
   g.act('land');g.act('attack',{skill:'light'});g.pick()
   g.act('signal');g.act('attack',{skill:'light'})
   g.act('switch',{family:g.state.activity.party[1]})
 }
 const {load,hit,snap,read,close,reload}=await island(b,390,844,'audit55',true)
 await load(g.state);await snap('catch-'+k)
 await hit('friend');await friendly(read,hit)
 const a=(await read()).activity
 if(a.issued)await solveIssued(hit,question(a.issued.item),a.issued)
 await reload()
 const end=await read()
 assert.equal(end.activity.joined,true)
 assert.equal(end.activity.outcome,'invite')
 assert.equal(end.activity.fog,shore?5:2)
 assert.equal(scaleBook(end).gain,1)
 await snap('caught-'+k)
 console.log('PASS low fog',k,end.activity.fog,end.activity.active)
 await close()
}
writeFileSync(new URL(process.argv.includes('--v056')?'../artifacts/v056/visual.json':'../artifacts/v055/visual.json',import.meta.url),JSON.stringify(result))
}finally{await b.close()}
