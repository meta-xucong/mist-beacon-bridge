import {type Frame} from './model.ts'
import {type Paint,clamp,ink,mint,gold,paper,white} from './paint.ts'
import {panel,artPart,tablet} from './atelier.ts'
import {familiar} from './starPets.ts'
import {starNames} from '../domain/encounter.ts'
import {rainbowGem} from './whaleScale.ts'
import {glow,stream,flare} from './shine.ts'
import {crestWave} from './rigging.ts'

export function memoryKey(p:Paint,u:Frame,x:number,y:number){
  const m=u.model,record=m.moments.at(-1)
  if(!record)return
  const dy=p.button('crewStories','回看伙伴立功',x-23,y-23,46,46)
  p.circle(x,y+dy,21,ink,gold,1.5)
  if(record.star)familiar(p,x,y+dy-1,15,record.star)
  else p.sprite(m.roster.find(a=>a.id===record.who)!.index,x,y+dy+17,36)
  p.circle(x+14,y+14+dy,9,ink,gold)
  p.icon('play',x+14,y+14+dy,11,gold)
}
export function albumPanel(p:Paint,u:Frame,w:number,h:number,now:number){
  const m=u.model,rows=m.moments,r=rows[u.tab]??rows[0]
  if(!r){p.pill('back','返回',w/2-70,h/2-24,140,48);return}
  const W=320,H=312,k=Math.min((w-8)/W,(h-8)/H,1.32)
  const hero=m.roster.find(v=>v.id===r.who)!,first=r.from&&m.roster.find(v=>v.id===r.from)
  const who=r.star?starNames[r.star]:hero.name
  p.heading=who+'，'+r.node+'，'+r.name+'，'+r.target
  p.pane((w-W*k)/2,(h-H*k)/2,k,W,H,()=>{
    panel(p,0,0,W,H)
    p.text('伙伴首功',160,29,20,gold)
    const y=105,t=u.reduced?1:clamp((now-(u.demoAt??0))/740,0,1)
    p.box(15,51,290,147,14,p.grad(50,148,'#164f77','#177486','#09283c'),'#55a4ad')
    p.text(r.node,42,69,15,paper)
    p.text((u.tab+1)+' / '+rows.length,270,69,14,paper)
    crestWave(p,161,y+48,160,p.time)
    const actor=79+18*Math.sin(t*Math.PI)
    glow(p,actor,y+10,55,mint,.53)
    if(r.star)familiar(p,actor,y+5,38,r.star)
    else p.sprite(hero.index,actor,y+45,77)
    if(first){p.circle(41,y+32,19,ink,mint);p.sprite(first.index,41,y+48,32)}
    stream(p,actor+28,y+8,213,y+15,t,-25,gold,4)
    const x=239
    if(r.star){
      p.circle(x,y+10,33,ink,mint)
      p.sprite(hero.index,x,y+38,58)
      if(r.star===1)artPart(p,'shield',x-23,y+25,29)
      if(r.star===2)p.icon('heart',x-23,y+25,24,'#ff8b87')
    }else if(r.from){
      rainbowGem(p,x,y+8,24)
      for(const d of [-1,1])p.line([x-22,y+22+d*11,x+20,y-2+d*11,x+10,y-4+d*11],white,2)
    }else if(r.target==='桥绳'){
      for(const d of [-1,1]){
        p.line([x+d*38,y-14,x+d*38,y+40],'#ba7333',7)
        p.line([x+d*38,y-11,x,y+12],'#ffce80',5)
      }
      artPart(p,'ring',x,y+12,26)
    }else if(r.target==='铜扣')artPart(p,'ring',x,y+8,52)
    else if(r.target==='船锚')artPart(p,'anchor',x,y+8,53)
    else if(r.target==='小艇')artPart(p,'boat',x,y+10,64)
    else if(r.target==='海浪'){crestWave(p,x,y+25,55,p.time);artPart(p,'shield',x,y+9,45)}
    else p.icon('fog',x,y+5,57,'#d9caff')
    if(t>.74)flare(p,x+19,y-11,12,gold)
    p.text(who,80,175,16,white,'center',116)
    p.text(r.target,x,175,16,mint,'center',113)
    p.text(r.name,160,220,19,gold)
    if(rows.length>1){
      p.pill('earlierFeat','上一幕',15,243,83,49,false,15)
      p.pill('laterFeat','下一幕',222,243,83,49,false,15)
    }
    p.pill('back','返回',106,243,108,49,true,17)
  })
}
