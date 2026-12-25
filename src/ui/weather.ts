import {fullMist,mistLeft} from './mist.ts'
import {artPart} from './atelier.ts'
import {Paint,clamp,gold,mint,paper,tau} from './paint.ts'
import {glow,ring,flare,rays,ease,unit} from './shine.ts'
import type {Frame} from './model.ts'

// A compact silhouette keeps the same violet colour readable even in the HUD.
export function cloud(p:Paint,x:number,y:number,r:number,flip=1){
  if(r<.4)return
  const c=p.c
  c.save();c.translate(x,y);c.scale(flip*r/24,r/24)
  c.beginPath();c.moveTo(-14,10)
  c.bezierCurveTo(-27,10,-27,-6,-15,-6)
  c.bezierCurveTo(-10,-24,11,-19,12,-6)
  c.bezierCurveTo(26,-9,28,11,14,11)
  c.quadraticCurveTo(4,11,-2,14);c.quadraticCurveTo(-9,15,-14,10)
  c.closePath();c.fillStyle=p.grad(-16,30,'#faf4ff','#b8a1fc','#7e63c0','#392359');c.fill()
  c.strokeStyle='#382262';c.lineWidth=2.2;c.stroke()
  c.beginPath();c.moveTo(-22,0);c.quadraticCurveTo(-20,-6,-14,-5)
  c.bezierCurveTo(-11,-20,8,-20,10,-6);c.quadraticCurveTo(18,-8,21,-3)
  c.strokeStyle='#efeaff';c.lineWidth=2;c.stroke()
  ring(p,-3,-3,8,'#7860bd',2.2,.93,2.57,4.64)
  ring(p,0,-1,5,'#f7e5ff',1.9,.87,-.24,3.53)
  c.restore()
}

// Draw the back of the bank, then the character, then just the feet and sides.
// The open centre stays clear for faces and for the three tower puzzles.
export function shroud(p:Paint,u:Frame,x:number,y:number,s:number,t:number,phase:number,front:boolean){
  const m=u.model
  if(m.joined||m.phase==='invite'||s<32)return
  const max=m.reef?.current?fullMist:m.stage.initialFog
  const hit=u.motion&&!u.reduced&&u.motion.damage>0?u.motion.damage:0
  const q=hit?unit((phase-.25)/.73):1
  const f=m.reef?.finish&&m.fog===1?0:unit((mistLeft(m)+hit*(1-ease(q)))/max)
  const cleared=!m.fog||m.reef?.finish
  const c=p.c,cy=y-s*.41
  if(!front){
    if(cleared){
      glow(p,x,cy,s*.8,'#ffda5b',.75)
      if(!m.task)rays(p,x,cy,s*.83,t*.4,gold,.55)
      return
    }
    // A cool halo behind the character, with banks rising along both flanks.
    // The front veil has a cut-out centre and never covers the creature's face.
    const density=Math.sqrt(f)
    glow(p,x,cy,s*.79,'#4c218f',.85*density)
    c.save();c.globalAlpha*=.85*density
    for(const side of [-1,1]){
      c.save();c.translate(x+side*s*(.27+.017*Math.sin(t*1.57)),y-s*(.22+.20*f))
      c.scale(side,1);c.rotate(-1.08+.05*Math.sin(t))
      artPart(p,'bank',0,0,s*(.76+.48*f),s*(.27+.36*f));c.restore()
    }
    c.restore()
    return
  }
  if(f>.003){
    const spread=(1-Math.sqrt(f))*.39,sway=.018*Math.sin(t*1.66)
    c.save()
    c.globalAlpha*=.24+.76*Math.sqrt(f)
    glow(p,x,y-.09*s,s*.48,'#50178f',.62)
    artPart(p,'bank',x+s*sway,y-s*(.008+.07*f),s*(1.28-spread),s*(.12+.17*f))
    for(const d of [-1,1]){
      c.save();c.translate(x+s*(sway+d*spread),y-s*(.15+.087*f))
      c.scale(d,1);c.rotate(.046*Math.sin(t*1.48+d))
      // Pull two transparent ends apart with every hit.
      c.drawImage(p.images.vapour,0,70,686,493,-s*.671,-s*.27*f,s*.742,s*(.14+.37*f))
      c.restore()
      for(let j=0;j<4;j++){
        const a=(t*.37+j*.25)%1
        const h=(.05+.53*a)*f
        const dx=.43+.13*Math.sin(j*42+t+d)
        flare(p,x+s*d*dx,y-h*s,s*.023*Math.sin(a*Math.PI),'#debeff')
      }
    }
    c.restore()
  }
  if(hit&&q>0&&q<1){
    c.save();c.globalAlpha*=1-q*q
    ring(p,x,cy,s*(.20+ease(q)*.58),cleared?gold:'#f9ecff',3*(1-q))
    for(let i=0;i<(cleared?14:8);i++){
      const a=i*2.4+.32,d=s*(.32+.36*ease(q)+.10*Math.sin(i))
      const X=x+d*Math.cos(a),Y=cy+d*.68*Math.sin(a)-q*q*s*.17
      if(i%3)artPart(p,'bank',X,Y,s*.21*(1-q))
      else flare(p,X,Y,s*.073*(1-q),gold)
    }
    c.restore()
  }
  if(cleared&&!m.task){
    for(let j=0;j<6;j++){
      const a=t*.48+j*tau/6
      flare(p,x+Math.cos(a)*s*.50,cy+Math.sin(a)*s*.43,s*(.025+.012*Math.sin(5*t+j)),j%2?gold:mint)
    }
    if(m.reef?.finish)p.icon('heart',x-s*.32,cy-s*.29,s*.19,'#ff7391')
  }
}

// Curl to the left, towards the boats. The white cap is a wave, never a mountain.
export function breaker(p:Paint,x:number,y:number,r:number,t:number){
  const c=p.c
  c.save();c.translate(x,y);c.scale(r/41,r/41)
  c.beginPath();c.moveTo(43,23)
  c.bezierCurveTo(24,13,40,-30,3,-30)
  c.bezierCurveTo(-21,-30,-28,-8,-22,-1)
  c.bezierCurveTo(-10,-19,10,-9,1,9)
  c.quadraticCurveTo(-10,24,-42,13)
  c.bezierCurveTo(-25,32,15,30,43,23)
  c.fillStyle=p.grad(-30,58,'#9bfffb','#00c5f6','#0064bd','#113877')
  c.fill();c.lineWidth=2.7;c.strokeStyle='#07395c';c.stroke()
  c.beginPath();c.moveTo(-23,-2)
  c.bezierCurveTo(-23,-28,12,-42,26,-12)
  c.strokeStyle='#efffff';c.lineWidth=6;c.stroke()
  c.beginPath();c.moveTo(-19,20)
  c.bezierCurveTo(19,22,14,-5,5,-11)
  c.strokeStyle='#93f5ff';c.lineWidth=3;c.stroke()
  p.line([30,25,15,22,4,25,-10,24,-27,20],paper,2)
  for(let j=0;j<9;j++){
    const u=(j/9+t*.92)%1
    p.circle(-7-u*31,-18-10*Math.sin(Math.PI*u)+26*u*u,1.3+(j%3)*.83,paper)
  }
  c.restore()
}
