import type {Game,Args} from './model.ts'
import type {Homeward} from './homeward.ts'
import {validDate} from './study.ts'

// Counts on the left, middle and right, starting wave, then pearl direction.
// Each pair was checked for two distinct three-star solutions.
export const charts=[
  ['23511','25301'],
  ['62311','32501'],
  ['52421','35222'],
  ['24501','63211'],
  ['36221','62222'],
  ['26201','32611'],
  ['23601','22612'],
  ['45202','25401'],
  ['42512','26202'],
  ['26301','53221'],
  ['54222','62222'],
  ['52312','32511']
]
export const chartFor=(day:string)=>((Date.parse(day)/86400000)%charts.length+charts.length)%charts.length
export const festivalOpen=(v?:Homeward)=>!!(v?.ports[4]?.best&&v.ports[10]?.best)
export const paints=['流萤','赤羽','鲸梦']
export const prices=[15,30,60]
export const purse=15,limit=24
export type Heat={id:number;day:string;chart:number;weapon:number;line:string}
type Win={day:string;weapon:number;line:string}
export type Festival={wins:Win[];best:Record<string,string>;owned:number[];wear?:number;run?:Heat}
export const freshFestival=():Festival=>({wins:[],best:{},owned:[]})
const index=(n:number,size:number)=>Number.isInteger(n)&&n>=0&&n<size
const slot=(c:number,w:number)=>c*2+w
const object=(a:object,names:string[])=>!!a&&typeof a==='object'&&!Array.isArray(a)&&Object.keys(a).every(k=>names.includes(k))
export const shellDelta=(f?:Festival)=>f?purse*f.wins.length-f.owned.reduce((a,n)=>a+prices[n],0):0
export const paid=(f:Festival,day:string,w:number)=>f.wins.some(r=>r.day===day&&r.weapon===w)
export const eligible=(f:Festival,day:string)=>f.wins.length<limit&&day>=(f.wins.at(-1)?.day??'')
export const canPay=(f:Festival,day:string,w:number)=>eligible(f,day)&&!paid(f,day,w)
const level=(c:number,n:number)=>[...charts[c][n].slice(0,3)].map(Number)
export type Round={second?:number;chart:number;weapon:number;phase:number;turn:number;left:number[];hearts:number;pearls:number;collected:boolean;steps:number;won:boolean;end:boolean}

export function targets(b:Round){
  const layout=charts[b.chart][b.phase],t=b.turn
  const wind=b.chart%2===1
  const dir=Boolean(b.phase)!==Boolean(wind&&t%2)?-1:1
  const start=(Number(layout[3])+t*(wind?2:1)+Math.floor(t/2))%3
  function next(i:number,d:number){
    return [i,(i+d+3)%3,(i-d+3)%3].find(k=>b.left[k])??-1
  }
  const hot=next(start,dir),shift=Number(layout[4])===1?dir:-dir
  const pearl=next((hot+3+shift)%3,shift)
  const gem=b.collected||pearl===hot?-1:pearl
  const choices=b.left.map((hp,k)=>{
    if(!hp||b.end)return
    const link=next((k+dir+3)%3,dir)
    const damage=[0,0,0]
    damage[k]=Math.min(hp,b.weapon===0?4:2)
    if(link!==k)damage[link]=Math.min(b.left[link],b.weapon===0?Math.min(1,4-damage[k]):2)
    const shield=damage[hot]>0||k===gem&&damage[k]===hp
    return {link,damage,shield,take:k===gem}
  })
  return {hot,gem,dir,choices}
}
export function strike(b:Round,j:number):Round|undefined{
  if(!index(j,3)||b.end)return
  const a=targets(b).choices[j]
  if(!a)return
  const left=b.left.map((hp,k)=>hp-a.damage[k]),clear=!left.some(Boolean)
  const hearts=b.hearts-Number(!a.shield),won=clear&&b.phase===1&&hearts>0
  const shift=clear&&!b.phase&&hearts>0
  return {...b,chart:shift?b.second??b.chart:b.chart,steps:b.steps+1,phase:shift?1:b.phase,turn:shift?0:b.turn+1,hearts,
    pearls:b.pearls+Number(a.take),collected:!shift&&(b.collected||a.take),
    left:shift?level(b.second??b.chart,1):left,won,end:won||!hearts}
}
export function replay(c:number,w:number,line:string){
  if(!index(c,charts.length)||!index(w,2)||typeof line!=='string'||!/^[012]{0,12}$/.test(line))return
  let b:Round={chart:c,weapon:w,phase:0,turn:0,left:level(c,0),hearts:3,pearls:0,collected:false,steps:0,won:false,end:false}
  for(const k of line){
    const n=strike(b,Number(k))
    if(!n)return
    b=n
  }
  return b
}
export const pace=6
export const awards=(b:Round)=>[b.won,b.won&&b.hearts===3,b.won&&b.pearls===2&&b.steps<=pace]
export const rating=(b:Round)=>awards(b).filter(Boolean).length
const score=(b:Round)=>rating(b)*100-b.steps
export function personal(f:Festival,c:number,w:number){
  return replay(c,w,f.best[slot(c,w)])
}
export const doubleGold=(f:Festival,c:number)=>[0,1].every(w=>{const b=personal(f,c,w);return b&&rating(b)===3})
export const achieved=(f:Festival)=>charts.reduce((n,_,c)=>n+Number(doubleGold(f,c)),0)

export function compete(s:Game,a:Args){
  const t=s.voyage!,v=t.homeward,g=s.growth
  if(!v||!festivalOpen(v)||t.suspended||s.activity.issued||!['map','finish','shop'].includes(t.screen))return false
  const f=v.festival??=freshFestival(),r=f.run,k=a.action!,c=a.area!,n=Object.keys(a).length
  if(a.key==='start'){
    if(n!==4||!index(c,charts.length)||!index(k,2)||a.option!==s.day||r&&!replay(r.chart,r.weapon,r.line)?.end)return false
    const day=!s.dateHold&&chartFor(s.day)===c&&eligible(f,s.day)?s.day:''
    f.run={id:s.rev+1,day,chart:c,weapon:k,line:''}
    return true
  }
  if(a.key==='shoot'||a.key==='abandon'){
    if(!r||c!==r.id||r.line.length!==k||replay(r.chart,r.weapon,r.line)?.end)return false
    if(a.key==='abandon'){
      if(n!==3)return false
      delete f.run
      return true
    }
    if(n!==4||typeof a.option!=='string'||!/^[012]$/.test(a.option))return false
    const line=r.line+a.option,b=replay(r.chart,r.weapon,line)
    if(!b)return false
    r.line=line
    if(b.won){
      const top=personal(f,r.chart,r.weapon)
      if(!top||score(b)>score(top))f.best[slot(r.chart,r.weapon)]=line
      if(r.day&&canPay(f,r.day,r.weapon)){
        f.wins.push({day:r.day,weapon:r.weapon,line})
        g.shells+=purse
      }
    }
    return true
  }
  if(n!==2||!index(k,prices.length))return false
  const have=f.owned.includes(k)
  if(a.key==='buy'){
    if(have||g.shells<prices[k])return false
    g.shells-=prices[k];f.owned.push(k);f.wear=k
  }else if(a.key==='wear'&&have&&f.wear!==k)f.wear=k
  else if(a.key==='off'&&f.wear===k)delete f.wear
  else if(a.key==='refund'&&have){
    f.owned=f.owned.filter(x=>x!==k)
    if(f.wear===k)delete f.wear
    g.shells+=prices[k]
  }else return false
  return true
}

export function validFestival(s:Game){
  const v=s.voyage?.homeward,f=v?.festival
  if(f===undefined)return true
  if(!festivalOpen(v)||!object(f,['wins','best','run','owned','wear'])||
    !Array.isArray(f.wins)||f.wins.length>limit||!Array.isArray(f.owned)||f.owned.length>prices.length||
    new Set(f.owned).size!==f.owned.length||f.owned.some(n=>!index(n,prices.length))||
    f.wear!==undefined&&!f.owned.includes(f.wear)||!f.best||Array.isArray(f.best)||typeof f.best!=='object')return false
  for(const [key,line] of Object.entries(f.best)){
    const n=Number(key)
    if(!index(n,charts.length*2)||String(n)!==key||!replay(Math.floor(n/2),n%2,line)?.won)return false
  }
  const witnessed=(c:number,w:number,b?:Round)=>{
    const top=personal(f,c,w)
    return b?.won&&top?.won&&score(top)>=score(b)
  }
  let previous='',mask=0
  for(const p of f.wins){
    if(!object(p,['day','weapon','line'])||!validDate(p.day)||p.day<previous||!index(p.weapon,2))return false
    if(previous!==p.day)mask=0
    if(mask&(1<<p.weapon))return false
    previous=p.day;mask|=1<<p.weapon
    const c=chartFor(p.day)
    if(!witnessed(c,p.weapon,replay(c,p.weapon,p.line)))return false
  }
  const r=f.run
  if(r!==undefined){
    if(!object(r,['chart','day','weapon','line','id'])||!Number.isSafeInteger(r.id)||r.id<1||r.id>s.rev||
      r.day!==''&&(!validDate(r.day)||r.day<previous||chartFor(r.day)!==r.chart))return false
    const b=replay(r.chart,r.weapon,r.line)
    if(!b||r.id+b.steps>s.rev||b.won&&(!witnessed(r.chart,r.weapon,b)||r.day&&!paid(f,r.day,r.weapon)))return false
  }
  return true
}
