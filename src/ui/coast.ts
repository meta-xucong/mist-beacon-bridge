import {artPart} from './atelier.ts'
import {type Paint,gold,white,paper,tau} from './paint.ts'
import {flare,glow,ring,unit,ease,stream} from './shine.ts'
import type {Frame} from './model.ts'
import {mark} from './locks.ts'

const {sin,cos,min,max}=Math
// Distant silhouettes, lit mist, then near water. All loops derive from a
// bounded phase, and the weather never chooses or advances an island.
export function sky(p:Paint,w:number,h:number,area:number,t:number,night:boolean){
  const c=p.c,moon=night||area===3
  if(!t||p.lean||h<180)return
  c.save();c.beginPath();c.rect(0,0,w,h);c.clip()
  if(moon){
    for(let j=0;j<3;j++){
      const k=(t*.11+j*.374)%1
      if(k>.28)continue
      const v=k/.28,x=w*(.24+j*.28)
      c.save();c.globalAlpha*=sin(v*Math.PI)*.7
      stream(p,x,h*.06,x-w*.19,h*.27,v,3,'#b7b8ff',1.1,.21)
      c.restore()
    }
  }else if(area===2){
    for(let j=0;j<2;j++){
      c.save();c.globalAlpha*=.11
      artPart(p,'bank',w*(.12+.76*j)+18*sin(t*.26+j),h*.71+9*cos(t*.42+j),w*.63,h*.23)
      c.restore()
    }
  }else{
    for(let j=0;j<3;j++){
      const v=(j*.41+t*(.009+.004*j))%1
      c.save();c.globalAlpha*=.22*sin(Math.PI*v)
      artPart(p,'veil',w*(1.46*v-.23),h*(.121+.067*j),w*.54,h*.18)
      c.restore()
    }
    if(!area){
      const phase=(t*.05)%1
      for(let i=0;i<3;i++){
        const x=w*(1.3*phase-.14)-19*i,y=h*.18+sin(i*.91+t*.66)*9+i*5
        const beat=sin(t*6+i*1.24)
        c.beginPath();c.moveTo(x-8,y-beat*4)
        c.quadraticCurveTo(x-3,y-4,x,y+1.6)
        c.quadraticCurveTo(x+3,y-4,x+8,y-beat*4)
        c.strokeStyle='#2643629f';c.lineWidth=3.4;c.stroke()
        c.strokeStyle=paper;c.lineWidth=1.65;c.stroke()
      }
    }
  }
  c.restore()
}

// A projection of the lamp, reflecting on short horizontal wavelets rather
// than a mirrored copy of the whole tower.
export function reflection(p:Paint,x:number,y:number,length:number,t:number,lit:boolean){
  if(length<5||p.lean)return
  const c=p.c;c.save()
  for(let j=0;j<9;j++){
    const k=(j+1)/10,yy=y+length*k,drift=sin(t*2.7+j*3)*4*k
    const b=(2+5*sin(t*1.4+j)**2)*(1+k)
    c.globalAlpha=(1-k)*.68
    p.line([x-b+drift,yy,x+b+drift,yy],lit?'#ffda72':'#55efe9',1.5+.68*cos(t+j))
  }
  c.restore()
}

export function shipWake(p:Paint,x:number,y:number,r:number,t:number,drive:number){
  if(!t||r<20)return
  const c=p.c;c.save()
  for(const side of [-1,1]){
    for(let j=0;j<(p.lean?2:5);j++){
      const v=(t*(.41+drive*.37)+j*.21)%1
      const xx=x-r*(.23+v*(.44+drive*.7))
      const yy=y+r*side*(.016+v*.094)+1.4*sin(9*v+t)
      c.globalAlpha*=.98
      c.save();c.globalAlpha*=.6*sin(Math.PI*v)
      ring(p,xx,yy,r*(.23+.17*v),j%2?'#94fff2':paper,2,.14,side<0?3.65:.36,2.1)
      c.restore()
    }
  }
  c.restore()
}

// The visible endpoint matches the actual keeper, including a reversed route.
// Beam paths are layered below the health bars and never cover the puzzle keys.
export function answerLight(p:Paint,u:Frame,w:number,h:number,x:number,y:number,size:number,now:number){
  const m=u.model,c=p.c
  if(!m.area||!m.boss||!m.knots||m.task||u.reduced||u.fx?.type!=='knot'||!u.fx.target)return
  const k=unit((now-u.fx.start)/690)
  if(k>=1)return
  const j=m.knots-1,Y=h-3,mid=w/2
  c.save();c.beginPath();c.rect(0,55,w,max(1,h-55));c.clip()
  c.globalAlpha*=unit((1-k)*4)
  if(m.area===1){
    const hingeX=mid+min(w*.084,74),hingeY=y-size*.35
    const tx=x+(j===0?-.48:j===1?0:.48)*size,ty=y-size*(j===1?.84:.62)
    const f=unit(k/.35),q=unit((k-.29)/.4)
    stream(p,mid,Y,hingeX,hingeY,f,0,'#47e7ff',3,.84)
    c.save();c.translate(hingeX,hingeY);c.rotate(-.9+1.32*ease(f))
    p.box(-4,-21,8,42,4,p.grad(-21,42,'#60f9ff',white,'#1c7ad4'),gold,1.7)
    c.restore()
    if(q>0)stream(p,hingeX,hingeY,tx,ty,q,0,gold,3.4,.94)
    if(q>.5)flare(p,tx,ty,13*ease((q-.5)*2),gold)
  }else if(m.area===2){
    const count=['一','二','三'].indexOf(u.fx.target)+1
    const tx=w*(.3+j*.16),ty=h*.26+11
    for(let i=0;i<count;i++){
      const f=unit((k-.072*i)*1.54),bx=mid+(i-(count-1)*.5)*26
      const xx=bx+(tx-bx)*f,yy=Y+(ty-Y)*f-29*sin(Math.PI*f)
      stream(p,bx,Y,tx,ty,f,29,'#ffac32',2.3,.19)
      glow(p,xx,yy,20,'#ff7b24',.71)
      artPart(p,'flame',xx,yy,17+5*sin(f*Math.PI))
    }
    if(k>.61)flare(p,tx,ty,15*sin(Math.PI*unit((k-.61)/.39)),gold)
  }else{
    const i=m.sea?.coast?3-j:j
    const s=min(size,(w-x-3)/.56)/150
    const tx=x+(i-1.5)*37*s,ty=y-(102+sin(i*Math.PI/3)*23)*s
    const f=ease(k*1.38),bend=33
    stream(p,mid,Y,tx,ty,f,bend,'#d9a2ff',3,.48)
    mark(p,u.fx.target,mid+(tx-mid)*f,Y+(ty-Y)*f-4*bend*f*(1-f),16,gold)
    if(f>.96)ring(p,tx,ty,18+22*ease((k-.45)*1.8),gold,1.5)
  }
  c.restore()
}
