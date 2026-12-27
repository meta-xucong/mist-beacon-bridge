import {replay,strike,targets,rating,type Round} from './festival.ts'

// Shared by the referee, the non-scoring fork and the visual forecast. No clock or storage.
export const rule='twilight-1'
export const weekMs=7*86400000,roundMs=600000
const monday=Date.UTC(1970,0,5)-8*3600000
export const weekOf=(now:number)=>monday+Math.floor((now-monday)/weekMs)*weekMs
export const seasonName=(t:number)=>new Date(t+8*3600000).toISOString().slice(0,10)
export const calendar=[[6,8],[1,0],[2,1],[3,8],[4,3],[7,4],[8,7],[11,2],[10,0]]
export function course(index:number){
  const [chart,pattern]=calendar[index%calendar.length]
  return {chart,lanterns:[Math.floor(pattern/3),pattern%3]}
}
export type Chart=ReturnType<typeof course> & {second?:number}
export function preview(b:Round,map:Chart,aim:number){
  const hit=targets(b).choices[aim]
  if(!hit||!Number.isInteger(aim))return
  const col=map.lanterns[b.phase],hp=b.left[col]
  const lamp=hp>0&&hit.damage[col]===hp?(aim===col?1:-1):0
  return {...hit,aim,col,lamp,left:b.left.map((n,j)=>n-hit.damage[j])}
}
export function trace(map:Chart,w:number,line:string){
  let b=replay(map.chart,w,'')
  if(!b||typeof line!=='string'||!/^[012]{0,12}$/.test(line))return
  if(map.second!==undefined)b={...b,second:map.second}
  const lamps=[0,0],events:number[]=[]
  for(const digit of line){
    const k=Number(digit),p=preview(b,map,k),n=strike(b,k)
    if(!p||!n)return
    if(p.lamp)lamps[b.phase]=p.lamp
    events.push(p.lamp)
    b=n
  }
  return {b,lamps,events,stars:rating(b),lights:lamps.filter(l=>l===1).length,steps:b.steps}
}
export type Score={stars:number;lights:number;steps:number}
export const scoreKey=(s:Score)=>[s.stars,s.lights,-s.steps]
export function total(pair:(Score|null)[]){
  const sum=pair.reduce((a,b)=>b?[a[0]+b.stars,a[1]+1,a[2]+b.lights,a[3]+b.steps]:a,[0,0,0,0])
  return {stars:sum[0],count:sum[1],lights:sum[2],steps:sum[3]}
}
export type Standing=ReturnType<typeof total>
export const weekKey=(s:Standing)=>[s.stars,s.count,s.lights,-s.steps]
export const compare=(a:number[],b:number[])=>{
  for(let i=0;i<a.length;i++)if(a[i]!==b[i])return b[i]-a[i]
  return 0
}
export function difference(a:number[],b:number[]){
  const at=a.findIndex((n,i)=>n!==b[i])
  return at<0?null:{at,by:Math.abs(a[at]-b[at])}
}
export function places<T extends Standing>(list:T[]){
  const sorted=list.slice().sort((a,b)=>compare(weekKey(a),weekKey(b)))
  let start=0,end=0
  return sorted.map((s,i)=>{
    if(i>=end){
      start=i;end=i+1
      while(end<sorted.length&&!compare(weekKey(s),weekKey(sorted[end])))end++
    }
    return {...s,rank:start+1,tied:end-start}
  })
}
export function nextGoal(pair:(Score|null)[]){
  const missing=pair.findIndex(s=>!s)
  if(missing>=0)return {weapon:missing,key:'win'}
  const w=compare(scoreKey(pair[0]!),scoreKey(pair[1]!))>0?0:1
  return {weapon:w,key:pair[w]!.stars<3?'star':pair[w]!.lights<2?'light':'full'}
}
// Used only after a week's close and by the exhaustive pool tests.
export function example(map:Chart,w:number){
  function search(b:Round,line:string):string|undefined{
    if(b.end){
      const r=trace(map,w,line)!
      return r.stars===3&&r.lights===2?line:undefined
    }
    if(b.steps===6||b.hearts<3)return
    for(let j=0;j<3;j++){
      const n=strike(b,j)
      if(n){
        const path=search(n,line+j)
        if(path)return path
      }
    }
  }
  return search(replay(map.chart,w,'')!,'')
}
