import type {Game,Args} from './model.ts'
import {family} from './content.ts'
import {goldGoal,trail,type Cove} from './cove.ts'

// Each stroke stores the family, line and relic. Everything on the results screen
// is derived by replay, including the tide on the second half of the boss fight.
export type Crossing={aid:number;log:string}
type Slot={run?:Crossing;best?:Crossing}
export type Homeward={nets:[string,string];ports:Record<string,Slot>}
export const emptyRoute=():Homeward=>({nets:['',''],ports:{}})
export const havens=['榕桥救艇','月镜渡船','炉心破冰','引星回港','吞潮鳐','回旋浪','双月潮','碎冰雨','星环流','倒影湾','风眼之巅']
export const tools=['榕根锤','映月镜','引火灯','织星网']
export const helpers=['折叶鼬','背灯兽']
export const hauls=[['fold','sail','leaf'],['kindle','lift','lamp']]
const hp=[[2,2,2],[3,3,2],[3,4,3],[4,3,4],[3,3,4],[4,4,3],[5,4,4],[4,5,5],[5,5,5],[6,4,6],[4,5,5]]
const tides=['012','2101','1202','021120','102','120','2021','1020','012210','210120','210']
const pace=[3,4,4,5,9,5,6,6,7,7,13]
export const essence=['芽','潮','焰']
export const talents=['迎浪','回春','头阵','破甲','接棒','余温','拂风','硬壳','涟漪','追击']
export const goldFleet=(v?:Cove)=>!!v&&v.runs.every((r,i)=>r.records.length===6&&r.records.every((path,j)=>trail(i,j,path).strokes<=goldGoal(i,j)))
export const allies=(v:Homeward)=>+!!(v.nets[0].length===3)+2*Number(v.nets[1].length===3)
export function openPort(v:Homeward,total:number,gold:boolean,i:number):boolean{
  if(!Number.isInteger(i)||i<0||i>=havens.length||total<6)return false
  if(i<4)return total>=6*(i+1)
  if(i===4)return [0,1,2,3].every(n=>!!v.ports[n]?.best)
  return (!!v.ports[4]?.best||gold)&&(i===5||!!v.ports[i-1]?.best)
}
export const familyId=(n:number)=>'F'+String(n+1).padStart(2,'0')
export const codeOf=(id:string)=>Number(id.slice(1))-1
export const isBossPort=(i:number)=>i===4||i===10
export const gearFor=(i:number)=>isBossPort(i)?[1,2,3,4]:[i<4?i+1:(i-5)%4+1]
export const emptyRun=(v:Homeward):Crossing=>({aid:allies(v),log:''})
export type SeaBoard={
  i:number;aid:number;hearts:number;left:number[];wave:number;step:number;turn:number
  pearls:number;spent:boolean;ward:boolean;previous:number;last:number;end:boolean;won:boolean
}
const line=(i:number,wave:number)=>wave?[...hp[i]].reverse().map(n=>n+1):hp[i].slice()
export function source(i:number,aid:number):SeaBoard{
  return {i,aid,pearls:0,hearts:3,left:line(i,0),wave:0,step:0,turn:0,spent:false,ward:!!(aid&2),previous:-1,last:-1,end:false,won:false}
}
export function surge(b:SeaBoard){
  const row=tides[b.i],start=+row[b.turn%row.length]
  const dir=b.wave||b.i===9?-1:1
  return [0,1,2].map(k=>(3+(b.wave?2-start:start)+dir*k)%3).find(j=>b.left[j])??-1
}
export function affinity(b:SeaBoard,j:number){
  const rotate=[1,4,5,8,10].includes(b.i)?b.turn:0
  return (j+b.i+rotate+b.wave)%3
}
export const goal=(i:number)=>pace[i]
export const catchGoal=(i:number)=>i===10?2:i>=5?1:0
export function pearlAt(b:SeaBoard){
  if(b.end||b.pearls>=catchGoal(b.i))return -1
  const main=surge(b),dir=(b.i+b.step+b.wave)%2?1:2
  return [(main+dir)%3,(main+3-dir)%3].find(j=>b.left[j])??-1
}
export const fast=(b:SeaBoard)=>b.step<=goal(b.i)&&b.pearls===catchGoal(b.i)
export const stars=(b:SeaBoard)=>b.won?1+Number(b.hearts===3)+Number(fast(b)):0
export const crowned=(v:Homeward)=>[5,6,7,8,9,10].every(i=>{
  const r=v.ports[i]?.best
  return r&&stars(board(i,r)!)===3
})
export const score=(b:SeaBoard)=>stars(b)*100-b.step
// Preview and resolution share the same damage distribution. A wave can be
// stopped by a splash, even when the targeted crystal isn't the dangerous one.
export function aim(b:SeaBoard,f:number,j:number,tool:number){
  const hit=[0,0,0],danger=surge(b),hp=b.left[j],match=family(familyId(f)).element===essence[affinity(b,j)]
  const relay=b.previous>=0&&b.previous!==f,other=[(j+1)%3,(j+2)%3].find(n=>b.left[n])
  const gift=[j===danger,b.hearts<3&&match,!b.turn,hp>=4,relay,b.hearts<3&&j===danger,
    b.turn%2===1,j!==danger&&hp>=3,j===danger&&match,b.last===j][f]
  const heal=gift&&(f===1||f===5)
  hit[j]=1+Number(match)+Number(!!(b.aid&1)&&!b.step)
  if(gift&&!heal&&f!==7){
    if(f===8&&other!==undefined)hit[other]++
    else hit[j]++
  }
  if(tool===1)hit[j]+=2
  if(tool===2&&other!==undefined)hit[other]+=hit[j]
  if(tool===3)hit.forEach((_,n)=>hit[n]++)
  if(tool===4){
    hit[j]++
    if(other!==undefined)hit[other]++
  }
  const missed=!hit[danger]&&tool!==4&&!(gift&&f===7)
  const damage=hit.map((n,k)=>Math.min(n,b.left[k]))
  return {damage,gift,match,ward:b.ward&&missed,heal,hurt:missed&&!b.ward}
}
export function fire(b:SeaBoard,f:number,j:number,tool:number):SeaBoard{
  const a=aim(b,f,j,tool)
  const hearts=Math.min(3,b.hearts+Number(a.heal))-Number(a.hurt)
  const left=b.left.map((n,k)=>n-a.damage[k]),clear=!left.some(Boolean)
  const shift=clear&&isBossPort(b.i)&&!b.wave
  const won=clear&&!shift
  return {...b,hearts,pearls:b.pearls+Number(j===pearlAt(b)),step:b.step+1,previous:f,last:shift?-1:j,turn:shift?0:b.turn+1,
    left:shift?line(b.i,1):left,wave:shift?1:b.wave,ward:b.ward&&!a.ward,
    spent:!shift&&(b.spent||!!tool),won,end:won||!hearts}
}
export function board(i:number,run:Crossing,owned?:Record<string,number>,total=24):SeaBoard|undefined{
  if(!run||typeof run.log!=='string'||run.log.length>99||run.log.length%3||!/^(?:[0-9][0-2][0-4])*$/.test(run.log))return
  let b=source(i,run.aid)
  for(let k=0;k<run.log.length;k+=3){
    const f=+run.log[k],j=+run.log[k+1],tool=+run.log[k+2]
    if(b.end||!b.left[j]||owned&&!Object.hasOwn(owned,familyId(f))||
      tool&&(b.spent||!gearFor(i).includes(tool)||total<6*tool))return
    b=fire(b,f,j,tool)
  }
  return b
}
const shape=(o:object,keys:string[])=>!!o&&typeof o==='object'&&!Array.isArray(o)&&Object.keys(o).every(k=>keys.includes(k))
export function expedition(s:Game,a:Args){
  const t=s.voyage!,i=a.area!,total=s.growth.clears.length,v=t.homeward??=emptyRoute()
  if(!['finish','map'].includes(t.screen)||t.suspended||s.activity.issued||
    !openPort(v,total,goldFleet(t.cove),i)||!shape(a,['area','key','option','action','family']))return false
  const row=v.ports[i]??={}
  if(a.key==='haul'){
    const k=i===1?0:1,n=v.nets[k].length
    if(![1,3].includes(i)||!row.best||a.family!==undefined||n>=3||a.action!==n||a.option!==hauls[k][n])return false
    v.nets[k]+=String(n+1)
    return true
  }
  const before=row.run??emptyRun(v)
  if(a.action!==before.log.length/3)return false
  if(a.key==='retry'){
    if(!row.run||a.family!==undefined||a.option!==undefined)return false
    delete row.run
    if(!row.best)delete v.ports[i]
    return true
  }
  if(a.key!=='cast'||typeof a.family!=='string'||!/^F(0[1-9]|10)$/.test(a.family)||
     typeof a.option!=='string'||!/^([0-2])([0-4])$/.test(a.option))return false
  const run={aid:before.aid,log:before.log+codeOf(a.family)+a.option}
  const next=board(i,run,s.growth.families,total)
  if(!next)return false
  row.run=run
  if(next.won&&(!row.best||score(next)>score(board(i,row.best)!)))row.best={...run}
  return true
}
export function validHomeward(s:Game){
  const t=s.voyage!,v=t.homeward,total=s.growth.clears.length
  if(v===undefined)return true
  if(!shape(v,['nets','ports'])||total<6||!Array.isArray(v.nets)||v.nets.length!==2||
    !shape(v.ports,havens.map((_,i)=>String(i))))return false
  for(const k of [0,1]){
    const net=v.nets[k]
    if(!['','1','12','123'].includes(net)||net&&!v.ports[1+2*k]?.best)return false
  }
  const gold=goldFleet(t.cove)
  for(const [id,slot] of Object.entries(v.ports)){
    const i=Number(id)
    if(!openPort(v,total,gold,i)||!shape(slot,['run','best'])||!slot.run&&!slot.best)return false
    const read=(r:Crossing)=>r&&shape(r,['aid','log'])&&[0,1,2,3].includes(r.aid)&&
      !(r.aid&~allies(v))&&r.log?board(i,r,s.growth.families,total):undefined
    const run=read(slot.run!),best=read(slot.best!)
    if(slot.run!==undefined&&!run||slot.best!==undefined&&!best?.won||
       run?.won&&(!best||score(best)<score(run)))return false
  }
  return true
}
