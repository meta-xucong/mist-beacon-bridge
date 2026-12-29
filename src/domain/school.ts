import {deskValue} from './desks.ts'
import {courses,demoPoints,start,clone,type Subject,points,question,cardsFor,rules,pointName} from './content.ts'
import {apparatus} from './manipulatives.ts'
import {response,validInput,helpLimit} from './response.ts'
import {validDate,verification,validVerification,abandonVerification,untried,practicePool,allowed,complete,firstAnswer,openHint,issue,mailEligible,transferFor,confirmDay,courseStep} from './study.ts'
import type {Game,Command,Issued,Purpose} from './model.ts'

export interface School {
  library?:string
  confirmed?:boolean
  pending?:{id:string;option:string;restore:boolean}
  custom?:Record<string,true>
  rebased?:{day:string;before:number}
  steps?:Record<string,number>
  routes?:Record<string,Game['selection']>
  check?:string[]
  level?:Record<string,number>
  rest?:number
  permits?:boolean
  pins?:Record<string,string>
  reason?:Record<string,string>
  lastRemedy?:Record<string,string>
  card?:Issued
  result?:string
  follow?:string
  active?:string
  history?:string[]
}
export const reasons=['漏看条件','概念不清','不知从哪开始','步骤算重','结果算错','想重读']
export const courseFor=(s:Game)=>courses.find(c=>c.id===s.voyage?.school?.library)
export const availablePoints=(s:Game)=>courseFor(s)?.points??demoPoints
export function useCourse(s:Game,id:string){
  const t=s.voyage
  if(!canLearn(s)||!t||!courses.length||t.school?.card||t.school?.active||t.school?.result)return false
  return switchRoute(s,id)
}
function switchRoute(s:Game,id:string){
  const t=s.voyage!
  const d=t.school??={},prev=d.library??'demo'
  const course=courses.find(c=>c.id===id)
  if(prev===id||!course&&id!=='demo')return false
  const saved=d.routes??={}
  saved[prev]=s.selection
  const sel:Game['selection']=saved[id]??clone(start.selection)
  if(!saved[id]&&course){
    const pts=course.points.map(p=>p.id)
    Object.assign(sel,{points:pts,subjects:[course.subject],units:[course.points[0].unit],target:pts[0],nextPoint:pts[0],
      difficultyCap:3,slots:{M:1,Y:1,[course.subject]:1}})
  }else if(!saved[id]&&s.mode==='pinyin')Object.assign(sel,{subjects:['Y'],units:['CH1'],points:['Y'],target:'Y',nextPoint:'Y'})
  delete saved[id]
  d.library=course?.id
  d.check=[]
  s.selection=sel
  if(course)(d.steps??={})[course.id]=courseStep(s)
  return true
}
export function assignSubject(s:Game){
  const sel=s.selection
  const course=courseFor(s)
  const order=course?[course.subject]:rules.study.subjectOrder
  for(let j=0;j<order.length;j++){
    const subject=order[(sel.subjectCursor+j)%order.length] as Subject
    const available=points.filter(q=>q.subject===subject&&sel.points.includes(q.id)&&cardsFor(s.voyage?.school?.library).some(it=>it.point===q.id&&it.kind==='base'&&allowed(s,it)))
    if(!available.length)continue
    const unit=available.find(q=>q.id===sel.nextPoint)?.unit??available[0].unit
    return {subject,unit}
  }
}
export function prerequisiteFor(s:Game,p:string){
  if(s.selection.mode==='fixed')return
  const keys=points.find(k=>k.id===p)?.prerequisites??[]
  return (p==='Kmath_2b_rjb_2'?['Kmath_2b_rjb_1']:keys).find(id=>id!==p&&s.selection.points.includes(id)&&
    cardsFor(s.voyage?.school?.library).some(q=>q.point===id&&q.kind==='base'&&allowed(s,q)))
}
export function taskFor(s:Game,p:string,kind:string){
  if(!s.selection.points.includes(p))return
  const study=s.study
  const candidates=(id:string)=>cardsFor(s.voyage?.school?.library).filter(q=>q.kind==='base'&&(!q.id.startsWith('H41_')||s.study.history.some(r=>r.id===q.id&&r.done))&&q.point===id&&allowed(s,q))
  const pick=(id:string,unseen=false)=>{
    const available=candidates(id)
    const possibilities=s.voyage?.school?.library?practicePool(s,available).sort((a,b)=>a.priority-b.priority):available
    if(s.voyage?.school?.library){
      const last=new Map(study.history.map((h,i)=>[h.id,i]))
      const prev=study.history[study.history.length-1]
      const raw=possibilities.find(q=>!study.seen.includes(q.evidenceId))
      if(raw||unseen)return raw
      return possibilities.sort((a,b)=>+(prev?.evidenceId===a.evidenceId)-+(prev?.evidenceId===b.evidenceId)||
        (last.get(a.id)??-1)-(last.get(b.id)??-1)||a.priority-b.priority)[0]
    }
    const mail=study.mail[id]
    const reserved=possibilities.filter(q=>!study.seen.includes(q.evidenceId)&&q.mailOrder&&!s.voyage?.school?.library&&(!mail||mail.step<3))
    return possibilities.find(q=>!study.seen.includes(q.evidenceId)&&!reserved.includes(q))??
      (unseen?undefined:possibilities.find(q=>study.seen.includes(q.evidenceId))??possibilities.find(q=>!q.mailOrder))
  }
  if(kind==='mail'){
    const m=study.mail[p]
    if(m?.due&&m.due<=s.day&&!s.dateHold)return mailEligible(s,candidates(p),m)[0]
  }else if(kind==='transfer'||kind==='tower'){
    if(kind==='tower'){
      const unit=points.find(k=>k.id===p)!.unit
      if(!s.voyage?.school?.permits||s.growth.clears.length<6||
        !points.filter(k=>k.unit===unit).every(k=>s.selection.points.includes(k.id)&&study.stars[k.id]>=2))return
    }
    const fresh=transferFor(s,p)
    if(fresh)return fresh
    const assessment=verification(s,p)
    if(assessment?.ready)return assessment.cards[0]
    return
  }else if(kind==='remedy'){
    if(s.voyage?.school?.lastRemedy?.[p]===s.day)return
    const prerequisite=prerequisiteFor(s,p)
    return (prerequisite?pick(prerequisite):undefined)??pick(p)
  }else if(kind==='hands'){
    const cards=candidates(p).filter(q=>/^H2[06]_/.test(q.id)||apparatus(q))
    const recent=new Map(study.history.map((r,i)=>[r.id,i]))
    return cards.sort((a,b)=>(recent.get(a.id)??-1)-(recent.get(b.id)??-1))[0]
  }
  else if(kind==='retry')return pick(p,true)
  else if(kind==='practice')return pick(p)
}
export function mistakes(s:Game){
  const ids=new Set<string>(), list=[]
  for(const h of s.study.history.slice().reverse()){
    const q=question(h.id)
    if(!q||q.kind!=='base'&&!(q.ref&&q.kind==='transfer')||h.kind==='invite'||
      !['help','wrong'].includes(h.first)||ids.has(h.first+q.id)||!allowed(s,q))continue
    ids.add(h.first+q.id)
    list.push({id:q.id,point:q.point,title:q.prompt,transfer:q.kind==='transfer',first:h.first,day:h.day})
  }
  return list
}
export function canLearn(s:Game){
  const t=s.voyage
  return !!t&&!t.suspended&&t.screen==='map'&&!s.activity.issued
}
function settings(s:Game,k:string,p:string,d:School){
  const sel=s.selection
  if(k==='library'){
    if(!useCourse(s,p))return false
    d.confirmed=true
    return true
  }
  if(k==='startAt'&&d.library&&['1','7','13','19'].includes(p)){
    ;(d.steps??={})[d.library]=Number(p)
    ;(d.custom??={})[d.library]=true
    d.confirmed=true
    return true
  }
  const pt=availablePoints(s).find(it=>it.id===p)
  if(k==='permits')d.permits=!d.permits
  else if(k==='rest')d.rest=(d.rest??15)===15?5:(d.rest===5?10:15)
  else if(k==='check'){
    const known=d.library?sel.points:sel.learned.filter(id=>sel.points.includes(id)).slice(0,3)
    d.check=d.check?.length?[]:known.flatMap(id=>cardsFor(s.voyage?.school?.library).filter(q=>q.point===id&&allowed(s,q)&&q.kind==='diagnostic'&&!s.study.seen.includes(q.evidenceId)).map(q=>q.id))
    if(!d.check.length&&(!known.length||d.library&&!known.some(id=>cardsFor(s.voyage?.school?.library).some(q=>q.kind==='diagnostic'&&q.point===id))))return false
  }else if(k==='level')sel.difficultyCap=sel.difficultyCap%3+1
  else if(pt&&k==='scope'){
    sel.points=sel.points.includes(p)?sel.points.filter(k=>k!==p):[...sel.points,p]
    const visible=points.filter(it=>sel.points.includes(it.id))
    sel.subjects=Array.from(new Set(visible.map(k=>k.subject)))
    sel.units=Array.from(new Set(visible.map(k=>k.unit)))
    sel.learned=sel.learned.filter(k=>sel.points.includes(k))
    if(!sel.points.includes(sel.nextPoint))sel.nextPoint=sel.points[0]??''
    if(!sel.points.includes(sel.target)){sel.target=sel.nextPoint;sel.mode='rotate'}
    sel.subjectCursor=0;d.check=[]
  }else if(pt&&sel.points.includes(p)&&k==='know'){
    sel.learned=sel.learned.includes(p)?sel.learned.filter(k=>k!==p):[...sel.learned,p]
    d.check=[]
  }else if(pt&&sel.points.includes(p)&&k==='target'){
    sel.mode=sel.mode==='fixed'&&sel.target===p?'rotate':'fixed'
    sel.nextPoint=sel.target=p
  }else return false
  return true
}
export type Preferences={
  points:string[];learned:string[];level:number;minutes:number;permits:boolean;check:boolean;pace?:number
}
export function preferences(s:Game):Preferences{
  const d=s.voyage?.school
  return {points:[...s.selection.points],learned:[...s.selection.learned],level:s.selection.difficultyCap,
    minutes:d?.rest??15,permits:!!d?.permits,check:!!d?.check?.length}
}
const placement=(option:unknown)=>typeof option==='string'&&['keep','1','7','13','19'].includes(option)
const hasBook=(id:string)=>courses.some(c=>c.id===id)
const basic=(s:Game)=>cardsFor(s.voyage?.school?.library).filter(q=>q.kind==='base'&&allowed(s,q))

// Use the same projection for the parent's draft, preview and final commit.
function configure(s:Game,v:Preferences,d:School){
  const all=availablePoints(s),sel=s.selection
  const subset=(ids:string[],pool:string[])=>Array.isArray(ids)&&ids.length<=pool.length&&new Set(ids).size===ids.length&&ids.every(id=>pool.includes(id))
  if(!v||!subset(v.points,all.map(a=>a.id))||!v.points.length||!subset(v.learned,v.points)||
    ![1,2,3].includes(v.level)||![5,10,15].includes(v.minutes)||typeof v.permits!=='boolean'||typeof v.check!=='boolean')return false
  for(const {id} of all){
    if(sel.points.includes(id)!==v.points.includes(id))settings(s,'scope',id,d)
    if(sel.learned.includes(id)!==v.learned.includes(id))settings(s,'know',id,d)
  }
  d.rest=v.minutes;sel.difficultyCap=v.level;d.permits=v.permits
  if(v.pace!==undefined&&(![1,7,13,19].includes(v.pace)||!settings(s,'startAt',String(v.pace),d)))return false
  d.check=d.check?.filter(id=>allowed(s,question(id)))
  if(!v.check)d.check=[]
  if(v.check&&!d.check?.length&&!settings(s,'check','',d))return false
  return basic(s).length>0&&(!v.check||!!d.check?.length)
}
export function inspectPreferences(s:Game,v:Preferences){
  const copy=clone(s),d=copy.voyage!.school??={}
  const valid=configure(copy,{...v,check:false},d)
  const check=!!d.check?.length||settings(copy,'check','',d)&&!!d.check?.length
  return {count:valid?basic(copy).length:0,check}
}
function applyBook(s:Game,d:School,id:string,option:string,restore=false){
  if(!hasBook(id)||!placement(option))return false
  if(d.library!==id&&!switchRoute(s,id))return false
  if(option!=='keep'&&!settings(s,'startAt',option,d))return false
  if(restore){
    const v={...preferences(s),points:availablePoints(s).map(a=>a.id),level:3,check:false}
    if(!configure(s,v,d))return false
  }
  const step=courseStep(s)
  ;(d.steps??={})[id]=step
  if(step>s.growth.clears.length+1)(d.custom??={})[id]=true
  d.confirmed=true
  return true
}
export function inspectBook(s:Game,id:string,option='keep',restore=false){
  if(!s.voyage||!hasBook(id))return
  const copy=clone(s),d=copy.voyage!.school??={}
  if(!applyBook(copy,d,id,option,restore))return
  const pool=basic(copy),step=courseStep(copy)
  const sample=pool.filter(q=>!q.mailOrder).sort((a,b)=>
    Math.abs((a.ref?.rank??1)-step)-Math.abs((b.ref?.rank??1)-step)||a.priority-b.priority)[0]??pool[0]
  const start=sample?.ref?.rank??step
  const later=pool.filter(q=>!q.mailOrder&&!q.ref?.aid&&q.prompt!==sample?.prompt&&
    (q.ref?.rank??0)>start&&q.difficulty>=(sample?.difficulty??1))
    .sort((a,b)=>b.difficulty-a.difficulty||(b.ref?.rank??0)-(a.ref?.rank??0)||a.prompt.length-b.prompt.length)[0]
  // Preview only public conditions. Never issue a question or expose answer codes.
  const options=(q:typeof sample|undefined)=>q&&q.format!=='number'?q.choices.map(a=>a.label):[]
  return {count:pool.length,step,prompt:sample?.prompt,source:sample?.ref?.raw,later:later?.prompt,
    choices:options(sample),laterChoices:options(later),aid:sample?.ref?.aid}
}
export const bookLocked=(s:Game)=>{
  const t=s.voyage,d=t?.school
  return !!(t?.suspended||t?.screen==='fight'||t?.screen==='story'||d?.card||d?.result||s.activity.issued)
}
// Called on the cloned command state only. Never interrupt a run, even between turns.
export function settleBook(s:Game){
  const t=s.voyage,d=t?.school,b=d?.pending
  if(!b||!d||bookLocked(s)||!t||!['map','finish'].includes(t.screen))return
  // A withdrawn item may have made the target unusable since it was queued.
  if(inspectBook(s,b.id,b.option,b.restore)?.count){
    applyBook(s,d,b.id,b.option,b.restore)
    delete d.pending
  }
}
export const actions=['settings','lesson','leaveLesson','lessonPick','lessonHint','pin','tag','stopCheck']
export function lessonAction(s:Game,c:Command){
  const t=s.voyage
  if(!t)return false
  const d=t.school??={}
  if(c.type==='stopCheck'&&d.check?.length){d.check=[];return true}
  if(c.type==='settings'&&c.args.key==='calendar'&&t.screen==='map')return confirmDay(s,c.args.point??'')
  const {key='',point='',family:id,option,restore=false}=c.args
  if(c.type==='settings'&&key==='unqueue'&&d.pending){delete d.pending;return true}
  if(c.type==='settings'&&key==='chooseBook'){
    if(!t.starter||!option||!placement(option)||typeof restore!=='boolean'||!inspectBook(s,point,option,restore)?.count)return false
    if(bookLocked(s)){
      if(d.library===point&&option==='keep'&&!restore)return false
      if(d.pending?.id===point&&d.pending.option===option&&d.pending.restore===restore)return false
      d.pending={id:point,option,restore}
      return true
    }
    if(t.screen!=='map')return false
    delete d.pending
    return applyBook(s,d,point,option,restore)
  }
  if(!canLearn(s))return false
  if(c.type==='settings'&&key==='configure')return !d.card&&!d.result&&!!c.args.preferences&&configure(s,c.args.preferences,d)
  if(d.card){
    const i=d.card,q=question(i.item)
    if(c.type==='leaveLesson'){
      abandonVerification(s,i)
      // A deliberate exit keeps exposure and first-answer evidence, never an invisible lock.
      delete d.active;delete d.card;delete d.result;delete d.follow
      return true
    }
    if(c.type==='lesson'&&key==='resume'){d.active=q.point;return true}
    if(!d.active||!allowed(s,q)||i.issue!==c.args.issue||i.action!==c.args.action)return false
    if(i.purpose==='verify'&&i.first==='none'&&(i.verifyDay!==s.day||s.dateHold))return false
    if(c.type==='lessonHint'&&i.hintLevel<helpLimit(q)){openHint(s,i);return true}
    const value=response(q,i,option)
    if(c.type!=='lessonPick'||c.args.attempt!==i.attempts+1||!value)return false
    i.attempts++
    firstAnswer(s,i,value===deskValue(q,i,q.answer)?'right':'wrong')
    if(value!==deskValue(q,i,q.answer)){i.eliminated.push(value);i.hintLevel=Math.max(i.hintLevel,Math.min(2,i.attempts));return true}
    complete(s,i)
    if(i.purpose==='verify'&&i.first==='right'&&i.pairStart===undefined){
      const plan=verification(s,q.point,s.day,i.issue)
      if(!plan?.ready||plan.cards[0].id!==q.id)return false
      openLesson(s,d,plan.cards[1],'verify')
      d.card!.pairStart=i.issue
      return true
    }
    d.result=q.id
    d.active=q.point
    delete d.card
    if(i.purpose!=='remedy')delete d.follow
    return true
  }
  if(c.type==='leaveLesson'){
    delete d.result;delete d.active;delete d.follow
    return true
  }
  if(c.type==='settings'&&key==='enroll'){
    if(!courses.length||d.result||!['keep','1','7','13','19'].includes(option??'')||
      (point==='demo'?option!=='keep'||!!d.library:!courses.some(course=>course.id===point)))return false
    if((d.library??'demo')!==point&&!useCourse(s,point))return false
    if(option!=='keep'&&!settings(s,'startAt',option!,d))return false
    // Older saves did not tag manual placement. Normal progression cannot be ahead of the map.
    if(option==='keep'&&d.library){
      const step=courseStep(s)
      ;(d.steps??={})[d.library]=step
      if(step>s.growth.clears.length+1)(d.custom??={})[d.library]=true
    }
    d.confirmed=true
    return true
  }
  if(c.type==='settings')return settings(s,key,point,d)
  if(c.type==='tag'&&s.selection.points.includes(point)&&reasons.includes(key)){
    d.reason??={};d.reason[point]=key;return true
  }
  if(c.type==='pin'&&id&&Object.keys(s.growth.families).includes(id)&&['work','shine'].includes(key)){
    const used=d.pins??={}
    const seat=key+'-'+point
    if(!points.some(k=>k.id===point)||!(s.study.stars[point]>=(key==='work'?2:3))||used[seat]||
        Object.entries(used).some(([k,v])=>k.startsWith(key+'-')&&v===id))return false
    used[seat]=id
    return true
  }
  if(c.type!=='lesson'||key==='retry'&&d.follow!==point)return false
  const q=key==='revisit'?(mistakes(s).some(h=>h.id===point)?question(point):undefined):taskFor(s,point,key)
  if(!q)return false
  if(key==='remedy'){
    d.lastRemedy??={};d.lastRemedy[point]=s.day
    d.follow=point
  }else delete d.follow
  delete d.result
  const purpose=key==='revisit'||key==='hands'?'practice':q.kind==='transfer'?(untried(s,q)?'transfer':'verify'):key
  openLesson(s,d,q,purpose as Purpose)
  return true
}
function openLesson(s:Game,d:School,q:ReturnType<typeof question>,purpose:Purpose){
  const current=s.activity
  s.activity={...current,phase:'choose'}
  issue(s,q,purpose,null)
  d.card=s.activity.issued!
  d.active=q.point
  s.activity=current
}
export function reportFor(s:Game,p:string){
  const h=s.study.history.filter(h=>h.first!=='none'&&question(h.id)?.point===p&&h.kind!=='invite')
  const today=h.filter(row=>row.kind!=='diagnostic'&&row.day===s.day)
  const base=cardsFor(s.voyage?.school?.library).filter(q=>q.kind==='base'&&q.point===p&&allowed(s,q)&&!q.mailOrder)
  const diag=h.filter(h=>h.kind==='diagnostic')
  const list=h.filter(h=>h.kind!=='diagnostic')
  const last=new Map<string,string>()
  for(const row of list)if(question(row.id).kind==='base'){
    const key=question(row.id).evidenceId
    last.delete(key)
    last.set(key,row.first)
  }
  const freshTransfers=cardsFor(s.voyage?.school?.library).filter(q=>q.point===p&&q.kind==='transfer'&&allowed(s,q)&&untried(s,q)).length
  const assessment=!freshTransfers?verification(s,p):undefined
  return {freshTransfers,verifyDue:assessment?.due,checks:h.filter(row=>row.kind==='verify'&&row.passed).length,blocked:s.study.transfer[p]?.blocked,todayRight:today.filter(x=>x.first==='right').length,todayTotal:today.filter(x=>x.first!=='help').length,
    fresh:base.some(q=>!s.study.seen.includes(q.evidenceId)),level:s.voyage?.school?.level?.[p]??1,
    todayHelp:today.filter(x=>x.first==='help').length,todayDone:list.filter(x=>x.done===s.day).length,
    name:pointName(p),id:p,stars:s.study.stars[p]??0,right:list.filter(x=>x.first==='right').length,
    total:list.filter(x=>x.first!=='help').length,help:list.filter(x=>x.first==='help').length,
    corrected:list.filter(x=>x.first==='wrong'&&x.done).length,old:list.filter(x=>x.repeat).length,
    diagnostic:diag.length?diag.filter(x=>x.first==='right').length+' / '+diag.length:'未摸底',
    transfer:s.study.transfer[p]?.streak??0,reason:s.voyage?.school?.reason?.[p],
    needs:last.size>=2&&[...last.values()].slice(-2).every(k=>k!=='right'),
    mail:s.study.mail[p],latest:list[list.length-1]?.id}
}
export function validSchool(s:Game){
  const d=s.voyage?.school,sel=s.selection
  const unique=(v:string[])=>Array.isArray(v)&&new Set(v).size===v.length
  const has=(id:string)=>points.some(q=>q.id===id)
  const route=(id:string,x:Game['selection'])=>{
    const course=courses.find(c=>c.id===id)
    const pts=course?.points??demoPoints
    return (id==='demo'||!!course)&&unique(x.points)&&unique(x.learned)&&x.points.every(p=>pts.some(i=>i.id===p))
      &&x.learned.every(k=>x.points.includes(k))&&[1,2,3].includes(x.difficultyCap)&&['rotate','fixed'].includes(x.mode)
      &&['M','Y',course?.subject??'M'].every(k=>Number.isInteger(x.slots[k])&&x.slots[k]>0&&x.slots[k]<=rules.study.normalSlots.length)
      &&(!course||x.points.every(k=>pts.some(p=>p.id===k&&x.subjects.includes(p.subject)&&x.units.includes(p.unit))))
  }
  const current=d?.library??'demo'
  if(!route(current,sel)||d?.library==='demo'||Object.entries(d?.routes??{}).some(([k,x])=>k===current||!route(k,x)))return false
  if(!d)return true
  if(d.pending!==undefined&&(!d.pending||!hasBook(d.pending.id)||!placement(d.pending.option)||typeof d.pending.restore!=='boolean'||!s.voyage?.starter))return false
  if(d.confirmed!==undefined&&typeof d.confirmed!=='boolean'||
     d.custom&&Object.entries(d.custom).some(([id,v])=>v!==true||!d.steps?.[id]||!courses.some(c=>c.id===id))||
     d.rebased&&(!validDate(d.rebased.day)||!Number.isSafeInteger(d.rebased.before)||d.rebased.before>s.nextIssue))return false
  if(d.steps&&Object.entries(d.steps).some(([id,n])=>!courses.some(c=>c.id===id)||!Number.isInteger(n)||n<1||n>24))return false
  if(d.rest!==undefined&&![5,10,15].includes(d.rest)||d.check&&(!unique(d.check)||d.check.some(k=>question(k)?.kind!=='diagnostic'||!sel.points.includes(question(k).point)))||
    d.permits!==undefined&&typeof d.permits!=='boolean'||d.follow&&!has(d.follow)||d.result&&(!question(d.result)||d.card||d.active!==question(d.result).point)
    ||(d.result||d.card)&&!canLearn(s))return false
  for(const [k,v] of Object.entries(d.level??{}))if(!has(k)||![1,2,3].includes(v))return false
  for(const [k,v] of Object.entries(d.reason??{}))if(!has(k)||!reasons.includes(v))return false
  const slots=new Set<string>()
  for(const [k,v] of Object.entries(d.pins??{})){
    const [kind,p]=k.split('-')
    if(!has(p)||!['shine','work'].includes(kind)||k!==kind+'-'+p||!s.growth.families[v]||slots.has(kind+v))return false
    slots.add(kind+v)
  }
  if(!d.card)return !d.active||!!d.result
  const i=d.card,q=question(i.item)
  return !!q&&q.point===d.active&&allowed(s,q)&&!i.skill&&i.slot===null&&i.revision===q.revision&&i.evidenceId===q.evidenceId
    &&validInput(s,q,i)&&validVerification(s,i,q)&&s.study.seen.includes(q.evidenceId)
}
