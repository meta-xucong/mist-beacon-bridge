import {digitFor,fullColour,nextRing,settleFlight,type Arrow} from './starRing.ts'
import {advanceFlight,liftStar} from './voyageStars.ts'
import {advanceSail,chartSail,emptySail,sameSail,twinHits,validSail,type Sail} from './starSail.ts'
import type {Skill} from './content.ts'
import type {Memory} from './feint.ts'

type Step={active:string;skill:Skill;twin?:string}
type Hull={forms?:Record<string,number>;crew?:Record<string,string>;rival?:Memory}
type Battle={party?:string[];volley?:{shot?:Arrow};node?:string;turns?:Step[];reef?:Hull;sea?:Hull}
export type FlagLog={sail?:Sail;legs:number;carry:number;peak:number;tail:string}
export const freshFlags=():FlagLog=>({legs:0,carry:0,peak:0,tail:''})
export const sameFlags=(a?:FlagLog,b?:FlagLog)=>a===b||!!(a&&b&&a.legs===b.legs&&a.carry===b.carry&&a.peak===b.peak&&a.tail===b.tail&&sameSail(a.sail,b.sail))
export function validFlags(r:FlagLog,wins:number){
  if(!r||typeof r!=='object'||Array.isArray(r)||Object.keys(r).sort().join()!==(r.sail===undefined?'carry,legs,peak,tail':'carry,legs,peak,sail,tail'))return false
  const n=Math.max(0,r.legs-6)
  return Number.isSafeInteger(r.legs)&&r.legs>=0&&r.legs<=wins&&
    Number.isSafeInteger(r.carry)&&Number.isSafeInteger(r.peak)&&r.carry>=0&&r.peak>=r.carry&&r.peak<=n*2&&
    (r.carry===r.peak||Math.ceil(r.carry/2)+Math.ceil(r.peak/2)<n)&&
    typeof r.tail==='string'&&r.tail.length===Math.min(6,r.legs)&&/^[012]*$/.test(r.tail)&&
    (r.sail===undefined||validSail(r.sail,r.legs)&&scores(r).best>=12)
}
export function scores(r:FlagLog){
  let current=r.carry,best=r.peak
  for(const mark of r.tail){
    current=mark==='0'?0:current+Number(mark)
    best=Math.max(current,best)
  }
  return {current,best,tier:best>=12?3:best>=6?2:best>=3?1:0}
}
export function nextFlags(r:FlagLog,gain:0|1|2):FlagLog{
  let {carry,peak,tail}=r
  if(tail.length===6){
    carry=tail[0]==='0'?0:carry+Number(tail[0])
    peak=Math.max(peak,carry)
    tail=tail.slice(1)
  }
  return {legs:r.legs+1,carry,peak,tail:tail+gain}
}

// Choose all three catchers in each block. Keep the first fixed within
// the block so adjacent blocks cannot share the same last/first catcher.
function wave(n:number){
  const k=Math.imul(n^0x4b31,0x27d4eb2d)
  return (Math.imul(k^(k>>>15),0x85ebca6b)^(k>>>8))>>>0
}
export function formation(node:string,party:string[],wins:number){
  const a=+node[0],b=+node[2],seed=a===1?b-3:3+(a-2)*5+b-1
  const ids=party.slice().sort()
  const wobble=wave(seed*37+Math.floor(wins/3))
  const step=wins%3,offset=step===0?0:(wobble&1?step:3-step)
  const back=(seed+offset)%3
  const side=wins?1+((wave(seed*19+wins*7)>>>5)&1):1+Math.floor(seed/3)%2
  const light=ids[(back+side)%3],guard=ids[(back+3-side)%3]
  const gold=(wave(seed*83+wins)>>>11)&1?light:guard
  return {light,guard,back:ids[back],gold}
}
export type Formation=ReturnType<typeof formation>
export function watch(a:Battle){
  const field=a.reef??a.sea,m=field?.rival
  if(!a.node||!m?.tide||!field?.crew)return
  const ids=Object.keys(field.crew)
  if(ids.length===3)return formation(a.node,ids,m.wins)
}
export function matches(f:Formation,t:Step){
  return t.skill==='light'?t.active===f.light:t.skill==='guard'&&t.active===f.guard
}
export function linedUp(f:Formation,pair:Step[]){
  return pair.length>=2&&pair[0].active!==pair[1].active&&matches(f,pair[0])&&matches(f,pair[1])
}
// Only call on a real attack prefix; replays derive the route from the
// two committed strokes. Selecting an archer cannot change the score.
export function twinTurn(a:Battle,actor:string,turns=a.turns){
  const f=watch(a),m=(a.reef??a.sea)?.rival
  return !!(m?.twin&&m.race&&turns&&f&&actor===f.back&&linedUp(f,turns)&&turns[0].active===f.gold)
}
export function validTwin(a:Battle){
  const t=a.turns
  if(!Array.isArray(t))return true
  if(t.some((v,i)=>!v||i!==2&&v.twin!==undefined))return false
  if(!t[2])return true
  if(!twinTurn(a,t[2].active))return t[2].twin===undefined
  const m=(a.reef??a.sea)!.rival!
  const hit=twinHits(a.node!,m.wins,t[2].twin)
  return !!hit&&hit.first===t[2].skill
}
export function settledFlags(a:Battle,m:Memory,answer:Skill,echo?:Skill){
  const prior=m.race!
  // A protected streak never advances the chart, streak, or leg counter.
  // Both the live shot and the retained flag receipt validate this choice.
  if(a.volley?.shot?.support==='flag')return prior
  const gain=racePoints(a,answer,echo),result=nextFlags(prior,gain)
  if(m.twin&&scores(prior).best>=12){
    const s=prior.sail??emptySail(),precise=a.turns?.length===3
    const after=advanceSail(a.node!,s,gain,precise)
    if(m.orbit){
      const lift=liftStar(s,watch(a)!,(a.reef??a.sea)!,gain===2)
      after.sky=advanceFlight(a.node!,s,after,m.orbit,lift,precise)
      const shot=a.volley?.shot
      if(shot?.ring&&a.party&&precise&&gain&&after.path!==s.path&&s.laps>=6){
        const progress=shot.flight?settleFlight(a.node!,s,shot.flight):nextRing(a.node!,s,after,digitFor(a.party,shot))
        if(progress)after.ring=progress
      }
      if(after.ring&&!after.ring.line&&!after.ring.long&&fullColour(after))after.ring={...after.ring,long:true}
    }
    result.sail=after
  }
  return result
}
export function racePoints(a:Battle,answer?:Skill,echo?:Skill):0|1|2{
  const f=watch(a),t=a.turns
  if(!f||!t||!linedUp(f,t)||t[2]?.active!==f.back)return 0
  if(t.length===3&&t[2].skill===answer){
    if(t[0].active!==f.gold)return 1
    const m=(a.reef??a.sea)!.rival!
    if(!m.twin)return 2
    const hits=twinHits(a.node!,m.wins,t[2].twin)
    return hits&&hits.first===answer&&hits.second===echo?2:0
  }
  return t.length===4&&t[2].skill!==answer&&t[3].skill==='light'&&t[0].active!==f.gold?1:0
}
// The optional final shot is available only after a real, precise new mark.
export function ringStart(a:Battle,answer?:Skill,echo?:Skill){
  const m=(a.reef??a.sea)?.rival,s=m?.race?.sail
  if(!a.node||!m?.orbit||!s||s.laps<6||a.turns?.length!==3||a.party?.length!==3)return
  const gain=racePoints(a,answer,echo),board=chartSail(a.node,s)
  return gain&&board&&!board.filled.includes(gain===2?board.gold:board.blue)?s:undefined
}
export function flagsReady(book:Record<string,{id:string}>|undefined,node:string,exclude?:string){
  const rare=book?.[node+'*'],pearl=book?.[node+'~']
  return !!rare&&!!pearl&&rare.id!==exclude&&pearl.id!==exclude
}
