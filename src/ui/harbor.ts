import {awardArt} from './awardArt.ts'
import {raceDoor,train as wakeLights} from './seaLights.ts'
import {festivalOpen} from '../domain/festival.ts'
import {available,door} from './bond.ts'
import {paw,starPrint} from './field.ts'
import {sigil} from './paths.ts'
import {harborBadge,helped,landed,mail,routeMark} from './harborLife.ts'
import {relic} from './tideArt.ts'
import {finger} from './pictures.ts'
import {portLesson,seaLesson} from './lesson.ts'
import {cargo,pennant} from './tale.ts'
import {reunion} from './reunion.ts'
import {instruction,workSteps} from './errands.ts'
import {ending,objective,tableau,rescues} from './tale.ts'
import {emblemPage} from '../domain/starlight.ts'
import {starRay,skySeal} from './wakePrize.ts'
import {launchButton} from './tideArt.ts'
import {badge,weasel} from './leafFriend.ts'
import {panel,medallion,tablet,artPart} from './atelier.ts'
import {shipWake} from './coast.ts'
import {grow} from './prizes.ts'
import {itinerary} from './crossingView.ts'
import {trailOnMap,adorn} from './discovery.ts'
import {pier} from './escort.ts'
import {emblem} from './emblem.ts'
import {age,corona,celebration,elementLight,ease,glow,flare,islandLight,rays,spray,stream,whirl} from './shine.ts'
import {crestWave} from './rigging.ts'
import {weather} from './surge.ts'
import {beacon,seaRoutes} from './beacons.ts'
import {pennantCount,tools as relics} from '../domain/homeward.ts'
import {breaker} from './weather.ts'
import {course} from '../domain/crossing.ts'
import {bridgeBadge,raceAgain} from './regatta.ts'
import {flower,crown,tideCrown,keepsakeButton,crest} from './keepsakes.ts'
import {drills} from '../domain/companions.ts'
import {describe} from '../domain/crossing.ts'
import {paddle} from './pictures.ts'
import {trait,talents} from '../domain/reef.ts'
import {mark,marks,chart,collectible} from './locks.ts'
import {Paint,ink,white,paper,gold,mint,clamp,tau} from './paint.ts'
import {flourish,finales} from './effects.ts'
import {person,type Frame} from './model.ts'
import {story} from './story.ts'
import {wardrobe,outfit,guideItem} from '../domain/outfits.ts'
import {fitting,rig,swatch} from './sails.ts'
import {lands,rules,family} from '../domain/content.ts'

export function backdrop(p:Paint,index:number,w:number,h:number,focus=.5){
  const c=p.c
  if(index===-1){
    const z=Math.max(w/1586,h/992)
    c.drawImage(p.images.cove,(w-1586*z)*focus,(h-992*z)*.43,1586*z,992*z);return
  }
  if(index===0){
    const s=Math.max(w/1536,h/1024)
    c.drawImage(p.images.vista,(w-1536*s)*focus,(h-1024*s)*.43,1536*s,1024*s)
    return
  }
  const sw=764,sh=508,scale=Math.max(w/sw,h/sh)
  p.crop(index<4?p.images.scenes:index<8?p.images.horizon:p.images.night,2+768*(index%2),2+512*Math.floor(index%4/2),sw,sh,(w-sw*scale)*focus,(h-sh*scale)*.43,sw*scale,sh*scale)
}
function shade(p:Paint,w:number,h:number,...colors:string[]){
  const c=p.c;c.fillStyle=p.grad(0,h,...colors);c.fillRect(0,0,w,h)
}
function glints(p:Paint,w:number,h:number,t:number){
  for(let i=0;i<30;i++){
    const phase=t*.9+i*7.68
    const r=(1.1+Math.sin(phase))*(1+i%3)
    const x=(i*103.4)%w,y=h*(.03+(.97-(i*.47+t*.018)% .97))
    p.star(x,y,r,i%2?'#fff1a5bb':'#fffffddd')
  }
}
function top(p:Paint,u:Frame,w:number,book=true){
  const list=book?['pause','book']:['pause']
  list.forEach((ic,j)=>{
    const x=w-36-j*53,y=37+p.button(ic==='book'?'journal':'pause',ic==='book'?'航行手帐':'暂停与设置',x-24,13,48,48)
    medallion(p,x,y,20);p.icon(ic,x,y,22)
  })
}
function card(p:Paint,x:number,y:number,w:number,h:number){
  panel(p,x,y,w,h)
}
function heading(p:Paint,title:string,x:number,y:number,sz:number,w:number){
  p.text(title,x,y+4,sz,'#071e30','center',w,900,'#071e30')
  p.text(title,x,y,sz,p.grad(y-sz*.48,sz,'#fffff4','#fffadc','#ffcf76'),'center',w,900,'#103551')
}
function banner(p:Paint,text:string,x:number,y:number,max:number) {
  const w=Math.min(max,text.length*18+72)
  tablet(p,x-w/2,y-18,w,36,'#1c5166','#092439','#eac47a')
  p.star(x-w/2+18,y,7,gold);p.star(x+w/2-18,y,7,gold)
  p.text(text,x,y,16,gold,'center',w-51)
}

function boat(p:Paint,u:Frame,x:number,y:number,size:number,t=0,parade=false){
  const act=parade&&fitting(u).lead
  wakeLights(p,u.model.homeward.festival?.wear,x-size*.24,y-size*.025,size,t,u.model.cups)
  if(parade&&u.model.lights===4){
    const wake:number[]=[]
    for(let i=0;i<=28;i++){
      const k=i/28
      wake.push(x-size*(.24+1.26*k),y+size*(.045+.058*Math.sin(k*11+t*2)))
    }
    p.line(wake,'#0b597ccc',9)
    p.line(wake,mint,3)
    for(let i=0;i<12;i++){
      const k=(i/12+t*.22)%1,xx=x-size*(.15+k*1.16)
      const yy=y+size*(.046+.06*Math.sin(k*11+t*2))
      p.star(xx,yy,(i%2?5:9)*(1-k*.38),i%2?mint:gold)
    }
  }
  if(act==='star'){
    const xx=x-size*.885,yy=y+size*.025+Math.sin(t*2)*size*.017
    const span=size*.81
    crestWave(p,xx,yy,span*.58,t)
    const rope=[xx+span*.31,yy-span*.38,x-size*.5,y-size*.24,x-size*.38,y-size*.29]
    p.line(rope,ink,5)
    p.line(rope,gold,2.5)
    p.sprite(12,xx,yy,span)
    flare(p,xx+span*.31,yy-span*.38,size*.04,gold)
  }
  if(act==='flag'){
    const n=u.model.squad.length,small=size<120
    u.model.squad.forEach((v,j)=>{
      const X=x-size*((small?.79:.66)+(n-1-j)*(small?.55:.355)),Y=y-size*(.02+Math.abs(Math.sin(t*3+j))*.09)
      p.line([X-size*.13,y,X+size*.13,y],mint,3)
      p.sprite(v.index===1?4:v.index,X,Y,size*(small?.59:.35))
      p.star(X,Y-size*(small?.59:.36),size*.034,gold)
    })
  }
  if(u.model.starSail){
    for(let i=0;i<9;i++)p.star(x+size*(i/9-.54),y-size*(.06+.06*Math.sin(i*2)),size*(i%2?.04:.065),i%2?mint:gold)
  }
  shipWake(p,x,y-size*.05,size,t,parade?.86:.28)
  p.sprite(14,x,y,size)
  if(parade){
    const count=u.model.night?.count??0
    if(count>=6){
      const radius=Math.max(10,size*.14),px=x-size*.32,py=y-size*(.54+.038*Math.sin(3*t))
      p.line([px,py,px,y-size*.18],gold,2)
      p.circle(px,py,radius*1.28,'#092945',gold,1.5)
      crest(p,px,py,radius,'lamp')
      if(count>=12)for(let i=0;i<3;i++)p.star(px+Math.cos(t+i*2.1)*radius*1.5,py+Math.sin(t+i*2.1)*radius*1.5,4,mint)
    }
  }
  if(u.model.starSail){
    p.line([x+size*.03,y-size*.91,x+size*.28,y-size*.44,x+size*.03,y-size*.47],'#2856a8eb',1,true)
    p.star(x+size*.105,y-size*.59,size*.079,gold)
  }
  rig(p,u,x,y,size,t)
}
// Project the lantern with the same crop as the lighthouse painting.
function lighthouse(p:Paint,w:number,h:number,focus:number,t:number){
  const s=Math.max(w/768,h/512),x=(w-768*s)*focus+661*s,y=(h-512*s)*.43+98*s
  if(y<0||x>w+25)return
  const c=p.c,r=Math.max(w,h)*1.12
  c.save();c.translate(x,y);c.rotate(-.28+Math.sin(t*.87)*.33)
  for(const dir of [-1,1]){
    const d=r*dir
    const g=c.createLinearGradient(0,0,d,0)
    g.addColorStop(0,'#ffffdac4');g.addColorStop(.37,'#ffe68b44');g.addColorStop(1,'#ffefae00')
    c.fillStyle=g;c.beginPath();c.moveTo(0,-4);c.lineTo(d,-r*.136);c.lineTo(d,r*.136);c.lineTo(0,4);c.closePath();c.fill()
    for(let j=-1;j<=1;j++)p.line([0,j*3,d,j*r*.14],'#fffac330',1.7)
  }
  c.restore()
  glow(p,x,y,67*s,'#ffbd37',.88)
  flare(p,x,y,12*s+3*Math.sin(t*3),gold)
  for(let j=0;j<4;j++){
    const a=w*((t*.041+j*.13+.08)%1),b=h*(.38+.052*Math.sin(t*.97+j*.55)),k=Math.min(w/390,1.5)*(5+j)
    const flap=k*(.4+.38*Math.sin(t*3.7+j))
    p.line([a-k,b-flap,a-k*.56,b-flap*.88,a,b,a+k*.5,b-flap*.8,a+k,b-flap],white,2)
  }
}
function opening(p:Paint,u:Frame,w:number,h:number,t:number) {
  const side=h<530,x=side?w*.28:w/2,wide=w>800&&!side
  backdrop(p,0,w,h,wide?.5:.865)
  shade(p,w,h,'#02305c99','#11395c13','#082f4812','#032032db')
  lighthouse(p,w,h,wide?.5:.865,t)
  glints(p,w,h,t)
  const size=side?Math.min(h*.49,w*.157):Math.min(w*.323,h*.275)
  const base=side?h*.70:h*.73
  const radius=Math.min(w*.48,size*1.41)
  glow(p,x,base-size*.58,radius,'#063967',.86)
  rays(p,x,base-size*.49,radius*1.25,t*.5,'#ffdb7d',.52)
  for(const side of [-1,1]){
    const col=side<0?'#a8ff6e':'#ffad4a'
    glow(p,x+side*size*.85,base-size*.59,size*.76,col,.73)
    if(t)stream(p,x+side*radius,base-25,x,base-size*.96,(t*.48)%1,size*.63,col,2.3)
  }
  glow(p,x,base-size*.45,size*.84,'#42ddff',.93)
  // Project the top boards into depth and face the pier with the real timber strip.
  const deckY=base-24, span=size*1.48
  const c=p.c
  // Timber piles descend behind the front rail and fade into the water.
  for(const d of [-1,1]){
    const px=x+span*.84*d
    for(const off of [-16,16]){
      p.crop(p.images.foundry,212,462,73,150,px+off-12,deckY+13,24,58)
      crestWave(p,px+off,deckY+69,30,t+1)
    }
    artPart(p,'tower',x+span*.895*d,deckY-21,21)
    glow(p,x+span*.895*d,deckY-46,24,'#ffb142',.9)
    flare(p,x+span*.895*d,deckY-46,5,gold)
  }
  p.line([x-span*.91,deckY-7,x+span*.91,deckY-7,x+span,deckY+24,x-span,deckY+24],'#58322b',0,true)
  for(let j=0;j<17;j++){
    const left=x-span+span*2*j/17,dx=span*2/17
    const a=(left-x)*.93+x
    p.line([a,deckY-6,a+dx*.89,deckY-6,left+dx-1,deckY+18,left,deckY+18],['#a0613b','#b97143','#a66742'][j%3],1,true)
    p.line([a,deckY-4,left,deckY+18],'#e2ac60',1)
    p.circle(left+dx/2,deckY+14,1.8,'#673b28')
  }
  artPart(p,'board',x,deckY+18,2*span,Math.min(28,span*.12))
  const draw=(id:number,cx:number,y:number,k:number)=>{
    const c=p.c;c.save();c.translate(cx,y);c.scale(1,.16)
    p.circle(0,0,k*.44,'#19233571');c.restore()
    p.sprite(id,cx,y-Math.sin(t*2+id)*3,k)
  }
  draw(2,x-size*.86,base-17,size*1.02);draw(3,x+size*.84,base-18,size*.98)
  draw(0,x,base+1,size*1.16)
  if(side){
    const mid=w*.756,B=Math.min(w*.417,360),y=h/2
    const fs=Math.min(B*.165,h*.165)
    banner(p,'四岛归航   ·   第一章',x,Math.max(25,h*.1),w*.43)
    heading(p,'雾海灯塔队',mid,y-72,fs,B)
    p.text('护送小星回家，点亮四座灯塔。',mid,y-32,16,paper,'center',B,700,ink)
    p.pill('start','出发救援   ›',mid-B/2,y-7,B,55,true,22)
    p.pill('profiles',(u.model.hasLibrary?'个人题库 '+u.model.count+' 册':u.model.subject==='M'?'数学冒险':'拼音冒险')+'   ·   切换档案  ›',mid-B*.44,y+55,B*.88,48,false,16)
    const dy=p.button('pause','暂停与设置',8,7,48,48)
    medallion(p,32,31+dy,20);p.icon('pause',32,31+dy,22)
    return
  }
  const ty=Math.max(133,h*.22)
  banner(p,'四岛归航   ·   第一章',x,ty-(wide?78:49),w-44)
  const fs=Math.min(w*.145,h*.095)
  glow(p,x,ty,fs*3.1,'#024574',.45)
  heading(p,'雾海灯塔队',x,ty+5,fs,w*.87)
  for(const j of [-1,1])flare(p,x+j*fs*2.58,ty+fs*j*.35,fs*(.115+.038*Math.cos(t*3+j)),gold)
  const y=ty+fs*.87+7
  const bw=Math.min(w-32,435)
  p.box(x-bw/2,y-19,bw,38,18,p.grad(y-19,38,'#062c44ac','#06243cd9','#062c44ac'))
  p.text('护送小星回家，点亮四座灯塔。',x,y,wide?19:16,white,'center',bw-8)
  const B=Math.min(w*.76,322),Y=h*.78
  p.pill('start','出发救援   ›',x-B/2,Y,B,wide?64:55,true,wide?26:22)
  const cy=Math.min(h-28,Y+(wide?99:87))
  const yy=cy+p.button('profiles','选择试玩档',x-108,cy-24,216,48)
  tablet(p,x-106,yy-18,212,36,'#144460','#061e34','#98b9ba')
  p.text((u.model.hasLibrary?'个人题库 '+u.model.count+' 册':u.model.subject==='M'?'数学冒险':'拼音冒险')+'   ·   切换档案  ›',x,yy,15,paper,'center',196)
  top(p,u,w,false)
}

function starter(p:Paint,u:Frame,w:number,h:number,t:number){
  const side=h<530,wide=w>800||side,mid=w/2
  backdrop(p,0,w,h,.81)
  shade(p,w,h,'#052b48b8','#10284648','#063352a8')
  if(side){
    const B=Math.min(286,(w-40)/3),H=Math.min(h-64,309),y=(h-H+48)/2
    heading(p,'选一位出发伙伴',mid,y/2,24,w-170)
    rules.starters.forEach((id,i)=>{
      const a=person(id),left=mid+(i-1)*(B+10)-B/2,cx=left+B/2
      const tint=[mint,'#99e0ff','#ffb67e'][i],k=Math.min(H-81,138)
      const key='adopt-'+id,dy=p.button(key,'选择'+a.name,left,y,B,H-50)
      tablet(p,left,y+dy,B,H,['#177769','#21699a','#ad5032'][i],'#09273f',tint,p.hover===key)
      corona(p,cx,y+11+k*.48,k*.5,t+i,tint,p.hover===key)
      p.sprite(a.index,cx,y+dy+k+5+Math.sin(t*1.8)*2,k)
      p.text(a.name+'  ·  '+a.element,cx,y+H-66+dy,18,paper,'center',B-18)
      const off=p.button('sample-'+id,'试用'+a.name,left+10,y+H-50,B-20,46)
      p.box(left+11,y+H-48+off,B-22,39,16,'#082838',tint)
      p.icon('play',left+32,y+H-28+off,18,tint)
      p.text(a.burst,cx+11,y+H-28+off,16,tint,'center',B-72)
    })
    top(p,u,w,false)
    return
  }
  const topY=wide?h*.26:h*.29
  const guide=Math.min(h*.121,104)
  p.sprite(13,mid,topY-75+Math.sin(t*1.8)*3,guide)
  heading(p,'选一位出发伙伴',mid,topY-46,wide?34:25,w*.83)
  p.icon('play',mid,topY-9,20,gold)
  const gap=wide?20:11,B=wide?Math.min(w*.26,272):Math.min(430,w-32)
  const H=wide?Math.min(358,h*.52):Math.min(146,(h-topY-76)/3),X=mid-(wide?(B*3+2*gap)/2:B/2)
  rules.starters.forEach((id,i)=>{
    const a=person(id),xx=X+(wide?i*(gap+B):0),yy=topY+17+(wide?0:i*(H+gap))
    const choice=wide?H-72:B-66
    const key='adopt-'+id,y=yy+p.button(key,'选择'+a.name,xx,yy,wide?B:choice,wide?choice:H)
    const accent=[mint,'#99e0ff','#ffb67e'][i],colors=['#177769','#21699a','#ad5032']

    tablet(p,xx,y,B,H,colors[i],'#09273f',p.hover===key?white:accent,p.hover===key)
    const r=wide?H*.44:Math.min(H*.8,B*.267)
    const cx=xx+(wide?B*.5:r*.58+7)
    const color=elementLight(a.element)
    corona(p,cx,y+(wide?H*.28:H*.5),r*.526,t+i,color,p.hover===key||p.pressed===key)
    p.sprite(a.index,cx,y+(wide?H*.505:H*.5+r*.46)+Math.sin(t*2+i)*2,r)
    const tx=wide?cx:xx+r+24,ty=y+H*(wide?.573:.247),align=wide?'center':'left'
    p.text(a.name+'  ·  '+a.element,tx,ty,wide?24:18,paper,align,wide?B:B-r-94)
    p.text(a.burst,tx,ty+(wide?35:H*.232),wide?18:16,accent,align)
    const px=wide?xx+48:tx+10,py=wide?y+H-44:ty+H*.48
    const sx=wide?xx+B-76:xx+B-63,sy=wide?yy+H-69:yy+H/2-28
    const down=p.button('sample-'+id,'试用'+a.name,sx,sy,wide?74:60,wide?66:56)
    const cx2=sx+(wide?37:30),cy=sy+down+(wide?33:28)
    breaker(p,px+7,py,14,t)
    p.icon('go',px+31,py,14,paper)
    if(i===0)artPart(p,'shield',px+51,py,18)
    else p.icon(i===1?'heart':'sword',px+51,py,18,i===1?'#ff918b':gold)
    p.text(['5','+4','+2'][i],px+77,py,16,white)
    p.circle(cx2,cy,24,ink,accent,2)
    emblem(p,id,2,cx2,cy+17,34)
    p.circle(cx2+16,cy+14,10,gold)
    p.icon('play',cx2+17,cy+14,12,ink)
  })
  top(p,u,w,false)
}
function gems(p:Paint,x:number,y:number,w:number,n:number,area:number){
  for(let i=0;i<5;i++){
    const dx=x+i*w/5,r=9
    if(area){collectible(p,area,dx,y,w>120?13:9,i<n);continue}
    p.line([dx,y-r-3,dx+r,y,dx,y+r+3,dx-r,y],i<n?gold:'#638197',0,true)
    p.line([dx,y-r,dx+r-3,y,dx,y+r,dx-r+3,y],i<n?'#2ac5c2':'#1a3b56',0,true)
    if(i<n)p.star(dx-1,y-3,4.5,white)
  }
}

function map(p:Paint,u:Frame,w:number,h:number,t:number){
  const short=h<530,wide=!short&&w>=835,m=u.model
  if(short&&h<238)return p.pane(0,0,h/238,w*238/h,238,()=>map(p,u,w*238/h,238,t))
  const total=w
  if(short)w=Math.max(324,w-Math.min(504,w*.49))
  const island=m.island,land=m.land,offset=m.area*6
  const route=m.suspended?m.index:Math.min(5,m.cleared),complete=m.all&&!m.suspended
  const W=short?total-w-4:wide?338:Math.min(510,w-18),L=short?w+2:wide?w-W-14:(w-W)/2
  const H=short?Math.min(238,h-2):wide?h-105:clamp(h*.285,226,236),Y=short?(h-H)/2:h-H-12
  const side=wide?L-4:w,topH=short?65:wide?84:72
  p.box(0,0,total,h,0,p.grad(0,h,'#082d46','#1a85a5','#0b4764','#082942'))
  const ah=wide||short?h-topH:Y-topH+4
  const mh=wide?Math.min(ah,side*.86):Math.min(ah,w*.99)
  const my=topH+(ah-mh)/2
  // Map labels and hit circles use the same projection as the coastline.
  if(!m.area)p.c.drawImage(p.images.isle,0,my,side,mh)
  else p.crop(p.images.oceans,2+(m.area-1)%2*768,2+Math.floor((m.area-1)/2)*512,764,508,0,my,side,mh)
  p.box(0,my,side,22,0,p.grad(my,22,'#0b5170a8','#0b517000'))
  p.box(0,my+mh-24,side,25,0,p.grad(my+mh-24,24,'#0b486200','#0b4862bd'))
  p.c.save();p.c.translate(0,my);p.c.beginPath();p.c.rect(0,0,side,mh);p.c.clip()
  weather(p,side,mh,m.area,t)
  p.c.restore()
  if(!wide&&my-topH>20){
    const pad=my-topH
    if(pad>=30)p.text(m.all?ending(m):land.task,side/2,topH+pad/2,15,paper,'center',side-30)
  }
  const points=[[.19,.766],[.165,.435],[.325,.21],[.575,.546],[.571,.236],[.862,.186]]
    .map(([x,y])=>[x*side,my+y*mh])
  const r=wide?22:18
  points.forEach(([x,y],i)=>{
    if(i===0)return
    const [ax,ay]=points[i-1]
    if(t&&i===route&&!complete&&m.eligible){
      const v=(t*.55)%1
      stream(p,ax,ay,x,y,v,0,gold,wide?3.4:2.1,.32)
    }
    const count=Math.round(Math.hypot(x-ax,y-ay)/(wide?13:10))
    for(let j=1;j<count;j++){
      const xx=ax+(x-ax)*j/count,yy=ay+(y-ay)*j/count
      p.circle(xx,yy,wide?4:3,i<=m.cleared?gold:'#ebf4eea0','#17436399',1)
    }
  })
  if(m.area){
    const wins=island.filter(d=>m.fleet[d.node]===2)
    wins.forEach((d,i)=>pier(p,side*(.245+i*.074),my+mh*(.898+.01*Math.sin(i)),m.beacons.includes(d.node),t,Math.min(52,side*.070)))
  }
  // Recover boards, fasten the eyelet, tighten the rope, ring the bell and lower the span.
  const c=p.c
  if(m.area===0){
  c.save()
  c.translate(side*.376,my+mh*.443)
  c.scale(side/500,mh/342)
  c.rotate(-.087)
  const count=m.cleared
  for(let i=0;i<2;i++){
    c.save();if(i){c.translate(210,0);c.scale(-1,1)}
    artPart(p,'tower',0,1,13)
    const extent=count===6?105:count>1?65:26
    const angle=count===6?0:count>=4?-.3:count>=2?-.46:.18
    c.rotate(angle)
    p.crop(p.images.dockyard,98,81,extent*9,110,0,4,extent+1,10)
    artPart(p,'wheel',0,7,13)
    if(count>=4)p.line([0,-8,extent*.5,-3,extent,-5,extent,9],'#693d2c',3)
    if(count>=5)p.star(0,-10,7,'#fff4a0')
    c.restore()
  }
  if(count===6)p.star(105,6,6+Math.sin(t*2)*2,paper)
  c.restore()
  }
  points.forEach(([x,y],i)=>{
    const done=i<m.cleared,bookmark=!!m.suspended&&i===route
    const live=bookmark||!m.suspended&&!m.all&&m.eligible&&i===route
    const key=bookmark?'flagResume':'dest-'+island[i].node
    const disabled=!bookmark&&(!!m.suspended||!m.eligible||(!done&&!live))
    const y2=y+p.button(key,bookmark?'继续战斗':island[i].node+' '+story[i+offset].title,x-24,y-24,48,48,disabled)
    if(live)corona(p,x,y2,r*1.57,t,gold,true)
    if(live)p.circle(x,y2,r+5+Math.sin(t*3)*2,'#ffde796e','#fff3ab')
    p.circle(x,y2+3,r+1,'#001a31aa')
    p.circle(x,y2,r,live?'#ffcc57':done&&!disabled?'#087261':'#25485d',live?paper:done&&!disabled?mint:'#98b8bc',2.5)
    if(live){
      const dy=y2-r-5+Math.sin(t*3)*2
      p.line([x,dy,x,dy-17],ink,4)
      p.line([x,dy-18,x+20,dy-12,x,dy-6],'#ff694e',1,true)
      p.icon('play',x,y2,23,ink)
    }else if(disabled)p.icon('lock',x,y2,18,'#b0c8d1')
    else if(i===5)p.icon('house',x,y2,26,white)
    else p.icon('check',x,y2,21,mint)
    if(done&&m.fleet[island[i].node]){
      const n=m.fleet[island[i].node]
      if(m.beacons.includes(island[i].node)){
        glow(p,x+r,y2-7,20,gold);p.star(x+r,y2-7,9,gold)
      }
      for(let j=0;j<2;j++){
        const xx=x+(j-.5)*17,yy=y2-r
        p.circle(xx,yy,9,ink)
        p.icon('ship',xx,yy,15,j<n?gold:'#54788e')
      }
    }
    const title=land.labels[i]
    const pad=wide?35:w<357?23:27
    p.box(x-pad,y2+r+3,pad*2,wide?26:21,8,'#042337e8',live?gold:'#a1c0c599',1)
    p.text(title,x,y2+r+(wide?16:13),wide?16:13,live?gold:paper)
  })
  const ship=Math.min(mh*.22,side*.195,115)
  const [px,py]=points[route]
  const sx=complete?side*.78:px>side*.7?px-ship*.91:px+ship*.97
  const sy=complete?my+mh*.95:py+ship*.55
  crestWave(p,sx,sy-ship*.035,ship*.79,t)
  if(u.earnedGem)celebration(p,side,my+mh,u.reduced?1:t/1.45,islandLight[m.area])
  boat(p,u,sx,sy+Math.sin(t*2)*2,ship,t,complete)
  const medal=u.honorWear??-1
  if(medal>=0)awardArt(p,medal,sx-ship*(medal===8?.64:.24),sy-ship*(medal===8?.04:.58),ship*(medal===8?.92:.46),t)
  if(m.cove.stories[0]==='123'){
    weasel(p,sx-ship*.26,sy-ship*.30,ship*.58,t,true)
    if(m.cove.wear!==undefined)badge(p,m.cove.wear,sx+ship*.35,sy-ship*.48,ship*.38,t)
  }
  if(complete&&!m.area&&m.docking){
    const left=m.docking.route==='fast',xx=side*(left?.16:.82),yy=my+mh*.655
    artPart(p,'boat',xx,yy,45)
    pennant(p,xx+4,yy-27,.77,true,t)
    cargo(p,0,xx-5,yy+4,16)
    if(left){
      p.line([xx-26,yy-5,xx-26,yy+13],gold,4)
      p.line([xx-26,yy-2,xx-14,yy+6],paper,2)
    }else{
      glow(p,xx+28,yy-18,23,gold)
      artPart(p,'flame',xx+28,yy-18,19,25)
    }
  }
  if(complete&&!m.area)bridgeBadge(p,m,side*.37,my+Math.max(mh*.448,mh*.236+68),t)
  if(m.tideCrown){
    const flags=pennantCount(m.homeward)
    if(flags)for(let i=0;i<flags;i++){
      const q=(i+1)/12,xx=sx-ship*(.47+q*1.07)
      const yy=sy+ship*(.075+.09*Math.sin(q*5+t*1.4))
      glow(p,xx,yy,ship*.115,mint,.72)
      p.star(xx,yy,ship*.077,i%2?mint:gold)
    }
    if(flags===12){
      const sky=m.homeward.sky
      starRay(p,sx-ship*1.03,sy-ship*.19,ship*.8,sky?.skin)
      const page=sky?emblemPage(sky):-1
      if(page>=0)skySeal(p,sx-ship*1.04,sy-ship*.81,ship*.28,page)
    }
    tideCrown(p,sx,sy-ship*.86,ship*.51)
  }
  if(!complete)p.sprite(m.squad[0].index,sx+ship*.13,sy-ship*.12,ship*.43)
  if(!m.area&&!m.suspended&&m.places){
    const bx=side*.865,by=my+mh*.675
    for(let i=0;i<m.places;i++){
      const [xx,yy]=points[[1,2,4][i]]
      flower(p,xx+21,yy-14+Math.sin(t*3+i)*3,9)
    }
    if(m.blossom&&!m.pets.crown){
      const cy=by+Math.sin(3*t)*3
      for(let i=0;i<5;i++){
        const f=i*tau/5+t
        p.star(bx+Math.cos(f)*34,cy+Math.sin(f)*34,5,paper)
      }
      p.circle(bx,cy,29,'#312345cc',gold,2)
      p.sprite(4,bx,cy+24,53);crown(p,bx,cy+24,53)
      p.button('flowers','花丛里的小蟹',bx-31,by-31,62,62)
    }
    if(m.all)keepsakeButton(p,'roots',side*.345,my+mh*.79)
  }
  trailOnMap(p,u,side,my,mh,t)
  if(m.all)p.star(side*.882,my+mh*.077,11+4*Math.sin(2*t),gold)
  const filling=!!u.earnedGem&&!u.reduced&&t<1
  const gemCount=m.cleared-Number(filling)
  p.box(0,0,w,topH,0,p.grad(0,topH,'#0e4059','#08263d'))
  p.box(0,topH-3,w,3,0,'#e5bc78')
  const head=m.hasLibrary?(w<390?104:122):w<390?122:160
  p.text(land.name,18,topH*.34,wide?27:21,paper,'left',head-22)
  p.text(m.library?.title??land.number,18,topH*.70,wide?16:13,mint,'left',head-18)
  if(wide){
    gems(p,w*.4,topH/2,164,gemCount,m.area)
    p.text(['灯镜','信件','火种','星光'][m.area]+'  '+Math.min(5,m.cleared)+' / 5',w*.4-30,topH/2,17,mint,'right')
  }
  const nav=m.hasLibrary?['books','pause','journal','hub']:['pause','journal','hub']
  nav.forEach((id,i)=>{
    const gap=Math.min((w-head-4)/nav.length,wide?84:66),mx=w-4-gap*(i+.5)
    const title=({books:'家长',pause:'暂停',journal:'手帐',hub:'港口'} as Record<string,string>)[id]
    const cy=topH/2-2+p.button(id,id==='books'?'家长换教材和设置':title,mx-gap/2,6,gap,topH-13)
    tablet(p,mx-gap/2+2,cy-25,gap-5,52,id==='hub'?'#19756d':'#1b4c64','#082739',id==='hub'?gold:'#547e8b',p.hover===id)
    if(id==='hub')artPart(p,'beacon',mx,cy-8,16)
    else p.icon(({books:'family',pause:'pause',journal:'book'} as Record<string,string>)[id],mx,cy-7,23,paper)
    p.text(title,mx,cy+13,12,white)
    if(id==='books'&&(m.waiting||m.hold))p.circle(mx+13,cy-14,5,gold,ink)
  })
  card(p,L,Y,W,H)
  const x=L+17,B=W-34,cx=L+W/2
  const pos=Y+(wide?39:29)
  p.text((B<312?'Lv.':'队伍 Lv.')+m.rank,x+(wide?11:8),pos,wide?22:16,gold,'left')
  const fair=festivalOpen(m.homeward)&&!m.locked
  if(fair)raceDoor(p,u,x+B-73,pos-23,73,44,true)
  else p.text((B<312?'贝 ':'灯贝  ')+m.shells,x+B-(wide?11:8),pos,wide?20:16,paper,'right')
  if(m.area&&m.cleared&&!m.suspended){
    const dx=Math.min(129,B-151),dd=p.button('manifest',mail[m.area]+'，已送到 '+landed(m)+' / 6，查看护航',cx-dx/2,pos-23,dx,46)
    p.box(cx-dx/2,pos-18+dd,dx,36,14,'#104059',mint,1.5)
    cargo(p,m.area,cx-dx*.32,pos+dd,21)
    p.text(landed(m)+'/6',cx+6,pos+dd,16,paper)
    p.icon('go',cx+dx*.37,pos+dd,15,mint)
  }else if(!wide)gems(p,cx-42,pos,106,gemCount,m.area)
  if(u.earnedGem&&filling){
    const [ax,ay]=points[u.earnedGem-1],tx=(wide?w*.4:cx-42)+(u.earnedGem-1)*(wide?164:106)/5
    const ty=wide?topH/2:pos,frac=1-(1-t)**3
    const xx=ax+(tx-ax)*frac,yy=ay+(ty-ay)*frac
    p.circle(xx,yy,20-8*frac,'#137774',gold,2)
    if(m.area)collectible(p,m.area,xx,yy,14-5*frac,true)
    else p.star(xx,yy,16-6*frac,white)
  }
  const exp=m.rank===10?1:Math.min(1,(m.xp%rules.xpPerRank)/rules.xpPerRank)
  p.box(x,pos+(fair?22:17),B,6,3,'#031b2c')
  if(exp)p.box(x,pos+(fair?22:17),B*exp,6,3,mint)
  let y=Y+(fair?70:61)
  if(wide){
    p.text('航行经验   '+m.xp+' / '+Math.min(m.rank*30,280),x,pos+44,14,'#bddeef','left')
    p.text('随行伙伴   '+m.squad.length+' / 3',x,pos+92,17,paper,'left')
    m.squad.forEach((a,i)=>{
      p.circle(x+48+i*99,pos+155,39,'#164661','#518594')
      p.sprite(a.index===1?4:a.index,x+48+i*99,pos+189,78)
      p.text(a.name,x+48+i*99,pos+211,16,white)
    })
    p.line([x,pos+240,x+B,pos+240],'#396579')
    y=Y+H*.55
    if(H*.55>340)p.sprite(m.all?m.medalArt:m.guideArt,cx,y-22,Math.min(H*.55-306,94))
  }
  const label=m.suspended?'待继续   ·   '+m.story.title:complete?land.number+'通关  ·  '+land.medal:island[route].node+'    '+story[offset+route].title
  p.text(label,cx,y,wide?24:19,gold,'center',B)
  const caption=m.scheduled?'本场 '+(m.library?.book??'演练')+'  →  下场 '+m.scheduled.title:m.suspended?m.library?.title??'已保存':complete?!m.area&&m.docking?describe(m.docking):ending(m):m.cleared?story[offset+m.cleared-1].event:story[offset].lines[0]
  p.text(caption,cx,y+(wide?38:fair?22:25),wide?16:14,white,'center',B)
  if(wide)p.text(!m.area&&m.docking?'两船护送  ·  单船抢渡':m.all?'守塔最佳   '+m.best[island[5].node]+' 回合':'首次完成   +'+island[route].xp+' 经验     +'+island[route].shells+' 灯贝',cx,y+74,16,mint)
  const bottom=Y+H-64
  if(!m.suspended&&!m.eligible)p.pill('go-permit','家长恢复练习范围',x,bottom-(wide?75:56),B,wide?59:48,true,17)
  else if(m.canReplay&&m.area===3){
    const yy=bottom-(wide?75:56)
    const part=(B-14)/3
    p.pill('ending','看结局',x,yy,part,wide?59:48,m.tideCrown,15)
    launchButton(p,u,x+part+7,yy,part,wide?59:48,!m.tideCrown)
    p.pill('newLap',m.lap<(u.furthest??1)?'下一轮':'再玩一遍',x+2*part+14,yy,part,wide?59:48,false,15)
  }
  else p.pill(m.suspended?'resume':complete?(m.area<3?'area-'+(m.area+1):'ending'):'sail-'+island[route].node,m.suspended?'继续战斗':complete?(m.area<3?'启程去'+lands[m.area+1].name+'  ›':'回看四岛结局'):(!m.area?rescues[route]:route===5?['','扶正航标','点燃窑炉','接起星光'][m.area]:story[offset+route].repair)+'  ›',x,bottom-(wide?75:56),B,wide?59:48,true,wide?21:18)
  if(m.suspended){
    p.sprite(m.player.index,cx-29,bottom+43,43)
    p.icon('book',cx+23,bottom+22,32,mint)
  }else{
    const mid=m.total>=6?B*.28:(B-10)/2
    const available=(a:typeof m.player)=>a.form<m.forms&&(!drills[a.id]||!!m.pets.memories[a.id])
    const ready=m.squad.find(available)??m.roster.find(available)
    p.pill('crew',mid>=100?'   伙伴':' ',x,bottom,mid,48,false,16)
    if(mid<100)p.buttons[p.buttons.length-1].label='伙伴'
    p.sprite(m.squad[0].index,x+(mid>=100?24:mid/2),bottom+42,40)
    if(ready){
      p.circle(x+mid-12,bottom+8,13,'#f8b94a',paper,2)
      p.line([x+mid-18,bottom+9,x+mid-12,bottom+3,x+mid-6,bottom+9],ink,3)
      p.line([x+mid-12,bottom+3,x+mid-12,bottom+15],ink,3)
    }
    if(m.total>=6){
      const part=(B-mid-22)/3,right=x+mid+10
      p.pill('shop','船饰',right,bottom,part,48,false,15)
      const leaf=right+part+6
      p.pill('go-cove',' ',leaf,bottom,part,48,false,15)
      p.buttons[p.buttons.length-1].label='叶船奇遇'
      artPart(p,'leaf',leaf+part/2,bottom+14,26)
      p.text('奇遇',leaf+part/2,bottom+34,14,paper)
      if(m.canReplay&&m.area===3&&m.eligible)p.pill('rescueNow','救援站',right+2*(part+6),bottom,part,48,false,15)
      else launchButton(p,u,right+2*(part+6),bottom,part,48,false)
    }
    else p.pill('go-study','练习',x+mid+10,bottom,mid,48,false,16)
  }
}

function storyCard(p:Paint,u:Frame,w:number,h:number,t:number){
  const side=h<530,m=u.model,wide=!side&&w>800,boss=m.boss
  if(side&&h<245)return p.pane(0,0,h/245,w*245/h,245,()=>storyCard(p,u,w*245/h,245,t))
  const split=wide&&!m.job&&w>h*1.18
  const W=side?Math.min(536,w*.536):split?Math.min(605,w*.445):Math.min(w-22,647),H=wide?265:245
  const x=side?w-W/2-4:split?w-W/2-w*.039:w/2,L=x-W/2,Y=side?(h-H)/2:split?Math.max(211,h*.56-H/2):h-H-(wide?35:16)
  backdrop(p,m.story.scene,w,h,.56)
  shade(p,w,h,boss?'#240c49bb':'#0423449f','#0f344103','#04132e9c')
  weather(p,w,h,m.area,t,m.reef?.night!==undefined)
  if(side)w=L
  const brief=side||h<632&&!m.job&&!split,topY=brief?0:split?Math.max(95,Y-105):wide?82:90
  if(!m.job){
    const l=14
    const y=13+p.button('recap','看故事，了解船队和救援目标',l,13,82,48)
    tablet(p,l,y,82,48,'#126173','#093147',gold,true)
    p.icon('play',l+18,y+24,18,gold);p.text('故事',l+52,y+24,16,paper)
  }
  if(!brief)
  banner(p,m.reef?.night!==undefined?'第 '+(m.reef.night+1)+' 夜  ·  吊桥':m.job?m.job.pet?'伙伴委托':m.job.elite?'终章挑战':'灯塔救援':m.reef?.pattern?'吊桥救援  ·  BOSS':boss?'守塔战   ·   BOSS':m.land.name+'   ·   '+m.stage.node,x,topY,split?W-30:w-30)
  heading(p,m.job?.title??m.story.title,side?w/2:x,brief?84:topY+(wide?57:48),brief?25:wide?40:32,split?W-30:w*.86)
  if(side){
    if(m.job)p.sprite(m.work?m.player.index:m.enemy,w/2,h-14,Math.min(h-118,w*.55))
    else tableau(p,m,w/2,99,w-12,h-104,t,'stage',{w,h})
  }else{
    const size=Math.min(w*.58,(Y-topY-70)*(boss?1:.89))
    if(m.job){
      if(boss)corona(p,x,Y-size*.49,size*.65,t,islandLight[m.area],true)
      else glow(p,x,Y-size*.46,size*.78,islandLight[m.area],.72)
      if(!u.reduced)spray(p,x,Y-size*.48,size*.68,t/.8,islandLight[m.area])
      p.sprite(m.work?m.player.index:m.enemy,x,Y-4+Math.sin(t*2)*4,size,false,!m.work&&(m.enemy===0||m.enemy===2))
      if(boss)beacon(p,m.area,x,Y-4,size,t,0)
    }else{
      const y=split?74:brief?99:topY+(wide?80:70)
      tableau(p,m,split?L/2:x,y,split?L-20:w,split?h-y-30:Y-y-3,t,'stage',{w,h})
    }
  }
  card(p,L,Y,W,H)
  p.sprite(m.guideArt,L+(wide?65:47),Y+42,wide?103:h<610?54:76)
  p.text(w<375?m.land.guide:'领航员  '+m.land.guide,L+(wide?123:93),Y+32,wide?20:17,gold,'left')
  p.text(m.work?m.job!.prize:m.reef?.pattern?'撑桥 → 通船 → 落桥':m.stage.enemy+'  ·  雾 '+m.stage.initialFog,L+W-28,Y+32,wide?16:13,'#bfeded','right',W*.40)
  const lines=m.job?[m.job.story,m.work?(m.job.id==='F05'||m.job.id==='F09'?instruction(m.job.id):'答对一题，做两步'):m.job.goal]:m.story.lines
  if(m.area===3&&m.sea){
    lines.forEach((line,i)=>p.text(line,x,Y+60+24*i,wide?18:16,paper,'center',W-32))
    seaRoutes(p,x,Y,W,H,t,m)
    if(routeMark(u))finger(p,x+(routeMark(u)==='land'?-.23:.23)*W,Y+150,t)
    p.pill('harbor','返回',103,13,76,48)
    top(p,u,w,!side||w>=300);return
  }
  lines.forEach((str,i)=>p.text(str,x,Y+70+i*31,wide?21:17,paper,'center',W-26))
  if(m.reef?.pattern&&!m.all&&!m.reef.target){
    itinerary(p,x,Y+143,173,-1,t)
  }else if(m.reef?.pattern){
    const B=(W-48)/2
    const goal=m.reef.target
    for(const j of (goal?[Number(m.reef.pattern==='B')]:m.all?[0,1]:[0])){
      const cx=goal?x-44:m.all?x+(j-.5)*(B+10):x,cy=Y+143
      const pattern=j?'B':'A',results=Object.values(m.results).filter(r=>r.pattern===pattern&&!r.aid&&r.edition===13)
      const chosen=j?'land-B':'land'
      if(goal){
        for(const dx of goal==='fast'?[0]:[-16,16])p.icon('ship',x+48+dx,cy,30,gold)
      }else if(m.all){
        const label=results.map(describe).join('，')
        p.button(chosen,pattern+' 浪序出发 '+label,cx-B/2,Y+H-69,B,51)
        p.box(cx-B/2,Y+H-69,B,51,14,j?'#176374':'#9e521a',j?mint:gold,2)
        p.text(pattern+'  出发',cx,Y+H-43,19,paper)
      }
      for(let k=0;k<3;k++){
        const xx=cx+(k-1)*28,hit=k===(m.reef.night===undefined?(j?1:2):course(m.reef.night).crest),yy=cy+7,crest=yy-(hit?30:10)
        p.line([xx-13,yy,xx+1,crest,xx+12,crest+3,xx+6,crest+5,xx+12,yy],hit?'#fb955d':'#28a8cb',0,true)
        p.line([xx-13,yy,xx+1,crest,xx+11,crest+3],white,2)
      }
      if(m.reef.night!==undefined){
        const night=course(m.reef.night)
        mark(p,'月',x-112,cy,14)
        for(let k=0;k<2;k++)p.icon(k===night.gate?'sword':'go',x+93+k*22,cy,19,k===night.gate?'#ff9464':mint)
      }else if(results.length)p.text(results.map(r=>(r.route==='fast'?'抢':'护')+r.moves+(r.stable?'★':'')).join('  '),cx,cy+19,13,mint)
    }
  }else if(m.work){
    workSteps(p,m.job!.id,x,Y+143,W-24,m.work.at)
  }else if(m.paired&&!m.job&&!boss){
    seaLesson(p,m,x,Y+143)
  }else if(m.job&&(m.reef||m.paired)){
    p.icon('book',x-61,Y+143,28,gold)
    p.icon('go',x-22,Y+143,21,mint)
    for(let j=0;j<2;j++)paddle(p,x+16+j*40,Y+143)
  }else if(!m.job&&m.area&&boss){
    if(m.area===3)chart(p,marks,x-114,Y+144,228,0,t,true)
    else {
      const set=m.area===1?['月','日','星']:['火','火','火']
      set.forEach((k,i)=>{
        const xx=x+(i-1)*66
        if(m.area===1)mark(p,k,xx,Y+143,16,gold,'#123852')
        else for(let j=0;j<[2,1,3][i];j++)mark(p,k,xx+(j-([2,1,3][i]-1)/2)*19,Y+143,9,'#ff945d')
      })
    }
  }else if(!m.job&&!boss&&!m.area){
    portLesson(p,m,x,Y+143,t)
  }else if(!m.job&&!boss){
    emblem(p,m.player.id,0,x-83,Y+161,39)
    p.icon('go',x-43,Y+143,20,mint)
    p.icon('book',x,Y+143,30,paper)
    p.icon('go',x+43,Y+143,20,mint)
    if(m.area)mark(p,marks[m.area],x+86,Y+143,16,m.area===2?'#ff9a60':gold,'#13364b')
    else {
      p.icon('fog',x+80,Y+143,26,'#cbc7ff')
      p.text('↓',x+101,Y+143,20,mint)
    }
  }else p.text(m.job?.elite?'另需独立首答正确 2 次':m.art||(m.library?m.library.title+'    '+m.step+(m.limited?' · 少题复习':''):m.story.tip),x,Y+143,wide?18:15,mint,'center',W-24)
  const B=W-36
  if(m.reef?.pattern&&m.all&&!m.reef.target){
    p.pill('harbor','返回',103,13,76,48)
    top(p,u,w,!side||w>=300);return
  }
  p.pill('harbor','回海图',L+18,Y+H-69,B*.315,51,false,16)
  p.pill('land',m.reef?.target?(m.reef.night===undefined?m.reef.pattern:'夜航')+'  '+(m.reef.target==='fast'?'抢渡':'护送'):m.job?'开始救援':objective(m),L+28+B*.315,Y+H-69,B*.685-10,51,true,19)
  top(p,u,w)
}

function crew(p:Paint,u:Frame,w:number,h:number){
  const m=u.model,W=Math.min(565,w-18),x=w/2,L=x-W/2
  backdrop(p,0,w,h,.8);shade(p,w,h,'#0423447a','#032038a1')
  const cardH=clamp(h-95,442,600),Y=(h-cardH)/2+22
  for(const [i,id] of ['F05','F08'].entries()){
    const pet=m.roster.find(a=>a.id===id)
    if(!pet)continue
    const X=12+80*i,cy=36+p.button('shore-'+id,pet.name+(i?' 点岸灯':' 捞回信'),X,12,74,48)
    tablet(p,X,cy-23,74,46,'#155a62','#102e50',helped(m,id)?mint:gold,!helped(m,id))
    p.sprite(pet.index,X+23,cy+18,38)
    if(helped(m,id))harborBadge(p,id,X+53,cy)
    else{cargo(p,i+1,X+52,cy,21);p.star(X+64,cy-14,6,gold)}
  }
  card(p,L,Y,W,cardH)
  p.text('我的伙伴    '+m.roster.length+' / 10',x,Y+27,19,gold)
  for(let i=0;i<3;i++){
    const xx=x+(i-1)*55,member=m.squad[i]
    p.circle(xx,Y+59,19,'#092940',i?mint:gold,i?1.5:2.5)
    if(member){
      if(m.squad.length>1)p.button('seat-'+member.id,'换位置 '+member.name,xx-24,Y+35,48,48)
      p.sprite(member.index,xx,Y+76,36)
      if(member.id==='F04'&&m.pets.crown==='worn')crown(p,xx,Y+76,36)
    }
    else{
      const dy=p.button('empty-'+i,'寻访新伙伴',xx-24,Y+35,48,48)
      glow(p,xx,Y+59,22,mint,.56)
      p.text('+',xx,Y+58+dy,24,paper)
    }
    if(i&&member)p.icon('swap',xx-28,Y+59,12,white)
  }
  if(m.blossom)keepsakeButton(p,'flowers',L+35,Y+52,24)
  if(m.total>=6)keepsakeButton(p,'roots',L+W-35,Y+52,24)
  const extra=available(u)?51:0
  if(extra)door(p,u,L+13,Y+84,W-26)
  const rh=(cardH-158-extra)/4
  const data=[...m.squad,...m.roster.filter(a=>!m.squad.some(b=>a.id===b.id))]
  for(let i=0;i<4;i++){
    const a=data[i+4*u.tab],y=Y+83+extra+i*rh,l=L+13,b=W-26
    tablet(p,l,y,b,rh-7,i===0?'#216476':'#134263','#0b2a40',i===0?'#6fbeb0':'#335e74')
    const mid=y+(rh-7)/2
    if(!a){
      const candidate=m.field.find(a=>!a.owned&&a.open)??m.field.find(a=>!a.owned)
      if(candidate&&i===data.length%4){
        const pet=person(candidate.id),cy=mid+p.button('findMore','追踪'+pet.name,l,y,b,rh-7)
        const xx=x-b*.32
        p.sprite(pet.index,xx,cy+23,49)
        for(let j=0;j<3;j++)paw(p,xx+b*(.15+j*.065),cy+(j%2?4:-4),6,j===1?gold:mint)
        p.text(pet.name,x+b*.13,cy-10,15,paper,'center',b*.35)
        p.text(candidate.site,x+b*.13,cy+12,14,gold)
        p.icon('go',x+b*.38,cy,17,mint)
      }else p.icon('heart',x,mid,21,'#41697f')
      continue
    }
    const sz=Math.min(78,rh-15,b*.19),tx=l+sz+10
    const col=elementLight(a.element)
    if(!i)corona(p,l+sz*.54+4,mid,sz*.51,p.time,col)
    else glow(p,l+sz*.54+4,mid,sz*.63,col,.53)
    const sx=l+sz*.54+4
    p.button('sample-'+a.id,'试用'+a.name+'的三种形态',l,y,sz+8,rh-7)
    if(u.grown===a.id){
      const q=age(u,'evolve',960,Date.now())
      glow(p,sx,mid,sz*.69,gold,.76)
      grow(p,u,sx,mid+sz*.46,sz,q,p.time,a)
      if(q<1)flare(p,sx,mid+sz*(.48-q),17,gold)
    }else{
      p.sprite(a.index===1?4:a.index,sx,mid+sz*.46,sz)
      adorn(p,u,a.id,sx,mid+sz*.46,sz)
    }
    p.circle(sx+sz*.36,mid+sz*.29,9,ink,gold)
    p.icon('play',sx+sz*.36+1,mid+sz*.29,11,gold)
    if(a.id==='F04'&&m.pets.crown==='worn')crown(p,l+sz*.54+4,mid+sz*.46,sz)
    const card=m.field.find(k=>k.id===a.id)!
    if(card.found.length===3)starPrint(p,sx-sz*.36,mid-sz*.31,10)
    const leader=a.id===m.squad[0].id,aboard=m.squad.some(k=>k.id===a.id)
    p.text(a.name,tx,mid-12,18,paper,'left',b*.24)
    const alt=talents[a.id]?trait(a.id,a.form):['','一阶','二阶','三阶'][a.form]+' · '+a.role
    const memory=m.pets.memories[a.id]
    const note=memory?.kind==='fight'?memory.node+' '+memory.act:memory?.kind==='harbor'?'港口练成':alt
    p.text(a.form===1?note:alt,tx,mid+12,13,memory?mint:'#b5e1e9','left',b*.24)
    const bw=Math.min(96,b*.216)
    const area=l+b-2*bw-16
    if(leader)p.text('领队',area+bw/2,mid,16,gold)
    else p.pill('lead-'+a.id,aboard?'带队':'换上',area,mid-24,bw,48,false,15)
    if(drills[a.id]&&!memory&&a.form===1){
      const xx=area+bw+7,dy=p.button('practice-'+a.id,'和'+a.name+'练一练',xx,mid-24,bw,48)
      tablet(p,xx,mid-24+dy,bw,48,'#198476','#0e464b',m.forms>1?gold:mint,m.forms>1)
      const move=drills[a.id][Number(m.pets.drill===a.id)]
      emblem(p,a.id,['light','guard','burst'].indexOf(move),xx+bw/2-7,mid+dy+14,30)
      p.icon('heart',xx+bw/2+13,mid-6+dy,16,'#ff8e98')
    }else if(a.form<m.forms){
      const t=p.button('evolve-'+a.id,'预览'+a.name+'进化',area+bw+7,mid-24,bw,48)
      tablet(p,area+bw+7,mid-24+t,bw,48,'#276079','#183647',gold,true)
      p.icon('go',area+bw+17,mid+t,14,gold)
      p.sprite(person(a.id,a.form+1).index,area+1.5*bw+14,mid+19+t,39)
    }
    else if(a.form>=2){
      const xx=area+bw+7,dy=p.button('samplePath-'+a.id,'试招与改练',xx,mid-24,bw,48)
      tablet(p,xx,mid-24+dy,bw,48,'#214e71','#0c3247',card.path?mint:gold,false)
      if(card.path)sigil(p,card.path,xx+bw*.5,mid+dy,30,a.form)
      else p.text('学招',xx+bw/2,mid+dy,15,gold)
    }else if(!leader)p.text(aboard?'随行':'留港',area+bw*1.5+7,mid,15,mint)
    else p.icon('ship',area+bw*1.5+7,mid,22,gold)
  }
  const pages=Math.ceil(data.length/4)
  const by=Y+cardH-65,bx=L+14,space=W-28
  if(u.grown){
    const skip=by+p.button('crew','收起进化演示',bx,by,46,48)
    p.circle(bx+23,skip+24,21,ink,mint)
    p.icon('check',bx+23,skip+24,23,mint)
    p.pill('trySkill','试一招',bx+52,by,space-52-(pages>1?76:0)-70,48,true,16)
    if(pages>1)p.pill('page-'+((u.tab+1)%pages),'翻页',bx+space-140,by,64,48,false,15)
    p.pill('harbor','海图',bx+space-70,by,70,48,false,15)
  }else{
    const size=pages>1?Math.floor(space*.3):space*.43
    const cy=by+p.button('findMoreCrew','寻访伙伴',bx,by,size,48)
    tablet(p,bx,cy,size,48,'#246372','#11324a',gold,true)
    paw(p,bx+size*.25,cy+24,10)
    if(m.total>=19)flare(p,bx+size*.25+9,cy+14,6,gold)
    p.text('寻访',bx+size*.64,cy+24,16,paper)
    if(pages>1)p.pill('page-'+((u.tab+1)%pages),'翻页 '+(u.tab+1)+'/'+pages,bx+size+5,by,size,48,false,14)
    const left=(size+5)*(pages>1?2:1)
    p.pill('harbor','海图',bx+left,by,space-left,48,true,17)
  }
  top(p,u,w)
}

function shop(p:Paint,u:Frame,w:number,h:number,t:number){
  const m=u.model,x=w*.5,W=Math.min(w-14,469),L=x-W/2,Y=h-283,B=W-32,l=L+16
  const sample=u.dress?outfit(u.dress):undefined
  const act=fitting(u).lead
  backdrop(p,u.tab,w,h,.78);shade(p,w,h,'#072242ae','#14395412','#04253f99')
  const r=Math.min((Y-81)*.76,w*(act==='flag'?.44:act==='star'?.51:.64),255)
  const xx=x+(act==='flag'?r*.53:act==='star'?r*.38:0)
  const by=Y-22+Math.sin(t*2)*2
  corona(p,xx,by-r*.48,r*.65,t,islandLight[u.tab])
  crestWave(p,xx,by-r*.03,r*.77,t)
  for(const k of ['buy','equip','conduct','refund']){
    const q=age(u,k,940,Date.now())
    if(q<1)spray(p,xx,by-r*.58,r*.85,q,gold)
  }
  boat(p,u,xx,by,r,t,true)
  if(m.cove.wear!==undefined)badge(p,m.cove.wear,xx+r*.34,by-r*.54,Math.max(27,r*.25),t)
  const pendants=m.cove.runs.some(row=>row.records.length)
  if(pendants){
    const bx=12,dy=12+p.button('go-charms','船尾挂饰',bx,12,89,48)
    tablet(p,bx,dy,89,48,'#246c82','#0a2947',gold,true)
    badge(p,m.cove.wear??m.cove.runs.findIndex(row=>row.records.length),bx+20,dy+24,26,t)
    p.text('船尾饰',bx+59,dy+24,14,paper)
  }
  heading(p,sample?'试装 · '+sample.name:'港口船坞',pendants?(w-8)/2:(w-86)/2,36,21,w-(pendants?224:138))
  if(!sample&&festivalOpen(m.homeward))raceDoor(p,u,w-115,70,103,48)
  if(!sample&&m.equipment.includes('star')&&m.equipment.includes('flag')){
    const other=act==='star'?'flag':'star',dy=70+p.button('conduct-'+other,'换领航',12,70,76,48)
    tablet(p,12,dy,76,48,'#145779',ink,mint,false)
    p.sprite(other==='star'?12:m.squad[0].index,36,dy+43,39)
    p.icon('swap',68,dy+23,18,gold)
  }
  card(p,L,Y,W,275)
  const col=(B-7)/2
  const whale=outfit('whale')!
  const crownX=l+B-111
  const topY=Y+12+p.button('tryOn-whale','试装星鲸帆',crownX,Y+12,111,47,!!u.refund)
  tablet(p,crownX,topY,111,47,'#634894','#213763',u.dress==='whale'?mint:gold,true)
  swatch(p,whale,crownX+21,topY+23,33,t)
  p.text('星鲸帆',crownX+69,topY+14,15,paper)
  const whaleOn=m.equipment.includes(whale.id)
  p.text(whaleOn?'已穿戴':Math.min(m.shells,75)+' / 75',crownX+69,topY+33,13,whaleOn?mint:gold)
  p.text(lands[u.tab].name,l+4,Y+35,17,gold,'left',Math.min(84,(B-118)*.45))
  p.text(m.shells+' 灯贝',crownX-8,Y+35,16,paper,'right',(B-118)*.51)
  const items=wardrobe.filter(a=>a.area===u.tab&&a.slot!==2)
  for(const [i,item] of items.entries()){
    const bx=l+Math.floor(i/2)*(col+7),y=Y+65+i%2*53
    const owned=m.ownedItems.includes(item.id),used=m.equipment.includes(item.id),on=u.dress===item.id
    const price=used?'已穿戴':owned?'已拥有':item.price+' 贝'
    const yy=y+p.button('tryOn-'+item.id,'试装'+item.name+'，'+price,bx,y,col,49,!!u.refund)
    tablet(p,bx,yy,col,49,on?'#386e92':used?'#196764':'#123852',ink,on?gold:used?mint:'#42718a',on)
    swatch(p,item,bx+24,yy+24,31,t)
    p.text(item.name,bx+46,yy+15,15,paper,'left',col-53)
    p.text(price,bx+46,yy+34,14,used?mint:gold,'left',col-62)
    if(used)p.icon('check',bx+col-16,yy+33,14,mint)
  }
  const y=Y+178
  if(!sample){
    const open=m.total>=6*(u.tab+1)
    if(!open)p.icon('lock',x-44,y+9,16,gold)
    p.text(open?'点船饰试装':(u.tab+1)+'-6 开放',x,y+9,15,mint)
    const cy=Y+205
    p.pill('page-'+((u.tab+1)%4),'换岛  '+(u.tab+1)+'/4',l,cy,col,51,false,16)
    p.pill('harbor','海图',l+col+7,cy,col,51,true,17)
  }else{
    const id=sample.id,have=m.ownedItems.includes(id),wear=m.equipment.includes(id)
    const lock=m.total<6*(sample.area+1),cost=sample.price
    const message=u.refund?sample.name+'   '+m.shells+' → '+(m.shells+cost)+' 灯贝':
      have?sample.name+'  ·  '+(wear?'已穿戴':'已拥有'):lock?(sample.area+1)+'-6 开放':
        m.shells<cost?'还差 '+(cost-m.shells)+' 灯贝':m.shells+' → '+(m.shells-cost)+' 灯贝'
    p.text(message,x,y+9,16,gold)
    const cy=Y+205
    if(u.refund){
      p.pill('keepItem','留下',l,cy,col,51,true,17)
      p.pill('giveBack','确认退回',l+col+7,cy,col,51,false,16)
    }else{
      const seat=have?Math.floor((B-12)/3):col
      p.pill('takeOff','返回',l,cy,seat,51,false,16)
      if(have)p.pill('returnItem','退回 +'+cost,l+seat+6,cy,seat,51,false,15)
      const right=l+B-seat
      if(!have)p.pill('buy-'+id,'买下穿上',right,cy,seat,51,true,16,lock||m.shells<cost)
      else if(!wear)p.pill('equip-'+id,'穿戴',right,cy,seat,51,true,16)
      else if(guideItem(id)&&id!==m.guideBoat)p.pill('guide-'+id,'领航',right,cy,seat,51,true,16)
      else{p.icon('check',right+14,cy+25,17,mint);p.text('已穿戴',right+seat*.6,cy+25,15,mint)}
    }
  }
  top(p,u,w)
}

function triumph(p:Paint,u:Frame,w:number,h:number,t:number,elapsed:number){
  const m=u.model,end=m.screen==='finish',x=w/2,wide=w>=835
  backdrop(p,end?[0,5,7,11][m.area]:[0,4,6,9][m.area],w,h,.86)
  if(!m.area)lighthouse(p,w,h,.86,t)
  shade(p,w,h,'#05224182','#02203522','#092344ab')
  const W=Math.min(w-21,650),L=x-W/2,H=wide?271:253,Y=h-H-18
  const size=Math.min(w*.5,(Y-126)*.90,260)
  const y=Y-15
  const progress=clamp(elapsed/(end?.91:1.26),0,1)
  const col=end?gold:elementLight(m.evolved!.element)
  if(!end)corona(p,x,y-size*.51,size*.69,t,col,true)
  if(!end&&progress<1)whirl(p,x,y-size*.51,size*.73,t*4,col,1-progress*.68)
  if(!u.reduced){
    spray(p,x,y-size*.51,size*.95,(elapsed-(end?.16:.47))/.85,col,38)
    celebration(p,w,Y,(elapsed-(end?.15:.48))/1.75,col,true)
  }
  if(!end)grow(p,u,x,y,size,progress,t)
  else{
    const space=Y-(wide?110:122)
    const badge=Math.min(space*.36,124,w*.28)
    const address=y-Math.min(space*.72,w*(m.area===3?.51:.69),346)-badge*.48
    const yy=Math.max(wide?103:122,Math.min(address,Y-space+badge))
    glow(p,x,yy-badge*.43,badge*.83,col,.78)
    p.sprite(m.medalArt,x,yy+Math.sin(t*2)*3,badge*(.4+.6*ease(progress)))
    const headroom=Y-yy-6
    const lift=Math.max(0,(headroom-Math.min(w*.97/336,1.72)*(m.area===3?169:232))*.38)
    reunion(p,m,x,Y-6-lift,w*.97,headroom-lift,t,elapsed)
  }
  if(!end&&progress>.62&&m.evolved?.id==='F04'&&m.pets.crown==='worn')crown(p,x,y+Math.sin(t*2)*4,size)
  if(progress<1){
    p.c.globalAlpha=Math.sin(progress*Math.PI)**6*(end?.58:.34)
    glow(p,x,y-size*.51,size*.78,'#fff8b5',1)
    flare(p,x,y-size*.51,size*.28,col)
    p.c.globalAlpha=1
  }
  glints(p,w,h,t)
  heading(p,end?(m.area===3?'四岛归航！':m.land.number+'通关！'):'伙伴进化！',x,wide?74:95,wide?50:32,w*.76)
  card(p,L,Y,W,H)
  const a=m.evolved
  const unlocked=a&&Object.entries(m.pins).some(([k,v])=>k.startsWith('shine-')&&v===a.id)
  if(!end&&a&&unlocked)flourish(p,a.id,x,y-size*.5,size*.69,progress)
  const title=end?m.land.medal+'  ·  '+relics[m.area]:person(a!.id,a!.form-1).name+'   →   '+a!.name
  if(end){
    const dy=p.button('tryTool','试用'+relics[m.area],x+6,Y+11,W/2-22,48)
    p.text(m.land.medal,L+W*.27,Y+35,wide?24:19,gold,'center',W*.43)
    tablet(p,x+6,Y+13+dy,W/2-22,44,'#195768','#113450',gold,true)
    relic(p,m.area+1,x+29,Y+36+dy,31)
    p.text('试用'+relics[m.area],x+W*.25+11,Y+35+dy,wide?19:16,white,'center',W/2-69)
  }else p.text(title,x,Y+35,wide?29:25,gold,'center',W-32)
  if(end){
    p.heading+='。'+ending(m)
    p.text(ending(m),x,Y+78,wide?21:17,paper,'center',W-31)
    p.text('队伍 Lv.'+m.rank+'     '+m.xp+' 经验     '+m.shells+' 灯贝',x,Y+110,18,mint,'center',W-34)
    const ready=m.roster.some(a=>a.form<m.forms&&(!drills[a.id]||!!m.pets.memories[a.id]))
    if(!m.area)keepsakeButton(p,'roots',L+42,Y-46,29)
    if(m.area===3&&m.canReplay){
      const part=(W-48)/3
      p.pill('photo','看合影',L+17,Y+124,part,48,m.tideCrown,15)
      launchButton(p,u,L+24+part,Y+124,part,48,!m.tideCrown)
      p.pill('newLap',m.lap<(u.furthest??1)?'下一轮':'再玩一遍',L+31+part*2,Y+124,part,48,false,15)
    }else if(!m.area){
      const half=(W-44)*.39
      raceAgain(p,L+17,Y+124,half,48)
      p.pill('area-1',lands[1].name+'  ›',L+27+half,Y+124,W-44-half,48,true,18)
    }else p.pill(m.area===3?'photo':'area-'+(m.area+1),m.area===3?'查看归港合影  ›':'启程前往 '+lands[m.area+1].name+'  ›',L+21,Y+124,W-42,48,true,17)
    const bw=(W-52)/4
    p.pill('harbor','海图',L+17,Y+H-72,bw,52,false,15)
    p.pill('shop','船饰',L+23+bw,Y+H-72,bw,52,false,15)
    p.pill('crew',ready?'进化':'伙伴',L+29+2*bw,Y+H-72,bw,52,false,15)
    if(m.area===3&&m.canReplay)p.pill('rescueNow','救援站',L+35+3*bw,Y+H-72,bw,52,false,15)
    else launchButton(p,u,L+35+3*bw,Y+H-72,bw,52,false,u.reduced?1:clamp((elapsed-.42)/.72,0,1))
  }else{
    p.text((a!.form===3?'三':'二')+'阶形态    ·    '+trait(a!.id,a!.form),x,Y+80,19,mint,'center',W-30)
    p.text(unlocked?'进化纪念  ·  '+finales[Number(a!.id.slice(1))-1]:family(a!.id).trait,x,Y+124,17,white,'center',W-27)
    const bw=(W-48)/2
    p.pill('crew','回到队伍',L+19,Y+H-72,bw,52,false,17)
    p.pill('trySkill','试一招',L+29+bw,Y+H-72,bw,52,true,18)
  }
  top(p,u,w)
}

export function harbor(p:Paint,u:Frame,w:number,h:number,now:number){
  const elapsed=u.reduced?5:(now-u.since)/1000,t=u.reduced?0:elapsed
  switch(u.model.screen){
    case 'title':return opening(p,u,w,h,t)
    case 'starter':return starter(p,u,w,h,t)
    case 'map':return map(p,u,w,h,t)
    case 'story':return storyCard(p,u,w,h,t)
    case 'crew':return crew(p,u,w,h)
    case 'shop':{
      // The modal's tab belongs to the race or wardrobe, not the island behind it.
      const island=u.panel==='play'?u.tab:u.stack?.find(v=>v.panel==='play')?.tab??u.model.area
      return shop(p,island===u.tab?u:{...u,tab:island},w,h,t)
    }
    case 'finish':
    case 'evolved':return triumph(p,u,w,h,t,elapsed)
  }
}
