import {glacier} from './voyageArt.ts'
import {surface} from './shoal.ts'
import {type Paint,ink,paper,mint,gold,white,clamp} from './paint.ts'
import {artPart,deckSkin,medallion,panel} from './atelier.ts'
import {crestWave} from './rigging.ts'
import {flare,glow,ring,stream,unit} from './shine.ts'
import {backdrop} from './harbor.ts'
import {isBossPort,havens,affinity,type SeaBoard} from '../domain/homeward.ts'
import {dyes} from './tideFeedback.ts'
import type {Frame} from './model.ts'
import type {lastCast} from './portGuide.ts'
import {souvenir} from './leafFriend.ts'

export function stagePlan(w:number,h:number,spread:boolean){
  // Gameplay touches stay in the original logical canvas. No CSS scaling of hit boxes.
  const split=h<530&&w>=640
  const wide=!split&&w>=835,side=split?clamp(w*.45,320,446):wide?clamp(w*.314,320,385):0
  const width=w-side,top=h-216-(split?5:spread?59:0),end=side?h:top
  const stretch=Math.max(0,end-309)
  // Keep a full, separate relay row between the crystal touch zones and the gear.
  const size=wide?1.57:Math.min(.92+stretch/420,1+Math.min(.24,stretch/850))
  const crystalY=wide?h*.57:Math.min(232+stretch*.49,end-size*66-51)
  const sail=wide?h*.282:Math.min(131+stretch*.24,crystalY-88)
  const pad=wide?32:11
  const below=end-crystalY-size*66
  return {wide,split,width,side,end,sail,crystalY,size,below,l:pad,b:width-2*pad,c:width/2,
    dock:side?width+18:12,dockW:side?side-36:w-24,top}
}
type Plan=ReturnType<typeof stagePlan>
const seas=[0,1,2,3,0,0,1,2,3,1,3]
const colors=['#75f3c0','#86dfff','#ffaf59','#d6b1ff']
const scene=[4,5,7,10,11,4,5,-2,10,5,11]
export function horizon(p:Paint,s:Plan,b:SeaBoard,h:number){
  const {width:w,end,wide,c,side}=s,t=p.time,i=b.i,k=seas[i],boss=isBossPort(i)
  const ctx=p.c,storm=boss&&b.wave
  ctx.save();ctx.beginPath();ctx.rect(0,0,w,end);ctx.clip()
  backdrop(p,scene[i],w,end,.5)
  p.box(0,0,w,end,0,p.grad(0,end,'#001631ef',storm?'#460c62a8':'#08253b2b','#06396b60','#062953be','#032239f5'))
  const seaY=s.sail+31*s.size
  surface(p,w,seaY,end,k)
  // A reflected band of the actual harbour replaces the masonry below the waterline.
  if(!p.lean&&!boss){
    const horizon=seaY-9
    const depth=Math.min(horizon*.72,(end-horizon)*.62)
    for(let j=0;j<15;j++){
      const z=j/15
      ctx.save();ctx.beginPath();ctx.rect(0,horizon+depth*z,w,depth/15+.5);ctx.clip()
      ctx.translate(w*.017*Math.sin(j*3+t*2),horizon);ctx.scale(1,-.78);ctx.translate(0,-horizon)
      ctx.globalAlpha*=.37*(1-z)
      backdrop(p,scene[i],w,end,.5)
      ctx.restore()
    }
  }
  if(!boss){
    if(k===1){
      for(const d of [-1,1]){
        const xx=c+d*w*.33,y=s.sail-7+Math.sin(t*2+d)*4
        p.line([c,s.sail,xx,y,xx-d*w*.15,seaY+33],'#89ffffad',2)
        souvenir(p,'mirror',xx,y,wide?56:36)
        flare(p,xx+d*9,y-14,7,white)
      }
    }else if(i===7){
      p.box(0,0,w,seaY,0,p.grad(0,seaY,'#051c34c0','#24669485','#8fdbf952'))
      for(const d of [-1,1]){
        const base=c+w*.344*d
        for(const side of [-1,1])glacier(p,base+side*w*.054,seaY-2,(side===d?62:39)*s.size,false,t,.13*side)
      }
      for(let j=0;j<(p.lean?12:32);j++){
        const z=(j*.173+t*(.54+(j%5)*.085))%1
        const x=((j*.618+.14-.14*z)%1)*w,y=seaY*z
        p.line([x+4,y-11,x,y],'#bcf2ff98',1.3)
        if(j%4===0)p.line([x+1,y-6,x-3,y,x-1,y+5,x+3,y],white,1,true)
      }
    }else if(k===2){
      for(const d of [-1,1]){
        const x=c+w*.34*d
        glow(p,x,s.sail,54,colors[k],.63)
        artPart(p,'fire',x,s.sail,wide?65:40)
        for(let a=0;a<4;a++){
          const z=(a*1.3+t*.8)%1
          p.circle(x+14*Math.sin(z*7+a),s.sail-21-z*33,2*(1-z),gold)
        }
      }
    }else if(k===3){
      for(const d of [-1,1]){
        for(let j=1;j<=4;j++){
          const xx=c+w*.09*d*j,yy=s.sail-13+Math.sin(j*4+d)*17
          if(j>1)p.line([xx,yy,xx-d*w*.09,s.sail-13+Math.sin((j-1)*4+d)*17],'#ffe3a790',1.6)
          flare(p,xx,yy,7+2*Math.sin(t*3+j),gold)
        }
      }
    }else for(const d of [-1,1])artPart(p,'leaf',c+w*.34*d,s.sail+Math.sin(t*2)*6,wide?47:31)
  }
  ctx.restore()
  // Horizon, hero, crystals and deck share one frame on both layouts.
  if(side){
    p.box(w,0,side,h,0,p.grad(0,h,'#0b3b51','#12365a','#031e38'))
    panel(p,w+1,3,side-2,h-12)
    p.line([w-1,0,w-1,h],gold,2)
  }else if(end<h)deckSkin(p,0,end,w,h-end)
}
export function navigation(p:Paint,b:SeaBoard,w:number,wide:boolean){
  const y=29
  const waves=isBossPort(b.i)
  p.heading=havens[b.i]+(waves?'，第 '+(b.wave+1)+' 波，共两波':'')
  const n=Math.min(w-120,220)
  const dy=p.button('logPort','听到呼救，查看'+havens[b.i]+'的绳结',w/2-n/2,3,n,46)
  p.box(w/2-n/2,y-21+dy,n,39,17,'#06243ebf','#70b2bf')
  if(waves){
    const at=w/2-n/2+35
    if(!b.friend)crestWave(p,at-19,y+5+dy,15,p.time)
    p.text((b.wave+1)+'/2波',at+(b.friend?16:7),y+dy,14,mint)
  }
  p.text(havens[b.i],w/2+(waves?18:b.friend?0:-11),y+dy,wide?24:19,gold,'center',n-(waves?106:b.friend?77:42),900,ink)
  p.icon('book',w/2+n/2-20,y+dy,20,paper)
  for(const right of [true,false]){
    if(!right&&!b.step)continue
    const x=right?w-31:31,dy=p.button(right?'close':'retryPort',right?'返回':'重新挑战',x-24,5,48,48)
    medallion(p,x,y+dy,19,false)
    p.icon(right?'back':'reset',x,y+dy,21,paper)
  }
}
// A wound line, light travelling down the threatening strand and a steel socket.
export function cables(p:Paint,s:Plan,b:SeaBoard,xs:number[],hot:number){
  const {c,sail,crystalY:y,size:r}=s,t=p.time
  for(let j=0;j<3;j++)if(b.left[j]){
    const x=xs[j],ax=c+(j-1)*23*r,ay=sail+(isBossPort(b.i)?13:26)*r,ey=y-23*r
    const at=(u:number)=>[ax+(x-ax)*u,ay+(ey-ay)*u+Math.sin(u*Math.PI)*(j===1?0:10*r)]
    const path=Array.from({length:13},(_,i)=>at(i/12)).flat()
    if(j===hot)p.line(path,'#fcac444d',16*r)
    p.line(path,'#092035',8*r);p.line(path,'#855132',5.4*r)
    p.line(path,j===hot?'#ffeead':'#e1a34e',2.7*r)
    const n=Math.max(3,Math.round(Math.hypot(x-ax,ey-ay)/(10*r)))
    for(let k=1;k<n;k++){
      const [a,v]=at(k/n)
      p.line([a-r*1.8,v-r*2,a+r*1.8,v+r*2],'#854d23',1.6)
    }
    if(j===hot){
      // A wave runs from the threatened knot towards the hull. The
      // intercept sits on the rope even if motion is switched off.
      const len=Math.hypot(x-ax,ey-ay)
      const [a,v]=at(.78-((t*.85)%1)*.43)
      if(len>78*r){
        const [X,Y]=at(.32)
        const col=b.backwash==='rolling'&&b.step>=3&&b.hearts===3?'#ff9465':mint
        p.c.save();p.c.translate(X,Y);p.c.rotate(Math.atan2(ey-ay,x-ax)-Math.PI*.5)
        for(const d of [0,6])p.line([-8*r,(d+2)*r,0,(d-5)*r,8*r,(d+2)*r],col,2.8*r)
        p.c.restore()
        crestWave(p,a,v,20*r,t)
      }else flare(p,a,v,7*r,white)
    }
    p.circle(x,ey,8*r,ink,gold,2.5)
  }
}

export function onDeck(p:Paint,u:Frame,s:Plan,chosen:Frame['model']['player'],b:SeaBoard,xs:number[],cast:ReturnType<typeof lastCast>,q:number,relayRow=false){
  const {c,wide,below,end,width,crystalY}=s,t=p.time,k=seas[b.i]
  const room=below-(relayRow?46:0)
  const tiny=room<54
  const size=wide?Math.min(157,room-10):clamp(room*.82,42,115)
  const x=tiny?width*.174:c,y=tiny?end+174:end-9
  const action=cast&&q<1,leap=action?Math.sin(q*Math.PI):0
  const lift=size*.14*leap+2*Math.sin(t*2.6)
  if(!tiny){
    const plank=wide?width*.78:Math.min(width*.84,320)
    const deck=y-size*.08
    p.line([x-plank*.5,deck+11,x-plank*.32,deck-9,x+plank*.32,deck-9,x+plank*.5,deck+11],'#713922',1,true)
    artPart(p,'board',x,deck+3,plank,wide?42:28)
    for(const d of [-1,1]){
      const xx=x+plank*.36*d
      artPart(p,'lamp',xx,deck-22,wide?30:19,wide?51:30)
      glow(p,xx,deck-21,wide?39:22,gold,.7)
    }
    glow(p,x,y-size*.48,size*.86,colors[k],.63)
    ring(p,x,y-size*.08,size*.59,colors[k],2,.16)
    p.sprite(chosen.index,x,y-lift,size)
  }
  if(action&&cast){
    const j=cast.j,tx=xs[j],ty=crystalY
    const hue=dyes[affinity(cast.before,j)]
    if(q<.52)stream(p,x,tiny?end:y-size*.48,tx,ty,unit(q/.52),-22,hue,wide?6:4)
    const a=unit((q-.19)/.81)
    const r=Math.sin(a*Math.PI)
    if(!r||p.lean)return
    const ctx=p.c;ctx.save();ctx.globalAlpha*=Math.min(1,(1-a)*2)
    if(k===1)for(const d of [-1,1]){
      const ex=tx+d*57*a,ey=ty-51*a
      p.line([tx,ty,ex,ey,ex-d*21*a,ey-15*r],mint,2.6);flare(p,ex,ey,8*r,white)
    }
    else if(k===2)for(let z=-2;z<=2;z++)artPart(p,'flame',tx+z*a*24,ty-62*a+Math.abs(z)*9,13*r+1)
    else if(k===3)for(let z=0;z<6;z++)flare(p,tx+Math.cos(z*1.047+a)*a*69,ty+Math.sin(z*1.047+a)*a*45,10*r,gold)
    else crestWave(p,tx,ty,86*r,t)
    ctx.restore()
  }
}
