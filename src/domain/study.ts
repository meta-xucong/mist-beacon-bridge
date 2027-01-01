import {canWrite,deskFor} from './desks.ts'
import {campaign,stage,rules, question, cardsFor, type Question, type Skill} from './content.ts'
import type {Game, Issued, Mail, Purpose, First} from './model.ts'
const opt=rules.study
const unique=(list:string[],k:string)=>{if(!list.includes(k)) list.push(k)}
export function after(date:string,days:number) {
  return new Date(Date.parse(date+'T00:00:00Z')+days*86400000).toISOString().slice(0,10)
}
export function validDate(day:string){
  return typeof day==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(day)&&Number.isFinite(Date.parse(day))&&after(day,0)===day&&day<'9999-12-01'
}
export function recordDay(s:Game,date:string) {
  if(!validDate(date))return
  const anchor=s.dateAnchor??s.day
  s.day=date
  if(date<anchor||date>after(anchor,opt.dateCheckAfterDays)){
    s.dateHold=true
    s.dateAnchor=anchor
  }else{
    delete s.dateHold
    delete s.dateAnchor
  }
}
export function confirmDay(s:Game,expected:string){
  if(!s.dateHold||!s.dateAnchor||s.day!==expected)return false
  for(const m of Object.values(s.study.mail)){
    if(m.step<3&&m.due)m.due=after(s.day,opt.reviewGapDays[m.step])
  }
  if(s.voyage?.school&&s.day<s.dateAnchor)s.voyage.school.rebased={day:s.day,before:s.nextIssue}
  for(const t of Object.values(s.study.transfer))if(t.date>s.day)t.date=s.day
  delete s.dateHold
  delete s.dateAnchor
  return true
}
export function allowed(s:Game,q:Question) {
  const sel=s.selection
  return s.withdrawn?.[q.id]!==q.revision && sel.subjects.includes(q.subject) && sel.units.includes(q.unit) &&
    sel.points.includes(q.point) && q.difficulty<=sel.difficultyCap && !q.mustHave.length &&
    q.requires.every(k=>sel.points.includes(k) && (sel.learned.includes(k) || s.study.stars[k]>=2)) &&
    (q.ref?q.status==='personal'&&s.voyage?.school?.library===q.ref.book:!s.voyage?.school?.library&&q.status==='internal-demo') && s.buildMode==='internal-test'
}
export function inScope(s:Game,q:Question){return q.subject===s.activity.subject&&allowed(s,q)}
export function pool(s:Game,bank=cardsFor(s.voyage?.school?.library)) {
  return bank.filter(q=>q.kind==='base' && inScope(s,q))
}
// Only issued battle cards in this encounter may stand in for a repeated question.
export function receipt(s:Game) {
  const a=s.activity
  if(!a.friendStart)return
  return s.study.history.slice().reverse().find(h=>!!h.done&&h.battleRun===a.id&&h.issue!>=a.friendStart!&&
    h.kind!=='invite'&&h.kind!=='verify'&&h.first!=='none'&&question(h.id)?.revision===h.revision&&inScope(s,question(h.id)))
}
export function invitation(s:Game,before=s.nextIssue):Question|null {
  if(s.activity.friendStart){
    const history=s.study.history.filter(h=>h.done&&h.issue!<before&&question(h.id)?.revision===h.revision&&inScope(s,question(h.id)))
    const last=new Map<string,number>(),first=new Map<string,number>()
    for(const h of history){
      const q=question(h.id)
      if(h.kind==='invite')last.set(q.evidenceId,h.issue!)
      else if(h.first==='right'&&q.kind==='base'&&!first.has(h.id))first.set(h.id,h.issue!)
    }
    const recent=history.filter(h=>h.battleRun||h.lampRun||h.purposeSlot||h.kind==='tower').slice(-2).map(h=>question(h.id))
    const sorted=Array.from(first.keys(),question).sort((a,b)=>(last.get(a.evidenceId)??0)-(last.get(b.evidenceId)??0)||
      first.get(a.id)!-first.get(b.id)!||a.id.localeCompare(b.id))
    for(const n of [2,1]){
      const candidate=sorted.find(q=>recent.slice(-n).every(r=>q.prompt!==r.prompt&&q.evidenceId!==r.evidenceId))
      if(candidate)return candidate
    }
    return null
  }
  const done=s.study.history.filter(h=>h.done&&h.kind!=='invite'&&inScope(s,question(h.id))&&question(h.id).kind!=='diagnostic')
  const base=done.filter(h=>question(h.id).kind==='base')
  const eligible=base.length?base:done.length?done:s.study.history.filter(h=>h.done&&h.kind==='diagnostic'&&inScope(s,question(h.id)))
  if(s.voyage?.school?.library){
    const prior=new Set(s.study.history.filter(h=>h.kind==='invite').map(h=>h.evidenceId))
    const correct=eligible.filter(h=>h.first==='right').reverse()
    const choice=correct.find(h=>!prior.has(h.evidenceId))??correct[0]??eligible[0]
    return choice?question(choice.id):null
  }
  const first=eligible.find(h=>h.first==='right') ?? eligible[0]
  return first?question(first.id):null
}
function order(a:Question,b:Question) {return a.priority-b.priority || (a.id<b.id?-1:1)}
function preferMail(a:Question,b:Question) {
  return (a.mailOrder||100)-(b.mailOrder||100) || (a.mailOrder?order(a,b):order(b,a))
}
export function mailEligible(s:Game,list:Question[],m:Mail) {
  return list.filter(q=>!m.errors.includes(q.evidenceId) && !m.used.includes(q.evidenceId) &&
    (m.step>=2 || !s.study.seen.includes(q.evidenceId))).sort(preferMail)
}
// Only new campaign draws move with the station. Pending cards, reviews and invitations retain their own identities.
export const station=(node:string)=>campaign.findIndex(n=>n.node===node)+1
export const stageLabel=(node:string)=>['起步','应用','变式','综合'][Math.floor((station(node)-1)/6)]+' · 第'+station(node)+'/24站'
// The map may be far ahead of a newly selected book. Only wins advance its ceiling.
export function courseStep(s:Game,book=s.voyage?.school?.library){
  if(!book)return 24
  const saved=s.voyage?.school?.steps?.[book]
  if(saved)return saved
  let n=0
  for(const h of s.study.history){
    if(!h.done||h.kind==='invite'||h.kind!=='tower'&&!h.purposeSlot)continue
    const q=question(h.id)
    if(q?.kind==='base'&&q.ref?.book===book)n=Math.max(n,q.ref.rank??0)
  }
  return Math.min(24,n+1)
}
export function pinCourseStep(s:Game){
  const d=s.voyage?.school
  if(!d?.library)return
  const n=courseStep(s)
  ;(d.steps??={})[d.library]=n
  return d.custom?.[d.library]?n:Math.min(station(s.activity.node),n)
}
export function advanceBook(s:Game){
  const d=s.voyage?.school,n=s.activity.courseStep
  if(!d?.library||!n||!d.steps||n!==d.steps[d.library])return
  d.steps[d.library]=Math.min(24,n+1)
}
export function practiced(s:Game){
  const base=pool(s),limit=s.activity.courseStep??station(s.activity.node)
  const matches=(q:Question)=>!q.ref||((q.ref.rank??1)<=limit&&
    (s.selection.mode!=='fixed'||q.point===s.selection.target))
  return [...new Set(base.filter(q=>!q.mailOrder&&matches(q)&&s.study.stars[q.point]>=2).map(q=>q.point))]
}
export function practicePool(s:Game,base:Question[]){
  const usable=base.filter(q=>!q.mailOrder||s.study.seen.includes(q.evidenceId)||s.study.mail[q.point]?.step===3)
  return usable.length?usable:base
}
// Keep eligibility and pedagogical priorities in stagePool. Only reorder
// eligible fresh cards within the current band, never the review or mail queues.
export const structure=(q:Question)=>q.prompt.replace(/\d+(?:\.\d+)?/g,'#').replace(/\s+/g,'')
// Some independent evidence families share a calculation despite different nouns.
export function procedure(q:Question){
  if(q.ref?.book==='math_2b_rjb'){
    const key=q.ref.recipe
    if(key==='leftTeam'||key==='queue2'||key==='harbour33ice'||key==='harbour33signal'||key==='harbour33nets')return 'subtract-then-divide'
    if(key==='split'||key==='harbour33seats'||key==='harbour33lamps')return 'equal-groups'
    if(key==='harbour33anchor'||key==='harbour33channel')return 'place-order'
    if(key==='harbour33arrival'||key==='harbour33starmap')return 'logic-order'
  }
  return structure(q)
}
function rotateCards(s:Game,ordered:Question[],target:number,ease:boolean,seen:Map<string,number>){
  if(ease||ordered.length<2||!s.voyage?.school?.library||seen.has(ordered[0].id))return ordered
  const recent:Question[]=[]
  let singles=0
  for(let i=s.study.history.length-1;i>=0&&recent.length<12;i--){
    const row=s.study.history[i],card=question(row.id)
    if(row.kind!=='invite'&&card?.ref?.book===s.voyage.school.library){
      if(singles===recent.length&&!row.work&&card.format==='single')singles++
      recent.push(card)
    }
  }
  if(!recent.length)return ordered
  // Keep the method apart on first exposure. On replay prefer unused prompts.
  const replay=!!s.recentBase?.length||s.growth.clears.length===campaign.length
  const example=new Map<string,string>()
  const used=new Set<string>()
  const completed=s.study.history.filter(h=>h.done&&h.kind!=='invite').map(h=>h.id)
  for(const id of [...s.recentBase??[],...completed]){
    const q=question(id)
    if(q?.ref?.book!==s.voyage.school.library||q.kind!=='base')continue
    const form=structure(q)
    if(!example.has(q.evidenceId))example.set(q.evidenceId,form)
    used.add(form)
  }
  const variety=(q:Question)=>q.ref?.recipe&&q.kind==='base'&&!/^v[67]p|^harbour|^reserve/.test(q.ref.recipe)?q.ref.recipe:structure(q)
  const strategy=(q:Question)=>procedure(q)===structure(q)?variety(q):procedure(q)
  const patterns=recent.slice(0,6).map(structure)
  const shapes=recent.map(variety),methods=recent.slice(0,3).map(strategy),opening=!s.activity.roundsDone
  const first=ordered[0],rank=first.ref?.rank??1
  const span=!opening&&target>=18&&target%6===0?8:4
  // Keep new course openers at the current step. A completed book may revisit
  // eligible earlier tasks. Never change the open pool or the relief queue.
  const near=replay&&!s.recentBase?.length?Math.max(1,target-8):
    opening&&rank===target&&s.activity.courseStep===target?target:Math.max(1,Math.min(rank,target-span))
  let pick=0,best=Infinity
  for(const [index,q] of ordered.entries()){
    if(seen.has(q.id)||(q.ref?.rank??1)<near)continue
    // Keep current-lap unseen evidence ahead of repeated methods when
    // a compatible alternative is available. Don't consume the mail reserve.
    const shape=variety(q),ago=shapes.indexOf(shape)
    const copies=shapes.filter(t=>t===shape).length
    const clash=ago<0?0:([950,645,400,205,110,65][ago]??28)+55*copies
    const topic=recent[0].point===q.point?(recent[1]?.point===q.point?116:44):0
    const action=recent[0].format===q.format?(recent[1]?.format===q.format?57:26):0
    const repeat=s.recentBase?.includes(q.id)?1100:0
    const methodGap=methods.indexOf(strategy(q))
    const sameMethod=methodGap<0?0:[760,425,180][methodGap]
    const firstForm=example.get(q.evidenceId),form=structure(q)
    const changed=firstForm&&firstForm!==form
    // Spread distinct tasks across visits. Keep a different numeric version
    // for review when a contextual alternative is already available.
    const familiar=replay?(firstForm===form?3600:used.has(form)?900:0):(changed&&deskFor(q)?890:0)
    const old=familiar+(patterns.includes(form)?760:0)
    const score=old+clash+sameMethod+topic+action+repeat+Math.min(75,index*3)+Math.abs(target-(q.ref?.rank??1))*17
    if(score<best){best=score;pick=index}
  }
  // Only break long runs with a fresh item at the very same rank. Do not
  // prefer a repeated question or consecutive evidence for its controls.
  if(!opening&&target%6===0&&s.activity.review&&!s.recentBase?.length&&
    !s.study.history.some(h=>(h.battleRun===s.activity.id||h.lampRun===s.activity.id)&&question(h.id)?.ref?.rank===target)){
    const matches=(q:Question)=>!seen.has(q.id)&&q.ref?.rank===target&&q.evidenceId!==recent[0].evidenceId
    const fresh=ordered.findIndex(q=>matches(q)&&!used.has(structure(q)))
    const exact=fresh>=0?fresh:ordered.findIndex(matches)
    if(exact>=0)pick=exact
  }
  const lead=ordered[pick]
  if(singles>=3&&lead.format==='single'&&!deskFor(lead)&&!s.recentBase?.length){
    const alternate=ordered.findIndex(q=>q.ref?.rank===lead.ref?.rank&&!seen.has(q.id)&&
      q.evidenceId!==recent[0].evidenceId&&!methods.includes(procedure(q))&&!!deskFor(q)&&(!replay||!used.has(structure(q))))
    if(alternate>=0)pick=alternate
  }
  if(pick)ordered.unshift(...ordered.splice(pick,1))
  return ordered
}
export function stagePool(s:Game,base:Question[],tower=false){
  const ceiling=s.activity.courseStep??station(s.activity.node),fixed=s.selection.mode==='fixed'
  const library=s.voyage?.school?.library
  let target=ceiling
  const ranks=new Set<number>()
  // After the last lesson, revisit practised ranks without changing progress.
  if(library&&ceiling===24&&s.voyage?.school?.custom?.[library]&&!fixed){
    for(const h of s.study.history){
      if(!h.done||h.kind==='invite'||h.kind!=='tower'&&!h.purposeSlot||
        h.battleRun===s.activity.id||h.lampRun===s.activity.id)continue
      const q=question(h.id)
      if(q?.kind==='base'&&q.ref?.book===library&&q.ref.rank&&q.ref.rank<=ceiling)ranks.add(q.ref.rank)
    }
    if(ranks.has(ceiling)){
      const studied=[...ranks].sort((a,b)=>a-b)
      target=studied[(station(s.activity.node)-1)%studied.length]??ceiling
    }
  }
  const filtered=base.filter(q=>!fixed||q.point===s.selection.target)
  const scope=filtered.length?filtered:base
  const pool=practicePool(s,scope)
  const rank=(q:Question)=>q.ref?.rank??1
  if(!pool.length)return []
  const floor=Math.min(...pool.map(rank))
  const open=pool.filter(q=>(rank(q)<=Math.max(floor,target)||ranks.has(rank(q)))&&(!q.id.startsWith('H41_')||tower&&s.study.seen.includes(q.evidenceId)))
  if(!open.length)return []
  const {history,seen}=s.study
  const last=new Map(history.map((h,i)=>[h.id,i]))
  const known=new Set(seen)
  const recent=history.filter(h=>h.kind!=='invite'&&question(h.id)?.kind==='base').slice(-4).reverse()
  const ease=recent.length>=2&&recent.slice(0,2).every(h=>h.first!=='right'&&question(h.id)?.ref?.book===s.voyage?.school?.library)
  // On ordinary follow-up turns, keep a small supply for later reviews and
  // prefer an unseen method to another numeric variant. This never opens a new rank.
  const diversify=!tower&&!ease&&s.activity.roundsDone>0&&(target>6||!!s.activity.reef)
  const fresh=new Map<string,number>()
  if(diversify)for(const q of open)if(!last.has(q.id))fresh.set(q.point,(fresh.get(q.point)??0)+1)
  const weight=(q:Question)=>{
    const distance=Math.abs((ease?Math.max(1,target-4):target)-rank(q))
    const ago=recent.findIndex(h=>h.evidenceId===q.evidenceId)
    const used=last.get(q.id),seenGroup=known.has(q.evidenceId)
    const level=s.voyage?.school?.level?.[q.point]??1
    // A step costs 100. Keep two unused items per topic when other options exist.
    const variety=!diversify?0:(fresh.get(q.point)??0)<=2?1100:!seenGroup&&rank(q)>1?-1800:0
    // Two actions now share a study card. On follow-up charges prefer a new
    // scoring family within the unlocked band. Keep the first card on-level.
    const early=s.activity.reef&&!ease&&target<=6&&s.activity.reef.bulbs.length>0
    const window=s.study.stars[q.point]>=2?0:s.study.masteryWindows[q.point]?.length??0
    const clash=(/^H2[06]_/.test(q.id)&&!distance&&!ease&&!seenGroup?-24:0)+(ago===0?3000:0)-(early&&!seenGroup?600+100*window:0)
    return (!history.length&&q.id.startsWith('H33_')?85:0)+(ease?(q.difficulty-1)*2500:0)+clash+(used===undefined?0:10000+used/(1+history.length))+
      distance*100+(ago===0?55:ago>0?20-ago:0)+(seenGroup?12:0)+variety+
      (recent[0]&&question(recent[0].id)?.point===q.point?4:0)+
      (q.point===s.selection.nextPoint?0:2)+Math.abs(level-q.difficulty)+(tower&&q.ref?.variant?1:0)
  }
  // Keep the normal progression for this stage. Inside its eligible band,
  // prefer a different problem, then a different solution family, before a rerun.
  const prior=s.recentBase
  if(prior?.length){
    const ids=new Map(prior.map((id,i)=>[id,i]))
    const groups=new Set(prior.map(id=>question(id)?.evidenceId))
    const gap=(q:Question)=>{
      const index=ids.get(q.id)
      if(index!==undefined)return 2+index/prior.length
      return groups.has(q.evidenceId)?1:0
    }
    const score=new Map(open.map(q=>[q,weight(q)+(known.has(q.evidenceId)?3500:0)+gap(q)*1250]))
    const opening=!ease&&s.activity.roundsDone===0
    return rotateCards(s,open.sort((a,b)=>
      Number(last.has(a.id))-Number(last.has(b.id))||
      Number(recent[0]?.evidenceId===a.evidenceId)-Number(recent[0]?.evidenceId===b.evidenceId)||
      (opening?Number(rank(a)!==target)-Number(rank(b)!==target):0)||
      (ease?a.difficulty-b.difficulty:0)||
      Number(ids.has(a.id))-Number(ids.has(b.id))||
      score.get(a)!-score.get(b)!||order(a,b)),target,ease,last)
  }
  const weights=new Map(open.map(q=>[q,weight(q)]))
  return rotateCards(s,open.sort((a,b)=>weights.get(a)!-weights.get(b)!||order(a,b)),target,ease,last)
}
export function next(s:Game,bank=cardsFor(s.voyage?.school?.library)):{q:Question;purpose:Purpose}|null {
  const base=pool(s,bank)
  if(!base.length)return null
  const {study,selection}=s
  if(stage(s.activity.node).type==='守塔'){
    // 独立守塔序列。先复现已练基础题，第三轮优先曾经做错的内容。
    const a=s.activity,points=a.towerPoints??[],openingIndex=a.reef?.bulbs.length??(a.id.endsWith('/sea15')||a.mission&&a.id.endsWith('/pair14')?Math.ceil(a.roundsDone/2):a.roundsDone)
    const scoped=base.filter(q=>points.includes(q.point))
    const focus=scoped.length?scoped:base
    if(s.voyage?.school?.library){
      const band=stagePool(s,base,true)
      const eligible=practiced(s).filter(k=>points.includes(k))
      if(a.review&&eligible.length>=2&&openingIndex<2){
        const left=eligible.filter(k=>!a.opening?.includes(k))
        const ranked=stagePool(s,base.filter(q=>left.includes(q.point)),true)
        if(ranked.length)return {q:ranked[0],purpose:'tower'}
      }
      // A corrected mistake may return on the third light. An independent
      // success releases this priority. Bonding never changes it.
      const unresolved=new Set<string>()
      for(const h of study.history){
        if(h.kind==='invite'||h.kind==='diagnostic')continue
        if(h.first==='wrong')unresolved.add(h.id)
        if(a.reef?.pattern&&h.done&&h.first==='right')unresolved.delete(h.id)
      }
      const mixed=band.find(q=>eligible.includes(q.point)&&!study.history.slice(-2).some(h=>h.id===q.id)&&unresolved.has(q.id))
      return {q:a.review&&openingIndex===2&&mixed?mixed:band[0],purpose:'tower'}
    }
    const prior=focus.filter(q=>study.seen.includes(q.evidenceId))
    const available=prior.length?prior:focus.filter(q=>!q.mailOrder).length?focus.filter(q=>!q.mailOrder):focus
    const mixed=available.filter(q=>study.history.some(h=>h.id===q.id&&h.first==='wrong'))
    const byPoint=available.filter(q=>q.point===points[openingIndex%points.length])
    const candidates=a.review&&openingIndex===2&&mixed.length?mixed:byPoint.length?byPoint:available
    const recent=study.history.map(h=>h.id)
    candidates.sort((a,b)=>recent.lastIndexOf(a.id)-recent.lastIndexOf(b.id)||order(a,b))
    return {q:candidates[0],purpose:'tower'}
  }
  const school=s.voyage?.school
  if(school?.check?.length){
    const q=school.check.map(question).find(q=>inScope(s,q)&&!study.seen.includes(q.evidenceId))
    if(q)return {q,purpose:'diagnostic'}
  }
  const slot=opt.normalSlots[selection.slots[s.activity.subject]-1]
  if(slot==='mail'&&!s.dateHold){
    const due=Object.entries(study.mail).filter(([,m])=>m.due && m.due<=s.day)
      .sort(([p,a],[q,b])=>a.due!==b.due?(a.due!<b.due!?-1:1):b.errors.length-a.errors.length || (p<q?-1:1))
    for(const [p,m] of due){
      const q=mailEligible(s,base.filter(i=>i.point===p),m)[0]
      if(q)return {q,purpose:'mail'}
    }
  }
  if(school?.library){
    const choices=stagePool(s,base)
    if(slot==='practice'&&s.activity.roundsDone>0&&(s.activity.courseStep??station(s.activity.node))>6){
      for(const p of new Set(choices.map(q=>q.point))){
        if(study.stars[p]===2){
          const challenge=transferFor(s,p)
          if(challenge)return {q:challenge,purpose:'transfer'}
        }
      }
    }
    const review=slot==='reinforce'&&study.stars[choices[0].point]>=2&&choices[0]
    return review?{q:review,purpose:'reinforce'}:{q:choices[0],purpose:'practice'}
  }
  const targets=[selection.nextPoint,...selection.points].filter(p=>base.some(q=>q.point===p))
  const reinforce=slot==='reinforce' && targets.find(p=>study.stars[p]>=2)
  const point=reinforce||targets[0]
  if(s.voyage&&!reinforce&&slot==='practice'&&study.stars[point]===2){
    const challenge=transferFor(s,point)
    if(challenge)return {q:challenge,purpose:'transfer'}
  }
  const all=base.filter(q=>q.point===point)
  const m=study.mail[point]
  const reserved=all.filter(q=>!study.seen.includes(q.evidenceId)).sort(preferMail)
    .slice(0,Math.min(all.length-1,m?3-m.step:3))
  const usable=all.filter(q=>!reserved.includes(q))
  const level=Math.min(selection.difficultyCap,school?.level?.[point]??1)
  const tier=usable.filter(q=>q.difficulty===level)
  const choices=tier.length?tier:usable
  const recent=study.history.map(h=>h.id).reverse()
  const score=(q:Question)=>!study.seen.includes(q.evidenceId)?Infinity:recent.indexOf(q.id)
  choices.sort((a,b)=>score(b)-score(a) || order(a,b))
  return {q:choices[0],purpose:reinforce?'reinforce':'practice'}
}

// Seeing a question without making a first response is different from trying it.
export function untried(s:Game,q:Question){
  return q.kind==='transfer'?!s.study.history.some(r=>(r.evidenceId===q.evidenceId||r.id===q.id)&&r.kind!=='invite')
    :!s.study.seen.includes(q.evidenceId)
}
export function transferFor(s:Game,p:string){
  const prev=s.study.transfer[p]
  if(!s.voyage||s.dateHold||s.study.stars[p]!==2||prev&&(prev.blocked||prev.date>=s.day))return
  const options=cardsFor(s.voyage?.school?.library).filter(q=>q.kind==='transfer'&&q.point===p&&allowed(s,q)&&untried(s,q)
    &&(!prev?.streak||q.family!==prev.family&&(prev.changed||q.changedContext)))
  return options.find(q=>s.study.seen.includes(q.evidenceId))??options[0]
}
// Reuse old evidence explicitly. A single repeat never counts as a new transfer.
export function verification(s:Game,p:string,day=s.day,before=s.nextIssue){
  const school=s.voyage?.school,last=s.study.transfer[p]
  if(!school?.library||s.study.stars[p]!==2||!s.selection.points.includes(p))return
  const pool=cardsFor(school.library).filter(q=>q.point===p&&q.kind==='transfer'&&allowed(s,q))
  if(pool.length<2)return
  const tried=new Set<string>(),latest=new Map<string,string>()
  for(const row of s.study.history){
    if(!row.day||!row.issue||row.issue>=before)continue
    const q=question(row.id)
    if(!q||q.kind!=='transfer'||q.point!==p)continue
    if(row.kind==='transfer'&&row.first!=='none')tried.add(q.evidenceId)
    let date=row.done&&row.done>row.day?row.done:row.day
    const reset=school.rebased
    if(reset&&row.issue<reset.before&&date>reset.day)date=reset.day
    if(date>(latest.get(q.evidenceId)??''))latest.set(q.evidenceId,date)
  }
  if(pool.some(q=>!tried.has(q.evidenceId)))return
  const tasks=pool.filter(q=>!last?.streak||q.family!==last.family&&q.family!==last.partner)
    .map(q=>({q,due:after(latest.get(q.evidenceId)!,3)}))
    .sort((a,b)=>a.due<b.due?-1:a.due>b.due?1:order(a.q,b.q))
  if(tasks.length<2)return
  const due=last&&last.date>=tasks[1].due?after(last.date,1):tasks[1].due
  return {due,cards:tasks.slice(0,2).map(t=>t.q),ready:!s.dateHold&&!last?.blocked&&day>=due}
}
export function validVerification(s:Game,i:Issued,q:Question){
  const previous=s.study.history.filter(h=>(h.issue??0)<i.issue).at(-1)
  const pending=previous?.issue===i.issue-1&&previous.kind==='verify'&&previous.first==='right'&&previous.pairStart===undefined
  if(i.purpose!=='verify')return !pending&&i.verifyDay===undefined&&i.pairStart===undefined
  if(pending!==(i.pairStart!==undefined))return false
  if(!i.verifyDay||!validDate(i.verifyDay)||!q.ref||q.kind!=='transfer'||i.wasNew||i.skill||i.slot!==null||
    !Number.isSafeInteger(i.issue)||i.issue+1!==s.nextIssue||s.study.stars[q.point]!==2)return false
  const id=i.pairStart??i.issue
  if(i.pairStart!==undefined&&(id!==i.issue-1||previous?.issue!==id||previous.first!=='right'||previous.kind!=='verify'||
    !previous.repeat||previous.pairStart!==undefined||previous.day!==i.verifyDay||previous.done!==i.verifyDay||previous.passed||
    question(previous.id)?.point!==q.point||question(previous.id)?.family===q.family))return false
  if(i.first!=='none')return s.study.history.some(row=>row.issue===i.issue&&row.pairStart===i.pairStart&&row.repeat)
  const plan=verification(s,q.point,i.verifyDay,id)
  return !!plan&&plan.due<=i.verifyDay&&!s.study.transfer[q.point]?.blocked&&
    (i.pairStart===undefined?plan.cards[0].id===i.item:plan.cards[0].id===previous?.id&&plan.cards[1].id===i.item)
}
export function abandonVerification(s:Game,i:Issued){
  if(i.purpose!=='verify'||i.first!=='none')return
  const q=question(i.item)
  s.study.history.push({id:q.id,evidenceId:q.evidenceId,revision:q.revision,kind:'verify',issue:i.issue,
    pairStart:i.pairStart,repeat:true,day:s.day,first:'none'})
  s.study.transfer[q.point]={date:s.day,streak:0,family:'',changed:false,blocked:true}
}
export function issue(s:Game, q:Question, purpose:Purpose, skill:Skill|null) {
  const a=s.activity
  const i:Issued={issue:s.nextIssue++,action:s.nextAction++,item:q.id,revision:q.revision,evidenceId:q.evidenceId,
    optionOrder:q.choices.map(c=>c.id),purpose,slot:skill&&purpose!=='tower'&&purpose!=='diagnostic'?s.selection.slots[a.subject]:null,wasNew:purpose==='transfer'?untried(s,q):!s.study.seen.includes(q.evidenceId),
    first:'none',attempts:0,eliminated:[],hintLevel:0,skill,mailCycle:purpose==='mail'?s.study.mail[q.point].cycle:null,
    returnPhase:a.phase==='won'?'won':'choose'}
  const mode=canWrite(q,purpose)
  if(mode){
    const tail=s.study.history.filter(h=>h.kind!=='invite'&&h.done&&question(h.id)?.ref?.book===q.ref?.book).slice(-10)
    const recent=tail.at(-1)
    const varied=tail.length===10&&tail.filter(h=>!h.work&&question(h.id).format==='single').length>=6&&
      !recent?.work&&tail.at(-2)?.work!==mode
    if(!skill||varied||recent&&!recent.work&&question(recent.id).format==='single'){i.work=mode;i.optionOrder=[]}
  }
  if(purpose==='verify'){i.verifyDay=s.day;i.wasNew=false}
  unique(s.study.seen,i.evidenceId)
  a.issued=i
  a.phase=skill?'answer':'invite'
  if(skill&&!a.subjectCursorAdvanced){
    a.subjectCursorAdvanced=true
    if(s.voyage)s.selection.subjectCursor=(s.selection.subjectCursor+1)%opt.subjectOrder.length
  }
}
export function openHint(s:Game,i:Issued){
  firstAnswer(s,i,'help')
  i.hintLevel++
  if(question(i.item).ref){
    const row=s.study.history.find(h=>h.issue===i.issue)
    if(row)row.support=i.hintLevel
  }
}
export function firstAnswer(s:Game,i:Issued,result:First) {
  if(i.first!=='none')return
  i.first=result
  const t=s.study
  t.history.push({id:i.item,revision:i.revision,evidenceId:i.evidenceId,purposeSlot:i.slot,mailCycle:i.mailCycle,kind:i.purpose,issue:i.issue,day:s.day,first:result,repeat:!i.wasNew})
  if(i.work)t.history.at(-1)!.work=i.work
  if(i.pairStart!==undefined)t.history.at(-1)!.pairStart=i.pairStart
  if(s.dateHold&&(i.purpose==='verify'||i.purpose==='transfer'))t.history.at(-1)!.held=true
  if(i.purpose==='invite'||i.purpose==='diagnostic')return
  const point=question(i.item).point
  if(i.wasNew&&question(i.item).kind==='base'){
    t.masteryWindows[point]=[...(t.masteryWindows[point]||[]),+(result==='right')].slice(-opt.star2Window)
    const level=s.voyage?.school?.level?.[point]??1
    if(result!=='help'&&question(i.item).difficulty===level){
      const window=t.difficultyWindows[point]=[...(t.difficultyWindows[point]||[]),+(result==='right')]
      const rules=opt.rollingDifficulty
      if(s.voyage&&window.length>=rules.size){
        const n=window.slice(-rules.size).reduce((a,b)=>a+b,0)
        const d=s.voyage.school??={}
        d.level??={}
        d.level[point]=Math.min(3,Math.max(1,level+(n>=rules.upAtLeast?1:n<=rules.downAtMost?-1:0)))
        t.difficultyWindows[point]=[]
      }
    }
  }
  if((i.purpose==='transfer'||i.purpose==='verify')&&result!=='right'){
    t.transfer[point]={date:s.day,streak:0,family:'',changed:false,blocked:true}
  }
  if(result!=='right'){
    const prev=t.mail[point]
    const errors=prev && prev.step<3?prev.errors.slice():[]
    unique(errors,i.evidenceId)
    t.mail[point]={errors,cycle:(prev?.cycle||0)+1,step:0,due:after(s.day,1),used:[]}
  }
}
export function complete(s:Game,i:Issued) {
  const t=s.study
  const row=t.history.find(h=>h.issue===i.issue)!
  row.done=s.day
  if(i.purpose==='diagnostic'){
    const school=s.voyage?.school
    if(school){
      school.check=school.check?.filter(k=>k!==i.item)
      const point=question(i.item).point
      const sample=t.history.filter(h=>h.kind==='diagnostic'&&question(h.id).point===point&&h.done)
      if(sample.length===2){
        school.level??={};school.level[point]=sample.every(h=>h.first==='right')?2:1
        s.study.difficultyWindows[point]=[]
        if(school.level[point]===1)s.selection.nextPoint=point
      }
    }
    return
  }
  if(i.purpose==='invite')return
  const q=question(i.item),p=q.point
  const last=t.transfer[p]
  const prior=i.purpose==='verify'&&i.pairStart!==undefined?t.history.at(-2):undefined
  const partner=prior?question(prior.id):undefined
  const verified=!!partner&&!!prior&&prior.issue===i.pairStart&&i.pairStart===i.issue-1&&prior.kind==='verify'&&
    prior.repeat&&prior.first==='right'&&!prior.held&&prior.pairStart===undefined&&prior.day===s.day&&prior.done===s.day&&
    partner.point===p&&partner.family!==q.family&&i.verifyDay===s.day&&!i.wasNew
  if((i.purpose==='transfer'&&i.wasNew||verified)&&i.first==='right'&&!row.held&&!s.dateHold&&t.stars[p]===2&&
    (!last||!last.blocked&&last.date<s.day&&(!last.streak||last.family!==q.family&&last.partner!==q.family&&
      (!partner||last.family!==partner.family&&last.partner!==partner.family)&&(last.changed||q.changedContext)))){
    const streak=(last?.streak||0)+1
    t.transfer[p]={date:s.day,streak,family:q.family,changed:q.changedContext,blocked:false}
    if(verified&&partner){t.transfer[p].partner=partner.family;row.passed=true}
    if(streak>=2)t.stars[p]=3
  }
  if(last?.blocked&&i.first==='right'&&q.kind==='base')last.blocked=false
  const w=t.masteryWindows[p]||[]
  t.stars[p]=Math.max(t.stars[p]||0,w.length===opt.star2Window && w.reduce((a,b)=>a+b,0)>=opt.star2Minimum?2:1)
  const m=t.mail[p]
  if(i.purpose==='mail' && i.first==='right' && m.cycle===i.mailCycle && !s.dateHold && m.due && m.due<=s.day){
    m.used.push(i.evidenceId)
    m.step++
    m.due=m.step===3?null:after(s.day,opt.reviewGapDays[m.step])
  }
  if(i.slot===null)return
  const sel=s.selection
  sel.slots[s.activity.subject]=i.slot!%opt.normalSlots.length+1
  if(sel.mode==='rotate' && ['practice','transfer'].includes(i.purpose)){
    const slot=sel.points.filter(k=>cardsFor(s.voyage?.school?.library).some(q=>q.point===k&&inScope(s,q)))
    sel.nextPoint=slot[(slot.indexOf(p)+1)%slot.length]
  }
}
export function report(s:Game) {
  const study=s.study.history.filter(h=>h.first!=='none'&&h.kind!=='diagnostic'&&h.kind!=='invite')
  return {right:study.filter(h=>h.first==='right').length,independent:study.filter(h=>h.first!=='help').length,
    help:study.filter(h=>h.first==='help').length,corrected:study.filter(h=>h.done && h.first==='wrong').length,
    completed:study.filter(h=>h.done).length,invites:s.study.history.filter(h=>h.kind==='invite' && h.done).length}
}
