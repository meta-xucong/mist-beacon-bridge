import type {Frame} from './model.ts'
import {type Paint,gold,ink,paper,white,mint} from './paint.ts'
import {emblem} from './emblem.ts'
import {artPart} from './atelier.ts'
import {flare,glow} from './shine.ts'
import {relic} from './tideArt.ts'

// The same two emblems mark the route and the actual skill buttons below it.
export function courseRibbon(p:Paint,u:Frame,c:number,y:number){
  const m=u.model,r=m.route!,b=m.sea!,t=p.time
  const hot='#ffa15a',sea='#153951',dim='#7395ac',tone=r.area===2?hot:r.area===3?gold:mint
  const x=c-118
  const skill=(s:string,q:number,lit:boolean,done=false)=>{
    p.circle(q,y,19,lit?'#126271':sea,done?mint:lit?tone:dim,lit?2:1)
    emblem(p,m.player.id,s==='light'?0:s==='guard'?1:2,q,y+15,31)
    if(done){p.circle(q+12,y+10,8,ink);p.icon('check',q+12,y+10,15,mint)}
    if(lit&&!done&&r.level<=2)flare(p,q+14,y-12,6+2*Math.sin(t*4),white)
  }
  const arrow=(q:number,lit=true)=>p.icon('go',q,y,16,lit?tone:dim)
  if(r.area===1||r.area===2||b.coast){
    const id=r.area===1?'拨镜，切换光路':r.area===2?'留火，保住第二条船':'点灯，轻击护航'
    const yy=y+(b.available?p.button('signal',id,x-25,y-25,50,50):0)
    p.circle(x,yy,22,b.used?'#0b574e':b.available?'#255878':'#0f2c42',b.available?gold:dim,2)
    relic(p,r.area===1?2:r.area===2?3:4,x,yy,31)
    if(b.used){p.circle(x+14,y+14,9,ink);p.icon('check',x+14,y+14,16,mint)}
    else if(!b.available)p.icon('lock',x+12,y+11,16,paper)
    else if(r.area===1){
      p.icon('swap',x+12,yy+11,18,paper)
    }
  }else{
    const d=r.wind[0]==='guard'?-1:1
    for(let j=-1;j<=1;j++){
      const a=x+d*(2*Math.sin(t*2+j)+6)
      p.line([a-d*17,y+j*8,a+d*3,y+j*8,a+d*8,y+j*8-3],j?tone:paper,2.5)
    }
  }
  if(r.area===1){
    const a=r.lane==='light'?c-67:c-12
    for(const q of [c-67,c-12])p.line([q-9,y+22,q+9,y+22],q===a?tone:dim,2.4)
    skill('light',c-67,r.lane==='light')
    skill('guard',c-12,r.lane==='guard')
    for(let k=0;k<2;k++)p.circle(c-44+10*k,y+19,3.6,r.rays>k||b.boats===2?gold:ink,paper)
  }else if(r.area===2){
    for(let k=0;k<2;k++){
      const q=c-79+23*k
      p.circle(q,y,11,r.heat>k?'#99391a':ink,r.heat>k?gold:dim)
      if(r.heat>k)artPart(p,'flame',q,y-2,20,25+Math.sin(4*t)*2)
    }
    arrow(c-37)
    skill(r.guide,c-9,true)
  }else{
    skill(r.wind[0],c-67,!r.span,!!r.span||r.saved)
    arrow(c-40,!!r.span||r.saved)
    skill(r.wind[1],c-12,!!r.span,r.saved)
  }
  if(m.partner){
    const yo=y+p.button('swap-'+m.partner.id,'换上'+m.partner.name,c+13,y-24,48,48)
    p.circle(c+37,yo,21,sea,gold,1.5);p.sprite(m.partner.index,c+37,yo+18,36)
    p.icon('swap',c+53,yo+13,16,mint)
  }else{
    arrow(c+33)
    if(b.beacon)p.star(c+57,y,10,gold)
  }
  for(let k=0;k<2;k++){
    const q=c+83+k*35,lit=!k||b.boats===2
    if(lit){glow(p,q,y+1,20,tone,.56);artPart(p,'boat',q,y-1+Math.sin(t*2+k),36)}
    else{
      p.icon('ship',q,y,25,dim)
      if(r.armored&&!r.stored){
        p.circle(q+8,y-9,10,ink,hot,1.4)
        p.icon('lock',q+8,y-9,14,gold)
      }
    }
    p.line([q-13,y+13,q-7,y+11,q,y+14,q+7,y+11,q+13,y+13],lit?mint:dim,1.7)
  }
}

// The signal hangs in the water alongside the two actual boats.
export function routeWater(p:Paint,u:Frame,w:number,h:number){
  const m=u.model,r=m.route
  if(!r||m.task||m.phase!=='choose'||h<333)return
  const x=w/2,y=h-30,t=p.time,d=r.guide==='guard'?1:-1
  const width=Math.min(133,w*.36)
  if(r.area===1){
    const q=x+d*width*.76
    for(const side of [-1,1]){
      const a=x+side*width*.76,lit=d===side
      p.line([x-12,y-14,a,y-28,x+21,y+2],lit?'#7bfff6':'#85dcca55',lit?3:1.6)
      p.line([a-6,y-37,a+6,y-19],paper,4)
    }
    glow(p,q,y-28,35,mint,.8)
    flare(p,q,y-28,9+Math.sin(t*3)*3,paper)
  }else if(r.area===2){
    if(r.armored&&!r.stored&&!r.saved){
      p.circle(x+20,y-7,13,'#361e29',gold,2)
      p.icon('lock',x+20,y-7,17,'#ffe096')
    }
    for(const side of [-1,1]){
      const a=x+side*65,on=r.heat>Number(side>0)
      p.line([a-10,y+1,a+10,y+1,a+5,y+8,a-5,y+8],gold,1,true)
      if(on){glow(p,a,y-12,31,'#ff7a34',.9);artPart(p,'flame',a,y-13,24,28+4*Math.sin(t*5))}
      else p.circle(a,y-2,4,'#785960',paper)
    }
  }else{
    for(let k=0;k<3;k++){
      const a=x+d*(52+k*23+6*Math.sin(t*3-k))
      p.line([a-9*d,y-13,a+3*d,y-5,a-9*d,y+3],k?gold:paper,3)
    }
    for(let j=0;j<2;j++)p.star(x-d*(62+26*j),y-6,10,j<r.span||r.saved?gold:paper)
  }
}
