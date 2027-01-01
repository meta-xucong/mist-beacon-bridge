// Replay only signed-off, existing routes. This audit never supplies moves to the UI.
import {writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {tides,starDuo} from '../src/domain/currentCharts.ts'
import {drift,shortestCatch,detour} from '../src/domain/lanterns.ts'
import {nextAlbum,nextQuay,studyLeg} from '../src/domain/lanternTargets.ts'
import {ringCourse} from '../src/domain/ringWaters.ts'
import {family} from '../src/domain/content.ts'
import {allPaths,pathText,pilots,crowns,solutions} from '../tests/v069-fixtures.mjs'
import {routes} from '../tests/v070-fixtures.mjs'
const crew=pilots.map(id=>({id,element:family(id).element}))
const gold=crowns().voyage.lanterns
const counts={shores:[],rosters:0,album:0,stages:0,unique:0,parChanges:0,newPaths:0,detours:0}
for(let n=0;n<6;n++){
 const water=n>>1,side=n%2,t=gold.best[n]
 const widths=Object.fromEntries(crew.map(m=>[m.element,allPaths.filter(p=>{
   const b=drift({...t,pilot:m.id,path:pathText(p),star:0})
   return b?.end===side&&shortestCatch(water,b)
 }).length]))
 counts.shores.push({water,side,widths})
 const b=structuredClone(gold)
 delete b.best[n]
 for(let mask=1;mask<1<<crew.length;mask++){
   const members=crew.filter((_,idx)=>mask>>idx&1)
   const goal=nextQuay(b,members)
   assert.equal(2*goal.water+goal.side,n)
   assert.ok(members.some(m=>m.id===goal.pilot))
   if(members.some(m=>widths[m.element]))assert.ok(widths[family(goal.pilot).element])
   counts.rosters++
 }
}
const album={}
for(const id of pilots)for(let k=0;k<6;k++)album[id+'-'+k]=solutions(id,k)[0]
for(const [key,path] of Object.entries(album)){
 delete album[key]
 const proposed=nextAlbum({night:{album}},crew,pilots[0])
 assert.equal(proposed.pilot+'-'+proposed.card,key)
 album[key]=path;counts.album++
}
const seen=new Map()
for(let chart=0;chart<tides;chart++){
 const rows=[],variants=[]
 for(let n=0;n<3;n++){
   const card=6+chart*3+n,[pilot,mate]=starDuo(card),map=ringCourse(pilot,card)
   const key=[...map.lamps,map.buoy,map.rock,map.side].join()
   if(!seen.has(key)){
     const a=routes(pilot,card),b=routes(mate,card)
     assert.ok(a.length&&b.length&&a.every(s=>!b.includes(s)))
     seen.set(key,[a,b])
   }
   const paths=seen.get(key)
   const t={card,bay:'old',water:n,star:0,pilot,path:paths[0][0]}
   assert.ok(drift(t).completed&&!detour(t))
   rows.push(t);variants.push(paths)
 }
 for(const [n,last] of rows.entries()){
   const choice=studyLeg({relay:{page:chart,rows,last}})
   assert.equal(choice.card,last.card)
   assert.notEqual(choice.pilot,last.pilot)
   assert.equal(drift({...last,pilot:choice.pilot}).completed,false)
   assert.ok(drift({...last,pilot:choice.pilot,path:variants[n][1][0]}).completed)
   counts.stages++;counts.newPaths++
   if(ringCourse(choice.pilot,last.card).par!==last.path.length)counts.parChanges++
   for(const [i,options] of variants[n].entries()){
     if(options[0].length===options.at(-1).length)continue
     const extra={...last,pilot:starDuo(last.card)[i],path:options.at(-1)}
     assert.ok(drift(extra).completed&&detour(extra)>0)
     const changed=rows.slice()
     changed[n]=extra
     const goal=studyLeg({relay:{page:chart,rows:changed,last:extra}})
     assert.equal(goal.card,last.card)
     assert.equal(ringCourse(goal.pilot,last.card).par,Math.min(...variants[n].map(a=>a[0].length)))
     counts.detours++
   }
 }
}
counts.unique=seen.size
assert.equal(counts.unique,162)
assert.equal(counts.newPaths,3*tides)
writeFileSync('artifacts/v0994/lanterns.json',JSON.stringify(counts,null,2))
console.log('PASS',counts)
