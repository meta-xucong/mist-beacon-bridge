// Reproduce the 9th trip of the V0.60 touch run, including the wrong
// shorter-but-lower-tier number that previously appeared beside one pearl.
import assert from 'node:assert/strict'
import {startAt,sail} from './v059-pilot.mjs'
import {goldRun,plan} from './v060-pilot.mjs'
import {keepsakes,course} from '../src/domain/tides.ts'

const crew=[1,3,0,2,4,5,6,7,8,9]
const g=startAt(32)
sail(g,0,goldRun(297).log)
sail(g,10,goldRun(272).log)
const map=s=>keepsakes(s).stars
const story=[]
const gold=g.state
let before,final,first
for(const d of [5,0,1,2,3,4,6,7,0]){
 for(let j=0;j<3;j++){
   const s=map(g.state),{i,goal}=s.gates[d>>j&1],kind=s.race?.kind,finish=s.chase?.[j]
   const q=course(i,g.state.voyage.tides.ports[i]).q
   const line=plan(q,crew,{kind,goal,finish,budget:750})??
     plan(q,crew,{kind,goal,finish,gold:false,budget:1000})??
     plan(q,crew,{goal,finish,gold:false,budget:1200})
   assert.ok(line)
   if(s.lap===8){
     story.push(line.b.step)
     if(j===2){before=g.state;final=line}
   }
   sail(g,i,line.log)
 }
 if(d===5)first=g.state
 if(d===5)g.act('tide',{key:'constellation',area:5})
}
const end=map(g.state)
export {before,final,first,gold}
export const ninth=g.state
export const mirror=['018002','511100320250','300221005142000231']
export const fast=ninth.voyage.tides.atlas.recent.map(r=>r.log)
assert.equal(end.caught.count,1)
assert.deepEqual(story,[3,5,7])

import {solve} from './v058-pilot.mjs'
import {play} from './seas-fixtures.mjs'
import {voyage} from './v059-pilot.mjs'
export function fountainStart(){
 const file=play(first)
 voyage(file,0)
 paintTrip(file,[0,1,2])
 return file.state
}
function paintTrip(slot,order){
 for(const f of order){
   const {i}=map(slot.state).gates[0],q=course(i,slot.state.voyage.tides.ports[i]).q
   sail(slot,i,solve(q,'surf',[f]).log)
 }
}
export function newColours(file){
 paintTrip(file,[0,0,0]);paintTrip(file,[0,0,0]);paintTrip(file,[2,1,0])
 return file.state
}

// Alternate a fresh opener and a second passenger along the moving crest.
import {startTide,stroke} from '../src/domain/tides.ts'
export const duo=ninth.voyage.tides.atlas.recent.map(({q,log})=>{
 let b=startTide(q),line=''
 while(!b.end){
   const f=(+log[0]+1+b.step%2)%10,j=b.flow.start
   line+=String(f)+j
   b=stroke(b,f,j).next
 }
 assert.ok(b.won)
 return line
})
