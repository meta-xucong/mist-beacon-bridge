import {assignment,called,guided,isLead,meeting,navigator,type Charter} from './guides.ts'
import {knows,shapeWing,wing,type Wing} from './starBow.ts'
import {equipped,keyOf,pairName,validPair,validTraining,atSeaPath,type Pair,type Training} from './tandem.ts'
import {type Wild,type Visitor,isVisitor,validWild,bonded,wildKey} from './wild.ts'
import {readTool,method,linkEffect,seals,prize,islandSkills,knownSkills,type Link,type Seal} from './sigils.ts'
import type {Path,Fieldbook} from './footprints.ts'
import {fish,validDives,type Dive} from './shoals.ts'
import {freshSky,glide,validSky,type Sky} from './starlight.ts'
import type {Game,Args} from './model.ts'
import {family} from './content.ts'
import {goldGoal,trail,type Cove} from './cove.ts'

// Each stroke stores the family, line and relic. Everything on the results screen
// is derived by replay, including the tide on the second half of the boss fight.
export type Crossing={precision?:true;swell?:true;charter?:Charter;helm?:1|2|3;wing?:Wing;pair?:Pair;aid:number;friend?:Visitor;log:string;edition?:24|33}
// best carries the highest star count for unlocks. Never compare move counts across editions.
type Slot={rush?:Crossing;rescue?:Crossing;run?:Crossing;best?:Crossing;other?:Crossing;third?:Crossing;solo?:Crossing;bare?:Crossing;weave?:Crossing}
export const personalBest=(slot:Slot|undefined,edition:22|24|33)=>
  [slot?.best,slot?.other,slot?.third].find(r=>r&&(r.edition??22)===edition)
// Two sails per port, two colours per sailor. Preserve the first sailor's
// crossing separately: a faster team may later take over the harbour record.
type Lantern={i:number;f:number;run:Crossing}
type Banners={convoy?:Lantern[];ports:Record<number,Crossing>;crew:Record<number,{i:number;run:Crossing}>}
export type Homeward={banners?:Banners;festival?:import('./festival.ts').Festival;training?:Training;wild?:Wild;nets:[string,string];ports:Record<string,Slot>;dives?:Record<string,Dive>;sky?:Sky}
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
export const emptyRun=(v:Homeward&{wing?:Wing},trial=false,helper=v.wing):Crossing=>({aid:allies(v),log:'',edition:33,
  ...!trial&&helper?{wing:helper}:{},
  ...!trial&&equipped(v)?{pair:{...equipped(v)!}}:{},
  ...!trial&&v.wild?.active?{friend:v.wild.active}:{}})
export function previewRun(v:Homeward&{wing?:Wing},i:number,team:number[],trial=false,helper=v.wing,precision=true):Crossing{
  const row=v.ports[i]
  if(row?.run)return row.run
  const run=emptyRun(v,trial,helper),charter=assignment(i,team,!!row?.best,trial)
  if(!trial&&team.length>=3){run.swell=true;if(precision)run.precision=true}
  if(charter&&team.length){
    run.charter=charter
    run.helm=team.length>=3?3:team.length===2?2:1
  }
  return run
}
export const lastCaptain=(r:Crossing)=>r.charter==='local'&&r.log.length===6?+r.log[0]:Number(r.log.at(-3))
// Derived by replay, never persisted or accepted as part of an expedition.
export type RescueHit={step:number;f:number;j:number;tool:number}
export const rescueMethod=(tool:number)=>tool>=22?'接棒':tool>=10?'合击':''
export type SeaBoard={
  precision?:true
  backwash?:'open'|'rolling'|'spent'
  charter?:Charter
  rescue?:RescueHit
  // Revisited harbours supply the visible crest and return current each turn.
  // Ordinary crossings never read this field from a save or a command.
  flow?:{start:number;link:number;spin:number;second?:number}
  wing?:Wing;flew?:number;batonWave?:number;riposte?:true
  pair?:Pair;paired?:number;edition:22|24|33;friend?:Visitor;helped?:number;link?:Link;freed:boolean;i:number;aid:number;hearts:number;left:number[];wave:number;step:number;turn:number
  pearls:number;trained?:{f:number;tool:number};duet?:true;spent:boolean;ward:boolean;previous:number;last:number;end:boolean;won:boolean
}
const line=(i:number,wave:number)=>wave?[...hp[i]].reverse().map(n=>n+1):hp[i].slice()
export function source(i:number,aid:number,edition:22|24|33=24,friend?:Visitor,pair?:Pair):SeaBoard{
  return {...pair?{pair}:{},i,aid,edition,...friend?{friend}:{},freed:false,pearls:0,hearts:3,left:line(i,0),wave:0,step:0,turn:0,spent:false,ward:!!(aid&2),previous:-1,last:-1,end:false,won:false}
}
export function surge(b:SeaBoard){
  if(b.flow)return b.flow.start
  const row=tides[b.i],start=+row[b.turn%row.length]
  const dir=b.wave||b.i===9?-1:1
  return [0,1,2].map(k=>(3+(b.wave?2-start:start)+dir*k)%3).find(j=>b.left[j])??-1
}
export function affinity(b:SeaBoard,j:number){
  const rotate=[1,4,5,8,10].includes(b.i)?b.turn:0
  return (j+b.i+rotate+b.wave+(b.flow?.spin??0))%3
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
export const weaveGoal=(i:number)=>[0,7,8].includes(i)?'捞珠':[5,6,9].includes(i)?'合破':'换线'
// Two distinct actors, on successive moves of this actual rescue. No
// additional resource, multiplier, global score or extra turn.
export function woven(before:SeaBoard,first:SeaBoard,last:SeaBoard){
  if(before.edition!==33||isBossPort(before.i)||first.end||first.previous===last.previous||
    last.hearts!==3||first.step!==before.step+1||last.step!==first.step+1)return false
  const k=last.last,goal=weaveGoal(before.i)
  if(goal==='捞珠')return last.pearls>before.pearls
  return first.left[k]>0&&!last.left[k]&&(goal==='合破'?first.last===k:first.last!==k)
}
export function weaveAt(i:number,run:Crossing){
  if(isBossPort(i)||run.edition!==33||!board(i,run)?.won)return
  let first=board(i,{...run,log:''})!,before:SeaBoard|undefined
  for(let n=0;n<run.log.length;n+=3){
    const last=fire(first,+run.log[n],+run.log[n+1],readTool(run.log[n+2]))
    if(before&&woven(before,first,last))return {from:first.previous,to:last.previous,at:first.step-1}
    before=first;first=last
  }
}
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
// Wave and finish are independent. Pearls and speed belong to the stars only.
export function sealProgress(b:SeaBoard,k:Seal){
  const first=k==='rush',linked=b.link?.wave===(first?0:1)
  const effect=first?b.hearts===3:linked&&!!b.link?.precise
  return {linked,effect,earned:isBossPort(b.i)&&b.won&&linked&&effect}
}
export function drop(b:SeaBoard):Seal|undefined{
  return seals.find(k=>sealProgress(b,k).earned)
}
export function canLink(b:SeaBoard,f:number){
  if(b.charter==='local'&&b.step<=2)return false
  return b.edition===33&&!b.end&&!b.link&&b.previous>=0&&b.previous!==f
}
// The opening determines the next fork. The bosses move it to the instant
// the tide turns, before the tow / lee lane can disappear.
export function fork(b:SeaBoard){
  if(b.edition!==33||b.end||b.previous<0||b.batonWave===b.wave||b.turn!==(b.wave?0:1))return
  const hot=surge(b)
  const side=[tow(b),lee(b,0),pearlAt(b)].find(j=>j>=0)??
    [0,1,2].filter(j=>j!==hot&&b.left[j]).sort((a,c)=>b.left[c]-b.left[a]||Number(a===b.last)-Number(c===b.last))[0]
  if(side!==undefined)return {hot,side}
}
// Pick the side by what is actually on the water, never by a client-supplied bonus.
export function current(b:SeaBoard){
  if(b.edition!==33||b.end||b.previous<0||b.batonWave===b.wave)return
  const hot=surge(b),pearl=pearlAt(b),rope=tow(b),shelter=lee(b,0)
  const kind=rope>=0?'rope':shelter>=0?'lee':
    [1,6,9].includes(b.i)?'mirror':[2,7].includes(b.i)?'ice':[3,8,10].includes(b.i)?'wind':'hook'
  const live=[0,1,2].filter(j=>j!==hot&&b.left[j])
  const second=live.sort((x,y)=>b.left[y]-b.left[x]||Number(x===b.last)-Number(y===b.last))[0]??-1
  const side=rope>=0?rope:shelter>=0?shelter:pearl>=0?pearl:second
  return {hot,side,kind,name:({rope:'断缆',lee:'避风',mirror:'折光',ice:'破冰',wind:'借风',hook:pearl>=0?'钩珠':'回钩'})[kind]}
}
function legalFork(b:SeaBoard,f:number,j:number,tool:number){
  if(tool>=24){
    const tide=current(b)
    return !!tide&&f!==b.previous&&j===(tool===24?tide.hot:tide.side)
  }
  if(b.batonWave===b.wave)return false
  const pick=fork(b)
  return !!pick&&(tool===22?j===pick.hot&&f===b.previous:tool===23&&j===pick.side&&f!==b.previous)
}
export function aim(b:SeaBoard,f:number,j:number,tool:number){
  const hit=[0,0,0],danger=surge(b),hp=b.left[j],match=family(familyId(f)).element===essence[affinity(b,j)]
  const relay=b.previous>=0&&b.previous!==f,other=[(j+1)%3,(j+2)%3].find(n=>b.left[n])
  const gift=[j===danger,b.hearts<3&&match,!b.turn,hp>=4,relay,b.hearts<3&&j===danger,
    b.turn%2===1,j!==danger&&hp>=3,j===danger&&match,b.last===j][f]
  let heal=gift&&(f===1||f===5)||tool===6&&b.hearts<3||(tool===13||tool===17)&&b.hearts<3
  hit[j]=1+Number(match)+Number(!!(b.aid&1)&&!b.step)
  if(gift&&!(f===1||f===5||tool===6&&b.hearts<3)&&f!==7){
    if(f===8&&other!==undefined)hit[other]++
    else hit[j]++
  }
  if(b.flow){
    if(match&&(j===b.flow.link||j===b.flow.second))hit[danger]++
    if(relay&&match)hit[j]++
  }
  const combo=tool>=10&&tool<=21?linkEffect(tool,hit,j,danger,other,j===pearlAt(b),match):undefined
  const escort=tool===24,drift=tool===25?current(b):undefined
  if(escort){
    if(b.hearts<3)heal=true
    hit[j]+=b.ward?2:1
  }
  if(drift){
    // Echo through the spare mirror, shatter ice only on a break,
    // or send a gust around the whole board. A hook always catches the crest.
    if(drift.kind==='mirror'){
      hit[j]++
      const echo=[0,1,2].find(k=>k!==j&&k!==danger&&b.left[k])??danger
      hit[echo]+=Math.min(3,hit[j])
    }else if(drift.kind==='ice'){
      hit[j]+=hp>=4?3:1
      if(hit[j]>=hp)hit.forEach((_,k)=>{if(k!==j)hit[k]+=match?2:1})
    }else if(drift.kind==='wind'){
      hit.forEach((_,k)=>{if(k!==j)hit[k]+=(k===danger||match)?2:1})
    }else if(drift.kind==='hook'){
      hit[j]++
      hit[danger]+=j===pearlAt(b)?2:1
    }else hit[j]+=2 // The rope and sheltered lane resolve below, exactly once.
  }
  // Both routes are real actions, including the one-stroke harbour guest.
  const scout=meeting(b)&&navigator(b.i,f)
  if(scout)hit[danger]++
  const counter=!!b.riposte&&b.ward&&j!==danger&&!tool
  if(counter){
    hit[danger]++
    hit[j]+=match?2:1
  }
  const brace=tool===22,flank=tool===23
  if(brace){
    if(b.hearts<3)heal=true
    if(b.ward||hp>=4)hit[j]+=2
  }
  if(flank){
    hit[j]+=2
    // Follow the element to ricochet into the crest. Otherwise the boat
    // needs a saved shield, a helping hand or the second-wave terrain.
    if(match&&b.left[danger]<4)hit[danger]++
    else if(other!==undefined&&other!==danger)hit[other]++
  }
  if(tool===1)hit[j]+=2
  if(tool===2&&other!==undefined)hit[other]+=hit[j]
  if(tool===3)hit.forEach((_,n)=>hit[n]++)
  if(tool===4){
    hit[j]++
    if(other!==undefined)hit[other]++
  }
  if(tool>=7&&tool<=9){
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
  let trick=scout?'破浪':isLead(b,f)?'留盾':counter?'反击':drift?drift.name:escort?'护帆':combo||brace||flank?method(tool):tool>=7?'追浪':tool>=5?'护航':echo?'回弹':mirror?'折光':ice?'破冰':gust?'借风':cover?'护珠':''
  // A direct dive sends the rabbit to the wave. The whale only answers a
  // finishing blow with another live lane, never a spent or empty target.
  const companion=b.helped?undefined:b.friend
  const splash=companion===2&&diving&&hit[danger]<b.left[danger]
  if(splash)hit[danger]+=tool===20?3:1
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
  // A whale that would already sweep a lane has priority. A direct
  // finish by the relay may still unlock the sweep afterwards.
  const sweep=()=>{
    if(companion!==3||hit[j]<hp||!hit.some((n,k)=>k!==j&&n<b.left[k]))return false
    hit.forEach((_,k)=>{if(k!==j)hit[k]++})
    return true
  }
  const nativeCrest=sweep()
  // Apply once, after intrinsic bonuses have been capped. Preserve an unused
  // relay when the chosen lane would already break without it.
  const duo=!tool&&!b.paired&&b.pair&&b.previous===b.pair.lead&&f===b.pair.mate?b.pair:undefined
  let tandem=false
  if(duo){
    const add=(lane:number,n:number)=>{
      if(hit[lane]<b.left[lane]){hit[lane]+=n;tandem=true}
    }
    if(duo.mood==='brave')duo.path==='guard'?add(danger,2):add(j,3)
    else if(duo.path==='chase')hit.forEach((_,k)=>{if(k!==j)add(k,1)})
  }
  const crest=nativeCrest||tandem&&sweep()
  // One risk per voyage. Legacy crossings accept any change of hand.
  // A well-matched handoff can bank the existing shield for a side lane.
  const rolling=b.backwash==='rolling'&&b.hearts===3&&b.step>=3&&
    !tool&&j===danger&&hit[j]<hp
  const braced=!!(b.precision&&rolling&&relay&&match)
  const spill=rolling&&(!relay||!!b.precision&&!match)
  let missed=spill||!combo?.block&&!mirror&&!cover&&!hit[danger]&&!sheltered&&tool!==4&&tool!==5&&tool!==6&&!(gift&&f===7)
  if(duo?.mood==='kind'&&duo.path==='guard'&&(missed||!heal&&b.hearts<3)){
    tandem=true
    missed=false
    heal=b.hearts<3
  }
  if(duo&&tandem)trick=pairName(duo)
  const rescue=companion===1&&missed&&!b.ward
  // One real rescue OR a follow-up on a pearl, frozen on the first cast.
  // Consume neither on an overkill nor when an existing shield covers it.
  const wing=b.flew?undefined:b.wing
  const coverStar=wing?.art==='ward'&&missed&&!b.ward&&!rescue
  const flash=wing?.art==='bolt'&&j===pearlAt(b)&&hit[j]<hp
  if(coverStar){
    missed=false
    if(wing.level>=2&&b.hearts<3)heal=true
    if(wing.level===3)hit[danger]++
  }
  if(flash)hit[j]+=wing.level
  const damage=hit.map((n,k)=>Math.min(n,b.left[k]))
  const help=rescue||splash||crest?companion:undefined
  return {...braced?{brace:true}:{},...spill?{spill:true}:{},...coverStar||flash?{star:true}: {},...tandem?{tandem:true}:{},damage,gift,match,trick,release,sheltered,wind,ward:counter||b.ward&&missed,heal,hurt:missed&&!b.ward&&!rescue,...help?{help}:{}}
}
export function fire(b:SeaBoard,f:number,j:number,tool:number):SeaBoard{
  const a=aim(b,f,j,tool)
  const hearts=Math.min(3,b.hearts+Number(a.heal))-Number(a.hurt)
  const left=b.left.map((n,k)=>n-a.damage[k]),clear=!left.some(Boolean)
  const shift=clear&&isBossPort(b.i)&&!b.wave
  const won=clear&&!shift
  const base={...b}
  // Keep the actual cast, including indirect cable damage and a later wind
  // shelter. A successful duo takes precedence in the replay for this wave.
  if((a.release||a.sheltered)&&(!b.rescue||tool>=10&&tool<=21))
    base.rescue={step:b.step+1,f,j,tool}
  if(b.backwash&&b.backwash!=='spent'){
    base.backwash=a.brace||a.spill&&a.hurt?'spent':!shift&&!tool&&j===surge(b)?'rolling':'open'
  }
  if(tool===24)base.riposte=true
  else if(a.ward)delete base.riposte
  return {...base,...tool>=22?{batonWave:b.wave}:{},...a.star?{flew:b.step+1}:{},...a.tandem?{paired:b.step+1}:{},hearts,...a.help?{helped:b.step+1}:{},freed:b.freed||a.release,pearls:b.pearls+Number(j===pearlAt(b)),step:b.step+1,previous:f,last:shift?-1:j,turn:shift?0:b.turn+1,
    left:shift?line(b.i,1):left,wave:shift?1:b.wave,ward:!!a.brace||isLead(b,f)||tool===22||tool===24||b.ward&&!a.ward,
    ...(tool>=10&&tool<=21?{link:{tool,wave:b.wave,precise:b.i===4?a.release:b.i===10&&a.sheltered}}:{}),
    ...(tool>=5&&tool<=9?b.trained?{duet:true as const}:{trained:{f,tool}}:{}),
    spent:!shift&&(b.spent||tool>0&&tool<=4),won,end:won||!hearts}
}
// The first wave changes hands after the opening. A boss turns the
// wheel again on the exact stroke that starts the second wave.
export function changeWatch(b:SeaBoard,run:Crossing){
  return !!run.helm&&!b.end&&b.previous>=0&&(b.wave===0?b.turn===1:b.turn===0)
}
export function pilotTurn(b:SeaBoard,r?:Crossing){
  return r?.helm===3&&!b.end&&b.step===2
}
export function pilotAllowed(b:SeaBoard,r:Crossing|undefined,f:number){
  return !(b.charter==='local'&&!meeting(b)&&navigator(b.i,f))&&guided(b,f)&&(!pilotTurn(b,r)||f!==+r!.log[0]&&f!==+r!.log[3])
}
export function board(i:number,run:Crossing,owned?:Record<string,number>,total=24,book?:Fieldbook,allowed?:number[]):SeaBoard|undefined{
  if(!run||typeof run.log!=='string'||run.log.length>99||run.log.length%3||!/^(?:[0-9][0-2][0-9A-Lmnop])*$/.test(run.log))return
  if(run.edition!==undefined&&run.edition!==24&&run.edition!==33||!Number.isInteger(run.aid)||run.aid<0||run.aid>3)return
  if(run.helm!==undefined&&(run.edition!==33||![1,2,3].includes(run.helm)||owned&&Object.keys(owned).length<run.helm))return
  if(run.charter!==undefined&&(!run.helm||i<5||i>10||run.charter!=='local'&&run.charter!=='crew'))return
  if(run.friend!==undefined&&(!isVisitor(run.friend)||run.edition!==33))return
  if(run.pair!==undefined&&(run.edition!==33||!validPair(run.pair,owned)))return
  let b=source(i,run.aid,run.edition??22,run.friend,run.pair)
  if(run.swell!==undefined){
    if(run.swell!==true||run.edition!==33||run.log&&run.helm!==3)return
    b.backwash='open'
  }
  if(run.precision!==undefined){
    if(run.precision!==true||!run.swell||run.helm!==undefined&&run.helm!==3)return
    b.precision=true
  }
  if(run.charter)b.charter=run.charter
  if(run.wing!==undefined){
    if(run.edition!==33||!shapeWing(run.wing))return
    b.wing=run.wing
  }
  for(let k=0;k<run.log.length;k+=3){
    const f=+run.log[k],j=+run.log[k+1],tool=readTool(run.log[k+2])
    const change=changeWatch(b,run),deckhand=change&&run.helm===1&&!meeting(b)
    const visitor=called(b,f,tool)
    if(b.charter==='local'&&(meeting(b)?!visitor:navigator(i,f)))return
    if(change&&!deckhand&&f===b.previous||!pilotAllowed(b,run,f))return
    if(deckhand){
      const c=current(b)
      if(!c||f!==b.previous||!(tool===22&&j===c.hot||tool===23&&j===c.side))return
    }
    if(b.end||!b.left[j]||owned&&!visitor&&!Object.hasOwn(owned,familyId(f))||
      (tool>=22?!deckhand&&!legalFork(b,f,j,tool):
      tool>=10?!canLink(b,f)||!!allowed&&!allowed.includes(tool):
      tool>=5?!canTrain(b,f,tool,!owned||book?.tracks[familyId(f)]?.length===3)||
        run.pair?.mate===f&&run.pair.path!==branchKind(tool)||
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
  if(b.wing||b.pair||b.friend||b.link||!b.won||b.i<5||b.edition===22||b.hearts!==3||b.pearls!==pearlGoal(b))return false
  if(kind==='solo'&&!fast(b))return false
  for(let n=0;n<run.log.length;n+=3){
    if(/[mnop]/.test(run.log[n+2])||(kind==='solo'?run.log[n]!==run.log[0]:run.log[n+2]!=='0'))return false
  }
  return true
}
export function pennantCount(v:Homeward){
  return Object.values(v.ports).reduce((n,s)=>n+Number(!!s.solo)+Number(!!s.bare),0)
}
const shape=(o:object,keys:string[])=>!!o&&typeof o==='object'&&!Array.isArray(o)&&Object.keys(o).every(k=>keys.includes(k))
export function relayHits(log:string){
  const hits:{f:number;side:number}[]=[]
  for(let n=2;n<log.length;n+=3)if(log[n]==='o'||log[n]==='p')hits.push({f:+log[n-2],side:Number(log[n]==='p')})
  return hits
}
// Coprime strides visit every port / sailor combination before repeating.
// Only the most recent three real boats are displayed. No lifetime counter.
const colour=(i:number,f:number)=>(i+Math.floor(f/2))%2
const nextLamp=(prev?:Lantern)=>{
  const i=prev?(prev.i+5)%11:0,f=prev?(prev.f+3)%10:0
  return {i,f,side:colour(i,f)}
}
export function convoyGoal(v:Homeward,count:number){
  if(count===10&&havens.every((_,i)=>v.ports[i]?.best))return nextLamp(v.banners?.convoy?.at(-1))
}
function rememberSails(v:Homeward,i:number,run:Crossing,b:SeaBoard){
  for(const {f,side} of relayHits(run.log)){
    const book=v.banners??={ports:{},crew:{}}
    const k=i*2+side,best=book.ports[k]
    if(!best||score(b)>score(board(i,best)!))book.ports[k]={...run}
    book.crew[2*f+side]??={i,run:{...run}}
  }
}
function validBanners(v:Homeward,count:number,proof:(i:number,r:Crossing)=>SeaBoard|undefined){
  const book=v.banners
  if(book!==undefined&&(!shape(book,['ports','crew','convoy'])||!shape(book.ports,Array.from({length:22},(_,i)=>String(i)))||
    !shape(book.crew,Array.from({length:20},(_,i)=>String(i)))||!Object.keys(book.ports).length))return false
  const covers=(i:number,r:Crossing)=>{
    const hits=relayHits(r.log)
    if(!hits.length)return true
    const b=proof(i,r)
    return !!b&&hits.every(h=>{
      const top=book?.ports[i*2+h.side],own=book?.crew[2*h.f+h.side]
      const best=top&&proof(i,top)
      return !!own&&!!best&&score(best)>=score(b)
    })
  }
  if(book){
    if(book.convoy!==undefined){
      const rows=book.convoy
      if(!Array.isArray(rows)||!rows.length||rows.length>3||count!==10||!havens.every((_,i)=>v.ports[i]?.best))return false
      for(let n=0;n<rows.length;n++){
        const hit=rows[n],expect=nextLamp(rows[n-1])
        if(!shape(hit,['i','f','run'])||!Number.isInteger(hit.i)||hit.i<0||hit.i>10||
          !Number.isInteger(hit.f)||hit.f<0||hit.f>9||(n>0||rows.length<3)&&(expect.i!==hit.i||expect.f!==hit.f)||
          !proof(hit.i,hit.run)||!covers(hit.i,hit.run)||
          !relayHits(hit.run.log).some(h=>h.f===hit.f&&h.side===colour(hit.i,hit.f)))return false
      }
    }
    for(const [key,r] of Object.entries(book.ports)){
      const i=Math.floor(+key/2)
      if(!proof(i,r)||!relayHits(r.log).some(h=>h.side===+key%2)||!covers(i,r))return false
    }
    for(const [key,x] of Object.entries(book.crew)){
      if(!shape(x,['i','run'])||!Number.isInteger(x.i)||x.i<0||x.i>10||!proof(x.i,x.run)||
        !relayHits(x.run.log).some(h=>2*h.f+h.side===+key)||!covers(x.i,x.run))return false
    }
  }
  for(const [key,row] of Object.entries(v.ports)){
    const i=+key
    for(const r of Object.values(row))if(r&&/[op]/.test(r.log)&&(r!==row.run||board(i,r)?.won)&&!covers(i,r))return false
  }
  return true
}
export function expedition(s:Game,a:Args){
  const t=s.voyage!,i=a.area!,total=s.growth.clears.length,v=t.homeward??=emptyRoute()
  if(!['finish','map'].includes(t.screen)||t.suspended||s.activity.issued||
    !openPort(v,total,goldFleet(t.cove),i)||!shape(a,['area','key','option','action','family']))return false
  if(a.key==='haul'||a.key==='dive')return (i===1||i===3)&&fish(v,i===1?0:1,s.lap??1,a)
  const row=v.ports[i]??={}
  const trial=a.key==='trialCast'
  if(trial&&(!!row.run||i<5||!crowned(v)))return false
  const before=row.run??emptyRun(v,trial,wing(s))
  if(a.action!==before.log.length/3)return false
  if(a.key==='retry'){
    if(!row.run||a.family!==undefined||a.option!==undefined)return false
    delete row.run
    if(!row.best)delete v.ports[i]
    return true
  }
  const opening=a.key==='helmCast'||a.key==='crewCast'||a.key==='portCast'
  if(opening&&row.run)return false
  if(!trial&&!opening&&a.key!=='cast'||typeof a.family!=='string'||!/^F(0[1-9]|10)$/.test(a.family)||
     typeof a.option!=='string'||!/^([0-2])([0-9A-Lmnop])$/.test(a.option))return false
  const skill=readTool(a.option[1])
  if(skill>=5&&skill<10&&(atSeaPath(before.pair,codeOf(a.family),t.fieldbook?.paths[a.family])!==branchKind(skill)||s.growth.families[a.family]!==branchForm(skill)))return false
  const run:Crossing={...before,log:before.log+codeOf(a.family)+a.option}
  if(!row.run&&!trial&&(opening||t.coast70||t.coast71)){
    const team=Object.keys(s.growth.families).map(codeOf),count=team.length
    const modern=!!t.rivals||a.key==='portCast'
    const charter=modern&&assignment(i,team,!!row.best)
    if(charter)run.charter=charter
    run.helm=(modern||t.coast71||a.key==='crewCast')&&count>=3?3:count>1?2:1
    if((t.balance991||a.key==='portCast')&&run.helm===3)run.swell=true
    if((t.tactics992||a.key==='portCast')&&run.swell)run.precision=true
  }
  const next=board(i,run,s.growth.families,total,t.fieldbook,knownSkills(s))
  if(!next)return false
  row.run=run
  if(next.won){
    if(!row.weave&&weaveAt(i,run))row.weave={...run}
    const target=convoyGoal(v,Object.keys(s.growth.families).length)
    rememberSails(v,i,run,next)
    if(target?.i===i&&relayHits(run.log).some(h=>h.f===target.f&&h.side===target.side)){
      const train=v.banners!.convoy??=[]
      train.push({i,f:target.f,run:{...run}})
      if(train.length>3)train.shift()
    }
    if(next.pair&&next.paired)v.training!.pages[keyOf(next.pair)].memory??={i,run:{...run}}
    if(next.friend&&next.helped){
      const site=v.wild!.sites[next.friend]!
      site.photo??={i,run:{...run}}
    }
    const award=drop(next)
    if(award&&!row[award])row[award]={...run}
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
export const chartCount=(total:number)=>Math.min(12,Math.ceil(total/6)*3)
export function soar(s:Game,a:Args){
  const t=s.voyage!,total=s.growth.clears.length
  if(!total||!['finish','map'].includes(t.screen)||t.suspended||s.activity.issued)return false
  const v=t.homeward??=emptyRoute()
  if(a.key?.startsWith('twin-')){
    const i=a.key==='twin-open'?Number(a.option):a.area
    if(!Number.isInteger(i)||i!>=chartCount(total))return false
  }else if(pennantCount(v)!==12||!crowned(v))return false
  return glide(v.sky??=freshSky(),a)
}
export function validHomeward(s:Game){
  const t=s.voyage!,v=t.homeward,total=s.growth.clears.length
  if(v===undefined)return true
  if(!shape(v,['nets','ports','dives','sky','wild','training','festival','banners'])||!total||!Array.isArray(v.nets)||v.nets.length!==2||
    !shape(v.ports,havens.map((_,i)=>String(i))))return false
  for(const k of [0,1]){
    const net=v.nets[k]
    if(!['','1','12','123'].includes(net)||net&&!v.ports[1+2*k]?.best)return false
  }
  // Each award has a replayable witness. A witness can use an earlier reward,
  // but must never bootstrap its own skill or a circular pair of rewards.
  const available=knownSkills(s),unlocked=islandSkills(s),dependencies=new Map<number,number[]>()
  const depends=(id:number,b:SeaBoard)=>{
    dependencies.set(id,[...b.link?[b.link.tool]:[],...b.friend?[wildKey(b.friend)]:[]])
  }
  const readAt=(i:number,r:Crossing)=>{
    if(!r||!shape(r,['wing','aid','log','edition','friend','pair','helm','charter','swell','precision'])||![0,1,2,3].includes(r.aid)||r.aid&~allies(v)||!r.log||
      r.wing!==undefined&&!knows(s,r.wing)||r.friend!==undefined&&(!isVisitor(r.friend)||!bonded(v,r.friend)))return
    const b=board(i,r,s.growth.families,total,t.fieldbook,available)
    if(b?.pair){
      const page=v.training?.pages?.[keyOf(b.pair)]
      if(!page||b.won&&b.paired&&!page.memory)return
    }
    if(b?.won&&b.friend&&b.helped&&!v.wild?.sites[b.friend]?.photo)return
    return b
  }
  // A completed album can refer to the same witness several times. Cache
  // only within this single validation, keyed by port as well as run.
  const verified=new Map<number,Map<Crossing,SeaBoard>>()
  const proof=(i:number,r:Crossing)=>{
    let cache=verified.get(i)
    if(!cache)verified.set(i,cache=new Map())
    const hit=cache.get(r)
    if(hit)return hit
    const b=readAt(i,r),top=b&&personalBest(v.ports[i],b.edition)
    if(!b?.won||!top)return
    const best=cache.get(top)??readAt(i,top)
    if(!best?.won||score(best)<score(b))return
    cache.set(top,best);cache.set(r,b)
    return b
  }
  if(!validTraining(s,proof)||!validWild(v,total,s.lap??1,proof,depends))return false
  if(bonded(v,1))unlocked.push(wildKey(1))
  const gold=goldFleet(t.cove)
  for(const [id,slot] of Object.entries(v.ports)){
    const i=Number(id)
    if(!openPort(v,total,gold,i)||!shape(slot,['run','best','other','third','weave',...pennants,...seals])||!slot.run&&!slot.best)return false
    const read=(r:Crossing)=>readAt(i,r)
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
    if(slot.weave!==undefined&&(!proof(i,slot.weave)||!weaveAt(i,slot.weave)))return false
    for(const key of pennants){
      const record=slot[key]
      if(record===undefined)continue
      const trial=read(record)
      const same=personalBest(slot,record?.edition??22)
      if(!trial||!qualifies(key,record,trial)||!same||score(board(i,same)!)<score(trial))return false
    }
    for(const k of seals){
      const proof=slot[k]
      if(proof===undefined)continue
      const result=read(proof)
      if(!isBossPort(i)||!result||drop(result)!==k||!result.link)return false
      const top=personalBest(slot,result.edition)
      if(!top||score(board(i,top)!)<score(result))return false
      depends(prize(i,k),result)
    }
    const award=run&&drop(run)
    if(award&&!slot[award])return false
    const own=run&&personalBest(slot,run.edition)
    if(slot.run!==undefined&&!run||run?.won&&(!own||score(board(i,own)!)<score(run)))return false
  }
  while(dependencies.size){
    const before=dependencies.size
    for(const [id,required] of dependencies)if(required.every(k=>unlocked.includes(k))){
      unlocked.push(id)
      dependencies.delete(id)
    }
    if(before===dependencies.size)return false
  }
  const count=pennantCount(v),sky=v.sky
  if(total<6&&(!sky||Object.keys(v).some(k=>!['nets','ports','sky'].includes(k))||Object.keys(v.ports).length))return false
  if(sky!==undefined){
    if(!validSky(sky,s.rev))return false
    if(count!==12){
      if(!sky.twins||sky.at||sky.line||sky.log.length||sky.skin||sky.last||sky.from!==undefined)return false
      const opened=chartCount(total)
      if(sky.twins.at>=opened||Object.keys(sky.twins.log).some(k=>Number(k)>=opened))return false
    }
  }
  return (!count||crowned(v))&&validDives(v,s.rev)&&validBanners(v,Object.keys(s.growth.families).length,proof)
}
