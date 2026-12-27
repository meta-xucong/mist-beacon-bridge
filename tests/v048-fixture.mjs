// Test only. Proofs were found by breadth-first search of the original edition 33 sea rules.
import {fleetRule,siteProof} from '../src/domain/starfleet.ts'
import {rid} from './v047-fixture.mjs'

export const zero=Date.UTC(2026,0,1)-8*3600000
export const pennants=[['210','20354','11536475','20021644102'],['2102100100221','40402','6132','75236475'],
  ['210','20231','2187061381','62264'],['2102100100221','0004242','7026475','62264']]
export const arrivals=['0480','75236475','20021644102']
export const photos=[['70026475','04750','2501612501'],['20021614102','02231','7026475'],
  ['002231','214820','8440'],['00281','18150','2321']]
export function parts(i){
  let path=''
  while(!siteProof(i,path).ready)path+=siteProof(i,path).options[0]
  return path+'3'
}
export async function allow(a,pid=a.first,enabled=true,month=enabled,wild=enabled){
  const {roster}=await a.manager.auth('status')
  return a.manager.auth('fleetPermit',{player:pid,roster,enabled,month,wild})
}
export function player(c){
  const call=(op,args={})=>c.call(op,{rule:fleetRule,...args})
  const act=(op,args={})=>call(op,{rid:rid(),...args})
  const desk=()=>call('desk')
  function open(kind,slot,extra={}){
    const start=kind===1?0:desk().periods[+!!kind].start
    return act('start',{kind,slot,start,...extra}).active
  }
  const move=(r,d,extra={})=>act('move',{run:r.id,step:r.line.length,hero:Math.floor(+d/3),lane:+d%3,...extra})
  const repair=(s,d,extra={})=>act('repair',{run:s.run,step:s.path.length,part:+d,...extra})
  function play(kind,slot,line){
    let r=open(kind,slot),o
    line??=kind===1?arrivals[slot]:(kind?photos:pennants)[r.v][slot]
    for(const d of line){o=move(r,d);r=o.active}
    return o
  }
  function catchPet(i){
    let o=play(1,i)
    for(const d of parts(i))o=repair(o.sites[i],d)
    return o
  }
  const board=(tab=0,start=desk().periods[+!!tab].start,page=-1,version='')=>call('board',{tab,start,page,version})
  return {c,open,move,call,act,desk,play,repair,catchPet,board}
}
export async function seed(h,n,pet=true){
  const list=[]
  let a
  for(let i=0;i<n;i++){
    if(i%5===0)a=await h.family()
    const pid=i%5?await a.add('小船'+i):a.first
    await allow(a,pid)
    const q=player(await a.join(pid))
    q.play(0,0)
    if(pet){q.catchPet(0);q.play(2,0)}
    list.push(q)
  }
  return list
}
