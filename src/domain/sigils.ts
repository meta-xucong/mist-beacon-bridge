import type {Game} from './model.ts'
import {passage} from './seas.ts'

// The letter records the exact move, including the upgrade at the time of the shot.
// Numeric slots are the original relics and trained skills.
export const marks='ABCDEFGHIJKL'
// Lowercase is a tide decision. It can never stand for a learned link.
export const readTool=(letter:string)=>letter==='o'?24:letter==='p'?25:letter==='m'?22:letter==='n'?23:letter>='A'&&letter<='L'?letter.charCodeAt(0)-55:Number(letter)
export const markOf=(tool:number)=>tool===24?'o':tool===25?'p':tool===22?'m':tool===23?'n':marks[tool-10]
export const sigils=['破甲','回镜','飞火','护心','裂山','月返','流星火','星愈','追潮','双钳','逐珠','风暴']
export const method=(n:number)=>n===24?'护帆':n===25?'借潮':n===22?'护船':n===23?'侧击':sigils[n-10]
export const seals=['rush','rescue'] as const
export type Seal=typeof seals[number]
export const prize=(i:number,k:Seal)=>(i===4?18:20)+Number(k==='rescue')
export type Link={tool:number;wave:number;precise:boolean}
export function islandSkills(s:Game){
  const t=s.voyage,rows=Object.values(t?.crossings??{})
  const list:number[]=[]
  for(let i=0;i<4&&s.growth.clears.length>=6*(i+1);i++){
    list.push(i+10)
    const log=t?.fleet?.[(i+1)+'-6']
    if(i===0?['escort','fast'].every(route=>rows.some(r=>r?.route===route&&r.stable&&!r.aid)):
      log&&passage(log).beacon)list.push(i+14)
  }
  return list
}
export function knownSkills(s:Game){
  const list=islandSkills(s)
  for(const i of [4,10])for(const k of seals)if(s.voyage?.homeward?.ports[i]?.[k])list.push(prize(i,k))
  return list
}
export function linkEffect(tool:number,hit:number[],j:number,hot:number,side:number|undefined,pearl:boolean,match:boolean){
  const pair=side??j
  switch(tool){
    case 10: case 14:hit[j]+=tool===14?4:3;break
    case 11: case 15:hit[hot]+=tool===15?3:2;break
    case 12: case 16:hit.forEach((_,n)=>hit[n]++);if(tool===16)hit[j]++;break
    case 13: case 17:if(tool===17)hit[j]++;break
    case 18:hit[hot]+=j===hot?3:1;hit[pair]++;break
    case 19:hit[pair]+=hit[j];break
    case 20:hit[j]+=pearl?3:1;break
    case 21:hit.forEach((_,n)=>{if(n!==j)hit[n]+=match?2:1});break
  }
  return {block:tool===13||tool===17||tool===20&&pearl}
}
