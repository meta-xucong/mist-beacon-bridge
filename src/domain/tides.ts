import {embarkLeg,playAgain,validJournal,savedTint,type Journal} from './voyageReplay.ts'
import type {Game,Args} from './model.ts'
import {family} from './content.ts'
import {aim,codeOf,essence,familyId,fire,source,type SeaBoard} from './homeward.ts'

// Three goals for each rescued harbour. The tide moves only on a committed
// win. q binds a witness to its harbour as well as the layout being played.
export type TideRun={q:number;log:string;v?:60}
type Results={polish?:TideRun;hold?:number;live?:TideRun;last?:TideRun;best?:Record<number,TideRun>}
export type Trip={lap:number;path:TideRun[]}
type Orbit={start:number;crew:string;comet?:Trip}
export type Atlas={sprays?:Record<number,Trip>;whales?:Record<number,Trip>;escort?:number;orbit?:Orbit;lap:number;path:TideRun[];recent?:TideRun[];best?:Record<number,Trip>;wear?:number}
export type Tides={journal?:Journal;atlas?:Atlas;badge?:number;wake?:number;ports?:Record<number,Results>}
export type TideBoard=SeaBoard&{crown:number;broken:number;skipped:boolean;q:number;kind:number;star:number;hits:number;relay:boolean;pilots:number[]}
export const tideNames=['摘星','破晶','连击']
export const emblems=['森叶','月镜','熔火','星环']
export const ribbons=['流萤','月泉','火羽','极光']
// 0..296 are immutable V0.58 replays. New numbers interleave all ports.
// No stored clock, RNG state or independent editable win count.
const size=27,legacy=11*size
export const portOf=(q:number)=>q<legacy?Math.floor(q/size):(q-legacy)%11
const numberOf=(q:number)=>q<legacy?q%size:3+Math.floor((q-legacy)/11)
const kindOf=(q:number)=>(numberOf(q)+portOf(q))%3
export const tideId=(i:number,n:number)=>n<3?i*size+n:legacy+(n-3)*11+i
export function course(i:number,row?:Results):TideRun{
  if(row?.polish)return row.polish
  if(row?.live)return row.live
  if(row?.hold!==undefined)return {q:row.hold,log:''}
  let n=row?.last?numberOf(row.last.q)+1:0
  // A wrapped legacy book at 0 or 1 cannot be a player's first circuit.
  if(n&&n<3&&row?.best&&Object.keys(row.best).length===3)n+=size
  return {q:tideId(i,n),log:'',v:60}
}
// Integer shuffle for repeatable game layouts. The previous shot influences
// the next turn. On opening, adjacent blocks of 27 use disjoint wave lanes.
function draw(n:number){
  let x=(n>>>0)^Math.imul(Math.floor(n/4294967296),0x27d4eb2d)
  x=Math.imul(x^(x>>>16),0x7feb352d)
  x=Math.imul(x^(x>>>15),0x846ca68b)
  return (x^(x>>>16))>>>0
}
function longWind(b:TideBoard):TideBoard{
  const n=numberOf(b.q),block=Math.floor(n/size)
  const cast=b.step*64+(b.last+1)*11+b.previous+1
  const seed=draw(draw(b.q)+Math.imul(cast,7919)+b.wave)
  // Each position follows its own slope. A block adds one or two lanes,
  // so a copied 27-win chart never predicts the next opening.
  const slope=1+(1+draw(b.i*size+n%size)%999982)/999983
  const shift=Math.floor(block*slope)
  const j=b.step?seed%3:(b.i+n+Math.floor(n/9)%3+shift)%3
  const dir=1+((seed>>>5)&1),spin=(seed>>>6)%3
  const [start,link=-1,side]=[j,(j+dir)%3,(j+2*dir)%3].filter(k=>b.left[k])
  const dual=side!==undefined&&(seed>>>11)%3===0
  const star=side!==undefined&&(seed&16)?side:link
  return {...b,flow:{start,link,spin,...dual?{second:side}:{}},star}
}
function wind(b:TideBoard):TideBoard{
  if(b.end)return b
  if(b.q>=legacy)return longWind(b)
  const n=b.q%size,cycle=Math.floor(n/3),dir=(cycle+b.wave+b.turn+b.kind)%2?1:2
  const spin=(b.i+n+cycle+b.step+2*b.wave+(b.previous+1))%3
  const j=(b.i+n+Math.floor(cycle/3)+b.wave+2*b.turn+(b.last+1)*dir)%3
  const live=[j,(j+dir)%3,(j+dir*2)%3].filter(k=>b.left[k])
  const [start,link=-1,free=link]=live
  const star=(b.turn+cycle+b.i+b.previous+1)%2?free:link
  return {...b,flow:{start,link,spin},star}
}
export function startTide(q:number,edition:59|60=60):TideBoard{
  const i=portOf(q)
  return wind({...source(i,0,33),q,crown:edition===60?draw(q+139)%3:-1,broken:0,skipped:false,kind:kindOf(q),star:-1,hits:0,relay:false,pilots:[-1,-1,-1]})
}
// One calculation for preview, replay and result. Striking the crest banks a
// shield, a linked side returns damage to the crest. Count actual damage only.
export function stroke(b:TideBoard,f:number,j:number){
  const a=aim(b,f,j,0)
  const got=b.kind===0?j===b.star:b.kind===1?a.damage[j]===b.left[j]:a.damage.filter(Boolean).length>=2
  const after=fire(b,f,j,0)
  const pilots=b.pilots.slice()
  const join=a.match&&b.previous>=0&&b.previous!==f
  const flow=b.flow!
  const goals=[j===flow.start,a.match&&(j===flow.link||j===flow.second)&&!!a.damage[flow.start],join]
  for(let k=0;k<goals.length;k++)if(goals[k]&&pilots[k]<0)pilots[k]=f
  // All damage in one cast lands together. Check the old wave before
  // fire replaces the crystals on a two-wave boss. A joint clear is safe.
  const shift=after.wave!==b.wave
  const live=b.crown>=0&&!b.broken,clear=shift||after.won
  const shattered=live&&(clear||!after.left[b.crown])
  // A crown lights between turns. One-shot overkill cannot charge it.
  const skipped=shattered&&b.left[b.crown]!==1
  const early=shattered&&(!clear||skipped)
  const lit=live&&!shattered&&b.left[b.crown]>1&&after.left[b.crown]===1
  const next=wind({...b,...after,broken:early?after.step:b.broken,skipped:b.skipped||skipped,
    crown:shift&&b.crown>=0?(b.crown+1)%3:b.crown,ward:j===b.flow!.start||after.ward,hits:b.hits+Number(got),
    pilots,relay:b.relay||join})
  return {next,got,early,lit,closing:shattered&&!early,damage:a.damage,match:a.match,hearts:next.hearts-b.hearts,shield:+next.ward-Number(b.ward)}
}
export const grade=(b:TideBoard)=>!b.won?0:!b.hits?1:b.hits>1&&b.hearts===3&&b.relay&&!b.broken?3:2
export const points=(b:TideBoard)=>grade(b)*10000-b.step*100+b.hits
const object=(o:object,keys:string[])=>!!o&&typeof o==='object'&&!Array.isArray(o)&&Object.keys(o).every(k=>keys.includes(k))
const index=(k:number|undefined,n:number)=>Number.isInteger(k)&&k!>=0&&k!<n
export function tide(i:number,r:TideRun,owned?:Record<string,number>){
  if(!object(r,['q','log','v'])||r.v!==undefined&&r.v!==60||!index(i,11)||!index(r.q,Number.MAX_SAFE_INTEGER-11)||portOf(r.q)!==i||
    typeof r.log!=='string'||r.log.length>62||r.log.length%2||!/^(?:[0-9][0-2])*$/.test(r.log))return
  let b=startTide(r.q,r.v??59)
  for(let n=0;n<r.log.length;n+=2){
    const f=+r.log[n],j=+r.log[n+1]
    if(b.end||!b.left[j]||owned&&!Object.hasOwn(owned,familyId(f)))return
    b=stroke(b,f,j).next
  }
  return b
}
export function keepsakes(s:Game){
  const v=s.voyage,book=v?.tides,sea=v?.homeward
  const badges=emblems.map((_,i)=>{
    const tower=s.growth.clears.length>=(i+1)*6,port=!!sea?.ports[i]?.best
    const rainbow=Object.keys(v?.scales??{}).some(k=>k.startsWith(i+1+'-')&&k.endsWith('*'))
    const blue=!!sea?.banners?.ports[i*2],gold=!!sea?.banners?.ports[i*2+1]
    return {tower,port,rainbow,blue,gold,level:tower&&port?1+Number(rainbow&&blue&&gold):0}
  })
  const rows=Array.from({length:11},(_,i)=>{
    const row=book?.ports?.[i],r=course(i,row),kind=kindOf(r.q)
    const scores=tideNames.map((_,k)=>{
      const best=row?.best?.[k],b=best&&tide(i,best)
      return {grade:b?grade(b):0,step:b?.step??0}
    })
    return {i,open:!!sea?.ports[i]?.best,live:!!(row?.live||row?.polish),kind,scores}
  })
  const medals=rows.flatMap(r=>r.scores).filter(x=>x.grade),gold=medals.filter(x=>x.grade===3).length
  const visits=rows.filter(r=>r.scores.some(x=>x.grade)).length
  const unlock=Number(!!visits)+Number(visits===11)+Number(medals.length===33)+Number(gold===33)
  const badge=book?.badge??badges.findIndex(k=>k.level)
  const wake=book?.wake??(unlock-1)
  // Resume first. Then visit new harbours, collect missing seals and improve
  // low scores. At full gold the next best-time target is still playable.
  const rank=(r:typeof rows[number])=>r.live?-1000:r.scores.reduce((n,m)=>n+Number(!!m.grade)*100+m.grade*3,0)
  const open=rows.filter(r=>r.open)
  const next=open.sort((a,b)=>rank(a)-rank(b)||a.scores[a.kind].grade-b.scores[b.kind].grade||
    b.scores[b.kind].step-a.scores[a.kind].step||a.i-b.i)[0]
  const stars=gold===33?starMap(book?.atlas,book?.journal):undefined
  return {badges,badge,wake,rows,unlock,visits,count:medals.length,gold,next,stars}
}
export function rideTide(s:Game,a:Args){
  const t=s.voyage!,i=a.area!,book=t.tides??={}
  if(t.suspended||s.activity.issued||!['finish','map','shop'].includes(t.screen))return false
  if(typeof a.key==='string'&&a.key.startsWith('trip'))return playAgain(s,book,a)
  if(a.key==='badge'||a.key==='wake'){
    const c=keepsakes(s)
    if(!object(a,['area','key'])||!index(i,4)||(a.key==='badge'?!c.badges[i].level:i>=c.unlock)||book[a.key]===i)return false
    book[a.key]=i
    return true
  }
  if(a.key==='escort'){
    const atlas=book.atlas
    if(!atlas?.whales||!object(a,['key','area'])||!index(i,4)||i===atlas.escort||i<3&&!atlas.whales[i])return false
    atlas.escort=i
    return true
  }
  if(a.key==='constellation'){
    const atlas=book.atlas
    if(!atlas?.recent||!object(a,['key','area'])||!index(i,10)||i===(atlas.wear??8)||i<8&&!atlas.best?.[i])return false
    atlas.wear=i
    return true
  }
  if(t.screen==='shop'||!index(i,11)||!t.homeward?.ports[i]?.best)return false
  const rows=book.ports??={},row=rows[i]??={},r=course(i,row)
  if(a.key==='polish'){
    if(!index(a.attempt,Number.MAX_SAFE_INTEGER-11))return false
    const best=row.best?.[kindOf(a.attempt!)]
    const target=row.last?.q===a.attempt?row.last:best
    if(!object(a,['key','area','attempt','action'])||row.live||row.polish||row.hold!==undefined||
      !best||!target||target.q!==a.attempt||a.action!==target.log.length/2||grade(tide(i,best)!)===3)return false
    row.polish={q:target.q,log:'',v:60}
    return true
  }
  if(a.action!==r.log.length/2||a.attempt!==r.q)return false
  if(a.key==='leavePolish'){
    if(!row.polish||!object(a,['key','area','attempt','action']))return false
    delete row.polish
    return true
  }
  if(a.key==='reset'){
    if(!r.log||!object(a,['area','key','action','attempt']))return false
    if(row.polish){row.polish.log='';return true}
    if(!row.live)return false
    delete row.live
    if(!r.v)row.hold=r.q
    if(!row.last&&row.hold===undefined)delete rows[i]
    if(!Object.keys(rows).length)delete book.ports
    if(!Object.keys(book).length)delete t.tides
    return true
  }
  if(a.key!=='strike'||!object(a,['key','area','attempt','action','family','option'])||
     typeof a.family!=='string'||!/^F(0[1-9]|10)$/.test(a.family)||
     typeof a.option!=='string'||!/^[012]$/.test(a.option))return false
  const next={...r,log:r.log+codeOf(a.family)+a.option},b=tide(i,next,s.growth.families)
  if(!b)return false
  if(row.polish){
    // A retry is only a replacement for a missing gold. No extra harbour
    // win, fork, pearl or finisher can be added by the same witness.
    if(grade(b)===3){
      row.best![b.kind]=next
      if(row.last!.q===next.q)row.last={...next}
      delete row.polish
    }else row.polish=next
    return true
  }
  delete row.hold
  if(!b.won)row.live=next
  else{
    delete row.live
    recordLight(s,book,b,next)
    row.last=next
    const best=row.best??={},prev=best[b.kind]
    if(!prev||points(b)>points(tide(i,prev)!))best[b.kind]={...next}
  }
  return true
}
export function validTides(s:Game){
  const t=s.voyage!,book=t.tides
  if(book===undefined)return true
  if(book.journal!==undefined&&!book.atlas)return false
  if(!object(book,['ports','badge','wake','atlas','journal'])||!Object.keys(book).length)return false
  if(book.ports!==undefined){
    if(!object(book.ports,Array.from({length:11},(_,i)=>String(i)))||!Object.keys(book.ports).length)return false
    for(const [key,row] of Object.entries(book.ports)){
      const i=+key
      if(!t.homeward?.ports[i]?.best||!object(row,['live','last','best','hold','polish'])||!row.live&&!row.last&&row.hold===undefined)return false
      const read=(r:TideRun)=>r&&numberOf(r.q)<=s.rev+27?tide(i,r,s.growth.families):undefined
      const expected=()=>course(i,{last:row.last,best:row.best}).q
      const carried=(q:number)=>row.last&&row.last.q<legacy&&q===i*size+(row.last.q+1)%size
      if(row.hold!==undefined&&(row.live||row.last?.v||row.hold!==expected()&&!carried(row.hold)))return false
      if(row.polish!==undefined){
        if(!row.last||row.live||row.hold!==undefined||row.polish?.v!==60)return false
        const b=read(row.polish),best=b&&row.best?.[b.kind],prior=best&&read(best)
        if(!b||grade(b)===3||!prior?.won||grade(prior)===3||prior.q!==b.q&&row.last.q!==b.q)return false
      }
      if(row.live!==undefined){
        const b=read(row.live)
        if(!b||b.won||!b.step||row.last?.v&&!row.live.v||row.live.q!==expected()&&(row.live.v||!carried(row.live.q)))return false
      }
      if(row.last!==undefined){
        const b=read(row.last)
        if(!b?.won||!row.best||!object(row.best,['0','1','2']))return false
        const now=row.best[b.kind],top=now&&read(now)
        if(!top||points(top)<points(b))return false
        for(const [k,r] of Object.entries(row.best)){
          const v=read(r)
          if(!v?.won||v.kind!==+k||r.q>=legacy&&r.q>row.last.q||
            r.q===row.last.q&&(r.q>=legacy||r.v||row.last.v)&&(r.log!==row.last.log||r.v!==row.last.v))return false
        }
        // The first circuit cannot skip a target. A full book can wrap.
        const n=Object.keys(row.best).length
        if(n<3&&(row.last.q>=legacy||n!==row.last.q%size+1||Object.values(row.best).some(r=>r.q%size>=n)||
          now.v!==row.last.v||now.log!==row.last.log))return false
      }else if(row.best!==undefined)return false
    }
  }
  if(book.atlas!==undefined&&!validAtlas(s,book,book.atlas))return false
  const c=keepsakes(s)
  return (book.badge===undefined||index(book.badge,4)&&!!c.badges[book.badge].level)&&
    (book.wake===undefined||index(book.wake,c.unlock))
}

export const starNames=['飞鱼','海燕','弯月','风帆','灯塔','银鲸','双翼','北辰']
export const tasks=['挡浪','回流','接力']
export type Light={i:number;goal:number;pilot:number;finisher:number;gold:boolean;step:number;q:number}
export type Pattern={id:number;lights:Light[];golds:number;steps:number}
export type Gate={i:number;goal:number;shape:number}
// A route is defined by the three forks, not by the names of the ports.
// Both forks advance. Their destinations change with the voyage and branch.
function forks(lap:number,leg:number,mask:number):Gate[]{
  const base=[0,5,4][leg],count=[4,5,2][leg]
  const offset=(lap+mask+leg)%count
  const skip=1+draw(lap*32+mask*4+leg)%(count-1)
  const port=(n:number)=>leg===2?(n?10:4):base+n
  return [{i:port(offset),goal:0,shape:mask},
    {i:port((offset+skip)%count),goal:1+((lap+leg+mask)%2),shape:mask|(1<<leg)}]
}
export function pattern(lap:number,path:TideRun[],owned?:Game['growth']['families']):Pattern|undefined{
  const lights:Light[]=[]
  let id=0,golds=0,steps=0
  for(const r of path){
    if(!r)return
    const i=portOf(r.q),gate=forks(lap,lights.length,id).find(x=>x.i===i)
    if(!gate)return
    const b=tide(i,r,owned)
    if(!b?.won||b.pilots[gate.goal]<0)return
    const gold=grade(b)===3
    lights.push({i,goal:gate.goal,pilot:b.pilots[gate.goal],finisher:b.previous,gold,step:b.step,q:r.q})
    steps+=b.step
    golds+=Number(gold)
    id=gate.shape
  }
  return {id,lights,golds,steps}
}
// The eighth discovery freezes a roster, never a clock. Every owned pet
// can land a final hit. There is no compulsory party or victory condition.
export function chasers(o:Orbit,lap:number){
  const team=o.crew.split('').map(Number)
  const first=team.splice((lap-o.start)%team.length,1)[0]
  const second=team.splice(draw(lap)%team.length,1)[0]
  return [first,second,team.length?team[draw(lap+19)%team.length]:first]
}
function chased(o:Orbit,lap:number,p:Pattern){
  return lap>=o.start&&chasers(o,lap).every((f,k)=>f===p.lights[k].finisher)
}
export const whaleNames=['风鲸','镜鲸','双子鲸']
export const pace=[3,3,4,4,7,4,5,5,5,6,9]
export function sailors(log:string){
  return [...new Set(log.split('').filter((_,n)=>!(n%2)).map(Number))]
}
export function trick(kind:number,i:number,log:string){
  if(!log)return false
  if(kind===0)return log.length/2<=pace[i]
  if(kind===1)return log[0]===log.at(-2)
  return sailors(log).length===2
}
// A pearl belongs to a lit fork. The old voyage can be finished, but a
// historical port can never be cashed in for one of the new pearls.
export function hunt(lap:number,path:TideRun[],p:Pattern){
  if(lap<1)return
  const kind=(lap-1)%3
  const pearls=path.map((r,n)=>r.v&&trick(kind,p.lights[n].i,r.log)?1+Number(p.lights[n].gold):0)
  const count=pearls.filter(Boolean).length,golds=pearls.filter(v=>v===2).length
  const level=golds===3?3:count===3?2:count>=2?1:0
  const colors=p.lights.map(l=>essence.indexOf(family(familyId(l.finisher)).element))
  const rainbow=count===3&&new Set(colors).size===3
  return {kind,pearls,count,golds,level,steps:p.steps,lap,colors,rainbow}
}
export type Hunt=NonNullable<ReturnType<typeof hunt>>
function surpass(a:Hunt,b:Hunt){
  return a.level!==b.level?a.level>b.level:a.golds!==b.golds?a.golds>b.golds:a.count!==b.count?a.count>b.count:a.steps<b.steps
}
const result=(v:Trip)=>hunt(v.lap,v.path,pattern(v.lap,v.path)!)
const bestHunt=(v:Trip)=>result(v)!
function starMap(a?:Atlas,j?:Journal){
  const lap=a?.lap??0,route=pattern(lap,a?.path??[])!
  const recent=a?.recent?pattern(lap-1,a.recent):undefined
  const best=starNames.map((_,k)=>{
    const trip=a?.best?.[k]
    return trip&&pattern(trip.lap,trip.path)
  })
  const wear=a?.wear??8
  const gates=forks(lap,route.lights.length,route.id)
  const o=a?.orbit,chase=o&&chasers(o,lap)
  const comet=o?.comet&&chasers(o,o.comet.lap)
  const race=hunt(lap,a?.path??[],route)
  const caught=recent&&hunt(lap-1,a!.recent!,recent)
  const whales=whaleNames.map((_,k)=>{const v=a?.whales?.[k];return v&&bestHunt(v)})
  const sprays=whaleNames.map((_,k)=>{const v=a?.sprays?.[k];return v&&bestHunt(v).colors})
  const saved=j?.useTint?savedTint(j):undefined
  if(saved)sprays[saved.kind]=saved.colors
  const escort=a?.escort??whales.findIndex(v=>v)
  return {race,caught,whales,sprays,escort,lap,route,gates,recent,best,wear,worn:wear===8?recent:best[wear],chase,comet,
    justWon:!!o?.comet&&o.comet.lap===lap-1}
}
const better=(a:Pattern,b:Pattern)=>a.golds!==b.golds?a.golds>b.golds:a.steps<b.steps
function recordLight(s:Game,book:Tides,b:TideBoard,run:TideRun){
  if(!book.atlas&&(!book.ports?.[b.i].best||keepsakes(s).gold!==33))return
  const a:Atlas=book.atlas??{lap:0,path:[]}
  const path=[...a.path,{...run}],now=pattern(a.lap,path)
  if(!now)return
  book.atlas=a
  embarkLeg(s,book,a,path)
  if(path.length<3){a.path=path;return}
  const best=a.best??={},old=best[now.id]
  if(!old||better(now,pattern(old.lap,old.path)!))best[now.id]={lap:a.lap,path:path.map(r=>({...r}))}
  if(a.orbit){
    if(chased(a.orbit,a.lap,now))a.orbit.comet={lap:a.lap,path:path.map(r=>({...r}))}
  }else if(Object.keys(best).length===8){
    a.orbit={start:a.lap+1,crew:Object.keys(s.growth.families).map(codeOf).sort().join('')}
  }
  const prize=hunt(a.lap,path,now)
  if(prize?.level){
    const records=a.whales??={},prior=records[prize.kind]
    if(prize.rainbow){
      const sprays=a.sprays??={}
      sprays[prize.kind]={lap:a.lap,path:path.map(r=>({...r}))}
    }
    if(!prior||surpass(prize,bestHunt(prior))){
      records[prize.kind]={lap:a.lap,path:path.map(r=>({...r}))}
      if(a.escort===undefined)a.escort=prize.kind
    }
  }
  a.recent=path
  a.lap++
  a.path=[]
}
// Rebuild every retained light. Never accept a supplied colour, score,
// completion flag or medal. No growth of the proof list after 8 patterns and 3 whales and their latest coloured sprays.
function validAtlas(s:Game,book:Tides,a:Atlas){
  if(!object(a,['lap','path','best','recent','wear','orbit','whales','escort','sprays'])||!index(a.lap,s.rev+1)||!Array.isArray(a.path)||a.path.length>2)return false
  const ports=book.ports
  if(!ports||Object.keys(ports).length!==11||Object.values(ports).some(row=>!row.best||
    Object.keys(row.best).length!==3||Object.values(row.best).some(r=>grade(tide(portOf(r.q),r)!)!==3)))return false
  // Each group contributed one win per finished trip. A port may also
  // have brought in one in-flight legacy run, never a chain of them.
  for(const [leg,group] of [[0,1,2,3],[5,6,7,8,9],[4,10]].entries()){
    const capacity=group.reduce((sum,i)=>sum+Math.max(1,numberOf(ports[i].last!.q)-1),0)
    if(capacity<a.lap+Number(leg<a.path.length))return false
  }
  if(a.lap===0)return a.sprays===undefined&&a.whales===undefined&&a.escort===undefined&&a.orbit===undefined&&!!a.path.length&&a.best===undefined&&a.wear===undefined&&a.recent===undefined&&
    !!pattern(0,a.path,s.growth.families)&&(book.journal===undefined||validJournal(book.journal,a,s.growth.families,[]))&&inOrder([{lap:0,path:a.path}])
  if(!a.best||!object(a.best,starNames.map((_,k)=>String(k)))||!Array.isArray(a.recent)||a.recent.length!==3||
    a.wear!==undefined&&(!index(a.wear,10)||a.wear<8&&!a.best[a.wear]))return false
  const latest=pattern(a.lap-1,a.recent,s.growth.families)
  if(!latest||!a.best[latest.id]||!pattern(a.lap,a.path,s.growth.families))return false
  const trips:Trip[]=[]
  for(const [id,v] of Object.entries(a.best)){
    if(!object(v,['lap','path'])||!index(v.lap,a.lap)||!Array.isArray(v.path)||v.path.length!==3)return false
    const top=pattern(v.lap,v.path,s.growth.families)
    if(!top||top.id!==+id||top.id===latest.id&&better(latest,top))return false
    if(v.lap===a.lap-1){
      if(v.path.some((r,j)=>r.q!==a.recent![j].q||r.log!==a.recent![j].log||r.v!==a.recent![j].v))return false
    }else trips.push(v)
  }
  trips.push({lap:a.lap-1,path:a.recent})
  if(Object.keys(a.best).length===8){
    const o=a.orbit
    if(!o||!object(o,['start','crew','comet'])||!index(o.start,a.lap+1)||o.start<8||
      typeof o.crew!=='string'||!/^\d{2,10}$/.test(o.crew)||o.crew.split('').some((f,k)=>
        k>0&&o.crew[k-1]>=f||!Object.hasOwn(s.growth.families,familyId(+f))))return false
    const v=o.comet
    if(v!==undefined){
      if(!object(v,['lap','path'])||!index(v.lap,a.lap)||!Array.isArray(v.path)||v.path.length!==3)return false
      const p=pattern(v.lap,v.path,s.growth.families)
      if(!p||!chased(o,v.lap,p)||better(p,pattern(a.best[p.id].lap,a.best[p.id].path)!))return false
      const existing=trips.find(t=>t.lap===v.lap)
      if(!existing)trips.push(v)
      else if(v.path.some((r,k)=>r.q!==existing.path[k].q||r.log!==existing.path[k].log||r.v!==existing.path[k].v))return false
    }
    if(chased(o,a.lap-1,latest)&&v?.lap!==a.lap-1)return false
  }else if(a.orbit!==undefined)return false
  if(a.whales===undefined){
    if(a.escort!==undefined||a.sprays!==undefined)return false
  }else if(!a.whales||!index(a.escort,4)||a.escort!==3&&!a.whales[a.escort!])return false
  for(const set of [a.whales,a.sprays]){
    if(set===undefined)continue
    if(!object(set,['0','1','2'])||!Object.keys(set).length)return false
    for(const [k,v] of Object.entries(set)){
      if(!object(v,['lap','path'])||!index(v.lap,a.lap)||!Array.isArray(v.path)||v.path.length!==3)return false
      const p=pattern(v.lap,v.path,s.growth.families),best=p&&a.best[p.id]
      if(!p||!best||better(p,pattern(best.lap,best.path)!))return false
      const prize=hunt(v.lap,v.path,p)
      if(!prize?.level||prize.kind!==+k||set===a.sprays&&!prize.rainbow)return false
      const saved=trips.find(t=>t.lap===v.lap)
      if(!saved)trips.push(v)
      else if(v.path.some((r,j)=>r.q!==saved.path[j].q||r.log!==saved.path[j].log||r.v!==saved.path[j].v))return false
    }
  }
  if(book.journal!==undefined&&!validJournal(book.journal,a,s.growth.families,trips))return false
  for(const t of trips){
    const prize=result(t)
    if(!prize?.level)continue
    const top=a.whales?.[prize.kind]
    if(!top||surpass(prize,bestHunt(top)))return false
    if(prize.rainbow&&(a.sprays?.[prize.kind]?.lap??-1)<t.lap)return false
  }
  return inOrder([...trips,{lap:a.lap,path:a.path}])
  function inOrder(list:Trip[]){
    let prior=-1
    const last:number[]=[]
    for(const trip of list.sort((x,y)=>x.lap-y.lap)){
      if(trip.lap<=prior)return false
      prior=trip.lap
      for(const r of trip.path){
        const i=portOf(r.q),row=ports![i],won=row.last!,best=row.best![kindOf(r.q)]
        if(last[i]!==undefined&&(r.q<=last[i]||r.q<legacy)||r.q>won.q||
          r.q===won.q&&(r.log!==won.log||r.v!==won.v)||r.q>=legacy&&r.q===best.q&&(r.log!==best.log||r.v!==best.v)||
          points(tide(i,r)!)>points(tide(i,best)!))return false
        last[i]=r.q
      }
    }
    return true
  }
}
