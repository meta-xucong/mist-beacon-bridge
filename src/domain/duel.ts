import {spare,threeHands,crossOn} from './prism.ts'
import {patternFor,type Memory} from './feint.ts'
import {intercept,type Crew} from './relay.ts'
import type {Skill} from './content.ts'

type Field={rival?:Memory;sync?:55|62|70|71;crew?:Crew}
type Action={skill:Skill;active:string}
type Fight={node?:string;party?:string[];reef?:Field;sea?:Field;turns?:Action[]}
export const inDuel=(a:Fight)=>(a.reef??a.sea)?.sync===71

// The enemy responds to the two strokes just played. A change of hand,
// stance or port can change the opening. No clock or random draw in the tell.
export function tell(a:Fight,turns=a.turns):Skill|undefined{
  if(!inDuel(a)||!a.node||!turns||turns.length<2)return
  const current=patternFor(a,turns)
  if(current)return current.skill
  const [left,right]=turns
  const kind=+a.node[0]*2+(+a.node[2])+Number(left.skill==='guard')+
    Number(left.active===right.active)+2*Number(right.skill==='guard')
  // A burst just spent cannot be required again. The other two choices
  // use the light already caught by the first pair of strokes.
  if((a.node==='3-2'||a.node==='3-4')&&left.skill==='light'&&right.skill==='light')return 'burst'
  if(right.skill==='burst')return kind%2?'light':'guard'
  return (['guard','light','burst'] as const)[kind%3]
}

export function parried(a:Fight,turns=a.turns){
  return !!(inDuel(a)&&turns?.[2]&&turns[2].skill===tell(a,turns))
}

// A natural handoff is just as valid as a planned opening. Compare
// roles only among the other hands actually present on this expedition.
export function finishers(a:Fight){
  const skill=tell(a),crew=(a.reef??a.sea)?.crew
  if(!skill||!crew||!a.turns)return []
  if(threeHands(a)){
    const id=spare(a)
    return id?[id]:[]
  }
  const [one,two]=a.turns
  const pool=Object.keys(crew).filter(id=>id!==two.active)
  const preferred=pool.filter(id=>crew[id]===(skill==='guard'?'guard':'chase'))
  return (preferred.length?preferred:pool).filter(id=>
    one.active!==two.active&&(one.active!==id||!!intercept(a,[one,two,{active:id,skill}])))
}
export const relayFinish=(a:Fight)=>parried(a)&&finishers(a).includes(a.turns![2].active)

// One paid lamp. Split a lethal opening across the pair, the response
// and the existing arrow. Never add health or reset a damaged target.
// A mistimed response can be recovered with a fourth, free stroke.
export function impact(a:Fight,fog:number,skill:Skill,power:number){
  const n=a.turns?.length??0
  if(!inDuel(a))return power
  if(!n&&power<=fog-6)return power
  if(n>=3||n===2&&skill===tell(a))return fog
  return Math.min(power,Math.ceil(fog*.5))
}

export function remainingAfterPull(a:Fight,fog:number,cut:number){
  if(!inDuel(a))return Math.max(0,fog-cut)
  const n=a.turns?.length??0
  return Math.max(0,fog-(n<3?Math.min(cut,Math.floor(fog/3)):cut))
}

export function reaction(a:Fight){
  const turns=a.turns
  if(!inDuel(a)||!turns||turns.length<2||turns.length>3)return
  const show=patternFor(a,turns)
  return {motion:crossOn(a)&&(a.node?.[0]!=='1'||!!(a.reef??a.sea)?.rival?.wins),echo:show?.echo,high:show?.high,skill:tell(a)!,previous:turns[1].active,lead:turns[0].active,again:turns.length===3}
}
