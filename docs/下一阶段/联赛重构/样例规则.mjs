// Only used by the design exhibit and its checks. Never writes player data.
import {replay, strike, targets, rating} from '../../../src/domain/festival.ts'

export function review(chart,weapon,line,lamps=[2,1]){
  let b=replay(chart,weapon,'')
  const lit=[false,false],history=[]
  for(const key of line){
    const lane=Number(key),lamp=lamps[b.phase]
    const u=targets(b).choices[lane]
    if(!u||b.end)throw Error('INVALID_STEP')
    const hit=b.left[lamp]>0&&u.damage[lamp]===b.left[lamp]
    if(hit&&lane===lamp)lit[b.phase]=true
    const after=strike(b,lane)
    history.push({before:b,after,lane,lamp,light:hit?(lamp===lane?'direct':'spill'):'none'})
    b=after
  }
  return {b,history,lit,stars:rating(b),lights:lit.filter(Boolean).length}
}
export function transfer(winner,loser){
  const gap=loser-winner
  return Math.min(loser,Math.max(8,Math.min(16,12+Math.sign(gap)*Math.round(Math.abs(gap)/40))))
}
export function compare(a,b){
  for(let i=0;i<a.length;i++)if(a[i]!==b[i])return b[i]-a[i]
  return 0
}
export const rank=(rows,row)=>1+rows.filter(r=>compare(r,row)<0).length
export const trophy=r=>[r.stars,r.lights,-r.b.steps]
export function week(records){
  const good=records.filter(x=>x?.b.won)
  const sum=f=>good.reduce((a,x)=>a+f(x),0)
  return [sum(x=>x.stars),good.length,sum(x=>x.lights),-sum(x=>x.b.steps)]
}
export const sample=['120122','102122']
