import {canFly,digitFor,spent,validRing,type Arrow} from './starRing.ts'
import {ringStart} from './pennants.ts'
import {admitsFlight,knownStars,ownedSky,skyRoster} from './voyageStars.ts'
import {scores,flagsReady,freshFlags,settledFlags,sameFlags,validFlags,type FlagLog} from './pennants.ts'
import {chartSail} from './starSail.ts'
import type {Skill} from './content.ts'
import type {Game} from './model.ts'

export type Memory={shore?:true;tactics?:true;relay?:true;orbit?:string;twin?:true;tide?:true;race?:FlagLog;prism?:true;wins:number;last:Skill;played:Skill;trail?:string}
type Move={active:string;skill:Skill}
type Field={rival?:Memory;crew?:Record<string,string>}
type Match={party?:string[];volley?:{shot?:Arrow};node?:string;turns?:Move[];reef?:Field;sea?:Field}
export const cards=['guard','light','burst'] as const
export const emptyMemory=():Memory=>({wins:0,last:'light',played:'light'})
export const memoryOf=(a:Match)=>(a.reef??a.sea)?.rival
export const isFurnace=(a:Match)=>a.node==='3-2'||a.node==='3-4'

// The encounter is built from settled victories, never frame time, retries,
// question IDs or a mutable random stream. Rematches recharge on the wind-up.
export function patternFor(a:Match,turns=a.turns){
  const m=memoryOf(a)
  if(!m||!turns||turns.length<2||!a.node)return
  const [one,two]=turns,area=+a.node[0],stage=+a.node[2]
  const seed=area*7+stage*13+(one.skill==='guard'?7:0)+cards.indexOf(two.skill)*5+
    (one.active===two.active?4:0)+Number(one.active.slice(-2))*3+Number(two.active.slice(-2))
  const allowed=two.skill==='burst'&&!m.wins?cards.slice(0,2):[...cards]
  const history=m.wins?(m.trail??'')+m.last[0]:''
  const [a0,b0,c0,d0,e0]=history.slice(-5)
  const block=history.length>=3&&history.at(-3)===history.at(-1)?history.at(-2):
    e0&&a0===d0&&b0===e0?c0:
    history.length===6&&history.slice(0,2)===history.slice(-2)?history[2]:undefined
  const choices=allowed.filter(s=>(!m.wins||m.last!==s)&&s[0]!==block)
  // Mix the last response into the next wind-up. The same encounter
  // never repeats its immediately preceding attack, even on a new opening.
  let x=Math.imul(m.wins+1,0x45d9f3b)^Math.imul(seed+cards.indexOf(m.played),0x1e35a7bd)
  x=Math.imul(x^(x>>>16),0x45d9f3b)
  const toss=(x^(x>>>16))>>>0
  const heat=isFurnace(a)&&one.skill==='light'&&two.skill==='light'
  const skill:Skill=heat&&!m.wins?'burst':choices[toss%choices.length]
  const alt=allowed.filter(s=>s!==skill)
  const echo=area>1||m.wins?alt[(toss>>>7)%alt.length]:undefined
  return {skill,echo,high:!!(toss&64),heat}
}

export function cooled(a:Match,turns=a.turns){
  const plan=patternFor(a,turns)
  return !!(plan?.heat&&turns?.[2]?.skill===plan.skill)
}

export function validMemory(m:Memory,node?:string){
  return !!m&&!Array.isArray(m)&&typeof m==='object'&&
    (m.shore===undefined||m.shore===true&&!!m.tactics&&!!node&&/^[234]-[1-5]$/.test(node))&&
    (m.tactics===undefined||m.tactics===true&&!!m.relay)&&
    (m.relay===undefined||m.relay===true&&!!m.tide&&!m.race)&&
    (m.orbit===undefined||!!m.twin&&skyRoster(m.orbit)&&!!m.race&&validFlags(m.race,m.wins)&&scores(m.race).best>=12&&admitsFlight(m.race.sail)&&knownStars(m.race.sail,m.orbit))&&
    (m.tide===undefined||m.tide===true&&m.prism===true)&&
    (m.twin===undefined||m.twin===true&&m.tide===true&&!!m.race)&&
    (m.race===undefined||validFlags(m.race,m.wins)&&(!m.race.sail||!!node&&!!chartSail(node,m.race.sail)&&validRing(m.race.sail,node)))&&(m.prism===undefined||m.prism===true)&&Object.keys(m).length===(m.trail===undefined?3:4)+Number(!!m.prism)+Number(!!m.tide)+Number(!!m.race)+Number(!!m.twin)+Number(!!m.orbit)+Number(!!m.relay)+Number(!!m.tactics)+Number(!!m.shore)&&
    (m.wins<=1?m.trail===undefined:typeof m.trail==='string'&&m.trail.length===Math.min(5,m.wins-1)&&
      /^[glb]+$/.test(m.trail)&&!/(.)\1/.test(m.trail+m.last?.[0]))&&
    Number.isSafeInteger(m.wins)&&m.wins>=0&&m.wins<Number.MAX_SAFE_INTEGER&&
    cards.includes(m.last)&&cards.includes(m.played)&&(m.wins>0||m.last==='light'&&m.played==='light')
}
export function shotCourse(a:Match){
  const response=patternFor(a)
  if(response)return ringStart(a,response.skill,response.echo)
}
export function legalRingArrow(a:Match,shot:Arrow){
  if(shot.ring!==true||!a.party?.includes(shot.family)||!['paw','star'].includes(shot.key)||
    shot.net!==undefined||Object.keys(shot).length!==(shot.flight===undefined?3:4))return false
  const s=shotCourse(a)
  if(!s)return false
  if(shot.flight!==undefined)return canFly(s,shot.flight)&&shot.flight.at(-1)===String(digitFor(a.party,shot))
  return !s.ring?.rush&&!spent(s.ring?.line??'').includes(digitFor(a.party,shot)>>1)
}
export function rivalAfter(a:Match){
  const m=memoryOf(a),hit=patternFor(a)
  if(m&&hit&&a.turns?.[2])return {wins:m.wins+1,last:hit.skill,played:a.turns[2].skill,
    ...m.race?{race:settledFlags(a,m,hit.skill,hit.echo)}:{},
    ...m.wins?{trail:((m.trail??'')+m.last[0]).slice(-5)}:{}}
}
export function settleRival(s:Game){
  const a=s.activity,r=rivalAfter(a)
  if(r&&s.voyage?.rivals)s.voyage.rivals[a.node]=r
}
export function validRivals(s:Game){
  const v=s.voyage!,rows=v.rivals,a=s.activity,m=memoryOf(a)
  if(v.cross73!==undefined&&(v.cross73!==true||!rows))return false
  const flags=v.pennants
  if(v.sky76!==undefined&&(v.sky76!==true||!v.twin75))return false
  const book=ownedSky(s.growth.families)
  if(v.twin75!==undefined&&(v.twin75!==true||!flags))return false
  if(flags!==undefined&&(!v.cross73||!flags||typeof flags!=='object'||Array.isArray(flags)||Object.keys(flags).length>18))return false
  if(rows===undefined)return m===undefined
  if(!v.coast71||!rows||typeof rows!=='object'||Array.isArray(rows)||Object.keys(rows).length>18)return false
  for(const [node,row] of Object.entries(rows)){
    if(!/^(1-[345]|[234]-[1-5])$/.test(node)||!s.growth.clears.includes(node)||
      !validMemory(row,node)||row.orbit!==undefined||row.race?.sail?.sky&&(!v.sky76||!knownStars(row.race.sail,book))||row.twin!==undefined||row.race?.sail&&!v.twin75||row.prism!==undefined||row.tide!==undefined||
      !!row.race!==!!flags?.[node]||!row.wins||row.wins>s.rev)return false
  }
  if(!m)return (a.reef??a.sea)?.sync!==71
  if(!!m.shore!==!!(v.shore993&&m.tactics&&a.sea))return false
  if(!!m.tactics!==!!(v.tactics992&&m.relay))return false
  if(!!m.relay!==!!(v.balance991&&m.tide&&!m.race&&a.party.length===3))return false
  if(!validMemory(m,a.node)||!!m.twin!==!!(m.race&&v.twin75)||!!m.tide!==!!flags||m.prism!==v.cross73||(a.reef??a.sea)?.sync!==71||m.wins>s.rev)return false
  const sky=v.sky76&&m.race&&scores(m.race).best>=12&&admitsFlight(m.race.sail)
  if(!!sky!==!!m.orbit||m.orbit&&m.orbit!==book&&!a.outcome||m.orbit&&[...m.orbit].some(c=>!book.includes(c)))return false
  const stored=rows[a.node]??emptyMemory(),expected=a.outcome?rivalAfter(a):m
  const race=!!flags&&flagsReady(v.scales,a.node,a.id)&&a.party.length===3
  if(!!m.race!==race||!sameFlags(race&&!a.outcome?stored.race??freshFlags():stored.race,expected?.race))return false
  return !!expected&&stored.wins===expected.wins&&stored.last===expected.last&&stored.trail===expected.trail&&stored.played===expected.played
}
