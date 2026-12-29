import assert from 'node:assert/strict'
import {at,travel,startFrom} from './v076-crew.mjs'
import {lightAll,nextBow,solution} from './v077-fixtures.mjs'
import {ringView,nextSpot,spent} from '../src/domain/starRing.ts'
import {play} from './seas-fixtures.mjs'
import {album} from './v025-fixtures.mjs'
import {drills,needsPractice} from '../src/domain/companions.ts'
import {nativePath} from '../src/domain/relay.ts'
export function masters(){
 const g=play(album)
 g.act('crew')
 for(const id of Object.keys(g.state.growth.families)){
   if(needsPractice(g.state,id))for(const key of drills[id])g.act('rehearse',{family:id,key})
   for(let action=g.state.growth.families[id];action<3;action++)g.act('evolve',{family:id,action,key:'aboard',option:nativePath(id)})
 }
 g.act('harbor')
 return lightAll(travel(startFrom(g.state),6))
}
export function flight(s){
 return ringView(s.activity.node,at(s),false,s.activity.volley.draft??'')
}
export function flyArgs(s,d,dock=false){
 const v=flight(s)
 return {key:d%2?'star':'paw',family:s.activity.party[d>>1],action:3,option:dock?'dock78':'fly78',attempt:v.line.length}
}
export function choose(v,miss=false){
 const {track,bird,lit,line,pos}=v
 const candidates=[0,1,2,3,4,5].filter(d=>!spent(line).includes(d>>1))
 if(bird===undefined&&!miss){
   const ok=solution(track,line)
   if(ok)return Number(ok[line.length])
 }
 const choice=candidates.find(d=>{
   const k=nextSpot(track,pos,line.length,d)
   return (bird!==undefined?k===bird:track.marks.includes(k)&&!lit.includes(k))!==miss
 })
 assert.notEqual(choice,undefined,'Unavailable shot '+line)
 return choice
}
export function finishFlight(g,fail=[],log=()=>{}){
 for(let i=0;i<6;i++){
   const s=g.state,v=flight(s)
   const d=choose(v,fail.includes(v.line.length))
   log(s,v,d)
   g.act('shoot',flyArgs(s,d))
   if(g.state.activity.outcome)return g.state
 }
 throw Error('Failed to reach end')
}
export {at,nextBow,play}
