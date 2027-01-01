import {deskValue,canWrite} from './desks.ts'
import {canRechoose,circuit,crossOn} from './prism.ts'
import {inDuel} from './duel.ts'
import {outfitBow,drawBow,intervene,released,shoot} from './starBow.ts'
import {launchCrew} from './relay.ts'
import {bank} from './scales.ts'
import {logFleet} from './seas.ts'
import {canRetarget,debutId,embark} from './debut.ts'
import {settleRival} from './feint.ts'
import {setOut,findStar} from './encounter.ts'
import {freezePower,markVictory} from './partnerLevel.ts'
import {exposed,finisher,finishingPartner,lamp,objects,strike,tide,touch} from './reef.ts'
import {lapSuffix,validRotation} from './model.ts'
import {response,validInput,helpLimit} from './response.ts'
import {courses,stage,adventure,profiles,rankOf,rules,clone,question,profileID,family,start,points} from './content.ts'
import {settleBook,useCourse,actions,assignSubject,lessonAction,validSchool} from './school.ts'
import {playTurn,errand,echoReady,paired,award,loadout,mission,taskHP,team} from './rescue.ts'
import {canGreet,meeting,settlePets,remember} from './companions.ts'
import {canMoor} from './reef.ts'
import {voyage,validVoyage,trophy,knotNeeded} from './voyage.ts'
import {settleRecord} from './records.ts'
import {bonus,lowFog} from './battle.ts'
import {validDate,advanceBook,pinCourseStep,practiced,inScope,next,invitation,receipt,issue,recordDay,firstAnswer,openHint,complete,report} from './study.ts'
import type {Skill} from './content.ts'
import type {Game,Command,Issued} from './model.ts'

export function canInvite(s:Game) {
  const a=s.activity,node=stage(a.node)
  return (!inDuel(a)||!!a.outcome)&&!a.volley?.held&&(!a.reef||!tide(a).object)&&!a.mission&&(!s.voyage||s.voyage.screen==='fight') && (node.invite||!!(a.reef?.hunt&&a.phase==='won'&&receipt(s))) && !s.growth.families[node.family] && a.health>0 &&
    ((a.phase==='choose' && lowFog(a.fog,node.initialFog) && !a.issued) ||
    (a.phase==='won' && a.outcome==='clear' && !a.afterInvite && !released(s))) && !!(a.pausedInvite||receipt(s)||invitation(s))
}

function win(s:Game,join:boolean) {
  const a=s.activity, g=s.growth,node=stage(a.node)
  if(!a.outcome){
    settleRival(s)
    remember(s)
    markVictory(s)
    findStar(s)
    advanceBook(s)
    a.outcome=join?'invite':'clear'
    a.reward=!g.clears.includes(node.node)
    if(a.reward){
      if(s.voyage?.pets&&!a.mission)delete s.voyage.pets.guest
      g.clears.push(node.node)
      if(s.voyage)g.awards.push(trophy(node.node))
      g.xp+=node.xp
      g.shells+=node.shells
    }
    if(a.sea)logFleet(s)
    bank(s)
    if(a.mission)award(s)
    else g.failures[node.node]=0
  }
  if(join && !g.families[node.family]){
    g.families[node.family]=1
    if(g.squad.length<rules.maxTeam) g.squad.push(node.family)
    a.joined=true
    if(s.voyage?.pets&&s.study.bonds?.at(-1)?.run===a.id&&s.study.bonds.at(-1)!.family===node.family)
      s.voyage.pets.guest=node.family
  }
  a.phase='won'
  settleRecord(s)
}

function begin(s:Game,restart:boolean,id=s.activity.node,quest?:string) {
  const node=stage(id)
  const prev=s.activity, g=s.growth
  const pending=restart && prev.issued?.skill?prev.issued:null
  const rank=rankOf(g.xp)
  const task=mission(quest)
  const limit=task?taskHP(rank):rules.startHp+rules.hpGain*(rank-1)+bonus(g.failures[node.node]||0)
  // 攻击题仍然锁定。只有下次选招时才重绑行动，不能直接用旧行动来答。
  s.activity={id:s.voyage?[s.profile,id,s.rev+1].join('/'):'bridge-'+(s.rev+1),kind:'battle',node:node.node,subject:prev.subject,unit:prev.unit,rank,
    party:team(s,task),active:task?.pet||g.squad[0],swapped:false,health:limit,limit,energy:0,fog:node.initialFog,
    roundsDone:0,phase:'choose',issued:pending,subjectCursorAdvanced:restart && prev.subjectCursorAdvanced}
  if(s.voyage){
    if(!restart)Object.assign(s.activity,assignSubject(s))
    if(node.type==='守塔'&&s.voyage.school)s.voyage.school.check=[]
    const base=points.filter(p=>s.selection.points.includes(p.id)&&p.unit===s.activity.unit).map(p=>p.id)
    const step=pinCourseStep(s)
    if(step)s.activity.courseStep=step
    s.activity.balance=5
    const hunt=!task&&id==='1-1'&&!!(s.voyage.pets&&s.voyage.school?.library)&&(!restart||!!prev.reef?.hunt)
    if(hunt||!task&&node.invite&&s.voyage.school?.library&&(!restart||prev.friendStart))
      s.activity.friendStart=pending?.issue??s.nextIssue
    // An unfinished invitation may coexist with a locked attack card. The
    // familiar card stays parked until the new fight meets the fog limit.
    const invitationCard=restart&&prev.contact&&(prev.issued?.purpose==='invite'?prev.issued:prev.pausedInvite)
    if(invitationCard){
      s.activity.pausedInvite=invitationCard
      s.activity.contact=prev.contact
      if(prev.friendStart)s.activity.friendStart=prev.friendStart
    }
    s.activity.training=loadout(s,s.activity.party)
    if(s.voyage.pets&&!task)s.activity.id+='/pets12'
    if(!task&&objects[id]&&(!restart||prev.reef)){
      if(/^1-[2-5]$/.test(id)&&(!restart||prev.id.includes('/buoy15/')))s.activity.id+='/buoy15'
      if(id==='1-1'&&(!restart||prev.id.includes('/dawn15/')))s.activity.id+='/dawn15'
      const forms=Object.fromEntries(s.activity.party.map(k=>[k,g.families[k]]))
      const r=s.activity.reef={forms,start:pending?.issue??s.nextIssue,bulbs:[]} as NonNullable<Game['activity']['reef']>
      if(!restart||prev.reef?.edition){
        r.edition=11
        if(hunt)r.hunt=true
        if(id==='1-6'){
          r.pattern=prev.node===id&&(restart||prev.phase==='lost'&&s.voyage.screen==='fight')&&prev.reef?.pattern||'A'
          if(s.voyage.pets&&g.clears.includes(id)){
            r.root=true
            s.activity.id+='/root'
          }
          const retry=restart||prev.node===id&&prev.phase==='lost'&&s.voyage.screen==='fight'
          if(!retry||prev.reef?.relay){
            // Active saves retain their original wave clock. Only a new story run can use the winch.
            if(!g.clears.includes(id))s.activity.id+='/winch51'
            r.relay=13;s.activity.id+='/c13'
            if(retry&&prev.reef?.target){
              if(prev.reef.night!==undefined){
                r.night=prev.reef.night
                s.activity.id=s.activity.id.replace('/c13',prev.id.includes('/wake15/')?'/wake15/c13':'/c13')+'/night14-'+r.night
              }
              r.target=prev.reef.target
              s.activity.id+='/goal-'+r.pattern+'-'+r.target
            }
          }
          s.activity.fog=3
        }
        s.activity.id+='/r11-'+(r.pattern??'shore')
      }
    }
    if(!task&&!objects[id]&&(!restart||prev.sea)){
      const coast=prev.node===id&&(restart||prev.phase==='lost'&&s.voyage.screen==='fight')&&prev.sea?.coast
      s.activity.sea=coast?{coast:true}:{}
      const dual=!restart||prev.id.endsWith('/sea15')
      if(dual&&(!restart||prev.sea?.link)){
        if(stage(id).type!=='守塔'&&(!restart||prev.id.includes('/wake24/')))s.activity.id+='/wake24'
        s.activity.sea.link=22
        s.activity.id+='/link22'
      }
      if(dual)s.activity.sea.forms=Object.fromEntries(s.activity.party.map(k=>[k,g.families[k]]))
      s.activity.id+=(coast?'/coast':'')+(dual?'/sea15':'/sea14')
    }
    if(task){
      Object.assign(s.activity,{mission:task.id,startFog:task.fog,fog:task.fog})
      if(task.pet&&(!restart||errand(prev)))s.activity.id+='/work32/'+task.id
      if(!restart||paired(prev))s.activity.id+='/pair14'
    }
    freezePower(s)
    setOut(s,restart?prev:undefined)
    outfitBow(s)
    const helper=debutId(prev.id)
    if(helper&&prev.node===id&&(restart||prev.phase==='lost'&&s.voyage.screen==='fight'))
      s.activity.id=embark(s.activity.id,helper)
    const two=s.activity.courseStep?practiced(s):base.filter(p=>s.study.stars[p]>=2)
    Object.assign(s.activity,{knots:0,turns:[],review:two.length>=2&&(!pending||two.includes(question(pending.item).point)),opening:[],
      towerPoints:two.length>=2?two:base})
  }
}

// A rescue pair shares a single completed study card, never an independent mark.
function stroke(s:Game,skill:Skill,i?:Issued){
  const a=s.activity,node=stage(a.node),g=s.growth
  const incoming=node.intent[a.roundsDone%node.intent.length]
  if(i?.purpose==='tower'&&a.opening&&a.opening.length<2)a.opening.push(question(i.item).point)
  if(i&&paired(a))s.study.history.find(h=>h.issue===i.issue)!.battleRun=a.id
  const move=playTurn(a,a,skill,incoming,a.turns??[])
  Object.assign(a,move.state)
  const proof=!a.mission&&!paired(a)?{}:i?{independent:i.first==='right',issue:i.issue,item:i.item}:{echo:true as const}
  a.turns?.push({active:a.active,skill,...proof,incoming:move.forecast,health:a.health,fog:a.fog})
  a.swapped=false
  if(!a.fog&&!drawBow(a))win(s,false)
  else if(!a.health){
    a.phase='lost'
    settleRecord(s)
    if(!a.mission)g.failures[node.node]=(g.failures[node.node]||0)+1
  }else a.phase='choose'
}

import {openings} from './firstWatch.ts'
export type Decision={ok:true;state:Game}|{ok:false;reason:string;state:Game}
export function apply(prev:Game,c:Command,day=prev.day):Decision {
  const reject=(reason:string):Decision=>({ok:false,reason,state:prev})
  if(!validDate(day))return reject('INVALID_DAY')
  if(prev.waiting)return reject('NO_ELIGIBLE_CONTENT')
  if(prev.voyage&&!valid(prev))return reject('INVALID_STATE')
  if(c.profile!==prev.profile || c.writerEpoch!==prev.writerEpoch)return reject('STALE_WRITER')
  if(c.commandId===prev.lastId || !c.commandId)return reject('DUPLICATE')
  if(c.expectedRev!==prev.rev || c.activity!==prev.activity.id)return reject('STALE_REV')
  if(!c.args || prev.pauseReasons.length)return reject('PAUSED')
  const s=clone(prev),a=s.activity,g=s.growth,v=c.args,node=stage(a.node)
  settlePets(s)
  if(meeting(s)&&!['befriend','cancelInvite','resume','harbor','settings','restart'].includes(c.type))return reject('INVALID_PHASE')
  recordDay(s,day)
  if(a.volley?.held&&s.voyage?.screen==='fight'&&!['intervene','shoot','restart','harbor','settings'].includes(c.type))return reject('INVALID_PHASE')
  const battleOps=['intervene','shoot','befriend','moor','charge','secure','begin','restart','switch','attack','invite','cancelInvite','hint','pick','retarget']
  if(actions.includes(c.type)){
    if(!lessonAction(s,c))return reject('INVALID_LESSON')
    if(c.type==='stopCheck'&&a.issued?.purpose==='diagnostic'&&a.issued.skill&&s.voyage?.screen==='fight'){
      const skill=a.issued.skill
      a.issued=null;a.phase='choose'
      const draw=next(s)
      if(!draw||draw.purpose==='diagnostic')return reject('NO_ELIGIBLE_CONTENT')
      issue(s,draw.q,draw.purpose,skill)
    }
    // Legacy single-field commands must not bypass the family form's last-topic check.
    if(c.type==='settings'&&['scope','know','level','library','enroll','target'].includes(v.key??'')&&!assignSubject(s))return reject('NO_ELIGIBLE_CONTENT')
  }else if(s.voyage?.school?.card||s.voyage?.school?.result)return reject('PENDING_LESSON')
  else if(!battleOps.includes(c.type)){
    if((c.type==='sail'||c.type==='mission'||c.type==='claim'&&v.key==='race74')&&!assignSubject(s))return reject('NO_ELIGIBLE_CONTENT')
    if(!s.voyage||!voyage(c,s,(id,quest)=>begin(s,false,id,quest)))return reject('INVALID_PHASE')
    if(c.type==='adopt'&&s.mode==='island'&&courses.length&&!s.voyage.school?.confirmed&&!s.voyage.school?.library&&!useCourse(s,courses[0].id))return reject('INVALID_STATE')
  }else if(s.voyage&&(s.voyage.screen!=='fight'||(knotNeeded(a)&&c.type!=='restart'))){
    return reject('INVALID_PHASE')
  }else switch(c.type){
    case 'begin':
      if((s.voyage&&a.phase!=='lost')||v.node!==node.node || !['won','lost'].includes(a.phase))return reject('INVALID_PHASE')
      begin(s,false,a.node,a.mission)
      // Retrying a defeat bypasses the story's land command.
      if(s.voyage)launchCrew(s)
      break
    case 'restart':
      if(a.outcome||a.volley?.draft||a.phase==='lost')return reject('INVALID_PHASE')
      begin(s,true,a.node,a.mission)
      break
    case 'intervene':
      if(!intervene(s,v))return reject('INVALID_PHASE')
      break
    case 'shoot': {
      if(!shoot(s,v))return reject('INVALID_PHASE')
      if(a.volley?.draft)break
      const net=a.volley!.shot!.net
      if(net){
        const h=receipt(s)!
        ;(s.study.bonds??=[]).push({method:'receipt',item:h.id,issue:h.issue!,run:a.id,family:node.family})
      }
      win(s,false)
      if(net)win(s,true)
      break
    }
    case 'moor':
      if(!canMoor(a))return reject('INVALID_PHASE')
      a.reef!.moor=a.roundsDone
      break
    case 'secure':
      if(!a.reef||a.phase!=='choose'||a.issued||v.option!=='float'&&!exposed(a)||!touch(a,v.key,v.option))return reject('INVALID_PHASE')
      if(!a.fog&&!drawBow(a,prev.activity.fog))win(s,false)
      break
    case 'charge': {
      if(!a.reef||a.phase!=='choose'||exposed(a)||lamp(a))return reject('INVALID_PHASE')
      if(a.issued){
        if(!inScope(s,question(a.issued.item)))return reject('OUT_OF_SCOPE')
        a.issued.action=s.nextAction++
        a.phase=a.issued.first==='none'?'answer':'correct'
      }else{
        const draw=next(s)
        if(!draw)return reject('NO_ELIGIBLE_CONTENT')
        // The existing study ledger identifies battle cards by a non-null skill.
        // For a lamp this is a study slot only. No move is submitted here.
        issue(s,draw.q,draw.purpose,'light')
      }
      break
    }
    case 'switch':
      if(a.reef&&(exposed(a)||a.issued||!lamp(a)&&v.family!==finishingPartner(a)))return reject('INVALID_PHASE')
      if(a.phase!=='choose'||a.swapped&&!canRechoose(a)||!v.family||v.family===a.active||!a.party.includes(v.family))return reject('INVALID_PHASE')
      a.active=v.family
      a.swapped=!canRechoose(a)||v.family!==(a.turns!.at(-1)?.active??a.party[0])
      break
    case 'retarget': {
      const i=a.issued
      if(!i||!canRetarget(a)||i.issue!==v.issue||i.action!==v.action||Object.keys(v).length!==3||
        !v.skill||!['light','guard','burst'].includes(v.skill)||i.skill===v.skill||
        v.skill==='burst'&&a.energy<rules.burstEnergy)return reject('INVALID_PHASE')
      i.skill=v.skill
      i.action=s.nextAction++
      break
    }
    case 'attack': {
      let move=v,twin:string|undefined
      if(inDuel(a)&&a.roundsDone>=2){
        if(v.action!==a.roundsDone||v.family!==a.active||Object.keys(v).length!==4||a.roundsDone>=4)return reject('INVALID_PHASE')
        const line=a.roundsDone===2&&circuit(a,a.active)
        if(line&&line.twin){
          if(v.key!=='twin75'||typeof v.option!=='string'||v.option.length!==2||
            !/^[0-2]{2}$/.test(v.option)||v.option[0]===v.option[1])return reject('INVALID_PHASE')
          twin=v.option
          move={...v,skill:line.paths[+twin[0]].skill}
        }else if(line){
          if(v.key!=='prism73'||typeof v.option!=='string'||!/^([0-2])$/.test(v.option))return reject('INVALID_PHASE')
          const path=line.paths[+v.option]
          if(!path)return reject('INVALID_PHASE')
          move={...v,skill:path.skill}
        }else if(v.key!=='read71'||crossOn(a)&&a.roundsDone===3&&v.skill!=='light')return reject('INVALID_PHASE')
      }else if(v.key==='hand998'){
        // Dragging a portrait to a move is the same legal switch and attack
        // in one transaction. The player, never the recommendation, supplies both.
        if(!a.sea||!inDuel(a)||!canRechoose(a)||a.roundsDone>=2||v.action!==a.roundsDone||
          Object.keys(v).length!==4||!v.family||a.active===v.family||!a.party.includes(v.family))return reject('INVALID_PHASE')
        a.active=v.family
        a.swapped=v.family!==(a.turns!.at(-1)?.active??a.party[0])
      }else if(v.key==='pair70'){
        if(v.action!==a.roundsDone||Object.keys(v).length!==4||!v.family||
          !openings(a).some(x=>(x.second?x.reply:x.skill)===v.skill&&(x.second?x.mate:x.lead)===v.family))return reject('INVALID_PHASE')
        if(a.active!==v.family){a.active=v.family;a.swapped=true}
      }else if(v.family!==undefined||v.key!==undefined)return reject('INVALID_PHASE')
      const skill=move.skill
      if(a.phase!=='choose'||!skill||!['light','guard','burst'].includes(skill))return reject('INVALID_PHASE')
      if(skill==='burst'&&a.energy<rules.burstEnergy)return reject('INSUFFICIENT_ENERGY')
      if(a.reef){
        if(a.issued||exposed(a)||lamp(a)<=0&&!(v.skill==='burst'&&finisher(a)))return reject('INVALID_PHASE')
        strike(a,skill)
        if(twin)a.turns!.at(-1)!.twin=twin
        if(!a.fog&&!exposed(a)&&!drawBow(a))win(s,false)
        else if(!a.health){
          a.phase='lost'
          g.failures[node.node]=(g.failures[node.node]||0)+1
          settleRecord(s)
        }
        break
      }
      if(echoReady(a)&&!a.issued){
        stroke(s,skill)
        if(twin)a.turns!.at(-1)!.twin=twin
        break
      }
      if(a.issued){
        if(!inScope(s,question(a.issued.item)))return reject('OUT_OF_SCOPE')
        a.issued.action=s.nextAction++
        a.issued.skill=skill
        a.phase=a.issued.first==='none'?'answer':'correct'
      }else{
        const draw=next(s)
        if(!draw)return reject('NO_ELIGIBLE_CONTENT')
        issue(s,draw.q,draw.purpose,skill)
      }
      break
    }
    case 'befriend':
    case 'invite': {
      if(!canInvite(s))return reject('INVALID_PHASE')
      if(c.type==='befriend'){
        const step=meeting(s)
        if(!step||v.family!==step.id||v.key!==step.key||Object.keys(v).length!==2)return reject('INVALID_PHASE')
        a.contact!.push(v.key!)
        if(meeting(s))break
      }else if(canGreet(s)&&!a.contact){
        a.contact=[]
        break
      }
      if(a.pausedInvite){
        a.issued=a.pausedInvite;delete a.pausedInvite
        a.issued.returnPhase=a.phase==='won'?'won':'choose'
        a.issued.action=s.nextAction++
        a.phase='invite'
      }else{
        // Finish the greeting with this voyage's paid move. A parked
        // invitation above is already a commitment and keeps its exact card.
        const h=receipt(s)
        if(h){
          ;(s.study.bonds??=[]).push({method:'receipt',item:h.id,issue:h.issue!,run:a.id,family:node.family})
          win(s,true)
        }else{
          const q=invitation(s)
          if(!q)return reject('INVALID_PHASE')
          if(!a.friendStart&&!a.contact&&a.phase==='won')a.afterInvite=true
          issue(s,q,'invite',null)
        }
      }
      break
    }
    case 'cancelInvite':
      if(meeting(s)){delete a.contact;break}
      if(a.phase!=='invite'||!a.issued)return reject('INVALID_PHASE')
      if(a.friendStart||a.contact)a.pausedInvite=a.issued
      a.phase=a.issued.returnPhase
      a.issued=null
      break
    case 'hint':
    case 'pick': {
      const i=a.issued
      if(!i || !['answer','correct','invite'].includes(a.phase) || i.issue!==v.issue || i.action!==v.action)return reject('INVALID_PHASE')
      const q=question(i.item)
      if(!inScope(s,q) || i.revision!==q.revision)return reject('OUT_OF_SCOPE')
      if(c.type==='hint'){
        if(i.hintLevel>=helpLimit(q))return reject('DUPLICATE')
        openHint(s,i)
        if(i.skill)a.phase='correct'
        break
      }
      const option=response(q,i,v.option)
      if(v.attempt!==i.attempts+1||!option)
        return reject('INVALID_OPTION')
      i.attempts++
      const right=option===deskValue(q,i,q.answer)
      firstAnswer(s,i,right?'right':'wrong')
      if(!right){
        i.eliminated.push(option)
        i.hintLevel=Math.max(i.hintLevel,!q.ref&&q.format==='single'?(i.optionOrder.length-i.eliminated.length<=1?2:1):Math.min(2,i.attempts))
        if(i.skill)a.phase='correct'
        break
      }
      complete(s,i)
      if(a.friendStart){
        if(i.skill)s.study.history.find(h=>h.issue===i.issue)!.battleRun=a.id
        else (s.study.bonds??=[]).push({method:'card',item:i.item,issue:i.issue,run:a.id,family:node.family})
      }
      a.issued=null
      if(i.skill&&a.reef){
        if(i.purpose==='tower'&&a.opening&&a.opening.length<2)a.opening.push(q.point)
        s.study.history.find(h=>h.issue===i.issue)!.lampRun=a.id
        a.reef.bulbs.push({issue:i.issue,item:i.item})
        a.phase='choose'
      }else if(i.skill){
        stroke(s,i.skill,i)
      }else win(s,true)
      break
    }
    default:return reject('INVALID_PHASE')
  }
  settlePets(s)
  settleBook(s)
  s.rev++
  s.lastId=c.commandId
  if(s.voyage&&!valid(s))return reject('INVALID_STATE')
  return {ok:true,state:s}
}

export function projection(s:Game) {
  const a=s.activity
  return {rev:s.rev,phase:a.phase,health:a.health,fog:a.fog,energy:a.energy,nextSlot:s.selection.slots[a.subject],
    ...report(s),xp:s.growth.xp,shells:s.growth.shells,item:a.issued?.item??null,ownsF04:!!s.growth.families.F04}
}
export function valid(s:Game):boolean {
  try {
    const a=s.activity,g=s.growth,i=a.issued,node=stage(a.node)
    const cleared=g.clears.includes(node.node)
    if(!validRotation(s))return false
    for(const row of s.study.history){
      if(row.work===undefined)continue
      const item=question(row.id)
      if(!item||!row.work||row.work!==canWrite(item,row.kind))return false
    }
    if(!validDate(s.day)||s.dateAnchor!==undefined&&(!s.dateHold||!validDate(s.dateAnchor)))return false
    if(!Object.prototype.hasOwnProperty.call(profiles,s.mode)||adventure(s.mode)!==!!s.voyage||s.schema!==start.schema || s.deck!==start.deck || s.design!==rules.version || s.buildMode!=='internal-test' ||
      (s.generation!==undefined&&(!Number.isSafeInteger(s.generation)||s.generation<=0||s.generation>s.rev))||
      (s.lap!==undefined&&(!s.voyage||s.lap<2))||profileID(s.mode)+lapSuffix(s.lap)+(s.generation?'/'+s.generation:'')!==s.profile || !Number.isSafeInteger(s.rev) || s.rev<0 || (!s.voyage&&a.node!=='1-2') ||
      (s.voyage&&(!validVoyage(s)||!validSchool(s)||!['M','Y','P','B','C'].includes(a.subject))) ||
      !['answer','correct','invite','choose','lost','won'].includes(a.phase) || !a.party.includes(a.active) ||
      (s.voyage?.starter||!s.voyage)&&(!a.party.every(k=>family(k)&&g.families[k]) || g.squad.length>3 || !g.squad.length) ||
      ![a.energy,a.health,a.fog,a.roundsDone].every(Number.isInteger) || a.energy<0||a.energy>2||
      a.fog<0 || a.fog>(a.startFog??node.initialFog) || a.health<0 || a.health>a.limit ||
      (!s.voyage&&(g.xp!==10+(cleared?node.xp:0)||g.shells!==6+(cleared?node.shells:0)))||
      (a.phase==='lost')!==(a.health===0)||!!a.outcome!==(a.phase==='won'||a.phase==='invite'&&i?.returnPhase==='won')||
      (!a.outcome&&!a.fog&&!(a.reef&&a.id.includes('/buoy15/')&&exposed(a))))return false
    if(s.study.bonds){
      const used=new Set<string>()
      for(const b of s.study.bonds){
        const h=s.study.history.find(v=>v.issue===b.issue)
        if(!g.families[b.family]||used.has(b.family)||!b.run.startsWith(s.profile+'/')||
          !['receipt','card'].includes(b.method)||!Number.isSafeInteger(b.issue)||b.issue>=s.nextIssue||
          (!h?s.withdrawn?.[b.item]!==question(b.item).revision:!h.done||h.id!==b.item||
            (b.method==='receipt'?h.battleRun!==b.run||h.kind==='invite'||h.kind==='verify'||h.first==='none':h.kind!=='invite')))return false
        used.add(b.family)
      }
    }
    if(a.friendStart!==undefined){
      if(!node.invite&&!a.reef?.hunt||a.mission||!Number.isSafeInteger(a.friendStart)||a.friendStart<1||a.friendStart>s.nextIssue||
        !!a.joined!==!!s.study.bonds?.some(b=>b.family===node.family&&b.run===a.id))return false
      const saved=a.pausedInvite??(a.phase==='invite'?i:null)
      if(saved){
        const q=question(saved.item)
        if(a.joined||a.pausedInvite&&a.phase==='invite'||saved.purpose!=='invite'||saved.skill!==null||
          saved.issue<a.friendStart||saved.issue>=s.nextIssue||!q||!validInput(s,q,saved)||q.revision!==saved.revision||
          q.evidenceId!==saved.evidenceId||!inScope(s,q)||saved.optionOrder.join()!==q.choices.map(c=>c.id).join()||
          !s.study.history.some(h=>h.issue!<saved.issue&&h.done&&h.first==='right'&&h.kind!=='invite'&&h.id===q.id&&q.kind==='base'))return false
      }
    }else if(a.pausedInvite){
      const h=a.pausedInvite,q=question(h.item)
      if(!a.contact||a.joined||a.phase==='invite'||!q||h.skill!==null||h.purpose!=='invite'||
        !inScope(s,q)||!validInput(s,q,h)||h.issue>=s.nextIssue||h.optionOrder.join()!==q.choices.map(c=>c.id).join())return false
    }
    if(!i)return !['answer','correct','invite'].includes(a.phase)
    const q=question(i.item)
    if((i.skill===null)!==(a.phase==='invite')||i.skill&&!['light','guard','burst'].includes(i.skill)
      || (i.skill==='burst'&&a.energy<2)||!['choose','answer','correct','invite'].includes(a.phase))return false
    return !!q && validInput(s,q,i) && q.evidenceId===i.evidenceId && q.revision===i.revision && inScope(s,q)
  } catch {return false}
}
