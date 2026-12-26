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
  const wide=w>=835,side=wide?clamp(w*.314,320,385):0
  const width=w-side,top=h-216-(spread?59:0),end=wide?h:top
  const stretch=Math.max(0,end-309)
  const size=wide?1.57:1+Math.min(.24,stretch/850)
  const crystalY=wide?h*.57:232+stretch*.49
  const sail=wide?h*.282:131+stretch*.24
  const pad=wide?32:11
  const below=end-crystalY-size*66
  return {wide,width,side,end,sail,crystalY,size,below,l:pad,b:width-2*pad,c:width/2,
    dock:wide?width+18:12,dockW:wide?side-36:w-24,top}
}
type Plan=ReturnType<typeof stagePlan>
const seas=[0,1,2,3,0,0,1,2,3,1,3]
const colors=['#75f3c0','#86dfff','#ffaf59','#d6b1ff']
const scene=[4,5,7,10,11,4,5,7,10,5,11]
export function horizon(p:Paint,s:Plan,b:SeaBoard,h:number){
  const {width:w,end,wide,c,side}=s,t=p.time,i=b.i,k=seas[i],boss=isBossPort(i)
  const ctx=p.c,col=colors[k],storm=boss&&b.wave
  ctx.save();ctx.beginPath();ctx.rect(0,0,w,end);ctx.clip()
  backdrop(p,scene[i],w,end,.5)
  p.box(0,0,w,end,0,p.grad(0,end,'#001631ef',storm?'#460c62a8':'#08253b2b','#06396b60','#062953be','#032239f5'))
  const seaY=s.sail+25
  p.box(0,seaY,w,end-seaY,0,p.grad(seaY,end-seaY,'#00507a05','#00375859','#092d49ab'))
  for(let n=0;n<(p.lean?11:27);n++){
    const x=w*((n*.382+.072)%1),z=(n*.637+.025)%1
    const yy=seaY+(end-seaY)*z+Math.sin(t*2+n)*4
    p.line([x-18,yy,x,yy-2,x+7,yy],n%2?'#76fffa57':'#ffedb448',1.6)
    if(n%3===0)flare(p,x,yy,3,col)
  }
  if(!boss){
    if(k===1){
      for(const d of [-1,1]){
        const xx=c+d*w*.33,y=s.sail-7+Math.sin(t*2+d)*4
        p.line([c,s.sail,xx,y,xx-d*w*.15,seaY+33],'#89ffffad',2)
        souvenir(p,'mirror',xx,y,wide?56:36)
        flare(p,xx+d*9,y-14,7,white)
      }
    }else if(k===2){
      for(const d of [-1,1]){
        const x=c+w*.34*d
        glow(p,x,s.sail,54,col,.63)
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
  }else deckSkin(p,0,end,w,h-end)
}
export function navigation(p:Paint,b:SeaBoard,w:number,wide:boolean){
  const y=29
  p.heading=havens[b.i]
  p.text(havens[b.i],w/2,y,wide?28:21,gold,'center',w-120,900,ink)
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
    const x=xs[j],ax=c+(j-1)*23*r,ay=sail+13*r,ey=y-23*r
    const at=(u:number)=>[ax+(x-ax)*u,ay+(ey-ay)*u+Math.sin(u*Math.PI)*(j===1?0:10*r)]
    const path=Array.from({length:13},(_,i)=>at(i/12)).flat()
    p.line(path,'#092035',8*r);p.line(path,'#855132',5.4*r)
    p.line(path,j===hot?'#ffeead':'#e1a34e',2.7*r)
    const n=Math.max(3,Math.round(Math.hypot(x-ax,ey-ay)/(10*r)))
    for(let k=1;k<n;k++){
      const [a,v]=at(k/n)
      p.line([a-r*1.8,v-r*2,a+r*1.8,v+r*2],'#854d23',1.6)
    }
    if(j===hot){
      const [a,v]=at((t*1.29)%1)
      flare(p,a,v,7*r,white)
    }
    p.circle(x,ey,8*r,ink,gold,2.5)
  }
}

export function onDeck(p:Paint,u:Frame,s:Plan,chosen:Frame['model']['player'],b:SeaBoard,xs:number[],cast:ReturnType<typeof lastCast>,q:number){
  const {c,wide,below,end,width,crystalY}=s,t=p.time,k=seas[b.i]
  const tiny=below<54
  const size=wide?157:clamp(below*.82,42,115)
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
