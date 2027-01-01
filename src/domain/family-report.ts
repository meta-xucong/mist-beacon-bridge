import {question,type Point} from './content.ts'
import type {Game} from './model.ts'
import {after,validDate} from './study.ts'

interface Trace {
  id:string;point:string;evidence:string;day:string;done?:string;prompt:string;first:'right'|'wrong'|'help';support?:number;recovered:boolean;redone?:boolean
}
function period(day:string){
  return {day,right:0,wrong:0,help:0,done:0,corrected:0,repeat:0}
}
export function familyReport(s:Game,points:Point[]){
  const support=[0,0,0],byTopic=new Map<string,number[]>()
  const scope=new Set(points.map(p=>p.id))
  const days=Array.from({length:14},(_,j)=>period(after(s.day,j-13)))
  const calendar=new Map(days.map(day=>[day.day,day]))
  const waiting=new Map<string,string>(),recovered=new Set<string>()
  let checks=0,span=0
  const traces=new Map<string,Trace[]>()
  const visible=(id:string)=>{
    const q=question(id)
    if(!q||!scope.has(q.point)||s.withdrawn?.[id]===q.revision||q.ref&&q.ref.book!==s.voyage?.school?.library)return
    return q
  }
  const needs=new Map<string,number>()
  const seen=new Set<number>()
  const candidates:Trace[]=[]
  for(const row of s.study.history){
    if(row.kind==='invite'||row.kind==='diagnostic'||row.first==='none'||!row.day||!validDate(row.day)||row.day>s.day)continue
    const q=visible(row.id)
    if(!q||row.revision!==undefined&&row.revision!==q.revision||
      row.evidenceId!==undefined&&row.evidenceId!==q.evidenceId)continue
    if(row.issue!==undefined){
      if(seen.has(row.issue))continue
      seen.add(row.issue)
    }
    // span measures the available window, not the number of active days.
    if(span<7)span=Math.max(span,row.day<days[7].day?7:14-days.findIndex(d=>d.day===row.day))
    const start=calendar.get(row.day),end=row.done&&row.done>=row.day&&row.done<=s.day&&validDate(row.done)?row.done:undefined
    const done=calendar.get(end??'')
    const trace:Trace={id:q.id,point:q.point,evidence:q.evidenceId,day:row.day,done:end,prompt:q.prompt,first:row.first,
      support:row.support&&[1,2,3].includes(row.support)?row.support:undefined,recovered:false}
    if(row.day>=days[7].day||end&&end>=days[7].day){
      const log=traces.get(q.point)??[]
      log.push(trace);traces.set(q.point,log)
      if(s.selection.points.includes(q.point))candidates.push(trace)
    }
    if(start){start[row.first]++;if(row.repeat)start.repeat++}
    if(row.kind==='verify'&&row.passed&&end&&end>=days[7].day)checks++
    if(done&&row.done!>=row.day){done.done++;if(row.first==='wrong')done.corrected++}
    if(row.day>=days[7].day&&row.first!=='right'){
      needs.set(q.point,(needs.get(q.point)??0)+1)
      const level=row.support
      if(level&&Number.isInteger(level)&&level>=1&&level<=3){
        const counts=byTopic.get(q.point)??[0,0,0]
        counts[level-1]++
        support[level-1]++
        byTopic.set(q.point,counts)
      }
    }
    if(q.kind!=='base')continue
    const key=q.evidenceId,prior=waiting.get(key)
    if(row.first==='right'){
      if(prior&&prior<row.day){
        if(row.day>=days[7].day){recovered.add(key);trace.recovered=true}
        waiting.delete(key)
      }
    }else waiting.set(key,row.day)
  }
  const sum=(rows:typeof days)=>{
    const total=period(rows[0].day)
    let active=0
    for(const d of rows){
      for(const k of ['right','wrong','help','done','corrected','repeat'] as const)total[k]+=d[k]
      if(d.right+d.wrong+d.help+d.done>0)active++
    }
    const independent=total.right+total.wrong
    return {...total,active,independent,fresh:independent+total.help-total.repeat}
  }
  const recent=days.slice(7)
  const bonds=(s.study.bonds??[]).filter(b=>visible(b.item))
  for(const rows of traces.values())rows.reverse()
  // Keep weekly totals historical. Only a later independent success retires a need.
  const latest=new Map<string,Trace>()
  for(const row of candidates){
    const previous=latest.get(row.evidence)
    if(previous&&previous.day===row.day&&row.first==='right'){
      row.redone=previous.first!=='right'||previous.redone
      // Do not count a second success as a second recovery.
    }
    latest.set(row.evidence,row)
  }
  const priority=(row:Trace)=>row.first==='right'?(row.recovered||row.redone?1:0):row.done?2:3
  const next=Array.from(latest.values()).reverse().sort((a,b)=>priority(b)-priority(a)||b.day.localeCompare(a.day))[0]
  const open=Array.from(latest.values()).filter(v=>v.first!=='right')
  // Weekly high-frequency topic remains historical, the action follows unresolved evidence.
  const focus=Array.from(needs).filter(([id])=>s.selection.points.includes(id)).sort((a,b)=>b[1]-a[1])[0]?.[0]
  const pending=open.filter(v=>!v.done).length
  return {span,traces,next,pending,consolidate:open.length-pending,cards:bonds.filter(b=>b.method==='card').length,receipts:bonds.filter(b=>b.method==='receipt').length,recent,checks,support,byTopic,now:sum(recent),before:sum(days.slice(0,7)),recovered:recovered.size,focus,trouble:focus?needs.get(focus)??0:0}
}
