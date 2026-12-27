import {aim,board,fire,source,surge,stars,pearlAt,type SeaBoard} from './homeward.ts'
import {habitat,type Visitor} from './wild.ts'
import {compare} from './regatta.ts'

// Public map selection and deterministic witnesses. No time, storage or private adventure required.
export const fleetRule='ports-1'
export const flags=['独航','捞珠','接力','合围']
export const arrivals=[3,4,10]
export const monthly=[[1,5,4,10,0],[10,6,8,4,2],[1,7,10,8,1],[10,9,4,8,2]]
export const seasons=[[4,5,10],[10,7,4],[8,9,6],[6,8,7]]
export const crew=[0,1,2]
export const guest=(slot:number)=>(slot+1) as Visitor
const range=(n:number,max:number)=>Number.isInteger(n)&&n>=0&&n<max
export const validTrip=(kind:number,slot:number,v:number)=>range(kind,3)&&range(slot,kind?3:4)&&range(v,kind===1?1:4)
export function periodAt(group:number,now:number){
  const d=new Date(now+28800000),year=d.getUTCFullYear(),size=group?3:1
  const m=d.getUTCMonth()-d.getUTCMonth()%size
  return {start:Date.UTC(year,m,1)-28800000,until:Date.UTC(year,m+size,1)-28800000,
    index:(year*12+m)/size}
}
// kind 0 = pennant, 1 = permanent arrival, 2 = seasonal photograph.
export function courseFor(kind:number,slot:number,v:number){
  const row=monthly[v],lead=row[4],mate=(lead+1)%3
  const port=kind===0?row[slot]:kind===1?arrivals[slot]:seasons[v][slot]
  const pair=!kind&&slot===2?{lead,mate,mood:'brave' as const,path:'chase' as const}:undefined
  const friend=kind===2?guest(slot):undefined
  return {port,team:!kind&&!slot?[0]:crew,pair,friend}
}
// One base-nine digit per turn. The tool field is not writable.
export function replayTrip(kind:number,slot:number,v:number,line:string){
  if(!validTrip(kind,slot,v)||typeof line!=='string'||!/^[0-8]{0,33}$/.test(line))return
  const spec=courseFor(kind,slot,v)
  let log='',mask=0
  for(const digit of line){
    const f=Math.floor(+digit/3)
    if(!spec.team.includes(f))return
    mask|=1<<f
    log+=String(f)+(+digit%3)+'0'
  }
  const b=board(spec.port,{edition:33,aid:0,log,friend:spec.friend,pair:spec.pair})
  if(!b)return
  const first=!!line&&+line[0]%3===pearlAt(source(spec.port,0,33))
  const done=kind===1?b.won:kind===2?b.friend===guest(slot)&&!!b.helped:
    [!!line,first,!!b.paired,mask===7][slot]
  const qualified=b.won&&done
  const moment=kind===2?b.helped:kind?b.step:slot===2?b.paired:slot===1?1:slot===3?
    [...line].findIndex((_,i)=>new Set([...line.slice(0,i+1)].map(c=>Math.floor(+c/3))).size===3)+1:b.step
  return {spec,b,mask,first,done,moment:moment||0,qualified,stars:stars(b),steps:b.step}
}
export function forecast(b:SeaBoard,f:number,j:number){
  if(b.end||!range(f,3)||!range(j,3)||!b.left[j])return
  const hit=aim(b,f,j,0),after=fire(b,f,j,0)
  return {...hit,take:after.pearls>b.pearls,hearts:after.hearts,wave:after.wave,won:after.won}
}
export function siteProof(slot:number,path:string){
  if(!range(slot,3)||typeof path!=='string'||!/^[012]{0,6}\*?$/.test(path))return
  const id=guest(slot)
  let s=habitat(id,1,'')
  for(let i=0;i<path.length;i++){
    if(s.caught||(s.ready?path[i]!=='*':!s.options.includes(+path[i])))return
    s=habitat(id,1,path.slice(0,i+1))
  }
  return s
}
type Result={stars:number;steps:number}
export const better=(a:Result,b?:Result|null)=>!b||compare([a.stars,-a.steps],[b.stars,-b.steps])<0
export const pop=(mask:number)=>crew.filter(k=>mask&(1<<k)).length
// Each board has its own eligibility, order, privacy threshold and first difference.
export function merit(tab:number,best:(Result|null)[],cert:number){
  const pieces=best.filter((r):r is Result=>!!r)
  const total=pieces.reduce((n,r)=>n+r.stars,0),steps=pieces.reduce((n,r)=>n+r.steps,0)
  const pet=best[tab-2]
  return tab===0?[total,pieces.length,pieces.filter(x=>x.stars===3).length,-steps]:
    tab===1?[pop(cert),pieces.length,total,-steps]:pet?[pet.stars,-pet.steps]:[0,0]
}
export function prizes(best:(Result|null)[],cert:number,group:number){
  const key=merit(group,best,cert)
  const mask=best.reduce((bits,x,i)=>x?bits|1<<i:bits,0)
  return {mask,complete:group?mask===7:key[0]===12}
}

// Practice on a real pre-impact position. Never use or reveal a full winning route.
export function demonstrates(kind:number,slot:number,t:NonNullable<ReturnType<typeof replayTrip>>,hero:number,lane:number){
  const hit=forecast(t.b,hero,lane)
  if(!hit||!t.spec.team.includes(hero))return false
  if(kind===2)return hit.help===guest(slot)
  if(kind!==0)return false
  if(!slot)return lane===surge(t.b)
  if(slot===1)return !t.steps&&hit.take
  if(slot===2)return !!hit.tandem
  return t.mask!==7&&(t.mask|1<<hero)===7
}
export function rehearsal(kind:number,slot:number,v:number){
  if(kind===1||!validTrip(kind,slot,v))return
  const queue=['']
  for(let at=0;at<queue.length;at++){
    const line=queue[at],t=replayTrip(kind,slot,v,line)
    if(!t||t.b.end||t.done)continue
    for(const f of t.spec.team){
      for(let j=0;j<3;j++){
        if(!t.b.left[j])continue
        if(demonstrates(kind,slot,t,f,j))return {line,hero:f}
        if(t.steps<4)queue.push(line+(3*f+j))
      }
    }
  }
}
