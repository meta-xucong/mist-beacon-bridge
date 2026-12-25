import type {Library,Question} from './content.ts'

type Row=[string,number,number,string,string,string,number,number,number,string[],string,string,string,string,string,number,string,number,string?,(string[]|null)?,string?]
export type Compact=Omit<Library,'items'> & {rows:Row[]}

export function expand({rows,courses,...info}:Compact):Library{
  const pts=courses.flatMap(c=>c.points.map(p=>({c,p})))
  const items=rows.map(([id,idx,revision,evidenceId,kind,family,score,mailOrder,difficulty,options,prompt,answer,explanation,hint,chapter,rank,recipe,variant,format,reasons,aid])=>{
    const {c,p}=pts[idx],raw=variant?id.slice(2,id.lastIndexOf('_v')):id.slice(2)
    return {id,point:p.id,subject:c.subject,unit:p.unit,revision,evidenceId,kind,changedContext:kind==='transfer',family:family||p.id,
      priority:score,mailOrder,difficulty,choices:options.map((label,i)=>({id:'ABCD'[i],label})),prompt,answer,explanation,hint:hint||p.guide,
      requires:[],mustHave:[],source:(variant?'personal/practice/':'xgteacher-1.7.3/')+raw,format:format||'single',...(reasons?{reasons}:{}),diagram:'text',voice:'instructions-only',status:'personal',
      ref:{...(aid?{aid}:{}),raw,book:c.id,chapter:c.id+'_'+chapter,tag:c.name+' '+c.book,score,adapted:true,...(rank?{rank}:{}),...(recipe?{recipe}:{}),...(variant?{variant}:{})}
    } as Question
  })
  return {...info,courses,items}
}
