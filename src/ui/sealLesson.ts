import {rescueMethod,affinity,board,canLink,codeOf,familyId,fire,isBossPort,lee,sealProgress,source,surge,tow,type SeaBoard,type Crossing} from '../domain/homeward.ts'
import {method,prize,seals,type Seal} from '../domain/sigils.ts'
import type {Frame} from './model.ts'
import {type Paint,gold,ink,mint,paper,white} from './paint.ts'
import {artPart,panel,tablet} from './atelier.ts'
import {relic} from './tideArt.ts'
import {crystal,cells} from './tideFeedback.ts'
import {glow,flare} from './shine.ts'
import {crestWave} from './rigging.ts'
import {forecast} from './portGuide.ts'

export type Lesson={key:Seal;start:SeaBoard;f:number;tool:number;historic:boolean;j?:number;actual?:NonNullable<SeaBoard['rescue']>}
export const effectName=(i:number,k:Seal)=>k==='rush'?'满心胜':i===4?'断缆':'避风'
export const waveName=(k:Seal)=>k==='rush'?'一波合击':'二波合击'
export const lane=(b:SeaBoard,k:Seal,tool:number)=>k==='rush'?surge(b):b.i===4?tow(b):lee(b,tool)
export function goalFor(u:Frame,b:SeaBoard):Seal{
  return u.sealGoal??(b.wave||u.model.homeward.ports[b.i]?.rush?'rescue':'rush')
}
export function opportunity(b:SeaBoard,k:Seal){
  return !b.link&&b.step>0&&b.wave===Number(k==='rescue')&&lane(b,k,10)>=0
}

// Only a goal the player explicitly chose in the rehearsal can take
// precedence over the normal quick moves. Direct crystal taps stay legal.
export function trackingDuo(u:Frame,b:SeaBoard,tool:number){
  return !!(u.sealGoal&&!tool&&!u.challenge&&!u.tideTeam&&b.edition===33&&
    u.model.roster.length>1&&opportunity(b,u.sealGoal))
}

// Use an actual prefix when possible. A prior link cannot be undone in a replay.
// For that case sail a separate practice crossing with the same boss and legal moves.
export function lesson(m:Frame['model'],i:number,key:Seal,run?:Crossing):Lesson|undefined{
  if(!isBossPort(i)||m.roster.length<2)return
  const tool=m.skills.includes(14)?14:10
  if(!m.skills.includes(tool))return
  const crew=m.roster.map(x=>codeOf(x.id))
  function sample(start:SeaBoard,historic:boolean){
    if(!start.end&&opportunity(start,key)){
      const f=crew.find(n=>canLink(start,n))
      if(f!==undefined&&crew.includes(start.previous))return {key,start,f,tool,historic}
    }
  }
  if(run?.edition===33){
    // When a baton worked, let the player switch to a duo on that very turn.
    // Never rewind the cost of an earlier duo or infer a valid wind lane.
    const finish=board(i,run)
    const actual=key==='rescue'?finish?.rescue:undefined
    if(actual){
      const start=board(i,{...run,log:run.log.slice(0,(actual.step-1)*3)})
      const first=start&&sample(start,true)
      if(first)return {...first,actual,f:crew.includes(actual.f)&&canLink(first.start,actual.f)?actual.f:first.f}
    }
    if(finish)for(let n=3;n<=run.log.length;n+=3){
      const start=board(i,{...run,log:run.log.slice(0,n)})
      if(!start||start.link)break
      const a=sample(start,true)
      if(a)return a
    }
  }
  let b=source(i,0,33)
  while(!b.end){
    b=fire(b,crew[0],surge(b),0)
    const a=sample(b,false)
    if(a)return a
  }
}
export function tryHit(a:Lesson,j:number){
  if(!a.start.left[j]||!canLink(a.start,a.f))return
  const next=fire(a.start,a.f,j,a.tool)
  return {...sealProgress(next,a.key),next,hit:forecast(a.start,a.f,j,a.tool)}
}

export function practicePanel(p:Paint,u:Frame,w:number,h:number){
  const a=u.sealLesson!,{start:b,key,f,tool,j}=a,i=b.i,m=u.model
  if(h<290)return p.pane(0,0,h/290,w*290/h,290,()=>practicePanel(p,u,w*290/h,290))
  const side=h<530,W=Math.min(side?(w-14)/2:w-12,462),H=side?Math.min(h-8,336):502
  const dx=side?W+4:0,x=(w-dx)/2,L=x-W/2+14,B=W-28,Y=(h-H)/2
  const result=j===undefined?undefined:tryHit(a,j)
  const effect=effectName(i,key),shot=lane(b,key,tool)
  const previous=m.roster.find(v=>v.id===familyId(b.previous))!
  const ally=m.roster.find(v=>v.id===familyId(f))!
  const run=m.homeward.ports[i]?.run,retry=!!run&&!!board(i,run)?.end
  const label=a.historic?'本局第 '+(b.step+1)+' 招':'练习场'
  p.heading=label+'，试招不计分。'+waveName(key)+'，'+effect+'，'+method(prize(i,key))
  panel(p,L-14,Y,W+dx,H)
  if(a.actual){
    const old=a.actual,who=m.roster.find(q=>q.id===familyId(old.f))!
    const method=rescueMethod(old.tool)
    p.text(label,x-58,Y+27,16,paper,'center',B*.44)
    p.sprite(who.index,x+8,Y+43,32)
    p.text(method+effect,x+58,Y+28,15,mint,'center',B*.26)
    p.icon('check',x+105,Y+28,16,mint)
    p.heading+='，原来是'+who.name+method+effect+'成功'
  }else p.text('试招  ·  '+label,x,Y+29,20,gold)
  const half=(B-8)/2
  for(const [k,s] of seals.entries()){
    const selected=key===s,id=prize(i,s),l=L+k*(half+8),cx=l+half/2
    const name=method(id),reward=effectName(i,s)
    const y=Y+51+p.button('aimSeal-'+s,name+'，'+waveName(s)+'，'+reward,l,Y+51,half,76)
    tablet(p,l,y,half,76,selected?'#286968':'#193953',ink,selected?gold:'#578299',selected)
    relic(p,id,cx-24,y+23,34)
    p.text(name,cx+13,y+23,17,selected?gold:white)
    if(m.skills.includes(id))p.icon('check',l+half-14,y+13,16,mint)
    p.text(waveName(s)+' · '+reward,cx,y+55,14,paper,'center',half-6)
  }
  for(const [k,v] of [previous,ally].entries()){
    const at=x+(k?1:-1)*64
    p.sprite(v.index,at,Y+193,57)
    p.text(v.name,at,Y+204,13,paper,'center',78)
  }
  p.line([x-36,Y+165,x+36,Y+165],gold,2)
  glow(p,x,Y+165,32,gold,.5)
  relic(p,tool,x,Y+165,41)
  p.text('合击',x,Y+198,14,gold)
  const gap=(B+6)/3,row=Y+(side?(H-195)/2:225),center=x+dx
  for(let k=0;k<3;k++){
    const cx=L+dx+gap*(k+.5)-3,live=b.left[k]>0,target=k===shot,on=k===j
    const title=(['左','中','右'][k])+'晶石'+(target?'，'+(key==='rush'?'拦浪':effect):'')
    const y=row+(live?p.button('sealHit-'+k,title,cx-(gap-6)/2,row,gap-6,115):0)
    p.box(cx-(gap-6)/2,y,gap-6,115,13,on?'#225562':'#09233f',target?gold:on?mint:'#506480',target?2.3:1)
    if(!live){p.icon('check',cx,y+55,22,mint);continue}
    if(k===surge(b))crestWave(p,cx,y+61,37,p.time)
    if(target){
      p.line([cx-8,y+6,cx,y+12,cx+8,y+6],gold,2.5)
      if(key==='rescue')artPart(p,i===4?'boat':'shield',cx-19,y+22,22)
    }
    crystal(p,cx,y+41,21,affinity(b,k))
    const loss=result?.hit.damage[k]??0
    cells(p,cx,y+75,b.left[k],loss,!on,gap-10)
    if(loss){
      flare(p,cx+14,y+22,6,gold)
      p.text('−'+loss,cx,y+98,17,mint)
    }else if(target)p.text(key==='rush'?'拦浪':effect,cx,y+98,15,gold)
  }
  if(result){
    const ok=result.effect
    for(let k=0;k<3;k++)p.icon('heart',center-24+24*k,row+140,20,k<result.next.hearts?'#ff9393':'#52708d')
    const answer=result.earned?'试招达成 · '+method(prize(i,key)):
      key==='rush'?(ok?'合击 ✓   保持满心':'合击 ✓   还要补心'):ok?'合击'+effect+' ✓   还要赢':'没'+(i===4?'断开缆绳':'躲进风眼')+' · 再试'
    p.text(answer,center,row+173,17,ok?mint:gold)
    p.heading+='，'+answer
  }else{
    p.text('点晶石试合击',center,row+144,18,mint)
    p.text('试招不计分',center,row+174,14,paper)
  }
  p.pill('back','返回',L,Y+H-68,half,53,false,17)
  p.pill('trackSeal',retry?'再战 · '+method(prize(i,key)):'追这招',L+half+8,Y+H-68,half,53,true,17)
}
