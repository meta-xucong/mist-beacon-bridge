import type {Homeward} from './homeward.ts'
import type {Args} from './model.ts'
export type Dive={seed:number;round:number;path:string}
const mod=(n:number,d:number)=>(n%d+d)%d
// Spin and tide are pinned after the first confirmed move. No clock or frame input.
export function current(k:number,seed:number,round:number,n:number){
  const s=seed+round
  const turn=(s*37+n*17+Math.floor(s/(n+2))*13)%2503
  const width=k?5:round?3:2
  const cross=k?(round>0||n>0)&&((s+n)%3!==0):n===0?round%2===1:n===1||(s+n)%2===1
  const twist=!k&&round>0&&n===2?(s%2?1:-1):0
  const exit=(lane:number)=>mod((cross?width-1-lane:lane)+twist,width)
  // Consecutive casts always open on a different heading. The lamp starts in the middle.
  const order=k?[0,3,1,4]:round?[0,2,1]:[0,1]
  const lane=order[(n?turn+n:s)%order.length]
  const dest=exit(lane)
  const glyph=mod(n+Math.floor(s/2)+round,3)
  const decoy=round||n>0?exit((lane+1+turn%3)%5):-1
  const move=(index:number)=>(round?'r'+round+'-':'')+(k?['kindle','lift','lamp']:['fold','sail','leaf'])[n]+'-'+
    (k?index:index===0?'left':index===width-1?'right':'middle')
  return {width,cross,twist,exit,lane,dest,glyph,decoy,move,option:move(lane)}
}
export function netView(v:Homeward,k:number,lap=1){
  const prior=v.dives?.[k],best=v.ports[1+k*2]?.best
  const seed=prior?.seed??[...(best?.log??'')].reduce((s,v)=>(s*11+1+Number(v))%2503,lap%2503)
  const round=prior?.round??0
  const n=prior?.path.length??v.nets[k].length
  return {seed,round,n,...current(k,seed,round,Math.min(n,2))}
}
const trail=(k:number,seed:number,round:number,length:number)=>
  Array.from({length},(_,i)=>current(k,seed,round,i).lane).join('')
export function fish(v:Homeward,k:number,lap:number,a:Args){
  if(!v.ports[1+k*2]?.best||Object.keys(a).sort().join()!=='action,area,key,option')return false
  const {seed,round,n,option,lane}=netView(v,k,lap)
  if(a.action!==n)return false
  if(a.key==='dive'){
    if(n!==3||a.option!==String(round)||v.nets[k]!=='123')return false
    ;(v.dives??={})[k]={seed,round:round+1,path:''}
    return true
  }
  if(n>=3||a.option!==option)return false
  ;(v.dives??={})[k]={seed,round,path:trail(k,seed,round,n)+lane}
  if(!round)v.nets[k]+=String(n+1)
  return true
}
export function validDives(v:Homeward,rev:number){
  if(v.dives===undefined)return true
  if(!v.dives||typeof v.dives!=='object'||Array.isArray(v.dives)||!Object.keys(v.dives).length)return false
  for(const [id,d] of Object.entries(v.dives)){
    if(!/^[01]$/.test(id)||!d||Object.keys(d).sort().join()!=='path,round,seed'||!Number.isInteger(d.seed)||d.seed<0||d.seed>=2503||
       !Number.isSafeInteger(d.round)||d.round<0||d.round*4>rev||typeof d.path!=='string'||d.path.length>3||
       d.path!==trail(+id,d.seed,d.round,d.path.length)||v.nets[+id].length!==(d.round?3:d.path.length)||!v.nets[+id])return false
  }
  return true
}
