import {deskValue,type Desk} from './desks.ts'
import type {Voyage} from './voyage.ts'
import type {Turn} from './records.ts'
import {question,start, adventure, stage, clone, profileID, type Skill, type Subject, type Profile} from './content.ts'

export type First='right'|'wrong'|'help'|'none'
export type Phase='choose'|'answer'|'correct'|'invite'|'won'|'lost'
export type Purpose='diagnostic'|'verify'|'transfer'|'remedy'|'retry'|'tower'|'practice'|'reinforce'|'mail'|'invite'
export type Issued={
  work?:Desk
  verifyDay?:string;pairStart?:number
  issue:number;action:number;item:string;revision:number;evidenceId:string;optionOrder:string[]
  purpose:Purpose;slot:number|null;wasNew:boolean;first:First;attempts:number;eliminated:string[]
  hintLevel:number;skill:Skill|null;mailCycle:number|null;returnPhase:'choose'|'won'
}
export type Mail={cycle:number;step:number;due:string|null;errors:string[];used:string[]}
export type RecordItem={work?:Desk;battleRun?:string;lampRun?:string;pairStart?:number;passed?:boolean;held?:boolean;revision?:number;evidenceId?:string;purposeSlot?:number|null;mailCycle?:number|null;repeat?:boolean;support?:number;id:string;first:First;kind:Purpose|'diagnostic';day?:string;issue?:number;done?:string}
export interface Game {
  lap?:number
  recentBase?:string[]
  generation?:number
  withdrawn?:Record<string,number>
  dateAnchor?:string
  waiting?:{item:Issued;place:"battle"|"lesson"}
  schema:number;buildMode:string;design:string;deck:string;profile:string;mode:Profile;writerEpoch:number
  rev:number;day:string;zone:string;nextIssue:number;nextAction:number;pauseReasons:string[]
  voyage?:Voyage
  selection:Omit<typeof start.selection,'learned'|'slots'>&{learned:string[];slots:Record<string,number>}
  growth:{clears:string[];xp:number;shells:number;purchased:string[];families:Record<string,number>;squad:string[];failures:Record<string,number>;awards:string[]}
  study:{bonds?:{family:string;run:string;method:'card'|'receipt';issue:number;item:string}[]
    seen:string[];history:RecordItem[];stars:Record<string,number>;masteryWindows:Record<string,number[]>;mail:Record<string,Mail>
    evidence:unknown[];difficultyWindows:Record<string,number[]>;transfer:Record<string,{date:string;family:string;partner?:string;changed:boolean;blocked:boolean;streak:number}>;remedy:null}
  activity:{
    sea?:import('./seas.ts').Passage
    volley?:import('./starBow.ts').Volley
    contact?:string[]
    friendStart?:number;pausedInvite?:Issued
    reef?:import('./reef.ts').Reef
    training?:import('./tactics.ts').Loadout;mission?:string;startFog?:number;keepsake?:boolean
    balance?:4|5;courseStep?:number;opening?:string[];knots?:number;turns?:Turn[];towerPoints?:string[];review?:boolean
    id:string;kind:string;node:string;subject:Subject;unit:string;rank:number;party:string[];active:string
    health:number;limit:number;energy:number;fog:number;phase:Phase;roundsDone:number;swapped:boolean;issued:Issued|null
    subjectCursorAdvanced:boolean;outcome?:'invite'|'clear';reward?:boolean;joined?:boolean;afterInvite?:boolean
  }
  lastId?:string; dateHold?:boolean
}
export function initial(mode:Profile='math',day=start.day):Game {
  const s=clone(start) as unknown as Game
  s.mode=mode
  s.day=day
  s.profile=profileID(mode)
  // 仅迁移历史结果。phase 为 correct 的记录仍代表订正阶段。
  s.study.history=normalizeHistory(start.study.history)
  if(mode==='words'||mode==='pinyin'){
    Object.assign(s.selection,{subjects:['Y'],units:['CH1'],points:['Y'],target:'Y',nextPoint:'Y'})
    Object.assign(s.activity,{subject:'Y',unit:'CH1'})
    s.study.seen=[]; s.study.history=[]
  }
  if(adventure(mode)){
    s.voyage={screen:'title',suspended:false,best:{}}
    Object.assign(s.growth,{clears:[],xp:0,shells:0,families:{},squad:[]})
    s.study.history=[];s.study.seen=[]
    Object.assign(s.activity,{node:'1-1',id:'shore',fog:stage('1-1').initialFog,knots:0,turns:[]})
  }
  if(mode==='team'){
    s.growth.families={F02:1,F03:1,F01:1}
    s.growth.squad=['F02','F03','F01']
    s.activity.party=s.growth.squad.slice()
  }
  if(mode==='danger') s.activity.health=3
  return s
}
export function lapSuffix(lap=1){
  if(!Number.isSafeInteger(lap)||lap<1)throw new Error('BAD_LAP')
  return lap===1?'':'/lap-'+lap
}
// A bounded deck preference. It never becomes history, mastery or proof of a turn.
export const rotationSize=384
export function validRotation(s:Game){
  const ids=s.recentBase
  if(ids===undefined)return true
  return !!s.lap&&!!s.voyage&&Array.isArray(ids)&&ids.length>0&&ids.length<=rotationSize&&
    new Set(ids).size===ids.length&&ids.every(id=>typeof id==='string'&&id.length<=160&&
      /^[a-zA-Z0-9_.-]+$/.test(id)&&(!question(id)||question(id).kind==='base'))
}
// Carry parental choices across journeys. Never copy evidence, loot or outstanding tasks.
export function newLap(prev:Game,day:string){
  const t=prev.voyage,d=t?.school
  if(!t||prev.growth.clears.length!==24||!['finish','map'].includes(t.screen)||t.suspended||
    d?.active||d?.pending||prev.activity.issued||prev.waiting)throw new Error('BAD_LAP')
  return freshAdventure(prev,day)
}
// Separate slot, never a rewrite of the source, including mid-question saves.
export function freshAdventure(prev:Game,day:string){
  if(!prev.voyage)throw new Error('BAD_LAP')
  const d=prev.voyage.school
  const s=initial(prev.mode,day)
  s.lap=(prev.lap??1)+1
  s.profile+=lapSuffix(s.lap)
  const recent=new Set(prev.recentBase)
  for(const h of prev.study.history){
    if(!h.done||h.kind==='invite'||question(h.id)?.kind!=='base')continue
    recent.delete(h.id)
    recent.add(h.id)
  }
  if(recent.size)s.recentBase=[...recent].slice(-rotationSize)
  s.voyage!.screen='starter'
  if(d){
    const {confirmed,library,rest,permits,routes}=d
    s.voyage!.school=clone({confirmed,library,rest,permits,routes})
    s.selection=clone(prev.selection)
    for(const sel of [s.selection,...Object.values(s.voyage!.school.routes??{})]){
      for(const k of Object.keys(sel.slots))sel.slots[k]=1
      sel.nextPoint=sel.target
    }
  }
  return s
}
export function resetProfile(prev:Game,day:string){
  const next=initial(prev.mode,day)
  next.rev=prev.rev+1
  next.generation=next.rev
  if(prev.lap)next.lap=prev.lap
  next.profile=profileID(next.mode)+lapSuffix(next.lap)+'/'+next.generation
  next.activity.id='bridge-reset-'+next.rev
  next.writerEpoch=prev.writerEpoch
  return next
}
export function normalizeHistory(history:{first:string;id:string;kind:string}[]):RecordItem[] {
  return history.map(h=>({...h,first:h.first==='correct'?'right':h.first})) as RecordItem[]
}

export type Operation='lantern'|'tide'|'intervene'|'shoot'|'starArt'|'starPet'|'festival'|'explore'|'followPrint'|'choosePath'|'pairUp'|'refund'|'soar'|'expedition'|'cove'|'trace'|'signal'|'exchange'|'conduct'|'befriend'|'rehearse'|'garland'|'moor'|'giveUp'|'mission'|'train'|'travel'|'equip'|'settings'|'lesson'|'leaveLesson'|'lessonPick'|'lessonHint'|'pin'|'tag'|'stopCheck'|'start'|'adopt'|'sail'|'land'|'harbor'|'resume'|'knot'|'claim'|'ending'|'shop'|'buy'|'crew'|'lead'|'evolve'|
  'charge'|'secure'|'attack'|'retarget'|'pick'|'hint'|'invite'|'cancelInvite'|'switch'|'begin'|'restart'
export type Args={preferences?:import('./school.ts').Preferences;restore?:boolean;area?:number;point?:string;key?:string;skill?:Skill;family?:string;issue?:number;action?:number;attempt?:number;option?:string;node?:string}
export type Command={type:Operation;profile:string;writerEpoch:number;expectedRev:number;activity:string;commandId:string;args:Args}
export function command(s:Game,type:Operation,args:Args={}):Command {
  const i=type.startsWith('lesson')?s.voyage?.school?.card:s.activity.issued
  // Preserve callers that replay the original catalogue selection. Translate
  // each label equally, without consulting the correct option.
  if(i?.work&&(type==='pick'||type==='lessonPick')&&typeof args.option==='string')
    args={...args,option:deskValue(question(i.item),i,args.option)}
  const extra=i&&(type==='retarget'||type==='hint'||type==='pick'||type==='lessonHint'||type==='lessonPick')?{issue:i.issue,action:i.action,...(type==='pick'||type==='lessonPick'?{attempt:i.attempts+1}:{})}:{}
  return {type,profile:s.profile,expectedRev:s.rev,activity:s.activity.id,writerEpoch:s.writerEpoch,
    commandId:[s.writerEpoch,s.rev,type].join('-'),args:{...extra,...args}}
}
