import {twinBoard} from './starSail.ts'
import {linedUp,watch,twinTurn} from './pennants.ts'
import {inCurrent,intercept,type Crew} from './relay.ts'
import type {Skill} from './content.ts'
import {memoryOf,patternFor,type Memory} from './feint.ts'
import type {Game} from './model.ts'

type Stroke={active:string;skill:Skill}
type Field={rival?:Memory;crew?:Crew}
type Fight={node?:string;turns?:Stroke[];reef?:Field;sea?:Field&{coast?:true;signal?:number}}
export const crossOn=(a:Fight)=>!!memoryOf(a)?.prism
export const threeHands=(a:Fight)=>crossOn(a)&&Object.keys((a.reef??a.sea)?.crew??{}).length===3
export function spare(a:Fight,turns=a.turns){
  if(!threeHands(a)||!turns||turns.length<2||turns[0].active===turns[1].active)return
  return Object.keys((a.reef??a.sea)!.crew!).find(id=>id!==turns[0].active&&id!==turns[1].active)
}
export const canRechoose=(a:Game['activity'])=>crossOn(a)&&(a.roundsDone===2||a.roundsDone<2&&!!watch(a))&&a.phase==='choose'&&
  !!a.fog&&!a.issued&&!a.volley?.held&&!a.outcome
export const teamBlock=(a:Fight,turns=a.turns)=>!!(turns?.[2]&&spare(a,turns)===turns[2].active&&
  patternFor(a,turns)?.skill===turns[2].skill)

// A light and a guard outside the existing two-person combos leave the
// rescue to the third hand. Never inspect how a stroke was entered.
export function freePair(a:Fight,turns=a.turns){
  if(!turns||!spare(a,turns))return false
  const f=watch(a)
  if(f&&a.sea?.rival?.shore){
    const first=turns[0]
    return inCurrent(a,turns)&&first.skill!=='burst'&&f[first.skill]===first.active&&spare(a,turns)===f.back
  }
  if(f)return linedUp(f,turns)
  const [one,two]=turns
  return one.skill!==two.skill&&one.skill!=='burst'&&two.skill!=='burst'&&!intercept(a,[one,two])
}
export const sweep=(a:Fight)=>a.turns?.length===3&&freePair(a)&&teamBlock(a)

const weapons:Skill[]=['light','guard','burst']
export type PathShot={start:number;via:number[];skill:Skill}
// Build a permutation of the paid outlets. Each row exchanges two adjacent
// lanes. A stroke can therefore be replayed uniquely from its actual skill.
export function circuit(a:Fight,actor:string,turns=a.turns){
  const m=memoryOf(a)
  if(!m?.prism||!turns||turns.length<2||!a.node)return
  const third=spare(a,turns)===actor
  if(!third&&!m.wins)return
  const [one,two]=turns,plan=patternFor(a,turns)!
  // Once the first two crew members have committed to a race route, show
  // the actual finisher's wires even before switching. Only the finisher
  // can use both strings or earn the relay bonus.
  const anchor=m.race&&freePair(a,turns)?spare(a,turns):undefined
  const pilot=anchor??actor
  const board=twinTurn(a,pilot,turns)?twinBoard(a.node,m.wins):undefined
  const exits=board?.exits??weapons.slice(0,two.skill==='burst'&&!m.wins?2:3)
  const area=+a.node[0],level=+a.node[2]
  const key=Number(one.active.slice(-2))*13+Number(two.active.slice(-2))*7+Number(pilot.slice(-2))+
    weapons.indexOf(one.skill)*3+weapons.indexOf(two.skill)*5+area+level*3+
    m.wins*7+weapons.indexOf(m.played)*3+Number(plan.high)
  const bend=board?.edge??(exits.length===2?0:key%2)
  const free=third&&freePair(a,turns)
  const deep=exits.length===3&&(m.wins>0||area>=3||free&&area>=2)
  const hard=anchor?watch(a)!.gold===one.active:deep&&(free||key%5!==0)
  const crossings=hard?[bend,1-bend]:[bend]
  const paths:PathShot[]=exits.map((_,start)=>{
    const via=[start]
    let j=start
    for(const left of crossings){
      if(j===left)j++
      else if(j===left+1)j--
      via.push(j)
    }
    return {start,via,skill:exits[j]}
  })
  const other=exits.filter(s=>s!==plan.skill)
  const pearl=third&&!free&&one.skill!==two.skill?other[Math.floor(key/2)%other.length]:undefined
  return {paths,exits,crossings,third,free,pearl,...board&&pilot===actor?{twin:true as const}:{}}
}
export function caughtPearl(a:Fight){
  const third=a.turns?.[2]
  return !!third&&circuit(a,third.active)?.pearl===third.skill
}
export function lifted(a:Fight){
  return sweep(a)||a.turns?.length===4&&a.turns[3].skill==='light'&&caughtPearl(a)
}
export const pearlValue=3
export function pearlCount(book?:Record<string,unknown>){
  return Object.keys(book??{}).filter(key=>key.endsWith('~')).length
}
