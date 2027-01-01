import {board,isBossPort,previewRun,stars,type Homeward,type SeaBoard} from '../domain/homeward.ts'
import type {Wing} from '../domain/starBow.ts'

type Move={f:number;target:number;tool:number;after:SeaBoard}
export type Itinerary={saved:number;log:string;first:number;hearts:number;pearls:number}

// A trial may keep the first-clear navigator. A rematch starts with today's
// boat and crew. Only offer a line that can be entered again, from move one.
export function rematch(i:number,v:Homeward&{wing?:Wing},team:number[],total:number,pick?:Move,challenge?:string):Itinerary|undefined{
  const row=v.ports[i],run=row?.run
  if(!pick||challenge||isBossPort(i)||!row?.best||!run?.precision||run.edition!==33||run.helm!==3||
    !pick.after.won||stars(pick.after)!==3||pick.after.i!==i||pick.after.step>6)return
  const old=board(i,run,undefined,total)
  if(!old?.won||pick.after.step>=old.step||!Number.isInteger(total)||total<1)return
  const crew=[...new Set(team.filter(f=>Number.isInteger(f)&&f>=0&&f<=9))].sort((a,b)=>a-b)
  if(crew.length<3||!crew.includes(pick.f)||![0,1,2].includes(pick.target)||![0,1,2,3,4].includes(pick.tool))return
  const n=(pick.after.step-1)*3
  const line=run.log.slice(0,n)+pick.f+pick.target+pick.tool
  if(!/^(?:[0-9][012][0-4op])+$/.test(line)||line.length!==n+3)return
  // Path skills, visitors and trials need extra eligibility checks.
  const fresh=previewRun({...v,ports:{...v.ports,[i]:{...row,run:undefined}}},i,crew)
  const check=(log:string,first:number):Itinerary|undefined=>{
    for(let k=0;k<log.length;k+=3)if(!crew.includes(+log[k]))return
    const b=board(i,{...fresh,helm:3,log},undefined,total)
    if(!b?.won||stars(b)!==3||b.hearts<old.hearts||b.pearls<old.pearls)return
    return {log,first,saved:old.step-b.step,hearts:b.hearts,pearls:b.pearls}
  }
  const exact=check(line,n/3)
  if(exact)return exact
  // Keep the longest possible prefix. Never change two earlier orders.
  for(let k=n-3;k>=0;k-=3)for(const f of crew){
    if(f===+line[k])continue
    const plan=check(line.slice(0,k)+f+line.slice(k+1),k/3)
    if(plan)return plan
  }
}
