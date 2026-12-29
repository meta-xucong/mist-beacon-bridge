import assert from 'node:assert/strict'
import {ninth,mirror,duo} from './v063-fixtures.mjs'
import {play} from './seas-fixtures.mjs'
import {familyId} from '../src/domain/homeward.ts'
import {duetLine} from '../src/domain/duet.ts'
import {chart,courseMap} from '../src/domain/voyageReplay.ts'
export const sea=s=>s.voyage.tides
export const page=(s,n=8)=>chart(sea(s),n)
export const target=(s,p=page(s))=>courseMap(sea(s).atlas,p).route
export const tactic=(s,p=page(s))=>target(s,p).lights.map(({q,goal},n)=>duetLine(q,goal,p.teams[n]))
export function race(g,k,logs,n=8){
 const p=page(g.state,n)
 g.act('tide',{key:'tripStart',area:n,action:k})
 logs.forEach((log,i)=>{
   assert.ok(log)
   const stamp={area:n,attempt:p.path[i].q,issue:i}
   for(let t=0;t<log.length;t+=2)
     g.act('tide',{key:'tripCast',...stamp,action:t/2,family:familyId(+log[t]),option:log[t+1]})
   if(i<2)g.act('tide',{key:'tripNext',...stamp,action:log.length/2})
 })
 assert.deepEqual(sea(g.state).journal.run.logs,logs)
 g.reload()
}
export function crowned(){
 const g=play(ninth)
 race(g,0,mirror)
 race(g,2,duo)
 g.act('tide',{key:'tripPin',area:8})
 return g
}
