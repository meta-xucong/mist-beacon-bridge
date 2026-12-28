import {stage,maxForm} from './content.ts'
import {lowFog} from './battle.ts'
import type {Game,Command} from './model.ts'
import {debutId} from './debut.ts'

// First contact uses local objects. At the pier the child tries the actual move sequence.
export const greetings:Record<string,readonly string[]>={
  F01:['leaf'],F02:['fish','star'],F03:['sun','moon','sun'],F04:['wedge','tap'],
  F05:['fish','shoal'],F06:['ember','pot'],F07:['letter','post'],
  F08:['lamp'],F09:['ring','echo'],F10:['nut','log','nut']
}
export const drills:Record<string,readonly string[]>={
  F01:['light','light'],F02:['burst'],F03:['burst','light'],F04:['guard']
}
export const shoreTasks:Record<string,string>={F05:'ripple',F08:'kindle'}
export const familiar=(id:string)=>Object.hasOwn(drills,id)
export type Memory={kind:'harbor'|'legacy'}|{kind:'fight';node:string;act:'清雾'|'挡浪'|'救船'}
export interface Companions {
  nest?:import('./encounter.ts').StarNest
  wins?:import('./partnerLevel.ts').Victories
  guest?:string
  drill?:string
  at:number
  memories:Record<string,Memory>
  crown?:'kept'|'worn'
}
export const groves=['1-2','1-3','1-5']
const site=(s:Game)=>1+((s.lap??1)%3+['F01','F02','F03'].indexOf(s.voyage!.starter!)+1)%3
export const petals=(s:Game)=>groves.filter(k=>s.growth.clears.includes(k)).length
export function companions(s:Game):Companions{
  if(s.voyage?.pets)return s.voyage.pets
  const memories:Record<string,Memory>={}
  if(s.voyage?.starter&&maxForm(s.growth.xp)>=2)
    for(const id of Object.keys(s.growth.families))if(familiar(id))memories[id]={kind:'legacy'}
  return {at:s.voyage?.starter?site(s):3,memories}
}
// A locked old run finishes on its opening rules. Snapshot exemptions only once.
export function settlePets(s:Game){
  const v=s.voyage
  if(v?.starter&&!v.pets&&!v.suspended&&!['fight','story'].includes(v.screen))v.pets=companions(s)
}
export function needsPractice(s:Game,id:string){
  return familiar(id)&&s.growth.families[id]===1&&!companions(s).memories[id]
}
export function remember(s:Game){
  const p=s.voyage?.pets,a=s.activity
  if(!p)return
  const helper=debutId(a.id)
  if(helper&&a.turns?.length&&familiar(helper)&&!p.memories[helper])
    p.memories[helper]={kind:'fight',node:a.node,act:a.node==='1-6'?'挡浪':helper==='F04'&&a.node==='1-3'?'救船':'清雾'}
  let fog=a.reef?.pattern?3:a.startFog??stage(a.node).initialFog,guard=false
  for(const t of a.turns??[]){
    const id=t.active,blocked=t.skill==='guard'&&!guard&&t.incoming>0
    const act=blocked?'挡浪':t.rescue?(t.secured||['拉回','推木','护艇','接船','破浪','余火开门'].includes(t.rescue.event)?'救船':null):
      t.fog<fog?'清雾':null
    if(act&&familiar(id)&&!p.memories[id]&&s.growth.families[id])p.memories[id]={kind:'fight',node:a.node,act}
    fog=t.fog;guard=t.skill==='guard'
  }
}
export function visit(s:Game,c:Command){
  const v=s.voyage!,p=v.pets,{key,family:id}=c.args
  if(!p||v.suspended||!id)return false
  if(Object.hasOwn(shoreTasks,id)){
    if(c.type!=='rehearse'||Object.keys(c.args).length!==2||v.screen!=='crew'||!s.growth.families[id]||key!==shoreTasks[id]||p.memories[id])return false
    p.memories[id]={kind:'harbor'}
    return true
  }
  if(!familiar(id))return false
  if(c.type==='rehearse'){
    if(v.screen!=='crew'||!needsPractice(s,id)||key!==drills[id][Number(p.drill===id)])return false
    if(drills[id].length===2&&p.drill!==id){p.drill=id;return true}
    delete p.drill
    p.memories[id]={kind:'harbor'}
  }else{
    if(id!=='F04'||!['map','crew'].includes(v.screen)||petals(s)<p.at)return false
    if(key==='give'&&!p.crown)p.crown=s.growth.families.F04?'worn':'kept'
    else if(key==='wear'&&p.crown==='kept'&&s.growth.families.F04)p.crown='worn'
    else if(key==='keep'&&p.crown==='worn')p.crown='kept'
    else return false
  }
  return true
}
export function gestures(a:Game['activity']){
  return a.reef?.hunt?['ring','cast']:greetings[stage(a.node).family]
}
export function meeting(s:Game){
  const a=s.activity,id=stage(a.node).family
  if(a.contact&&a.contact.length<gestures(a)?.length)return {id,step:a.contact.length,key:gestures(a)[a.contact.length]}
}
export const canGreet=(s:Game)=>!!s.voyage?.pets&&!s.activity.mission&&
  (familiar(stage(s.activity.node).family)||!!s.activity.sea&&Object.hasOwn(greetings,stage(s.activity.node).family))
export function validPets(s:Game){
  const a=s.activity,v=s.voyage!,p=v.pets,g=s.growth,d=stage(a.node)
  if(p?.guest!==undefined&&(!g.families[p.guest]||!/^F(0[1-9]|10)$/.test(p.guest)||
    s.study.bonds?.at(-1)?.family!==p.guest))return false
  if(a.id.includes('/pal52')){
    const id=debutId(a.id)
    if(!p||!id||a.id.split('/pal52').length!==2||a.mission||v.screen==='story'||
      !s.study.bonds?.some(b=>b.family===id&&b.run!==a.id)||
      (a.outcome?!a.reward:g.clears.includes(a.node)||p.guest!==id))return false
  }
  if(!p)return p===undefined&&a.contact===undefined&&!a.id.includes('/pets12')
  if(!v.starter||p.at!==site(s)||!p.memories||Array.isArray(p.memories)||typeof p.memories!=='object')return false
  if(p.drill!==undefined&&(v.screen!=='crew'||typeof p.drill!=='string'||!needsPractice(s,p.drill)||drills[p.drill].length!==2))return false
  if(p.crown!==undefined&&(petals(s)<p.at||p.crown!=='kept'&&(p.crown!=='worn'||!g.families.F04)))return false
  for(const [id,m] of Object.entries(p.memories)){
    if(!g.families[id])return false
    if(Object.hasOwn(shoreTasks,id)){
      if(m?.kind!=='harbor'||Object.keys(m).length!==1)return false
      continue
    }
    if(!familiar(id))return false
    if(m.kind==='fight'){
      if(!g.clears.includes(m.node)||!['清雾','救船','挡浪'].includes(m.act))return false
    }else if(m.kind!=='harbor'&&(m.kind!=='legacy'||maxForm(g.xp)<2))return false
  }
  if(Object.keys(g.families).some(id=>familiar(id)&&g.families[id]>1&&!p.memories[id]))return false
  if(a.contact!==undefined){
    const keys=gestures(a)
    if(a.reef?.hunt&&(a.phase!=='won'||a.outcome!=='clear'||(a.contact?.length===keys.length)!==!!a.joined))return false
    if(!d.invite&&!a.reef?.hunt||!canGreet(s)||!Array.isArray(a.contact)||a.contact.length>keys.length||
      a.contact.some((k,i)=>keys[i]!==k))return false
    if(meeting(s)&&(!(v.suspended||v.screen==='fight')||a.issued||!a.health||g.families[d.family]||
      !(a.phase==='choose'&&lowFog(a.fog,d.initialFog)||a.phase==='won'&&a.outcome==='clear')))return false
  }
  if(a.id.includes('/pets12')&&canGreet(s)&&(a.phase==='invite'||a.pausedInvite||a.joined&&!a.volley?.shot?.net)&&(!a.contact||meeting(s)))return false
  return true
}
