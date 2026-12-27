import type {Game,Args} from './model.ts'
import {passage} from './seas.ts'

export const trails=[
  {family:'F05',name:'月珀',path:'月星月',keys:'星月日'},
  {family:'F08',name:'金烬',path:'火日星',keys:'星火日'},
  {family:'F10',name:'北斗',path:'星月火星',keys:'火星月'}
]
export type Trails=Record<string,string>
export function habitat(s:Game,area:number){
  const v=s.voyage,trail=trails[area-1]
  if(!v||!trail||!Object.hasOwn(s.growth.families,trail.family)||
     !Object.values(v.fleet??{}).some(run=>run.node.startsWith((area+1)+'-')&&passage(run).boats===2))return
  return {...trail,found:v.trails?.[trail.family]??''}
}
export function followTrail(s:Game,{family,key}:Args){
  // A visit from the games menu must not move the story ship. Still require
  // both the companion and a two-boat crossing on that companion's own island.
  const v=s.voyage!,site=habitat(s,trails.findIndex(t=>t.family===family)+1)
  if(v.screen!=='map'||v.suspended||!site||family!==site.family||!key||
     site.path[site.found.length]!==key)return false
  ;(v.trails??={})[family]=site.found+key
  return true
}
export function validTrails(s:Game){
  const values=s.voyage?.trails
  if(values===undefined)return true
  if(!values||Array.isArray(values)||typeof values!=='object')return false
  for(const [id,found] of Object.entries(values)){
    const idx=trails.findIndex(a=>a.family===id)
    const site=habitat(s,idx+1)
    if(!site||typeof found!=='string'||!found||!site.path.startsWith(found))return false
  }
  return true
}
