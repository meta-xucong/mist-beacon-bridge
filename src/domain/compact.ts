import type {Library,Question} from './content.ts'

type Row=[string,number,number,string,string,string,number,number,number,string[],string,string,string,string,string,number,string,number,string?,(string[]|null)?,string?]
export type Compact=Omit<Library,'items'> & {rows:Row[]}

// Group identical fields together on the wire for HTTP compression. Embedded
// editions keep their original row format. Both paths feed the same validator.
type Columns=Omit<Compact,'rows'>&{columns:unknown[][]}
export function columnEdition({rows,...data}:Compact):Columns{
  const columns=Array.from({length:21},(_,i)=>rows.map(row=>
    (i===0||i===3)&&row[17]?'':row[i]??null))
  return {...data,columns}
}
function restore({columns,courses,...info}:Columns):Compact{
  const n=columns[0]?.length
  if(columns.length!==21||!n||columns.some(c=>!Array.isArray(c)||c.length!==n))throw Error('COURSE_COLUMNS')
  const pts=courses.flatMap(c=>c.points.map(p=>({c,p})))
  const rows=Array.from({length:n},(_,i)=>{
    const row=columns.map(c=>c[i]) as Row
    if(row[17]&&row[0]===''&&row[3]===''){
      const {c,p}=pts[row[1]]
      row[0]='Q_'+c.id+'_practice_'+row[16].toLowerCase()+'_v'+row[17]
      row[3]='E-'+p.id+'-'+row[16]
    }
    return row
  })
  return {...info,courses,rows}
}
export function expand(input:Compact|Columns):Library{
  const {rows,courses,...info}='columns' in input?restore(input):input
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
