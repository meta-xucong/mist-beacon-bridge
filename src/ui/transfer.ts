import {type Paint,gold,ink,mint,paper,white} from './paint.ts'
import {artPart} from './atelier.ts'
import {ease,unit,glow,flare} from './shine.ts'
import {crestWave} from './rigging.ts'

// Progress is a presentation parameter. Only an already secured anchor can
// take the load. In a still frame the committed end state is always visible.
export function bridgeLoad(fixed:boolean,progress:number){
  const q=fixed?unit(progress):0
  const hook=ease(q/.35),tight=ease((q-.28)/.32),release=ease((q-.60)/.4)
  return {hook,tight,release,roots:1-release,slack:19*(1-tight),crab:134*release}
}

// The top is a narrow load-bearing arch. It stays on the two masonry
// piers even when the cables are let out and the road returns to level.
export function arch(p:Paint,x:number,top:number,r:number,foot:number,k:number){
  const knots:number[]=[]
  for(let j=-12;j<=12;j++){
    const u=j/12
    knots.push(x+r*u,top+(foot-top)*u*u)
  }
  p.line(knots,'#071d2a',9*k)
  p.line(knots,'#daa562',6*k)
  p.line(knots,'#16515b',3.5*k)
  for(const d of [-1,1]){
    for(const n of [.33,.67,.9,1]){
      const xx=x+r*n*d,yy=top+(foot-top)*n*n
      p.circle(xx,yy,(n===1?5:2.8)*k,gold,ink,1.2*k)
    }
    p.line([x+9*k*d,top,x+5*k*d,top+8*k],ink,4*k)
    p.line([x+9*k*d,top,x+5*k*d,top+8*k],gold,1.6*k)
  }
  p.box(x-10*k,top-4*k,20*k,10*k,3*k,'#703718',gold,1.6*k)
  p.circle(x,top+1*k,2*k,paper)
}
export function hanger(p:Paint,x:number,y:number,to:number,k:number){
  p.line([x,y,x,to],ink,7*k)
  p.line([x,y,x,to],gold,3*k)
  for(let yy=y+5*k;yy<to-2*k;yy+=6*k)p.line([x-2*k,yy,x+2*k,yy],paper,1.4*k)
}

export function clasp(p:Paint,x:number,y:number,k:number,locked:boolean){
  const c=p.c
  c.save();c.translate(x,y);c.scale(k,k)
  glow(p,0,4,37,locked?mint:gold,.83)
  p.circle(0,0,14,ink,locked?mint:gold,2)
  artPart(p,'ring',0,0,29)
  if(locked){
    artPart(p,'anchor',0,16,36)
    p.line([-11,0,11,0],ink,6)
    p.line([-11,0,11,0],paper,3)
    for(const d of [-1,1])p.circle(11*d,0,3,gold,ink,1)
    p.circle(19,17,10,'#075849',mint,1.6)
    p.icon('check',19,17,15,white)
  }
  c.restore()
}

// Amber wick, loop and twin red streamers belong only to the furnace lamp.
// The green pennant is reserved for the separate boat carrying shore fuel.
export function wick(p:Paint,x:number,y:number,k:number,t:number,burning:boolean){
  const c=p.c
  c.save();c.translate(x,y);c.scale(k,k)
  if(burning)glow(p,0,4,48,'#ffaf28',.88)
  p.circle(0,-26,6,ink,gold,2)
  for(const d of [-1,1]){
    const u=d*4+Math.sin(t*2)*2
    p.line([10*d,-17,18*d,-14,17*d+u,9,11*d+u,3],'#e94e39',1,true)
    p.line([11*d,-16,17*d,-14,16*d+u,5],gold,1.2)
  }
  p.box(-13,-16,26,33,9,p.grad(-16,33,'#482034','#8e341b','#3a1825'),gold,2)
  p.box(-9,-12,18,24,7,burning?'#e57516':'#163a54',paper,1)
  if(burning){
    artPart(p,'flame',0,0,17,24)
    flare(p,0,6,6+1.3*Math.sin(t*4),white)
  }else{
    glow(p,0,4,17,'#ff951c',.75)
    artPart(p,'flame',0,3,13,16)
    flare(p,0,6,3,paper)
  }
  for(const d of [-1,1])p.box(-16,d*17-2,32,5,2,gold,'#71351d',1.3)
  p.line([-13,-19,0,-24,13,-19],gold,2,true)
  p.circle(0,22,3,paper,gold,1)
  c.restore()
}

export function lampBoat(p:Paint,x:number,y:number,k:number,t:number,lamp:boolean){
  const c=p.c
  c.save();c.translate(x,y);c.scale(k,k)
  crestWave(p,0,32,50,t)
  artPart(p,'boat',-6,3,83)
  p.line([33,12,33,-39,19,-39],ink,6)
  p.line([33,12,33,-39,19,-39],gold,2)
  if(lamp)wick(p,19,-19,.67,t,false)
  else p.circle(19,-36,3,ink,gold,1.5)
  c.restore()
}

export const furnaceY=(h:number)=>Math.max(85,h*.255)

// Reuse the same arched firebox at the dock, at the fog gate and in combat.
// A dim hearth can receive fire. Only a won encounter shows a full blaze.
export function hearth(p:Paint,x:number,y:number,k:number,n:number,won:boolean,t:number,sockets=3){
  const c=p.c
  c.save();c.translate(x,y);c.scale(k,k)
  if(won||n)glow(p,0,1,46,won?'#ffbe3b':'#ff7632',.85)
  p.box(-36,-39,72,79,31,p.grad(-39,79,'#eda252','#994c39','#512431'),'#492436',3)
  for(let j=0;j<9;j++){
    const a=j*Math.PI/8
    p.line([35*Math.cos(a),-3-35*Math.sin(a),25*Math.cos(a),-3-25*Math.sin(a)],'#ffe199',2)
  }
  p.box(-26,-27,52,61,23,p.grad(-27,61,'#160f27',won?'#fc7225':n?'#8e3822':'#402338'),gold,2)
  p.box(-40,25,80,12,4,'#683226','#ffc275',2)
  for(let j=0;j<sockets;j++){
    const xx=(j-(sockets-1)/2)*15,on=won||j<n
    p.circle(xx,12,6,on?'#ffb126':'#161935',on?paper:'#dd9352',1.5)
    if(on)artPart(p,'flame',xx,won?1:8,won?19:12,won?32+5*Math.sin(j+3*t):16)
  }
  c.restore()
}

export function lampJourney(step:number){
  const q=unit(step),lift=ease(q/.32),walk=q*q*(3-2*q),lower=ease((q-.72)/.28)
  return {x:-100+178*walk,y:7-54*lift+32*lower,arrived:q>=.96}
}

// This is a single passing of the lamp, never a loop and never a reward.
export function deliverLamp(p:Paint,enemy:number,t:number,progress:number){
  const {x,y,arrived}=lampJourney(progress)
  glow(p,5,-16,102,'#ef9e39',.28)
  lampBoat(p,-119,26,1,t,false)
  p.sprite(enemy,-19,73,102)
  hearth(p,116,5,1.1,0,false,t)
  p.line([105,-44,78,-44,78,-35],ink,7)
  p.line([105,-44,78,-44,78,-35],gold,3)
  for(let i=0;i<=16;i++){
    const q=i/17,d=lampJourney(q)
    if(q<progress&&Math.abs(x-d.x)>20)p.circle(d.x,d.y,2.5,gold)
  }
  for(const q of [.33,.61]){
    const d=lampJourney(q)
    if(progress>q+.12)p.icon('go',d.x,d.y,17,paper)
  }
  wick(p,x,y,.96,t,true)
  if(arrived)flare(p,78,-36,8,paper)
  artPart(p,'veil',117,16,98,46)
  for(const d of [-1,1]){
    const X=116+d*24
    p.line([X-12,58,X,22,X+12,58],'#76d9fdce',1,true)
    p.line([X-12,58,X,22,X+7,44],white,2)
  }
}

export function feedHearth(p:Paint,x:number,y:number,k:number,lit:number,won:boolean,t:number){
  const c=p.c
  c.save();c.translate(x,y);c.scale(k,k)
  hearth(p,3,0,1,lit,won,t)
  p.line([5,-38,-35,-38,-35,-28],ink,6)
  p.line([5,-38,-35,-38,-35,-28],gold,2)
  wick(p,-35,-10,.73,t,true)
  p.icon('go',-12,-4,14,paper)
  c.restore()
}

// Close-up of the live mechanism. The hulls and keeper live in the channel below.
import type {Frame} from './model.ts'
import {braid} from './rigging.ts'
export function bridgeWork(p:Paint,u:Frame,size:number,t:number,stroke:number){
  const r=u.model.reef!,z=r.current!,c=p.c
  const k=size/150,stage=r.done,sea=stage===1,secured=stage===3||!!r.ready
  const marks=stage===0?z.bolts:sea?z.ferry:z.gate
  const pass=sea&&z.route==='fast'?2:sea?3:2
  const bright=secured||stage===0&&z.post
  const spin=marks*.55-.55*(1-ease((stroke-.22)*2.3))
  const glowColor=secured?mint:z.drift?'#ff9572':gold
  c.save();c.scale(k,k);c.translate(0,-70)
  glow(p,0,-4,72,glowColor,.46)
  for(const d of [-1,1]){
    const x=d*47,yy=-29
    const live=marks>=(d===-1?1:pass)||secured
    braid(p,x,-71,x,yy,1,live,t)
    braid(p,x,yy,0,14,live?2:10,live,t)
    c.save();c.translate(x,yy);c.rotate(spin*d)
    artPart(p,'wheel',0,0,36);c.restore()
    p.circle(x,yy,9,live?'#096359':ink,live?mint:paper,1.7)
    if(live)p.icon('check',x,yy,14,white)
    else p.circle(x,yy,3,gold)
  }
  p.circle(0,9,43,'#092741dc',glowColor,2.7)
  p.circle(0,9,39,'#0c4157','#70a19a',1.4)
  for(let j=0;j<16;j++){
    const a=j*Math.PI/8
    p.circle(41*Math.sin(a),9+41*Math.cos(a),1.35,paper)
  }
  if(!stage){
    artPart(p,'anchor',0,9,63)
    if(z.bolts===2&&!z.post)artPart(p,'shield',0,12,39)
  }else if(sea){
    crestWave(p,0,20,63,t)
    for(let j=0;j<3;j++){
      const x=(z.drift?-1:1)*(j-1)*17
      c.save();c.translate(x,-5);if(z.drift)c.scale(-1,1)
      p.icon('go',0,0,18,j<marks?mint:paper);c.restore()
    }
  }else{
    for(const d of [-1,1]){
      c.save();c.translate(31*d,17);c.rotate(d*(secured?0:marks>Number(d===1)?.22:.83))
      artPart(p,'board',-15*d,0,32,10);c.restore()
      artPart(p,'wheel',31*d,17,14)
    }
    if(!secured)p.line([-8,-10,0,-3,8,-10],gold,4)
  }
  if(bright){
    p.circle(28,36,15,'#065a52',mint,2)
    p.icon('check',28,36,21,white)
  }
  if(stroke>.24&&stroke<.76)flare(p,0,6,18*Math.sin(Math.PI*(stroke-.24)/.52),paper)
  c.restore()
}
