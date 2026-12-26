import type {Frame} from './model.ts'
import {type Paint,white,mint,gold,tau} from './paint.ts'
import {artPart} from './atelier.ts'
import {ease,unit,glow,flare,ring,stream,elementLight} from './shine.ts'

const {cos,sin,PI,min,max}=Math
const pulse=(t:number,a:number,b:number)=>sin(PI*unit((t-a)/(b-a)))
// A crest and its hollow underside share the same tip. The foam rolls over it.
function surf(p:Paint,x:number,y:number,w:number,v:number){
  if(v<=0||v>=1||w<1)return
  const c=p.c
  c.save();c.translate(x,y);c.scale(w/100,w/100)
  c.globalAlpha*=min(1,v*7,(1-v)*3)
  c.beginPath();c.moveTo(0,0)
  c.bezierCurveTo(20,-53,75,-17,94,9)
  c.quadraticCurveTo(109,26,128,22);c.lineTo(136,38)
  c.quadraticCurveTo(77,50,6,34)
  c.bezierCurveTo(45,24,35,-12,0,0)
  c.fillStyle=p.grad(-26,70,'#efffff','#2ef7fb','#0188cf','#123778','#52e7eb')
  c.fill();c.strokeStyle='#90ffff';c.lineWidth=1.6;c.stroke()
  c.beginPath();c.moveTo(0,0);c.bezierCurveTo(15,-35,49,-31,74,-10)
  c.quadraticCurveTo(54,-17,46,-13);c.quadraticCurveTo(27,-26,0,0)
  c.fillStyle='#edffff';c.fill()
  for(let i=0;i<4;i++){
    c.beginPath();c.moveTo(7+7*i,34+i)
    c.bezierCurveTo(43+11*i,28,47+8*i,-16-i*4,8+i,-3)
    c.strokeStyle=i%2?'#80ffffc7':'#f6fffcc9';c.lineWidth=2.3-i*.41;c.stroke()
  }
  for(let i=0;i<(p.lean?8:21);i++){
    const q=(.38*i+v*.72)%1
    p.circle(q*78,-25*sin(q*PI)-6*cos(i*7+q*12)-4,1.15+i%3*.67,white)
  }
  c.restore()
}
function leaves(p:Paint,x:number,y:number,X:number,Y:number,k:number,s:number,large:boolean){
  const c=p.c
  for(const dir of large?[-1,1]:[-1]){
    const branch:number[]=[]
    for(let i=0;i<=22;i++){
      const q=k*i/22,bend=dir*s*4*q*(1-q)*(.18+.078*sin(9*q-3*k))
      branch.push(x+q*(X-x),y+q*(Y-y)+bend)
    }
    p.line(branch,'#0d5341',s*.059);p.line(branch,'#a2ef49',s*.035);p.line(branch,'#fffc86',s*.013)
    for(let j=3;j<=21;j+=3){
      const side=j%2?1:-1
      c.save();c.translate(branch[2*j],branch[2*j+1]);c.rotate(side*dir*(.48+.2*sin(k*7+j)))
      c.scale(1,side*dir);artPart(p,'leaf',s*.05,-s*.04,s*(.09+.093*k));c.restore()
    }
  }
}
function cast(p:Paint,el:string,x:number,y:number,X:number,Y:number,s:number,k:number,big:boolean){
  const c=p.c,hue=elementLight(el),r=s*(big?.167:.104),q=ease(k*.68)/ease(.68)
  const front=x+q*(X-x),level=y+q*(Y-y)
  if(el==='芽'){
    leaves(p,x,y,X,Y,q,s,big)
    glow(p,front,level,r*1.8,hue)
    artPart(p,'leaf',front,level,r*1.36)
  }else if(el==='焰'){
    for(const d of big?[-1,1,0]:[0]){
      const bend=s*(.09+d*.28),dy=level-4*bend*q*(1-q)
      const angle=Math.atan2(Y-y-4*bend*(1-2*q),X-x)
      stream(p,x,y,X,Y,q,bend,d?gold:hue,d?2:4,.48)
      c.save();c.translate(front,dy);c.rotate(angle-Math.PI*.76)
      glow(p,0,0,r*2.4,hue,.75)
      artPart(p,'fire',0,0,r*(d?1.57:2.6));c.restore()
    }
  }else{
    const d=r*(big?1.13:.71)*sin(PI*q)
    for(let j=0;j<2;j++){
      const path:number[]=[]
      for(let i=0;i<17;i++){
        const v=max(0,q-(16-i)*.035),a=v*9-k*6+j*PI
        path.push(x+v*(X-x),y+v*(Y-y)+d*sin(a))
      }
      p.line(path,j?'#148ef7bf':'#0beada9c',r*.61);p.line(path,j?mint:white,r*.15)
    }
    glow(p,front,level,r*2.3,'#00daff',.72)
    artPart(p,'bubble',front,level,2.2*r)
    ring(p,front,level,r*1.26,'#efffff',2,.93,9*k,4)
  }
  flare(p,front,level,r*.39,gold)
}
function scatter(p:Paint,x:number,y:number,s:number,v:number,element:string,guard=false){
  if(v<0||v>=1)return
  const c=p.c,col=guard?'#80ffff':elementLight(element),n=p.lean?9:19
  c.save();c.globalAlpha*=1-v*v
  for(let i=0;i<n;i++){
    const a=i*2.4,range=s*(.19+(i%7)*.055)
    const dx=guard?range*(.2+.92*Math.abs(cos(a))):range*cos(a)
    const dy=range*(sin(a)-.43)
    const X=x+dx*ease(v),Y=y+dy*ease(v)+s*.42*v*v
    const r=(1-v*.72)*s*(.014+.006*(i%5))
    if(i%4===0){p.star(X,Y,r*1.4,i%8?white:gold);continue}
    c.save();c.translate(X,Y);c.rotate(a+v*4)
    if(!guard&&element==='芽')artPart(p,'leaf',0,0,r*3.1)
    else if(!guard&&element==='焰')artPart(p,'flame',0,0,r*1.66)
    else {c.scale(1,.61);p.circle(0,0,r,'#44cef4bb',col,.87);p.circle(r*.23,-.24*r,r*.39,white)}
    c.restore()
  }
  c.restore()
}
export function exchange(p:Paint,u:Frame,x:number,y:number,s:number,X:number,Y:number,b:number,t:number,now:number){
  const m=u.model,move=u.motion,c=p.c
  const gap=X-x,S=min(s,gap*.74),edge=x+min(.592*S,.44*gap),iy=y-s*.46
  const hx=X-b*.237,hy=Y-b*.35
  for(const tail of u.tails??[]){
    if(m.reef?.current&&!tail.guard)continue
    scatter(p,tail.guard?edge+S*.15:hx,tail.guard?iy:hy,S,(now-tail.at)/370,tail.element,tail.guard)
  }
  if(!move||t<0||t>1.04||!['guard','burst','light'].includes(move.kind)||m.task||u.reduced)return
  const guard=move.kind==='guard',big=move.kind==='burst',el=m.player.element,hue=elementLight(el)
  const counter=m.boss||m.reef?move.taken>0||guard&&!!m.lastMoves.at(-1)?.incoming:false
  const ox=x+S*(m.player.id==='F02'&&!guard?.41:.236),oy=y-s*(m.player.id==='F01'?.53:m.player.id==='F02'&&!guard?.4:.34)
  const connects=!m.reef?.current
  if(connects&&t<.37){
    c.save();c.globalAlpha*=unit((.37-t)*14)
    glow(p,ox,oy,S*.3,hue,.85*pulse(t,0,.28))
    cast(p,el,ox,oy,hx,hy,S,unit((t-.045)/.238),big)
    c.restore()
  }
  if(connects&&t>=.27){
    const v=unit((t-.27)/.71)
    glow(p,hx,hy,S*(big?.42:.28),hue,.7*(1-v))
    ring(p,hx,hy,S*(big?.49:.31)*ease(v),hue+'b9',3*(1-v))
    flare(p,hx,hy,S*(big?.23:.12)*pulse(v,0,.5),gold)
    scatter(p,hx,hy,S*(big?1.32:.87),v,el)
  }
  if(counter&&t>.38&&t<.86){
    const v=(t-.38)/.48,z=unit(v/.62),dest=guard?edge+S*.165:x+S*.23
    const tip=hx+(dest-hx)*z
    // Fit the complete foam curl in front of the enemy, even in portrait.
    const width=min(S*.81,(X-tip+b*.09)/1.36)
    const origin=m.reef?.current?y:hy
    surf(p,tip,origin+(iy-origin)*z,width,v)
  }
  if(guard){
    const a=unit((t-.14)*5.3)*unit((1-t)*6)
    if(!a)return
    const k=counter?pulse(t,.65,.89):0
    const sx=edge+(.055-.055*k)*S,sy=iy+.08*S*(1-a)
    c.save();c.globalAlpha*=a;c.translate(sx,sy);c.rotate(-.12+.16*k)
    glow(p,0,0,S*.48,mint,.43)
    for(let j=0;j<3;j++)ring(p,-.17*S,0,S*(.396+.02*j),j?'#75ffffb0':white,1.3,.97,-1.12,2.24)
    artPart(p,'shield',0,0,S*(.38+.042*a))
    flare(p,S*(.22*unit(t*2-.3)-.11),-S*.15,7*pulse(t,.26,.65),gold)
    c.restore()
    flare(p,sx+S*.18,iy,k*S*.14,mint)
    if(counter)scatter(p,sx+S*.18,iy,S,(t-.66)/.35,'潮',true)
  }else if(counter)scatter(p,x+S*.21,iy,S*.67,(t-.66)/.35,'潮')
}
