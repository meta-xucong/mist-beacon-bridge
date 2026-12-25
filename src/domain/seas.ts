import type {Game} from './model.ts'
import {home,stage,lands,rules,rankOf} from './content.ts'
import {lowFog} from './battle.ts'
import {chain} from './tactics.ts'
import {replay} from './rescue.ts'

type Battle=Game['activity']
export type Passage={coast?:true;signal?:number}
type Log=Pick<Battle,'id'|'node'|'turns'|'rank'|'party'|'balance'|'training'|'limit'|'sea'>
export type Fleet=Record<string,Log>
export const gifts=['榕根','映月','引火','织星路']
export function orderFor(a:Battle){
  const row=lands[home(a.node)].order
  return a.sea?.coast?row.slice().reverse():row
}
export function canSignal(a:Battle){
  if(!a.sea||a.sea.signal!==undefined||a.issued||a.phase!=='choose'||a.outcome)return false
  const area=home(a.node)
  if(area===1)return a.node!=='2-6'||!a.knots&&a.fog*2<=stage(a.node).initialFog
  if(area===2)return !a.turns!.some(z=>z.skill==='burst')
  return !!a.sea.coast
}
// Outcomes depend on completed actions only. A free preview or changing the lead
// at the dock cannot count as two different sailors taking turns.
export function passage(a:Log){
  const moves=a.turns!,area=home(a.node),at=a.sea!.signal,used=at!==undefined
  const swaps=moves.filter((z,i)=>i&&z.active!==moves[i-1].active).length
  const first=moves.findIndex(z=>z.skill==='burst')
  const late=moves.some((z,i)=>z.skill==='burst'&&i>0&&2*moves[i-1].fog<=stage(a.node).initialFog&&(i===first||used&&at<=first))
  const linked=moves.some((z,i)=>z.skill==='burst'&&chain(moves.slice(0,i)))
  const two=area===1?swaps>0||used:area===2?late:
    a.sea!.coast?used&&moves.slice(at).some(z=>z.skill==='light'):linked
  return {boats:two?2:1,offset:(swaps+Number(used))%3,swaps,used,coast:!!a.sea!.coast,fired:first!==-1}
}
export function logFleet(s:Game){
  const {id,node,turns,rank,party,balance,training,limit,sea}=s.activity
  if(!sea)return
  const fleet=s.voyage!.fleet??={}
  const log={id,node,turns,rank,party,balance,training,limit,sea}
  if(!fleet[node]||passage(log).boats>passage(fleet[node]).boats)fleet[node]=log
}
function possible(a:Log){
  const sea=a.sea,n=sea?.signal,d=stage(a.node)
  if(!d||!home(a.node)||!sea||typeof sea!=='object'||Array.isArray(sea)||
    sea.coast!==undefined&&(sea.coast!==true||home(a.node)!==3)||
    !a.id.endsWith(sea.coast?'/coast/sea14':'/sea14')||!sea.coast&&a.id.includes('/coast/'))return false
  if(n===undefined)return true
  if(!Number.isSafeInteger(n)||n<0||n>a.turns!.length)return false
  if(a.node==='2-6'&&(!n||2*a.turns![n-1].fog>d.initialFog||n>1&&2*a.turns![n-2].fog<=d.initialFog))return false
  if(home(a.node)===2&&a.turns!.slice(0,n).some(z=>z.skill==='burst'))return false
  return home(a.node)!==3||!!sea.coast
}
export function validFleet(s:Game){
  const a=s.activity,t=s.voyage!,g=s.growth
  if(a.sea!==undefined){
    if(a.balance!==5||a.mission||a.reef||!possible(a)||!a.id.startsWith(s.profile+'/'+a.node+'/')||
       t.screen==='story'&&(a.sea.signal!==undefined||a.sea.coast))return false
    if(a.outcome&&(!t.fleet?.[a.node]||passage(t.fleet[a.node]).boats<passage(a).boats))return false
  }else if(a.id.includes('/sea14'))return false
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
      l.turns.some(z=>z.issue!==undefined||z.independent!==undefined||z.echo!==undefined))return false
    const end=replay(l),d=stage(node)
    if(!end?.health||end.fog&&(!d.invite||!g.families[d.family]||!lowFog(end.fog,d.initialFog)))return false
    if(l.id===a.id&&(!a.outcome||JSON.stringify(l.turns)!==JSON.stringify(a.turns)||JSON.stringify(l.sea)!==JSON.stringify(a.sea)))return false
  }
  return true
}
