import {artPart} from './atelier.ts'
import {type Paint,mint,white,gold} from './paint.ts'
import {flare,glow} from './shine.ts'

// Water is painted behind the ropes. The waterline and foreground spray are in
// hull coordinates, so the two parts stay attached through a roll or a swell.
export function surface(p:Paint,w:number,base:number,bottom:number,zone:number,compact=false){
  const t=p.time,c=p.c,ice=zone===2,night=zone===3
  const h=bottom-base,col=ice?'#93efff':night?'#c2b2ff':mint
  c.save()
  const top=compact?base-h*1.95:base-19
  const grad=c.createLinearGradient(0,top,0,bottom)
  grad.addColorStop(0,'#072a4800')
  grad.addColorStop(compact?.55:Math.min(.48,11/(bottom-top)),night?'#345399':ice?'#1288b4':'#12799c')
  grad.addColorStop(.71,night?'#172f59':'#093858')
  grad.addColorStop(1,'#041e35')
  p.box(0,top,w,bottom-top,0,grad)
  c.clip()
  // A rim of distant chop separates the shore from the navigable water.
  for(let j=0;j<4;j++){
    const path=[]
    for(let k=0;k<=32;k++){
      const u=k/32
      path.push(w*u,base-10+j*3+Math.sin(u*35+j*2+t*1.3)*1.2+Math.cos(u*63-t*1.1)*1.5)
    }
    p.line(path,j===2?col+'ac':'#bdf8ff40',j===2?1.6:.9)
  }
  if(!compact)for(let i=0;i<(p.lean?8:20);i++){
    const z=(i*.617)%1,depth=z*z,Y=base+h*depth
    const pts=[]
    for(let k=0;k<=24;k++){
      const u=k/24
      pts.push(w*u,Y+Math.cos(i+u*21+t*.71)*3+Math.sin(u*42-t*.69)*(2+4*depth))
    }
    p.line(pts,i%3?'#84f6ff12':'#011e3638',1+depth*4)
  }
  for(let i=0;i<(p.lean?26:compact?46:92);i++){
    const z=(i*.38197)%1
    const x=w*((i*.74353+.156)%1)+Math.sin(t*.76+i*1.7)*(3+z*6)
    const y=base-7+(h+8)*z*z+Math.cos(t*1.4+i)*1.1
    const width=(4+z*19)*(1+.43*Math.sin(i*9+t))
    const warm=ice&&Math.abs(Math.abs(x-w/2)-.34*w)<.052*w
    p.line([x-width,y,x-width*.3,y-1,x,y,x+width*.64,y-.3],warm?'#ffce84b8':i%5?col+'49':'#f4feffa3',.9+z)
    if(i%13===0)flare(p,x,y,2.3+Math.sin(i+t*1.8),warm?gold:white)
  }
  if(night){
    for(const d of [-1,1]){
      const path=[]
      for(let j=0;j<5;j++){
        const x=w/2+d*w*(.21+.066*j)
        const z=base+3+(compact?5:29)*(1+Math.sin(j*1.61+d))*.5
        path.push(x,z)
        flare(p,x,z,3+Math.cos(j+t),gold)
      }
      p.line(path,'#ffd69775',1)
    }
  }
  c.restore()
}
export function floe(p:Paint,x:number,y:number,size:number,d=1,low=false){
  const c=p.c;c.save();c.translate(x,y);c.scale(size*d,size*(low?.61:1))
  const t=p.time
  p.line([-23,0,-13,-6,13,-5,24,-1,15,6,-10,7],p.lean?'#2578a3':'#14618c',1,true)
  p.line([-20,1,-14,-25,-8,-19,-2,-38,5,-26,12,-31,19,-5,23,0,6,5,-6,6], '#3687bf',1,true)
  p.line([-14,-25,-8,-19,-2,-38,4,-16,-3,-9,-7,-12,-13,1],'#a1ecff',1,true)
  p.line([-2,-38,6,-17,12,-31,9,-15,20,-3,4,-7],'#57bce4',1,true)
  p.line([-2,-38,-8,-16,-4,-21,-2,-17,1,-21,5,-17],'#f1ffff',1,true)
  p.line([5,-26,12,-31,10,-23,6,-18],'#dbfbff',1,true)
  p.line([-20,1,-12,-1,-6,-12,-2,-8,4,-14,11,-8,13,-11,20,0,-6,4],'#76dfff',1,true)
  p.line([-19,-2,-6,0,4,-4,17,-2,10,2,-10,3],'#cfedff',1,true)
  p.line([-18,-1,-14,-25,-8,-19,-2,-38,5,-26,12,-31,20,-2],white,1.3)
  p.line([-17,3,-6,5,8,4,21,0],'#f2ffff',1.7)
  p.line([4,-4,11,-6,8,-11,11,-16],'#2984c4',1.1)
  p.line([-22,6,-12,7,0,6,13,7,23,5],'#85eaff',1.5)
  flare(p,-2,-33,3+Math.sin(t*3),white)
  c.restore()
}

export function sheen(p:Paint,x:number,y:number,w:number,angle=0){
  if(p.lean)return
  const c=p.c,t=p.time
  c.save();c.translate(x,y)
  c.globalAlpha*=.42
  // Sample strips in reflection order. The bottom of the painted boat is
  // slightly submerged. The mast fades out as the reflected sky ripples.
  for(let i=0;i<7;i++){
    c.save();c.beginPath();c.rect(-w*.64,i*w*.046,w*1.28,w*.042);c.clip()
    c.translate(w*.044*Math.sin(i*3+t*2),0);c.scale(1,-.53);c.rotate(angle)
    artPart(p,'boat',0,-w*.385,w)
    c.restore();c.globalAlpha*=.84
  }
  c.restore()
}
export function wash(p:Paint,x:number,y:number,w:number){
  const t=p.time,c=p.c;c.save();c.translate(x,y);c.scale(w/90,w/90)
  const rise=Math.sin(2.3*t)*1.2
  const lip=[-51,0,-35,-1+rise,-20,1,-4,-1,12,1,21,rise,30,-2,39,-1,48,-4,45,2,30,4,0,6,-30,4,-46,2]
  p.line(lip,'#0a648b',1,true)
  p.line(lip.slice(0,18),'#e0fffc',1.6)
  for(const d of [-1,1]){
    const z=Math.sin(t*2.1+d)
    p.line([d*6,6,d*26,5+z,d*38,6+z,d*51,2+z,d*57,2],'#84eaff',1.3)
    p.line([d*25,1,d*32,-3,d*38,-3,d*43,-6-z*2,d*46,1,d*36,3],'#83f8ffb0',0,true)
    for(let i=0;i<4;i++)p.circle(d*(37+i*4),-3-(1+Math.sin(i+t*2.7))*i,1.45-.21*i,white)
  }
  c.restore()
}
export function adrift(p:Paint,x:number,y:number,w:number,ties:number,ice:boolean){
  const z=w/86,t=p.time,c=p.c,roll=Math.sin(t*1.6)*.021*(4-ties),line=y+w*.38
  sheen(p,x,line,w,roll)
  c.save();c.beginPath();c.rect(x-w,y-w,2*w,line-y+w+1);c.clip()
  c.translate(x,y);c.rotate(roll)
  artPart(p,'boat',0,0,w)
  for(let i=-1;i<=1;i++){
    p.circle(i*15*z,23*z,2.5*z,'#91431e',gold,1)
    p.circle(i*15*z,23*z,1.4*z,white)
  }
  c.restore()
  wash(p,x,line,w)
  if(ice){
    for(const d of [-1,1]){
      const s=z*(.28+.18*ties)
      floe(p,x+d*w*.57,line+1,s,d,true)
      glow(p,x+d*w*.52,line-9,14*z,'#72e8ff',.45)
      if(ties<3)floe(p,x+d*w*.83,line+6,.29*z,-d,true)
    }
  }
}
