import type {Args,Game} from './model.ts'
import {family} from './content.ts'
import type {Route} from './crossing.ts'

export type Arrival=Route|'old'
export type Outing={bay:Arrival;water:number;pilot:string;star:number;path:string}
export type Lanterns={live?:Outing;last?:Outing;best?:Record<number,Outing>}
export const startPier=4
export const shores=[3,11]
export const drifts=[[0,2,9],[2,8,10],[2,7,9]]
export const charAt=(n:number)=>n.toString(12)
export const tile=(s:string)=>parseInt(s,12)
const validWater=(n:number)=>Number.isInteger(n)&&n>=0&&n<drifts.length
const delta=(a:number,b:number)=>[b%4-a%4,Math.floor(b/4)-Math.floor(a/4)]
const neighbours=Array.from({length:12},(_,k)=>Array.from({length:12},(_,i)=>i).filter(i=>{
  const [x,y]=delta(k,i)
  return Math.abs(x)+Math.abs(y)===1
}))
// Water can only flow through unvisited buoys. A player can turn back
// along the trail, but never enter a pocket with no landing ahead.
function exits(k:number,used:Set<number>):boolean{
  if(shores.includes(k))return true
  used.add(k)
  return neighbours[k].some(n=>!used.has(n)&&exits(n,used))
}
export function reach(element:string,at:number,light:number){
  if(at===light)return true
  const [x,y]=delta(at,light)
  return element==='芽'?y===-1&&(x===0||x===1):
    element==='潮'?y===1&&(x===0||x===1):
    element==='焰'&&(y===1&&!x||!y&&x===-1)
}
export function drift(t:Outing){
  const member=family(t.pilot)
  if(!member||!validWater(t.water)||typeof t.path!=='string'||t.path.length>10||!/^[0-9ab]*$/.test(t.path))return
  const lights=drifts[t.water],trail=[startPier],caught:number[]=[],gains:number[][]=[]
  const used=new Set(trail)
  let at=startPier
  for(const code of t.path){
    const n=tile(code)
    if(shores.includes(at)||used.has(n)||!neighbours[at].includes(n))return
    const net=shores.includes(n)?[]:lights.filter(l=>!caught.includes(l)&&reach(member.element,n,l))
    caught.push(...net)
    gains.push(net)
    trail.push(n);used.add(n);at=n
  }
  const end=shores.indexOf(at)
  const open=end<0?neighbours[at].filter(n=>!used.has(n)&&exits(n,new Set(used))):[]
  if(end<0&&!open.length)return
  const assist=end>=0&&!!t.star&&caught.length===2
  return {at,end,open,caught,lights,gains,trail,assist,total:caught.length+Number(assist),steps:t.path.length}
}
export type Water=NonNullable<ReturnType<typeof drift>>
export function keepsake(t:Outing){
  const b=drift(t)!
  return {key:t.water*2+b.end,rank:b.total*100+b.caught.length*12-b.steps,...b}
}
export function litQuay(l?:Lanterns){
  const ks=Object.keys(l?.best??{})
  return [0,1].map(side=>ks.some(id=>+id%2===side))
}
const shape=(o:object,keys:string[])=>!!o&&typeof o==='object'&&!Array.isArray(o)&&Object.keys(o).length===keys.length&&keys.every(k=>Object.hasOwn(o,k))
function witnessed(s:Game,t:Outing){
  const v=s.voyage!
  return shape(t,['bay','water','pilot','star','path'])&&typeof t.pilot==='string'&&Object.hasOwn(s.growth.families,t.pilot)&&
    Number.isInteger(t.star)&&(t.star===0||v.pets?.nest?.eggs[t.star]?.step===2)&&
    (t.bay==='old'||Object.values(v.crossings??{}).some(r=>r?.route===t.bay))&&!!drift(t)
}
export function validLanterns(s:Game){
  const l=s.voyage!.lanterns
  if(l===undefined)return true
  if(!l||s.growth.clears.length<6||!shape(l,[...l.live?['live']:[],...l.last?['last','best']:[]])||!l.live&&!l.last)return false
  if(l.live&&(!witnessed(s,l.live)||drift(l.live)!.end>=0))return false
  if(!l.last)return true
  if(!witnessed(s,l.last)||!l.best||Array.isArray(l.best)||typeof l.best!=='object'||Object.keys(l.best).length>6)return false
  for(const [k,t] of Object.entries(l.best)){
    if(!/^[0-5]$/.test(k)||!witnessed(s,t))return false
    const rec=keepsake(t)
    if(rec.end<0||rec.key!==+k)return false
  }
  const r=keepsake(l.last)
  return r.end>=0&&Object.hasOwn(l.best,r.key)&&keepsake(l.best[r.key]).rank>=r.rank
}

export function sailLights(s:Game,a:Args){
  const v=s.voyage!,l=v.lanterns??{},t=l.live
  if(!['map','crew'].includes(v.screen)||s.growth.clears.length<6||v.suspended||s.activity.issued)return false
  if(a.key==='launch'){
    if(t||!shape(a,['key','family','area'])||typeof a.family!=='string'||!Object.hasOwn(s.growth.families,a.family)||!validWater(a.area!))return false
    l.live={bay:v.docking?.route??'old',water:a.area!,pilot:a.family,star:v.pets?.nest?.active??0,path:''}
    v.lanterns=l
    return true
  }
  if(!t||a.area!==t.water||a.option!==t.path||a.family!==t.pilot)return false
  const fields=['key','family','area','option']
  if(a.key==='back'){
    if(!shape(a,fields))return false
    if(t.path)t.path=t.path.slice(0,-1)
    else{
      delete l.live
      if(!l.last)delete v.lanterns
    }
    return true
  }
  if(a.key!=='row'||!shape(a,[...fields,'action'])||!drift(t)!.open.includes(a.action!))return false
  const next={...t,path:t.path+charAt(a.action!)}
  const now=keepsake(next)
  if(now.end<0)l.live=next
  else{
    l.last=next
    const best=l.best??={},old=best[now.key]
    if(!old||now.rank>keepsake(old).rank)best[now.key]={...next}
    delete l.live
  }
  return true
}
