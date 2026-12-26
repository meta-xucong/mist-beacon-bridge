import type {Path,Fieldbook} from './footprints.ts'
import {fish,validDives,type Dive} from './shoals.ts'
import {freshSky,glide,validSky,type Sky} from './starlight.ts'
import type {Game,Args} from './model.ts'
import {family} from './content.ts'
import {goldGoal,trail,type Cove} from './cove.ts'

// Each stroke stores the family, line and relic. Everything on the results screen
// is derived by replay, including the tide on the second half of the boss fight.
export type Crossing={aid:number;log:string;edition?:24|33}
// best carries the highest star count for unlocks. Never compare move counts across editions.
type Slot={run?:Crossing;best?:Crossing;other?:Crossing;third?:Crossing;solo?:Crossing;bare?:Crossing}
export const personalBest=(slot:Slot|undefined,edition:22|24|33)=>
  [slot?.best,slot?.other,slot?.third].find(r=>r&&(r.edition??22)===edition)
export type Homeward={nets:[string,string];ports:Record<string,Slot>;dives?:Record<string,Dive>;sky?:Sky}
export const emptyRoute=():Homeward=>({nets:['',''],ports:{}})
export const havens=['榕桥救艇','月镜渡船','炉心破冰','引星回港','吞潮鳐','回旋浪','双月潮','碎冰雨','星环流','倒影湾','风眼之巅']
export const tools=['榕根锤','映月镜','引火灯','织星网']
export const helpers=['折叶鼬','背灯兽']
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
export const emptyRun=(v:Homeward):Crossing=>({aid:allies(v),log:'',edition:33})
export type SeaBoard={
  edition:22|24|33;freed:boolean;i:number;aid:number;hearts:number;left:number[];wave:number;step:number;turn:number
  pearls:number;trained?:{f:number;tool:number};duet?:true;spent:boolean;ward:boolean;previous:number;last:number;end:boolean;won:boolean
}
const line=(i:number,wave:number)=>wave?[...hp[i]].reverse().map(n=>n+1):hp[i].slice()
export function source(i:number,aid:number,edition:22|24|33=24):SeaBoard{
  return {i,aid,edition,freed:false,pearls:0,hearts:3,left:line(i,0),wave:0,step:0,turn:0,spent:false,ward:!!(aid&2),previous:-1,last:-1,end:false,won:false}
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
export const pearlGoal=(b:SeaBoard)=>b.i===0&&b.edition===33?1:catchGoal(b.i)
export function pearlAt(b:SeaBoard){
  if(b.end||b.pearls>=pearlGoal(b))return -1
  const main=surge(b),dir=(b.i+b.step+b.wave)%2?1:2
  return [(main+dir)%3,(main+3-dir)%3].find(j=>b.left[j])??-1
}
export const fast=(b:SeaBoard)=>b.step<=goal(b.i)&&b.pearls===pearlGoal(b)
export const stars=(b:SeaBoard)=>b.won?1+Number(b.hearts===3)+Number(fast(b)):0
export const crowned=(v:Homeward)=>[5,6,7,8,9,10].every(i=>{
  const r=v.ports[i]?.best
  return r&&stars(board(i,r)!)===3
})
export const score=(b:SeaBoard)=>stars(b)*100-b.step
// Preview and resolution share the same damage distribution. A wave can be
// stopped by a splash, even when the targeted crystal isn't the dangerous one.
// In the ray's undertow one cable is towing the boat. A direct hit or
// splash unhooks it once. The boat then collides with the incoming wave.
export function tow(b:SeaBoard){
  if(b.edition===22||b.i!==4||!b.wave||b.freed||b.end)return -1
  const hot=surge(b)
  return [(hot+1)%3,(hot+2)%3].find(k=>b.left[k])??-1
}
export function lee(b:SeaBoard,tool:number){
  if(b.edition===22||b.i!==10||!b.wave||b.end||b.turn%2&&tool!==3)return -1
  const pearl=pearlAt(b),hot=surge(b)
  if(pearl>=0)return pearl
  // Even with the two pearls already secured, the lee remains a tactical lane.
  return [1,2].map(d=>(hot+d)%3).find(j=>b.left[j]>0)??-1
}
// Values 1..4 are relics. Values 5..9 record the branch, form and direction
// at the time of the shot, so retraining never changes an old crossing.
export function power(path:Path|undefined,form:number){
  return !path||form<2?0:path==='guard'?form+3:form+5
}
export function rebounds(b:SeaBoard,j:number,tool:number){
  const sides=[(j+1)%3,(j+2)%3].filter(k=>b.left[k])
  return !sides.length?[j]:tool===7?sides.slice(0,1):sides
}
export const branchKind=(n:number)=>n>=7?'chase':'guard'
export const branchForm=(n:number)=>n===5||n===7?2:3
export function canTrain(b:SeaBoard,f:number,tool:number,stamped:boolean){
  return b.edition===33&&!b.end&&tool>=5&&!b.duet&&(!b.trained||
    stamped&&b.trained.f!==f&&branchKind(b.trained.tool)!==branchKind(tool))
}
export function aim(b:SeaBoard,f:number,j:number,tool:number){
  const hit=[0,0,0],danger=surge(b),hp=b.left[j],match=family(familyId(f)).element===essence[affinity(b,j)]
  const relay=b.previous>=0&&b.previous!==f,other=[(j+1)%3,(j+2)%3].find(n=>b.left[n])
  const gift=[j===danger,b.hearts<3&&match,!b.turn,hp>=4,relay,b.hearts<3&&j===danger,
    b.turn%2===1,j!==danger&&hp>=3,j===danger&&match,b.last===j][f]
  const heal=gift&&(f===1||f===5)||tool===6&&b.hearts<3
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
  if(tool>=7){
    const to=rebounds(b,j,tool)[Number(tool===9)]
    if(to!==undefined)hit[to]+=tool===7?1:2
  }
  // A pearl only responds to a direct hit. The harbour hammer sends
  // its echo back to the crest. A change of sailor can cover the same lane.
  const diving=b.edition===33&&j===pearlAt(b)
  const echo=diving&&b.i===0&&(tool===1||relay)
  if(echo)hit[danger]+=tool===1?2:1
  const relief=b.edition===33&&relay&&!tool
  const mirror=relief&&[1,6,9].includes(b.i)&&match&&j!==danger
  const ice=relief&&(b.i===2||b.i===7)&&hp>=4
  const gust=relief&&(b.i===3||b.i===8)&&b.last>=0&&j!==danger&&j!==b.last
  if(gust)hit[danger]++
  const cover=relief&&diving&&(b.i===5||b.i===10)&&match
  if(ice)hit[j]++
  const trick=tool>=7?'追浪':tool>=5?'护航':echo?'回弹':mirror?'折光':ice?'破冰':gust?'借风':cover?'护珠':''
  const rope=tow(b),release=rope>=0&&hit[rope]>0
  if(release)hit[danger]+=2
  const sheltered=lee(b,tool)===j
  if(sheltered)hit[j]++
  // Escort only augments a weak, unassisted block, or the last isolated cable.
  // No bonus to a strong opening, no phantom pearl from a splash.
  const boost=b.edition!==22&&b.i>=4&&j===danger&&(
    other===undefined?2:isBossPort(b.i)&&b.turn>=2&&!tool&&hit[j]===1?1:0)||0
  const wind=Math.min(boost,Math.max(0,hp-hit[j]))
  hit[j]+=wind
  const missed=!mirror&&!cover&&!hit[danger]&&!sheltered&&tool!==4&&tool!==5&&tool!==6&&!(gift&&f===7)
  const damage=hit.map((n,k)=>Math.min(n,b.left[k]))
  return {damage,gift,match,trick,release,sheltered,wind,ward:b.ward&&missed,heal,hurt:missed&&!b.ward}
}
export function fire(b:SeaBoard,f:number,j:number,tool:number):SeaBoard{
  const a=aim(b,f,j,tool)
  const hearts=Math.min(3,b.hearts+Number(a.heal))-Number(a.hurt)
  const left=b.left.map((n,k)=>n-a.damage[k]),clear=!left.some(Boolean)
  const shift=clear&&isBossPort(b.i)&&!b.wave
  const won=clear&&!shift
  return {...b,hearts,freed:b.freed||a.release,pearls:b.pearls+Number(j===pearlAt(b)),step:b.step+1,previous:f,last:shift?-1:j,turn:shift?0:b.turn+1,
    left:shift?line(b.i,1):left,wave:shift?1:b.wave,ward:b.ward&&!a.ward,
    ...(tool>=5?b.trained?{duet:true as const}:{trained:{f,tool}}:{}),
    spent:!shift&&(b.spent||tool>0&&tool<=4),won,end:won||!hearts}
}
export function board(i:number,run:Crossing,owned?:Record<string,number>,total=24,book?:Fieldbook):SeaBoard|undefined{
  if(!run||typeof run.log!=='string'||run.log.length>99||run.log.length%3||!/^(?:[0-9][0-2][0-9])*$/.test(run.log))return
  if(run.edition!==undefined&&run.edition!==24&&run.edition!==33||!Number.isInteger(run.aid)||run.aid<0||run.aid>3)return
  let b=source(i,run.aid,run.edition??22)
  for(let k=0;k<run.log.length;k+=3){
    const f=+run.log[k],j=+run.log[k+1],tool=+run.log[k+2]
    if(b.end||!b.left[j]||owned&&!Object.hasOwn(owned,familyId(f))||
      (tool>=5?!canTrain(b,f,tool,!owned||book?.tracks[familyId(f)]?.length===3)||
        owned&&(!(owned[familyId(f)]>=branchForm(tool))||!book?.paths[familyId(f)])||
        tool===9&&rebounds(b,j,tool).length<2:
        tool&&(b.spent||!gearFor(i).includes(tool)||total<6*tool)))return
    b=fire(b,f,j,tool)
  }
  return b
}
// Championship pennants are witnessed by complete, replayable official logs.
// No declared score or simulated prefix enters the record.
export const pennants=['solo','bare'] as const
export type Pennant=typeof pennants[number]
// Results, practice and navigation must agree on the same run, even with a legacy crown.
export function trialBest(slot:Slot|undefined,kind?:Pennant){
  return (kind&&slot?.[kind])??personalBest(slot,slot?.run?.edition??(slot?.run?22:33))??slot?.best
}
export function qualifies(kind:Pennant,run:Crossing,b:SeaBoard){
  if(!b.won||b.i<5||b.edition===22||b.hearts!==3||b.pearls!==pearlGoal(b))return false
  if(kind==='solo'&&!fast(b))return false
  for(let n=0;n<run.log.length;n+=3){
    if(kind==='solo'?run.log[n]!==run.log[0]:run.log[n+2]!=='0')return false
  }
  return true
}
export function pennantCount(v:Homeward){
  return Object.values(v.ports).reduce((n,s)=>n+Number(!!s.solo)+Number(!!s.bare),0)
}
const shape=(o:object,keys:string[])=>!!o&&typeof o==='object'&&!Array.isArray(o)&&Object.keys(o).every(k=>keys.includes(k))
export function expedition(s:Game,a:Args){
  const t=s.voyage!,i=a.area!,total=s.growth.clears.length,v=t.homeward??=emptyRoute()
  if(!['finish','map'].includes(t.screen)||t.suspended||s.activity.issued||
    !openPort(v,total,goldFleet(t.cove),i)||!shape(a,['area','key','option','action','family']))return false
  if(a.key==='haul'||a.key==='dive')return (i===1||i===3)&&fish(v,i===1?0:1,s.lap??1,a)
  const row=v.ports[i]??={}
  const before=row.run??emptyRun(v)
  if(a.action!==before.log.length/3)return false
  if(a.key==='retry'){
    if(!row.run||a.family!==undefined||a.option!==undefined)return false
    delete row.run
    if(!row.best)delete v.ports[i]
    return true
  }
  if(a.key!=='cast'||typeof a.family!=='string'||!/^F(0[1-9]|10)$/.test(a.family)||
     typeof a.option!=='string'||!/^([0-2])([0-9])$/.test(a.option))return false
  const skill=Number(a.option[1])
  if(skill>=5&&(t.fieldbook?.paths[a.family]!==branchKind(skill)||s.growth.families[a.family]!==branchForm(skill)))return false
  const run={...before,log:before.log+codeOf(a.family)+a.option}
  const next=board(i,run,s.growth.families,total,t.fieldbook)
  if(!next)return false
  row.run=run
  if(next.won){
    if(i>=5&&crowned(v))for(const kind of pennants){
      const prior=row[kind]
      if(qualifies(kind,run,next)&&(!prior||prior.edition!==run.edition||prior.log.length>run.log.length))row[kind]={...run}
    }
    const same=personalBest(row,next.edition)
    if(!same||score(next)>score(board(i,same)!)){
      // Across releases, only stars determine progression. Keep the most
      // recent ruleset on ties, but compare speed only within an edition.
      const list=[row.best,row.other,row.third].filter((r):r is Crossing=>!!r&&r!==same)
      list.push({...run})
      list.sort((a,b)=>stars(board(i,b)!)-stars(board(i,a)!)||(b.edition??22)-(a.edition??22))
      row.best=list[0]
      if(list[1])row.other=list[1]
      if(list[2])row.third=list[2]
    }
  }
  return true
}
export function soar(s:Game,a:Args){
  const t=s.voyage!,v=t.homeward
  if(!v||!['finish','map'].includes(t.screen)||t.suspended||s.activity.issued||pennantCount(v)!==12||!crowned(v))return false
  return glide(v.sky??=freshSky(),a)
}
export function validHomeward(s:Game){
  const t=s.voyage!,v=t.homeward,total=s.growth.clears.length
  if(v===undefined)return true
  if(!shape(v,['nets','ports','dives','sky'])||total<6||!Array.isArray(v.nets)||v.nets.length!==2||
    !shape(v.ports,havens.map((_,i)=>String(i))))return false
  for(const k of [0,1]){
    const net=v.nets[k]
    if(!['','1','12','123'].includes(net)||net&&!v.ports[1+2*k]?.best)return false
  }
  const gold=goldFleet(t.cove)
  for(const [id,slot] of Object.entries(v.ports)){
    const i=Number(id)
    if(!openPort(v,total,gold,i)||!shape(slot,['run','best','other','third',...pennants])||!slot.run&&!slot.best)return false
    const read=(r:Crossing)=>r&&shape(r,['aid','log','edition'])&&[0,1,2,3].includes(r.aid)&&
      !(r.aid&~allies(v))&&r.log?board(i,r,s.growth.families,total,t.fieldbook):undefined
    const run=read(slot.run!)
    const editions=new Set<number>()
    let prior:SeaBoard|undefined
    for(const entry of [slot.best,slot.other,slot.third]){
      if(entry===undefined){prior=undefined;continue}
      const b=read(entry)
      if(!b?.won||editions.has(b.edition)||!prior&&editions.size||
        prior&&(stars(b)>stars(prior)||stars(b)===stars(prior)&&b.edition>prior.edition))return false
      editions.add(b.edition)
      prior=b
    }
    if(slot.other&&!slot.best||slot.third&&!slot.other)return false
    for(const key of pennants){
      const record=slot[key]
      if(record===undefined)continue
      const trial=read(record)
      const same=personalBest(slot,record?.edition??22)
      if(!trial||!qualifies(key,record,trial)||!same||score(board(i,same)!)<score(trial))return false
    }
    const own=run&&personalBest(slot,run.edition)
    if(slot.run!==undefined&&!run||run?.won&&(!own||score(board(i,own)!)<score(run)))return false
  }
  const count=pennantCount(v)
  return (!count||crowned(v))&&validDives(v,s.rev)&&(v.sky===undefined||count===12&&validSky(v.sky,s.rev))
}
