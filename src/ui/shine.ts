import {type Paint,clamp,tau,white,gold,mint} from './paint.ts'
import type {Frame} from './model.ts'

export const islandLight=['#55ffcd','#83dbff','#ff9353','#c0a4ff']
export const elementLight=(a:string)=>a==='焰'?'#ff8746':a==='芽'?'#77ff93':a==='潮'?'#4fe5ff':'#ffe681'
export const unit=(v:number)=>clamp(v,0,1)
export const ease=(v:number)=>1-(1-unit(v))**3
export function age(u:Frame,event:string,duration:number,now:number){
  return !u.reduced&&u.fx?.type===event?unit((now-u.fx.start)/duration):1
}
// Soft light is painted locally. No full-screen blur or texture readback.
export function glow(p:Paint,x:number,y:number,r:number,col:string,alpha=.6){
  if(r<=0||alpha<=0)return
  const c=p.c
  c.save();c.globalAlpha*=unit(alpha)
  const g=c.createRadialGradient(x,y,0,x,y,r)
  g.addColorStop(0,col);g.addColorStop(.28,col+'ac');g.addColorStop(.66,col+'3b');g.addColorStop(1,col+'00')
  c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);c.restore()
}
export function flare(p:Paint,x:number,y:number,r:number,col:string){
  if(r<.1)return
  glow(p,x,y,2*r,col,.72)
  p.line([x-r*1.76,y,x-r*.17,y-r*.12,x,y-r,x+r*.17,y-r*.12,x+r*1.76,y,x+r*.17,y+r*.12,x,y+r,x-r*.17,y+r*.12],white,1,true)
  p.circle(x,y,r*.19,white)
}
export function ring(p:Paint,x:number,y:number,r:number,col:string,weight:number,tilt=1,angle=0,len=tau){
  if(r<.2||weight<=0)return
  const c=p.c;c.save();c.translate(x,y);c.scale(1,tilt);c.strokeStyle=col;c.lineWidth=weight
  c.beginPath();c.arc(0,0,r,angle,angle+len);c.stroke();c.restore()
}
export function rays(p:Paint,x:number,y:number,r:number,t:number,col:string,amt=.55){
  if(r<=0)return
  const c=p.c;c.save();c.translate(x,y);c.globalAlpha*=unit(amt)
  const beam=p.grad(-r,r,col+'00',col+'58',col+'dd')
  for(let i=0;i<18;i++){
    const h=r*(.65+.31*Math.cos(i*5+t)),d=r*(i%3?.042:.158)
    c.rotate(tau/18+(i?0:t*.12))
    c.beginPath();c.moveTo(0,0);c.lineTo(-d,-h);c.lineTo(d,-h);c.closePath();c.fillStyle=beam;c.fill()
  }
  c.restore()
}
// A luminous path terminates exactly on its destination. Draw in back-to-front order.
export function stream(p:Paint,x:number,y:number,X:number,Y:number,k:number,bend:number,col:string,width=3,tail=.45){
  const c=p.c;c.save()
  const pts:number[]=[]
  for(let i=0;i<=16;i++){
    const q=unit(k-tail*(1-i/16))
    pts.push(x+(X-x)*q,y+(Y-y)*q-bend*4*q*(1-q))
  }
  p.line(pts,col+'3a',width*4);p.line(pts,col+'9d',width*2.1);p.line(pts,'#fffbe4',width*.75)
  const px=pts[32],py=pts[33]
  glow(p,px,py,width*6,col,.8);p.star(px,py,width*2.7)
  for(let i=1;i<8;i++){
    const a=16+i*2
    p.star(pts[a],pts[a+1]+Math.cos(i*6.9+k*15)*width*(8-i)*.55,width*(i+2)*.115,i%2?white:col)
  }
  c.restore()
}
export function spray(p:Paint,x:number,y:number,r:number,k:number,col:string,n=22){
  if(k>=1||k<0||r<2)return
  const c=p.c;c.save()
  if(p.lean)n=Math.min(n,10)
  const a=ease(k),size=clamp(r/17,2.5,11)
  c.globalAlpha*=1-k*k
  glow(p,x,y,r*(.38+.32*k),col,1-k)
  ring(p,x,y,r*.76*a,col,Math.max(.8,(1-k)*4))
  ring(p,x,y,r*.61*a,'#fffad8b0',(1-k)*2)
  for(let i=0;i<n;i++){
    const theta=i*2.39996+.13,a1=Math.sin(theta),a2=Math.cos(theta)
    const len=r*(.58+.49*(i%7)/6)*a
    const px=x+len*a2,py=y+len*a1+k*k*r*.28
    const l=size*(1-k)*(1+(i%6)*.22)
    if(i%4===0)p.star(px,py,l,i%8?col:white)
    else if(i%3===0)p.circle(px,py,l*.32,i%2?gold:white)
    else p.line([px-l*2*a2,py-l*2*a1,px,py],i%2?col:white,Math.max(.5,l*.38))
  }
  c.restore()
}
// Layered arcs around a sprite. The figure is painted on top so the face remains legible.
export function corona(p:Paint,x:number,y:number,r:number,t:number,col:string,strong=false){
  if(r<5)return
  const c=p.c;c.save()
  glow(p,x,y,r*1.36,col,.61)
  if(strong)rays(p,x,y,r*1.6,t,col,.62)
  ring(p,x,y,r*.86,col+'91',1.5)
  ring(p,x,y,r,'#fff9ca84',1)
  for(let i=0;i<4;i++){
    const a=t*.62+i*tau/4
    ring(p,x,y,r*.94,col,2.7,1,a,.67)
    ring(p,x,y,r*.94,white,1,1,a,.59)
    const px=x+Math.cos(a)*r*.94,py=y+Math.sin(a)*r*.94
    p.star(px,py,Math.max(3,r*.09),white)
    for(let j=1;j<=5;j++){
      const b=a+j*.127
      p.circle(x+Math.cos(b)*r, y+Math.sin(b)*r,Math.max(.8,r*.014),gold)
    }
  }
  for(let i=0;i<15;i++){
    const a=i*2.4-t*.55,d=r*(1.09+.13*Math.sin(i*3.3+t*1.8))
    p.star(x+Math.cos(a)*d,y+Math.sin(a)*d,r*(.027+.023*Math.sin(i*8+t*3)),i%2?white:col)
  }
  c.restore()
}
export function whirl(p:Paint,x:number,y:number,r:number,t:number,col:string,alpha=1){
  if(r<1||alpha<=0)return
  const c=p.c;c.save();c.globalAlpha*=unit(alpha)
  for(let j=0;j<4;j++){
    const v:number[]=[]
    for(let i=0;i<=21;i++){
      const k=i/21,a=k*2.9+t*3+j*tau/4,d=r*(1-.87*k)
      v.push(x+Math.cos(a)*d,y+Math.sin(a)*d*.77)
      if(i%3===0)p.star(v[2*i],v[2*i+1],r*(.02+.03*k),j%2?gold:white)
    }
    p.line(v,col+'42',r*.089);p.line(v,j%2?col:'#fffad5',Math.max(1,r*.021))
  }
  flare(p,x,y,r*.22,col);c.restore()
}

export function celebration(p:Paint,w:number,h:number,t:number,col:string,grand=false){
  if(t>=1||t<0||h<50)return
  const c=p.c;c.save();c.beginPath();c.rect(0,0,w,h);c.clip()
  c.globalAlpha*=unit((1-t)*4)
  for(const dir of [-1,1]){
    const x=w*(.5+dir*.36)
    spray(p,x,h*.42,Math.min(w*.19,h*.42),t*1.4,col,grand?32:16)
    for(let j=0;j<(p.lean?10:grand?48:19);j++){
      const k=unit((t-(j%9)*.016)*1.24)
      const spread=Math.min(w*.46,h*.72)*(.1+.87*((j*13)%31)/30)
      const xx=x-dir*(k*spread+Math.sin(9*k+j)*11)+dir*((j*7)%33)
      const yy=h*(.80-k*(2.32+((j*11)%19)*.081)+3.5*k*k)
      c.save();c.translate(xx,yy);c.rotate(j+k*11)
      const hue=[gold,mint,white,col,'#ffaf76','#fc91c4'][j%6]
      if(j%4===0)p.star(0,0,5+j%5,hue)
      else{c.fillStyle=hue;c.fillRect(-2,-5,5*Math.sin(k*15+j),8+j%4)}
      c.restore()
    }
  }
  c.restore()
}
