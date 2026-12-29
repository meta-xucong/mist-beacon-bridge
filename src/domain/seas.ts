import type {Game} from './model.ts'
import {home,stage,lands,rules,rankOf,question} from './content.ts'
import {lowFog} from './battle.ts'
import {tidePath,sails24} from './currents.ts'
import {chain} from './tactics.ts'
import {replay} from './rescue.ts'

type Battle=Game['activity']
export type Passage={rival?:import('./feint.ts').Memory;wing?:import('./starBow.ts').Wing;sync?:55|62|70|71;crew?:import('./relay.ts').Crew;sky?:number;power?:import('./partnerLevel.ts').Power;link?:22;coast?:true;signal?:number;carry?:number;forms?:Record<string,number>}
type Log=Pick<Battle,'id'|'node'|'turns'|'rank'|'party'|'balance'|'training'|'limit'|'sea'>
export type Fleet=Record<string,Log>
export const gifts=['榕根','映月','引火','织星路']
export function orderFor(a:Battle){
  const row=lands[home(a.node)].order
  return a.sea?.coast?row.slice().reverse():row
}
export function canSignal(a:Battle){
  if(!a.sea||a.sea.signal!==undefined||a.sea.carry!==undefined||a.issued||a.phase!=='choose'||a.outcome)return false
  const area=home(a.node)
  if(area===1)return a.node!=='2-6'||!a.knots&&a.fog*2<=stage(a.node).initialFog&&!passage(a).swaps
  if(area===2)return !a.turns!.some(z=>z.skill==='burst')
  return !!a.sea.coast
}
export const letterPending=(a:Battle)=>a.node==='2-6'&&canSignal(a)

// Outcomes depend on completed actions only. A free preview or changing the lead
// at the dock cannot count as two different sailors taking turns.
export function passage(a:Log){
  const moves=a.turns!,area=home(a.node),at=a.sea!.signal,used=at!==undefined
  const swaps=moves.filter((z,i)=>i&&z.active!==moves[i-1].active).length
  const first=moves.findIndex(z=>z.skill==='burst')
  const late=moves.some((z,i)=>z.skill==='burst'&&i>0&&2*moves[i-1].fog<=stage(a.node).initialFog&&(i===first||used&&at<=first))
  const linked=moves.some((z,i)=>z.skill==='burst'&&chain(moves.slice(0,i)))
  const path=tidePath(a)
  const two=path?path.saved:area===1?a.sea!.carry===undefined&&(swaps>0||used):area===2?late:
    a.sea!.coast?used&&moves.slice(at).some(z=>z.skill==='light'):linked
  const relay=moves.some((z,i)=>i>0&&z.active!==moves[i-1].active&&
    Math.max(a.sea!.forms?.[z.active]??1,a.sea!.forms?.[moves[i-1].active]??1)>=2)
  return {carried:a.sea!.carry!==undefined,relay,beacon:two&&relay,boats:two?2:1,offset:(swaps+Number(used))%3,swaps,used,coast:!!a.sea!.coast,fired:first!==-1}
}
export function logFleet(s:Game){
  const {id,node,turns,rank,party,balance,training,limit,sea}=s.activity
  if(!sea)return
  const fleet=s.voyage!.fleet??={}
  const log={id,node,turns,rank,party,balance,training,limit,sea}
  const score=(l:Log)=>passage(l).boats*2+Number(passage(l).beacon)
  if(!fleet[node]||score(log)>score(fleet[node]))fleet[node]=log
}
export function possible(a:Log){
  const sea=a.sea,n=sea?.signal,d=stage(a.node)
  if(!d||!home(a.node)||!sea||typeof sea!=='object'||Array.isArray(sea)||
    (sea.link!==undefined&&sea.link!==22)||!!sea.link!==a.id.includes('/link22/')||
    sea.link&&!a.id.endsWith('/sea15')||
    sea.coast!==undefined&&(sea.coast!==true||home(a.node)!==3)||
    !/\/sea1[45]$/.test(a.id)||!!sea.coast!==a.id.includes('/coast/'))return false
  if(sails24(a)&&(d.type==='守塔'||!sea.link||!a.id.includes('/wake24/link22/')))return false
  const kept=sea.carry
  if(kept!==undefined){
    if(a.node!=='2-6'||n!==undefined||!Number.isSafeInteger(kept)||kept<1||kept>a.turns!.length)return false
    const prefix=a.turns!.slice(0,kept)
    if(prefix.some((z,i)=>z.active!==prefix[0].active||(i===kept-1)!==(2*z.fog<=d.initialFog)))return false
  }
  if(n===undefined)return true
  if(!Number.isSafeInteger(n)||n<0||n>a.turns!.length)return false
  if(a.node==='2-6'&&(!n||2*a.turns![n-1].fog>d.initialFog||n>1&&2*a.turns![n-2].fog<=d.initialFog))return false
  if(home(a.node)===2&&a.turns!.slice(0,n).some(z=>z.skill==='burst'))return false
  return home(a.node)!==3||!!sea.coast
}
// Each card funds one ordered pair in this run. Never count a bond as a stroke.
function funded(s:Game,l:Log){
  const forms=l.sea?.forms
  if(!l.id.endsWith('/sea15'))return !forms&&l.turns?.every(z=>z.issue===undefined&&z.item===undefined&&z.independent===undefined&&z.echo===undefined)
  if(!forms||typeof forms!=='object'||Array.isArray(forms)||Object.keys(forms).length!==l.party.length||
    l.party.some(k=>![1,2,3].includes(forms[k])||!s.growth.families[k]||forms[k]>s.growth.families[k]||
      l===s.activity&&!s.activity.outcome&&(s.voyage!.suspended||['story','fight'].includes(s.voyage!.screen))&&forms[k]!==s.growth.families[k]))return false
  let prev=0
  for(const [n,z] of l.turns!.entries()){
    if(l.sea?.sync===71&&n>=4)return false
    if(l.sea?.sync===71?n>0:n%2){
      if(z.echo!==true||z.issue!==undefined||z.item!==undefined||z.independent!==undefined)return false
      continue
    }
    if(z.echo!==undefined||!Number.isSafeInteger(z.issue)||z.issue!<=prev||z.issue!>=s.nextIssue||
        typeof z.independent!=='boolean'||!z.item)return false
    prev=z.issue!
    const h=s.study.history.find(row=>row.issue===prev),q=question(z.item)
    if(!q)return false
    if(!h&&q.revision===s.withdrawn?.[z.item]&&s.withdrawn?.[z.item]!==undefined)continue
    if(!h?.done||h.battleRun!==l.id||h.id!==z.item||h.kind==='invite'||h.kind==='verify'||
       (h.first==='right')!==z.independent||(stage(l.node).type==='守塔')!==(h.kind==='tower'))return false
  }
  return true
}
export function validFleet(s:Game){
  const a=s.activity,t=s.voyage!,g=s.growth
  if(a.sea!==undefined){
    if(!funded(s,a)||a.balance!==5||a.mission||a.reef||!possible(a)||!a.id.startsWith(s.profile+'/'+a.node+'/')||
       t.screen==='story'&&(a.sea.signal!==undefined||a.sea.coast))return false
    if(a.outcome&&(!t.fleet?.[a.node]||passage(t.fleet[a.node]).boats<passage(a).boats||passage(a).beacon&&!passage(t.fleet[a.node]).beacon))return false
  }else if(/\/sea1[45]/.test(a.id))return false
  if(t.fleet===undefined)return true
  if(!t.fleet||Array.isArray(t.fleet)||typeof t.fleet!=='object')return false
  for(const [node,l] of Object.entries(t.fleet)){
    if(l.node!==node||!g.clears.includes(node)||!l.id.startsWith(s.profile+'/'+node+'/')||!l.turns?.length||
      !possible(l)||l.balance!==5||!Number.isSafeInteger(l.rank)||l.rank<1||l.rank>rankOf(g.xp)||
      !rules.failureBonus.includes(l.limit-rules.startHp-rules.hpGain*(l.rank-1))||
      !l.party.length||l.party.length>rules.maxTeam||new Set(l.party).size!==l.party.length||
      l.party.some(k=>!Object.hasOwn(g.families,k))||!l.training||
      Object.entries(l.training).some(([k,p])=>!l.party.includes(k)||!t.rescue?.prizes[k]||
        ![1,2,3].includes(p.level)||p.level>g.families[k]||!['signature','support'].includes(p.style))||
      !funded(s,l))return false
    const end=replay(l),d=stage(node)
    if(!end?.health||end.fog&&(!d.invite||!g.families[d.family]||!lowFog(end.fog,d.initialFog)))return false
    if(l.id===a.id&&(!a.outcome||JSON.stringify(l.turns)!==JSON.stringify(a.turns)||JSON.stringify(l.sea)!==JSON.stringify(a.sea)))return false
  }
  return true
}
