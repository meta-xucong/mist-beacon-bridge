import {twinMove,validTwins,type Twins} from './twins.ts'
import {replay,waters,type Grid} from './straits.ts'
import type {Args} from './model.ts'

// Existing digits retain their original six-step layout forever. New routes store
// A-E for the column tapped, not the exit. No terrain state is trusted from disk.
export type Sky={at:number;line:string;log:string[];drift:Record<string,string>;skin:number;from?:number;twins?:Twins;last?:{id:number;path:string}}
export const freshSky=():Sky=>({at:0,line:'',log:[],drift:{},skin:0})
export const wings=[0,1,3,6,12]
export const meridians=['月牙湾','金鱼礁','风筝岬','鲸尾港']
export const skyVersion='star-26'
function tide(id:number,attempt:number){
  let state=(Math.imul(id+1,2654435761)^Math.imul(attempt,2246822519))>>>0
  const pick=(n:number)=>{
    state^=state<<13;state^=state>>>17;state^=state<<5
    return (state>>>0)%n
  }
  const flight=1+pick(4)
  let pos=2
  return Array.from({length:6},(_,r)=>{
    const cols=[0,1,2,3,4]
    const jump=r===flight
    const next=cols.filter(i=>jump?Math.abs(pos-i)===2:Math.abs(pos-i)<=1)
    const target=next[pick(next.length)]
    const forks=cols.filter(i=>Math.abs(i-target)>=2)
    const other=forks[pick(forks.length)]
    // Coral never blocks an entire pair of neighbours.
    const rock=(id>0&&r>0||r>2)?cols.filter(i=>i!==target&&i!==other)[pick(3)]:-1
    const token=r===0||r===2||r===5?'star':'pearl'
    const fork=(r===1||r===3||r===4||r===2&&id%2===1)&&(!jump||id>2)
    pos=target
    return cols.map(i=>i===rock?'rock':i===target||fork&&i===other?token:'water')
  })
}
export type MapRows=ReturnType<typeof tide>
// Best number of tokens along adjacent lanes which miss no stars.
// A score of 6 makes the two medals identical. A negative score locks one out.
function driftMax(rows:MapRows){
  let cost=[-10,-10,0,-10,-10]
  for(const row of rows){
    const star=row.includes('star')
    cost=row.map((v,i)=>v==='rock'||star&&v!=='star'?-10:
      Math.max(cost[i-1]??-10,cost[i],cost[i+1]??-10)+Number(v!=='water'))
  }
  return Math.max(...cost)
}
export function chart(id:number):MapRows{
  for(let a=0;a<20;a++){
    const rows=tide(id,a),best=driftMax(rows)
    if(best>=3&&(!id||best<6))return rows
  }
  // Both paths are constructive, 243212 flying or 223212 swimming.
  return [2,4,3,2,1,2].map((x,y)=>[0,1,2,3,4].map(i=>
    i===(id%2?4-x:x)?(y===0||y===2||y===5?'star':'pearl'):'water'))
}
// Freeze the cutover on first change, including an unfinished classic chart.
// The next unseen chart is the start of each player's introductory waters.
export function frontier(s:Sky){
  return s.from??(s.log.length+Number(s.at===s.log.length&&!!s.line))
}
export function layout(s:Sky,id=s.at):Grid{
  const n=id-frontier(s)
  return n<0?chart(id):waters(n)
}
export const columns=(s:Sky,id:number)=>id<frontier(s)?'01234':'ABCDE'

// The anonymous test channel only replays original star-26 marks.
export function sail(id:number,path:string,rows=chart(id)){
  return replay(rows,path,'01234')
}
export function voyage(s:Sky,id:number,path:string,rows=layout(s,id)){
  return replay(rows,path,columns(s,id))
}
export function memories(s:Sky){
  const scores=s.log.map((p,i)=>voyage(s,i,p)!)
  const perfect=scores.filter(q=>q.full).length
  return {scores,perfect,stars:scores.reduce((v,r)=>v+r.stars,0)}
}
export function emblemPage(s:Sky){
  for(let end=s.log.length-s.log.length%4;end>0;end-=4){
    const start=end-4
    if(s.log.slice(start,end).every((path,i)=>s.drift[i+start]&&voyage(s,i+start,path)?.full))return start/4
  }
  return -1
}
export function validSky(s:Sky,rev:number){
  if(!s||typeof s!=='object'||Object.keys(s).some(k=>!['at','drift','from','line','log','skin','twins','last'].includes(k))||!Array.isArray(s.log)||!s.drift||typeof s.drift!=='object'||Array.isArray(s.drift)||
    Object.keys(s.drift).some(k=>!Number.isSafeInteger(+k)||+k<0||String(+k)!==k||+k>=s.log.length)||
    s.log.length>rev/5||typeof s.line!=='string'||s.line.length>8||
    ('from' in s&&(typeof s.from!=='number'||!Number.isSafeInteger(s.from)||s.from<0||s.from>s.log.length+1))||!Number.isSafeInteger(s.at)||s.at<0||s.at>s.log.length||
    !Number.isInteger(s.skin)||s.skin<0||s.skin>=wings.length)return false
  let full=0,steps=0
  for(let i=0;i<s.log.length;i++){
    const line=s.log[i]
    if(typeof line!=='string'||line.length<5||line.length>8)return false
    steps+=line.length
    const rows=layout(s,i),run=voyage(s,i,line,rows)
    if(!run?.win)return false
    if(s.drift[i]!==undefined){
      const r=voyage(s,i,s.drift[i],rows)
      if(!r?.drift||r.points>run.points||run.drift&&run.points>r.points)return false
    }else if(run.drift)return false
    if(run.full)full++
  }
  if(steps>rev||'twins' in s&&!validTwins(s.twins,rev-steps))return false
  if('last' in s){
    const v=s.last
    if(!v||Object.keys(v).sort().join()!=='id,path'||!Number.isSafeInteger(v.id)||v.id<0||v.id>=s.log.length)return false
    const r=voyage(s,v.id,v.path)
    if(!r?.win||r.points>voyage(s,v.id,s.log[v.id])!.points||
      r.drift&&(!s.drift[v.id]||r.points>voyage(s,v.id,s.drift[v.id])!.points))return false
  }
  const active=voyage(s,s.at,s.line)
  if(!active||full<wings[s.skin]||active.drift&&(!s.drift[s.at]||active.points>voyage(s,s.at,s.drift[s.at])!.points))return false
  return !active.win||s.at<s.log.length&&voyage(s,s.at,s.log[s.at])!.points>=active.points
}
export function glide(s:Sky,a:Args){
  if(typeof a.key==='string'&&a.key.startsWith('twin-'))return twinMove(s,a)
  if(Object.keys(a).sort().join()!=='action,area,key,option'||a.area!==s.at||a.action!==s.line.length||
    typeof a.option!=='string')return false
  const step=s.line.length,id=s.at
  const pin=()=>{s.from??=frontier(s)}
  const total=layout(s).length
  switch(a.key){
    case 'land':{
      if(step>=total||!/^[0-4]$/.test(a.option))return false
      const path=s.line+columns(s,id)[+a.option],run=voyage(s,id,path)
      if(!run)return false
      pin()
      s.line=path
      if(run.win)s.last={id,path}
      if(run.win&&(!s.log[id]||run.points>voyage(s,id,s.log[id])!.points))s.log[id]=path
      if(run.drift&&(!s.drift[id]||run.points>voyage(s,id,s.drift[id])!.points))s.drift[id]=path
      return true
    }
    case 'refork':{
      if(step!==total||a.option!==s.line||!s.log[id])return false
      const active=voyage(s,id,s.line),best=voyage(s,id,s.log[id])
      if(!active?.win||!best?.win||best.points<active.points)return false
      // Only the live cursor moves. The same chart and both records stay pinned.
      pin()
      s.line=s.line.slice(0,-1)
      return true
    }
    case 'undo':
      if(step<1||a.option!==s.line||step===total&&voyage(s,id,s.line)?.win)return false
      pin()
      s.line=s.line.slice(0,-1)
      return true
    case 'retry':
      if(!step||a.option!==s.line)return false
      pin()
      s.line=''
      return true
    case 'map':{
      const to=Number(a.option)
      if(step>0&&step<total||!Number.isSafeInteger(to)||String(to)!==a.option||to<0||to>s.log.length||to===id)return false
      pin()
      s.at=to;s.line=''
      return true
    }
    case 'skin':{
      const color=Number(a.option)
      if(!/^[0-4]$/.test(a.option)||color===s.skin||wings[color]>memories(s).perfect)return false
      pin()
      s.skin=color
      return true
    }
    default:return false
  }
}
