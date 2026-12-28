import {goldRun} from './v060-pilot.mjs'
import {champ} from './v025-fixtures.mjs'
import {play} from './seas-fixtures.mjs'
import {steer} from './v059-steer.mjs'
import {pilots} from './v058-pilot.mjs'
import {familyId} from '../src/domain/homeward.ts'
import {grade,course,tide,keepsakes,portOf} from '../src/domain/tides.ts'
import assert from 'node:assert/strict'

export const input=(q,action,f,j)=>({area:portOf(q),key:'strike',action,attempt:q,family:familyId(+f),option:String(j)})
export function sail(g,i,log){
 const {q}=course(i,g.state.voyage.tides?.ports?.[i])
 for(let n=0;n<log.length;n+=2)g.act('tide',input(q,n/2,log[n],log[n+1]))
 return tide(i,g.state.voyage.tides.ports[i].last)
}
export function startAt(n=33){
 const g=play(champ)
 for(let k=0;k<n;k++){
   const i=k%11,r=course(i,g.state.voyage.tides?.ports?.[i])
   assert.equal(grade(sail(g,i,goldRun(r.q).log)),3)
 }
 assert.equal(keepsakes(g.state).gold,n)
 return g
}
export function trace(s,d,crew=pilots){
 const stars=keepsakes(s).stars,g=stars.gates[d],r=course(g.i,s.voyage.tides.ports[g.i])
 let b=tide(g.i,r),log=r.log
 while(!b.end){
   const {f,j,next}=steer(b,g.goal,crew)
   b=next
   log+=String(f)+j
 }
 return {g,b,log}
}
export function voyage(g,index){
 for(let n=0;n<3;n++){
   const {g:v,b,log}=trace(g.state,index>>n&1)
   assert.ok(b.pilots[v.goal]>=0&&b.won)
   sail(g,v.i,log)
 }
 const a=keepsakes(g.state).stars
 assert.equal(a.recent.id,index)
 return a
}
