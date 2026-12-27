import {apply} from '../domain/game.ts'
import {adventure,question,families,type Profile} from '../domain/content.ts'
import {initial,newLap,resetProfile,type Game,type Command} from '../domain/model.ts'
import {validDate} from '../domain/study.ts'
import {reconcile} from '../domain/updates.ts'
import {archive,inspectArchive,files,catalog} from './archive.ts'
import {pack,unpack,today,type Snapshot} from './save.ts'

// Every ordinary cloud revision is derived from the preceding state, including the issued card.
export type Move={kind:'turn';day:string;command:Command}|{kind:'lap'|'reset'|'migrate';day:string}
const bad=():never=>{throw Error('BAD_MOVE')}
export function replay(game:Game,m:Move){
  if(!m||typeof m.day!=='string'||!validDate(m.day)||Object.keys(m).sort().join()!==(m.kind==='turn'?'command,day,kind':'day,kind'))return bad()
  if(m.kind==='lap')return newLap(game,m.day)
  if(m.kind==='reset')return resetProfile(game,m.day)
  if(m.kind==='migrate'){
    const next=reconcile(game)
    return next===game?bad():next
  }
  if(m.kind!=='turn')return bad()
  const c=m.command
  if(!c||typeof c.type!=='string'||c.commandId!==[game.writerEpoch,game.rev,c.type].join('-')||
    !c.args||typeof c.args!=='object'||Array.isArray(c.args)||JSON.stringify(c).length>65536||
    Object.keys(c).sort().join()!=='activity,args,commandId,expectedRev,profile,type,writerEpoch')return bad()
  const result=apply(game,c,m.day)
  return result.ok?result.state:bad()
}
const allowed=new Set('lap recentBase generation withdrawn dateAnchor waiting schema buildMode design deck profile mode writerEpoch rev day zone nextIssue nextAction pauseReasons voyage selection growth study activity lastId dateHold'.split(' '))
export function inspectVoyage(raw:string){
  const format=JSON.parse(raw)
  if(!format||!['island','pinyin'].includes(format.mode)||format.source!=='personal')throw Error('FORMAT')
  const g=inspectArchive(raw,format.mode)
  if(Object.keys(g).some(k=>!allowed.has(k))||!Number.isSafeInteger(g.writerEpoch)||g.writerEpoch<0||
     !Array.isArray(g.pauseReasons)||g.pauseReasons.length||!Number.isSafeInteger(g.nextIssue)||!Number.isSafeInteger(g.nextAction)||
     g.study.seen.some(k=>typeof k!=='string')||[g.activity.issued,g.activity.pausedInvite,g.voyage?.school?.card,g.waiting?.item]
       .some(card=>card&&(!question(card.item)||question(card.item).revision!==card.revision)))throw Error('BAD_SAVE')
  return g
}
export function logbook(g:Game){
  const c=g.voyage?.school?.card??g.activity.issued??g.waiting?.item
  const lead=g.growth.squad[0]||g.voyage?.starter
  const pet=families.find(f=>f.id===lead)
  const done=g.growth.clears.length
  return {mode:g.mode,lap:g.lap??1,rev:g.rev,day:g.day,done,node:g.activity.node,
    screen:g.voyage?.screen,phase:c?'question':g.activity.phase,pet:pet?.forms[0]||'',lead:pet?.id||'',
    answers:g.study.history.length,book:g.voyage?.school?.library||''}
}
export const voyageTools={inspect:inspectVoyage,archive,logbook,files,pack,catalog,today,
  fresh:(mode:Profile)=>{if(!adventure(mode))return bad();return initial(mode,today())},
  read:(snap:Snapshot,mode:Profile)=>unpack(snap,mode)}
