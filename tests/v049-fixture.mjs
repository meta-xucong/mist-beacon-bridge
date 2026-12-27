import {fixture,rid} from './v047-fixture.mjs'
import {ladderRule,training} from '../src/domain/ladder.ts'
import {trace} from '../src/domain/regatta.ts'
export const zero=Date.UTC(2026,9,1)-28800000
export const school='120122'
export const setup=(t,clock=zero,file=':memory:',until)=>{
  const h=fixture(file,clock,until)
  t.after(()=>h.close())
  return h
}
export const grant=async(a,pid=a.first,enabled=true,visible=enabled)=>{
  const {roster}=await a.manager.auth('status')
  return a.manager.auth('duelPermit',{player:pid,enabled,visible,roster})
}
export function wrap(c){
  const call=(op,data)=>c.call(op,{rule:ladderRule,...data})
  const act=(op,data)=>call(op,{rid:rid(),...data})
  const desk=()=>call('desk'),live=()=>desk().live
  return {c,call,act,desk,live,join:()=>act('join',{season:desk().card.start}),
    ready:()=>act('ready',{run:live().id}),pick:(choice=0)=>act('pick',{run:live().id,choice}),
    quit:()=>{const m=live();return act('quit',{run:m.id,step:m.line?.length||0})},
    board:(season=zero,page=-1,version='')=>call('board',{season,page,version}),
    fire:(r,aim)=>act('move',{run:r.id,step:r.line.length,aim}),
    play(line){
      let m=live(),r
      for(const k of line){r=this.fire(m,+k);m=r.live}
      return r
    }}
}
export async function sailor(h,visible=true){
  const a=await h.family()
  await grant(a,a.first,true,visible)
  const x=wrap(await a.join())
  x.a=a
  x.act('train',{line:school})
  return x
}
export function open(a,b){
  a.join();b.join();a.ready();b.ready();a.pick(1);b.pick()
  return a.live()
}
const cache=new Map()
export function lines(map,weapon){
  const key=JSON.stringify([map,weapon])
  if(cache.has(key))return cache.get(key)
  let gold='',silver='',loss=''
  function walk(s){
    const r=trace(map,weapon,s)
    if(!r||gold&&silver&&loss)return
    if(r.b.end){
      if(!r.b.won)loss=s
      if(r.stars===3){
        if(r.lights===2)gold=s
        else silver=s
      }
      return
    }
    for(let i=0;i<3;i++)walk(s+i)
  }
  walk('')
  const out={gold,silver,loss}
  cache.set(key,out)
  return out
}
export function fight(a,b,left='gold',right='silver'){
  const r=open(a,b)
  const routes=lines(r.map,r.weapon)
  a.play(routes[left]);b.play(routes[right])
  return a.desk().last
}
export async function circuit(h,n=10){
  const players=[]
  for(let i=0;i<n;i++)players.push(await sailor(h))
  // Five rotations, no rematches, even for an odd number of enrolled boats.
  for(let k=1;k<=3;k++)for(let i=0;i<n;i++)fight(players[i],players[(i+k)%n],'gold','gold')
  return players
}
