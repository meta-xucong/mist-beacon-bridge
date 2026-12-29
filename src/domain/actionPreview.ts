import {stage,type Skill} from './content.ts'
import type {Game} from './model.ts'
import {duet} from './encounter.ts'
import {inspect,exposed} from './reef.ts'
import {playTurn,workPlan,errand,mission,goalMet,echoReady} from './rescue.ts'
import {passage} from './seas.ts'
import {knotNeeded} from './voyage.ts'

type Battle=Game['activity']
export const skills=['light','guard','burst'] as const

export interface Preview {
  skill:Skill
  health:number
  energy:number
  fog:number
  hit:number
  object?:string
  rescue?:import('./crossing.ts').Crossing
  duet?:ReturnType<typeof duet>
  held?:number
  locks:boolean
  partner:boolean
  card:boolean
  work?:ReturnType<typeof workPlan>
  task:boolean
  missed:boolean
  link:string
}

// No draws or commands. For a paid move this is the state after answering
// correctly on this attempt. No credit or question is actually issued.
export function optionsFor(a:Battle,reef=a.reef?inspect(a):undefined){
  if(a.volley?.held||a.phase!=='choose'||knotNeeded(a)||reef&&(!reef.left&&!reef.finisher||reef.ready))return []
  const d=stage(a.node),steps=a.turns??[],work=errand(a),job=mission(a.mission)
  const incoming=d.intent[a.roundsDone%d.intent.length]
  const fork=reef?.object==='ferry'&&reef.current&&!reef.current.route
  return skills.flatMap<Preview>(skill=>{
    if(reef?.finisher&&skill!=='burst')return []
    if(reef?.winch&&skill===(reef.current?.drift?'guard':'light'))return []
    if(skill==='burst'&&a.energy<2||skill==='guard'&&!(a.reef?.sync===71&&a.roundsDone>=2)&&(fork||(reef||work)&&steps.at(-1)?.skill==='guard'))return []
    if(reef){
      const r=reef.moves[skill]
      const turn={active:a.active,skill,incoming:r.incoming,fog:r.fog,health:r.health,exposed:r.target}
      const offered=r.health?exposed({...a,...turn,turns:[...steps,turn],swapped:false}):undefined
      const held=a.volley&&!r.fog&&r.health?Math.ceil(a.fog/2):0
      return [{skill,...held?{held}:{},duet:duet(a,{active:a.active,skill}),health:r.health,energy:r.power,fog:held||r.fog,hit:r.incoming,object:offered,
        rescue:r.rescue,locks:false,partner:false,card:false,work:undefined,task:false,missed:false,link:r.tech}]
    }
    const {state,forecast}=playTurn(a,a,skill,incoming,steps)
    const first=!echoReady(a)&&(!a.issued||a.issued.first==='none')
    const turns:typeof steps=[...steps,{active:a.active,skill,incoming:forecast,health:state.health,fog:state.fog,independent:first}]
    const next={...a,...state,turns}
    const achieved=!!job&&goalMet(job,turns)
    const held=a.volley&&!state.fog&&state.health?Math.ceil(a.fog/2):0
    return [{skill,...held?{held}:{},duet:duet(a,{active:a.active,skill}),health:state.health,energy:state.energy,fog:held||state.fog,hit:forecast,object:undefined,
      rescue:undefined,locks:knotNeeded(next),partner:!!a.sea&&passage(a).boats===1&&passage(next).boats===2,
      card:!echoReady(a)||!!a.issued,work:work?workPlan(work,turns,state.energy,d.intent[state.roundsDone%d.intent.length]):undefined,
      task:achieved,missed:!!job&&!state.fog&&!achieved,link:''}]
  })
}
