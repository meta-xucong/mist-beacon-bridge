import type {Question} from './content.ts'
import data from './studyCues.json' with {type:'json'}

declare const WX_LESSONS:boolean
declare const WITH_WORKSHOP:boolean
type Repair={p?:string;c?:string[];r?:string[];e?:string}
export type TutorData=Record<string,[number,string,string,string?,Repair?]>
const local=(typeof WX_LESSONS!=='undefined'&&WX_LESSONS)||(typeof WITH_WORKSHOP!=='undefined'&&!WITH_WORKSHOP)
  ?{}:data as unknown as TutorData
type Cue={revision:number;prompt:string;focus:string;method:string;art:string}
const ready=new Map<string,Cue>()

// Identity is checked before applying presentation-only edits. The answer, option
// ids, evidence id and revision remain valid for a question already in progress.
export function stemNumber(prompt:string){
  let n=0
  for(let i=0;i<prompt.length;i++)n=(Math.imul(n,31)+prompt.charCodeAt(i))>>>0
  return n
}
export function prepareLessons(items:Question[],sheet:TutorData=local){
  const accepted=new Map<string,Cue>()
  const rendered=items.map(q=>{
    const row=sheet[q.id]
    if(!row||!q.ref||row[0]!==stemNumber(q.revision+'/'+q.prompt))return q
    const [,focus,method,art='',fix]=row,prompt=fix?.p??q.prompt
    accepted.set(q.id,{revision:q.revision,prompt,focus,method,art})
    if(!fix)return q
    const choices=fix.c?q.choices.map((c,i)=>({...c,label:fix.c![i]})):q.choices
    return {...q,prompt,choices,explanation:fix.e??q.explanation,...fix.r?{reasons:fix.r.slice()}:{}}
  })
  return {rendered,commit:()=>{for(const [id,row] of accepted)ready.set(id,row)}}
}
export function lessonCue(id:string|undefined,prompt:string){
  const cue=id&&ready.get(id)
  return cue&&prompt===cue.prompt?cue:undefined
}
