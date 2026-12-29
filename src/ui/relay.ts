import {flagCrew} from './flagDeck.ts'
import {type Paint,ink,mint,gold,paper,white} from './paint.ts'
import {artPart} from './atelier.ts'
import type {Frame} from './model.ts'
import {rainbowGem} from './whaleScale.ts'
import {shell} from './seaLights.ts'
import {glow} from './shine.ts'

type Model=Frame['model']
export function mark(p:Paint,x:number,y:number,guard:boolean,r=10){
  const tint=guard?mint:gold
  p.circle(x,y,r,ink,tint,1.5)
  if(guard)artPart(p,'shield',x,y,r*1.52)
  else for(const side of [-1,1])p.icon('bolt',x+side*r*.38,y,1.13*r,gold)
}
export function outcome(m:Model,id:string){
  const t=m.tricks[id]
  if(!t)return ''
  if(t.skill==='guard'&&!t.relay)return '先守击'+t.name
  if(!t.relay)return t.path==='guard'?'轻击挡首浪':'轻击蓄满'
  return (t.skill==='guard'?'守击':t.skill==='burst'?'大招':'轻击')+t.name+(t.name==='加火'&&!m.rival?'，再开大招':m.duel?'，接棒':'，接力双箭')
}
export function pearlMark(p:Paint,x:number,y:number,r:number){
  p.circle(x,y,r,ink,gold,1.4)
  shell(p,x,y,r*.9)
}
export function pickCrew(p:Paint,m:Model,actor:Model['player'],x:number,y:number,id:string){
  const name=actor.id,trick=m.tricks[name],guard=m.crew?.[name]==='guard'
  const ready=trick?.relay&&!m.swapped
  const free=!m.swapped&&m.swaps[m.party.findIndex(q=>q.id===name)]?.some(o=>o.bonus)
  const off=p.button(id,'换上'+actor.name+(free?'，有合击带贝的机会':'')+(trick?'，'+outcome(m,name):''),x-22,y-22,44,44,m.swapped)
  const Y=y+off
  if(ready)glow(p,x,Y,30,gold,.67)
  p.circle(x,Y,20,m.swapped?'#203a50':'#114965',m.swapped?'#617189':ready?gold:guard?mint:'#f4bb69',ready?2.6:1.5)
  p.sprite(actor.index,x,Y+17,36)
  if(!m.swapped){
    mark(p,x+13,Y+10,guard,9)
    if(free)pearlMark(p,x-12,Y-12,10)
    else if(ready){
      if(trick.name==='加火')artPart(p,'flame',x-12,Y-13,18,23)
      else if(!m.duel&&!m.scales.rainbow.includes(m.stage.node))rainbowGem(p,x-12,Y-13,10)
      else p.star(x-12,Y-13,8,gold)
    }else p.icon('swap',x-13,Y-12,13,paper)
  }
}
// Reserve space for every control at 320px. The normal switch button
// continues to open the exact, per-skill comparison.
export function crewRow(p:Paint,m:Model,w:number,cy:number,mob:boolean){
  const x=mob?6:24,step=mob?46:54,mid=x+step*.5
  if(m.formation){
    flagCrew(p,m,x,cy,step)
  }else{
    const y=cy+p.button('switch',m.swapped?'已换':'换宠试招',mid-22,cy-22,44,44,!m.canSwap)
    p.box(mid-22,y-22,44,44,11,ink,m.canSwap?'#81dce3':'#507089')
    p.icon(m.swapped?'check':'swap',mid,y-8,19,m.canSwap?mint:paper)
    p.text(m.swapped?'已换':'换宠',mid,y+10,13,white)
    m.party.filter(v=>v.id!==m.player.id).forEach((v,i)=>pickCrew(p,m,v,mid+step*(i+1),cy,'quickCrew-'+v.id))
  }
  const left=x+step*m.party.length+4, space=w-left-x
  const cost=left+space*.14
  p.icon(m.echo?'bolt':'book',cost,cy-9,20,m.echo?gold:'#9cedff')
  p.text(m.echo?m.duel?'连招':'剩 1 招':'答题',cost,cy+11,13,paper)
  const wave=left+space*.49
  p.icon('sword',wave-12,cy-7,18,'#ff9986')
  p.text(String(m.revenge),wave+7,cy-7,16,'#ffb597')
  p.text(m.revenge>=8?'重击':'反击',wave,cy+12,13,paper)
  const energy=left+space*.84
  for(let i=0;i<2;i++){
    const k=energy+(i-.5)*21
    p.circle(k,cy-8,9,m.energy>i?'#ae6218':ink,m.energy>i?gold:'#739db9')
    if(m.energy>i)p.icon('bolt',k,cy-8,13,gold)
  }
  p.text('蓄力',energy,cy+12,13,paper)
}
