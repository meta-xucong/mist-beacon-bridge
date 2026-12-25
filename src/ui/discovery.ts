import {panel,artPart} from './atelier.ts'
import {type Frame,person} from './model.ts'
import {Paint,ink,gold,white,mint,paper,clamp,tau} from './paint.ts'
import {mark} from './locks.ts'
import {glow,ring,ease,corona,flare,celebration,islandLight} from './shine.ts'

export function adorn(p:Paint,u:Frame,id:string,x:number,y:number,size:number){
  if(!u.model.rare.includes(id))return
  const accent=id==='F05'?'#7efff2':id==='F08'?'#ff9941':'#cdadff'
  const c=p.c
  c.save();c.translate(x,y);c.scale(size/110,size/110)
  const art=id==='F05'?'moon':id==='F08'?'flame':'star'
  const tick=u.reduced||u.model.task?0:p.time
  // An orbit beyond the shoulders, leaving eyes and collectible markings clear.
  for(const side of [-1,1]){
    const ax=side*(47+3*Math.sin(tick*2+side)),ay=-54+7*Math.cos(tick*2+side)
    glow(p,ax,ay,16,accent,.7)
    if(id==='F05'){
      artPart(p,'bubble',ax,ay,22)
      ring(p,ax,ay,13,accent,1,.43,tick,3.8)
    }else if(id==='F08'){
      artPart(p,'fire',ax,ay,22)
      for(let j=0;j<3;j++)p.star(ax+side*5*Math.sin(tick+j),ay-((tick*.7+j/3)%1)*23,2.5,gold)
    }else{
      const dy=5*Math.sin(3*tick)
      p.line([ax,ay,side*34,-72+dy,side*20,-78],accent,1.5)
      flare(p,side*34,-72+dy,3,paper);artPart(p,'star',ax,ay,17)
    }
  }
  const top=-97+2*Math.cos(2*tick)
  glow(p,0,top,23,accent)
  artPart(p,art,0,top,art==='flame'?17:23)
  c.restore()
}
export function trailOnMap(p:Paint,u:Frame,w:number,y:number,h:number,t:number){
  const m=u.model,a=m.habitat
  if(!a||m.suspended||m.screen!=='map')return
  const done=m.rare.includes(a.family),x=w*.868,cy=y+h*.63,s=person(a.family,1)
  const k=p.button('visitTrail',a.name+' · '+s.name,x-27,cy-27,54,54)
  for(let i=0;i<4;i++){
    const xx=x-35-i*12,yy=cy+14+Math.sin(t*2+i)*4+i*7
    if(!done){
      const art=a.family==='F05'?'bubble':a.family==='F08'?'flame':'star'
      artPart(p,art,xx,yy,13-i*1.65)
      flare(p,xx+3,yy-4,3-i*.45,gold)
    }
  }
  corona(p,x,cy+k,27,t,islandLight[m.area],!done)
  p.circle(x,cy+k,25,ink,done?mint:gold,2)
  p.sprite(s.index,x,cy+21+k,46)
  if(done)adorn(p,u,a.family,x,cy+21+k,46)
  else{
    p.circle(x+17,cy-19,11,ink,gold)
    mark(p,a.path[a.found.length],x+17,cy-19,8,gold)
  }
}
export function discovery(p:Paint,u:Frame,w:number,h:number){
  const a=u.model.habitat!
  const t=p.time,c=w/2,y=h/2,W=Math.min(430,w-22),n=a.found.length,done=a.found===a.path
  const animal=person(a.family,1),col=islandLight[u.model.area],top=y-222
  const voice=u.reduced?0:Math.sin(t*3)*4
  const title=done?a.name+' · '+animal.name:''
  p.heading=title||'寻找'+animal.name
  panel(p,c-W/2,top,W,444)
  for(let j=0;j<16;j++){
    const angle=t*.11+tau*j/16
    p.star(c+W*.39*Math.cos(angle),y-56+Math.sin(angle)*103,2+j%4,j%2?col:paper)
  }
  const called=done&&!u.reduced&&u.fx?.type==='trace'?ease((p.time*1000-u.fx.start)/940):1
  const bob=y+13+voice-18*Math.sin(called*Math.PI),base=y-48
  corona(p,c,base,W*.259,t,col,done)
  const tone=a.family==='F05'?'bubble':a.family==='F08'?'flame':'star'
  for(let i=0;i<9;i++){
    const q=(t*.27+i*.3751)%1,angle=i*tau/9+t*.34
    const r=W*.32+21*(1-called)
    const xx=c+Math.cos(angle)*r,yy=base+Math.sin(angle)*93
    p.c.save();p.c.globalAlpha*=Math.sin(q*Math.PI)*.87
    artPart(p,tone,xx,yy,13+6*Math.sin(t+i));p.c.restore()
  }
  p.c.globalAlpha=done?.42+.58*called:.32+n*.18
  p.sprite(animal.index,c,bob,136)
  p.c.globalAlpha=1
  if(done){
    adorn(p,u,a.family,c,bob,136)
    p.text(title,c,top+39,24,paper)
    if(!u.reduced&&u.demoAt)celebration(p,w,h*.64,(p.time*1000-u.demoAt)/1200,col,true)
    for(let i=-1;i<=1;i++)p.star(c+44*i,y+78-Math.abs(i)*10,17,gold)
  }else{
    const dx=Math.min(60,(W-36)/a.path.length)
    for(const [i,key] of [...a.path].entries()){
      const x=c+(i-(a.path.length-1)*.5)*dx
      if(i>0)p.line([x-dx+19,top+40,x-19,top+40],i<=n?mint:'#72a2bd',3)
      p.circle(x,top+40,20,i<n?'#145d57':ink,i===n?gold:mint,2)
      if(i<n)p.icon('check',x,top+40,25,mint)
      else mark(p,key,x,top+40,13,i===n?gold:'#7196ac')
      if(i===n)p.line([x-6,top+65,x+6,top+65,x,top+71],gold,0,true)
    }
    const gap=Math.min(97,(W-19)/3)
    for(const [i,key] of [...a.keys].entries()){
      const x=c+(i-1)*gap,dy=y+88+p.button('trace-'+key,key,x-35,y+53,70,70)
      const right=!!u.missed&&a.path[n]===key,bad=u.missed===key
      if(right)glow(p,x,dy,46,gold)
      p.circle(x,dy,32,bad?'#863c42':'#172844',bad?'#ffad8a':right?gold:col,3)
      mark(p,key,x,dy,20,paper)
      if(bad)p.icon('exit',x+20,dy-22,19,'#ff927b')
    }
  }
  p.pill('back',done?'带回港口':'返回',c-W*.38,y+150,W*.76,51,done)
}
