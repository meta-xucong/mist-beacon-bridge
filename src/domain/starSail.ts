import {sameRing,validRing,type Ring} from './starRing.ts'
import {sameFlight,validFlight,type Flight} from './voyageStars.ts'
import type {Skill} from './content.ts'

// Inputs are committed strokes, never time, questions or the order of UI taps.
function mix(n:number){
  n=Math.imul(n^(n>>>16),0x45d9f3b)
  n=Math.imul(n^(n>>>16),0x45d9f3b)
  return (n^(n>>>16))>>>0
}
const harbour=(node:string)=>Number(node[0])*11+Number(node[2])
const arms:Skill[]=['light','guard','burst']
export function twinBoard(node:string,wins:number){
  const seed=mix(harbour(node)*7937+wins*19)
  const edge=seed%2,turn=(seed>>>2)%3,side=seed&2?1:2
  const exits=arms.map((_,i)=>arms[(turn+side*i)%3])
  return {exits,edge}
}
export function twinHits(node:string,wins:number,order?:string){
  if(typeof order!=='string'||order.length!==2||!(/^[0-2]{2}$/.test(order))||order[0]===order[1])return
  const {exits,edge}=twinBoard(node,wins)
  // The lower crossing exchanges edge and edge+1, the upper the other two.
  const weapon=(i:number)=>exits[(i+(edge?1:2))%3]
  return {first:weapon(+order[0]),second:weapon(+order[1])}
}

export type Sail={ring?:Ring;sky?:Flight;laps:number;fine:number;chain:number;best:number;path:string;clean:boolean}
export const emptySail=():Sail=>({laps:0,fine:0,chain:0,best:0,path:'',clean:true})
export const sameSail=(a?:Sail,b?:Sail)=>a===b||!!(a&&b&&a.laps===b.laps&&a.fine===b.fine&&
  a.chain===b.chain&&a.best===b.best&&a.path===b.path&&a.clean===b.clean&&sameFlight(a.sky,b.sky)&&sameRing(a.ring,b.ring))
export function validSail(s:Sail,legs:number){
  if(!s||typeof s!=='object'||Array.isArray(s)||Object.keys(s).sort().join()!=='best,chain,clean,fine,laps,path'+(s.ring===undefined?'':',ring')+(s.sky===undefined?'':',sky'))return false
  if(![s.laps,s.fine,s.chain,s.best].every(v=>Number.isSafeInteger(v)&&v>=0)||
     typeof s.clean!=='boolean'||typeof s.path!=='string'||s.path.length>2||!/^[12]*$/.test(s.path))return false
  const extra=legs-6-3*s.laps-s.path.length
  return validFlight(s)&&validRing(s)&&s.chain<=s.best&&s.best<=s.fine&&s.fine<=s.laps&&(!s.best===!s.fine)&&
    (s.clean||s.chain===0)&&extra>=0&&(s.clean||s.path.includes('1')||extra>0)&&
    (s.best===s.chain||s.fine>=s.best+s.chain)&&
    (s.fine!==s.laps||s.clean||s.best===s.fine)&&
    (s.fine!==s.laps||!s.clean||s.chain===s.best&&s.best===s.fine)
}

// 0 sun, 1 crescent, 2 crystal. The first choice sets the course. If both
// colours have been the same, only the other one can finish the sail.
export function chartSail(node:string,s:Sail){
  const seed=mix(1723*harbour(node)+s.laps*389)
  const marks=[0,1,2].map(i=>((seed%3)+i*(seed&4?1:2))%3)
  let blue=marks[0],gold=marks[1]
  const filled:number[]=[]
  for(const key of s.path){
    const mark=key==='1'?blue:gold
    if(filled.includes(mark))return
    filled.push(mark)
    const rest=marks.filter(x=>!filled.includes(x))
    if(filled.length===1){
      const mode=mix(seed+mark*701)%4
      blue=mode===0?mark:rest[mode%2]
      gold=mode===1?mark:rest[1-mode%2]
    }else{
      const blueLast=s.path[0]===key?key==='2':!!(seed&32)
      blue=blueLast?rest[0]:filled[0]
      gold=blueLast?filled[1]:rest[0]
    }
  }
  return {blue,gold,filled}
}
export function advanceSail(node:string,s:Sail,gain:0|1|2,precise:boolean){
  const board=chartSail(node,s)!
  const mark=gain===2?board.gold:board.blue
  if(!gain||board.filled.includes(mark))return {...s,clean:false,chain:0}
  const clean=s.clean&&precise,chain=clean?s.chain:0
  if(s.path.length<2)return {...s,clean,chain,path:s.path+gain}
  const streak=clean?chain+1:0
  return {...s.ring?{ring:s.ring}:{},laps:s.laps+1,fine:s.fine+Number(clean),chain:streak,best:Math.max(s.best,streak),path:'',clean:true}
}
