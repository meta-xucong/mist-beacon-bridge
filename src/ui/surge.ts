import {sky} from './coast.ts'
import {artPart} from './atelier.ts'
import {type Paint,gold,mint,tau,white} from './paint.ts'
import {age,elementLight,islandLight,glow,corona,ring,stream,spray,whirl,flare,unit} from './shine.ts'
import type {Frame} from './model.ts'

// Wind off each coast. Leave the centre of the field and all puzzle targets clear.
export function weather(p:Paint,w:number,h:number,area:number,t:number,night=false){
  sky(p,w,h,area,t,night)
  const c=p.c,col=night?'#9bbcff':islandLight[area]
  c.save()
  for(const sign of [-1,1]){
    const x=w*(.5+sign*.53)
    glow(p,x,h*.65,h*.65,col,.36)
    const path:number[]=[]
    for(let i=0;i<17;i++){
      const d=Math.sin(t*.65+i*.28)*.039
      path.push(x-sign*(i/16*.16+d)*w,h*(.87-.86*i/16))
    }
    p.line(path,col+'12',w*.045)
    p.line(path,col+'48',1.3)
  }
  let X=0,Y=0
  for(let j=0;j<(p.lean?8:26);j++){
    const f=(j*.38197+t*(.034+j%5*.006))%1
    const x=w*((j*.3417)%1)+Math.cos(6*f+j)*w*.046
    const y=h*(.92-f*.82)
    if(x>w*.35&&x<w*.65&&y>h*.32)continue
    c.save();c.globalAlpha*=Math.sin(f*Math.PI)*.81
    const r=(2+j%5)*Math.min(h/400,1.48)
    if(area===3||night){
      if(X&&Math.hypot(x-X,y-Y)<w*.46)p.line([X,Y,x,y],col+'84',1.2)
      if(j%4===0)flare(p,x,y,r*1.4,col)
      else p.star(x,y,r,white)
      X=x;Y=y
    }else if(area===1){
      p.circle(x,y,r*1.53,'#8ef9ff32','#bcfeffb7',1.2)
      ring(p,x,y,r*1.14,white,1.7,1,3.63,1.22)
    }else{
      c.translate(x,y);c.rotate(area===2?.4*Math.sin(t+j):j+f*7)
      if(area===2)glow(p,0,0,r*3,col,.7)
      if(area===2)artPart(p,'flame',0,0,r*1.65)
      else artPart(p,'leaf',0,0,r*2.9)
    }
    c.restore()
  }
  c.restore()
}

export function battleLight(p:Paint,u:Frame,w:number,h:number,x:number,y:number,s:number,X:number,Y:number,b:number,now:number){
  const m=u.model,c=p.c,col=islandLight[m.area],t=u.reduced?0:now*.001
  const hue=elementLight(m.player.element)
  if(!m.task&&(!m.reef||m.reef.night!==undefined||m.index!==0&&m.index!==3))weather(p,w,h,m.area,t,m.reef?.night!==undefined)
  glow(p,x,y-s*.38,s*.85,hue,m.task?.15:.36)
  const enemyY=Y-b*.46
  // The bridge keeper holds the ropes. Only the wave is a threat here.
  if(m.boss&&!m.joined&&!m.task&&!m.reef?.current){
    const danger=m.reef?m.reef.heavy||m.reef.next>=8:m.revenge>=8
    const signal=!m.fog?gold:m.lighting?col:danger?'#ff784d':'#b396ff'
    corona(p,X,enemyY,b*.61,t*.67,signal,!!m.lighting||!m.fog)
    if(m.fog&&danger&&!m.lighting){
      for(let i=0;i<3;i++)ring(p,X,enemyY,b*(.64+.035*Math.sin(t*4)),signal,4,1,t*.62+i*tau/3,1.47)
    }
  }
  const swap=age(u,'switch',600,now)
  if(swap<1){
    whirl(p,x,y-s*.42,s*.64,swap*4,hue,1-swap)
    spray(p,x,y-s*.33,s*.74,swap,hue)
  }
  const k=Math.min(age(u,'signal',740,now),age(u,'moor',740,now))
  if(k<1){
    c.save();c.globalAlpha*=unit((1-k)*3)
    for(const a of [-1,1])stream(p,w/2,h,X,enemyY,unit(k*1.8),a*h*.17,col,3.2)
    if(k>.4){
      const q=(k-.4)/.6
      spray(p,X,enemyY,b*.92,q,col)
      if(m.area===1)for(const sign of [-1,1])stream(p,X,enemyY,X+sign*b*.99,Y-b,q,19,'#95fcff',2)
      if(m.area===2)whirl(p,X,enemyY,b*.61,q*4,col,1-q)
      if(m.area===3)for(let i=0;i<6;i++)flare(p,X+b*.59*Math.cos(tau*i/6),enemyY+b*.59*Math.sin(tau*i/6),7,col)
    }
    c.restore()
  }
  if((m.canInvite||m.phase==='invite'||m.joined)&&!(m.wild&&u.motion?.damage&&!m.fog&&!u.reduced&&now-u.motion.start<420)){
    corona(p,X,enemyY,b*.516,t,'#ffe194',m.joined)
    const j=u.motion?.kind==='join'?(now-u.motion.start)/950:1
    if(j<1){
      stream(p,X,enemyY,x,y-s*.38,unit(j*1.64),b*.48,'#ff99b9',3)
      spray(p,x+s*.5,y-s*.52,s*.78,(j-.26)/.74,'#ffacc5')
    }
  }
}

// Cast, impact and counter share the existing combat clock.
