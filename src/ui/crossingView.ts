import type {Frame} from './model.ts'
import {boats,mistLeft,fullMist,strokesToWave} from './mist.ts'
import {artPart} from './atelier.ts'
import {type Paint,ink,gold,mint,white,paper} from './paint.ts'
import {flare,glow,unit} from './shine.ts'
import {breaker,cloud} from './weather.ts'
import {cabin,crestWave} from './rigging.ts'
import {paddle} from './pictures.ts'
import {emblem} from './emblem.ts'

export function itinerary(p:Paint,x:number,y:number,width:number,phase:number,t:number){
  const d=width*.365,r=width*.127
  for(let j=0;j<3;j++){
    const X=x+(j-1)*d,live=j===phase,lit=j<phase
    if(j>0)p.icon('go',X-d*.5,y,r*.61,phase>=j?mint:'#9db6c8')
    if(live)glow(p,X,y,r*1.86,gold,.31)
    p.circle(X,y,r,lit?'#085045':live?'#125b75':ink,lit?mint:live?gold:'#6e8e9e',live?2.2:1)
    p.c.save()
    if(phase>=0&&j>phase)p.c.globalAlpha*=.58
    artPart(p,(['anchor','boat','bridge'] as const)[j],X,y,r*(j===0?1.12:1.65))
    p.c.restore()
    if(lit){
      p.circle(X+r*.65,y+r*.48,r*.49,'#075651',mint)
      p.icon('check',X+r*.65,y+r*.48,r*.73,white)
    }
    if(live)flare(p,X+r*.54,y-r*.72,3+Math.sin(t*4),gold)
  }
}
export function mistGauge(p:Paint,u:Frame,x:number,y:number,w:number,h:number){
  const m=u.model,r=m.reef!,left=x-w*.5,f=h<60?14:17
  const value=mistLeft(m),line=y+h*.34
  if(!value){
    p.icon('check',x-40,line,f*1.48,mint)
    p.text(boats(r.current!)===2?'两船到港':'主船到港',x+9,line,f,mint)
    p.text('吊桥落稳',x,y+h*.74,f,paper)
    return
  }
  cloud(p,left+16,line,10)
  const explain=m.phase==='choose'&&!m.task&&u.panel==='play'
  p.text(w<164?'迷雾':'桥上浓雾',left+29,line,f,white,'left',w-(explain?106:83))
  if(explain){
    const x0=left+w-70
    const off=p.button('help','桥上浓雾，查看过桥图解',left,y,w,h)
    p.circle(x0,line+off,9,'#252253',gold,1.3)
    p.text('?',x0,line+off,14,gold)
  }
  p.text(value+'/'+fullMist,left+w-9,line,f,'#ffe894','right',50)
  const pitch=(w-18)/fullMist
  const age=p.time*1000-(u.fx?.start??0)
  const hit=!u.reduced&&age>=0&&age<470?(u.motion?.damage??u.fx?.amount??0):0
  for(let i=0;i<fullMist;i++){
    const on=i<value,bx=left+9+i*pitch,by=y+h*.61
    p.box(bx,by,pitch-1.6,11,2,on?p.grad(by,11,'#f8e9ff','#c38df8','#7948db'):'#110f2b',on?'#cf94fa':'#6b6496',.65)
    if(hit&&i>=value&&i<value+hit){
      const k=unit(age/470)
      p.c.save();p.c.globalAlpha*=1-k
      p.box(bx,by,pitch-1.6,11,2,gold)
      flare(p,bx+pitch/2,by+5-13*k,6,gold);p.c.restore()
    }
    if(i===3||i===7)p.line([bx-1,by-2,bx-1,by+13],gold,1.8)
  }
}

// Reuse the actual harbour, wave, shield and ship artwork. The chart is
// read-only. Only the return button can switch on the one-move pointer.
export function crossingChart(p:Paint,u:Frame,l:number,top:number,w:number){
  const m=u.model,r=m.reef!,z=r.current!,x=l+w/2
  const half=(w-8)/2,slot=(i:number)=>l+half/2+i*(half+8)
  const arrow=(x:number,y:number)=>p.icon('go',x,y,16,paper)
  const card=(x:number,y:number,b:number,h:number,on:boolean)=>{
    p.box(x-b/2,y-h/2,b,h,12,on?'#154f60':'#09253d',on?gold:'#34627a',on?2:1)
  }
  const fork=r.object==='ferry'&&!z.route
  const skill=!!r.left&&!r.ready&&!fork,wait=strokesToWave(m)
  itinerary(p,x-32,top+26,160,r.done,0)
  arrow(x+59,top+26)
  cloud(p,x+86,top+26,14);p.text('0',x+110,top+26,20,mint)
  const Y=top+89
  card(x,Y,w,56,!r.left&&!r.ready)
  cabin(p,x-93,Y+4,.69,false,0)
  arrow(x-57,Y)
  p.icon('book',x-23,Y,29,white)
  p.circle(x-10,Y+9,10,'#117965',mint);p.icon('check',x-10,Y+9,14,white)
  arrow(x+16,Y)
  for(const k of [0,1])paddle(p,x+51+k*34,Y,true,1.04)
  for(const i of [0,1]){
    const cx=slot(i),cy=top+153
    card(cx,cy,half,56,skill&&Number(r.heavy)===i)
    if(i)breaker(p,cx-36,cy,21,0)
    else if(z.drift)artPart(p,'cord',cx-34,cy,36)
    else if(wait)for(let k=0;k<wait;k++)paddle(p,cx-26-k*16,cy,true,.74)
    else crestWave(p,cx-35,cy+5,27,.18)
    arrow(cx,cy)
    if(!i&&z.drift)artPart(p,'boat',cx+34,cy,41)
    else if(!i&&wait)breaker(p,cx+34,cy,21,0)
    else emblem(p,m.player.id,i,cx+34,cy+20,40)
    const sy=top+232
    card(cx,sy,half,84,z.route===(i?'fast':'escort'))
    if(!i)artPart(p,'boat',cx-26,sy-4,34)
    else for(let j=0;j<3;j++)p.line([cx-39+j*4,sy-16+j*6,cx-21+j*3,sy-16+j*6],gold,1.5)
    artPart(p,'boat',cx+13,sy-9,53)
    p.text(i?'抢渡':'护送',cx-29,sy+25,15,paper)
    cloud(p,cx+10,sy+25,10)
    p.text(i?'−2':'−1',cx+35,sy+25,15,white)
  }
}
