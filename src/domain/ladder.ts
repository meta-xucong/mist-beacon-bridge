import {charts,replay,strike,targets,type Round} from './festival.ts'
import {trace,preview,scoreKey,type Chart} from './regatta.ts'

export const ladderRule='duel-1'
export const ranks=['见习','扬帆','破浪','领航','追星','灯塔大师']
export const tier=(points:number)=>Math.max(0,Math.min(ranks.length-1,Math.floor(points/100)-8))
export const earnedBadges=(points:number)=>(1<<(tier(points)+1))-1
export const rankFloor=(level:number)=>level===0?0:(level+8)*100
export function nextRank(points:number){
  const index=tier(points)+1
  return index<ranks.length?{name:ranks[index],left:rankFloor(index)-points}:null
}
export const qualified=(games:number,peers:number)=>games>=5&&peers>=3
export const training={chart:6,lanterns:[2,1]}
export const day=86400000
export const dayOf=(now:number)=>Math.floor((now+8*3600000)/day)
export const band=(elapsed:number)=>elapsed<15000?80:160
export type Half={chart:number,lamp:number}
export type Pair=[Half,Half]
export const assemble=(a:Half,b:Half)=>({chart:a.chart,second:b.chart,lanterns:[a.lamp,b.lamp]})
function firstTurn(h:Half,phase:number,w:number){
  const b=replay(h.chart,w,'')!
  b.phase=phase
  b.left=Array.from(charts[h.chart][phase].slice(0,3),Number)
  return b
}
export function tryCard(h:Half,phase:number,w:number,lane:number){
  const b=firstTurn(h,phase,w)
  return preview(b,{chart:h.chart,lanterns:[h.lamp,h.lamp]},lane)!
}
export function card(h:Half,phase:number,w:number){
  const b=firstTurn(h,phase,w)
  const {hot,gem}=targets(b)
  return {left:b.left,hot,gem,lamp:h.lamp}
}
export function strength(points:number,other:number){
  points=Math.max(0,points);other=Math.max(0,other)
  const diff=points-other
  return Math.min(points,Math.max(8,Math.min(16,12+Math.sign(diff)*Math.round(Math.abs(diff)/40))))
}
export function assess(map:Chart,w:number,line:string){
  const r=trace(map,w,line)!
  return {won:r.b.won,stars:r.stars,lights:r.lights,steps:r.steps}
}
export type Finish=ReturnType<typeof assess>
export function compareFinish(a:Finish,b:Finish){
  const ka=[+a.won,...scoreKey(a)],kb=[+b.won,...scoreKey(b)]
  const reason=ka.findIndex((v,i)=>v!==kb[i])
  return {reason,ahead:reason>=0&&ka[reason]>kb[reason]}
}
export function verdict(sa:number,sb:number,a:Finish|null,b:Finish|null){
  if(!a||!b){
    const x=strength(sa,sb),y=strength(sb,sa)
    return {counts:false,reason:4,delta:[!a?-x:a.won?y:0,!b?-y:b.won?x:0]}
  }
  if(!a.won&&!b.won)return {counts:false,reason:5,delta:[0,0]}
  const {reason,ahead}=compareFinish(a,b)
  const amount=reason<0?0:ahead?strength(sb,sa):-strength(sa,sb)
  return {counts:true,reason,delta:[amount,amount===0?0:-amount]}
}

// Only the player's own run can be forked. Reveal one public position, never a rival's input log.
export function turningPoint(map:Chart,w:number,line:string,other:string){
  const at=Array.from(line).findIndex((k,i)=>i<other.length&&other[i]!==k)
  if(at<0)return null
  const {b}=trace(map,w,line.slice(0,at))!
  const move=(k:number)=>{
    const p=preview(b,map,k)!
    return {lane:k,lamp:p.lamp,shield:p.shield,take:p.take}
  }
  return {at,mine:move(+line[at]),theirs:move(+other[at])}
}

// A seed must allow both a perfect solution and a three-star route that misses a lamp.
// Group by the actual half layout. Different chart indices can encode the same layout.
export function witnesses(i:number,j:number,w:number){
  const wins:{line:string,mask:number}[]=[]
  function walk(b:Round,line:string,mask:number){
    if(b.end){
      if(b.won&&b.pearls===2)wins.push({line,mask})
      return
    }
    if(b.steps>=6)return
    for(let k=0;k<3;k++){
      const n=strike(b,k)
      if(!n||n.hearts<3)continue
      const direct=b.phase!==n.phase||!n.left[k]
      walk(n,line+k,direct?mask|(1<<(3*b.phase+k)):mask)
    }
  }
  walk({...replay(i,w,'')!,second:j},'',0)
  return wins
}
const pools=new Map<number,Pair[][]>()
export function draftPool(boss:number,w:number){
  const group=boss*2+w
  const cache=pools.get(group)
  if(cache)return cache
  const options=new Map<string,Set<string>>(),halves=new Map<string,Half>()
  const half=(c:number,p:number,lamp:number)=>{
    const k=p+charts[c][p]+lamp
    if(!halves.has(k))halves.set(k,{chart:c,lamp})
    return k
  }
  for(let i=boss;i<charts.length;i+=2)for(let j=boss;j<charts.length;j+=2){
    const wins=witnesses(i,j,w)
    for(let a=0;a<3;a++)for(let b=0;b<3;b++){
      const mask=(1<<a)|(1<<(3+b))
      const lit=wins.filter(r=>(r.mask&mask)===mask).length
      if(!lit||lit===wins.length)continue
      const x=half(i,0,a),y=half(j,1,b)
      if(!options.has(x))options.set(x,new Set())
      options.get(x)!.add(y)
    }
  }
  const out:Pair[][]=[]
  for(const [x,xs] of options)for(const [y,ys] of options){
    if(x.slice(1,6)>=y.slice(1,6))continue
    const same=[...xs].filter(k=>ys.has(k))
    for(const a of same)for(const b of same){
      if(a.slice(1,6)<b.slice(1,6))out.push([[halves.get(x)!,halves.get(y)!],[halves.get(a)!,halves.get(b)!]])
    }
  }
  pools.set(group,out)
  return out
}
