// Used unchanged by the two offline forms and by the local receiver.
export const blind='mist-blind-v1',checked='mist-check-v1'
export const tests=['unique','drawing','steps']
const exact=(o,keys)=>o&&typeof o==='object'&&!Array.isArray(o)&&Object.keys(o).sort().join('|')===keys.slice().sort().join('|')&&keys.every(k=>Object.hasOwn(o,k))
export function response(q,value){
  if(typeof value!=='string')return
  if(q.format==='number')return /^-?\d{1,7}(?:\.\d{1,4})?$/.test(value)?String(Number(value)):undefined
  if(q.format==='sequence')return /^[ABC]{3}$/.test(value)&&new Set(value).size===3?value:undefined
  if(q.format==='match')return /^[ABC]{2}$/.test(value)?value:undefined
  if(q.choices.some(c=>c.id===value))return value
}
export function sheet(meta,kind,records){
  return {version:meta.version,manifest:meta.manifest,kind,entries:[...records.values()]}
}
export function accept(data,meta,index,kind,prior=new Map(),attempts){
  if(!exact(data,['kind','version','manifest','entries'])||data.kind!==kind||
     data.version!==meta.version||data.manifest!==meta.manifest)throw Error('请使用同一版题目和对应阶段的文件')
  if(!Array.isArray(data.entries)||!data.entries.length||data.entries.length>index.size)throw Error('记录数无效')
  const next=new Map(prior)
  for(const r of data.entries){
    const q=index.get(r?.id)
    if(!q||q.stamp!==r.stamp||!exact(r,['id','stamp','solution',...kind===checked?tests:[]])||
       typeof r.solution!=='string'||response(q,r.solution)!==r.solution)throw Error('题目、作答或修订不匹配')
    if(next.has(q.id))throw Error('同一道题重复，原记录保留')
    if(kind===checked&&(!tests.every(k=>typeof r[k]==='boolean')||attempts?.get(q.id)?.solution!==r.solution))
      throw Error('需先载入对应的盲答，且三项均已核对')
    next.set(q.id,r)
  }
  return next
}
export function status(q,r){
  if(!r)return '待审'
  if(r.solution!==q.answer||!tests.every(k=>r[k]===true))return '隔离'
  return '已核'
}
