import {type Paint,gold,mint,paper} from './paint.ts'
import {glow,flare,ring} from './shine.ts'
import {artPart} from './atelier.ts'
import {braid} from './rigging.ts'
import type {Frame} from './model.ts'

// The rescued harbour gradually brightens. All the landmarks sit behind the
// actors and are static in reduced motion. No extra hot spots or timers.
export function harbourSky(p:Paint,u:Frame,w:number,h:number,t:number){
  const m=u.model,r=m.reef
  if(!r||m.job||r.night!==undefined||m.area)return
  const c=p.c,i=m.index
  const mist=m.fog/m.stage.initialFog
  if(i===3){
    // Rope end underwater. The float rises with the knot, not the clock.
    const x=w*.11,y=h*(r.done?.26:r.ready?.34:.45)
    c.save();c.globalAlpha*=.76
    braid(p,0,42,x,y,4,!!r.done,t)
    artPart(p,'ring',x,y,23)
    for(let n=0;n<9;n++){
      const f=(n*.371+t*.16)%1,d=x+9*Math.sin(f*8+n)
      p.circle(d,y-f*y,2+n%4,'#66fff934','#ceffffaf',1)
    }
    c.restore()
    return
  }
  const storm=i===0,weight=storm?.75+.25*mist:i===1?.54:i===2?.30:i===4?.36:.20
  const night=storm||i===1
  c.save()
  c.globalAlpha*=weight
  p.box(0,0,w,h,0,p.grad(0,h,...night?['#06132afd','#0b2449e8','#0b3965a8','#032547a8']:['#341f54ac','#ed995585','#0637529d']))
  if(night){
    for(let n=0;n<9;n++){
      const x=w*(n-.6+.15*Math.cos(t*.13+n))*.15
      glow(p,x,h*(.08+.08*Math.sin(n*3)),Math.min(w*.47,h*.42),'#182447',.75)
    }
    glow(p,w*.36,h*.4,w*.25,'#78c9fa',.35)
    for(let j=0;j<Math.floor(w*(storm?.13:.054));j++){
      const v=(j*.383+t*(.85+j%4*.12))%1
      const x=w*((j*.817+1-.18*v)%1),y=h*v
      p.line([x+3,y-9-j%6,x,y],j%3?'#b6ddf133':'#d7ffff6a',1.1)
      if(v>.79)ring(p,x,y,2+9*(v-.79)*4,'#a5eeff55',.9,.23)
    }
  }
  c.restore()
  if(storm){
    // A frayed span frames the light. The short end is still in the crab's claw.
    const x=w*.30,y=h*.275
    braid(p,0,h*.19,x,y,6,false,t)
    for(const s of [-1,0,1])p.line([x,y,x+6,y+5,x+11+s*4,y+9-s*2],'#efd09d',1.6)
    glow(p,w*.50,h*.34,Math.min(w*.30,h*.35),r.left?'#ffbd34':'#45becb',r.left?.7:.28)
  }
  if(i===4||i===5){
    // Warm light behind the bell, then the wheel. Clear the mist in stages.
    glow(p,w*.57,h*.47,w*.31,'#ffae59',.19+.09*(r.done||0))
  }
}

export function clawLine(p:Paint,size:number,t:number){
  const x=size*.31,y=-size*.1
  braid(p,-size*.42,1,x,y,7,true,t)
  p.circle(x,y,4,gold,'#6b371b',1.4)
}

// Preserve the physical cause and effect after the short release animation.
export function harbourTask(p:Paint,u:Frame,x:number,y:number,bend:number,s:number,t:number){
  const m=u.model,r=m.reef!
  if(m.job||r.night!==undefined||m.area)return
  const done=!!r.done,lit=done||r.ready
  if(m.index===2){
    const b=bend*.76
    for(const d of [-1,1]){
      const xx=x+d*b
      const end=x+d*(done?5:30)*s
      braid(p,xx,y+20,end,y+12,done?0:7,done,t)
      artPart(p,'ring',end,y+12,17*s)
    }
    if(lit)flare(p,x,y+12,6+Math.sin(t*3),gold)
  }
  if(m.index===3){
    if(!done)for(let k=0;k<10;k++){
      const f=(k*.33+t*.38)%1
      const xx=x+(k%2?-1:1)*(31+7*Math.sin(k+f*4))*s
      p.circle(xx,y+34*s-f*57*s,(2+k%4)*s,'#63e4ff5a',paper,1)
    }
    else flare(p,x,y-13,6,gold)
  }
  if(m.index===4){
    if(done){
      for(const d of [-1,1])for(let n=0;n<2;n++){
        const k=(n*.5+t*.7)%1
        const X=x+d*s*(21+35*k)
        p.line([X-d*6,y-12,X,y-2,X-d*6,y+8],k<.5?paper:gold,2.6)
      }
    }else if(lit)glow(p,x,y-2,46*s,gold,.41)
  }
  if(m.index===5&&r.current&&!r.ready&&r.done<3){
    const z=r.current
    const span=r.done===0?42:51
    if(r.done!==1)for(const d of [-1,1]){
      const ready=r.done===0?z.bolts:z.gate
      if(ready&&d===1)continue
      const xx=x+d*span,yy=y+(r.done===0?0:15)
      glow(p,xx,yy,(25+3*Math.sin(t*3))*s,ready?mint:gold,.67)
    }
  }
}
