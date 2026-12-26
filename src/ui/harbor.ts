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
import {decoration,lands,rules,family} from '../domain/content.ts'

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
  c.drawImage(index<4?p.images.scenes:index<8?p.images.horizon:p.images.night,2+768*(index%2),2+512*Math.floor(index%4/2),sw,sh,(w-sw*scale)*focus,(h-sh*scale)*.43,sw*scale,sh*scale)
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
  const act=parade&&(u.dress==='flag'||u.dress==='star'?u.dress:u.model.guideBoat)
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
    const lift=size*(.37+.035*Math.sin(t*2))
    p.sprite(12,x,y+size*.13,size*.94)
    for(const side of [-1,1]){
      const X=x+side*size*.35
      p.line([X-size*.14,y+size*.11,X,y+size*.13,X+size*.14,y+size*.11],mint,3)
      p.star(X,y-lift-size*.14,size*.04,gold)
    }
    y-=lift
  }
  if(act==='flag'){
    const n=u.model.squad.length,small=size<120
    u.model.squad.forEach((v,j)=>{
      const X=x-size*(.56+(n-1-j)*(small?.53:.31)),Y=y-size*(.02+Math.abs(Math.sin(t*3+j))*.09)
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
  const style=(slot:number)=>decoration.find(a=>a.slot===slot&&a.id===u.dress)??decoration.find(a=>a.slot===slot&&u.model.equipment.includes(a.id))
  const flag=style(0),ornament=style(1)
  if(flag){
    p.line([x-size*.075,y-size*.96,x-size*.075,y-size*1.1],ink,3)
    const dy=.045*Math.sin(t*4),dx=.03*Math.cos(t*4)
    p.line([x-size*.075,y-size*1.1,x-size*.2,y-size*(1.09+dy*.45),x-size*(.38+dx),y-size*(1.04+dy),x-size*.2,y-size*(.99+dy*.45),x-size*.08,y-size*.97],['#dd3743','#17bedd','#ec781c','#7150eb'][flag.area],1,true)
    p.star(x-size*.17,y-size*1.04,size*.036,paper)
  }
  if(ornament){
    p.circle(x+size*.24,y-size*.205,size*.083,ink,'#ffbf55',2)
    artPart(p,(['sun','moon','flame','star'] as const)[ornament.area],x+size*.24,y-size*.205,size*.134)
    if(t)flare(p,x+size*.284,y-size*.25,size*.041*Math.max(0,Math.cos(t*3)),gold)
  }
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
  const x=w/2,wide=w>800
  backdrop(p,0,w,h,wide?.5:.865)
  shade(p,w,h,'#02305c99','#11395c13','#082f4812','#032032db')
  lighthouse(p,w,h,wide?.5:.865,t)
  glints(p,w,h,t)
  const size=Math.min(w*.323,h*.275)
  const base=h*.73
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
      c.drawImage(p.images.foundry,212,462,73,150,px+off-12,deckY+13,24,58)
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
  const ty=Math.max(133,h*.22)
  banner(p,'四岛归航   ·   第一章',x,ty-(wide?78:49),w-44)
  const fs=Math.min(w*.145,h*.095)
  glow(p,x,ty,fs*3.1,'#024574',.45)
  heading(p,'雾海灯塔队',x,ty+5,fs,w*.87)
  for(const j of [-1,1])flare(p,x+j*fs*2.58,ty+fs*j*.35,fs*(.115+.038*Math.cos(t*3+j)),gold)
  const y=ty+fs*.87+7
  const bw=Math.min(w-32,435)
  p.box(x-bw/2,y-19,bw,38,18,p.grad(y-19,38,'#062c44ac','#06243cd9','#062c44ac'))
  p.text('吊桥卡住了，最后一班船还在等你。',x,y,wide?19:16,white,'center',bw-8)
  const B=Math.min(w*.76,322),Y=h*.78
  p.pill('start','出发救援   ›',x-B/2,Y,B,wide?64:55,true,wide?26:22)
  const cy=Math.min(h-28,Y+(wide?99:87))
  const yy=cy+p.button('profiles','选择试玩档',x-108,cy-24,216,48)
  tablet(p,x-106,yy-18,212,36,'#144460','#061e34','#98b9ba')
  p.text((u.model.hasLibrary?'个人题库 '+u.model.count+' 册':u.model.subject==='M'?'数学冒险':'拼音冒险')+'   ·   切换档案  ›',x,yy,15,paper,'center',196)
  top(p,u,w,false)
}

function starter(p:Paint,u:Frame,w:number,h:number,t:number){
  const wide=w>800,mid=w/2
  backdrop(p,0,w,h,.81)
  shade(p,w,h,'#052b48b8','#10284648','#063352a8')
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
  const m=u.model,wide=w>=835
  const island=m.island,land=m.land,offset=m.area*6
  const route=m.suspended?m.index:Math.min(5,m.cleared),complete=m.all&&!m.suspended
  const W=wide?338:Math.min(510,w-18),L=wide?w-W-14:(w-W)/2,H=wide?h-105:clamp(h*.285,226,236),Y=h-H-12
  const side=wide?L-4:w,topH=wide?84:72
  p.box(0,0,w,h,0,p.grad(0,h,'#082d46','#1a85a5','#0b4764','#082942'))
  const ah=wide?h-topH:Y-topH+4
  const mh=wide?Math.min(ah,side*.86):Math.min(ah,w*.99)
  const my=topH+(ah-mh)/2
  // Map labels and hit circles use the same projection as the coastline.
  if(!m.area)p.c.drawImage(p.images.isle,0,my,side,mh)
  else p.c.drawImage(p.images.oceans,2+(m.area-1)%2*768,2+Math.floor((m.area-1)/2)*512,764,508,0,my,side,mh)
  p.box(0,my,side,22,0,p.grad(my,22,'#0b5170a8','#0b517000'))
  p.box(0,my+mh-24,side,25,0,p.grad(my+mh-24,24,'#0b486200','#0b4862bd'))
  p.c.save();p.c.translate(0,my);p.c.beginPath();p.c.rect(0,0,side,mh);p.c.clip()
  weather(p,side,mh,m.area,t)
  p.c.restore()
  if(!wide&&my-topH>20){
    const pad=my-topH
    if(pad>=30)p.text(m.all?land.done:land.task,side/2,topH+pad/2,15,paper,'center',side-30)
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
    c.drawImage(p.images.dockyard,98,81,extent*9,110,0,4,extent+1,10)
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
  if(m.cove.stories[0]==='123'){
    weasel(p,sx-ship*.26,sy-ship*.30,ship*.58,t,true)
    if(m.cove.wear!==undefined)badge(p,m.cove.wear,sx+ship*.35,sy-ship*.48,ship*.38,t)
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
  p.text((B<312?'贝 ':'灯贝  ')+m.shells,x+B-(wide?11:8),pos,wide?20:16,paper,'right')
  if(!wide)gems(p,cx-42,pos,106,gemCount,m.area)
  if(u.earnedGem&&filling){
    const [ax,ay]=points[u.earnedGem-1],tx=(wide?w*.4:cx-42)+(u.earnedGem-1)*(wide?164:106)/5
    const ty=wide?topH/2:pos,frac=1-(1-t)**3
    const xx=ax+(tx-ax)*frac,yy=ay+(ty-ay)*frac
    p.circle(xx,yy,20-8*frac,'#137774',gold,2)
    if(m.area)collectible(p,m.area,xx,yy,14-5*frac,true)
    else p.star(xx,yy,16-6*frac,white)
  }
  const exp=m.rank===10?1:Math.min(1,(m.xp%rules.xpPerRank)/rules.xpPerRank)
  p.box(x,pos+17,B,6,3,'#031b2c')
  if(exp)p.box(x,pos+17,B*exp,6,3,mint)
  let y=Y+61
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
  const caption=m.scheduled?'本场 '+(m.library?.book??'演练')+'  →  下场 '+m.scheduled.title:m.suspended?m.library?.title??'已保存':complete?!m.area&&m.docking?describe(m.docking):land.done:m.cleared?story[offset+m.cleared-1].repair:island[0].sceneIntro
  p.text(caption,cx,y+(wide?38:25),wide?16:14,white,'center',B)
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
  else p.pill(m.suspended?'resume':complete?(m.area<3?'area-'+(m.area+1):'ending'):'sail-'+island[route].node,m.suspended?'继续战斗':complete?(m.area<3?'启程去'+lands[m.area+1].name+'  ›':'回看四岛结局'):route===5?(m.area?'挑战'+island[5].enemy:'帮巨蟹撑桥')+'  ›':'前往下一站  ›',x,bottom-(wide?75:56),B,wide?59:48,true,wide?21:18)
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
      p.pill('go-cove','奇遇',right+part+6,bottom,part,48,false,15)
      if(m.canReplay&&m.area===3&&m.eligible)p.pill('rescueNow','救援站',right+2*(part+6),bottom,part,48,false,15)
      else launchButton(p,u,right+2*(part+6),bottom,part,48,false)
    }
    else p.pill('go-study','练习',x+mid+10,bottom,mid,48,false,16)
  }
}

function storyCard(p:Paint,u:Frame,w:number,h:number,t:number){
  const m=u.model,wide=w>800,boss=m.boss,x=w/2
  backdrop(p,m.story.scene,w,h,.56)
  shade(p,w,h,boss?'#240c49bb':'#0423449f','#0f344103','#04132e9c')
  weather(p,w,h,m.area,t,m.reef?.night!==undefined)
  const topY=wide?72:90
  banner(p,m.reef?.night!==undefined?'第 '+(m.reef.night+1)+' 夜  ·  吊桥':m.job?m.job.pet?'伙伴委托':m.job.elite?'终章挑战':'灯塔救援':m.reef?.pattern?'吊桥救援  ·  BOSS':boss?'守塔战   ·   BOSS':m.land.name+'   ·   '+m.stage.node,x,topY,w-30)
  heading(p,m.job?.title??(boss?m.stage.enemy:m.story.title),x,topY+(wide?65:50),wide?49:32,w*.86)
  const W=Math.min(w-22,647),L=x-W/2,H=wide?265:245,Y=h-H-(wide?35:16)
  const size=Math.min(w*.58,(Y-topY-70)*(boss?1:.89))
  if(!m.area&&!m.job&&!m.total){
    const s=Math.min(114,w*.21,size*.61)
    const bx=x-Math.min(w*.34,size*.63+s*.43)-(u.reduced?0:Math.max(0,1-t)*s*.33)
    const by=Y-size*.13+Math.sin(t*2)*3
    boat(p,u,bx,by,s)
    artPart(p,'bank',bx+s*.32,by-s*.18,s*1.19)
    artPart(p,'veil',bx+s*.3,by-s*.22,s*1.34)
  }
  if(boss)corona(p,x,Y-size*.49,size*.65,t,islandLight[m.area],true)
  else glow(p,x,Y-size*.46,size*.78,islandLight[m.area],.72)
  if(!u.reduced)spray(p,x,Y-size*.48,size*.68,t/.8,islandLight[m.area])
  p.sprite(m.enemy,x,Y-4+Math.sin(t*2)*4,size,false,m.enemy===0||m.enemy===2)
  if(boss)beacon(p,m.area,x,Y-4,size,t,0)
  card(p,L,Y,W,H)
  p.sprite(m.guideArt,L+(wide?65:47),Y+42,wide?103:76)
  p.text(w<375?m.land.guide:'领航员  '+m.land.guide,L+(wide?123:93),Y+32,wide?20:17,gold,'left')
  p.text(m.reef?.pattern?'扣锚 · 开船 · 落桥':m.stage.enemy+'  ·  雾量 '+m.stage.initialFog,L+W-28,Y+32,wide?16:13,'#bfeded','right',W*.40)
  const lines=m.job?[m.job.story,m.job.goal]:m.story.lines
  if(m.area===3&&m.sea){
    p.text(lines[0],x,Y+71,wide?20:17,paper,'center',W-22)
    seaRoutes(p,x,Y,W,H,t)
    p.pill('harbor','返回',17,13,76,48)
    top(p,u,w);return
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
  }else if(m.reef||m.paired){
    p.icon('book',x-91,Y+143,28,gold)
    p.icon('go',x-52,Y+143,21,mint)
    for(let j=0;j<2;j++){
      p.circle(x-10+j*40,Y+143,15,'#154676',gold,2)
      paddle(p,x-10+j*40,Y+143)
    }
    p.icon('go',x+65,Y+143,21,mint)
    p.sprite(m.player.index,x+104,Y+164,45)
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
    p.pill('harbor','返回',17,13,76,48)
    top(p,u,w);return
  }
  p.pill('harbor','回海图',L+18,Y+H-69,B*.315,51,false,16)
  p.pill('land',m.reef?.target?(m.reef.night===undefined?m.reef.pattern:'夜航')+'  '+(m.reef.target==='fast'?'抢渡':'护送'):m.reef?.pattern?'一起撑桥':boss?'迎战守塔者':'开始救援',L+28+B*.315,Y+H-69,B*.685-10,51,true,19)
  top(p,u,w)
}

function crew(p:Paint,u:Frame,w:number,h:number){
  const m=u.model,W=Math.min(565,w-18),x=w/2,L=x-W/2
  backdrop(p,0,w,h,.8);shade(p,w,h,'#0423447a','#032038a1')
  const cardH=clamp(h-95,442,600),Y=(h-cardH)/2+22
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
    else p.text('+',xx,Y+59,17,mint)
    if(i&&member)p.icon('swap',xx-28,Y+59,12,white)
  }
  if(m.blossom)keepsakeButton(p,'flowers',L+35,Y+52,24)
  if(m.total>=6)keepsakeButton(p,'roots',L+W-35,Y+52,24)
  const rh=(cardH-158)/4
  const data=[...m.squad,...m.roster.filter(a=>!m.squad.some(b=>a.id===b.id))]
  for(let i=0;i<4;i++){
    const a=data[i+4*u.tab],y=Y+83+i*rh,l=L+13,b=W-26
    tablet(p,l,y,b,rh-7,i===0?'#216476':'#134263','#0b2a40',i===0?'#6fbeb0':'#335e74')
    const mid=y+(rh-7)/2
    if(!a){p.icon('heart',x,mid,23,'#41697f');continue}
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
    p.text(a.name,tx,mid-12,18,paper,'left',b*.24)
    const alt=talents[a.id]?trait(a.id,a.form):['','一阶','二阶','三阶'][a.form]+' · '+a.role
    const memory=m.pets.memories[a.id]
    const note=memory?.kind==='fight'?memory.node+' '+memory.act:memory?.kind==='harbor'?'港口练成':alt
    p.text(a.form===1?note:alt,tx,mid+12,13,memory?mint:'#b5e1e9','left',b*.24)
    const bw=Math.min(96,b*.216)
    const area=l+b-2*bw-16
    if(i===0&&!u.tab)p.text('领队',area+bw/2,mid,16,gold)
    else p.pill('lead-'+a.id,u.tab||i>=3?'换上':'带队',area,mid-24,bw,48,false,15)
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
    else p.text(u.tab||i>=3?'留港':'随行',area+bw*1.5+7,mid,15,mint)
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
    if(pages>1)p.pill('page-'+((u.tab+1)%pages),'翻页 '+(u.tab+1)+'/'+pages,L+20,by,100,48)
    p.pill('harbor','回到海图',L+20+(pages>1?110:0),by,W-40-(pages>1?110:0),48,true,18)
  }
  top(p,u,w)
}

function shop(p:Paint,u:Frame,w:number,h:number,t:number){
  const m=u.model,x=w*.5,W=Math.min(w-20,469),L=x-W/2
  backdrop(p,0,w,h,.79);shade(p,w,h,'#072242ae','#14395412','#04253f99')
  const Y=h-291
  const pendants=m.cove.runs.some(row=>row.records.length)
  if(pendants){
    heading(p,'港口船坞',x-58,90,23,W-138)
    const bx=L+W-122,by=66+p.button('go-charms','船尾挂饰',bx,66,116,48)
    tablet(p,bx,by,116,48,'#246c82','#0a2947',gold,true)
    badge(p,m.cove.wear??m.cove.runs.findIndex(row=>row.records.length),bx+24,by+24,28,t)
    p.text('船尾饰',bx+75,by+24,17,paper)
  }else heading(p,'港口船坞',x,90,29,w-60)
  const act=u.dress==='flag'||u.dress==='star'?u.dress:m.guideBoat
  const r=Math.min((Y-113)*(act==='star'?.58:.68),w*(act==='flag'?.44:.64),244)
  corona(p,x,Y-r*.69,r*.68,t,islandLight[u.tab])
  crestWave(p,x,Y-r*.16,r*.82,t)
  for(const key of ['buy','equip','conduct']){
    const q=age(u,key,940,Date.now())
    if(q<1)spray(p,x,Y-r*.58,r*.85,q,gold)
  }
  boat(p,u,x+(act==='flag'?r*.31:0),Y-r*.17-8+Math.sin(t*2)*3,r,t,true)
  if(m.cove.wear!==undefined)badge(p,m.cove.wear,x+(act==='flag'?.66:.35)*r,Y-r*.63,Math.max(27,r*.28),t)
  card(p,L,Y,W,269)
  const pages=Math.floor(m.total/6)
  p.text(lands[u.tab].name+'   ·   '+m.shells+' 灯贝',x,Y+30,21,gold)
  decoration.slice(2*u.tab,2*u.tab+2).forEach((item,i)=>{
    const y=Y+51+i*66,owned=m.ownedItems.includes(item.id)
    p.box(L+16,y,W-32,57,12,'#07283f')
    p.text(item.name,L+27,y+28,17,paper,'left')
    if(!owned||u.tab)p.text(item.price+' 贝',x-7,y+28,16,mint)
    const used=m.equipment.includes(item.id)
    const preview=u.dress===item.id
    if(!u.tab&&owned){
      const X=L+W-139
      const off=p.button('conduct-'+item.id,i?'巨蟹托船':'伙伴列队',X-24,y+4,48,48,act===item.id&&!u.dress)
      p.circle(X,y+28+off,21,'#17526a',act===item.id?gold:mint,2)
      p.sprite(i?12:m.squad[0].index,X,y+46+off,38)
      if(act===item.id)p.icon('check',X+15,y+14,17,gold)
    }
    if(used&&!u.tab){
      const on=act===item.id&&!u.dress
      if(on)p.text('领航中',L+W-65,y+28,16,gold)
      else p.pill('guide-'+item.id,'领航',L+W-109,y+4,84,48,false,16)
    }else p.pill((owned?'equip-':preview?'buy-':'tryOn-')+item.id,used?'已装备':owned?'换上':preview?'购买':'试装',L+W-109,y+4,84,48,preview,17,used||preview&&item.price>m.shells)
  })
  if(pages>1)p.pill('page-'+((u.tab+1)%pages),'切换岛屿',L+17,Y+197,114,51)
  p.pill('harbor','回到海图',L+17+(pages>1?124:0),Y+197,W-34-(pages>1?124:0),51)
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
  if(end){
    const r=Math.min(w*.23,h*.17)
    const progress=clamp(elapsed/2,0,1)
    boat(p,u,-r+(w*.76+r)*progress,Y+Math.sin(t*2)*3,r)
  }
  const progress=clamp(elapsed/(end?.91:1.26),0,1)
  const col=end?gold:elementLight(m.evolved!.element)
  corona(p,x,y-size*.51,size*.69,t,col,true)
  if(!end&&progress<1)whirl(p,x,y-size*.51,size*.73,t*4,col,1-progress*.68)
  if(!u.reduced){
    spray(p,x,y-size*.51,size*.95,(elapsed-(end?.16:.47))/.85,col,38)
    celebration(p,w,Y,(elapsed-(end?.15:.48))/1.75,col,true)
  }
  if(!end)grow(p,u,x,y,size,progress,t)
  else{
    const k=u.fx?.type==='claim'?ease(progress*1.47):1
    const px=x-(x-Math.min(114,w*.22))*(1-k)
    const py=y+(h-y)*.62*(1-k)-size*.18*Math.sin(k*Math.PI)
    if(k<1)stream(p,w*.19,h-44,x,y-size*.34,k,52,gold,3)
    p.sprite(m.medalArt,px,py+Math.sin(t*2)*4,size*(.45+.55*k))
  }
  if(end&&m.area&&progress>.46){
    const x0=x-Math.min(size*.59,w*.31),yy=y-size*.40
    p.circle(x0,yy,27,ink,gold,2)
    mark(p,marks[m.area],x0,yy,20,m.area===2?'#ff9250':gold)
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
  p.text(title,x,Y+35,wide?29:25,gold,'center',W-32)
  if(end){
    if(m.area===3)chart(p,marks,x-122,Y+74,244,4,t,true)
    else p.text(m.land.done,x,Y+78,wide?21:17,paper,'center',W-31)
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
    case 'shop':return shop(p,u,w,h,t)
    case 'finish':
    case 'evolved':return triumph(p,u,w,h,t,elapsed)
  }
}
