import type {Question} from './content.ts'
declare const WITH_WORKSHOP:boolean

// Only these reviewed revisions have a board. No parsing quantities from unrelated prompts.
export function apparatus(q:Pick<Question,'id'|'revision'|'format'|'kind'>){
  if(typeof WITH_WORKSHOP==='undefined'||WITH_WORKSHOP){
    if(q.revision!==1||q.format!=='single'||q.kind!=='base')return
    switch(q.id){
      case 'Q_math_1a_rjb_exe12':return {type:'blocks'} as const
      case 'Q_math_2b_rjb_exe16':return {type:'share',total:24,groups:5} as const
      case 'Q_math_3b_rjb_exe7':return {type:'share',total:148,groups:6} as const
    }
  }
}
export type Kit=NonNullable<ReturnType<typeof apparatus>>
export type Shape='bar'|'square'
export type Sketch={cells:number[];album:Shape[];again?:boolean;bundles:number[]}
export const blankSlate=():Sketch=>({cells:[],album:[],bundles:[]})
const cell=(n:number)=>Number.isInteger(n)&&n>=0&&n<16

// Four unit cubes always have a unit edge when assembled as a cuboid.
// A filled bounding rectangle with four distinct sites suffices up to rotation.
export function cuboid(cells:number[]):Shape|undefined{
  if(cells.length!==4||!cells.every(cell)||new Set(cells).size!==4)return
  const span=(a:number[])=>Math.max(...a)-Math.min(...a)+1
  const w=span(cells.map(n=>n%4)),h=span(cells.map(n=>Math.floor(n/4)))
  if(w*h===4)return w===h?'square':'bar'
}
export function placeBlock(sketch:Sketch,to:number,from?:number):Sketch{
  const cells=sketch.cells.slice()
  if(!cell(to))return sketch
  if(from!==undefined){
    if(!cells.includes(from)||cells.includes(to))return sketch
    cells[cells.indexOf(from)]=to
  }else if(cells.includes(to))cells.splice(cells.indexOf(to),1)
  else if(cells.length<4)cells.push(to)
  else cells[3]=to
  const name=cuboid(cells),again=!!name&&sketch.album.includes(name)
  const album=name&&!again?[...sketch.album,name]:sketch.album
  return {...sketch,cells,album,again}
}
export const perGroup=(sketch:Sketch)=>sketch.bundles.reduce((a,b)=>a+b,0)
export function editSketch(kit:Kit,sketch:Sketch,id:string):Sketch{
  if(id==='pad-clear')return {...blankSlate(),album:sketch.album}
  if(kit.type==='blocks'){
    if(id==='pad-turn'&&sketch.cells.length===4&&sketch.cells.every(cell))return {...sketch,cells:sketch.cells.map(n=>4*(n%4)+3-Math.floor(n/4)),again:!!cuboid(sketch.cells)}
    if(id==='pad-tray')return placeBlock(sketch,Array.from({length:16},(_,i)=>i).find(i=>!sketch.cells.includes(i))??-1)
    if(/^pad-cell-(?:[0-9]|1[0-5])$/.test(id))return placeBlock(sketch,Number(id.slice(9)))
  }else{
    if(id==='pad-undo')return {...sketch,bundles:sketch.bundles.slice(0,-1)}
    const n=id==='pad-unit'?1:id==='pad-ten'&&kit.total>=100?10:0
    if(n&&(perGroup(sketch)+n)*kit.groups<=kit.total)return {...sketch,bundles:[...sketch.bundles,n]}
  }
  return sketch
}
