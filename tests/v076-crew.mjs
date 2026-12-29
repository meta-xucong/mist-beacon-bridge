import {scores} from '../src/domain/pennants.ts'
import {play} from './seas-fixtures.mjs'
import {normal,race,next} from './v076-fixtures.mjs'
import {planFor,best} from './v076-plans.mjs'
import {target,ownedSky} from '../src/domain/voyageStars.ts'

export const at=(s,node=s.activity.node)=>s.voyage.rivals[node].race.sail
export function startFrom(source,node='2-2'){
 const g=play(source)
 g.act('sail',{node})
 let s=race(normal(node,g.state)).state
 for(let i=0;i<7;i++){
  const r=s.voyage.rivals[node].race
  if(r&&scores(r).best>=12)break
  s=race(next(s)).state
 }
 return s
}
export function storyFrom(s){
 const g=play(s)
 g.act('claim',{node:s.activity.node,key:'race74',option:s.activity.id})
 return g
}
export function cross(s,key){
 for(const c of key)s=race(next(s),c==='2').state
 return s
}
export function travel(s,n){
 for(let j=0;j<n;j++){
   const choice=best(planFor(s))
   s=cross(s,choice.key)
 }
 return s
}
export function makeTeam(s){
 const node=s.activity.node,goal=target(node,at(s),ownedSky(s.growth.families))
 const team=s.growth.squad
 const variants=[team]
 for(const id of Object.keys(s.growth.families))if(!team.includes(id))
   for(const drop of team)variants.push(team.map(x=>x===drop?id:x))
 const options=variants.filter(t=>!goal||t.includes(goal)).flatMap(t=>planFor(s,node,t).map(r=>({...r,party:t})))
 return best(options)
}
export function sailOne(s,option){
 const g=storyFrom(s),node=s.activity.node
 const team=g.state.growth.squad
 const i=team.findIndex((id,k)=>option.party[k]!==id)
 if(i>=0)g.act('exchange',{family:option.party[i],key:team[i],node,option:'sky76'})
 return cross(race(normal(node,g.state),option.key[0]==='2').state,option.key.slice(1))
}
