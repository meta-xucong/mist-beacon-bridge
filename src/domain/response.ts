import {canWrite,playCard} from './desks.ts'
import type {Question} from './content.ts'
import type {Game,Issued} from './model.ts'

export function answerCode(q:Pick<Question,'format'|'choices'>,raw:unknown):string|undefined {
  if(typeof raw!=='string'||!raw)return
  if(q.format==='number'){
    // Decimal input only. This range can be normalized exactly without rounding distinct responses together.
    if(!/^-?\d{1,7}(?:\.\d{1,4})?$/.test(raw))return
    return String(Number(raw))
  }
  if(q.format==='sequence')return /^[ABC]{3}$/.test(raw)&&new Set(raw).size===3?raw:undefined
  if(q.format==='match')return /^[ABC]{2}$/.test(raw)?raw:undefined
  return q.choices.some(v=>v.id===raw)?raw:undefined
}
export function soundFormat(q:Question){
  const {format,reasons,choices}=q
  const unique=(a:string[])=>a.every(v=>typeof v==='string'&&v.trim()&&v.length<=24)&&new Set(a.map(v=>v.trim())).size===a.length
  if(answerCode(q,q.answer)!==q.answer||!q.answer||!unique(choices.map(c=>c.label))||choices.some((c,i)=>c.id!=='ABCD'[i]))return false
  if(format==='single')return !reasons&&choices.length>=2&&choices.length<=4
  const hands=q.kind==='base'&&/^H(?:2[06]|33|41)_/.test(q.id)&&q.source==='harbour-'+q.id.slice(1,3)+'/'+q.id.slice(4)
  if(!q.ref?.variant||!hands&&(q.kind!=='transfer'||!q.changedContext))return false
  if(format==='number')return choices.length===0&&!reasons
  return choices.length===3&&(format==='sequence'&&!reasons||format==='match'&&!!reasons&&reasons.length===3&&unique(reasons))
}
export function response(q:Question,i:Issued,raw:unknown){
  if(i.work)q=playCard(q,i)
  const v=answerCode(q,raw)
  if(!v||i.eliminated.includes(v)||q.format==='single'&&!i.optionOrder.includes(v))return
  return v
}
export const helpLimit=(q:Question)=>q.ref?3:2
export function validInput(s:Game,q:Question,i:Issued){
  if(i.work!==undefined){
    if(!i.work||i.work!==canWrite(q,i.purpose))return false
    q=playCard(q,i)
  }
  if(!Array.isArray(i.optionOrder)||i.optionOrder.length!==q.choices.length||q.choices.some(v=>!i.optionOrder.includes(v.id)))return false
  if(!Number.isInteger(i.hintLevel)||i.hintLevel<0||i.hintLevel>helpLimit(q)||
    i.attempts!==i.eliminated.length||new Set(i.eliminated).size!==i.attempts||
    i.eliminated.some(k=>answerCode(q,k)!==k||k===q.answer))return false
  if(i.purpose==='verify')return !!q.ref&&s.voyage?.school?.card===i&&q.kind==='transfer'&&!i.wasNew&&
    (i.first==='none'?!i.hintLevel&&!i.attempts&&!s.study.history.some(r=>r.issue===i.issue):
      (i.first==='wrong'||i.first==='help')&&i.hintLevel>0&&s.study.history.some(r=>r.issue===i.issue&&r.id===q.id&&r.kind==='verify'&&r.first===i.first&&!r.done))
  if(i.pairStart!==undefined||i.verifyDay!==undefined)return false
  if(!q.ref)return true
  const h=s.study.history.find(row=>row.issue===i.issue)
  if(h&&h.work!==i.work)return false
  if(i.first==='none'){
    if(h||i.hintLevel||i.attempts)return false
  }else if(!['wrong','help'].includes(i.first)||!h||h.id!==i.item||h.done||h.first!==i.first||h.kind!==i.purpose||!i.hintLevel)return false
  if(i.purpose==='transfer'){
    if(q.kind!=='transfer'||!i.wasNew||s.study.stars[q.point]<2||!s.study.stars[q.point]||
      s.study.history.some(row=>row.issue!==i.issue&&row.evidenceId===i.evidenceId&&row.kind!=='invite'))return false
  }else if(q.kind==='transfer'&&i.purpose!=='invite'){
    return i.purpose==='practice'&&!i.wasNew&&!i.skill&&s.voyage?.school?.card===i&&
      s.study.history.some(row=>row.issue!==i.issue&&row.id===q.id&&(row.kind==='transfer'||row.kind==='verify')&&
        (row.first==='wrong'||row.first==='help'))
  }
  return true
}
