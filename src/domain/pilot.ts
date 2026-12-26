import type {Game} from './model.ts'
import {stage, type Skill} from './content.ts'
import {tidePath} from './currents.ts'
import {chain} from './tactics.ts'
import {resolve,values} from './battle.ts'
import {mission,goalMet,nextTactic} from './rescue.ts'

type Pilot={skill:Skill;partner?:string}
// Pure forecast. The pilot never sees a question or submits a move.
export function pilot(a:Game['activity']):Pilot{
  const d=stage(a.node),turns=a.turns??[],prev=turns.at(-1)
  const job=mission(a.mission)
  const need=job&&!goalMet(job,turns)&&(!job.elite||nextTactic(job,turns))
  const mirror=a.node==='2-6'&&a.balance===5
  // Teach a relay on arrival. Optional stars later require a player decision.
  const evolveRelay=a.sea?.forms&&a.node.endsWith('-1')&&a.turns?.length===1&&!a.swapped&&a.party.some(k=>k!==a.active&&
    Math.max(a.sea!.forms![k],a.sea!.forms![a.active])>1)
  const partner=(mirror||evolveRelay)&&prev&&prev.active===a.active&&!a.swapped?
    a.party.filter(id=>id!==a.active).sort((x,y)=>(a.sea?.forms?.[y]??1)-(a.sea?.forms?.[x]??1))[0]:undefined
  const actor=partner??a.active
  const hit=d.intent[a.roundsDone%d.intent.length]
  const ready=a.energy===2,shield=prev?.skill!=='guard'
  const big=values('burst',actor,a.rank,d.element,a)
  const small=values('light',actor,a.rank,d.element,a)
  const late=2*a.fog<=(a.startFog??d.initialFog)
  const moves=turns.map(t=>t.skill[0]).join('')
  function suggest():Skill{
    if(need)switch(job!.id){
      case 'F01':return moves.endsWith('g')?'light':'guard'
      case 'F02':return 'light'
      case 'F03':return ready?'burst':'light'
      case 'F04':return moves.endsWith('l')?'guard':'light'
      case 'R1':case 'T1':
      case 'F05':return shield&&hit>=8?'guard':'light'
      case 'F06':return ready?(shield?'guard':'burst'):'light'
      case 'F07':return moves.endsWith('ll')&&ready?'burst':'light'
      case 'F08':return shield?'guard':'light'
      case 'F09':return !moves.includes('g')?'guard':ready?'burst':'light'
      case 'F10':return moves.endsWith('l')?'guard':'light'
      case 'T2':return ready?'burst':'light'
    }
    const route=tidePath(a)
    if(route){
      if(!route.saved){
        const want=route.guide
        if(want==='guard'&&!shield||want==='burst'&&!ready)return 'light'
        if(want==='burst'&&route.area===2&&!route.stored&&!route.armored)return 'guard'
        return want
      }
      if(ready)return 'burst'
      if(shield&&hit>=8&&small.damage<a.fog)return 'guard'
      return 'light'
    }
    if(a.sea?.coast&&!moves.includes('l'))return 'light'
    if(a.sea&&a.node[0]==='4'&&shield&&hit>=8&&prev?.skill==='burst'&&small.damage<a.fog)return 'guard'
    if((a.node==='4-6'||a.sea&&!a.sea.coast&&a.node[0]==='4')&&a.balance===5){
      if(ready&&chain(turns))return 'burst'
      if(shield&&prev?.skill==='light'&&a.energy>0&&(ready||hit>=8))return 'guard'
      return 'light'
    }
    if((a.node==='3-6'||a.sea&&a.node[0]==='3')&&a.balance===5){
      if(ready&&(late||need&&job!.id==='T3'&&!moves.includes('b')))return 'burst'
      if(a.sea&&!ready&&a.energy===1&&a.fog<=small.damage+values('guard',actor,a.rank,d.element,a).damage)return 'light'
      if(!late&&shield&&hit>=8)return 'guard'
      return 'light'
    }
    if(small.damage>=a.fog)return 'light'
    if(ready&&big.damage>=a.fog)return 'burst'
    if(shield&&hit>=8)return 'guard'
    return ready?'burst':'light'
  }
  const plan=suggest()
  const actions:Skill[]=[plan,...ready?['burst' as const]:[],...shield?['guard' as const]:[],'light']
  const skill=actions.find(k=>resolve({...a,active:actor},k,hit,d.element,a).health>0)??plan
  return {skill,partner}
}
