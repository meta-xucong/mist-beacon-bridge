import {ringView,wingRank} from '../domain/starRing.ts'
import {aurora} from './ringField.ts'
import {starFace,constellation} from './skyArt.ts'
import {actor} from '../domain/voyageStars.ts'
import {type Paint,ink,mint,paper,gold,white} from './paint.ts'
import {glow} from './shine.ts'
import type {Frame} from './model.ts'
import {chartSail,type Sail} from '../domain/starSail.ts'

type Model=Frame['model']
type Race=NonNullable<Model['race']>
type Cloth=NonNullable<Race['weave']>
export const shapes=['太阳','月亮','晶石']
const hues=['#ffcf57','#a3edff','#f5aafa',mint,'#ff9895','#e8f1ff']
const fields=['#9a401d','#1466a2','#7d357e','#007d78','#a7385a','#624aba']

// Give each patch a silhouette that works on a dim screen without colour.
function glyph(p:Paint,x:number,y:number,r:number,k:number,col:string,bg:string){
  if(k===0){
    for(let a=0;a<6.28;a+=Math.PI/4){
      const l=Math.sin(a)*r,h=Math.cos(a)*r
      p.line([x+l*.69,y+h*.69,x+l,y+h],col,Math.max(1.6,r*.19))
    }
    p.circle(x,y,r*.48,col)
  }else if(k===1){
    p.circle(x,y,r*.89,col)
    p.circle(x+r*.36,y-r*.27,r*.69,bg)
  }else if(k===2){
    p.line([x,y-r,x+r*.83,y,x,y+r,x-r*.83,y],col,1,true)
    p.line([x,y-r*.55,x+r*.39,y,x,y+r*.5],bg,1.2)
  }else if(k===3){
    for(const side of [-1,1])p.line([x,y+r*.72,x+side*r,y-r*.6,x+side*r*.29,y-r*.41,x,y],col,1,true)
  }else if(k===4){
    for(let i=0;i<5;i++)p.circle(x+r*.59*Math.sin(i*1.257),y-r*.59*Math.cos(i*1.257),r*.39,col)
    p.circle(x,y,r*.25,gold)
  }else{
    p.line([x-r,y+r*.65,x+r*.46,y-r*.36,x+r*.1,y+r*.43],col,1,true)
    p.star(x+r*.29,y-r*.19,r*.9,gold)
  }
}
export function patch(p:Paint,x:number,y:number,r:number,i:number,lit:boolean){
  const edge=lit?hues[i]:'#6e95aa',bg=lit?fields[i]:ink
  p.circle(x,y,r,bg,edge,lit?1.9:1.15)
  glyph(p,x,y,r*.77,i,edge,bg)
}
export function loom(p:Paint,x:number,y:number,step:number,filled:number[]){
  p.line([x-step,y,x+step,y],'#528795',2)
  for(let i=0;i<3;i++)patch(p,x+step*(i-1),y,Math.min(13,step*.425),i,filled.includes(i))
}
export function gift(p:Paint,x:number,y:number,r:number,w:Cloth,two:boolean){
  const i=two?w.board.gold:w.board.blue,used=w.board.filled.includes(i)
  if(!used)glow(p,x,y,r*1.37,hues[i],.38)
  patch(p,x,y,r,i,!used)
  if(used){
    p.circle(x+r*.67,y+r*.55,6,ink)
    p.icon('check',x+r*.67,y+r*.55,11,mint)
  }
}
export function sailBadge(p:Paint,x:number,y:number,r:number,s:Sail){
  if(s.ring?.crowns)aurora(p,x,y,r*1.28,0,true)
  const i=(s.laps+5)%6,col=hues[i],cloth=fields[i]
  if(s.chain)glow(p,x,y,r*1.45,gold,.51)
  p.circle(x,y,r+1,ink,s.chain?gold:col,1.7)
  p.line([x-r*.54,y+r*.61,x-r*.54,y-r*.65],white,1.5)
  p.line([x-r*.48,y+r*.41,x-r*.48,y-r*.67,x+r*.31,y-r*.56,x+r*.63,y+r*.32,x+r*.08,y+r*.26],cloth,1,true)
  p.line([x-r*.48,y-r*.67,x+r*.31,y-r*.56,x+r*.63,y+r*.32],col,1.35)
  glyph(p,x,y-r*.14,r*.42,i,col,cloth)
  p.line([x-r*.58,y+r*.5,x+r*.61,y+r*.5,x+r*.23,y+r*.69,x-r*.28,y+r*.69],col,1,true)
  if(s.chain)p.star(x+r*.62,y-r*.62,r*.39,gold)
  if(s.sky?.lights){
    const n=(s.sky.lights-1)%3+1
    for(let i=0;i<n;i++)p.star(x+r*(i-1)*.56,y+r*.84,r*.22,mint)
  }
}
export function sailPrize(p:Paint,m:Model,x:number,y:number){
  const w=m.race!.weave!,s=w.now
  if(w.done||s.laps)sailBadge(p,x-114,y,19,s)
  else p.icon('ship',x-114,y,26,paper)
  p.text('×'+s.laps,x-74,y,16,white,'center',38)
  if(w.sky&&s.sky){
    const last=m.race!.gold?w.sky.gold:w.sky.blue
    const ids=w.done?[...w.sky.stars,s.fine>w.start.fine?last.hero:'']:[...s.sky.stars].map(actor)
    const marks=w.done?[...w.board.filled,m.race!.gold?w.board.gold:w.board.blue]:chartSail(m.stage.node,s)!.filled
    for(let j=0;j<3;j++){
      const v=m.roster.find(q=>q.id===ids[j]),cx=x-3+(j-1)*35
      if(v)starFace(p,cx,y-4,v.index,13,true)
      else p.star(cx,y-4,9,'#6385a4')
      if(j<marks.length)patch(p,cx+8,y+9,7,marks[j],true)
    }
  }else loom(p,x-4,y,29,w.done?[0,1,2]:chartSail(m.stage.node,s)!.filled)
  const ring=s.ring
  if(ring&&m.bow?.shot?.ring){
    const complete=ring.last&&ring.rounds>(w.start.ring?.rounds??0)
    if(m.bow.shot.flight&&ring.rush){
      const v=ringView(m.stage.node,s,!!complete)
      const earned=ring.rush.plumes-(w.start.ring?.rush?.plumes??0)
      const badge=complete?wingRank(v.score):v.line.length+' / 6 箭'
      p.text(badge,x+90,y-9,16,v.score===6?gold:mint,'center',85)
      p.text('星羽 +'+earned,x+90,y+10,14,paper,'center',85)
      return
    }
    const badge=ring.crowns>(w.start.ring?.crowns??0)?'极光冠 +1':ring.short>(w.start.ring?.short??0)?'满环！':
      ring.sparks>(w.start.ring?.sparks??0)?'逐星 +1':'逐星 +0'
    p.text(badge,x+90,y-9,15,gold,'center',86)
    p.text(complete&&ring.deep?'连冠 '+ring.chain:complete?'收星 '+ring.sparks:(ring.line.length)+' / '+(ring.long?6:3)+' 箭',x+90,y+10,13,mint,'center',86)
    return
  }
  p.text('连帆 '+s.chain,x+90,y-9,15,s.chain?gold:paper,'center',86)
  p.text('最佳 '+s.best,x+90,y+10,13,mint,'center',86)
}
export function rewardName(s:Race){
  const w=s.weave
  if(s.protected)return '守住连星  ★ '+s.current
  if(!s.gain)return s.shots?.[0]?'副弓脱靶  ·  连星中断':s.prior.current?'连星中断  ·  旗帜保留':'平安回港'
  const sky=w?.now.sky
  if(w&&sky&&sky.lights>(w.start.sky?.lights??0)){
    const n=sky.lights
    const colour=w.start.sky?.help||((s.gold?w.sky?.gold:w.sky?.blue)?.via??0)>1
    return constellation(Math.floor((n-1)/3))+(colour?' 彩星':'')+(n%3?'  '+(n%3)+'/3':' 点亮！')+'  ★ +'+s.gain
  }
  if(w&&sky&&sky.teams>(w.start.sky?.teams??0))return '合力帆 ×'+sky.teams+'   ★ +'+s.gain
  if(w&&sky&&!w.done&&sky.help&&sky.help===sky.stars.length&&w.start.path!==w.now.path)
    return '接力！'+shapes[s.gain===2?w.board.gold:w.board.blue]+'入帆   ★ +'+s.gain
  const word=w?w.done?w.now.chain?'无瑕星帆！':'织成星帆！':
    w.start.path===w.now.path?'已有帆纹':shapes[s.gain===2?w.board.gold:w.board.blue]+'入帆':
    s.best>s.prior.best?'新纪录':'接力成功'
  return word+'  ★ +'+s.gain
}
