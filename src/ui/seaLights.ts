import {type Paint,gold,mint,paper,ink} from './paint.ts'
import {glow,flare} from './shine.ts'
import {tablet} from './atelier.ts'
import {canPay,freshFestival} from '../domain/festival.ts'
import type {Frame} from './model.ts'

export function shell(p:Paint,x:number,y:number,r:number){
  const c=p.c
  c.save();c.translate(x,y);c.scale(r/12,r/12)
  glow(p,0,0,15,gold,.41)
  for(let i=-3;i<=3;i++){
    c.save();c.rotate(i*.32)
    const d=15-Math.abs(i)*1.35
    p.box(-3.6,-d,7.2,d+4,4,p.grad(-d,d+4,'#fff8b8','#ffb142','#ae552d'),'#8e4922',.8)
    p.line([0,-d+2,0,-2],paper,1.1);c.restore()
  }
  p.circle(0,1.4,5,'#3da0a7',gold,1.5)
  p.star(0,1.4,3.4,paper);c.restore()
}
export function raceDoor(p:Paint,u:Frame,x:number,y:number,w:number,h:number,compact=false){
  const m=u.model,f=m.homeward.festival??freshFestival()
  const lit=!m.dateHold&&[0,1].some(n=>canPay(f,m.day,n))
  const top=y+p.button('raceDoor','双潮赛，'+(lit?'首胜得灯贝，':'')+'余额 '+m.shells,x,y,w,h)
  tablet(p,x,top,w,h,'#454071','#102944',lit?gold:'#83b7eb',lit)
  if(compact){
    p.text('双潮赛',x+w/2,top+13,13,gold)
    shell(p,x+18,top+33,9);p.text(String(m.shells),x+w*.62,top+31,13,paper)
  }else{
    shell(p,x+w*.5-29,top+h*.5+2,14)
    p.text('双潮赛',x+w*.5+14,top+h*.5,15,paper)
  }
  if(lit)flare(p,x+w-5,top+6,6+Math.sin(p.time*3),gold)
}
export const colors=['#8cfdda','#ffb265','#bca9ff']
export function train(p:Paint,style:number|undefined,x:number,y:number,size:number,t:number,cups=0){
  if(style===undefined)return
  const c=p.c,col=colors[style],amplitude=style===1?11:7
  c.save();c.translate(x,y);c.scale(size/130,size/130)
  for(const d of [-1,1]){
    const points:number[]=[]
    for(let n=0;n<27;n++){
      const k=n/26
      points.push(-k*124,d*(3+k*amplitude)+Math.sin(k*8+t*3+d)*5)
    }
    p.line(points,col+'46',7)
    p.line(points,col,1.7)
  }
  for(let i=0;i<14;i++){
    const k=(i/14+t*.36)%1,a=-k*123,b=Math.sin(i*38+t*2)*(4+k*16),r=(1.12-k*.78)*(i%3?4:7)
    glow(p,a,b,r*2.7,col,.62)
    if(style===1){
      c.save();c.translate(a,b);c.rotate(.33*Math.cos(t+i))
      p.line([-r*1.8,0,-r*.12,-r*.56,r,0,0,r*.48],i%2?gold:'#ff756c',1,true)
      p.line([-r,0,r*.6,0],paper,1);c.restore()
    }else if(style===0){
      p.circle(a,b,r*.55,'#ffffb6');p.circle(a+r*.58,b-r*.55,r*.42,mint)
    }else p.star(a,b,r,i%2?col:paper)
  }
  if(style===2){
    c.save();c.translate(-78,-23-Math.sin(t*3)*8);c.rotate(.24*Math.cos(t*3))
    c.beginPath();c.moveTo(-15,0);c.bezierCurveTo(-6,-16,15,-14,17,-3);c.bezierCurveTo(17,9,0,9,-15,0)
    c.fillStyle='#a5c6ff';c.fill()
    p.line([-11,-1,-23,-10,-21,0,-26,6,-16,5,-11,1],'#b9a1ff',1,true)
    p.line([-10,1,1,4,12,2,16,-1],'#fffbdc',1.8);p.circle(10,-4,1.7,ink)
    c.restore()
  }
  if(cups)honor(p,cups,-80,-6,24,t,style===2?15+Math.sin(t*3)*8:0)
  c.restore()
}
export function honor(p:Paint,cups:number,x:number,y:number,r:number,t:number,crownLift=0){
  if(cups>=6){
    const c=p.c;c.save();c.translate(x,y);c.rotate(-.3);c.scale(1,.46)
    p.circle(0,0,r,'#fff0','#ffe99d',1.8)
    c.restore()
  }
  for(const d of [-1,1]){
    const xx=x+d*r*Math.cos(t*2),yy=y+d*r*(Math.sin(t*2)*.48-.23*Math.cos(t*2))
    glow(p,xx,yy,r*.52,gold,.62);p.star(xx,yy,r*.29,d===1?gold:paper)
  }
  if(cups>=12){
    const c=p.c;c.save();c.translate(x,y-r*.88-crownLift);c.scale(r/20,r/20)
    p.line([-9,4,-12,-6,-5,-1,0,-10,5,-1,12,-6,9,4],gold,1,true)
    p.line([-9,7,9,7],paper,1.8);c.restore()
  }
}
