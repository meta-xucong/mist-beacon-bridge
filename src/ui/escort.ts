import {shipWake} from './coast.ts'
import {cabin} from './rigging.ts'
import {panel,artPart} from './atelier.ts'
import {Paint,clamp,ink,gold,paper,white,mint,tau} from './paint.ts'
import type {Frame} from './model.ts'
import {age,ease,glow,ring,flare,stream,islandLight} from './shine.ts'
import {talentAtSea} from '../domain/tactics.ts'
import {emblem} from './emblem.ts'
import {finger} from './pictures.ts'

export function launchBoat(p:Paint,x:number,y:number,s:number,tilt:number,flag=false,raise=1){
  const c=p.c
  c.save();c.translate(x,y);c.scale(s,s);c.rotate(tilt)
  // The keel stays level while the sail rises out of the hull.
  const h=10+23*raise
  c.drawImage(p.images.foundry,632,643,614,393,-24,-h-5,48,h+.6)
  c.drawImage(p.images.foundry,632,1036,614,172,-24,-5,48,13)
  if(flag){
    p.line([1,-h,11,-h*.46,1,-h*.37],'#514995',1,true)
    p.star(4,-h*.59,3,gold)
  }
  c.restore()
}
export function pier(p:Paint,x:number,y:number,mature:boolean,t:number,width=52){
  const c=p.c
  c.save();c.translate(x,y+17);c.scale(width/52,width/52);c.translate(0,-17)
  artPart(p,'house',0,-7,52)
  if(mature){
    glow(p,6,-26,25,'#ffd274',.91);flare(p,6,-26,6+Math.sin(t*4),gold)
  }
  c.restore()
}

// The same two hulls travel from the action ribbon to the harbour.
export function escort(p:Paint,u:Frame,w:number,h:number,now:number){
  const m=u.model,b=m.sea,t=u.reduced?0:now*.001
  const prize=m.job?.elite&&m.keepsake&&m.starSail&&m.phase==='won'
  if(!b&&!prize||m.lighting||m.phase==='lost')return
  const duo=prize||b?.boats===2,win=m.phase==='won'
  const c=p.c,room=h>314,large=win&&room
  const x=w*.5,y=h-(large?20:room?14:9)
  const f=prize?1.42:large?1:.73
  const lift=prize?ease(age(u,u.fx?.type??'pick',820,now)):1
  const k=u.reduced?1:ease(age(u,u.fx?.type??'pick',580,now))
  c.save();c.beginPath();c.rect(0,65,w,Math.max(0,h-65));c.clip()
  c.translate(x,y);c.scale(f,f)
  if(!room)c.scale(.67,.67)
  const col=prize?gold:duo?mint:islandLight[m.area]
  const space=large?40:26
  const alpha=win?1:.92
  c.globalAlpha=alpha
  p.box(-space-32,-4,2*space+64,15,7,'#092d4caa')
  for(let j=0;j<2;j++){
    const safe=!j||duo
    if(win&&!safe)continue
    const dx=(!duo&&win?0:(j?1:-1)*space)+(win?(1-k)*-23:0)
    const bob=Math.sin(t*3+j*2)
    if(safe){
      glow(p,dx,-5,29,col,.35)
      p.line([dx-20,7,dx-9,6+bob,dx+10,8,dx+18,6],paper,1.4)
      if(!m.task)shipWake(p,dx,6,42,t,win?1-k:.46)
      launchBoat(p,dx,bob,1,bob*.055,!!prize||!!b?.beacon,lift*(win?1-.49*k:.96+.04*Math.sin(t*3+j)))
      if(duo&&win)flare(p,dx+13,-31,5,gold)
    }else{
      launchBoat(p,dx,3+bob,.73,.32+.13*bob)
      p.line([dx-22,5,dx-10,-6,dx,0,dx+13,-12,dx+19,6],'#208eb1',0,true)
      p.line([dx-22,5,dx-10,-6,dx,0,dx+13,-12],mint,2)
      p.text('!',dx+13,-23,17,gold,'center',20,900,ink)
    }
  }
  if(duo){
    p.line([-space+15,-2,0,2,space-12,-2],gold,2)
    if(b?.beacon||prize){
      glow(p,0,-18,25,gold);p.star(0,-18,11,paper)
      if(prize)for(let j=0;j<4;j++)flare(p,(j-1.5)*20,-45-12*Math.sin(j*Math.PI/3),6*lift,gold)
    }
  }
  c.restore()
}

// Draw scenery behind the actors. The keeper and the environment follow the
// same progress used by the lock, with no timer or random outcome in the rules.
export function keeperField(p:Paint,u:Frame,w:number,h:number,x:number,y:number,size:number,t:number,now:number){
  const m=u.model,area=m.area
  if(!m.boss||!area||h<180)return
  const c=p.c,qty=m.land.order.length,n=m.phase==='won'?qty:m.knots
  const k=age(u,'knot',690,now),light=n/qty
  const pulse=m.revenge>=8&&m.phase==='choose'&&!m.lighting
  c.save();c.beginPath();c.rect(0,56,w,h-56);c.clip()
  c.globalAlpha=.88
  if(area===1){
    const floor=y-size*.32
    // A broken mirror assembles over the water, facet by facet.
    for(let j=0;j<6;j++){
      const tilt=k<1&&j>=n*2-2&&j<n*2?Math.sin(k*Math.PI):0
      const xx=x+(j-2.5)*size*.34,yy=floor+Math.sin(t*2+j)*7-tilt*13
      const b=size*.144*(1-.68*tilt),on=j<n*2
      const pts=[xx-b,yy,xx,yy-b*2,xx+b,yy,xx,yy+b,xx-b,yy]
      p.line(pts,on?'#a7ffeb8c':'#507bd466',1,true)
      p.line(pts,on?gold:'#b5faff',1.6)
      p.line([xx-b,yy,xx,yy-b*2,xx,yy+b],on?'#ffffad70':'#8ad5ff60',1,true)
      if(on)flare(p,xx,yy-b,5,gold)
    }
    for(let j=0;j<3;j++)ring(p,x,y-1,size*(.59+j*.14+Math.sin(t*2+j)*.06),j<n?gold:mint,1.8,.19)
  }else if(area===2){
    for(let j=0;j<17;j++){
      const v=(t*.42+j*.169)%1,phase=j*2.4
      const xx=x+(1-v)*size*1.3*Math.cos(phase),yy=y-size*(.09+.76*v)+Math.sin(j)*11
      glow(p,xx,yy,10+light*7,'#ff7626',.76)
      p.line([xx-6*(xx-x)/size,yy+8,xx,yy],j%3?'#ffad48':paper,2.4)
    }
    for(let j=0;j<3;j++){
      const xx=w*(.3+j*.16),yy=h*.26
      p.line([xx,51,xx,yy-9],'#7e4024',3)
      p.line([xx-1,51,xx-1,yy-9],gold,1.3)
      const warm=j<n&&(j<n-1||k>.54)
      if(warm)glow(p,xx,yy+16,41,'#ff9914',.57)
      cabin(p,xx,yy+11,.68,warm,t?t+j:0)
      if(warm)for(let q=0;q<[2,1,3][j];q++)p.star(xx+(q-([2,1,3][j]-1)/2)*10,yy+37,4,gold)
    }
  }else{
    const pts=[[.09,.45],[.24,.30],[.41,.38],[.58,.26],[.79,.32],[.94,.22]]
    for(let i=0;i<pts.length;i++){
      const [xx,yy]=pts[i],lit=i<=n+1
      if(i)p.line([pts[i-1][0]*w,pts[i-1][1]*h,xx*w,yy*h],lit?'#f8de97':'#b5c6ff88',lit?2:1)
      flare(p,xx*w,yy*h,(lit?7:3)+Math.sin(t*2+i),lit?gold:'#9abcff')
    }
    if(m.sea?.coast&&m.lighting)p.line([.8*w,h*.32,.65*w,h*.43,.58*w,h*.26],mint,2)
  }

  if(pulse)for(const dir of [-1,1]){
    const yy=y-size*.45
    const ox=x+dir*size*(.56+.027*Math.sin(t*7))
    p.line([ox,yy-16,ox-dir*9,yy,ox,yy+16],ink,7)
    p.line([ox,yy-16,ox-dir*9,yy,ox,yy+16],'#ffbf65',4)
  }
  c.restore()
}

export function trial(p:Paint,u:Frame,w:number,h:number,now:number){
  const a=u.model.evolved!
  const t=talentAtSea(a.id,a.form),x=w/2,y=h/2
  const b=Math.min(w-24,460),v=u.demoAt===undefined?0:u.reduced?1:clamp((now-u.demoAt)/650,0,1)
  const shown=v>0?ease(v):0
  p.heading=a.name
  panel(p,x-b/2,y-206,b,412)
  p.text(a.name+' · '+t.name,x,y-172,24,gold)
  const xx=x-b*.235,spot=x+b*.225
  p.sprite(a.index,xx+Math.sin(shown*Math.PI)*20,y+11,117)
  if(t.key==='shield')p.sprite(1,spot,y+8,94,true)
  if(t.key==='damage')for(let i=0;i<6;i++){
    p.circle(spot+Math.cos(i)*28,y-42+Math.sin(i)*24,21,'#d8ceff'+(shown>.56?'25':'9e'))
  }
  if(t.key==='heal')p.icon('heart',spot,y-40,70,'#ff8683')
  if(t.key==='energy'){
    const cy=y-42
    glow(p,spot,cy,45,gold)
    p.line([spot-23,cy,spot,cy-30,spot+23,cy,spot,cy+30],'#fc9a21',0,true)
    p.line([spot-23,cy,spot,cy-30,spot+23,cy,spot,cy+30,spot-23,cy],gold,4)
    p.star(spot,cy,13,paper)
  }
  if(v>0){
    if(v<1)stream(p,xx,y-36,spot,y-40,v,-55,gold,4)
    else flare(p,spot,y-47,11,gold)
    p.text((t.key==='damage'?'−':'+')+t.value,spot,y+23,26,mint)
  }
  for(let i=0;i<t.value;i++)p.circle(x+(i-(t.value-1)/2)*21,y+53,7,i<Math.round(t.value*shown)?gold:ink,gold)
  const l=x-b/2+17
  p.pill('trialCast',v?'再试一次':'试一招',l,y+80,b-34,56,true)
  emblem(p,a.id,['light','guard','burst'].indexOf(t.skill),x-b*.27,y+130,44)
  if(!v)finger(p,x-b*.23,y+113,u.reduced?0:p.time)
  p.pill('back','返回',l,y+147,b-34,48)
}
