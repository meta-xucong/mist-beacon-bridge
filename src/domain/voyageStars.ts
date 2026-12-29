import type {Sail} from './starSail.ts'
import type {Formation} from './pennants.ts'

export type Flight={stars:string;help:number;teams:number;lights:number;aim:string;trail:string;album:string}
export type Rig={crew?:Record<string,string>;forms?:Record<string,number>}
export type Lift={hero:string;via:0|1|2|3;lead:string}
export const newFlight=():Flight=>({stars:'',help:0,teams:0,lights:0,aim:'',trail:'',album:''})
// One character per species. A missing star uses a dash, never an invented pet.
export const sign=(id:string)=>String.fromCharCode(64+Number(id.slice(1)))
export const actor=(c:string)=>!c||c==='-'?'':'F'+String(c.charCodeAt(0)-64).padStart(2,'0')
export const ownedSky=(families:Record<string,number>)=>Object.keys(families).sort().map(sign).join('')
export function skyRoster(code:string){
  return typeof code==='string'&&/^[A-J]{3,10}$/.test(code)&&code===Array.from(new Set(code)).sort().join('')
}
export function sameFlight(a?:Flight,b?:Flight){
  return a===b||!!(a&&b&&a.stars===b.stars&&a.help===b.help&&a.teams===b.teams&&a.lights===b.lights&&a.aim===b.aim&&a.trail===b.trail&&a.album===b.album)
}
export function validFlight(s:Sail){
  const k=s.sky
  if(k===undefined)return true
  if(!k||typeof k!=='object'||Array.isArray(k)||Object.keys(k).sort().join()!=='aim,album,help,lights,stars,teams,trail'||
     ![k.teams,k.lights,k.help].every(v=>Number.isSafeInteger(v)&&v>=0)||k.teams>s.fine||
     k.lights>k.teams||k.lights>Math.max(0,s.laps-6)||typeof k.stars!=='string'||k.stars.length!==s.path.length||
     !/^[A-J-]*$/.test(k.stars)||typeof k.aim!=='string'||(s.laps>=6&&s.path?!/^[A-J]$/.test(k.aim):k.aim!==''))return false
  if(typeof k.album!=='string'||typeof k.trail!=='string'||k.trail.length!==k.lights%3||
    k.album.length!==Math.min(18,Math.floor(k.lights/3)*3)||!/^[A-Ja-j]*$/.test(k.album+k.trail)||
    k.aim&&k.trail.toUpperCase().includes(k.aim))return false
  for(let i=0;i<k.album.length;i+=3)
    if(new Set(k.album.slice(i,i+3).toUpperCase()).size!==3)return false
  if(new Set(k.trail.toUpperCase()).size!==k.trail.length)return false
  const caught=k.stars.replaceAll('-','')
  return new Set(caught).size===caught.length&&(!s.clean||!s.path||k.stars[0]!=='-')&&
    (k.help===0||k.help===2&&caught.length===2)
}
export function knownStars(s:Sail|undefined,book:string){
  const k=s?.sky
  return !k||[...(k.stars+k.aim+k.trail+k.album).toUpperCase()].every(ch=>ch==='-'||book.includes(ch))
}

// A sail inherited midway cannot retroactively name its first carrier.
export const admitsFlight=(s?:Sail)=>!s?.path||!!s.sky
export function beacon(node:string,lights:number,book:string){
  // Deal complete groups of three. The last partial group wraps around
  // within the same permutation. Every owned pet appears before a reshuffle.
  const span=Math.ceil(book.length/3)*3
  const cards=[...book]
  let seed=(Number(node[0])*107+Number(node[2])*41+Math.floor(lights/span)*701)>>>0
  for(let i=cards.length-1;i>0;i--){
    seed=(Math.imul(seed,1664525)+1013904223)>>>0
    const j=(seed>>>8)%(i+1),hold=cards[i]
    cards[i]=cards[j];cards[j]=hold
  }
  return actor(cards[(lights%span)%cards.length])
}
export function target(node:string,s:Sail,book:string){
  if(s.laps<6)return ''
  if(s.sky?.aim)return actor(s.sky.aim)
  const n=s.sky?.lights??0,old=s.sky?.trail.toUpperCase()??''
  // The roster may expand between sails. Finish the current figure with
  // different captains even when the order of the new roster has changed.
  for(let j=0;j<3;j++){
    const candidate=beacon(node,n-n%3+(n+j)%3,book)
    if(!old.includes(sign(candidate)))return candidate
  }
  return ''
}
export function liftStar(s:Sail,f:Formation,rig:Rig,gold:boolean):Lift{
  const lead=gold?f.gold:f.light===f.gold?f.guard:f.light
  const mate=lead===f.light?f.guard:f.light
  const k=s.sky??newFlight()
  if(!k.stars.includes(sign(lead)))return {hero:lead,lead,via:1}
  const helps=(id:string,level:number)=>!k.help&&!k.stars.includes(sign(id))&&
    rig.crew?.[id]===(gold?'chase':'guard')&&(rig.forms?.[id]??0)>=level
  if(helps(mate,2))return {hero:mate,lead,via:2}
  if(helps(f.back,3))return {hero:f.back,lead,via:3}
  return {hero:'',lead,via:0}
}
// Uppercase = ordinary light, lowercase = the crew made a trained handoff.
// Preserve all three captains from the same performance.
export const vivid=(line:string)=>line.replace(/[A-J]/g,'').length
export function lightFigure(k:Flight,aim:string,help:boolean){
  const mark=sign(aim),trail=k.trail+(help?mark.toLowerCase():mark)
  const lights=k.lights+1
  if(trail.length<3)return {lights,trail,album:k.album}
  const i=(lights-3)%18,old=k.album.slice(i,i+3)
  const album=old&&vivid(old)>=vivid(trail)?k.album:k.album.slice(0,i)+trail+k.album.slice(i+3)
  return {lights,trail:'',album}
}
export function advanceFlight(node:string,s:Sail,out:Sail,book:string,lift:Lift,precise:boolean):Flight{
  const k=s.sky??newFlight()
  if(out.path===s.path&&s.laps===out.laps)return {...k}
  const aim=target(node,s,book)
  const stars=k.stars+(precise&&lift.hero?sign(lift.hero):'-')
  if(out.laps===s.laps)return {...k,stars,aim:aim?sign(aim):'',help:precise&&lift.via>1?stars.length:k.help}
  const team=out.fine>s.fine&&stars.length===3&&!stars.includes('-')
  const lit=team&&!!aim&&stars.includes(sign(aim))
  const reward=lit?lightFigure(k,aim,!!k.help||lift.via>1):{lights:k.lights,album:k.album,trail:k.trail}
  return {...newFlight(),teams:k.teams+Number(team),...reward}
}
