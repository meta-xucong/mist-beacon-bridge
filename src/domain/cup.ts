import {chartFor,rating,replay} from './festival.ts'

// Nothing in the league accepts a Game, a local save, an answer or a client score.
export const cupRule='tides-44'
export type Order={op:'join'|'read'|'forget'}|
  ({day:string;rev:number}&({op:'start';weapon:number}|{op:'shot'|'drop';id:string;step:number;lane?:number}))
export type Envelope=Order&{rule:string;room:string;token?:string}
export type Attempt={id:string;weapon:number;line:string}
export type Card={rev:number;run?:Attempt;best:[string|null,string|null]}
export type Row={alias:string;stars:[number,number];steps:number;rank:number}
export type Standings={day:string;me:Row;rows:Row[];rev:number;run?:Attempt}
export type Reply={board:Standings;token?:string}|{erased:true}
export const emptyCard=():Card=>({rev:0,best:[null,null]})
export const cupDay=(now:number)=>new Date(now+8*3600000).toISOString().slice(0,10)
export const total=(r:Row)=>r.stars[0]+r.stars[1]
export const finished=(r:Row)=>r.stars.filter(Boolean).length
export const compare=(a:Row,b:Row)=>total(b)-total(a)||finished(b)-finished(a)||a.steps-b.steps
export const credential=(s:unknown):boolean=>typeof s==='string'&&/^[a-f0-9]{48}$/.test(s)
const ticket=(s:unknown)=>typeof s==='string'&&/^[a-f0-9]{32}$/.test(s)
const natural=(x:number)=>Number.isSafeInteger(x)&&x>=0
function exact(o:object,keys:string){
  if(Object.keys(o).sort().join(' ')!==keys.split(' ').sort().join(' '))throw Error('INPUT')
}
export function checkOrder(o:Envelope,room:string){
  if(!o||typeof o!=='object'||Array.isArray(o))throw Error('INPUT')
  if(o.rule!==cupRule||o.room!==room)throw Error('RULE')
  if(o.op==='join')return exact(o,'op rule room')
  if(!credential(o.token))throw Error('IDENTITY')
  const base='op rule room token'
  if(o.op==='read'||o.op==='forget')return exact(o,base)
  if(!('day' in o)||typeof o.day!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(o.day)||!natural(o.rev))throw Error('INPUT')
  if(o.op==='start'&&[0,1].includes(o.weapon))return exact(o,base+' day rev weapon')
  if((o.op==='drop'||o.op==='shot')&&ticket(o.id)&&natural(o.step)){
    if(o.op==='drop')return exact(o,base+' day rev id step')
    if([0,1,2].includes(o.lane!))return exact(o,base+' day rev id step lane')
  }
  throw Error('INPUT')
}
export function round(day:string,r:Attempt){
  const b=replay(chartFor(day),r.weapon,r.line)
  if(!ticket(r.id)||!b)throw Error('INVALID')
  return b
}
// Only a valid, in-order one-lane move changes the server's private transcript.
export function advance(day:string,prior:Card,order:Order,issue:()=>string):Card{
  if(!('day' in order)||order.day!==day||order.rev!==prior.rev)throw Error('STALE')
  const card:Card={rev:prior.rev+1,best:[...prior.best]},r=prior.run
  const live=r&&!round(day,r).end
  if(order.op==='start'){
    if(live||![0,1].includes(order.weapon))throw Error('BUSY')
    card.run={id:issue(),weapon:order.weapon,line:''}
    round(day,card.run)
    return card
  }
  if(!live||order.id!==r.id||order.step!==r.line.length)throw Error('STALE')
  if(order.op==='drop')return card
  if(order.op!=='shot'||![0,1,2].includes(order.lane!))throw Error('INPUT')
  const next=card.run={...r,line:r.line+order.lane}
  const b=round(day,next),old=card.best[r.weapon]
  if(b.won){
    const before=old&&replay(b.chart,r.weapon,old)
    if(!before||rating(b)>rating(before)||rating(b)===rating(before)&&b.steps<before.steps)
      card.best[r.weapon]=next.line
  }
  return card
}
export function row(day:string,alias:string,card:Card){
  const out:Row={alias,rank:0,stars:[0,0],steps:0}
  card.best.forEach((line,w)=>{
    if(line===null)return
    const b=replay(chartFor(day),w,line)
    if(!b?.won)throw Error('INVALID')
    out.stars[w]=rating(b)
    out.steps+=b.steps
  })
  return out
}
export function rankings(rows:Row[]){
  const sorted=rows.filter(total).sort(compare)
  let rank=0
  return sorted.map((r,i)=>{
    if(!i||compare(sorted[i-1],r))rank=i+1
    return {...r,rank}
  })
}
