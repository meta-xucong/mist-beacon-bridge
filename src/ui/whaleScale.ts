import {shell} from './seaLights.ts'
import {type Paint,ink,mint,paper,gold} from './paint.ts'
import {glow,flare} from './shine.ts'
import type {Frame} from './model.ts'

// The same fan-shaped scale travels from the rescue to the map and sail loft.
export function scaleGem(p:Paint,x:number,y:number,r:number,lit=true,bright=false){
  const c=p.c
  c.save();c.translate(x,y);c.scale(r/14,r/14)
  if(bright)glow(p,0,0,23,gold,.65)
  c.beginPath();c.moveTo(0,-13);c.quadraticCurveTo(6,-7,13,-6)
  c.bezierCurveTo(14,17,-14,17,-13,-6);c.quadraticCurveTo(-6,-7,0,-13);c.closePath()
  c.fillStyle=lit?p.grad(-11,23,'#85fbff','#4848bc','#2d164f'):ink;c.fill()
  c.lineWidth=4;c.strokeStyle=ink;c.stroke()
  c.lineWidth=2;c.strokeStyle=lit?gold:'#7994a5';c.stroke()
  if(lit){
    p.line([-10,-2,-5,0,0,6,5,0,10,-2],mint,1.4)
    p.star(0,-3,6,paper)
    if(bright)flare(p,9,-7,3+Math.sin(p.time*4),paper)
  }
  c.restore()
}
export function rainbowGem(p:Paint,x:number,y:number,r:number,lit=true){
  const c=p.c
  c.save();c.translate(x,y);c.scale(r/13,r/13)
  p.circle(0,0,14,ink,lit?gold:'#87aec2',1.4)
  for(const [j,col] of ['#ff98b7','#ffd06b','#73faee'].entries()){
    const y=j*5-8
    p.line([-8,y,0,y+6,8,y],lit?col:'#57758e',3.5)
  }
  if(lit)flare(p,8,-8,4+Math.sin(p.time*4),paper)
  c.restore()
}
export function spoils(p:Paint,m:Frame['model'],x:number,y:number,width:number){
  const d=m.duet!,s=m.scales,g=s.gain
  const col=d.combo?gold:d.escorted?mint:'#ffd0a1'
  const label=d.combo?d.label+'合击':m.sea?d.escorted?'护航成功':'小艇避风':m.story.repair
  const left=x-width*.5,w=Math.min(324,width)
  if(s.treasure&&s.painted){
    shell(p,x-w*.43,y,12)
    p.text('+3',x-w*.32,y,16,gold)
    rainbowGem(p,x-w*.16,y,12)
    p.text('+2',x-w*.05,y,16,gold)
    if(g)scaleGem(p,x+w*.10,y,12,true,true)
    p.text(g?'×'+g+'  '+(s.owned?'返':'抵')+2*g+' 贝':label,x+w*.30,y,15,mint,'center',w*.34)
  }else if(s.treasure){
    shell(p,x-w*.42,y,12)
    p.text('捞贝 +3',x-w*.24,y,16,gold,'center',w*.31)
    p.text(g?label+'  ×'+g:label,x+w*.20,y,15,mint,'center',w*.52)
  }else if(s.painted){
    rainbowGem(p,x-w*.42,y,12)
    p.text('接力 +2 贝',x-w*.23,y,15,gold,'center',w*.31)
    if(g){
      scaleGem(p,x+w*.035,y,12,true,true)
      p.text('×'+g+'   '+(s.owned?'返':'抵')+2*g+' 贝',x+w*.27,y,15,mint,'center',w*.36)
    }else p.text(label,x+w*.24,y,15,mint,'center',w*.43)
  }else if(g){
    const xx=x-w*.5
    p.text(label,xx+w*.14,y,16,col,'center',w*.27)
    scaleGem(p,xx+w*.35,y,13,true,true)
    p.text('+'+g,xx+w*.44,y,17,gold)
    p.icon('go',xx+w*.53,y,15,mint)
    p.text(s.owned?'返 '+2*g+' 贝':'星鲸帆 −'+2*g+' 贝',xx+w*.77,y,15,mint,'center',w*.4)
  }else{
    const q=m.sea?2:1,k=s.levels[m.stage.node]??0
    p.text(label,x-26,y,16,col,'center',width-80)
    for(let j=0;j<q;j++)scaleGem(p,left+width-15-(q-1-j)*26,y,11,k>j)
  }
}

// A checked cargo seal belongs to a delivery. The plain route check is kept
// for passage even if the small boat remained in shelter.
export function deliverySeal(p:Paint,x:number,y:number,r:number,area:number){
  p.circle(x,y,r,ink,mint,1.7)
  p.circle(x,y,r*.78,'#15766f')
  if(area===1){
    p.box(x-r*.6,y-r*.42,r*1.2,r*.84,1,ink,paper,1.3)
    p.line([x-r*.56,y-r*.35,x,y,x+r*.56,y-r*.35],paper,1.3)
  }else if(area===2)p.icon('bolt',x,y,r*1.34,paper)
  else p.star(x,y,r*.67,paper)
  p.circle(x+r*.68,y+r*.57,r*.56,'#efffc8',ink,1)
  p.icon('check',x+r*.68,y+r*.57,r*.91,'#0a6656')
}
