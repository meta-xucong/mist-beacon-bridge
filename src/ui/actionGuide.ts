import {skills,type Preview} from '../domain/actionPreview.ts'
import {labels,talents} from '../domain/reef.ts'
import type {Skill} from '../domain/content.ts'
import type {Frame} from './model.ts'
import {fullMist,remaining,strokesToWave} from './mist.ts'
import {verbs} from './errands.ts'
import {Paint,gold,mint,paper,white,ink} from './paint.ts'
import {tablet,artPart,panel} from './atelier.ts'
import {emblem} from './emblem.ts'
import {glow} from './shine.ts'
import {cloud} from './weather.ts'
import {flameSlot} from './rigging.ts'

type View=Frame['model']
const rose='#ff9e94'
export const jobWord=(id:string,skill:Skill)=>verbs[id]?.[skills.indexOf(skill)]??'大招'
export function focusMove(u:Frame){
  if(u.panel!=='play')return
  const key=u.pressed||u.hover
  const skill=key==='brace'?'guard':key.endsWith('-rope')?key.slice(0,-5):key
  const id=u.castingMate?.id.slice('quickCrew-'.length)
  const moves=id?u.model.swaps[u.model.party.findIndex(a=>a.id===id)]:u.model.options
  return moves?.find(o=>o.skill===skill)
}
export function strain(object?:string,restore=false){
  return object==='bridge'?(restore?'拉正绞盘':'绞盘会歪'):object==='anchor'?(restore?'拉正锚扣':'锚扣会松'):(restore?'拉回船':'船会偏航')
}
export function stepName(m:View){
  const r=m.reef!,z=r.current!
  if(r.ready)return r.ready==='anchor'?'扣紧锚':r.ready==='bridge'?'放下桥':'放船过桥'
  if(z.drift)return strain(r.object,true)
  if(r.object==='ferry')return !z.route?'选航线':r.heavy?'保护油艇':'接船过桥'
  if(r.object==='bridge')return r.heavy?'截浪护桥':'拉动绞盘'
  if(r.heavy&&!z.post)return '挡浪稳桩'
  return z.bolts<2?'拉紧绳扣':m.energy===2?'大招拉桩':'蓄力拉桩'
}
export function moveName(m:View,id:Skill){
  const r=m.reef
  if(m.work)return jobWord(m.job!.id,id)
  if(!r)return id==='light'?'轻击':id==='burst'?'大招':m.guard.shield?'守击':'连守无盾'
  if(r.current&&r.object==='ferry'&&!r.current.route)return id==='burst'?'抢渡':'护送'
  if(r.current?.drift){
    if(id==='light')return strain(r.object,true)
    if(id==='burst'&&r.moves.burst.target==='anchor')return '拉回稳桩'
  }
  if(id==='guard')return r.hunt&&r.heavy?'挡浪反击':'挡浪'
  if(id==='burst'&&r.current&&m.energy===2)return r.current.drift?'牵回':r.heavy?'破浪':r.object==='anchor'?'拉桩':r.object==='bridge'?'拉闸':'推船'
  return id==='burst'?m.player.burst:talents[m.player.id]?.[0]??'轻击'
}
export const shift=(n:number)=>n<0?'−'+-n:n>0?'+'+n:'不变'
export const costName=(m:View)=>m.duel?(m.pending?'接上题':m.reply?m.reply.again?'追击':'拆招':m.round===2?'接棒':'一题连招'):m.reef?.finisher?'满能量':m.reef?'剩 '+m.reef.left+' 招':m.echo&&!m.pending?'剩 1 招':m.pending?'接上题':m.sea&&m.paired?'1题2招':'先答题'
// Use the committed actor and stroke, even after a swap or a reload. Securing
// a hook can change the last turn's HP again, so it has its own receipt.
export function lastCrossing(m:Pick<View,'lastMoves'|'maxHp'>){
  const last=m.lastMoves.at(-1)
  if(!last?.rescue||last.secured)return
  const hp=last.health-(m.lastMoves.at(-2)?.health??m.maxHp)
  const effect=last.exposed?'可'+labels[last.exposed]:last.rescue.event||(last.skill==='guard'?'原地防守':'等浪')
  return {actor:last.active,icon:skills.indexOf(last.skill),hp,effect}
}
export function eventName(m:View,o:Preview){
  const z=o.rescue,r=m.reef
  if(!o.health)return '体力耗尽'
  if(r?.current&&z){
    if(z.drift)return strain(r.object)
    if(z.event==='拉回')return strain(r.object,true)
    if(o.object)return '可'+labels[o.object]
    if(z.event==='推木')return '两船同行'
    if(z.route==='fast'&&!r.current.route)return '客船先走'
    if(z.event)return z.event
    if(strokesToWave(m)){
      if(o.energy>m.energy)return '蓄力 +1'
      if(o.skill==='guard'&&o.health>=m.hp)return '挡住浪'
      return '浪来还差 '+strokesToWave(m)
    }
    return o.health===m.hp?'原地防守':'原地不动'
  }
  if(o.work&&m.work){
    if(o.work.done)return '任务完成'
    if(o.work.lights!==undefined)return o.work.lights!==m.work.lights?'点亮一颗星':o.energy>m.energy?'蓄力 +1':'这颗已亮'
    if(o.work.at<m.work.at)return '重接步骤'
    return o.work.at>m.work.at?'完成一步':'未推进'
  }
  if(o.missed)return '会错过信物'
  if(o.locks)return '机关开启'
  if(o.duet?.combo)return o.duet.label+'合击'
  if(o.duet&&o.duet.broken&&!m.duet?.broken&&o.object)return o.duet.label+' · '+labels[o.object]
  if(o.partner)return '小艇跟上'
  if(o.object)return '可'+labels[o.object]
  if(o.held)return '星弓出击'
  if(!o.fog)return '雾散了'
  if(o.task&&!m.achieved)return '目标达成'
  if(o.skill==='guard'&&!m.guard.shield)return '连续守击无盾'
  const gain=o.energy-m.energy
  if(gain>0)return '蓄力 +'+gain
  return o.link||(!o.hit?'安全':o.health>=m.hp?'挡住了':'消雾')
}

export function losesFireBoat(m:View,o:Preview){
  if(m.duet&&m.sea&&(!o.fog||o.held)&&o.health)return !o.duet?.escorted
  return o.skill==='burst'&&m.area===2&&m.boss&&!!m.sea&&!m.sea.fired&&!m.sea.used&&m.fog*2>m.stage.initialFog
}
export function describeMove(m:View,o:Preview){
  const hp=o.health-m.hp,delta=m.fog-o.fog
  const goal=losesFireBoat(m,o)?'，小艇会掉队':m.work?'':o.rescue?'，修桥 '+shift(fullMist-remaining(m.reef!.done,o.rescue)-bridgeDone(m)):'，消雾 '+delta
  const trick=m.tricks[m.player.id]
  return [moveName(m,o.skill)+(trick?.skill===o.skill?'，'+trick.name:''),costName(m),eventName(m,o)+goal+(o.held?'，星弓 '+o.held:''),'体力'+shift(hp),'蓄力'+o.energy+'/2'].join('，')
}
export const bridgeDone=(m:View)=>fullMist-remaining(m.reef!.done,m.reef!.current!)

// The tab is a view of a frozen, real decision. No sample button has a game command id.
export function compareMoves(p:Paint,u:Frame,w:number,h:number){
  const m=u.model,r=m.reef,opt=m.options.find(o=>o.skill===u.focus)??m.options[0]
  const W=Math.min(432,w-16),L=(w-W)/2,c=w/2,T=(h-502)/2,x=L+15,b=W-30
  panel(p,L,T,W,502)
  if(!opt){p.pill('back','返回',x,T+420,b,52,true);return}
  const change=opt.health-m.hp,task=m.work,crane=r?.current
  const spell=skills.indexOf(opt.skill),act=eventName(m,opt)
  const skill=moveName(m,opt.skill)
  p.heading='试招，不扣回合。'+describeMove(m,opt)
  p.text('试招',c-39,T+31,23,gold)
  p.text('不花回合',c+35,T+32,14,mint)
  const t=u.reduced?1:Math.min(1,Math.max(0,(Date.now()-(u.demoAt??u.since))/490))
  const k=1-(1-t)**3,mid=T+109
  tablet(p,x,T+57,b,126,'#13465d','#07283f','#639ba1')
  const hx=x+b*.19,ex=x+b*.81
  glow(p,hx,mid,46,mint,.43)
  p.sprite(m.player.index,hx+Math.sin(t*Math.PI)*8,mid+36,76)
  glow(p,ex,mid,42,gold,.35)
  if(task){
    emblem(p,m.player.id,spell,ex,mid+23,52)
    if(opt.work!.done)p.icon('check',ex+23,mid+14,20,mint)
  }
  else if(crane)artPart(p,r!.object==='ferry'?'boat':r!.object==='bridge'?'bridge':'anchor',ex,mid,55)
  else cloud(p,ex,mid,33)
  const dst=opt.skill==='guard'?hx+30:ex-29
  const a=hx+30+(dst-hx-30)*k
  p.line([hx+28,mid,ex-34,mid],'#69a4ab',2)
  p.icon('go',c,mid,20,gold)
  if(t<1)emblem(p,m.player.id,spell,a,mid+16-23*Math.sin(t*Math.PI),36)
  p.text(skill,c,mid-25,17,white,'center',b*.4)
  const tint=opt.missed||opt.rescue?.drift||!opt.health?rose:gold
  p.text(change?'体力 '+shift(change):'不掉血',hx,mid+54,15,change<0?rose:mint,'center',b*.35)
  p.text(act,ex,mid+54,15,tint,'center',b*.36)
  const row=(j:number,label:string,before:number,after:number,max:number,color:string)=>{
    const y=T+209+j*40,left=x+48,width=b-137
    p.text(label,x+1,y,14,white,'left',45)
    p.box(left,y-6,width,12,6,'#041e34','#527887')
    const n=Math.round((after-before)*k)+before
    if(n)p.box(left,y-6,width*n/max,12,6,color)
    if(after!==before)p.line([left+width*before/max,y-9,left+width*before/max,y+9],paper,1.7)
    p.text(String(before),x+b-61,y,16,paper)
    p.icon('go',x+b-38,y,16,'#86b8cf')
    p.text(String(after),x+b-15,y,18,j===1&&after<before?rose:color)
  }
  if(task?.lights!==undefined)row(0,'星光',task.lights,opt.work!.lights!,3,gold)
  else if(task)row(0,'步骤',task.at,opt.work!.at,task.path.length,gold)
  else if(crane)row(0,'修桥',bridgeDone(m),fullMist-remaining(r!.done,opt.rescue!),fullMist,gold)
  else row(0,'雾',m.fog,opt.fog,m.stage.initialFog,'#d5afff')
  row(1,'体力',m.hp,opt.health,m.maxHp,mint)
  row(2,'蓄力',m.energy,opt.energy,2,gold)
  if(r){
    for(let i=0;i<2;i++)flameSlot(p,c-82+i*24,T+324,i<r.left,.8)
    p.icon('go',c-33,T+324,15,paper)
    p.text(r.finisher?'一击破雾':'出招后剩 '+Math.max(0,r.left-1)+' 招',c+38,T+324,15,paper)
  }else{
    p.icon(opt.card?'book':'bolt',c-47,T+324,21,gold)
    p.text(opt.card?'答对后出招':'直接出招',c+12,T+324,15,paper)
  }
  const fork=crane&&r!.object==='ferry'&&!crane.route
  const ids=r?.finisher?(['burst'] as const):r?.winch&&!crane?.drift?(['guard','burst'] as const):fork||r?.winch?(['light','burst'] as const):skills
  const width=(b+6)/ids.length-6
  ids.forEach((id,j)=>{
    const l=x+(width+6)*j,xx=l+width/2,o=m.options.find(z=>z.skill===id),on=opt.skill===id
    const locked=id==='burst'?'差 '+(2-m.energy)+' 蓄力':'盾在休息'
    const y=T+348+p.button('sample-'+id,o?'试招，'+describeMove(m,o):locked,l,T+348,width,73,!o)
    tablet(p,l,y,width,73,on?'#217c86':'#1b4661','#092842',on?gold:'#386078',on,!o)
    emblem(p,m.player.id,skills.indexOf(id),xx,y+40,36)
    if(on)p.icon('check',l+width-13,y+13,18,mint)
    p.text(o?moveName(m,id):locked,xx,y+56,15,!o?'#b3c6d1':on?gold:white,'center',width-7)
  })
  p.pill('back','回到战场',x,T+435,b,50,true)
}
