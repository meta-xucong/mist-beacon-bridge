import {allQuestions,oldIdentity,clone,question,type Question} from './content.ts'
import type {Game,Issued,RecordItem} from './model.ts'
import {allowed,complete,firstAnswer,invitation,issue,mailEligible,stagePool,transferFor} from './study.ts'

// Versioned with the local deck. Never accept an arbitrary list from the player.
export type Withdrawal={id:string;revision:number;reason:'answer'|'rights'}
export const withdrawals:Withdrawal[]=[]
function replay(s:Game,rows:RecordItem[],removed:Set<string>){
  const study=s.study,day=s.day,selection=clone(s.selection),school=s.voyage?.school
  const before=clone(study.history)
  const hold=s.dateHold
  delete s.dateHold
  study.history=[];study.stars={};study.mail={};study.transfer={}
  study.difficultyWindows={};study.masteryWindows={}
  if(school)school.level={}
  for(const h of rows){
    const q=question(h.id)
    if(removed.has(h.id)||!q)continue
    if(!h.issue||!h.day){study.history.push(h);continue}
    if(h.kind==='verify'&&h.first==='none'){
      study.transfer[q.point]={date:h.day,streak:0,family:'',changed:false,blocked:true}
      study.history.push(h)
      continue
    }
    const card:Issued={issue:h.issue,item:h.id,action:0,revision:q.revision,evidenceId:q.evidenceId,
      optionOrder:q.choices.map(c=>c.id),purpose:h.kind,slot:null,wasNew:!h.repeat,first:'none',
      attempts:0,eliminated:[],hintLevel:0,skill:null,mailCycle:study.mail[q.point]?.cycle??null,returnPhase:'choose'}
    if(h.kind==='verify'){card.pairStart=h.pairStart;card.verifyDay=h.day}
    if(h.held)s.dateHold=true
    s.day=h.day
    firstAnswer(s,card,h.first)
    if(h.done){s.day=h.done;complete(s,card)}
    delete s.dateHold
  }
  const passed=new Set(study.history.filter(h=>h.passed).map(h=>h.issue))
  study.history=before.filter(h=>!removed.has(h.id))
  for(const h of study.history)if(h.passed&&!passed.has(h.issue))delete h.passed
  s.selection=selection;s.day=day
  if(hold)s.dateHold=true
}
function alternative(s:Game,i:Issued):Question|undefined{
  const old=question(i.item),p=old.point
  if(i.purpose==='invite')return invitation(s)??undefined
  if(i.purpose==='transfer')return transferFor(s,p)
  const pool=allQuestions.filter(q=>q.point===p&&q.kind===old.kind&&allowed(s,q))
  if(i.purpose==='mail'){
    const m=s.study.mail[p]
    return m&&mailEligible(s,pool,m)[0]
  }
  const recent=pool.filter(q=>!q.mailOrder&&!s.study.seen.includes(q.evidenceId))
  return recent[0]??(old.kind==='base'?pool.find(q=>s.study.seen.includes(q.evidenceId))??pool[0]:undefined)
}
export function reconcile(source:Game,list=withdrawals):Game{
  const changes=list.filter(r=>question(r.id)?.revision===r.revision&&source.withdrawn?.[r.id]!==r.revision)
  const aliases=source.study.seen.some(oldIdentity)||source.study.history.some(h=>oldIdentity(h.id))
  if(!aliases&&!changes.length&&!source.waiting)return source
  const s=clone(source),d=s.voyage?.school,a=s.activity
  if(aliases){
    const seen=new Set(s.study.seen.map(k=>oldIdentity(k)??k))
    for(const h of s.study.history){
      const old=oldIdentity(h.id)
      if(!old)continue
      h.id=allQuestions.find(q=>q.evidenceId===old)!.id
      h.evidenceId=old
      seen.add(old)
    }
    s.study.seen=[...seen]
    for(const m of Object.values(s.study.mail)){
      m.used=m.used.map(k=>oldIdentity(k)??k)
      m.errors=m.errors.map(k=>oldIdentity(k)??k)
    }
  }
  const removed=new Set<string>()
  if(changes.length)s.withdrawn??={}
  for(const c of changes){
    s.withdrawn![c.id]=c.revision
    if(c.reason==='answer')removed.add(c.id)
  }
  if(removed.size)replay(s,s.study.history,removed)
  const blocked=(id:string)=>s.withdrawn?.[id]===question(id)?.revision
  if(a.pausedInvite&&blocked(a.pausedInvite.item))delete a.pausedInvite
  if(d?.check)d.check=d.check.filter(k=>!blocked(k))
  if(d?.result&&blocked(d.result)){delete d.result;delete d.active;delete d.follow}
  const pending=s.waiting??(a.issued?{place:'battle',item:a.issued}:d?.card?{place:'lesson',item:d.card}:undefined)
  if(pending?.item.purpose==='verify'&&d&&(blocked(pending.item.item)||changes.some(r=>question(r.id)?.point===question(pending.item.item).point))){
    delete d.active;delete d.card;delete s.waiting
  }else if(pending&&blocked(pending.item.item)){
    const i=pending.item,lesson=pending.place==='lesson'
    const old=question(i.item)
    const personalTransfer=old.ref&&old.kind==='transfer'
    // A withdrawn mistake cannot be replaced with an unseen challenge.
    let next=personalTransfer&&i.purpose==='practice'?undefined:alternative(s,i)
    let purpose=i.purpose
    if(!next&&!lesson&&personalTransfer&&purpose==='transfer'){
      const pool=allQuestions.filter(q=>q.kind==='base'&&q.point===old.point&&allowed(s,q))
      next=stagePool(s,pool)[0]
      purpose='practice'
    }
    const dismiss=lesson&&personalTransfer&&!next
    const release=!lesson&&!!a.friendStart&&purpose==='invite'&&!next
    if(!next&&!dismiss&&!release&&!changes.length)return source
    if(lesson&&d){delete d.card;delete d.active}
    if(!lesson){a.issued=null;a.phase=i.returnPhase}
    if(dismiss&&d){delete s.waiting;delete d.follow}
    else if(release)delete s.waiting
    else if(!next)s.waiting=pending
    else{
      delete s.waiting
      const prev=s.activity
      if(lesson)s.activity={...prev,phase:'choose'}
      const phase=s.activity.phase
      issue(s,next,purpose,i.skill)
      const replacement=s.activity.issued!
      replacement.slot=i.slot
      replacement.returnPhase=i.returnPhase
      if(lesson&&d){d.active=next.point;d.card=replacement;s.activity=prev}
      else if(!i.skill&&phase==='won')s.activity.phase='invite'
    }
  }
  s.rev++;s.lastId='deck-'+s.rev
  return s
}
