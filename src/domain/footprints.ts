import {campaign,families} from './content.ts'
import type {Args,Game} from './model.ts'

export type Path='guard'|'chase'
export type Fieldbook={tracks:Record<string,string>;paths:Record<string,Path>}
export const isPath=(k:unknown):k is Path=>k==='guard'||k==='chase'
export const homeland=(id:string)=>campaign.find(d=>d.invite&&d.family===id)!
const object=(o:unknown)=>!!o&&typeof o==='object'&&!Array.isArray(o)
export function printRoute(id:string,lap=1){
  // Rotate the lookout, then follow the animal across a different bank.
  const f=Number(id.slice(1)),a=(lap+f*2+Math.floor(f/3))%3
  return String(a)+(a+1+(f+lap)%2)%3
}
export function sighting(s:Game,id:string){
  const g=s.growth,t=s.voyage!,site=homeland(id)
  const island=Number(site.node[0])-1,owned=!!g.families[id]
  const found=t.fieldbook?.tracks[id]??'',ready=g.clears.length>=6*(island+1)
  const bond=s.study.bonds?.find(b=>b.family===id)
  const met=bond?.run.slice(s.profile.length+1).split('/')[0]
  const first=campaign.find(d=>d.node===met&&(d.invite||met==='1-1')&&d.family===id)?.node
  const open=!site.needClear||g.clears.includes(site.needClear)
  const next=found.length===2&&(!owned||!ready)?
    (!owned?open?site:undefined:campaign[g.clears.length])?.node:undefined
  return {id,island,owned,ready,open,found,first,starter:id===t.starter,site:site.node,next,
    route:printRoute(id,s.lap),path:t.fieldbook?.paths[id]}
}
export const bookOf=(s:Game)=>families.map(f=>sighting(s,f.id))
export const fieldbook=(s:Game)=>s.voyage!.fieldbook??={paths:{},tracks:{}}
export function followPrint(s:Game,a:Args){
  const id=a.family
  if(!id||!families.some(f=>f.id===id)||Object.keys(a).length!==3)return false
  const v=sighting(s,id)
  const step=v.found.length
  if(!v.open&&!v.owned)return false
  if(a.action!==step||step>2||step===2&&(!v.ready||!v.owned)||a.key!==(v.route+'*')[step])return false
  fieldbook(s).tracks[id]=v.found+a.key
  return true
}
export function validBook(s:Game){
  const b=s.voyage!.fieldbook
  if(b===undefined)return true
  if(!s.voyage!.starter||!object(b)||Object.keys(b).length!==2||!object(b.paths)||!object(b.tracks))return false
  for(const [id,v] of Object.entries(b.paths))if(!(s.growth.families[id]>=2)||!isPath(v))return false
  for(const [id,v] of Object.entries(b.tracks)){
    if(!families.some(f=>f.id===id)||typeof v!=='string'||!v||!(printRoute(id,s.lap)+'*').startsWith(v))return false
    if(v.length===3&&(!s.growth.families[id]||!sighting(s,id).ready))return false
  }
  return true
}
