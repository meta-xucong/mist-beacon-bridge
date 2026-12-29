import type {Args,Game} from './model.ts'
import {family} from './content.ts'
import type {Route} from './crossing.ts'
import {tides} from './currentCharts.ts'
import {ringCourse} from './ringWaters.ts'

export type Arrival=Route|'old'
export type Outing={bay:Arrival;water:number;pilot:string;star:number;path:string;card?:number}
type Relay={page:number;rows:Outing[];previous?:Outing[];last?:Outing;best?:Outing[]}
export type Lanterns={relay?:Relay;live?:Outing;last?:Outing;best?:Record<number,Outing>;night?:{last:Outing;album:Record<string,string>}}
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
// A reachable shore is terminal. In particular we cannot row through the
// tree to reach the boats. Use the same flood fill for hints and legality.
function exits(k:number,used:Set<number>,via=-1):number{
  if(k===via)via=-1
  const end=shores.indexOf(k)
  if(end>=0)return via<0?1<<end:0
  used.add(k)
  let mask=0
  for(const n of neighbours[k])if(!used.has(n))mask|=exits(n,used,via)
  // A route through the buoy can leave and rejoin a different branch.
  used.delete(k)
  return mask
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
  const course=ringCourse(t.pilot,t.card)
  if(t.card!==undefined&&(!course||t.water!==t.card%3||t.star!==0))return
  const lights=course?.lamps??drifts[t.water],trail=[startPier],caught:number[]=[],gains:number[][]=[]
  const used=new Set(trail)
  if(course?.rock!==undefined)used.add(course.rock)
  let at=startPier
  for(const code of t.path){
    const n=tile(code)
    if(shores.includes(at)||used.has(n)||!neighbours[at].includes(n))return
    const actor=course?.mate&&used.has(course.buoy)?family(course.mate):member
    const net=shores.includes(n)?[]:lights.filter(l=>!caught.includes(l)&&reach(actor.element,n,l))
    caught.push(...net)
    gains.push(net)
    trail.push(n);used.add(n);at=n
  }
  const end=shores.indexOf(at)
  const banks:Record<number,number>={}
  const open=end<0?neighbours[at].filter(n=>{
    if(used.has(n))return false
    const mask=exits(n,new Set(used))
    if(mask)banks[n]=mask
    return !!mask
  }):[]
  if(end<0&&!open.length)return
  const assist=end>=0&&!!t.star&&caught.length===2
  const hoop=!!course&&used.has(course.buoy)
  // Guide only. The player can still take any legal fork, undo or land
  // without a medal. Do not solve the catching puzzle here.
  const through:Record<number,number>=course&&!hoop?
    Object.fromEntries(open.map(n=>[n,exits(n,new Set(used),course.buoy)])):banks
  const completed=hoop&&end===course!.side&&caught.length===3
  return {at,end,open,banks,through,caught,lights,gains,trail,assist,total:caught.length+Number(assist),steps:t.path.length,course,hoop,completed}
}
export type Water=NonNullable<ReturnType<typeof drift>>
// Per water and shore, across all three net types. Verified against every
// simple crossing in v068.test. This is a display distinction only.
const shortest=[4,6,6,6,4,4]
export function shortestCatch(water:number,b:Water){
  return !b.course&&b.end>=0&&b.caught.length===3&&shortest[2*water+b.end]===b.steps
}
export function sixCrowns(l?:Lanterns){
  return !!l?.best&&Object.keys(l.best).length===6&&Object.values(l.best).every(t=>{
    const b=drift(t)
    return !!b&&shortestCatch(t.water,b)
  })
}
export const ringId=(pilot:string,card:number)=>pilot+'-'+card
export function mastered(l:Lanterns){
  const album=l.night?.album
  return !!album&&Object.keys(album).length===60&&Object.entries(album).every(([k,path])=>
    path.length===ringCourse(k.slice(0,3),+k[4])?.par)
}
export const firstChart=(l:Lanterns)=>6+3*(l.relay?.page??0)
export const nextChart=(l:Lanterns)=>firstChart(l)+Math.min(2,l.relay?.rows.length??0)
export const detour=(t:Outing)=>t.path.length-ringCourse(t.pilot,t.card)!.par
export const relayScore=(rows:Outing[])=>{
  const lengths=rows.map(detour)
  return {golds:lengths.filter(x=>!x).length,extra:lengths.reduce((a,n)=>a+n,0)}
}
function betterThan(rows:Outing[],old:Outing[]){
  const a=relayScore(rows),b=relayScore(old)
  return a.golds>b.golds||a.golds===b.golds&&a.extra<b.extra
}
export function inPhoto(l:Lanterns,id:string){
  return Object.values(l.best??{}).some(t=>t.pilot===id)||
    Object.keys(l.night?.album??{}).some(k=>k.startsWith(id+'-'))
}
export function nextRing(l:Lanterns,id:string){
  for(let k=0;k<6;k++)if(!l.night?.album[ringId(id,k)])return k
  for(let k=0;k<6;k++)if(l.night!.album[ringId(id,k)].length>ringCourse(id,k)!.par)return k
  return 0
}
// Locate a real fork in the player's own path. Never reveal a solution.
export function tryFork(t:Outing,light:number){
  const r=drift(t)
  if(!r||r.end<0||!r.lights.includes(light))return
  let earlier:Outing|undefined
  const when=r.gains.findIndex(g=>g.includes(light))
  for(let i=when<0?r.steps-1:when;i>=0;i--){
    const prefix={...t,path:t.path.slice(0,i)},b=drift(prefix)!
    const choices=b.open.filter(n=>n!==r.trail[i+1]&&(b.banks[n]&(1<<r.end)))
    if(!choices.length)continue
    if(choices.some(n=>!shores.includes(n)&&reach(family(t.pilot).element,n,light)))return prefix
    earlier??=prefix
  }
  return earlier??{...t,path:''}
}
export function keepsake(t:Outing){
  const b=drift(t)!
  return {key:t.water*2+b.end,rank:b.total*100+b.caught.length*12-b.steps,...b}
}
// Only called on the transition from a live path to a saved landing.
// Historical last/best alone cannot show whether a record was just set.
export function landing(old:Lanterns|undefined,next:Lanterns|undefined){
  const run=old?.live,t=next?.last
  if(!run||run.card!==undefined||!t||next?.live||run.water!==t.water||run.pilot!==t.pilot||run.star!==t.star||
    run.bay!==t.bay||t.path.slice(0,-1)!==run.path||t.path.length!==run.path.length+1)return
  const result=keepsake(t),saved=next.best?.[result.key],prior=old?.best?.[result.key]
  if(result.end<0||!saved)return
  const previous=prior?keepsake(prior).rank:0
  if(keepsake(saved).rank!==Math.max(previous,result.rank))return
  return !prior?'first':result.rank>previous?'better':result.rank===previous?'tie':'behind'
}
export function litQuay(l?:Lanterns){
  const ks=Object.keys(l?.best??{})
  return [0,1].map(side=>ks.some(id=>+id%2===side))
}
const shape=(o:object,keys:string[])=>!!o&&typeof o==='object'&&!Array.isArray(o)&&Object.keys(o).length===keys.length&&keys.every(k=>Object.hasOwn(o,k))
function witnessed(s:Game,t:Outing,night=false){
  const v=s.voyage!
  return shape(t,['bay','water','pilot','star','path',...night?['card']:[]])&&(!night||Number.isInteger(t.card))&&typeof t.pilot==='string'&&Object.hasOwn(s.growth.families,t.pilot)&&
    Number.isInteger(t.star)&&(t.star===0||v.pets?.nest?.eggs[t.star]?.step===2)&&
    (t.bay==='old'||Object.values(v.crossings??{}).some(r=>r?.route===t.bay))&&!!drift(t)
}
function validRelay(s:Game,l:Lanterns){
  if(!mastered(l))return false
  const base=firstChart(l)
  const allowed=(k:number)=>k>=base&&k<=nextChart(l)
  if(l.live?.card!==undefined&&l.live.card>=6&&!allowed(l.live.card))return false
  if(!l.relay)return true
  const {page,rows,best,last,previous}=l.relay
  if(!shape(l.relay,['page','rows',...previous?['previous']:[],...best?['best']:[],...last?['last']:[]])||
     !Number.isInteger(page)||page<0||page>=tides||page>s.rev||!Array.isArray(rows)||rows.length>3||
     !last&&(rows.length>0||!best)||(page>0||previous)&&(!previous||!best))return false
  const proof=(t:Outing,id:number)=>witnessed(s,t,true)&&t.card===id&&drift(t)!.completed
  for(let i=0;i<rows.length;i++)if(!proof(rows[i],base+i))return false
  if(previous){
    if(!Array.isArray(previous)||previous.length!==3)return false
    const from=6+3*((page+tides-1)%tides)
    for(let i=0;i<3;i++)if(!proof(previous[i],from+i))return false
  }
  if(best){
    if(!Array.isArray(best)||best.length!==3||!Number.isInteger(best[0]?.card)||best[0].card!<6||best[0].card!%3!==0)return false
    for(let i=0;i<3;i++)if(!proof(best[i],best[0].card!+i))return false
    if(rows.length===3&&betterThan(rows,best)||previous&&betterThan(previous,best))return false
    if(!previous&&best[0].card!==base)return false
  }else if(rows.length===3)return false
  if(last){
    if(!witnessed(s,last,true)||!allowed(last.card!))return false
    const b=drift(last)!,prev=rows[last.card!%3]
    if(b.end<0||b.completed&&(!prev||detour(prev)>detour(last)))return false
  }
  return true
}
export function validLanterns(s:Game){
  const l=s.voyage!.lanterns
  if(l===undefined)return true
  if(!l||s.growth.clears.length<6||!shape(l,[...l.live?['live']:[],...l.last?['last','best']:[],...l.night?['night']:[],...l.relay?['relay']:[]])||!l.live&&!l.last)return false
  if(l.live&&(!witnessed(s,l.live,l.live.card!==undefined)||drift(l.live)!.end>=0))return false
  if((l.relay||l.night||l.live?.card!==undefined)&&!l.last)return false
  if(!l.last)return true
  if(!witnessed(s,l.last)||!l.best||Array.isArray(l.best)||typeof l.best!=='object'||Object.keys(l.best).length>6)return false
  for(const [k,t] of Object.entries(l.best)){
    if(!/^[0-5]$/.test(k)||!witnessed(s,t))return false
    const rec=keepsake(t)
    if(rec.end<0||rec.key!==+k)return false
  }
  if((l.night||l.live?.card!==undefined)&&!sixCrowns(l))return false
  if(l.night){
    if(!shape(l.night,['last','album']))return false
    const {last,album}=l.night
    if(!witnessed(s,last,true)||last.card!>=6||!album||typeof album!=='object'||Array.isArray(album)||Object.keys(album).length>60)return false
    for(const [key,path] of Object.entries(album)){
      if(!/^F(0[1-9]|10)-[0-5]$/.test(key))return false
      const pilot=key.slice(0,3),card=+key[4]
      if(!Object.hasOwn(s.growth.families,pilot)||!drift({...last,pilot,card,water:card%3,path})?.completed)return false
    }
    const b=drift(last)!,saved=album[ringId(last.pilot,last.card!)]
    if(b.end<0||b.completed&&(!saved||saved.length>b.steps))return false
  }
  if((l.relay||(l.live?.card??0)>=6)&&!validRelay(s,l))return false
  const r=keepsake(l.last)
  return r.end>=0&&Object.hasOwn(l.best,r.key)&&keepsake(l.best[r.key]).rank>=r.rank
}

export function sailLights(s:Game,a:Args){
  const v=s.voyage!,l=v.lanterns??{},t=l.live
  if(!['map','crew'].includes(v.screen)||s.growth.clears.length<6||v.suspended||s.activity.issued)return false
  if(a.key==='next'){
    const r=l.relay
    if(t||!r||r.rows.length!==3||!r.best||!shape(a,['key','attempt'])||a.attempt!==r.page||!mastered(l))return false
    l.relay={page:(r.page+1)%tides,rows:[],previous:r.rows,best:r.best}
    return true
  }
  if(a.key==='launch'){
    const card=a.attempt
    if(t||!shape(a,['key','family','area',...card!==undefined?['attempt']:[]])||typeof a.family!=='string'||!Object.hasOwn(s.growth.families,a.family)||!validWater(a.area!))return false
    if(card!==undefined&&(!sixCrowns(l)||!ringCourse(a.family,card)||card%3!==a.area))return false
    if(card!==undefined&&card>=6&&(!mastered(l)||card<firstChart(l)||card>nextChart(l)))return false
    l.live={bay:v.docking?.route??'old',water:a.area!,pilot:a.family,star:card===undefined?v.pets?.nest?.active??0:0,path:'',...card!==undefined?{card}:{}}
    v.lanterns=l
    return true
  }
  if(!t||a.area!==t.water||a.option!==t.path||a.family!==t.pilot)return false
  if(a.attempt!==t.card)return false
  const fields=['key','family','area','option',...t.card!==undefined?['attempt']:[]]
  if(a.key==='back'||a.key==='dock'){
    if(!shape(a,fields))return false
    if(a.key==='dock'&&!t.path)return false
    if(t.path&&a.key==='back')t.path=t.path.slice(0,-1)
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
  else if(next.card!==undefined&&next.card>=6){
    const r:Relay=l.relay??{page:0,rows:[]},i=next.card%3,prev=r.rows[i]
    if(now.completed&&(!prev||detour(next)<detour(prev)||detour(next)===detour(prev)&&now.steps<prev.path.length)){
      r.rows[i]={...next}
      if(r.rows.length===3&&(!r.best||betterThan(r.rows,r.best)))r.best=r.rows.map(t=>({...t}))
    }
    r.last=next;l.relay=r
    delete l.live
  }else if(next.card!==undefined){
    const album=l.night?.album??{},key=ringId(t.pilot,next.card)
    if(now.completed&&(!album[key]||album[key].length>now.steps))album[key]=next.path
    l.night={last:next,album}
    delete l.live
  }else{
    l.last=next
    const best=l.best??={},old=best[now.key]
    if(!old||now.rank>keepsake(old).rank)best[now.key]={...next}
    delete l.live
  }
  return true
}
