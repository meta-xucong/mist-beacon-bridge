import {isLead,guided} from '../domain/guides.ts'
import {visitors} from '../domain/wild.ts'
import {readTool} from '../domain/sigils.ts'
import {current,fork,isBossPort} from '../domain/homeward.ts'
import {aim,board,pearlGoal,fast,fire,gearFor,goal,havens,openPort,pearlAt,source,stars,surge,tow,type Homeward,type SeaBoard,type Crossing} from '../domain/homeward.ts'

// Navigation suggests only a legal destination. Existing saves have no last-port timestamp.
export function nextPort(v:Homeward,total:number,gold:boolean){
  const ports=havens.map((_,i)=>i).filter(i=>openPort(v,total,gold,i))
  const pending=ports.find(i=>{const run=v.ports[i]?.run;return run&&!board(i,run)?.end})
  return pending??ports.find(i=>!v.ports[i]?.best)??
    ports.find(i=>i>=5&&stars(board(i,v.ports[i]!.best!)!)<3)
}

export function earned(b:SeaBoard){
  return [b.won,b.won&&b.hearts===3,b.won&&fast(b)]
}

export function forecast(b:SeaBoard,f:number,j:number,tool:number){
  const a=aim(b,f,j,tool)
  const total=a.damage.reduce((s,d)=>s+d,0)
  const pearl=j===pearlAt(b),hearts=Number(a.heal&&b.hearts<3)-Number(a.hurt)
  const parts=a.damage.map((n,k)=>n?['左','中','右'][k]+n:'').filter(Boolean)
  const label=((a.brace||tool===22||tool===24)&&!b.ward?'留盾，':'')+(a.spill?(a.hurt?b.precision?'回浪，找盾牌 ':'回浪，换人可挡 ':'回浪已挡 '):j===surge(b)?'拦浪 ':pearl?'捞珠 ':'')+parts.join('，')+
    (a.trick?'，'+a.trick:'')+(parts.length>1?'，共'+total:'')+(a.release?'，断缆拦浪':'')+(a.sheltered?'，避风':'')+(a.wind?'，顺风':'')+(a.ward?'，用盾':'')+(hearts>0?'，回一心':hearts<0?'，受击一心':a.heal?'，回春抵消受击':'')+(a.help?'，'+visitors[a.help-1]+'助战':'')
  const shields=a.brace||isLead(b,f)||tool===22||tool===24?Number(!b.ward):-Number(a.ward)||0
  return {...a,hearts,shields,pearl,total,label}
}

export function tideChoices(b:SeaBoard,lead:number,owned:number[]){
  const lanes=fork(b)
  if(!lanes||owned.length<2)return []
  const make=(f:number,j:number,tool:number)=>{
    const hit=forecast(b,f,j,tool)
    const value=(b.hearts+hit.hearts<=0?-100:0)+hit.total*5+hit.hearts*2-Number(hit.ward)
    return {f,j,tool,hit,value,id:['fork',b.i,b.step,lead,f,j,tool].join('-')}
  }
  const dives=owned.filter(f=>f!==b.previous).map(f=>make(f,lanes.side,23))
    .sort((a,c)=>c.value-a.value||a.f-c.f)
  // A manual crew choice is sticky, even if a different sailor hits harder.
  const dive=dives.find(d=>d.f===lead)??dives[0]
  return dive?[make(b.previous,lanes.hot,22),dive]:[]
}

// All replay data is reconstructed from committed moves. No additional save fields.
export function lastCast(i:number,run:Crossing){
  const {log}=run
  if(!log)return
  const before=board(i,{...run,log:log.slice(0,-3)})!
  const f=Number(log.at(-3)),j=Number(log.at(-2)),tool=readTool(log.at(-1)!)
  return {before,f,j,tool,...forecast(before,f,j,tool)}
}
export function spentTool(b:SeaBoard,log:string){
  if(b.spent)for(let n=log.length-1;n>=log.length-b.turn*3;n-=3)if(+log[n]&&+log[n]<5)return +log[n]
  return 0
}

// Search just this one move. The preceding turns and the active challenge are fixed.
export function example(i:number,run:Crossing,total:number,star:1|2,owned?:number[],challenge?:'solo'|'bare',playable=false){
  const final=board(i,run)
  const trial=playable&&!isBossPort(i)
  if(!final?.won||!trial&&earned(final)[star])return
  // The rerun uses the participants in this log, not pets acquired later.
  if(trial)owned=[...new Set(run.log.match(/.../g)!.map(code=>+code[0]))]
  const full=stars(final)===3
  const needPearl=star===2&&final.pearls<pearlGoal(final)
  let before=board(i,{...run,log:''})!,bestScore=0
  type Pick={f:number;target:number;tool:number;hit:ReturnType<typeof forecast>;after:SeaBoard}
  type Moment={before:SeaBoard;f:number;actual:Pick}
  type Review=Moment&{steps:number;alternative?:Pick;extra?:Moment;routes?:Pick[]}
  let best:Review|undefined,deadline:Review|undefined
  const moments:Review[]=[]
  for(let n=0;n<run.log.length;n+=3){
    const f=+run.log[n]
    const take=(target:number,tool:number,actor=f)=>({f:actor,target,tool,hit:forecast(before,actor,target,tool),after:fire(before,actor,target,tool)})
    const actual=take(+run.log[n+1],readTool(run.log[n+2]))
    if(trial)moments.push({before,f,actual,steps:final.step})
    if(star===2&&final.step>goal(i)){
      if(before.step+1===goal(i))deadline={before,f,actual,steps:final.step}
      else if(before.step===goal(i)&&deadline)deadline.extra={before,f,actual}
    }
    if(!best||star===1&&actual.hit.hurt&&!best.alternative)best={before,f,actual,steps:final.step}
    if(full){before=actual.after;continue}
    const actors=!owned||challenge==='solo'?[f]:owned.filter(k=>Number.isInteger(k)&&k>=0&&k<=9)
    const tools=before.spent||challenge==='bare'?[0]:[0,...gearFor(i).filter(t=>total>=6*t)]
    for(let j=0;j<3;j++)if(before.left[j])for(const tool of tools)for(const actor of actors){
      if((trial||run.helm)&&!board(i,{...run,log:run.log.slice(0,n)+actor+j+tool},undefined,total))continue
      const alt=take(j,tool,actor)
      if(!alt.after.hearts||!needPearl&&alt.after.hearts<actual.after.hearts||alt.after.pearls<actual.after.pearls)continue
      const gain=star===1?alt.after.hearts-actual.after.hearts:
        needPearl?alt.after.pearls-actual.after.pearls:alt.hit.total-actual.hit.total
      if(gain<=0)continue
      const finishes=alt.after.won&&earned(alt.after)[star]
      const value=Number(finishes)*10000+gain*100+Number(actor===f)+alt.hit.total+(tool===actual.tool?4:0)+Number(!alt.hit.ward)+(alt.after.hearts>=actual.after.hearts?30:0)
      if(value>bestScore){bestScore=value;best={before,f,actual,steps:final.step,alternative:alt}}
    }
    before=actual.after
  }
  if(!trial)return !best?.alternative&&deadline?.extra?deadline:best
  const focus=earned(final)[star]?undefined:best?.alternative?best:deadline??best
  // A missing star takes precedence. At three stars look for a real trade
  // across the whole log, with the crew that actually took part.
  const value=(a:Pick,p:Pick)=>{
    const heart=p.after.hearts-a.after.hearts,pearl=p.after.pearls-a.after.pearls
    const shield=Number(p.after.ward)-Number(a.after.ward)
    const hit=p.hit.total-a.hit.total
    const keep=Number(a.after.spent)-Number(p.after.spent)
    if(!p.after.hearts||a.after.won&&!p.after.won||p.after.won&&stars(p.after)<3)return -1
    const win=Number(p.after.won&&!a.after.won)
    if(!win&&Math.max(heart,pearl,shield,hit,keep)<=0)return -1
    const axes=[heart,pearl,shield,hit,keep].filter(Boolean).length
    return win*10000+Number(heart>=0)*1000+Number(axes>1)*200+
      Number(keep>=0)*100+Number(a.after.step>1)*45+
      Number(p.target!==a.target)*80+Math.max(0,pearl)*40+Math.max(0,shield)*25+
      Math.max(0,keep)*20+Math.max(0,hit)*5+Number(a.f!==p.f)
  }
  const choices=(r:Review)=>{
    const {before:b,actual:a}=r,all:Pick[]=[]
    // Replaying the prefix also enforces spent tools and cleared lanes.
    for(const f of owned!)for(const j of [0,1,2])for(const tool of [0,...challenge==='bare'?[]:gearFor(i)]){
      if(!b.left[j]||a.f===f&&a.target===j&&a.tool===tool)continue
      const log=run.log.slice(0,b.step*3)+f+j+tool
      const after=board(i,{...run,log},undefined,total)
      if(!after||!after.hearts||challenge==='solo'&&f!==a.f)continue
      const hit=forecast(b,f,j,tool)
      if(hit.damage.join()===a.hit.damage.join()&&a.after.hearts===after.hearts&&a.after.pearls===after.pearls&&a.after.ward===after.ward&&a.after.spent===after.spent)continue
      all.push({f,target:j,tool,hit,after})
    }
    const score=(p:Pick)=>Number(p.after.hearts>0)*10000+Number(p.after.hearts>=a.after.hearts)*300+
      (star===1?p.after.hearts*100:p.after.pearls*100)+p.hit.total*5+Number(p.f===a.f)*2-Number(!!p.tool)
    if(full){
      all.sort((p,q)=>value(a,q)-value(a,p)||score(q)-score(p))
      const routes=all.filter((p,i)=>all.findIndex(q=>p.target===q.target)===i)
      const first=routes[0],worth=first?value(a,first):-1
      return {...r,routes,alternative:worth<0?undefined:first,worth}
    }
    all.sort((a,b)=>score(b)-score(a))
    const routes:Pick[]=[]
    if(r.alternative)routes.push(r.alternative)
    for(const j of [0,1,2].filter(j=>j!==a.target).concat(a.target)){
      const other=all.find(p=>p.target===j)
      if(other&&!routes.some(p=>p.target===j))routes.push(other)
    }
    return {...r,routes,alternative:routes[0],worth:0}
  }
  if(full){
    // A dominated move can be explored manually, never suggested.
    return moments.map(choices).sort((a,b)=>b.worth-a.worth||
      b.routes.length-a.routes.length||b.before.step-a.before.step)[0]
  }
  if(focus){
    const focused=choices(focus)
    if(focused.routes.some(p=>p.target!==focused.actual.target)||focus.alternative)return focused
  }
  for(const r of moments){
    const picked=choices(r)
    if(picked.routes.some(p=>p.target!==r.actual.target))return picked
  }
  return choices(focus??moments[0])
}

// A shortcut is one explicit, fully previewed strike. It never spends an
// unselected tool, reorders the player's squad or searches future moves.
export function relayOptions(b:SeaBoard,lead:number,tool:number,owned:number[],challenge=false){
  // The tactical pair replaces the regular quick strikes for just this turn.
  // A player may still switch manually, or equip a relic to get tool assists.
  if(tool>=5||owned.length<2||!owned.includes(lead)||b.end||(!tool&&!challenge&&fork(b)))return []
  const hot=surge(b),pearl=pearlAt(b)
  const side=b.edition===33?[0,1,2].find(j=>b.left[j]&&j!==hot&&
    owned.some(f=>f!==lead&&aim(b,f,j,tool).trick)):undefined
  const other=tow(b)>=0?tow(b):pearl>=0?pearl:side??-1
  const targets=[hot,other].filter(j=>j>=0)
  return targets.flatMap(j=>{
    const choices=owned.map(f=>{
      const hit=forecast(b,f,j,tool)
      const score=hit.total+hit.hearts*12-Number(hit.ward)*6+Number(!!hit.trick)+Number(!!hit.brace&&!b.ward)*2
      return {f,hit,score}
    })
    const base=choices.find(c=>c.f===lead)!
    const best=choices.filter(c=>c.f!==lead&&c.hit.hearts>=0&&c.score>base.score)
      .sort((a,c)=>c.score-a.score||Number(c.f===b.previous)-Number(a.f===b.previous)||a.f-c.f)[0]
    if(!best)return []
    return [{...best,j,id:['assist',b.i,b.step,lead,tool,best.f,j].join('-')}]
  })
}
export function recentMate(log:string,lead:number,owned:number[]){
  for(let n=log.length-3;n>=0;n-=3)if(+log[n]!==lead&&owned.includes(+log[n]))return +log[n]
  return owned.find(f=>f!==lead)
}

export function counterLane(b:SeaBoard){
  if(!b.riposte||!b.ward||b.end)return -1
  const pearl=pearlAt(b),hot=surge(b)
  return pearl>=0&&pearl!==hot&&b.left[pearl]?pearl:b.left.findIndex((n,j)=>n>0&&j!==hot)
}

// Show one partner per lane. Manual picks win over the colour album.
// A suggestion never sacrifices the last heart to fill an empty stamp.
export function sailingChoices(b:SeaBoard,lead:number,owned:number[],v:Homeward,wish?:number){
  const lanes=current(b)
  if(!lanes)return []
  const hands=owned.filter(f=>f!==b.previous&&guided(b,f))
  if(!hands.length)return []
  return [lanes.hot,lanes.side].flatMap((j,side)=>{
    if(j<0)return []
    const tool=24+side,name=side?lanes.name:'护船'
    const options=hands.map(f=>{
      const hit=forecast(b,f,j,tool)
      const fresh=!v.banners?.crew[2*f+side],value=hit.total+hit.hearts*9-Number(hit.ward)*2
      return {f,j,tool,side,hit,value,name,fresh,id:['baton',b.i,b.step,lead,f,j,tool].join('-')}
    })
    // A pair of opposite colours can be collected across two boss waves.
    // Never use a hidden future move or change the party for a prediction.
    const chosen=options.find(x=>x.f===lead)??options.find(x=>x.f===wish&&b.hearts+x.hit.hearts>0)??
      options.sort((a,c)=>Number(c.hit.hearts>=0)-Number(a.hit.hearts>=0)||
        Number(c.fresh)-Number(a.fresh)||c.value-a.value||a.f-c.f)[0]
    const second=b.wave===1&&(b.i===4||b.i===10)
    const reply=second&&!side?counterLane(fire(b,chosen.f,j,tool)):-1
    const effect=reply>=0?'反击':second&&chosen.hit.release?'拦浪':second&&chosen.hit.sheltered?'避风':''
    return [{...chosen,reply,effect,second}]
  })
}
