import {type Paint,gold,mint,tau,white} from './paint.ts'
import {age,elementLight,islandLight,glow,corona,ring,stream,spray,whirl,flare,unit} from './shine.ts'
import type {Frame} from './model.ts'

// Wind off each coast. Leave the centre of the field and all puzzle targets clear.
export function weather(p:Paint,w:number,h:number,area:number,t:number,night=false){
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
  for(let j=0;j<26;j++){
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
      p.line([0,-r*1.8,r,0,0,r*.88,-r*.55,0],area===2?'#ffba54':'#99ffb7',0,true)
      p.line([0,-r*.8,0,r*.84],white,1)
    }
    c.restore()
  }
  c.restore()
}

export function battleLight(p:Paint,u:Frame,w:number,h:number,x:number,y:number,s:number,X:number,Y:number,b:number,now:number){
  const m=u.model,c=p.c,col=islandLight[m.area],t=u.reduced?0:now*.001
  const hue=elementLight(m.player.element)
  if(!m.task)weather(p,w,h,m.area,t,m.reef?.night!==undefined)
  glow(p,x,y-s*.38,s*.85,hue,m.task?.15:.36)
  const enemyY=Y-b*.46
  if(m.boss&&!m.joined&&!m.task){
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
  const k=Math.min(age(u,'signal',740,now),age(u,'knot',740,now),age(u,'moor',740,now))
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
  if(m.canInvite||m.phase==='invite'||m.joined){
    corona(p,X,enemyY,b*.516,t,'#ffe194',m.joined)
    const j=u.motion?.kind==='join'?(now-u.motion.start)/950:1
    if(j<1){
      stream(p,X,enemyY,x,y-s*.38,unit(j*1.64),b*.48,'#ff99b9',3)
      spray(p,x+s*.5,y-s*.52,s*.78,(j-.26)/.74,'#ffacc5')
    }
  }
}

// Cast, impact and counter share the existing combat clock.
export function salvo(p:Paint,u:Frame,x:number,y:number,s:number,X:number,Y:number,b:number,t:number){
  const m=u.model,a=u.motion!,guard=a.kind==='guard',big=a.kind==='burst'
  const c=p.c,el=m.player.element,hue=elementLight(el)
  y-=s*.46;Y-=b*.41
  const q=unit((t-.058)/.307),power=big?1.7:guard?.72:1
  c.save()
  if(t<.44){
    c.save();c.globalAlpha*=unit((.44-t)*10)
    if(big)whirl(p,x+s*.25,y,s*.62,t*6,hue,.92)
    const bend=s*(guard?.23:.53)
    const xx=x+(X-x)*q,yy=y+(Y-y)*q-4*bend*q*(1-q)
    for(let i=big?-1:0;i<=(big?1:0);i++)stream(p,x,y,X,Y,q,bend+i*s*.29,i?gold:hue,(i?1.8:3.1)*power,.62)
    const r=s*.128*power
    glow(p,xx,yy,r*2.6,hue)
    for(let j=0;j<(big?8:5);j++){
      const angle=t*17+j*tau/(big?8:5)
      c.save();c.translate(xx,yy);c.rotate(angle)
      if(el==='潮'){
        ring(p,0,0,r*.97,'#79fcff',r*.33,1,0,.73)
        p.circle(r*1.38,0,.14*r,white)
      }else if(el==='芽'){
        p.line([0,0,r*.82,-r*.52,r*1.62,0,r*.75,r*.32],hue,0,true)
        p.line([r*.35,0,r*1.4,0],white,1.5)
      }else{
        p.line([0,0,r*.7,-r*.45,r*1.77,-r*.85,r*.88,r*.35],hue,0,true)
        p.line([0,0,r*.76,-r*.21,r*1.19,-r*.38,r*.58,r*.25],gold,0,true)
      }
      c.restore()
    }
    p.circle(xx,yy,r*.62,white,hue,r*.21)
    flare(p,xx,yy,r*.61,gold)
    c.restore()
  }
  if(t>=.32){
    const v=(t-.32)/.61
    spray(p,X,Y,b*(big?1.08:.76),v,hue,big?36:20)
    if(big)spray(p,X,Y,b*.83,(t-.415)/.59,gold,19)
  }
  const edge=x+s*.39
  if(guard&&t>.18){
    const a=unit((t-.18)*5)*unit((1-t)*5)
    c.save();c.globalAlpha*=a
    c.translate(edge,y);c.scale(.6,1)
    const d=s*.54
    glow(p,0,0,d*1.4,'#40fff8',.65)
    for(const dir of [-1,1]){
      p.line([0,-d,dir*d*.84,-d*.56,dir*d*.8,d*.31,0,d],dir>0?'#48daf49b':'#acfdea66',0,true)
      p.line([0,-d,dir*d*.84,-d*.56,dir*d*.8,d*.31,0,d],white,2.5)
    }
    for(let i=0;i<6;i++)ring(p,0,0,d*(1+i*.044),mint,1.6,1,-1.12,2.24)
    p.line([-.38*d,0,-d*.11,d*.28,d*.49,-d*.34],white,5)
    c.restore()
  }
  if((m.boss||m.reef)&&(a.taken>0||guard&&m.lastMoves.at(-1)?.incoming)&&t>.42){
    const k=unit((t-.42)/.3),target=guard?edge+s*.21:x
    c.save();c.globalAlpha*=unit((1-t)*5)
    for(let j=0;j<3;j++)stream(p,X,Y,target,y,k,s*(.12-j*.14),'#6ad1ff',j===0?4:2.3)
    if(t>.68)spray(p,target,y,s*.54,(t-.68)/.32,guard?mint:'#ff936e',18)
    c.restore()
  }
  c.restore()
}
