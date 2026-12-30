import {sight} from './signalArt.ts'
import {artPart} from './atelier.ts'
import {type Paint,gold,paper,white,mint,ink,clamp} from './paint.ts'
import {age,glow,flare,ring,stream,spray,unit,ease} from './shine.ts'
export function flameSlot(p:Paint,x:number,y:number,on:boolean,s=1){
  p.circle(x,y,13*s,on?'#7c371f':'#0d2f47',on?gold:'#7694ad',1.7)
  if(on){
    artPart(p,'flame',x,y-2*s,21*s,25*s)
    p.circle(x,y+4*s,3.7*s,paper)
  }else p.line([x-5*s,y+4*s,x+5*s,y+4*s],'#7095a9',2)
}
import type {Frame} from './model.ts'

// Brass ribs and a blue glass chamber keep an empty lamp distinct from a burning one.
export function cabin(p:Paint,x:number,y:number,scale:number,lit:boolean,t:number,asking=false){
  const c=p.c;c.save();c.translate(x,y);c.scale(scale,scale)
  if(lit){
    glow(p,0,7,70,'#ffab25',.78)
    // Warm cones cast down from the glass. The wick stays inside the metal ribs.
    c.save();c.translate(0,6)
    for(let j=-2;j<=2;j++){
      c.save();c.rotate(j*.58+.05*Math.sin(t+j))
      c.beginPath();c.moveTo(-4,0);c.lineTo(-16,67);c.lineTo(12,67);c.lineTo(3,0)
      c.fillStyle=p.grad(0,67,'#fff8ab91','#ffda632b','#ffaa2500');c.fill();c.restore()
    }
    c.restore()
  }
  artPart(p,'lamp',0,-4,42)
  const dy=Math.sin(t*6)*1.4
  p.box(-10.9,-3.2,21.7,21.2,3.7,lit?p.grad(-3,21,'#fd721e','#ffb120','#ff7829'):p.grad(-3,21,'#062942','#0d4e68','#37cbd4'))
  if(lit){
    glow(p,0,7,24,'#ffae20',.80)
    c.beginPath();c.moveTo(-1,16);c.bezierCurveTo(-11,14,-6,7,-5,5)
    c.quadraticCurveTo(-4,10,-2,7);c.quadraticCurveTo(2,2,0,-2+dy)
    c.bezierCurveTo(9,5,10,15,-1,16);c.fillStyle=p.grad(0,16,'#fff4a0','#fffde0','#ffe162');c.fill()
    flare(p,0,10,4+Math.sin(t*5),gold)
  }else if(asking)p.text('?',0,7,17,white,'center',16,900)
  else {p.star(0,7,8,'#68efff');p.star(0,7,4,white)}
  p.line([-8,0,-8,12],paper+'b0',1.2)
  p.line([8,9,8,14,6,16],white+'9a',1)
  c.restore()
}
function lampY(h:number,night:boolean){
  return night?Math.min(127,h*.30)+90:Math.max(107,h*.31)
}
// Only merge when every partner already participates in the opening rescue.
export function firstBurst(m:Frame['model']){
  if(!m.reef?.finisher||m.reef.left||m.task||m.pending)return false
  if(!m.total&&m.stage?.node==='1-1')return true
  return m.total===1&&m.stage?.node==='1-2'&&m.isVoyage&&!m.duel&&!m.job&&
    m.helper?.pet==='F04'&&m.party.every(a=>a.id===m.player.id||a.id===m.helper?.pet)
}
export function lanternField(p:Paint,u:Frame,w:number,h:number,now:number){
  const m=u.model,r=m.reef
  if(!r||m.reply||r.ready||m.afterWin||m.meeting||m.lighting||!['choose','ask'].includes(m.phase)&&!m.task||!m.task?.skill&&m.task)return
  if(h<244||r.night!==undefined&&h<350)return
  const t=u.reduced?0:now*.001,open=!!m.task,spent=firstBurst(m),lit=!open&&!!r.left
  // The belfry already occupies the centre of this painting.
  const x=m.index===4&&r.night===undefined?w*.263:w*.5,y=lampY(h,r.night!==undefined)
  const s=clamp(Math.min(h/460,w/420),.72,1.12)
  const k=age(u,'lit',640,now)
  const c=p.c;c.save()
  if(!spent&&!open&&!lit&&m.phase==='choose'&&u.panel==='play')p.button('wick',m.duel?'点灯，答对后接力':'点灯，答对后出两招',x-25,y-26,50,54)
  const mount=r.night!==undefined?Math.min(127,h*.30)+47:0
  const zoom=s*(1+Math.sin(k*Math.PI)*.14),pin=y-33*zoom
  p.line([x,mount,x,pin],'#533a2b',3.4)
  p.line([x-1,mount,x-1,pin],'#ffd273',1)
  for(let dy=pin-5;dy>=mount+3;dy-=11*s){
    c.save();c.translate(x,dy);c.scale(.56,1);c.beginPath();c.arc(0,0,4.3*s,0,Math.PI*2)
    c.strokeStyle='#ffe9aa';c.lineWidth=1.25;c.stroke();c.restore()
  }
  c.translate(x,pin);c.rotate(Math.sin(t*2)*.079);c.translate(0,y-pin)
  if(!spent&&!open&&!lit&&!r.finisher)sight(p,0,1*s,36*s,'ready',t)
  else if(lit)glow(p,0,5*s,44*s,'#ffbd28',.56)
  cabin(p,0,0,zoom,lit,t,open)
  if(spent){
    const target=Math.min(130,h*.24)
    for(let i=1;i<=6;i++){
      const k=(i+(u.reduced?0:t*2%1))/7
      p.star(-target*k,27+target*k*(1-.28*k),3+3*k,gold)
    }
  }
  if(lit){
    for(let i=0;i<2;i++)flameSlot(p,(i*2-1)*11,40*s,i<(m.duel?r.left-2:r.left),.76)
    for(let j=0;j<7;j++){
      const a=(t*.59+j*.173)%1
      p.star(s*(19+9*Math.sin(j*37+t*2))*(j%2?1:-1),s*(23-63*a),3*Math.sin(Math.PI*a),paper)
    }
  }
  if(!open&&lit&&k<1)spray(p,0,0,49*s,k,gold)
  c.restore()
}
// Each flame is one action. The circular burst gauge is a separate resource.
export function fillOars(p:Paint,u:Frame,w:number,y:number,now:number){
  const r=u.model.reef!
  if(!r.left||r.ready||u.model.reply||u.model.task||u.model.phase!=='choose')return
  const flames=u.model.duel?r.left-2:r.left
  const x=(w-Math.min(640,w-20))/2+104
  const k=age(u,'lit',558,now)
  const field=y-Math.round(u.model.index===1||u.model.boss?clamp(Math.min(y-258,y*.318),80,212):clamp(y*.247,80,128))
  const night=r.night!==undefined
  const source=field<244||night&&field<350?y-34:lampY(field,night)+15
  const fork=Math.max(source+1,field+19)
  if(k<.69){
    const q=unit(k/.48)
    const c=p.c;c.save();c.globalAlpha*=unit((.69-k)*5)
    stream(p,u.model.index===4&&!night?w*.263:w/2,source,w/2,fork,q,0,gold,2.7,.81)
    if(q===1)spray(p,w/2,fork,30,(k-.48)/.21,gold,10)
    c.restore()
  }
  for(let j=0;j<2;j++){
    const xx=x+j*26,yy=y+26,q=unit((k-.43-j*.068)*2.06)
    if(j<flames){
      if(q>0&&q<1){
        // Keep the light in the water and out of the player's answer area.
        stream(p,w*.5,fork,xx,yy,1-(1-q)**2,32+j*22,j?mint:gold,2.8,.62)
      }
      glow(p,xx,yy,24+(1-q)*8,'#ffc43a',.55)
      if(k<1&&q>.74)flare(p,xx,yy-8,7*(1-k)*2.8,gold)
    }
    flameSlot(p,xx,yy,j<flames,.94)
  }
}

export function braid(p:Paint,x:number,y:number,X:number,Y:number,dip:number,lit:boolean,t:number){
  const c=p.c,n=Math.max(2,Math.round(Math.hypot(X-x,Y-y)/15))
  const path:number[]=[]
  for(let j=0;j<=n;j++){
    const a=j/n
    path.push(x+(X-x)*a,y+(Y-y)*a+4*a*(1-a)*dip)
  }
  p.line(path,'#382136dc',7.8)
  for(let j=0;j<n;j++){
    const a=path[j*2],b=path[j*2+1],dx=path[j*2+2]-a,dy=path[j*2+3]-b
    c.save();c.translate(a,b);c.rotate(Math.atan2(dy,dx))
    p.crop(p.images.dockyard,44+(j%5)*228,275,228,82,-.62,-3.6,Math.hypot(dx,dy)+1.2,7)
    c.restore()
  }
  if(lit){
    const k=(t*1.25)%1
    flare(p,x+(X-x)*k,y+(Y-y)*k+4*k*(1-k)*dip,6,gold)
  }
}
export function grip(p:Paint,x:number,y:number,s:number,t:number,pull:number,lit:boolean){
  const c=p.c;c.save();c.translate(x,y);c.scale(s,s)
  if(lit){glow(p,0,0,35,'#ffac33',.57);ring(p,0,0,26,'#fff3a3',2)}
  p.circle(0,0,19,'#073650','#49271a',3)
  artPart(p,'ring',0,-2.5,48)
  if(!lit)p.circle(0,0,23,'#12355567')
  if(lit){
    for(const j of [0,1]){
      const a=-6+8*j+(1-pull)*Math.sin(t*5)*3
      p.line([-8,a,0,a+6,8,a],j?gold:paper,3.5)
    }
    flare(p,-13,-11,7,gold)
  }else p.icon('lock',0,0,17,'#a7c5cb')
  c.restore()
}
export function crestWave(p:Paint,x:number,y:number,r:number,t:number){
  for(let i=0;i<3;i++){
    const k=(t*.86+i/3)%1
    const c=p.c;c.save();c.globalAlpha*=1-k
    ring(p,x,y,r*(.31+.68*k),'#9bfff3',3,.19,.21,2.68)
    ring(p,x,y,r*(.19+.62*k),white,2,.21,3.8,2.2)
    c.restore()
  }
}
