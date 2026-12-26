import {soundings} from './soundings.ts'

// One digit always means a tapped entrance. Currents move inside that same turn.
// A gust expires on the next landing, even if the ray only swims one column.
export type Tile='water'|'rock'|'star'|'pearl'|'shell'|'key'|'gate'|'wind'|'left'|'right'
export type Grid=readonly (readonly Tile[])[]
export type Vessel={pos:number;wing:boolean;wind:boolean;key:boolean;stars:number;pearls:number}
export const launch=():Vessel=>({pos:2,wing:true,wind:false,key:false,stars:0,pearls:0})
export const currentExit=(tile:Tile,j:number)=>tile==='left'?j-2:tile==='right'?j+2:j
export function reach(s:Vessel,j:number,row:Grid[number]){
  const tile=row[j],d=Math.abs(s.pos-j)
  if(!tile||tile==='rock'||tile==='gate'&&!s.key)return
  return s.wind?'wind':d<2?'swim':s.wing&&d===2?'fly':undefined
}
export function cross(s:Vessel,j:number,row:Grid[number]){
  const move=reach(s,j,row)
  if(!move)return
  const pos=currentExit(row[j],j),tile=row[pos]
  return {pos,wing:s.wing&&move!=='fly',key:s.key||tile==='key',wind:tile==='wind',
    stars:Math.min(3,s.stars+Number(tile==='star'||tile==='gate')),
    pearls:Math.min(3,s.pearls+(tile==='shell'?2:Number(tile==='pearl')))}
}

export function replay(rows:Grid,path:string,code:string){
  if(typeof path!=='string'||path.length>rows.length)return
  let state=launch()
  for(let i=0;i<path.length;i++){
    const j=code.indexOf(path[i])
    const v=cross(state,j,rows[i])
    if(!v)return
    state=v
  }
  const {stars,pearls,wing}=state,end=path.length===rows.length
  return {...state,end,points:4*stars+pearls,win:end&&stars>0,drift:end&&wing&&stars===3,full:end&&stars+pearls===6}
}
const slide=1,lock=2,breeze=4
// First flight is a guided bend. Other layouts put ordinary rewards on a competing route.
const cove:Grid=[
  ['water','water','star','water','water'],
  ['pearl','water','right','water','shell'],
  ['rock','water','water','star','water'],
  ['water','water','pearl','rock','water'],
  ['water','star','water','water','rock']
]
type Recipe=readonly [number,number]
const series:readonly Recipe[]=[
  [6,lock],[6,breeze],[7,slide|lock],[8,lock|breeze|slide],
  [5,slide],[7,slide|breeze],[7,lock|breeze],[6,slide|lock],
  [8,lock|breeze],[6,breeze|slide],[7,lock],[7,breeze]
]
function recipe(id:number):Recipe{
  if(id<4)return series[id-1]
  // Each set of twelve uses a different permutation of the same terrain families.
  const lap=Math.floor((id-4)/series.length),i=(id-4)%series.length
  return series[(i*[1,5,7,11][lap%4]+4+lap*5)%series.length]
}
function candidate(seed:number,[size,features]:Recipe,mixed:boolean):Grid|undefined{
  let bits=seed||117
  function pick(n:number){
    bits^=bits<<13;bits^=bits>>>17;bits^=bits<<5
    return (bits>>>0)%n
  }
  function take<T>(items:T[]){return items.splice(pick(items.length),1)[0]}
  const columns=[0,1,2,3,4]
  const slots=Array.from({length:size},(_,n)=>n)
  const prize:Tile[]=Array(size).fill('water')
  if(features&lock){
    const k=pick(size-2),g=k+2+pick(Math.min(3,size-k-2))
    prize[k]='key';prize[g]='gate'
  }
  if(features&breeze){
    const possible=slots.filter(i=>i<size-1&&prize[i]==='water'&&prize[i+1]!=='key')
    if(!possible.length)return
    prize[take(possible)]='wind'
  }
  const free=slots.filter(i=>prize[i]==='water')
  const stars=features&lock?2:3
  for(let n=0;n<stars;n++)prize[take(free)]='star'
  if(free.length===2)prize[take(free)]='shell'
  for(const i of free)prize[i]='pearl'
  const current=features&slide?take(slots.filter(i=>['star','pearl','shell'].includes(prize[i]))):-1
  const flight=take(slots.filter(i=>prize[i-1]!=='wind'))
  const rows:Tile[][]=[]
  let pos=2
  for(const i of slots){
    const far=prize[i-1]==='wind',target=prize[i]
    const choices=columns.filter(j=>{
      const d=Math.abs(j-pos)
      return far?d>=3:i===flight?d===2:d<2
    })
    if(!choices.length)return
    const j=take(choices)
    const row:Tile[]=columns.map(()=>'water')
    if(current===i){
      const dx=j<2||j===2&&pick(2)?2:-2
      row[j]=dx>0?'right':'left'
      pos=j+dx
    }else pos=j
    row[pos]=target
    // A current needs a clear channel between its mouth and the prize.
    const empty=columns.filter(v=>row[v]==='water'&&(i!==current||v!==(pos+j)/2))
    if(target==='key'||target==='wind'||pick(4)!==0){
      const other=take(empty)
      row[other]=target==='star'||target==='gate'?'pearl':pick(3)?'star':'pearl'
    }
    // Later charts can also have a side stream to a tempting secondary prize.
    // A visible arrow need not belong to the richest route.
    if(mixed&&i!==current&&pick(3)===0){
      const mouths=empty.filter(v=>[-2,2].some(dx=>['star','pearl'].includes(row[v+dx])&&v+dx!==pos&&row[v+dx/2]==='water'))
      if(mouths.length){
        const v=take(mouths)
        row[v]=v>=2&&v-2!==pos&&['star','pearl'].includes(row[v-2])?'left':'right'
        rows.push(row)
        continue
      }
    }
    // One barrier at most per row, including a closed gate at the edge.
    if(i!==0&&i!==current&&target!=='gate'&&empty.length>1&&pick(5)!==0)row[take(empty)]='rock'
    rows.push(row)
  }
  return rows
}

// Search only prefixes which can still reach a missing objective or violate the
// medal split. In particular the route used to construct the map is never trusted.
function qualifies(rows:Grid,required:number){
  const N=rows.length
  const left=Array<number>(N+1).fill(0),gems=left.slice()
  for(let i=N-1;i>=0;i--){
    left[i]=left[i+1]+Number(rows[i].some(t=>t==='star'||t==='gate'))
    gems[i]=gems[i+1]+(rows[i].includes('shell')?2:1)
  }
  let glide=false,full=false,bad=false
  function visit(i:number,s:Vessel,used:number){
    if(bad||s.stars+left[i]<3)return
    if((!s.wing||glide)&&s.stars+s.pearls+gems[i]<6)return
    if(i===N){
      if(s.wing)glide=true
      if(s.pearls===3){
        full=true
        if(s.wing||(used&required)!==required)bad=true
      }
      return
    }
    const row=rows[i]
    for(let j=0;j<5;j++){
      const v=cross(s,j,row)
      if(!v)continue
      const mark=(v.pos!==j?slide:0)|(row[j]==='gate'?lock:0)|(s.wind&&Math.abs(j-s.pos)>=3?breeze:0)
      visit(i+1,v,used|mark)
    }
  }
  visit(0,launch(),0)
  return !bad&&glide&&full
}

function draw(id:number,shape:Recipe,attempt:number){
  const seed=Math.imul(id+13,2654435761)^Math.imul(attempt+1,2246822519)
  return candidate(seed,shape,id>=4)
}
function roll(id:number,shape:Recipe,attempt:number){
  const rows=draw(id,shape,attempt)
  return rows&&qualifies(rows,shape[1])?rows:undefined
}
// The index stores the first accepted attempt only. It never stores a path.
export function survey(id:number){
  const shape=recipe(id)
  for(let a=0;a<2048;a++)if(roll(id,shape,a))return a
  return 2048
}
const symbols='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_'
const memo=new Map<number,Grid>()
const extended=new Map<number,Uint16Array>()
function sounding(id:number){
  const k=(id-1)*2
  if(k<soundings.length)return 64*symbols.indexOf(soundings[k])+symbols.indexOf(soundings[k+1])
  // One small page per 256 charts beyond the shipped index. No time-based eviction.
  const page=Math.floor(id/256),offset=id%256
  let index=extended.get(page)
  if(!index){
    index=new Uint16Array(256)
    extended.set(page,index)
  }
  if(!index[offset])index[offset]=survey(id)+1
  return index[offset]-1
}
export function waters(id:number):Grid{
  if(id===0)return cove
  const saved=memo.get(id)
  if(saved)return saved
  const shape=recipe(id),attempt=sounding(id)
  const rows=attempt===2048?reserve(shape):draw(id,shape,attempt)!
  // Keep the frequently replayed prefix. Later charts reuse their known seeds.
  if(id<=4096)memo.set(id,rows)
  return rows
}

// Audited fallback seeds, one per recipe, in series order. These are layouts,
// never a solution or a pre-awarded score. Replay them in the independent tests.
const fallback=[[1,1],[2,3],[3,12],[15,244],[4,8],[5,389],[6,77],[7,19],[8,165],[9,6],[10,2],[11,19]]
export function backup(i:number):Grid{
  const [id,attempt]=fallback[i]
  return roll(id,series[i],attempt)!
}
function reserve(shape:Recipe){return backup(series.indexOf(shape))}
