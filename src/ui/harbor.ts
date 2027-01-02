import {sunrise,haven,objectArt,rim,emblems} from './harborArt.ts'
import {speakerBadge} from './voyageArt.ts'
import {crewBoat} from './crewBoat.ts'
import {skyHarbour,skyGuide} from './skyHarbour.ts'
import {pennant as scoreFlag,lineup} from './flagDeck.ts'
import {litQuay} from '../domain/lanterns.ts'
import {festivalMark,paperBoat} from './lampArt.ts'
import {streamer,figurehead,wardrobeButton} from './shipDress.ts'
import {awardArt} from './awardArt.ts'
import {train as wakeLights} from './seaLights.ts'
import {gameIcon} from './arcade.ts'
import {available,door} from './bond.ts'
import {starPrint} from './field.ts'
import {sigil} from './paths.ts'
import {scaleGem,deliverySeal} from './whaleScale.ts'
import {cargoCount,convoyIcon,landed,routeMark} from './harborLife.ts'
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
import {nativePath,opening as firstStrike} from '../domain/relay.ts'
import {panel,medallion,tablet,artPart} from './atelier.ts'
import {shipWake} from './coast.ts'
import {grow} from './prizes.ts'
import {itinerary} from './crossingView.ts'
import {adorn} from './discovery.ts'
import {pier} from './escort.ts'
import {emblem} from './emblem.ts'
import {age,corona,celebration,elementLight,ease,glow,flare,islandLight,rays,spray,stream,whirl} from './shine.ts'
import {crestWave} from './rigging.ts'
import {weather} from './surge.ts'
import {beacon,seaRoutes} from './beacons.ts'
import {pennantCount,tools as relics} from '../domain/homeward.ts'
import {breaker} from './weather.ts'
import {course} from '../domain/crossing.ts'
import {flower,crown,tideCrown,crest} from './keepsakes.ts'
import {drills} from '../domain/companions.ts'
import {describe} from '../domain/crossing.ts'
import {paddle} from './pictures.ts'
import {trait,talents} from '../domain/reef.ts'
import {mark,marks,chart,collectible} from './locks.ts'
import {Paint,ink,white,paper,gold,mint,clamp} from './paint.ts'
import {flourish,finales} from './effects.ts'
import {person,type Frame} from './model.ts'
import {story} from './story.ts'
import {wardrobe,outfit,guideItem} from '../domain/outfits.ts'
import {fitting,rig,swatch} from './sails.ts'
import {lands,rules,family} from '../domain/content.ts'

export function rescueCoast(m:Frame['model']){
  return m.stage.node==='1-1'||m.stage.node==='1-6'?-2:m.story.scene
}
export function backdrop(p:Paint,index:number,w:number,h:number,focus=.5){
  const c=p.c
  if(index===-1){
    const z=Math.max(w/1586,h/992)
    c.drawImage(p.images.cove,(w-1586*z)*focus,(h-992*z)*.43,1586*z,992*z);return
  }
  if(index===-2){
    // The river must not contain an already raised bridge or a lit goal.
    const s=Math.max(w/1152,h/768)
    c.drawImage(p.images.rainport,(w-1152*s)*focus,(h-768*s)*.435,1152*s,768*s)
    return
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
  const crewBook=(u.trial||u.cloud)&&u.model.screen==='crew'
  const list=book&&(crewBook||!u.trial&&!u.cloud)?['pause','book']:['pause']
  list.forEach((ic,j)=>{
    const x=w-36-j*53,y=37+p.button(ic==='book'?crewBook?'go-book':'journal':'pause',ic==='book'?crewBook?'伙伴图鉴':'航行手帐':'菜单',x-24,13,48,48)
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
  streamer(p,u,x,y,size)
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
  figurehead(p,u,x,y,size)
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
  const {x,wide}=sunrise(p,w,h,t)
  const side=h<530,base=h*(wide?.851:.721)
  const size=Math.min(w*(wide?.163:.308),h*(wide?.289:.214))
  const radius=size*1.33
  glow(p,x,base-size*.54,radius,'#003957',.45)
  const textX=wide?w*.764:x
  const B=Math.min(w*(wide?.422:.79),368)
  const fs=Math.min(B*.18,h*(wide?.127:.071))
  const ty=wide?h*(side?.293:.334):h*.1
  const titleY=wide?ty:Math.max(61,ty)
  const topLine=titleY+fs*.5+(wide?21:16)
  if(!wide)p.box(0,0,w,h*.236,0,p.grad(0,h*.236,'#051f46b0','#051f4659','#051f4600'))
  heading(p,'雾海灯塔队',textX,titleY,fs,B)
  p.text('护送小星回家，点亮四座灯塔。',textX,topLine,Math.min(19,w<355?15:17),paper,'center',B,700,ink)
  const flareWidth=fs*2.56
  if(!side)for(const d of [-1,1])flare(p,textX+d*flareWidth,titleY+fs*.31*d,fs*.097,gold)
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
  const actionY=wide?Math.min(h-117,Math.max(topLine+24,h*.526)):Math.min(h-124,h*.785)
  const bh=side?51:h>=700?61:52
  if(u.staticHome){
    if(u.legacy)p.pill('legacy','导出旧进度',10,8,116,46,false,15)
    p.pill('official','正式游戏 · 自动保存',textX-B/2,actionY,B,bh,true,19)
    p.pill('start','直接试玩 · 不保存',textX-B/2,actionY+bh+7,B,49,false,17)
    return
  }
  p.pill('start','出发救援   ›',textX-B/2,actionY,B,bh,true,side?21:23)
  const bw=Math.min(B,242),py=actionY+bh+8
  const label=u.model.hasLibrary?'题库 '+u.model.count+' 册':u.model.subject==='M'?'数学冒险':'拼音冒险'
  const yy=py+p.button('profiles','选择试玩档，'+label,textX-bw/2,py,bw,48)
  p.box(textX-bw/2+4,yy+5,bw-8,38,19,'#032440dd','#94d9ed99')
  p.text(label+'   ·   切换档案  ›',textX,yy+24,15,paper,'center',bw-21)
  const at=wide?w-34:32
  const dy=p.button('pause','暂停与设置',at-24,5,48,48)
  medallion(p,at,29+dy,18);p.icon('pause',at,29+dy,20)
}

function starter(p:Paint,u:Frame,w:number,h:number,t:number){
  const side=h<530,wide=w>800||side,mid=w/2
  backdrop(p,0,w,h,.81)
  shade(p,w,h,'#052b48b8','#10284648','#063352a8')
  if(side){
    const B=Math.min(286,(w-40)/3),H=Math.min(h-71,309),y=(h-H+55)/2
    heading(p,'选一位出发伙伴',mid,y/2,24,w-170)
    rules.starters.forEach((id,i)=>{
      const a=person(id),left=mid+(i-1)*(B+10)-B/2,cx=left+B/2
      const tint=[mint,'#99e0ff','#ffb67e'][i],k=Math.min(H-81,138)
      const key='sample-'+id,dy=p.button(key,'试用'+a.name,left,y,B,H-50)
      tablet(p,left,y+dy,B,H,['#177769','#21699a','#ad5032'][i],'#09273f',tint,p.hover===key)
      corona(p,cx,y+11+k*.48,k*.5,t+i,tint,p.hover===key)
      p.sprite(a.index,cx,y+dy+k+5+Math.sin(t*1.8)*2,k)
      p.text(a.name+'  ·  '+a.element,cx,y+H-66+dy,18,paper,'center',B-18)
      const off=p.button('adopt-'+id,'选择'+a.name,left+10,y+H-50,B-20,46)
      p.box(left+11,y+H-48+off,B-22,39,16,'#082838',tint)
      p.icon('ship',left+32,y+H-28+off,18,tint)
      p.text('上船',cx+11,y+H-28+off,16,tint,'center',B-72)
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
    const key='sample-'+id,y=yy+p.button(key,'试用'+a.name,xx,yy,wide?B:choice,wide?choice:H)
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
    const down=p.button('adopt-'+id,'选'+a.name+'上船',sx,sy,wide?74:60,wide?66:56)
    const cx2=sx+(wide?37:30),cy=sy+down+(wide?33:28)
    breaker(p,px+7,py,14,t)
    p.icon('go',px+31,py,14,paper)
    if(i===0)artPart(p,'shield',px+51,py,18)
    else p.icon(i===1?'heart':'sword',px+51,py,18,i===1?'#ff918b':gold)
    p.text(['5','+4','+2'][i],px+77,py,16,white)
    p.box(cx2-26,cy-27,52,54,15,'#51391f',gold,1.6)
    p.icon('ship',cx2,cy-9,24,gold)
    p.text('上船',cx2,cy+13,15,paper)
    p.circle(cx+r*.31,y+(wide?H*.44:H*.5+r*.34),10,ink,accent,1.8)
    p.icon('play',cx+r*.31,y+(wide?H*.44:H*.5+r*.34),13,paper)
  })
  top(p,u,w,false)
}
function gems(p:Paint,x:number,y:number,w:number,n:number,area:number,slots?:boolean[]){
  for(let i=0;i<5;i++){
    const dx=x+i*w/5,r=9
    if(area){
      if(slots?.[i])deliverySeal(p,dx,y,w>120?12:9,area)
      else collectible(p,area,dx,y,w>120?13:9,false)
      continue
    }
    p.line([dx,y-r-3,dx+r,y,dx,y+r+3,dx-r,y],i<n?gold:'#638197',0,true)
    p.line([dx,y-r,dx+r-3,y,dx,y+r,dx-r+3,y],i<n?'#2ac5c2':'#1a3b56',0,true)
    if(i<n)p.star(dx-1,y-3,4.5,white)
  }
}

// Only suggest a return after both stories. A missing legacy record is not a stranded boat.
export function revisit(m:Pick<Frame['model'],'all'|'allCleared'|'eligible'|'suspended'|'homeward'|'island'|'fleet'|'scheduled'|'area'|'docking'>){
  if(!m.all||!m.allCleared||!m.eligible||m.suspended||m.scheduled||!m.homeward.ports[10]?.best)return -1
  if(!m.area)return m.docking?.route==='fast'?5:-1
  return m.island.findIndex(d=>m.fleet[d.node]===1)
}
function map(p:Paint,u:Frame,w:number,h:number,t:number){
  const short=h<530,wide=!short&&w>=835,m=u.model
  if(short&&h<238)return p.pane(0,0,h/238,w*238/h,238,()=>map(p,u,w*238/h,238,t))
  const total=w
  if(short)w=Math.max(324,w-Math.min(504,w*.49))
  const island=m.island,land=m.land,offset=m.area*6
  const route=m.suspended?m.index:Math.min(5,m.cleared),complete=m.all&&!m.suspended
  const finished=complete&&m.allCleared&&!!m.homeward.ports[10]?.best
  const returnTo=revisit(m)
  const target=island[route],ally=m.roster.find(a=>a.id===target.family)
  const meet=!complete&&!m.suspended&&!ally&&(target.invite||!m.area&&!route&&m.hasLibrary)
  const first=!m.total&&!m.area&&!m.suspended&&!m.cleared&&!m.xp&&!m.shells&&m.eligible
  const secondChance=meet&&target.node==='1-2'
  const W=short?total-w-4:wide?338:Math.min(510,w-18),L=short?w+2:wide?w-W-14:(w-W)/2
  const H=short?Math.min(238,h-2):wide?h-105:clamp(h*.285,226,236),Y=short?(h-H)/2:h-H-12
  const side=wide?L-4:w,topH=short?65:wide?84:72
  p.box(0,0,total,h,0,p.grad(0,h,'#082d46','#1a85a5','#0b4764','#082942'))
  const ah=wide||short?h-topH:Y-topH+4
  const mh=wide?Math.min(ah,side*.86):Math.min(ah,w*.99)
  const my=topH+(ah-mh)/2
  // Map labels and hit circles use the same projection as the coastline.
  if(!wide&&my-topH>6){
    // Extend the water, keeping the hit-map projection and coastline unchanged.
    const pad=my-topH
    for(const edge of [topH,my+mh]){
      const top=edge===topH
      p.box(0,edge,side,pad,0,top?p.grad(edge,pad,'#082d46','#0e607b'):p.grad(edge,pad,'#126c80','#082942'))
      for(let j=0;j<Math.min(34,pad*.42);j++){
        const xx=side*((j*31%43)/43)+Math.sin(t*.7+j)*5,yy=edge+pad*((j*19%31)/31)
        p.line([xx-7,yy,xx,yy+1,xx+10,yy],'#a2ecf534',1.4)
      }
    }
  }
  if(!m.area)p.c.drawImage(p.images.isle,0,my,side,mh)
  else p.crop(p.images.oceans,2+(m.area-1)%2*768,2+Math.floor((m.area-1)/2)*512,764,508,0,my,side,mh)
  p.box(0,my,side,22,0,p.grad(my,22,'#0b5170a8','#0b517000'))
  p.box(0,my+mh-24,side,25,0,p.grad(my+mh-24,24,'#0b486200','#0b4862bd'))
  p.c.save();p.c.translate(0,my);p.c.beginPath();p.c.rect(0,0,side,mh);p.c.clip()
  weather(p,side,mh,m.area,t)
  p.c.restore()
  if(!first&&!wide&&my-topH>20){
    const pad=my-topH
    if(pad>=46&&!complete&&!m.suspended&&route<5){
      const who=ally??person(target.family),xx=side/2-76,yy=topH+pad/2
      p.circle(xx,yy,21,ink,meet?gold:mint,1.5)
      p.sprite(who.index===1?4:who.index,xx,yy+19,39)
      p.icon(meet?'heart':'bolt',xx+15,yy+11,16,meet?'#ff90a4':gold)
      p.text(meet?'可捕捉  ·  '+who.name:ally?'已结伴  ·  '+who.name:land.task,side/2+24,yy,16,paper,'center',side-120)
    }else if(pad>=30&&(!complete||m.suspended))p.text(m.all?ending(m):m.suspended?m.story.title:route===5?land.goal:land.task,side/2,topH+pad/2,15,paper,'center',side-30)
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
    if(first&&i>0){p.circle(x,y,r*.33,'#b5ede8','#184f64',1.8);return}
    const station=island[i].node,hasCargo=m.area&&i<5&&done&&m.fleet[station]===2
    const flag=m.flags[station],boats=m.fleet[station],rescue=i===returnTo
    const where=done&&m.area&&boats?(boats===2?'，双船到港':'，小艇避风'):''
    const best=done&&m.best[station]?'，最佳 '+m.best[station]+' 招':''
    const y2=y+p.button(key,bookmark?'继续战斗':station+' '+story[i+offset].title+where+best+(flag?'，接力赛，最佳连星 '+flag.best+(flag.sail?'，星帆 '+flag.sail.laps:''):''),x-24,y-24,48,48,disabled)
    if(rescue){
      const pulse=t?1.5*Math.sin(t*3):0
      glow(p,x,y2,r*2,gold,.77)
      p.circle(x,y2,r+4+pulse,ink,gold,2)
    }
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
    else if(rescue||boats===1)p.icon('ship',x,y2,r*1.28,rescue?gold:paper)
    else if(complete&&flag)scoreFlag(p,x,y2,r-1,flag.tier,flag.sail)
    else if(hasCargo)deliverySeal(p,x,y2+2,12,m.area)
    else if(i===5)p.icon('house',x,y2,26,white)
    else p.icon('check',x,y2,21,mint)
    // One destination, one mark. Relay details belong to the selected station.
    if(rescue&&t){
      const yy=y2-r-13+Math.sin(t*3)*2
      p.line([x-7,yy-5,x,yy+1,x+7,yy-5],ink,6)
      p.line([x-7,yy-5,x,yy+1,x+7,yy-5],gold,3)
    }
    if(live&&secondChance){
      // A dotted track stays on the shore. Only joined pets appear on the crew button.
      const X=x-16,Y=y2-r-30
      for(let j=0;j<3;j++)p.circle(x-11-j*2,y2-r-2-j*5,2.2,paper)
      p.circle(X,Y,18,ink,gold,2)
      p.sprite(person(target.family).index,X,Y+15,33)
      starPrint(p,X-13,Y+10,9)
    }
    const title=land.labels[i]
    const pad=wide?35:w<357?23:27
    p.box(x-pad,y2+r+3,pad*2,wide?26:21,8,'#042337e8',live?gold:'#a1c0c599',1)
    p.text(title,x,y2+r+(wide?16:13),wide?16:13,live||rescue?gold:paper)
  })
  const ship=Math.min(mh*.22,side*.195,115)
  const [px,py]=points[route]
  const sx=complete?side*.78:px>side*.7?px-ship*.91:px+ship*.97
  const sy=complete?my+mh*.95:py+ship*.55
  if(!complete&&!m.suspended&&m.eligible&&!m.all){
    const to=px>sx?1:-1
    for(let k=1;k<=4;k++)p.circle(sx+(px-sx)*k/5,sy-ship*.1+(py-sy+ship*.1)*k/5,3,gold,ink,1)
    // Show the next landing on the sea itself, even when motion is reduced.
    p.line([px-to*25,py-6,px-to*18,py,px-to*25,py+6],gold,3)
  }
  crestWave(p,sx,sy-ship*.035,ship*.79,t)
  if(u.earnedGem)celebration(p,side,my+mh,u.reduced?1:t/1.45,islandLight[m.area])
  boat(p,u,sx,sy+Math.sin(t*2)*2,ship,t,complete)
  const medal=u.honorWear??-1
  if(medal>=0)awardArt(p,medal,sx-ship*(medal===8?.64:.24),sy-ship*(medal===8?.04:.58),ship*(medal===8?.92:.46),t)
  if(m.cove.stories[0]==='123'){
    weasel(p,sx-ship*.26,sy-ship*.30,ship*.58,t,true)
    if(m.cove.wear!==undefined)badge(p,m.cove.wear,sx+ship*.35,sy-ship*.48,ship*.38,t)
  }
  if(complete&&!m.area&&m.lanterns?.best){
    const [tree,boats]=litQuay(m.lanterns)
    if(tree)festivalMark(p,side*.365,my+mh*.768,Math.min(34,mh*.104,side*.082),true)
    if(boats)for(let j=0;j<3;j++)festivalMark(p,side*(.36+j*.09),my+mh*(.93+.017*Math.sin(t*1.6+j)),Math.min(17,side*.044),false)
  }
  if(complete&&!m.area&&m.docking){
    const left=m.docking.route==='fast',xx=side*(left?.078:.82),yy=my+mh*(left?.657:.655)
    const k=left?Math.min(1,side*.00232,mh*.0036):1
    artPart(p,'boat',xx,yy,45*k)
    p.c.save();p.c.translate(xx,yy);p.c.scale(left?-k:1,k)
    pennant(p,4,-27,.77,true,t)
    p.c.restore()
    cargo(p,0,xx-5*k,yy+4*k,16*k)
    if(left){
      p.line([xx-26*k,yy-5*k,xx-26*k,yy+13*k],gold,4*k)
      p.line([xx-26*k,yy-2*k,xx-14*k,yy+6*k],paper,2*k)
    }else{
      glow(p,xx+28,yy-18,23,gold)
      artPart(p,'flame',xx+28,yy-18,19,25)
    }
  }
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
  if(!complete&&!m.area&&!m.suspended&&m.places){
    for(let i=0;i<m.places;i++){
      const [xx,yy]=points[[1,2,4][i]]
      flower(p,xx+21,yy-14+Math.sin(t*3+i)*3,9)
    }
  }
  const filling=!!u.earnedGem&&!u.reduced&&t<1
  const gemCount=cargoCount(m)-Number(filling)
  p.box(0,0,w,topH,0,p.grad(0,topH,'#0e4059','#08263d'))
  p.box(0,topH-3,w,3,0,'#e5bc78')
  const head=m.hasLibrary?(w<390?104:122):w<390?122:160
  p.text(land.name,18,topH*.34,wide?27:21,paper,'left',head-22)
  p.text(m.library?.title??land.number,18,topH*.70,wide?16:13,mint,'left',head-18)
  if(wide&&!first){
    gems(p,w*.4,topH/2,164,gemCount,m.area,m.island.map((d,i)=>m.fleet[d.node]===2&&(!filling||u.earnedGem!==i+1)))
    p.text(['灯镜','信件','火种','星光'][m.area]+'  '+cargoCount(m)+' / 5',w*.4-30,topH/2,17,mint,'right')
  }
  const simple=u.cloud||u.trial
  const nav=simple?['pause']:m.hasLibrary?['books','pause','hub','arcade']:['pause','hub','arcade']
  nav.forEach((id,i)=>{
    const gap=Math.min((w-head-4)/nav.length,wide?84:66),mx=w-4-gap*(i+.5)
    const title=({books:'家长',pause:simple?'菜单':'暂停',arcade:'小游戏',hub:'港口'} as Record<string,string>)[id]
    const off=id==='arcade'&&!!m.suspended
    const cy=topH/2-2+p.button(id,id==='books'?'家长换教材和设置':off?'继续战斗后再玩':title,mx-gap/2,6,gap,topH-13,off)
    if(!first||p.hover===id)tablet(p,mx-gap/2+2,cy-25,gap-5,52,id==='arcade'&&!off?'#474c79':'#1b4c64','#082739','#547e8b',p.hover===id)
    if(off)p.icon('lock',mx,cy-7,19,paper)
    else if(id==='arcade'){
      if(m.total>=6&&!m.lanterns?.last){
        // Same folded paper and wake at both ends of the existing menu.
        const bob=u.reduced?0:Math.sin(t*2.6)
        paperBoat(p,mx+bob*2,cy-6+bob,15)
        p.line([mx-15,cy+1,mx-6,cy+2,mx+6,cy+1,mx+14,cy+2],mint,1.6)
      }else gameIcon(p,mx,cy-7,25)
    }
    else if(id==='hub')artPart(p,'beacon',mx,cy-8,16)
    else if(simple){
      for(let k=-1;k<=1;k++)p.line([mx-11,cy-7+6*k,mx+11,cy-7+6*k],paper,2.6)
    }
    else p.icon(id==='books'?'family':'pause',mx,cy-7,23,paper)
    p.text(title,mx,cy+13,simple?15:12,white)
    if(id==='books'&&(m.waiting||m.hold))p.circle(mx+13,cy-14,5,gold,ink)
  })
  card(p,L,Y,W,H)
  const x=L+17,B=W-34,cx=L+W/2
  const pos=Y+(wide?39:29)
  if(first){
    const crab=person(target.family)
    glow(p,cx,pos+6,38,mint,.6)
    p.sprite(crab.index,cx,pos+31,56)
    p.icon('heart',cx+26,pos-3,16,'#ff83ab')
  }else{
    // Reserve the centre for the delivery and boats, even at rank 10.
    const pad=wide?8:6,margin=Math.max(36,B/2-pad-(wide?48:67))
    const balance=String(m.shells),coin=wide?24:18
    const digits=Math.min(margin-coin-5,balance.length*(wide?13:11))
    p.text(margin<72?'航程'+m.rank+'级':'航程 '+m.rank+' 级',x+pad,pos,wide?20:16,gold,'left',margin)
    objectArt(p,'shell',x+B-pad-digits-5-coin/2,pos,coin)
    p.text(balance,x+B-pad,pos,wide?20:16,paper,'right',digits)
    if(m.area){
      const slim=!wide&&B<300
      if(!wide){
        collectible(p,m.area,cx-46,pos,11,true)
        p.text(cargoCount(m)+'/5',cx-21,pos,15,gold)
      }
      const tx=cx+(wide?-12:16)
      convoyIcon(p,tx,pos,slim?.69:.8)
      p.text(landed(m)+'/6',tx+(wide?36:31),pos,wide?17:15,mint,'center',wide?36:29)
      p.heading+='，'+['灯镜','信件','火种','星光'][m.area]+cargoCount(m)+'/5，双船'+landed(m)+'/6'
    }else if(!wide)gems(p,cx-42,pos,106,gemCount,m.area)
    if(u.earnedGem&&filling){
      const [ax,ay]=points[u.earnedGem-1],tx=!wide&&m.area?cx-46:(wide?w*.4:cx-42)+(u.earnedGem-1)*(wide?164:106)/5
      const ty=wide?topH/2:pos,frac=1-(1-t)**3
      const xx=ax+(tx-ax)*frac,yy=ay+(ty-ay)*frac
      p.circle(xx,yy,20-8*frac,'#137774',gold,2)
      if(m.area)deliverySeal(p,xx,yy,14-4*frac,m.area)
      else p.star(xx,yy,16-6*frac,white)
    }
    const exp=m.rank===10?1:Math.min(1,(m.xp%rules.xpPerRank)/rules.xpPerRank)
    p.box(x,pos+17,B,6,3,'#031b2c')
    if(exp)p.box(x,pos+17,B*exp,6,3,mint)
  }
  let y=Y+(first?71:64)
  if(wide){
    if(!first)p.text('航行经验   '+m.xp+' / '+Math.min(m.rank*30,280),x,pos+44,14,'#bddeef','left')
    p.text('随行伙伴   '+m.squad.length+' / 3',x,pos+92,17,paper,'left')
    m.squad.forEach((a,i)=>{
      p.circle(x+48+i*99,pos+155,39,'#164661','#518594')
      p.sprite(a.index===1?4:a.index,x+48+i*99,pos+189,78)
      p.text(a.name+' Lv.'+a.growth.level,x+48+i*99,pos+211,14,white,'center',94)
    })
    p.line([x,pos+240,x+B,pos+240],'#396579')
    y=Y+H*.55
    if(H*.55>340&&(m.all||!speakerBadge(p,m.land.guide,cx,y-22-Math.min(H*.55-306,94)*.5,Math.min(H*.55-306,94)*.46)))p.sprite(m.all?m.medalArt:m.guideArt,cx,y-22,Math.min(H*.55-306,94))
  }
  const label=m.suspended?'待继续   ·   '+m.story.title:finished?'两章通关':complete?land.number+'通关  ·  '+land.medal:island[route].node+'    '+story[offset+route].title
  p.text(label,cx,y,wide?24:19,gold,'center',B-(meet?56:0))
  if(meet&&!first&&(wide||my-topH<46)){
    const xx=cx-Math.min(B*.4,108)
    p.circle(xx,y,16,ink,gold)
    p.sprite(person(target.family).index,xx,y+14,30)
    p.icon('heart',xx+13,y+7,12,'#ff90a4')
  }
  const caption=m.area&&!m.suspended&&!complete&&!m.scheduled&&m.cleared&&m.sea?.boats===1&&m.stage.node===island[m.cleared-1].node?'小艇留在避风湾，主船继续前进。':!m.area&&m.cleared===1&&!m.scheduled&&!m.suspended&&m.squad.some(a=>a.id==='F04')?'苔帽蟹会护绳了！带它去短桥。':m.scheduled?'本场 '+(m.library?.book??'演练')+'  →  下场 '+m.scheduled.title:m.suspended?m.library?.title??'已保存':complete?!m.area&&m.docking?describe(m.docking):ending(m):m.cleared?story[offset+m.cleared-1].event:story[offset].lines[0]
  if(returnTo>=0&&!m.scheduled){
    const by=y+(wide?38:24)
    p.icon('ship',cx-72,by,19,gold)
    p.text(land.labels[returnTo]+'  ·  接回小艇',cx+12,by,wide?17:15,paper)
  }else p.text(finished&&!m.scheduled&&!m.suspended?land.name+'  ·  '+land.medal:secondChance&&!m.scheduled?'小蟹在桥头等你！':caption,cx,y+(wide?38:24),wide?16:14,white,'center',B)
  if(wide&&!first)p.text(!m.area&&m.docking?'两船护送  ·  单船抢渡':m.all?'守塔最佳   '+m.best[island[5].node]+' 回合':'首次完成   +'+island[route].xp+' 经验     +'+island[route].shells+' 灯贝',cx,y+74,16,mint)
  const bottom=Y+H-64
  if(complete&&m.allCleared){
    const yy=bottom-(wide?75:56),hh=wide?59:48
    const half=m.canReplay?Math.min(119,B*.34):0
    launchButton(p,u,x,yy,B-(half?half+8:0),hh,returnTo<0)
    if(half)p.pill('newLap',u.trial||u.cloud?'从头开始':m.lap<(u.furthest??1)?'下一轮':'新一轮',x+B-half,yy,half,hh,false,15)
  }
  else if(!m.suspended&&!m.eligible)p.pill('go-permit','家长恢复练习范围',x,bottom-(wide?75:56),B,wide?59:48,true,17)
  else{
    const next=Math.min(3,Math.floor(m.total/6))
    const action=m.suspended?'resume':complete?'area-'+next:'sail-'+island[route].node
    const title=m.suspended?'继续战斗':complete?'启程去'+lands[next].name+'  ›':
      (!m.area?!route&&!m.total?'去码头救小蟹':rescues[route]:route===5?['','扶正航标','点燃窑炉','接起星光'][m.area]:story[offset+route].repair)+'  ›'
    const launch=bottom-(wide?75:56)
    p.pill(action,title,x,launch,B,wide?59:48,true,wide?21:18)
    if(secondChance){
      const X=x+B-36,yy=launch+(wide?30:24)
      p.circle(X,yy,17,ink,'#815822',2)
      starPrint(p,X,yy,12)
      p.buttons.at(-1)!.label=title+'，还可以邀请苔帽蟹'
    }
  }
  if(m.suspended){
    p.sprite(m.player.index,cx-29,bottom+43,43)
    p.icon('book',cx+23,bottom+22,32,mint)
  }else{
    const egg=pendingStar(m),extra=egg?Math.min(80,Math.max(48,B*.195))+8:0
    const mid=simple?(m.total>=6&&!(complete&&m.allCleared)?(B-8-extra)/2:B-extra):(B-16-extra)/3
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
    const second=x+mid+8+extra
    if(egg)eggDoor(p,m,second-extra,bottom,extra-8,egg)
    if(simple){
      if(m.total>=6&&!(complete&&m.allCleared))p.pill('go-homeward',m.total===24?'第二章':'外海救援',second,bottom,mid,48,false,16)
      return
    }
    p.pill('journal','手帐',second,bottom,mid,48,false,16)
    if(m.total>=6){
      p.pill('shop','船饰',second+mid+8,bottom,mid,48,false,16)
      if(m.scales.gain&&!m.scales.owned){
        const q=u.reduced?1:Math.min(1,t*1.32),[sx,sy]=points[m.index]
        const f=1-(1-q)**3
        scaleGem(p,sx+(second+mid+8+10-sx)*f,sy+(bottom+9-sy)*f-46*Math.sin(q*Math.PI),12+6*(1-f),true,true)
      }
    }
    else p.pill('go-study','练习',second+mid+8,bottom,mid,48,false,16)
  }
}

function storyCard(p:Paint,u:Frame,w:number,h:number,t:number){
  const side=h<530,m=u.model,wide=!side&&w>800,boss=m.boss
  if(side&&h<245)return p.pane(0,0,h/245,w*245/h,245,()=>storyCard(p,u,w*245/h,245,t))
  const split=wide&&!m.job&&w>h*1.18
  const W=side?Math.min(536,w*.536):split?Math.min(605,w*.445):Math.min(w-22,647),H=wide?265:245
  const x=side?w-W/2-4:split?w-W/2-w*.039:w/2,L=x-W/2,Y=side?(h-H)/2:split?Math.max(211,h*.56-H/2):h-H-(wide?35:16)
  backdrop(p,rescueCoast(m),w,h,.56)
  shade(p,w,h,boss?'#240c49bb':'#0423449f','#0f344103','#04132e9c')
  weather(p,w,h,m.area,t,m.reef?.night!==undefined)
  if(side)w=L
  const previous=!m.job&&m.best[m.stage.node]
  const record=previous&&!boss?m.flags[m.stage.node]:undefined
  const ferry=!m.area?m.docking?.route==='fast'?'油艇避风':m.docking?'双船到港':'':m.fleet[m.stage.node]===1?'小艇避风':m.fleet[m.stage.node]===2?'双船到港':''
  const prior=previous&&(!boss||m.area)&&m.all?m.stage.node+'  ·  '+previous+' 招'+(ferry?'  ·  '+ferry:record?'  ·  ★ '+record.best:''):''
  const brief=side||h<632&&!m.job&&!split,topY=brief?0:split?Math.max(95,Y-105):wide?82:90
  if(!m.job){
    const l=14
    const y=13+p.button('recap','看故事，了解船队和救援目标',l,13,82,48)
    tablet(p,l,y,82,48,'#126173','#093147',gold,true)
    p.icon('play',l+18,y+24,18,gold);p.text('故事',l+52,y+24,16,paper)
  }
  if(brief&&prior&&!m.skyPort&&w>=309){
    const mid=w*.5-8
    p.icon('cup',mid-25,36,18,gold)
    p.text(previous+' 招',mid+8,36,15,paper,'center',46,900,ink)
  }
  if(m.skyPort){
    const span=split?L:w
    skyHarbour(p,u,span,side||split?h:Y,t)
  }else{
  if(!brief)
  banner(p,prior?prior:m.reef?.night!==undefined?'第 '+(m.reef.night+1)+' 夜  ·  吊桥':m.job?m.job.pet?'伙伴委托':m.job.elite?'终章挑战':'灯塔救援':m.reef?.pattern?'吊桥救援  ·  BOSS':boss?'守塔战   ·   BOSS':m.land.name+'   ·   '+m.stage.node,x,topY,split?W-30:w-30)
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
  }
  card(p,L,Y,W,H)
  if(!speakerBadge(p,m.land.guide,L+(wide?65:47),Y+(m.skyPort?27:16),wide?39:28))
    p.sprite(m.guideArt,L+(wide?65:47),Y+(m.skyPort?52:42),m.skyPort?51:wide?103:h<610?54:76)
  p.text(w<375?m.land.guide:'领航员  '+m.land.guide,L+(wide?123:93),Y+32,wide?20:17,gold,'left')
  if(m.guest&&m.area===3){
    const g=m.guest,xx=L+W-144,active=!!u.bringGuest
    const stat=g.shield?'护盾加'+g.shield:g.energy?'蓄力加一':'消雾'+g.damage
    const yy=Y+4+p.button('bringGuest',g.actor.name+' 首招'+stat+(active?'，已随行，点此取消':'，请它帮忙'),xx,Y+4,135,45)
    p.box(xx,yy,135,45,13,active?'#13676a':ink,gold,1.8)
    p.sprite(g.actor.index,xx+21,yy+40,39)
    p.text(active?'一起走':'请帮忙',xx+70,yy+13,14,gold)
    p.icon(g.shield?'shield':g.energy?'bolt':'fog',xx+58,yy+33,16,mint)
    p.text(g.shield?'+'+g.shield:g.energy?'+1':'−'+g.damage,xx+80,yy+33,14,paper)
    if(active)p.icon('check',xx+114,yy+22,20,mint)
    else p.text('+',xx+114,yy+22,25,mint)
  }else p.text(m.work?m.job!.prize:m.reef?.pattern?'撑桥 → 通船 → 落桥':(m.wild&&m.owned?'雾怪':m.stage.enemy)+'  ·  雾 '+m.stage.initialFog,L+W-28,Y+32,wide?16:13,'#bfeded','right',W*.40)
  const lines=m.reef?.hunt&&m.owned?['卷雾怪又来了，守住码头！','大浪来时举盾，蓄满能量反击。']:m.stage.node==='1-2'&&!m.job&&m.owned?['小蟹夹住了桥绳，雾怪又追来了！','挡住大浪，和小蟹一起拉绳。']:m.job?[m.job.story,m.work?(m.job.id==='F05'||m.job.id==='F09'?instruction(m.job.id):'答对一题，做两步'):m.job.goal]:m.story.lines
  if(m.area===3&&m.sea){
    lines.forEach((line,i)=>p.text(line,x,Y+60+24*i,wide?18:16,paper,'center',W-32))
    seaRoutes(p,x,Y,W,H,t,m)
    if(routeMark(u))finger(p,x+(routeMark(u)==='land'?-.23:.23)*W,Y+150,t)
    p.pill('harbor','返回',103,13,76,48)
    top(p,u,w,!side||w>=300);return
  }
  const ropeSupport=m.guest?.pet==='F04'&&m.stage.node==='1-2'
  if(m.skyPort)skyGuide(p,m,x,Y+83,W)
  else lines.forEach((str,i)=>p.text(m.guest?.claw&&i===1?'轻击两下，或请苔帽蟹夹开。':str,x,Y+70+i*31,wide?21:17,paper,'center',W-26))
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
  }else if(m.brief){
    lineup(p,m,x,Y+143,m.brief)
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
    if(!ropeSupport)portLesson(p,m,x,Y+143,t)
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
  if(ropeSupport&&m.guest){
    // The crab is already on this boat. Both captains get the same first stroke.
    const g=m.guest,back=Math.max(57,B*.22),span=B-back-9,tx=L+27+back
    const height=H-141,by=Y+123,cx=tx+span/2
    p.pill('harbor','返回',L+18,by+(height-51)/2,back,51,false,16)
    const label=m.squad.map(q=>q.name).join('、')+'出发，'+g.actor.name+'护绳，护盾加'+g.shield+'，消雾'+g.damage
    const yy=by+p.button('landGuest',label,tx,by,span,height)
    tablet(p,tx,yy,span,height,'#20787a','#082b42',gold,true)
    const reach=Math.min(73,span*.34),cy=yy+height*.49
    p.line([cx-reach,cy+3,cx,cy+11,cx+reach,cy+3],'#4d2b12',6)
    p.line([cx-reach,cy+2,cx,cy+10,cx+reach,cy+2],gold,2)
    crewBoat(p,m.squad,cx,yy+height*.26,Math.min(span-12,156),height*.46)
    p.box(cx-67,cy+2,134,26,13,ink)
    artPart(p,'shield',cx-48,cy+15,22)
    p.text('+'+g.shield,cx-25,cy+15,17,mint)
    p.icon('fog',cx+16,cy+15,21,'#cebcff')
    p.text('−'+g.damage,cx+43,cy+15,17,paper)
    p.text('一起出发',cx-8,yy+height-13,17,gold)
    p.icon('go',cx+42,yy+height-13,18,gold)
  }else if(m.guest){
    const g=m.guest,tx=L+18,a=Math.max(48,B*.15),span=(B-a-14)/2
    const height=51,by=Y+H-18-height
    p.pill('harbor','返回',tx,by+(height-51)/2,a,51,false,15)
    const effect=g.claw?'取扣':g.energy?'蓄力加一':g.shield?'护盾加'+g.shield:'消雾'+g.damage
    for(let j=0;j<2;j++){
      const x=tx+a+7+(span+7)*j
      const team=m.squad.map(pet=>pet.name).join('、')
      const title=j?team+'出发，'+g.actor.name+'支援，'+g.name+'，'+effect:team+'普通出发'
      const yy=by+p.button(j?'landGuest':'land',title,x,by,span,height)
      tablet(p,x,yy,span,height,j?'#246566':'#164965',j?'#0b323e':'#122942',j?gold:'#84bbd2',!!j)
      const b=Math.min(span*.58,76),cx=x+span/2,cy=yy+16

      crewBoat(p,m.squad,cx-(j?17:0),cy,b,24)
      if(j){
        const dx=cx+b*.45-6
        p.sprite(g.actor.index,dx,cy+13,26)
        const icon=g.claw?'ring':g.energy?'bolt':g.shield?'shield':'fog'
        if(icon==='ring'||icon==='shield')artPart(p,icon,dx+17,cy+2,20)
        else p.icon(icon,dx+17,cy+2,18,mint)
      }
      const gain=g.claw?'':g.shield?' +'+g.shield:g.energy?' +1':' −'+g.damage
      p.text(j?g.name+gain:'出发',cx,yy+38,15,j?gold:paper,'center',span-5)
    }
  }else{
    p.pill('harbor','回海图',L+18,Y+H-69,B*.315,51,false,16)
    const firstSail=!m.reef?.target&&!m.job&&!m.total&&m.stage.node==='1-1'
    p.pill('land',m.reef?.target?(m.reef.night===undefined?m.reef.pattern:'夜航')+'  '+(m.reef.target==='fast'?'抢渡':'护送'):m.job?'开始救援':firstSail?'出发救小蟹':objective(m),L+28+B*.315,Y+H-69,B*.685-10,51,true,19)
  }
  top(p,u,w)
}

import {memoryKey} from './moments.ts'
import {nestDoor,pendingStar,eggDoor} from './starPets.ts'
function crew(p:Paint,u:Frame,w:number,h:number){
  const m=u.model,side=h<530&&w>=600
  const W=side?Math.min(382,w*.46):Math.min(565,w-18),listW=side?Math.min(550,w-W-36):W
  const L=side?(w-W-listW-10)/2:(w-W)/2,x=L+W/2
  backdrop(p,0,w,h,.8);shade(p,w,h,'#0423447a','#032038a1')
  const cardH=side?(available(u)?223:178):clamp(h-95,442,600),Y=(h-cardH)/2+(side?32:22)
  card(p,L,Y,W,cardH)
  p.text('我的伙伴    '+m.roster.length+' / 10',x-18,Y+23,18,gold,'center',W-126)
  nestDoor(p,u,L+W-65,Y+10)
  memoryKey(p,u,L+36,Y+49)
  const seats=Math.min(m.squad.length+1,3)
  const span=seats*28+13
  p.line([x-span,Y+69,x+span,Y+69,x+span-14,Y+82,x-span+14,Y+82],'#9c5729',1,true)
  p.line([x-span,Y+69,x+span,Y+69],gold,2.5)
  for(let i=0;i<seats;i++){
    const xx=x+(i-(seats-1)/2)*55,member=m.squad[i]
    p.circle(xx,Y+59,19,'#092940',i?mint:gold,i?1.5:2.5)
    if(member){
      if(m.squad.length>1)p.button('seat-'+member.id,'换位置 '+member.name,xx-24,Y+35,48,48)
      p.sprite(member.index,xx,Y+76,36)
      if(member.id==='F04'&&m.pets.crown==='worn')crown(p,xx,Y+76,36)
    }
    else p.icon('family',xx,Y+59,21,'#597b89')
    if(i&&member)p.icon('swap',xx-28,Y+59,12,white)
  }
  const extra=available(u)?51:0
  if(extra)door(p,u,L+13,Y+84,W-26)
  const rh=side?(h-16)/4:(cardH-158-extra)/4
  const data=[...m.squad,...m.roster.filter(a=>!m.squad.some(b=>a.id===b.id))]
  const page=data.slice(u.tab*4,u.tab*4+4)
  const opened=page.find(a=>u.crewFocus===a.id)??page.find(a=>a.form<m.forms)??page.find(a=>drills[a.id]&&!m.pets.memories[a.id]&&a.form===1)??page[0]
  for(let i=0;i<4;i++){
    const a=data[i+4*u.tab],y=(side?12:Y+83+extra)+i*rh,l=side?L+W+10:L+13,b=side?listW:W-26
    if(!a)break
    const active=a===opened
    tablet(p,l,y,b,rh-7,active?'#216476':'#134263','#0b2a40',active?mint:'#335e74')
    const mid=y+(rh-7)/2
    const sz=Math.min(78,rh-15,b*.19),tx=l+sz+10
    const col=elementLight(a.element)
    if(!i)corona(p,l+sz*.54+4,mid,sz*.51,p.time,col)
    else glow(p,l+sz*.54+4,mid,sz*.63,col,.53)
    const sx=l+sz*.54+4
    if(active)p.button('sample-'+a.id,'试用'+a.name+'的三种形态',l,y,sz+8,rh-7)
    else p.button('crewFocus-'+a.id,'查看'+a.name,l,y,b,rh-7)
    if(u.grown===a.id){
      const q=age(u,'evolve',960,Date.now())
      glow(p,sx,mid,sz*.69,gold,.76)
      grow(p,u,sx,mid+sz*.46,sz,q,p.time,a)
      if(q<1)flare(p,sx,mid+sz*(.48-q),17,gold)
    }else{
      p.sprite(a.index===1?4:a.index,sx,mid+sz*.46,sz)
      adorn(p,u,a.id,sx,mid+sz*.46,sz)
    }
    if(active){
      p.circle(sx+sz*.36,mid+sz*.29,9,ink,gold)
      p.icon('play',sx+sz*.36+1,mid+sz*.29,11,gold)
    }
    if(a.id==='F04'&&m.pets.crown==='worn')crown(p,l+sz*.54+4,mid+sz*.46,sz)
    const card=m.field.find(k=>k.id===a.id)!
    if(card.found.length===3)starPrint(p,sx-sz*.36,mid-sz*.31,10)
    const leader=a.id===m.squad[0].id,aboard=m.squad.some(k=>k.id===a.id)
    p.text(a.name,tx,mid-12,18,paper,'left',b*.24)
    const alt=talents[a.id]?trait(a.id,a.form):['','一阶','二阶','三阶'][a.form]+' · '+a.role
    const memory=m.pets.memories[a.id]
    const note=memory?.kind==='fight'?memory.node+' '+memory.act:memory?.kind==='harbor'?'港口练成':alt
    if(u.grown===a.id&&m.total<24){
      const move=firstStrike(card.path??nativePath(a.id),3)
      p.icon('sword',tx+7,mid+13,16,paper)
      p.icon('go',tx+24,mid+13,12,mint)
      if(move.shield)artPart(p,'shield',tx+39,mid+13,15)
      for(let j=0;j<move.energy;j++)p.icon('bolt',tx+54-j*15,mid+13,17,gold)
    }else p.text(a.form===1?note:alt,tx,mid+12,13,memory?mint:'#b5e1e9','left',b*.24)
    const growth=a.growth,tx0=sx-sz*.49
    p.box(tx0,y+1,36,16,7,ink,gold)
    p.text('Lv.'+growth.level,tx0+18,y+9,12,gold)
    const bw=Math.min(96,b*.216)
    const area=l+b-2*bw-16
    if(!active){
      const cap=growth.goal??1,progress=growth.goal?Math.min(1,growth.wins/cap):1
      p.box(area+12,mid-4,bw,8,4,ink)
      if(progress)p.box(area+12,mid-4,Math.max(6,bw*progress),8,4,mint)
      if(a.form<m.forms)p.star(l+b-42,mid,10,gold)
      p.icon('go',l+b-18,mid,18,mint)
      continue
    }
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
    }else {
      const x=area+bw*1.5+7
      p.text(leader?'出战':aboard?'随行':'留港',x,mid-10,14,mint)
      p.text(growth.goal?growth.wins+'/'+growth.goal+' 站':'满级',x,mid+10,13,gold)
    }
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
    const cy=by+p.button('arcade','小游戏 · 找伙伴',bx,by,size,48)
    tablet(p,bx,cy,size,48,'#474c79','#11324a','#81b4cb',false)
    gameIcon(p,bx+size*.21,cy+24,20)
    p.text('小游戏',bx+size*.63,cy+24,15,paper,'center',size*.64)
    if(pages>1)p.pill('page-'+((u.tab+1)%pages),'翻页 '+(u.tab+1)+'/'+pages,bx+size+5,by,size,48,false,14)
    const left=(size+5)*(pages>1?2:1)
    p.pill('harbor','海图',bx+left,by,space-left,48,true,17)
  }
  top(p,u,side?L+W:w)
}

function shop(p:Paint,u:Frame,w:number,h:number,t:number){
  const m=u.model,side=h<530&&w>=600,art=side?Math.max(310,w*.45):w
  const W=Math.min((side?w-art:w)-14,469),x=side?(w+art)/2:w/2,L=x-W/2,Y=side?(h-275)/2:h-283,B=W-32,l=L+16
  const height=side?h:Y
  const sample=u.dress?outfit(u.dress):undefined
  const act=fitting(u).lead
  p.box(0,0,w,h,0,'#073655')
  haven(p,w,height+16,art,t,h)
  const crewLeft=act==='flag'?.84+.355*(m.squad.length-1):act==='star'?1.31:.51
  const r=Math.min((height-86)*.71,(art-24)/(crewLeft+.58),265)
  const xx=art/2+(crewLeft-.52)*r*.5
  const by=height-28+Math.sin(t*2)*2
  glow(p,xx,by-r*.48,r*.73,islandLight[u.tab],.27)
  crestWave(p,xx,by-r*.03,r*.77,t)
  for(const k of ['buy','equip','conduct','refund']){
    const q=age(u,k,940,Date.now())
    if(q<1)spray(p,xx,by-r*.58,r*.85,q,gold)
  }
  boat(p,u,xx,by,r,t,true)
  if(sample){
    const a=sample.slot
    const X=xx+r*(a===0?-.25:a===1?.24:.17),Y=by-r*(a===0?1.03:a===1?.20:.63)
    const span=r*(a===1?.155:.27)
    if(t)flare(p,X+span*Math.cos(2*t),Y+span*(a===0?.56:1)*Math.sin(2*t),5,gold)
  }else if(height>167)memoryKey(p,u,35,Math.max(99,height-59-r*(act?.42:.12)))
  if(m.cove.wear!==undefined)badge(p,m.cove.wear,xx+r*.34,by-r*.54,Math.max(27,r*.25),t)
  const pendants=!sample&&m.cove.runs.some(row=>row.records.length)
  if(pendants){
    const bx=12,dy=12+p.button('go-charms','船尾挂饰',bx,12,89,48)
    tablet(p,bx,dy,89,48,'#246c82','#0a2947',gold,true)
    badge(p,m.cove.wear??m.cove.runs.findIndex(row=>row.records.length),bx+20,dy+24,26,t)
    p.text('船尾饰',bx+59,dy+24,14,paper)
  }
  if(sample)heading(p,(u.refund?'退回':m.equipment.includes(sample.id)?'船上':'试装')+' · '+sample.name,(art-89)/2,36,21,art-122)
  else{
    const left=pendants?106:12,W=Math.min(154,art-119-left)
    wardrobeButton(p,u,left,12,W,W<128)
    if(art>560)heading(p,'港口船坞',art*.56,36,21,145)
  }
  if(!sample&&m.equipment.includes('star')&&m.equipment.includes('flag')){
    const other=act==='star'?'flag':'star',dy=66+p.button('conduct-'+other,'换领航',12,66,76,48)
    tablet(p,12,dy,76,48,'#145779',ink,mint,false)
    p.sprite(other==='star'?12:m.squad[0].index,36,dy+43,39)
    p.icon('swap',68,dy+23,18,gold)
  }
  card(p,L,Y,W,275)
  const col=(B-7)/2
  const rate=m.scales.price,whale=outfit('whale')!
  const crownX=l+B-111
  if(!sample){
  const topY=Y+12+p.button('tryOn-whale','试装星鲸帆',crownX,Y+12,111,47,!!u.refund)
  tablet(p,crownX,topY,111,47,'#634894','#213763',u.dress==='whale'?mint:gold,true)
  swatch(p,whale,crownX+21,topY+23,33,t)
  if(m.scales.count)scaleGem(p,crownX+7,topY+35,11,true,true)
  p.text('星鲸帆',crownX+69,topY+14,15,paper)
  const whaleOn=m.equipment.includes(whale.id)
  p.text(whaleOn?'已穿戴':m.ownedItems.includes('whale')?'已拥有':rate+' 贝',crownX+69,topY+33,13,whaleOn?mint:gold)
  p.text(lands[u.tab].name,l+4,Y+35,17,gold,'left',Math.min(84,(B-118)*.45))
  objectArt(p,'shell',crownX-60,Y+35,21)
  p.text(String(m.shells),crownX-9,Y+35,16,paper,'right',38)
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
  }else{
    const have=m.ownedItems.includes(sample.id),wear=m.equipment.includes(sample.id)
    const lock=m.total<6*(sample.area+1),cost=sample.id==='whale'?rate:sample.price
    const prior=m.equipment.map(outfit).find(v=>v?.slot===sample.slot)
    const replacing=prior&&prior.id!==sample.id&&!u.refund
    const canPay=!lock&&m.shells>=cost
    // Keep the bought item and the preview separate. Only the selected fitting glints.
    const cy=Y+58
    if(replacing){
      swatch(p,prior,x-73,cy,48,0)
      p.icon('go',x-6,cy,26,mint)
    }
    const X=replacing?x+65:x
    swatch(p,sample,X,cy,70,t)
    if(!u.refund)rim(p,X-38,cy-38,76,76,t)
    const big=have&&!u.refund
    if(big){
      p.icon(wear?'check':'ship',x-49,Y+130,23,mint)
      p.text(wear?'已穿戴':'已拥有',x+11,Y+130,20,mint)
    }else if(lock){
      p.icon('lock',x-56,Y+140,22,gold)
      p.text((sample.area+1)+'-6 开放',x+10,Y+140,19,paper)
    }else{
      objectArt(p,'shell',x-98,Y+125,27)
      p.text(String(m.shells),x-61,Y+125,19,paper,'center',52)
      if(u.refund||canPay){
        p.icon('go',x-17,Y+125,22,mint)
        p.text(String(m.shells+(u.refund?cost:-cost)),x+27,Y+125,20,mint,'center',54)
        p.text((u.refund?'+':'−')+cost,x+89,Y+125,17,u.refund?mint:gold)
      }else p.text('还差 '+(cost-m.shells)+' 贝',x+38,Y+125,18,gold)
      if(sample.id==='whale'&&m.scales.count&&!u.refund){
        scaleGem(p,x-75,Y+165,12,true,true)
        p.text('× '+m.scales.count+'    省 '+(75-cost)+' 贝',x+13,Y+165,16,paper)
      }
    }
  }
  const cy=Y+205
  if(!sample){
    const open=m.total>=6*(u.tab+1)
    if(!open){
      p.icon('lock',x-44,Y+186,16,gold)
      p.text((u.tab+1)+'-6 开放',x+11,Y+186,15,mint)
    }
    const step=Math.min(59,(B-82)/4)
    for(let j=0;j<4;j++){
      const X=l+step*(j+.5),on=j===u.tab
      const y=cy+p.button('page-'+j,lands[j].name+'船饰'+(on?'，当前':''),l+step*j,cy,step,51)
      if(on)p.box(X-step*.46,y+2,step*.92,47,10,'#17496a',gold,1.7)
      objectArt(p,emblems[j],X,y+25,on?35:29)
    }
    p.pill('harbor','海图',l+step*4+5,cy,B-step*4-5,51,true,17)
  }else{
    const id=sample.id,have=m.ownedItems.includes(id),wear=m.equipment.includes(id)
    const lock=m.total<6*(sample.area+1),cost=id==='whale'?rate:sample.price
    if(u.refund){
      p.pill('keepItem','留下',l,cy,col,51,true,17)
      p.pill('giveBack','确认退回',l+col+7,cy,col,51,false,16)
    }else{
      const two=wear&&(!guideItem(id)||id===m.guideBoat)
      const seat=have&&!two?Math.floor((B-12)/3):col
      p.pill('takeOff','返回',l,cy,seat,51,false,16)
      if(have)p.pill('returnItem','退回 +'+cost,l+seat+6,cy,seat,51,false,15)
      const right=l+B-seat
      if(!have)p.pill('buy-'+id,'买下穿上',right,cy,seat,51,true,16,lock||m.shells<cost)
      else if(!wear)p.pill('equip-'+id,'穿戴',right,cy,seat,51,true,16)
      else if(guideItem(id)&&id!==m.guideBoat)p.pill('guide-'+id,'领航',right,cy,seat,51,true,16)
    }
  }
  top(p,u,art)
}

function triumph(p:Paint,u:Frame,w:number,h:number,t:number,elapsed:number){
  const m=u.model,end=m.screen==='finish',side=h<530&&w>=600,wide=w>=835&&!side
  const art=side?Math.min(w*.44,w-335):w
  let x=art/2

  const W=Math.min((side?w-art:w)-21,650),L=side?(w+art-W)/2:x-W/2,H=wide?271:253,Y=side?(h-H)/2:h-H-18
  const base=side?h:Y,size=Math.min(art*.5,(base-126)*.90,260)
  if(end&&(!m.area||m.area===3)){
    p.box(0,0,w,h,0,'#073655')
    haven(p,w,base+18,art,t,h)
    if(m.area===3){
      p.box(0,0,w,h,0,p.grad(0,base,'#170f56bf','#a74f5650','#1a266979','#071948b8'))
      for(let n=0;n<26;n++)p.star(art*((17*n+5)%31)/31,base*(.04+(n*23%41)/186),1.6+.7*Math.sin(t*2+n),'#fff0bccc')
    }
  }else{
    if(end)p.box(0,0,w,h,0,'#053354')
    backdrop(p,end?[0,5,7,11][m.area]:[0,4,6,9][m.area],w,end?base+18:h,end?.50:.86)
    if(!m.area)lighthouse(p,w,h,.86,t)
    shade(p,w,h,'#05224182','#02203522','#092344ab')
  }
  const y=base-15
  const progress=clamp(elapsed/(end?.91:1.26),0,1)
  const col=end?gold:elementLight(m.evolved!.element)
  if(!end)corona(p,x,y-size*.51,size*.69,t,col,true)
  if(!end&&progress<1)whirl(p,x,y-size*.51,size*.73,t*4,col,1-progress*.68)
  if(!u.reduced){
    spray(p,x,y-size*.51,size*.95,(elapsed-(end?.16:.47))/.85,col,38)
    celebration(p,art,base,(elapsed-(end?.15:.48))/1.75,col,true)
  }
  if(!end)grow(p,u,x,y,size,progress,t)
  else{
    const headroom=base-(side?110:wide?113:121)
    const lift=Math.max(0,(headroom-Math.min(art*.97/336,1.72)*(m.area===3?169:232))*.42)
    if(m.area===1||m.area===2){
      // Crop the island to its channel. Reflected colour gives both boats a
      // common waterline even in a wide frame that would crop out the water.
      const depth=Math.min(95,base*.2),surface=base-lift-depth
      const cold=m.area===1
      p.box(0,surface,w,h-surface,0,p.grad(surface,depth*1.8,...(cold?
        ['#04365500','#086690cc','#044871','#082b4f']:['#72354900','#803745cf','#592744','#201c3d'])))
      for(let i=0;i<31;i++){
        const X=art*((i*13%31)/31),Y=surface+depth*(.64+(i*21%32)/41)
        const dx=6+3*Math.cos(t*2+i)
        p.line([X-dx,Y,X+dx,Y],cold?'#71e8fa85':'#ffc67995',1.3)
      }
    }
    reunion(p,m,x,base-6-lift,art*.97,headroom-lift,t,elapsed)
  }
  if(!end&&progress>.62&&m.evolved?.id==='F04'&&m.pets.crown==='worn')crown(p,x,y+Math.sin(t*2)*4,size)
  if(!end&&progress<1){
    p.c.globalAlpha=Math.sin(progress*Math.PI)**6*.34
    glow(p,x,y-size*.51,size*.78,'#fff8b5',1)
    flare(p,x,y-size*.51,size*.28,col)
    p.c.globalAlpha=1
  }
  if(!end)glints(p,w,h,t)
  heading(p,end?(m.area===3?'四岛归航！':m.land.number+'通关！'):'伙伴进化！',x,side?86:wide?74:95,wide?50:32,art*.82)
  x=L+W/2
  card(p,L,Y,W,H)
  const a=m.evolved
  const unlocked=a&&Object.entries(m.pins).some(([k,v])=>k.startsWith('shine-')&&v===a.id)
  if(!end&&a&&unlocked)flourish(p,a.id,x,y-size*.5,size*.69,progress)
  const title=end?m.land.medal+'  ·  '+relics[m.area]:person(a!.id,a!.form-1).name+'   →   '+a!.name
  if(end){
    const gap=Math.min(W*.105,47),cy=Y+36
    const beam=ease(clamp((elapsed-.7)/.72,0,1))
    const left=L+gap,right=x+gap*.67
    p.line([left,Y+59,right,Y+59,L+W-gap,Y+59],'#cca36481',1)
    if(beam<1&&beam>0&&!u.reduced){
      const sx=left+beam*(W-2*gap)
      p.line([left,Y+59,sx,Y+59],gold,1.6)
      flare(p,sx,Y+59,6,gold)
    }
    p.sprite(m.medalArt,left,cy+21,42)
    p.text(m.land.medal,left+25,cy,wide?22:18,gold,'left',W/2-gap-29)
    relic(p,m.area+1,right,cy,32)
    p.text(relics[m.area],right+22,cy,wide?21:18,mint,'left',W/2-gap*.67-36)
  }else p.text(title,x,Y+35,wide?29:25,gold,'center',W-32)
  if(end){
    p.heading+='。'+ending(m)
    p.text(ending(m),x,Y+(m.area?79:91),wide?21:17,paper,'center',W-31)
    if(m.area===3){
      for(let i=0;i<4;i++){
        const xx=x+(i-1.5)*45
        glow(p,xx,Y+104,16,gold,.43)
        relic(p,i+1,xx,Y+104,23)
      }
    }else if(m.area){
      deliverySeal(p,x-20,Y+105,12,m.area)
      p.text(cargoCount(m)+'/5',x+14,Y+105,17,mint)
    }
    const ready=m.roster.some(a=>a.form<m.forms&&(!drills[a.id]||!!m.pets.memories[a.id]))
    if(m.area===3){
      launchButton(p,u,L+17,Y+124,W-34,48,true)
    }else p.pill('area-'+(m.area+1),'下一岛 · '+lands[m.area+1].name+'  ›',L+17,Y+124,W-34,48,true,18)
    if(m.area===3&&!u.keepsakes&&!u.trial&&!u.cloud){
      const half=(W-42)/2
      p.pill('harbor','海图',L+17,Y+H-72,half,52,false,16)
      const left=L+25+half,top=Y+H-72+p.button('keepsakes','纪念册',left,Y+H-72,half,52)
      tablet(p,left,top,half,52,'#165572','#0c3048','#74bfce')
      objectArt(p,'album',left+half*.5-36,top+26,30)
      p.text('纪念册 ›',left+half*.5+18,top+26,16,paper)
      return
    }
    const bw=(W-46)/3
    p.pill('harbor','海图',L+17,Y+H-72,bw,52,false,16)
    p.pill(m.area===3?'photo':'shop',m.area===3?'合影':'船饰',L+23+bw,Y+H-72,bw,52,false,16)
    if(m.area===3&&m.canReplay)p.pill('newLap',u.trial||u.cloud?'从头开始':m.lap<(u.furthest??1)?'下一轮':'新一轮',L+29+2*bw,Y+H-72,bw,52,false,15)
    else p.pill('crew',ready?'进化':'伙伴',L+29+2*bw,Y+H-72,bw,52,false,16)
  }else{
    p.text((a!.form===3?'三':'二')+'阶形态    ·    '+trait(a!.id,a!.form),x,Y+80,19,mint,'center',W-30)
    if(m.total<24){
      const path=m.field.find(q=>q.id===a!.id)?.path??nativePath(a!.id)
      const first=firstStrike(path,3)
      p.box(x-129,Y+103,258,41,18,'#082744',path==='guard'?mint:gold)
      p.icon('sword',x-104,Y+123,25,paper)
      p.icon('go',x-76,Y+123,17,mint)
      if(first.shield)artPart(p,'shield',x-49,Y+123,23)
      p.text(first.shield?'挡首浪':'大招就绪',x,Y+123,17,paper)
      for(let i=0;i<2;i++)p.icon('bolt',x+66+i*22,Y+123,24,i<first.energy?gold:'#496584')
    }else p.text(unlocked?'进化纪念  ·  '+finales[Number(a!.id.slice(1))-1]:family(a!.id).trait,x,Y+124,17,white,'center',W-27)
    const bw=(W-48)/2
    p.pill('crew','回到队伍',L+19,Y+H-72,bw,52,false,17)
    p.pill('trySkill','试一招',L+29+bw,Y+H-72,bw,52,true,18)
  }
  top(p,u,art)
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
