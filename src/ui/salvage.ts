import type {Frame} from './model.ts'
import {type Paint,gold,paper,ink,mint,white,clamp} from './paint.ts'
import {netView} from '../domain/shoals.ts'
import {artPart,tablet} from './atelier.ts'
import {age,ease,flare,glow,corona} from './shine.ts'
import {crestWave} from './rigging.ts'
import {breaker} from './weather.ts'

// The same decision drives the preview and the committed heading. A wrong turn
// pushes only the drawing back, never the stored net or the next tide.
export function salvage(p:Paint,u:Frame,k:number,n:number,l:number,Y:number,w:number,buddy:(p:Paint,k:number,x:number,y:number,r:number)=>void){
  const x=l+w/2,t=p.time,ctx=p.c,now=Date.now()
  const elapsed=now-(u.lastMiss??0),tracing=u.missed==='traceNet'
  const show=tracing&&(u.reduced||elapsed<2050)
  const lapse=clamp(elapsed/580,0,1),miss=tracing||u.reduced?0:Math.sin(lapse*Math.PI)
  const live=!tracing&&u.missed&&(u.reduced||lapse<1)
  const q=age(u,'expedition',450,now)
  const net=netView(u.model.homeward,k,u.model.lap)
  const sea=Y+266
  p.box(l,Y+65,w,347,13,p.grad(Y+65,347,k?'#07113686':'#06456b1a','#12608673','#033d61d9','#06273f'))
  for(let j=0;j<12;j++){
    const xx=x+(w*.39)*Math.sin(j*6.6+t*.42),y=sea+Math.cos(j*2.44)*75
    p.line([xx-10,y,xx+6,y,xx+12,y-2],'#b2ffff61',1.5)
  }
  for(let j=0;j<3;j++){
    const xx=x+(j-1)*35
    if(j<n)p.star(xx,Y+88,12,gold)
    else p.circle(xx,Y+88,j===n?7:4,ink,j===n?gold:white,2)
  }
  if(!k){
    const count=net.width,step=w/count,X=(lane:number)=>l+step*(lane+.5)
    const d=X(net.dest)<x?-1:1
    const colors=[mint,gold,'#e0b3ff']
    const bad=Array.from({length:count},(_,i)=>i).find(j=>u.missed==='haul-'+net.move(j))??-1
    const hull=x+(bad>=0?(X(bad)-x)*miss:0)
    const by=Y+331-(n?8*(1-ease(q)):0)-miss*49
    p.button('traceNet','从折叶鼬回看水路',X(net.dest)-step*.45,Y+107,step*.9,74)
    for(let j=0;j<count;j++){
      const tx=X(j),ty=Y+143
      if(j===net.dest){
        glow(p,tx,ty,45,gold,.6)
        crestWave(p,tx,ty+27,60,t)
        buddy(p,0,tx,ty,Math.min(76,step*.77))
        artPart(p,'leaf',tx+22,ty-25,19)
      }else{
        breaker(p,tx,ty,31,t)
        p.line([tx-31,ty+27,tx-17,ty+9,tx-13,ty+22,tx+4,ty-4,tx+27,ty+28],'#1a3753',1,true)
        p.line([tx-26,ty+19,tx-17,ty+9,tx-13,ty+22,tx+4,ty-4,tx+18,ty+18],'#a7bed5',2)
      }
    }
    for(let j=0;j<count;j++){
      const a=X(j),b=X(net.exit(j)),wrong=live&&j===bad
      const id='haul-'+net.move(j),watch=p.pressed||p.hover,lit=watch===id
      const col=wrong?'#ff8c75':(show&&j!==net.lane||watch?.startsWith('haul-')&&!lit)?'#57768c':colors[j]
      const at=(v:number)=>a+(b-a)*v*v*(3-2*v)
      const points=Array.from({length:25},(_,i)=>[at(i/24),Y+262-i*3.44]).flat()
      p.line(points,'#09223d',12);p.line(points,col,6);p.line(points,'#12425a',2.7)
      for(let z=0;z<3;z++){
        const v=((z+.13+t*.82)%3)/3
        flare(p,at(v),Y+262-v*83,3,col)
      }
      p.line([b-7,Y+187,b,Y+178,b+7,Y+187],col,3)
      const x0=l+j*step+2,bw=step-4
      const label=['左','中','右'][j===count-1?2:j]+'边出发，漂向'+['左','中','右'][net.exit(j)===count-1?2:net.exit(j)]+'边'
      const dy=p.button(id,label,x0,Y+226,bw,68)
      if(lit||!watch&&!u.reduced){
        const v=u.reduced?1:clamp((t%1.85)/1.35,0,1)
        p.c.save();p.c.globalAlpha=lit?.97:.46
        artPart(p,'leaf',at(v),Y+256-v*73,lit?34:21)
        p.c.restore()
      }
      const gap=a-hull,bend=gap*.15
      const x1=hull+bend
      p.line([x1,Y+337,x1+gap*.48,Y+333,a,Y+303,a,Y+288],'#102840',6)
      p.line([x1,Y+337,x1+gap*.48,Y+333,a,Y+303,a,Y+288],col,2)
      p.circle(a,Y+267+dy,20,lit?'#146f7e':ink,col,2.5)
      p.line([a-5,Y+269,a,Y+264,a+5,Y+269],paper,2.3)
      p.line([a-21,Y+287+dy,a+21,Y+287+dy],col,2)
      if(lit)glow(p,b,Y+172,32,col,.69)
      if(show&&j===net.lane){
        const v=u.reduced?0:1-clamp((elapsed%1050)/760,0,1)
        p.box(x0,Y+225,bw,69,12,'#ffe47015',gold,3)
        glow(p,a,Y+267,26,gold,.7)
        flare(p,at(v),Y+262-v*83,9,gold)
      }
      if(wrong){
        p.circle(b,Y+145,21,ink,'#ff9274',2);p.icon('reset',b,Y+145,26,paper)
      }
    }
    ctx.save();ctx.translate(hull,by+3*Math.sin(t*2));ctx.rotate(miss*d*.23+Math.sin(t*1.9)*.046)
    ctx.scale(.68,.68)
    crestWave(p,0,13,89,t)
    if(!n){
      artPart(p,'leaf',0,-9,87)
      p.line([-29,-5,29,-18],paper,1.7)
    }else{
      ctx.save();ctx.rotate(.09*d)
      glow(p,0,-11,48,mint,.42)
      // Folded leaf hull with a ribbed sail and a separate gold gunwale.
      ctx.beginPath();ctx.moveTo(-48,-13);ctx.quadraticCurveTo(0,-1,49,-18)
      ctx.quadraticCurveTo(19,25,-24,12);ctx.closePath()
      ctx.fillStyle=p.grad(-14,30,'#cefc6b','#36bc67','#136550');ctx.fill()
      ctx.strokeStyle=gold;ctx.lineWidth=1.6;ctx.stroke()
      p.line([-43,-9,-21,4,2,4,37,-10],mint,1.5)
      p.line([0,0,0,-67],ink,4);p.line([0,0,0,-67],gold,2.5)
      for(const d of [-1,1]){
        ctx.save();ctx.scale(d,1)
        ctx.beginPath();ctx.moveTo(3,-59);ctx.quadraticCurveTo(29,-48,35,-16)
        ctx.quadraticCurveTo(21,-9,3,-13);ctx.closePath()
        ctx.fillStyle=p.grad(-58,47,'#fff9a0',d>0?'#83dc36':'#61e3a3','#148548')
        ctx.fill();ctx.strokeStyle=paper;ctx.lineWidth=1.4;ctx.stroke()
        p.line([4,-55,14,-33,33,-17],paper,1.5)
        for(let j=0;j<3;j++)p.line([6+4*j,-49+j*11,14+5*j,-43+j*10],mint,1.3)
        ctx.restore()
      }
      if(n>1)p.line([0,-67,23,-64,0,-55],gold,1,true)
      flare(p,0,-65,6,paper);ctx.restore()
    }
    ctx.restore()
    return
  }
  const dir=u.aimLamp??2,dest=net.dest,lit=net.exit(dir),locked=lit===dest
  const yy=Y+156,base=Y+302,s=w*.182
  const target=x+(dest-2)*s
  const aim=dir+(u.reduced?0:(u.lightFrom??0)*(1-ease((now-(u.demoAt??0))/235)))
  p.button('traceNet','回看投影方向',target-23,yy-28,46,58)
  const from=x+(net.cross?2-aim:aim-2)*s
  const mid=net.cross?Y+221:base
  const shape=['moon','sun','star'] as const
  if(net.cross){
    const gx=x+(aim-2)*s*.38
    p.line([x,base,gx,mid,x,mid],'#b7ebff59',1,true)
    p.line([x,base,gx,mid,x,mid],'#77e9ff',2)
  }
  p.line([x,mid,from-19,yy,from+19,yy],locked?'#fff8867d':'#fff6ae44',1,true)
  for(const j of [-1,1])p.line([x,mid,from+j*19,yy],locked?gold:'#fff6ab8a',1.5)
  for(let a=0;a<7;a++){
    const r=(a+t*2.1)%7/7
    flare(p,x*(1-r)+from*r,mid*(1-r)+yy*r,2+3*r,paper)
  }
  if(net.cross){
    glow(p,x,mid,31,mint)
    p.line([x-19,mid,x,mid-12,x+19,mid,x,mid+12,x-19,mid],'#2370ab',1,true)
    p.line([x-19,mid,x,mid-12,x+19,mid,x,mid+12,x-19,mid],paper,1.6)
    p.line([x-9,mid-3,x+8,mid-3,x+5,mid-6],white,2)
    p.line([x+9,mid+3,x-8,mid+3,x-5,mid+6],white,2)
  }
  for(let j=0;j<5;j++){
    const xx=x+(j-2)*s,on=j===lit,goal=j===dest
    if(goal){
      p.circle(xx,yy,22,ink,paper,2.4)
      glow(p,xx,yy,33,locked?gold:mint,.7)
      artPart(p,shape[net.glyph],xx,yy,32)
    }else if(j===net.decoy){
      p.circle(xx,yy,20,ink,'#aabdd5',1.6)
      artPart(p,shape[(net.glyph+1)%3],xx,yy,26)
    }else p.circle(xx,yy,8,ink,'#aabdd5',1.6)
    if(on){
      p.circle(xx,yy,19,locked?'#ffda6747':'#fff3a222',gold,2.2)
      if(!goal&&j!==net.decoy)artPart(p,shape[net.glyph],xx,yy,24)
      if(!goal&&j===net.decoy)p.icon('reset',xx,yy+34,18,'#ffae87')
      p.line([xx-6,yy+28,xx,yy+21,xx+6,yy+28],gold,3)
    }
  }
  if(!locked){
    p.line([target-7,yy-31,target,yy-24,target+7,yy-31],paper,2.5)
    if(live)p.icon(dir<net.lane?'go':'back',x+(dir<net.lane?53:-53),Y+227,29+miss*7,paper)
  }else{
    corona(p,target,yy,23,t,gold)
    p.icon('check',target,yy+36,25,paper)
  }
  buddy(p,1,x+(dest>2?-1:1)*s*1.6,Y+280+Math.sin(t*2)*3,Math.min(w*.26,97))
  const size=locked?67:54
  glow(p,x,base-14,59,locked?gold:mint,locked?.91:.45)
  artPart(p,'lamp',x,base-13,size,88)
  p.circle(x,base-13,15,ink,gold,1.6)
  artPart(p,shape[net.glyph],x,base-13,25)
  const id='haul-'+net.move(dir)
  p.line([x,base+19,x,Y+355],locked?gold:mint,2.5)
  const span=(w-112)/2
  for(const j of [-1,1]){
    const a=j===1?l+w-span:l,off=j===1?dir===4:dir===0
    const by=Y+352+p.button('tilt-'+n+'-'+dir+'-'+(j>0?'r':'l'),j<0?'向左转灯':'向右转灯',a,Y+352,span,58,off)
    tablet(p,a,by,span,58,'#285476','#0c2b46','#72b3c6',false,off)
    const trace=show&&!locked&&Math.sign(net.lane-dir)===j
    if(!off){
      const preview=x+(net.exit(dir+j)-2)*s
      const col=j<0?mint:gold
      p.circle(preview,yy+47,11,ink,col,1.4)
      p.icon(j<0?'back':'go',preview,yy+47,15,col)
    }
    if(trace){
      p.box(a,by,span,58,12,'#ffdb7b30',gold,3)
      const prog=u.reduced?1:clamp((elapsed%980)/720,0,1)
      const via=net.cross?mid:base-55
      const xx=prog<.55?target+(x-target)*prog/.55:x+(a+span/2-x)*(prog-.55)/.45
      const cur=prog<.55?yy+(via-yy)*prog/.55:via+(by+26-via)*(prog-.55)/.45
      p.line([target,yy,x,via,a+span/2,by+5],gold,1.8)
      flare(p,xx,cur,8,gold)
    }
    p.icon(j<0?'back':'go',a+span/2,by+29,29,off?'#62849e':trace?white:j<0?mint:gold)
  }
  if(locked&&show)corona(p,x,base-13,34,t,gold)
  p.pill(id,locked?'点亮':'投影',x-48,Y+352,96,58,locked,17)
}
