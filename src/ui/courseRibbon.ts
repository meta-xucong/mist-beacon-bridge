import {passenger} from './signalArt.ts'
import {routeMark} from './harborLife.ts'
import {pennant,cargo} from './tale.ts'
import type {Frame} from './model.ts'
import {type Paint,gold,ink,paper,white,mint} from './paint.ts'
import {emblem} from './emblem.ts'
import {artPart} from './atelier.ts'
import {age,ease,flare,glow} from './shine.ts'
import {relic} from './tideArt.ts'
import {shipWake} from './coast.ts'
import {surface,sheen,wash,floe} from './shoal.ts'
import {braid} from './rigging.ts'
import {finger} from './pictures.ts'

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
    if(routeMark(u)==='signal')finger(p,x+6,yy+6,t)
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
  const trick=m.tricks[m.player.id]
  if(trick?.relay&&!r.saved){
    p.circle(c-69,y,20,sea,mint,1.5)
    p.sprite(m.player.index,c-69,y+17,36)
    arrow(c-41)
    skill(trick.skill,c-12,true)
  }else if(r.area===1){
    // Only the mirror facing the current ray is a target. The two
    // catches count successes, not two fixed skills to press in order.
    skill(r.lane,c-66,!r.saved,r.saved)
    arrow(c-40,!r.saved)
    for(let k=0;k<2;k++){
      const q=c-16+19*k,on=r.rays>k||b.boats===2
      p.circle(q,y,8,ink,on?mint:paper,2)
      if(on)p.icon('check',q,y,14,mint)
    }
  }else if(r.area===2){
    for(let k=0;k<2;k++){
      const q=c-79+23*k
      p.circle(q,y,11,r.heat>k?'#99391a':ink,r.heat>k?gold:dim)
      if(r.heat>k)artPart(p,'flame',q,y-2,20,25+Math.sin(4*t)*2)
    }
    arrow(c-37)
    skill(r.guide,c-9,true)
  }else{
    if(b.coast&&r.stored){
      artPart(p,'beacon',c-65,y,32)
      arrow(c-40)
      skill('light',c-12,!r.saved,r.saved)
    }else{
    skill(r.wind[0],c-67,!r.span,!!r.span||r.saved)
    arrow(c-40,!!r.span||r.saved)
    skill(r.wind[1],c-12,!!r.span,r.saved)
    }
  }
  if(m.partner){
    const yo=y+p.button('swap-'+m.partner.id,'换上'+m.partner.name,c+13,y-24,48,48)
    p.circle(c+37,yo,21,sea,gold,1.5);p.sprite(m.partner.index,c+37,yo+18,36)
    p.icon('swap',c+53,yo+13,16,mint)
    if(!u.gated&&!r.saved&&demonstrating(u))finger(p,c+42,yo+2,t)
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
    pennant(p,q+1,y-17,.65,!!k,t)
    p.line([q-13,y+13,q-7,y+11,q,y+14,q+7,y+11,q+13,y+13],lit?mint:dim,1.7)
  }
}

export function channelHeight(u:Frame,h:number){
  const m=u.model
  return m.route&&!m.task&&m.phase==='choose'?Math.min(92,Math.max(54,Math.round(h*.185))):0
}

export function demonstrating(u:Frame){
  const m=u.model
  return !!u.compass||m.index===0&&m.cleared===0&&m.round===1
}

// A waterline below both health bars. Progress is reconstructed from the committed moves.
export function routeWater(p:Paint,u:Frame,w:number,top:number,H:number,now:number,boat:typeof import('./escort.ts').launchBoat){
  const m=u.model,r=m.route!,t=p.time,c=p.c
  const tone=r.area===2?'#ffb153':r.area===3?'#c7b5ff':mint
  const width=Math.min(600,w-56),x=(w-52)/2,s=Math.min(H/75,width/300,1.25)
  const y=top+H*.74,span=width*.35
  const ready=r.saved,step=ready?2:r.area===1?Math.min(1,r.rays):r.area===2?r.heat/2:r.span
  const travel=ease(age(u,u.fx?.type??'',420,now))
  const left=x-span+step*span*.61-(step?12*(1-travel)*s:0),right=x+span
  const mark=r.guide==='guard'?1:r.guide==='burst'?2:0
  c.save();c.beginPath();c.rect(0,top,w,H);c.clip()
  p.box(0,top,w,H,0,p.grad(top,H,'#0a283e',r.area===2?'#66404b':r.area===3?'#393367':'#125568','#0b233d'))
  surface(p,w,y+4*s,top+H,r.area,true)
  if(!ready){
    const a=x+span*(step?.19:.08)
    if(r.area===1){
      // Two facets send the reflected ray to two catches on the tow line.
      for(const k of [-1,1]){
        const q=a+span*.32*k,lit=(mark===1?1:-1)===k
        const z=y-30*s
        p.line([right-14*s,y-16*s,q,z,left+14*s,y+(k*5-7)*s],lit?'#95ffff':'#79d5ed58',lit?2.5:1.2)
        p.line([q-10*s,z-10*k*s,q+10*s,z+10*k*s],ink,9*s)
        p.line([q-10*s,z-10*k*s,q+10*s,z+10*k*s],lit?paper:'#8cacd4',5*s)
        if(lit){glow(p,q,z,23*s,mint,.87);flare(p,q,z,8*s,paper)}
        const caught=r.rays>Number(k>0)
        p.circle(left+22*s,y+(k*6-7)*s,4*s,caught?mint:ink,paper,1.5)
      }
    }else if(r.area===2){
      // A single thaw for a stored spark. Two adjacent slabs on the unsignalled route.
      const pair=r.armored&&!r.stored||r.heat===2
      const n=pair?2:1,base=x+span*.13
      const aim=Math.min(r.heat,n)
      const gap=Math.min(span*.24,24*s)
      if(pair)p.line([base-gap,y+9*s,base+gap,y+9*s],r.heat?gold:'#9bdff7',3*s)
      for(let k=0;k<n;k++){
        const q=base+(pair?2*k-1:-1)*gap,v=y+2*s
        if(r.heat>k){
          glow(p,q,v-15*s,29*s,'#ff5412',.86)
          artPart(p,'flame',q,v-17*s,30*s,(36+4*Math.sin(t*5))*s)
          p.line([q-11*s,v+2*s,q+11*s,v+2*s],gold,2)
          p.icon('check',q,v-11*s,17*s,white)
        }else{
          floe(p,q,v,s*.96,k?1:-1)
          if(k===aim){
            const cy=v-21*s
            glow(p,q,cy,28*s,'#99efff',.75)
            p.circle(q,cy,16*s,ink,gold,2*s)
            emblem(p,m.player.id,0,q,cy+13*s,28*s)
          }
        }
      }
      if(!pair&&r.heat){
        p.circle(base+gap,y-14*s,17*s,ink,mint,2*s)
        emblem(p,m.player.id,1,base+gap,y,29*s)
      }
    }else{
      for(let j=0;j<3;j++){
        const shift=(Math.sin(t*2+j)+1)*6*s
        const q=left+25*s+shift,v=y-(9+j*10)*s
        const end=right-30*s+shift-j*4
        p.line([q,v,end-12,v,end-7,v-3,end-9,v-6],j===1?paper:'#acb9ff',1.8)
      }
      for(let k=0;k<2;k++)p.star(x+(k?1:-1)*span*.35,y+2*s,8*s,k<r.span?gold:'#846aa5')
    }
    if(r.area!==2){
      p.circle(a,y-11*s,16*s,ink,tone,2)
      emblem(p,m.player.id,mark,a,y+2*s,27*s)
    }
  }else{
    braid(p,left+12*s,y,right-13*s,y,6,true,t)
    const q=(left+right)*.5
    glow(p,q,y-20*s,29*s,mint,.82)
    p.icon('check',q,y-20*s,26*s,mint)
    if(m.sea?.beacon)p.star(q,y-37*s,8*s,gold)
  }
  for(const [i,q] of [left,right].entries()){
    const bob=Math.sin(t*3+i)*1.5*s
    const line=y+5*s+bob,size=s*(i?1:.9),tilt=!ready&&!i?-.13:.02*bob
    shipWake(p,q,line,45*s,t,ready?.85:.28)
    sheen(p,q,line,48*size,tilt)
    boat(p,q,y+bob,size,tilt,!i,ready||i?1:.52+.2*step)
    if(!i){
      // Tie the same cargo silhouette to the real hull at every stage.
      const radius=Math.min(17,15*s,H*.205)
      const ax=Math.max(radius+2,q-18*s),ay=y-13*s+bob
      p.circle(ax,ay,radius,'#09273a',ready?mint:'#e3bf82',1.4)
      cargo(p,r.area,ax,ay,radius*1.65)
    }
    else passenger(p,q,y+bob,.65*s)
    wash(p,q,line,48*size)
  }
  const q=w-28
  if(ready){
    glow(p,q,top+H/2,21,mint)
    p.icon('ship',q,top+H/2,30,mint)
    p.icon('check',q+10,top+H/2+10,19,white)
  }else{
    const v=top+H/2+p.button('compass','重播航道示范',q-24,top+(H-48)/2,48,48)
    p.circle(q,v,20,u.compass?'#146a67':ink,u.compass?gold:mint,2)
    p.text('?',q,v,24,paper)
  }
  c.restore()
}
