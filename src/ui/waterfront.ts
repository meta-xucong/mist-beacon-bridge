import {age,ease,flare,glow,ring as circleRing,spray,stream,unit} from './shine.ts'
import {braid,cabin,crestWave,fillOars,grip} from './rigging.ts'
import {root} from './keepsakes.ts'
import {Paint,clamp,mint,ink,white,paper,gold,tau} from './paint.ts'
import {finger,paddle} from './pictures.ts'
import {labels,talents} from '../domain/reef.ts'
import type {Frame} from './model.ts'
const night='#092439',oak='#5b3519'
function ring(p:Paint,x:number,y:number,r:number,energy:number){
  for(let j=0;j<2;j++){
    const points:number[]=[]
    for(let k=0;k<=22;k++){
      const angle=-Math.PI/2+j*Math.PI+.09+k*(Math.PI-.18)/22
      points.push(x+Math.cos(angle)*r,y+Math.sin(angle)*r)
    }
    p.line(points,night,6);p.line(points,energy>j?gold:'#708294',energy>j?4:2)
  }
  if(energy===2)p.star(x+r*.71,y-r*.71,6,white)
}
function rope(p:Paint,v:number[]){
  p.line(v,'#48273a',7);p.line(v,'#b87039',5);p.line(v.map((n,j)=>j%2?n-1:n),'#ffdc85',2)
}
function skiff(p:Paint,x:number,y:number,t:number){
  const c=p.c;c.save();c.translate(x,y+Math.sin(t*3)*2);c.rotate(.042*Math.cos(t*3))
  p.line([-33,6,32,6,22,19,-22,19],'#59313b',0,true)
  p.line([-29,7,28,7,20,15,-20,15],'#dc7541',0,true)
  p.line([-35,4,-18,7,15,7,34,4],gold,4)
  p.line([-4,4,-4,-31],oak,4)
  p.line([-1,-28,20,-3,-1,0],'#fff9c9',0,true)
  p.line([-7,-23,-23,1,-7,-1],'#71e5d6',0,true)
  p.line([-4,-33,11,-30,-4,-25],'#ff7263',0,true)
  p.circle(10,12,2,paper);p.circle(-12,12,2,paper);c.restore()
}
function planks(p:Paint,x:number,y:number,w:number,angle:number,side=1){
  const c=p.c;c.save();c.translate(x,y);c.scale(side,1);c.rotate(angle)
  p.box(-3,0,w+5,15,3,'#532e36','#2d2233',2)
  const count=Math.max(2,Math.round(w/23)),b=w/count
  for(let j=0;j<count;j++){
    p.box(j*b,-3,b-1,11,2,j%2?'#d18647':'#bf673a','#703d2b')
    p.line([j*b+2,-2,j*b+b-3,-2],'#faca77',2)
    p.circle(j*b+5,3,1.6,'#532d28')
  }
  c.restore()
}
function prop(p:Paint,key:string,x:number,y:number,t:number){
  const c=p.c
  if(key==='ferry'){skiff(p,x,y,t);return}
  if(key==='leaf'){
    c.save();c.translate(x,y);c.rotate(-.24+.14*Math.sin(t*3))
    for(const i of [-1,1]){
      p.line([0,14,4*i,-11,15*i,-21,32*i,-22,28*i,-2,18*i,10,0,14],'#144c49',0,true)
      p.line([0,11,7*i,-9,16*i,-18,29*i,-19,22*i,2,14*i,8,0,12],i===1?'#8ed859':'#b9ee6d',0,true)
      p.line([0,11,24*i,-14],'#41804a',2)
    }
    p.circle(0,13,8,gold,oak,3);p.circle(0,13,3,ink);c.restore();return
  }
  if(key==='bell'){
    c.save();c.translate(x,y);c.rotate(Math.sin(t*4)*.17)
    p.circle(0,-20,6,'#764224',gold,4);p.circle(0,17,7,'#ffad33',oak,2)
    p.line([-24,13,-16,3,-13,-13,-6,-19,6,-19,13,-13,16,3,24,13],'#70403d',0,true)
    p.line([-20,10,-14,2,-11,-12,-5,-16,6,-16,11,-11,14,2,20,10],gold,0,true)
    p.box(-25,9,50,8,4,'#ffc24a',oak,2);p.star(-5,-5,9,white);c.restore();return
  }
  if(key==='bubble'){
    for(const [dx,dy,r] of [[-23,-19,7],[21,16,8],[0,0,22]]){
      p.circle(x+dx,y+dy,r,'#228be5b5','#abfcff',2)
      p.circle(x+dx-r*.42,y+dy-r*.53,r*.2,white)
    }
  }
  const h=key==='bubble'?10:15
  p.circle(x,y+4,h+2,'#6f3b28','#6b3925',6)
  p.circle(x,y+4,h+2,'#246373',gold,4)
  p.line([x-5,y-8,x-8,y-17,x-2,y-20,x+3,y-13,x-4,y-8],gold,4)
  p.line([x+4,y-9,x+12,y-18,x+17,y-14],gold,4)
}
export function bankSize(u:Frame,field:number){
  return u.model.reef&&!u.model.task?Math.round(clamp(field*.247,80,128)):0
}
export function waterfront(p:Paint,u:Frame,w:number,y:number,h:number,now:number){
  const m=u.model,r=m.reef!,c=p.c
  const t=u.reduced?0:now*.001,X=w/2,Y=y+h*.52,S=Math.min(1,h/101)
  const key=r.object,open=!!r.ready,won=m.phase==='won'
  const elapsed=u.reduced?1:clamp((now-(u.demoAt??0))/620,0,1)
  const bend=Math.min(w*.235,119),big=m.boss
  c.save();c.beginPath();c.rect(0,y,w,h);c.clip()
  const tint=r.night!==undefined?['#152456','#34437c','#16395f','#102646']:['#116678','#0b90a1','#057d94','#06364e']
  p.box(0,y,w,h,0,p.grad(y,h,...tint))
  glow(p,X,y-h*.23,h*1.57,r.night!==undefined?'#9a91f6':'#6bffdd',.48)
  for(let i=0;i<17;i++){
    const v=(i*.631+t*.19)%1
    const a=X+Math.sin(14*v+i)*bend*.88
    const b=y+h*v,len=(1-v)*29+5
    p.line([a-len,b,a,b-1,a+len*.65,b],i%3?'#c8fff520':'#fff3b650',1+v*2)
    if(i%4===0)p.star(a,b,3+Math.sin(t*2+i)*2,white)
  }
  for(let j=0;j<35;j++){
    const ax=w*((j*.347+t*.025)%1),ay=y+7+(j*23)%(h-11)+Math.sin(t*3+j)*2
    p.line([ax,ay,ax+5+j%11,ay],j%3?'#b9ffec4a':'#eafdfbb8',1.5)
  }
  p.line([0,y+1,w,y+1],'#9de5d7',2)
  const z=r.current
  const progress=big?r.done:0
  const tug=open?(u.tension??0):0
  const released=u.fx?.target&&u.fx.type==='secure'
  const wind=released?age(u,'secure',725,now):1
  const start=unit(u.fx?.pulled??0)
  const fall=(fraction:number)=>ease(wind)+(1-ease(wind))*fraction*start
  const lowered=big?(progress===3?fall(.74):progress===2?tug*.74:0):
    m.index===1?(r.done?fall(.78):tug*.78):1
  const scrolling=t*1.35
  for(let i=0;i<3;i++){
    const wave:number[]=[]
    for(let j=0;j<=36;j++)wave.push(w*j/36,Y+h*(i-1)*.28+Math.sin(scrolling+i+j*.44)*4)
    p.line(wave,i===2?'#47ffe01c':'#c4fcff18',2)
  }
  if(!m.boss&&m.index===1){
    const xx=X-bend-24+Math.min(w-44,2*bend+48)*(r.done?ease((wind-.25)/.74):0)
    crestWave(p,xx,Y+10,41,t)
    c.save();c.translate(xx,Y+2);c.scale(.78*S,.78*S);skiff(p,0,0,t);c.restore()
  }
  if(big||m.index===1){
    const deckY=Y+16*S
    for(const sign of [-1,1]){
      const xx=X+sign*bend,oy=Y-25*S
      planks(p,sign===-1?0:xx,deckY,w/2-bend,0)
      p.box(xx-7,oy,14,h*.96,6,'#814232','#462c31',2)
      p.box(xx-9,oy-4,18,10,4,gold,oak,2)
      for(let j=0;j<3;j++)p.box(xx-9,oy+15+j*4,18,4,2,'#f6bf6f','#87442b')
      const tilt=(big?-.48:r.float?.13:Math.min(.30,(h*.46-16*S-15)/bend))*(1-lowered)
      const len=(bend-4)*Math.cos(tilt),yy=deckY+Math.sin(tilt)*(bend-4)
      planks(p,xx,deckY,bend-4,tilt,-sign)
      braid(p,xx,oy+8,xx-sign*len,yy,5+5*(1-lowered),!!(open||wind<1),t)
      if(key==='rope'||key==='bridge'||key==='anchor'){
        braid(p,xx,oy+6,X,Y-16*S+tug*23*S,open?3:11,open,t)
      }
    }
    if(z){
      const dock=bend+Math.min(52,w*.13),out=r.done>=2
      const small=(x:number,y:number,s:number)=>{
        c.save();c.translate(x,y);c.scale(s,s);skiff(p,0,0,t);c.restore()
      }
      const pull=m.lastMoves.at(-1)?.secured==='pull'
      const boatX=X+(out?dock-(pull?0:17):-dock+(z.bolts*8))
      if(progress!==1){
        const moved=boatX+(z.drift?(out?-1:1)*37:0)
        const gift=won&&m.reward,lift=gift?(1+Math.sin(t*3))*5*S:0
        if(gift){
          rope(p,[moved-53,Y+20,moved-14,Y+19-lift,moved+10,Y+16-lift])
          root(p,moved-50,Y+12,19)
        }
        small(moved,Y+(z.drift?14:3)-lift,S*.87)
        if(z.relay||won){
          const x=moved+20*S,b=Y-18*S
          p.circle(x,b,12,night,gold,2)
          p.icon(won?'check':z.relay==='F02'?'heart':'swap',x,b,17,won?mint:gold)
        }
        if(z.drift){
          rope(p,[moved,Y+17,boatX,Y-9])
          p.circle(boatX,Y-9,7,night,gold,3)
        }
      }
      // The spare boat waits at the original dock on a fast crossing.
      const along=z.route==='escort'
      const spareX=along?out?X+dock-48:X-51:X-dock-7
      small(spareX,Y+(along?18:25)*S,.53*S)
      if(progress===0){
        for(let j=0;j<2;j++){
          const xx=X+(j?1:-1)*42
          p.circle(xx,Y,10,night,z.bolts>j?mint:paper,3)
          if(z.bolts>j)p.icon('check',xx,Y,15,mint)
        }
        p.box(X-5,Y-33,10,18,2,z.post?mint:'#664738',z.post?white:gold,2)
      }
      if(progress===2)for(const sign of [-1,1]){
        const xx=X+sign*51,yy=Y+(z.gate>(sign+1)/2?15:-17)
        rope(p,[xx,y,xx,yy]);p.circle(xx,yy,7,ink,gold,3)
      }
      if(z.drift){
        rope(p,[X-79,Y+19,X-34,Y-13,X-12,Y-5])
        p.icon('go',X-63,Y+8,22,gold)
      }
      if(z.event==='余火开门'&&progress===1){
        for(const sign of [-1,1]){
          const xx=X+sign*57
          planks(p,xx,Y+8,28,-.91,sign)
          p.star(xx,Y-11,10,'#ff9562')
          p.star(xx+sign*11,Y-22,5,gold)
        }
      }
      if(progress===1&&!z.route){
        const fast=u.pressed==='burst'||u.hover==='burst'||r.target==='fast'&&u.pressed!=='light'&&u.hover!=='light'
        for(let i=0;i<6;i++){
          const yy=Y+(fast?-1:1)*(6+Math.sin(i*.65)*17)
          p.circle(X+34+i*10,yy,3,paper)
        }
      }
    }else if(big&&progress!==1)skiff(p,X+(progress===0?-1:1)*(bend+Math.min(58,w*.13)),Y-8,t)
  }else if(m.index===0){
    const moved=1-m.fog/m.stage.initialFog
    const s=u.motion&&u.motion.damage>0?1-ease((now-u.motion.start-120)/400):0
    const xx=X-58+116*(moved-s*(u.motion?.damage??0)/m.stage.initialFog)
    crestWave(p,xx,Y+11,56,t)
    for(let j=0;j<5;j++)p.line([xx-32-j*11,Y+4+j*3,xx-47-j*11,Y+3+j*3],j%2?'#adfff1b0':'#fffecaab',2)
    skiff(p,xx,Y,t)
    if(moved>0)glow(p,xx-5,Y-26,22,'#ffdb4e',.72)
    if(!won)for(let i=0;i<5;i++)p.circle(X-44+21*i,Y+3+(i%2)*6,15,'#dfdff589')
    else if(r.last==='burst'){
      for(let j=0;j<4;j++)for(const sign of [-1,1]){
        p.line([X-87+j*18,Y+sign*(j*5+8),X-50+j*18,Y+sign*(j*6+7)],j%2?mint:white,3)
        p.star(X+66-j*28,Y-28+(j%2)*9,8,gold)
      }
    }else for(let j=0;j<4;j++)p.circle(X+j*14-61,Y+(j%2)*10,4,gold)
  }else{
    const xx=X-bend*.8,yy=Y+15
    rope(p,[0,yy-10,xx,yy+6,X,Y+(r.done?-10:9),w-xx,yy+6,w,yy-10])
    for(const a of [xx,w-xx]){p.box(a-6,yy-3,12,25,4,'#965331',oak);p.circle(a,yy,6,gold)}
    if(key==='bubble')for(const a of [xx,w-xx])braid(p,a,yy,X,Y-8+tug*18,6,open,t)
    if(!key&&r.done){
      prop(p,['','','leaf','bubble','bell'][m.index],X,Y-6,t)
      if(m.index===3||m.index===4){
        c.save();c.translate(X+(r.fixed==='pull'?82:-73),Y+8);c.scale(.78,.78);skiff(p,0,0,t);c.restore()
      }
      if(m.index===4)for(let i=0;i<3;i++)p.circle(X,Y-4,25+7*i,'transparent','#fff6b880',2)
    }
  }
  if(released&&wind<1){
    const a=u.fx!,col=a.safe?mint:gold
    spray(p,X,Y,Math.min(bend*1.02,94),wind,col)
    for(const side of [-1,1]){
      const xx=X+side*bend
      stream(p,X,Y,xx,Y-16,ease(wind),30,col,2.3)
      if(wind>.28)spray(p,xx,Y-16,38,(wind-.28)/.72,col,12)
    }
    if(a.target==='bell')for(let i=0;i<3;i++)circleRing(p,X,Y,wind*90+i*12,'#fff4bc99',2)
    if(a.target==='bubble')for(let i=0;i<10;i++)p.circle(X+Math.cos(i*4)*85,Y+40-105*wind+(i%4)*14,3+i%5,'#63d0ff70',white,1)
    if(a.target==='leaf')for(let i=0;i<8;i++)p.star(X+Math.sin(i*2)*wind*bend,Y+Math.sin(i*3+wind*7)*28,8-i*.4,mint)
    if((!key||!open)&&(a.safe||a.amount)){
      const sy=Y-14-10*wind
      if(a.energy)ring(p,X,sy,14,m.energy)
      else if(a.safe)p.icon('heart',X,sy,30,'#ff9fb7')
      else p.text('−'+a.amount,X,sy,22,white,'center',70,900,ink)
    }
  }
  if(r.float&&m.phase==='choose'){
    const xx=X-82,yy=Y+5
    p.button('float-'+r.float,'点浮木稳住绳子',xx-32,yy-26,64,52)
    p.circle(xx,yy,27,'#0f476c',gold,3)
    planks(p,xx-22,yy-8,44,-.06);p.icon('go',xx+30,yy,14,gold)
  }
  if(r.scene==='抬叶'||r.scene==='传火'||r.scene==='接叶'){
    c.save();c.translate(X-75,Y-6);c.scale(.78,.78);prop(p,'leaf',0,0,t);c.restore()
    if(r.scene==='传火')p.sprite(2,X-56,Y+16,34,true)
  }
  if(key){
    const physical=['rope','bubble','anchor','bridge'].includes(key)
    const by=Y-3+(physical?tug*22*S:0)
    if(open)glow(p,X,by,59*S,'#ffc932',.8)
    if(open&&physical&&!u.reduced){
      const v=(t*.88)%1
      for(const side of [-1,1]){
        const xx=X+side*(z?74:48)*S,yy=Y-15+30*v
        for(const k of [-1,1])p.line([xx-6,yy+k*5,xx,yy+5+k*5,xx+6,yy+k*5],k===1?gold:white,2.8)
      }
    }
    const shift=key==='ferry'&&z&&!open?(z.route?z.ferry===2?10:0:-14):0
    if(open){
      const off=p.button('secure-'+key,labels[key],X-39,Y-36,78,72)
      p.circle(X,by+off,35*S+3*Math.sin(t*5),'#ffd15036','#fff29a',3)
      for(let j=0;j<8;j++)p.star(X+42*S*Math.cos(t+j*tau/8),by+33*S*Math.sin(t+j*tau/8),4+j%3,gold)
    }
    c.save();c.translate(X+(z?.drift?-23:shift),by+(r.float==='bubble'?-9:0));c.scale(S,S)
    if(z?.drift)c.rotate(-.3)
    if(!open)p.circle(0,0,28,'#073751cf','#80e0eb',1.5)
    if(z?.cover){
      const size=36+Math.sin(t*4)*2
      p.circle(0,0,size,'#f993463b','#ff873d',5)
      p.circle(0,0,size-3,'transparent',gold,2)
      for(const side of [-1,1]){
        p.line([side*30,-16,side*39,-37,side*42,-12,side*36,2],'#e65e27',0,true)
        p.star(side*36,-16,8,gold)
      }
      p.sprite(1,0,52,28,true)
    }
    if(key==='bridge'&&z){
      planks(p,-27,-3,54,0);p.line([-9,-16,0,-5,9,-16],gold,4)
    }else if(key==='rope'||key==='anchor'||key==='bubble'){
      if(key==='bubble')p.circle(0,0,27,'#32dbff57','#8ff7ff',2)
      grip(p,0,2,1,t,tug,open)
    }else prop(p,key,0,0,t)
    c.restore()
    if(open&&!tug)finger(p,X+19,Y+6+(physical?Math.sin(t*3)*7:0),t)
  }
  if(!r.heavy&&r.next>=8&&!(z&&progress===1&&!z.route)&&!open&&m.phase==='choose'){
    const xx=w-39
    p.line([xx-17,Y+12,xx+4,Y-10,xx-9,Y-12,xx+2,Y-17,xx+15,Y-14,xx+18,Y+11],'#2abcf9',0,true)
    p.line([xx-18,Y+12,xx+4,Y-10,xx-7,Y-12],paper,2)
    p.icon('go',xx-28,Y,14,paper)
  }
  if(r.heavy&&!open&&m.phase==='choose'){
    const xx=z&&r.done===2?X-69:w-Math.min(55,w*.135)
    for(let j=0;j<3;j++){
      const base=xx-27+j*20,top=Y+5-j*6+Math.sin(t*5+j)*4
      p.line([base-15,Y+20,base-7,top,base+3,top-13,base+20,top-11,base+12,top-5,base+20,Y+20],'#249bd8',0,true)
      p.line([base-13,Y+14,base-6,top,base+3,top-13,base+17,top-11],'#cdfffc',3)
    }
    p.text('!',xx,Y-25,23,'#fff8a8','center',40,900,'#bf412a')
    if(r.left&&r.last!=='guard')p.button('brace','挡浪',xx-29,Y-30,58,60)
  }
  if(r.left&&r.object&&!open&&m.party.length>1&&m.phase==='choose')recipe(p,u,X-82,Y)
  if(z&&r.root&&m.phase==='choose'&&!open){
    const xx=progress===2?w-33:33,cy=Y-Math.min(h*.26,31)
    if(r.canMoor){
      const yy=cy+p.button('moor','榕根稳船',xx-26,cy-26,52,52)
      p.circle(xx,yy,24+Math.sin(t*4),'#174537',gold,2)
      root(p,xx,yy,20)
    }else if(r.moored&&!z.rootUsed){
      rope(p,[xx,cy+8,xx+10,Y+8,X,Y+24])
      root(p,xx,cy,19);p.icon('check',xx+15,cy-10,15,mint)
    }else if(z.event==='榕根托船'){
      root(p,xx,cy,20);p.star(xx+15,cy-11,10,white)
      p.line([xx-16,cy+18,xx,Y+19,xx+24,Y+12],mint,4)
    }
  }
  if(big&&!z){
    for(let j=0;j<3;j++){
      const xx=22+24*j
      p.circle(xx,y+15,9,progress>j?mint:night,gold)
      if(progress>j)p.icon('check',xx,y+15,14,night)
      else p.text(String(j+1),xx,y+15,11,paper)
    }
  }
  c.restore()
}

export function lantern(p:Paint,x:number,y:number,light:boolean){
  const col=light?'#f7bd40':'#7295a9'
  p.circle(x,y-16,6,'transparent',col,3)
  p.box(x-13,y-12,26,27,9,light?'#ff872d':'#1d425c','#704623',2)
  p.box(x-7,y-10,14,23,5,light?'#fff5a6':'#759bb7')
  p.box(x-14,y-15,28,6,3,'#84421f',col)
  p.box(x-13,y+12,26,6,3,'#84421f',col)
  if(light)p.star(x,y,9,white)
}
function recipe(p:Paint,u:Frame,x:number,y:number){
  const m=u.model,r=m.reef!,o=r.object
  if(r.current||!r.left||r.float)return
  const a=o==='ferry'&&r.last==='burst'?[0]:o==='leaf'||o==='bridge'?[0,0]:o==='ferry'||o==='bell'?[2]:o==='bubble'||o==='rope'||o==='anchor'?[1]:[]
  if(!a.length||a[0]===1&&(!r.heavy||r.last==='guard'||!r.moves.guard.target)||!u.compass&&a[0]!==1)return
  const b=a.length*32+38
  p.box(x-b/2,y-18,b,36,15,night,'#5097a6')
  a.forEach((k,i)=>{
    const l=x-b/2+18+32*i
    p.sprite(k,l,y+14,28,true)
    if(a.length===2&&i===0&&r.last==='light')p.icon('check',l+9,y-7,13,mint)
  })
  p.icon('go',x+b/2-17,y,17,gold)
}
export function helm(p:Paint,u:Frame,w:number,y:number,h:number){
  const m=u.model,r=m.reef!,t=u.reduced?0:Date.now()*.001
  const W=Math.min(640,w-20),x=(w-W)/2,mid=w/2,cy=y+35
  const hint=!!u.compass||!!r.current?.drift||m.total===0&&m.round===1||m.total===1&&m.index===1&&m.round===1||m.aid>0&&m.round<4||(r.current?r.current.stalls>=2:r.n>=5&&!!r.object)
  const cx=x+W-24
  if(!r.ready){
    const off=p.button('compass','看一招',cx-24,cy-24,48,48)
    p.circle(cx,cy+off,20,u.compass?'#488c81':'#17405c',u.compass?gold:'#7fbcd6',2)
    p.text('?',cx,cy+off,23,gold)
  }
  if(r.ready){
    const final=r.ready==='bridge'||!r.steady?.health&&!r.steady?.energy
    const W2=final?Math.min(260,W):W/2-5
    const pullable=['rope','bubble','anchor','bridge'].includes(r.ready)
    if(pullable){
      for(const side of [-1,1]){
        const a=mid+side*62
        p.line([a-6,cy-5,a,cy+1,a+6,cy-5],mint,3)
        p.line([a-6,cy+2,a,cy+8,a+6,cy+2],gold,3)
      }
    }
    p.text(labels[r.ready],mid,cy,22,gold)
    const H=h-87,top=y+68
    for(let j=0;j<(final?1:2);j++){
      const xx=final?mid:x+W2/2+j*(W2+10)
      const title=j?'扶稳':final?labels[r.ready]:'用力'
      const yy=top+p.button((j?'steady-':'lift-')+r.ready,title,xx-W2/2,top,W2,H)
      p.box(xx-W2/2,yy+5,W2,H,16,night)
      p.box(xx-W2/2,yy,W2,H,16,p.grad(yy,H,j?'#1c877b':'#276eac',j?'#0d5356':'#153e6e'),j?mint:gold,2)
      if(!j&&!final){
        const xx0=xx-W2*.36,yy0=yy+H*.48
        if(pullable)grip(p,xx0,yy0,Math.min(.61,W2/320),t,0,true)
        else{
          const s=Math.min(.59,W2/320)
          p.c.save();p.c.translate(xx0,yy0);p.c.scale(s,s)
          prop(p,r.ready!,0,0,t);p.c.restore()
        }
      }
      if(j&&r.steady?.energy)ring(p,xx-23,yy+H*.37,14,m.energy+1)
      else if(j)p.icon('heart',xx-23,yy+H*.37,29,'#ff999a')
      else if(final){
        if(r.ready==='bridge'){
          const mx=xx-44,my=yy+H*.5
          planks(p,mx-23,my,46,0)
          p.line([mx-8,my-18,mx,my-9,mx+8,my-18],gold,4)
        }else prop(p,r.ready!,xx-40,yy+H*.5,t)
      }
      else if(r.current)p.icon('go',xx-24,yy+H*.37,29,gold)
      else p.icon('fog',xx-22,yy+H*.37,30,'#dcc4ff')
      if(!final){
        p.text(j?'+'+(r.steady?.health||r.steady?.energy):r.current?'前移':'−'+r.pull!.fog,xx+22,yy+H*.37,20,j?mint:gold)
        p.text(title,xx,yy+H*.74,18,white)
      }else p.text(title,xx+24,yy+H*.5,21,gold)
    }
    return
  }
  if(r.current){
    const fork=r.object==='ferry'&&!r.current.route
    const likelyFast=u.pressed==='burst'||u.hover==='burst'||r.target==='fast'&&u.pressed!=='light'&&u.hover!=='light'
    for(const [k,v] of [r.hit,fork&&likelyFast?2:r.next].entries()){
      const xx=x+12+44*k,dy=v===9?22:v?9:3
      p.line([xx-13,cy+7,xx,cy+7-dy,xx+10,cy+9-dy,xx+12,cy+7],v===9?'#ff8454':'#55cbed',0,true)
      p.line([xx-13,cy+7,xx,cy+7-dy,xx+10,cy+9-dy],white,2)
      p.text(String(v),xx,cy+16,12,paper)
    }
    p.icon('go',x+34,cy,13,'#78adbe')
    p.text(r.night===undefined?r.pattern!:'☾',x+79,cy,13,mint)
    if(r.heavy){
      const a=x+12,b=cy-16+(u.reduced?0:Math.sin(t*5)*2)
      p.line([a-7,b-4,a,b+2,a+7,b-4],gold,3)
    }
    if(r.current.cover||r.current.brace)p.sprite(1,x+79,cy+24,18,true)
  }else{
  p.icon('sword',x+11,cy,19,r.heavy?'#ff857c':'#a9e3ef')
  p.text(String(r.hit),x+35,cy,19,r.heavy?'#ffab80':white)
  p.icon('go',x+55,cy,13,'#78adbe')
  p.text(String(r.next),x+73,cy,15,r.next>=8?'#ffad85':'#c2ddeb')
  }
  const crew=m.party.filter(a=>a.id!==m.player.id)
  if(r.left&&crew.length){
    crew.forEach((v,j)=>{
      const xx=cx-51*(crew.length-j)
      const off=p.button('swap-'+v.id,'换上'+v.name,xx-24,cy-24,48,48,m.swapped)
      p.circle(xx,cy+off,21,'#24616b',m.swapped?'#456b7c':mint,1.7)
      p.sprite(v.index,xx,cy+off+17,37)
      const pass=r.passes[v.id]
      if(!m.swapped&&(pass||v.id===r.partner)){
        const n=pass?['light','guard','burst'].indexOf(pass):v.id==='F04'?1:0
        p.circle(xx,cy,23,'transparent',gold,3)
        p.circle(xx-14,cy-13,12,night,gold,2)
        p.sprite(n,xx-14,cy-2,23,true)
      }
      if(!m.swapped)p.icon('swap',xx+14,cy+14,15,gold)
    })
  }else if(r.object&&r.left)recipe(p,u,r.left?cx-80:mid,cy)
  if(r.left){
    fillOars(p,u,w,y,Date.now())
  }
  const top=y+66,bottom=y+h-14,H=bottom-top
  if(!r.left){
    paddle(p,x+104,cy,false,.72);paddle(p,x+125,cy,false,.72)
    p.sprite(2,cx-57,cy+13,26,true);ring(p,cx-57,cy,16,m.energy)
    const B=Math.min(330,W-6),hh=Math.min(83,H-4),l=mid-B/2
    const base=top+H/2-hh/2
    const oy=base+p.button('charge','点灯，答对后出两招',l,base,B,hh)
    const yy=oy+hh/2
    p.box(l,oy+5,B,hh,20,'#744123')
    p.box(l,oy,B,hh,20,p.grad(oy,hh,'#fffbd0','#ffdc73','#ffae38','#e58629'),paper,2)
    p.box(l+4,oy+4,B-8,hh-9,16,'transparent','#fffbb790',1.4)
    const lampX=mid-94
    glow(p,lampX,yy,46,'#fffcb5',.86)
    p.circle(lampX,yy,28,'#083252','#fffcc2',2)
    cabin(p,lampX,yy+2,.86,false,t)
    p.text('点灯',mid-32,yy,22,oak)
    const q=mid+17
    p.circle(q,yy,16,'#12576a',paper,1.6);p.icon('book',q,yy,20,white)
    p.icon('go',mid+43,yy,16,oak)
    for(const j of [0,1]){
      const xx=mid+69+j*32
      p.circle(xx,yy,14,'#123c59',paper,1.4)
      paddle(p,xx,yy,true,.76)
    }
    flare(p,l+22+(B-44)*(.5+.49*Math.sin(t*1.58)),oy+1,5+2*Math.cos(t*2),gold)
    if(!m.total||hint)finger(p,mid-76,yy+5,t)
    return
  }
  const B=(W-16)/3,colors=[['#397fb2','#12487d','#81deff'],['#238e83','#105561','#82ffe3'],['#d2552f','#772332','#ffcb7c']]
  const moves=['light','guard','burst'] as const
  moves.forEach((id,j)=>{
    const a=r.moves[id],l=x+j*(B+8),mx=l+B/2
    const off=j===2&&m.energy<2||j===1&&r.last==='guard',lit=!off&&hint&&r.hint===id
    const fork=r.current&&r.object==='ferry'&&!r.current.route
    const wanted=fork&&r.target&&(r.target==='fast'?j===2:j===0)
    const jewel=!off&&(wanted||a.rescue?.relay||a.scene==='传火'||a.scene==='压绳')
    const title=fork&&j!==1?(j===0?'护送':'抢渡'):[talents[m.player.id]?.[0]??'轻击',a.shield?'挡浪':'歇盾',m.player.burst][j]
    const Y=top+p.button(id,title,l,top,B,H,off)
    const [from,to,rim]=off?['#35506b','#19334d','#678699']:colors[j]
    p.box(l,Y+5,B,H,15,night)
    p.box(l,Y,B,H,15,p.grad(Y,H,from,to),lit||jewel?gold:rim,lit||jewel?3:1.6)
    p.box(l+4,Y+4,B-8,H*.38,12,'#ffffff14')
    const size=Math.min(H*.47,57)
    if(!off&&(id==='burst'||jewel||lit)){
      glow(p,mx,Y+size*.52,size*.78,id==='burst'?'#ffb731':j===0?'#70dfff':mint,.50)
      const ang=t*2+j
      for(let e=0;e<5;e++){
        const a=ang+tau*e/5
        p.star(mx+Math.cos(a)*size*.54,Y+size*.58+Math.sin(a)*size*.41,2+e*.57,e%2?white:gold)
      }
    }
    p.c.globalAlpha=off?.53:1
    p.sprite(j,mx,Y+size+4,size,true);p.c.globalAlpha=1
    p.text(title,mx,Y+H*.65,Math.min(18,H*.16),off?'#a1b9cf':white,'center',B-9,800,ink)
    const extra=a.tech&&j!==2?a.tech.split('＋')[0]:j===1?'挡 '+a.shield:j===2&&a.heal?'回 '+a.heal:''
    if(j===2)ring(p,mx,Y+size/2+4,size*.51,m.energy)
    if(fork&&j!==1&&!off){
      for(const dx of j===0?[-15,15]:[0]){
        p.c.save();p.c.translate(mx+dx,Y+H*.86);p.c.scale(.40,.40);skiff(p,0,0,t);p.c.restore()
      }
    }else if(!off&&a.rescue){
      const word=a.rescue.event==='偏航'?'':a.rescue.event
      p.text(a.rescue.relay?a.tech:word||(j===1?'':extra),mx,Y+H*.85,14,paper,'center',B-10)
    }else if(!off){
      p.text((a.damage?'−'+a.damage:'')+(extra?'  '+extra:''),mx,Y+H*.85,14,paper,'center',B-10)
    }
    if(jewel){
      p.circle(l+15,Y+14,11,night,gold,2)
      if(wanted)p.star(l+15,Y+14,8,gold)
      else p.icon('swap',l+15,Y+14,16,gold)
    }
    if(lit)finger(p,mx+10,Y+H*.3,t)
    if(j===1&&(!a.shield||r.last==='guard'))p.line([mx-16,Y+9,mx+17,Y+size+4],'#ff8777',4)
  })
}
