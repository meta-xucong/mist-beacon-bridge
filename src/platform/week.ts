export interface Weekly {
  period:string;alias:string;best:number;rank:number
  rows:{rank:number;alias:string;score:number}[]
  match?:{
    id:string;step:number;phase:'fight'|'ask'|'rope'|'win'|'loss'
    hp:number;fog:number;energy:number;round:number;incoming:number;prior?:number
    rope:number;prompt?:string;options?:{id:string;label:string}[];removed:string[]
    moves?:Partial<Record<'light'|'guard'|'burst',{clear:number;loss:number;bonus:number}>>
    resting?:true;score?:number;storm?:boolean;saved?:number
  }
}
// Compare with the committed best at the start of this very match. Old completed
// rounds have no baseline. Never manufacture a previous score from today's best.
export function personalResult(r:Weekly['match']){
  if(!r||r.phase!=='win'||r.score===undefined||r.prior===undefined)return
  const gap=r.score-r.prior
  return !r.prior?'本周首胜':!gap?'追平纪录':gap>0?'新纪录  +'+gap:'离纪录差 '+(-gap)+' 分'
}
export type Order={op:'open'|'start'|'move'|'exit';id?:string;step?:number;key?:string}
export type Transport=(body:Order&{token?:string})=>Promise<{view:Weekly;token?:string}>
export type WeeklyClient=(profile:string,order:Order)=>Promise<Weekly>
export function weekClient(call:Transport,pref:(k:string,v?:string)=>string):WeeklyClient{
  const session=new Map<string,string>()
  return async(profile,order)=>{
    const k='week-'+profile
    const r=await call({...order,token:session.get(k)||pref(k)||undefined}).catch(e=>{
      if(order.op==='open'&&e.message==='IDENTITY')return call({op:'open'})
      throw e
    })
    if(r.token){session.set(k,r.token);pref(k,r.token)}
    return r.view
  }
}
