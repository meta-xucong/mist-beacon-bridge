// The five outer hazards require different pairs of navigators. The
// lighthouse accepts either current. These numbers are zero-based families.
export const waters=[
  {name:'回旋浪',hands:[0,7],icon:'anchor'},
  {name:'双月潮',hands:[1,8],icon:'moon'},
  {name:'碎冰雨',hands:[2,5],icon:'fire'},
  {name:'星环流',hands:[4,6],icon:'star'},
  {name:'倒影湾',hands:[3,9],icon:'shield'},
  {name:'风眼',hands:[0,7,4,6],icon:'wheel'}
] as const
export type Charter='crew'|'local'
type State={i:number;step:number;previous:number;charter?:Charter}

export function guides(i:number):readonly number[]{
  return waters[i-5]?.hands??[]
}
export const navigator=(i:number,f:number)=>guides(i).includes(f)

export function assignment(i:number,team:number[],cleared:boolean,trial=false):Charter|undefined{
  if(cleared||trial||!guides(i).length)return
  return team.some(f=>navigator(i,f))?'crew':'local'
}
export function meeting(b:State){
  return !!b.charter&&b.step===1&&!navigator(b.i,b.previous)
}
export function guided(b:State,f:number){
  return !meeting(b)||navigator(b.i,f)
}
export function called(b:State,f:number,tool:number){
  return b.charter==='local'&&meeting(b)&&navigator(b.i,f)&&tool===0
}
export const isLead=(b:State,f:number)=>!!b.charter&&!b.step&&navigator(b.i,f)
