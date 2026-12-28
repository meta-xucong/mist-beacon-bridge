import type {Game,Operation,Args} from '../src/domain/model.ts'
import {stage} from '../src/domain/content.ts'
import {needsPractice} from '../src/domain/companions.ts'

// Independent gesture expectations, also used by touch-screen runs.
export const gestures:Record<string,string[]>={F04:['wedge','tap'],F01:['leaf'],F02:['fish','star'],F03:['sun','moon','sun'],
  F05:['fish','shoal'],F06:['ember','pot'],F07:['letter','post'],F08:['lamp'],F09:['ring','echo'],F10:['nut','log','nut']}
export const exercises:Record<string,string[]>={F04:['guard'],F01:['light','light'],F02:['burst'],F03:['burst','light']}
type Step=(s:Game,op:Operation,args?:Args)=>Game
export function hello(s:Game,step:Step){
  const family=stage(s.activity.node).family
  const met=s.activity.contact
  s=step(s,'invite')
  if(!met&&s.activity.contact)for(const key of s.activity.reef?.hunt?['ring','cast']:gestures[family])s=step(s,'befriend',{family,key})
  return s
}
export function greet(read:()=>Game,step:(op:Operation,args?:Args)=>void){
  return hello(read(),(_,op,args)=>{step(op,args);return read()})
}
export function train(s:Game,step:Step,family:string){
  if(needsPractice(s,family))for(const key of exercises[family])s=step(s,'rehearse',{family,key})
  return s
}
export async function friendly(read:()=>Promise<Game>,hit:(id:string)=>Promise<void>){
  const a=(await read()).activity
  if(a.contact?.length===0)for(const key of a.reef?.hunt?['ring','cast']:gestures[stage(a.node).family])await hit('pet-'+key)
}
