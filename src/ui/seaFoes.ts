import {type Paint,gold,mint,paper,white,ink,tau} from './paint.ts'
import {glow,flare,ease} from './shine.ts'
import {artPart} from './atelier.ts'
import {crestWave} from './rigging.ts'
import {lee,tow,surge,type SeaBoard} from '../domain/homeward.ts'
import type {lastCast} from './portGuide.ts'

// A storm has a hollow, revolving silhouette. Rule changes only follow casts.
function cyclone(p:Paint,x:number,y:number,r:number,turn=0,eye=false){
  const c=p.c,t=p.time,spin=turn%2?-1:1
  c.save();c.translate(x,y);c.scale(r/100,r/100)
  const hue=eye?'#b87bff':'#5edff8'
  glow(p,0,1,109,hue,.64)
  for(let n=0;n<4;n++){
    c.save();c.rotate(n*tau/4+spin*((t*.4)%tau+turn*.55));c.scale(spin,1)
    c.beginPath();c.moveTo(13,-40);c.bezierCurveTo(54,-69,99,-17,65,20)
    c.bezierCurveTo(72,-1,52,-14,39,-8);c.quadraticCurveTo(50,-2,44,12)
    c.lineTo(13,14);c.closePath()
    c.fillStyle=p.grad(-53,70,paper,hue,eye?'#76238a':'#096da2','#0c2147');c.fill()
    c.lineWidth=1.7;c.strokeStyle=eye?'#ffbadd':mint;c.stroke()
    c.beginPath();c.moveTo(34,-38);c.quadraticCurveTo(64,-38,67,-13)
    c.strokeStyle=white;c.stroke()
    for(let j=0;j<4;j++)p.circle(66+5*j,25-j*6,3.2-.5*j,white)
    c.restore()
  }
  c.restore()
}
export function windEye(p:Paint,x:number,y:number,r:number,turn:number,eye:boolean){
  const c=p.c
  c.save();c.translate(x,y);c.scale(r/100,r*.61/100)
  cyclone(p,0,0,100,turn,eye)
  c.restore()
  const tone=eye?(turn%2?'#ffa1ec':gold):mint
  const q=r*.305
  p.circle(x,y,q,p.grad(y-q,2*q,'#644995','#12264c','#090f29'),tone,2)
  p.line([x-q*.86,y,x,y-q*.62,x+q*.86,y,x,y+q*.62],tone,1,true)
  p.circle(x,y,q*.45,ink)
  flare(p,x,y,q*.34,white)
  if(eye)for(const side of [-1,1])p.star(x+side*r*.63,y,7,tone)
}

export function phaseCue(p:Paint,b:SeaBoard,xs:number[],Y:number,tool:number,y=Y+132){
  const t=p.time,c=xs[1],gap=xs[1]-xs[0]
  if(!b.wave||b.edition!==24)return
  if(b.i===4){
    const j=tow(b),dx=j<0?-1:Math.sign(xs[j]-c)||1
    const x=j<0?c-gap:c+dx*gap*.82,yy=y+(j===1?-18:4)+2*Math.sin(t*3)
    if(j>=0){
      const end=xs[j]
      const cord=[c+dx*24,y+8,x,yy+10,end,Y+207]
      p.line(cord,ink,8);p.line(cord,'#ed7b41',5);p.line(cord,paper,1.7)
      for(let n=0;n<5;n++){
        const f=(n+t*1.5)%5/5
        p.circle(x*(1-f)+end*f,(yy+10)*(1-f)+(Y+204)*f,3,gold)
      }
      const tag=end+(j===2?-1:1)*30,a=Y+(gap<120?172:154)
      p.circle(tag,a,12,ink,gold,2)
      p.icon('sword',tag,a,18,paper)
      p.line([tag-9,a+5,tag+8,a-6],mint,2)
    }
    crestWave(p,x,yy+10,44,t)
    artPart(p,'boat',x,yy-3,48)
    if(j>=0){
      p.line([x-15,yy-4,x-5,yy+10,x+13,yy+4],ink,5)
      p.line([x-15,yy-4,x-5,yy+10,x+13,yy+4],gold,2.5)
    }else p.icon('check',x+20,yy,20,mint)
  }else if(b.i===10){
    const j=lee(b,tool),x=c+(b.turn%2?1:-1)*gap*.79
    if(j>=0){
      const end=xs[j],yy=Y+207
      p.line([x,y+4,end-19,yy,end+16,yy],'#a4ffee44',1,true)
      for(const d of [-1,1])p.line([x,y+4,end+15*d,yy],d>0?gold:mint,2)
      for(let n=0;n<4;n++){
        const z=(n+1.3*t)%4/4
        flare(p,x*(1-z)+end*z,y+(yy-y)*z,5,paper)
      }
      glow(p,x,y,38,gold,.85)
    }
    artPart(p,'lamp',x,y,29,38)
    if(j<0)p.line([x-10,y+12,x+10,y-12],ink,3)
  }
}

export function counter(p:Paint,cast:NonNullable<ReturnType<typeof lastCast>>,xs:number[],Y:number,q:number){
  if(q<0||q>=1)return
  const b=cast.before,y=Y+148,c=p.c,t=ease(q)
  if(cast.release){
    const j=tow(b),x=xs[j],goal=xs[surge(b)]
    const xx=x+(goal-x)*t,yy=y+40-35*Math.sin(q*Math.PI)
    c.save();c.globalAlpha*=Math.min(1,(1-q)*4)
    for(const d of [-1,1])p.line([x,Y+191,x+d*26*t,y+22-18*t],gold,3.5)
    crestWave(p,xx,yy+8,51,p.time);artPart(p,'boat',xx,yy-4,51)
    flare(p,goal,Y+194,22*Math.sin(q*Math.PI),paper);c.restore()
  }else if(cast.sheltered){
    const x=xs[cast.j]
    glow(p,x,y+22,48,mint,.72)
    artPart(p,'shield',x,y+36-24*t,28+7*t)
  }
}
