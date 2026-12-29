import {teamBlock} from './prism.ts'
import {cooled,type Memory} from './feint.ts'
import {intercept,mirrorAt,windAt} from './relay.ts'
import type {Skill} from './content.ts'

type Step={skill:Skill;active:string}
type Route={id?:string;node?:string;turns?:Step[];sea?:{rival?:Memory;crew?:import('./relay.ts').Crew;coast?:true;signal?:number}}
export const sails24=(a:Route)=>!!a.id?.includes('/wake24/')&&!!a.sea
const L='light',G='guard',B='burst'
type Lane='light'|'guard'
export function tidePath(a:Route){
  if(!sails24(a))return
  const area=Number(a.node![0])-1,level=+a.node![2],sea=a.sea!,turns=a.turns??[],n=turns.length
  const prev=turns.at(-1)?.skill
  // Signal affects only this and future moves, never the already saved prefix.
  const mirror=(i:number):Lane=>mirrorAt(level,sea.signal,i)
  const rays=turns.filter((z,k)=>z.skill===mirror(k)).length
  const heat=prev!==L?0:turns.at(-2)?.skill===L?2:1
  const wind=windAt(level,sea.coast)
  const span=Number(prev===wind[0])
  const armored=area===2&&level%2===0
  const litAt=(i:number)=>sea.signal!==undefined&&sea.signal<=i
  const stored=litAt(n)
  const furnace=!!sea.rival&&armored&&turns[0]?.skill===L&&turns[1]?.skill===L
  const saved=teamBlock(a)|| (furnace?cooled(a):!!intercept(a)|| (area===2?turns.some((z,i)=>i>0&&
      turns[i-1].skill===L&&(z.skill===G&&(!armored||litAt(i))||z.skill===B&&turns[i-2]?.skill===L&&(armored||litAt(i)))):
    area===1?rays>=2||turns.some((z,i)=>i&&z.active!==turns[i-1].active):
    turns.some((z,i)=>i&&z.skill===wind[1]&&turns[i-1].skill===wind[0])||
      !!sea.coast&&stored&&turns.slice(sea.signal).some(z=>z.skill===L)))
  const lane=mirror(n)
  const guide:Skill=area===1?lane:area===2?heat===2&&(armored||stored)?B:heat&&(!armored||stored)?G:L:sea.coast&&stored&&!saved?L:wind[span]
  return {area,level,rays,heat,wind,span,guide,lane,stored,saved,armored}
}

// Only ordinary later-island battles carry the new tag. Old logs, boss seals,
// mission training, and the first island continue to use their own rules.
export function currentEffect(a:Route,skill:Skill){
  const r=tidePath(a)
  if(!r)return
  if(r.area===1&&skill===r.lane)return skill===L?
    {name:'折射',damage:5,shield:0}:{name:'折返',damage:2,shield:4}
  if(r.area===2){
    if(skill===G&&r.heat)return {name:r.armored&&!r.stored?'挡火':'送船',damage:0,shield:4}
    if(skill===B&&r.heat===2)return {name:'破甲',damage:r.stored?5:9,shield:0}
  }
  if(r.area===3&&r.span&&skill===r.wind[1])return {name:'顺风',damage:6,shield:2}
}
