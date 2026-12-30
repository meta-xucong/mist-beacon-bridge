import {cross,launch,replay,type Tile,type Grid} from './straits.ts'
import type {Args} from './model.ts'

// Fixed, optional charts. The catalogue contains terrain only. Existing chart IDs
// never refer to these boards and their medals never change unlocks or weekly scores.
const tile:Record<string,Tile>={'.':'water','#':'rock',s:'star',p:'pearl',d:'shell',k:'key',g:'gate',w:'wind','<':'left','>':'right'}
export const pairs=[
  {early:4,map:'.p.s. #ds.. #w..s p...s #...s >.s.p'},
  {early:2,map:'sk..p .>.p. .#pd. pg... .s.#p .s..p'},
  {early:4,map:'s.<.p p.#.. s..s# .w.s. #..pd ..sp.'},
  {early:3,map:'.ps.. s..#. sw.p. .p.#p .#.sd .p.<s'},
  {early:3,map:'s.k.p #p... .>.p. ..gp. p#.s. sp#.. .ps#.'},
  {early:4,map:'ps... .p.d# s.p.. pk#.. pw#.. p#..s p.<.g'},
  {early:6,map:'.p... ps... k..s# p.>.s ..ps# p#s.. p..g.'},
  {early:2,map:'...sp p.<.s s..s. p#s.. ..p.. .#.wp p..#.'},
  {early:3,map:'p.<.. p.p.. s..p# ..s#. #..kp p.#.w .g.p. .s#..'},
  {early:2,map:'sp... p>.s. .p.p. p...p s...# k>.p. w.p.< ....g'},
  {early:4,map:'s.<.p .#..s .s#p. s...k .s.<. .p#.. pwp.. ....g'},
  {early:4,map:'.k..p sw#.. s.<.p #...s p..g. .s..p .p..p .#s..'}
].map(({early,map})=>({early,rows:map.split(' ').map(r=>[...r].map(v=>tile[v])) as Grid}))
export type Stamp='early'|'late'|'drift'
export type Routes=Partial<Record<Stamp,string>>&{last:string}
export type Twins={at:number;line:string;log:Record<string,Routes>}
export const newTwins=():Twins=>({at:0,line:'',log:{}})
export const badges:Stamp[]=['early','late','drift']
export function twinRun(id:number,path:string){
  const map=pairs[id]
  if(!map||!Number.isInteger(id))return
  const r=replay(map.rows,path,'ABCDE')
  if(!r)return
  let fly=0
  if(!r.wing){
    let v=launch()
    for(let i=0;i<path.length;i++){
      v=cross(v,'ABCDE'.indexOf(path[i]),map.rows[i])!
      if(!v.wing){fly=i+1;break}
    }
  }
  const stamp:Stamp|undefined=r.drift?'drift':r.full&&fly?(fly<=map.early?'early':'late'):undefined
  return {...r,fly,stamp}
}
const validId=(id:number)=>Number.isSafeInteger(id)&&id>=0&&id<pairs.length
export function validTwins(t:Twins|undefined,budget:number){
  if(!t||Object.keys(t).sort().join()!=='at,line,log'||!validId(t.at)||!t.log||typeof t.log!=='object'||Array.isArray(t.log))return false
  for(const [name,rec] of Object.entries(t.log)){
    const id=Number(name)
    if(String(id)!==name||!validId(id)||!rec||typeof rec!=='object'||Array.isArray(rec)||
      Object.keys(rec).some(k=>k!=='last'&&!badges.includes(k as Stamp)))return false
    const r=twinRun(id,rec.last)
    if(!r?.win||r.stamp&&!rec[r.stamp])return false
    for(const k of badges)if(k in rec&&twinRun(id,rec[k]!)?.stamp!==k)return false
    // Reforking and undo can share prefixes. A completed board cost at least one traversal.
    budget-=rec.last.length
  }
  const cur=twinRun(t.at,t.line)
  if(!cur||cur.win&&t.log[t.at]?.last!==t.line)return false
  return budget>=(t.log[t.at]?0:t.line.length)
}
export function twinMove(s:{twins?:Twins},a:Args){
  const t=s.twins??newTwins(),{at,line}=t
  if(Object.keys(a).sort().join()!=='action,area,key,option'||a.area!==at||a.action!==line.length||typeof a.option!=='string')return false
  const r=twinRun(at,line)!
  switch(a.key){
    case 'twin-open':{
      const id=Number(a.option)
      if(!validId(id)||String(id)!==a.option||at===id||line&&!r.end)return false
      t.at=id;t.line=''
      break
    }
    case 'twin-land':{
      if(r.end||!/^[0-4]$/.test(a.option))return false
      const path=line+'ABCDE'[Number(a.option)],next=twinRun(at,path)
      if(!next)return false
      t.line=path
      if(next.win){
        const rec=t.log[at]??={last:path}
        rec.last=path
        if(next.stamp&&!rec[next.stamp])rec[next.stamp]=path
      }
      break
    }
    case 'twin-undo':
    case 'twin-refork':
      if(a.option!==line||!line||r.win!==(a.key==='twin-refork'))return false
      t.line=line.slice(0,-1)
      break
    case 'twin-retry':
      if(!line||a.option!==line)return false
      t.line=''
      break
    default:return false
  }
  s.twins=t
  return true
}

// Only report whether each optional goal is still reachable from a committed prefix.
const possible=new Map<string,number>()
export function availableSeals(id:number,path:string):number{
  if(!validId(id)||typeof path!=='string'||path.length>pairs[id].rows.length)return 0
  const k=id+':'+path,known=possible.get(k)
  if(known!==undefined)return known
  const run=twinRun(id,path)
  if(!run)return 0
  if(run.end)return run.stamp?1<<badges.indexOf(run.stamp):0
  let bits=0
  for(const column of 'ABCDE'){
    bits|=availableSeals(id,path+column)
    if(bits===7)break
  }
  possible.set(k,bits)
  return bits
}
