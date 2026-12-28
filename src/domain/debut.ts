import type {Game} from './model.ts'

// The first stroke is replayed from the departure, even when its helper is
// travelling on deck and does not occupy a squad slot.
export const debutId=(id?:string)=>id?.match(/\/pal52-(F0[1-9]|F10)\/pets12\//)?.[1]
export const embark=(id:string,pet:string)=>id.replace('/pets12/', '/pal52-'+pet+'/pets12/')
export function debut(pet:string,node:string){
  const bridge=node==='1-6',rope=pet==='F04'&&node==='1-2',claw=pet==='F04'&&node==='1-3'
  const name=bridge?'护锚':rope?'护绳':claw?'夹扣':({
    F01:'卷叶',F02:'托浪',F03:'点火',F04:'钳击',F05:'潮盾',F06:'暖风',
    F07:'送星',F08:'燃灯',F09:'星盾',F10:'飞果'
  } as Record<string,string>)[pet]
  const cover=bridge||rope||['F02','F05','F09'].includes(pet)
  const spark=bridge||['F03','F07','F08'].includes(pet)
  return {pet,name,claw,damage:bridge?0:cover?3:spark?4:6,shield:cover?6:claw?2:0,energy:spark?1:0}
}
export function guest(s:Game){
  const a=s.activity,pet=s.voyage?.pets?.guest
  if(pet&&!a.mission&&!s.growth.clears.includes(a.node)&&a.id.includes('/pets12/')&&!debutId(a.id))
    return debut(pet,a.node)
}
export function canRetarget(a:Game['activity']){
  const i=a.issued
  return !!(a.sea&&a.id.endsWith('/sea15')&&!a.mission&&a.phase==='answer'&&i?.skill&&
    !i.attempts&&!i.hintLevel&&i.first==='none'&&a.roundsDone%2===0)
}
