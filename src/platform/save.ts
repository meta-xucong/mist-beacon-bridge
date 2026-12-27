import {valid} from '../domain/game.ts'
import {initial,resetProfile,lapSuffix,type Game} from '../domain/model.ts'
import {clone, type Profile} from '../domain/content.ts'

export interface Saves {
  copies?:(mode:Profile)=>Promise<import('./archive.ts').Copy[]>
  addCopy?:(s:Game)=>Promise<import('./archive.ts').Copy>
  open(mode:Profile,day:string,force?:boolean,lap?:number,seed?:Game,copy?:number):Promise<{game:Game;readonly:boolean;recovered?:boolean}>
  write(state:Game,move?:import('./sailing.ts').Move):Promise<void>
}
export function firstSave(mode:Profile,day:string,lap:number,seed?:Game){
  if(lap===1)return initial(mode,day)
  if(!seed||seed.lap!==lap||seed.mode!==mode||!valid(seed))throw new Error('MISSING_LAP')
  return clone(seed)
}
export function memory():Saves {
  const states=new Map<string,Game>()
  return {async open(mode,day,_force,lap=1,seed){
    const key=mode+lapSuffix(lap)
    if(!states.has(key))states.set(key,firstSave(mode,day,lap,seed))
    return {game:clone(states.get(key)!),readonly:false}
  },async write(s){states.set(s.mode+lapSuffix(s.lap),clone(s))}}
}
// 校验仅用来识别意外损坏。
export function stamp(text:string){
  let h=5381
  for(let i=0;i<text.length;i++) h=(Math.imul(h,33)^text.charCodeAt(i))>>>0
  return h
}
export type Snapshot={body:string;sum:number}
export function pack(s:Game):Snapshot {
  if(!valid(s))throw new Error('BAD_SAVE')
  const body=JSON.stringify(s)
  return {body,sum:stamp(body)}
}
export function unpack(x:Snapshot|undefined,mode:Profile):Game|null {
  if(!x||typeof x.body!=='string'||!Number.isInteger(x.sum)||stamp(x.body)!==x.sum)return null
  try{
    const s=JSON.parse(x.body)
    return valid(s)&&s.mode===mode?s:null
  }catch{return null}
}
export function checked(prev:Game|null,s:Game) {
  if(!prev||prev.lap!==s.lap||prev.writerEpoch!==s.writerEpoch||prev.rev+1!==s.rev)throw new Error('STALE_WRITER')
  if(prev.profile!==s.profile){
    if(JSON.stringify(resetProfile(prev,s.day))!==JSON.stringify(s))throw new Error('STALE_WRITER')
    return 'reset'
  }
  return 'write'
}
export const today=()=>new Date(Date.now()+8*3600000).toISOString().slice(0,10)
