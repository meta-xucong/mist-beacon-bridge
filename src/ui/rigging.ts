import {type Paint,gold,paper,white,mint,ink,clamp} from './paint.ts'
import {age,glow,flare,ring,stream,spray,unit,ease} from './shine.ts'
import {paddle} from './pictures.ts'
import type {Frame} from './model.ts'

// Brass ribs and a blue glass chamber keep an empty lamp distinct from a burning one.
export function cabin(p:Paint,x:number,y:number,scale:number,lit:boolean,t:number,asking=false){
  const c=p.c;c.save();c.translate(x,y);c.scale(scale,scale)
  const brass='#ffcc63',edge='#562d19',cold='#83efff'
  if(lit)glow(p,0,0,52,'#ffb42e',.88)
  p.circle(0,-23,6,'#123348',edge,4)
  ring(p,0,-23,6,brass,2)
  p.line([-14,-13,-19,-11,-15,14,15,14,19,-11,14,-13],edge,0,true)
  p.box(-13,-13,26,27,6,p.grad(-13,27,...lit?['#ff7225','#fff9ad','#ffa728']:['#10243d','#125473','#1fbcc7']),brass,1.3)
  for(const d of [-1,1]){
    p.line([d*19,-11,d*17,5,d*14,14],brass,2.2)
    p.line([d*12,-12,d*10,11],lit?paper:cold,1)
    p.line([d*4,-11,d*8,-9,d*9,4],white+'60',1)
  }
  p.line([-19,-12,-9,-20,9,-20,19,-12,16,-9,-16,-9],edge,0,true)
  p.line([-17,-13,-8,-19,8,-19,17,-13],brass,0,true)
  p.line([-17,-12,17,-12],paper,2)
  p.box(-17,12,34,7,3,p.grad(12,7,paper,brass,'#ad551c'),edge,1.6)
  p.box(-9,19,18,3,1,brass,edge)
  if(lit){
    const dy=2*Math.sin(t*6)
    p.line([-8,6,-7,-3,-3,0,2,-12+dy,6,-3,8,5,4,11,-4,11],'#ff7d16',0,true)
    p.line([-5,6,0,-6+dy,5,6,1,10,-3,9],'#fffdd1',0,true)
    flare(p,0,3,6+Math.sin(t*5),gold)
  }else if(asking)p.text('?',0,1,20,white,'center',18,900)
  else {p.star(0,1,8,cold);p.star(0,1,4,white)}
  c.restore()
}
function lampY(h:number,night:boolean){
  return night?Math.min(127,h*.30)+90:Math.max(107,h*.31)
}
export function lanternField(p:Paint,u:Frame,w:number,h:number,now:number){
  const m=u.model,r=m.reef
  if(!r||r.ready||m.afterWin||m.meeting||m.lighting||!['choose','ask'].includes(m.phase)&&!m.task||!m.task?.skill&&m.task)return
  if(h<244||r.night!==undefined&&h<350)return
  const t=u.reduced?0:now*.001,open=!!m.task,lit=!open&&!!r.left
  const x=w*.5,y=lampY(h,r.night!==undefined)
  const s=clamp(Math.min(h/460,w/420),.72,1.12)
  const k=age(u,'lit',640,now)
  const c=p.c;c.save()
  if(!open&&!lit&&m.phase==='choose'&&u.panel==='play')p.button('wick','点灯，答对后出两招',x-25,y-26,50,54)
  const mount=r.night!==undefined?Math.min(127,h*.30)+47:0
  p.line([x,mount,x,y-20*s],'#39223abe',3)
  for(let dy=y-34*s;dy>=mount;dy-=9*s)p.circle(x,dy,1.5,gold)
  c.translate(x,y);c.rotate(Math.sin(t*2)*.07)
  glow(p,0,0,55*s,lit?'#ffbd28':'#43e4ff',.82)
  if(lit||open)ring(p,0,0,31*s,lit?'#fff9c0':'#9beaff',1.3,1,t,4.6)
  cabin(p,0,0,s*(1+Math.sin(k*Math.PI)*.21),lit,t,open)
  if(lit)for(let i=0;i<r.left;i++)p.star((i*2-r.left+1)*10,32*s,6,gold)
  if(k<1)spray(p,0,0,74*s,k,gold)
  c.restore()
}
// The two oars refer to moves, never the burst resource.
export function fillOars(p:Paint,u:Frame,w:number,y:number,now:number){
  const r=u.model.reef!
  if(!r.left||r.ready||u.model.task||u.model.phase!=='choose')return
  const x=(w-Math.min(640,w-20))/2+104
  const k=age(u,'lit',558,now)
  const field=y-Math.round(clamp(y*.247,80,128))
  const night=r.night!==undefined
  const source=field<244||night&&field<350?y-34:lampY(field,night)+15
  const fork=Math.max(source+1,field+19)
  if(k<.69){
    const q=unit(k/.48)
    const c=p.c;c.save();c.globalAlpha*=unit((.69-k)*5)
    stream(p,w/2,source,w/2,fork,q,0,gold,2.7,.81)
    if(q===1)spray(p,w/2,fork,30,(k-.48)/.21,gold,10)
    c.restore()
  }
  for(let j=0;j<2;j++){
    const xx=x+j*21,yy=y+35,q=unit((k-.43-j*.068)*2.06)
    if(j<r.left){
      if(q>0&&q<1){
        // Keep the light in the water and out of the player's answer area.
        stream(p,w*.5,fork,xx,yy,1-(1-q)**2,32+j*22,j?mint:gold,2.8,.62)
      }
      glow(p,xx,yy,24+(1-q)*8,'#ffc43a',.55)
      if(k<1&&q>.74)flare(p,xx,yy-8,7*(1-k)*2.8,gold)
    }
    paddle(p,xx,yy,j<r.left,.84)
  }
}

export function braid(p:Paint,x:number,y:number,X:number,Y:number,dip:number,lit:boolean,t:number){
  const points:number[]=[],len=Math.max(1,Math.hypot(X-x,Y-y))
  const count=Math.max(6,Math.round(len/7))
  for(let i=0;i<=count;i++){
    const k=i/count
    points.push(x+(X-x)*k,y+(Y-y)*k+4*k*(1-k)*dip)
  }
  p.line(points,'#422037',8);p.line(points,lit?'#f3a234':'#b37746',5.5)
  for(let i=0;i<count;i++){
    const a=points[i*2],b=points[i*2+1]
    p.line([a-(Y-y)*2/len,b+(X-x)*2/len,a+(Y-y)*2/len+(X-x)*3/len,b-(X-x)*2/len+(Y-y)*3/len],lit?paper:'#efbf78',1.8)
  }
  if(lit){
    const k=(t*1.25)%1
    flare(p,x+(X-x)*k,y+(Y-y)*k+4*k*(1-k)*dip,6,gold)
  }
}
export function grip(p:Paint,x:number,y:number,s:number,t:number,pull:number,lit:boolean){
  const c=p.c;c.save();c.translate(x,y);c.scale(s,s)
  if(lit){glow(p,0,0,43,'#ffac33',.9);ring(p,0,0,26+Math.sin(t*4)*2,'#fff3a3',2)}
  p.circle(0,0,17,'#073650',ink,10)
  ring(p,0,0,17,'#ab4f20',7)
  ring(p,0,-1,17,lit?'#ffd34b':'#c3c7ba',5)
  ring(p,0,-2,17,paper,2,1,3.26,2.65)
  p.box(-8,-24,16,9,3,'#ae5824',gold,2)
  p.line([-6,-21,6,-21],paper,1.5)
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
