import {impact,inDuel} from './duel.ts'
import {duet} from './encounter.ts'
import {tactics,type Context} from './tactics.ts'
import {rules as r, family, node,stage, type Skill} from './content.ts'

export function bonus(failures:number) {
  return r.failureBonus[Math.min(failures,r.failureBonus.length-1)]
}
export function power(active:string, rank:number, element=node.element) {
  const adv:Record<string,string>=r.advantage
  return r.powerBase+rank+(adv[family(active).element]===element?r.affinityBonus:0)
}

export function values(skill:Skill, active:string, rank:number, element=node.element,context:Context={}) {
  const role=family(active).role
  const big=skill==='burst'
  const delta=big?r.burstBonus+(role==='攻'?r.roles.攻.bonus:0):skill==='guard'?-r.guardCost:0
  const tired=skill==='guard'&&context.balance&&context.turns?.[context.turns.length-1]?.skill==='guard'
  const effect=tactics({
    damage:Math.max(1,power(active,rank,element)+delta-(tired?3:0)),
    heal:big && role==='愈'?r.roles.愈.heal:0,
    shield:big && role==='守'?r.roles.守.shield:skill==='guard'&&!tired?r.guardShield:0,
    energy:r.energyGain[skill]
  },context,active,skill)
  if(context.sea&&context.fog&&inDuel(context))effect.damage=impact(context,context.fog,skill,effect.damage,active)
  else if(context.sea&&context.fog&&duet(context,{active,skill})?.combo){
    effect.damage=Math.max(context.fog,effect.damage)
    effect.tech+=(effect.tech?' · ':'')+'双船合击'
  }
  return effect
}
export const lowFog=(fog:number,initial=node.initialFog)=>fog>0 && fog*100<=initial*r.captureThresholdPct
export const intent=(rounds:number)=>node.intent[rounds%node.intent.length]
export type Fighter = {health:number,limit:number,energy:number,fog:number,roundsDone:number,active:string,rank:number}
export function resolve(a:Fighter,skill:Skill, incoming=intent(a.roundsDone), element=node.element,context:Context={}) {
  // The star relay refunds energy after the cast. It cannot pay for the cast itself.
  if(skill==='burst'&&a.energy<r.burstEnergy)throw new Error('INSUFFICIENT_ENERGY')
  const effect=values(skill,a.active,a.rank,element,context)
  if(a.energy+effect.energy<0) throw new Error('INSUFFICIENT_ENERGY')
  // Replays can bring a high-rank crew to an early tower. The first phase
  // may expose the lock but never skip it, even on an evolved relay finisher.
  const floor=context.sea?.forms&&context.node&&stage(context.node).type==='守塔'&&
    2*a.fog>stage(context.node).initialFog?1:0
  const fog=Math.max(floor,a.fog-effect.damage)
  const health=Math.max(0,Math.min(a.limit,a.health+effect.heal)-(fog?Math.max(0,incoming-effect.shield):0))
  return {health,fog,energy:Math.min(r.energyCap,a.energy+effect.energy),roundsDone:a.roundsDone+1}
}
