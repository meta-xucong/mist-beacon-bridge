import {harbourTask} from './mossHarbour.ts'
import {hasMechanismChoice,aimEffect} from './mechanism.ts'
import {loom} from './starSail.ts'
import {flagCrew,actionMark,watchMove,pennant as scoreFlag} from './flagDeck.ts'
import {openingTile} from './firstWatch.ts'
import {pickCrew,pearlMark,mark as relayMark} from './relay.ts'
import {rainbowGem} from './whaleScale.ts'
import {pairing,bonds} from '../domain/encounter.ts'
import {medal} from './fieldArt.ts'
import {pennant,cargo,tendril} from './tale.ts'
import {arch,clasp,hanger} from './transfer.ts'
import {shipWake,reflection} from './coast.ts'
import {describeMove,eventName,moveName,shift,focusMove} from './actionGuide.ts'
import {advance,boats,strokesToWave} from './mist.ts'
import {artPart,tablet,keySkin} from './atelier.ts'
import {breaker,cloud} from './weather.ts'
import {pier} from './escort.ts'
import {emblem} from './emblem.ts'
import {age,ease,flare,glow,ring as circleRing,spray,stream,unit} from './shine.ts'
import {braid,cabin,crestWave,fillOars,flameSlot,grip,firstBurst} from './rigging.ts'
import {root} from './keepsakes.ts'
import {Paint,clamp,mint,ink,white,paper,gold,tau} from './paint.ts'
import {finger,paddle} from './pictures.ts'
import {labels,talents} from '../domain/reef.ts'
import type {Frame} from './model.ts'
import {passenger,sight} from './signalArt.ts'
const night='#092439',oak='#5b3519'
function ring(p:Paint,x:number,y:number,r:number,energy:number){
  for(let j=0;j<2;j++){
    const points:number[]=[]
    for(let k=0;k<=22;k++){
      const angle=-Math.PI/2+j*Math.PI+.09+k*(Math.PI-.18)/22
      points.push(x+Math.cos(angle)*r,y+Math.sin(angle)*r)
    }
    p.line(points,night,6);p.line(points,energy>j?gold:'#708294',energy>j?4:2)
  }
  if(energy===2)p.star(x+r*.71,y-r*.71,6,white)
}
// Animate only an earned charge. Its two segments stay visible without motion.
function sparkToMove(p:Paint,u:Frame,x:number,top:number,b:number,h:number){
  if(!u.fx?.energy||!['attack','secure'].includes(u.fx.type)||u.reduced)return
  const q=unit((Date.now()-u.fx.start)/585)
  if(q>=1)return
  const a=u.fx.type==='secure'?x+b*2.25:x+(u.model.reef?.last==='guard'?1:0)*(b+8)+b-21
  const end=x+2*(b+8)+b/2,y=top+Math.min(h*.47,57)*.5+4
  const k=ease(q),cx=a+(end-a)*k,cy=top+14+(y-top-14)*k-20*Math.sin(k*Math.PI)
  glow(p,cx,cy,22,gold,.8)
  p.circle(cx,cy,11,night,gold,1.5)
  p.icon('bolt',cx,cy,17,gold)
}
function rope(p:Paint,v:number[]){
  p.line(v,'#48273a',7);p.line(v,'#b87039',5);p.line(v.map((n,j)=>j%2?n-1:n),'#ffdc85',2)
}
export function skiff(p:Paint,x:number,y:number,t:number,tender=false){
  const c=p.c;c.save();c.translate(x,y+Math.sin(t*3)*2);c.rotate(.042*Math.cos(t*3))
  // The painted hull meets the same waterline as its wake and reflection.
  c.save();c.translate(0,19);c.scale(1,-.37);c.globalAlpha*=.26
  artPart(p,'boat',0,-30,66);c.restore()
  artPart(p,'boat',0,-11,66)
  pennant(p,3,-53,tender?1:.86,tender,t)
  if(tender)cargo(p,0,-12,-11,31)
  else passenger(p,0,0,1)
  p.line([-28,16,-9,18,12,18,24,16],'#fffbdbab',1.7);c.restore()
}
// The green tender stays tied up. It only joins the ferry at the big bridge.
export function waitingFleet(p:Paint,x:number,y:number,s:number,t:number){
  const c=p.c
  c.save();c.translate(x,y);c.scale(s,s)
  p.line([-129,12,-129,-11],'#542d26',11)
  p.line([-129,9,-129,-12],'#e49f54',6)
  p.circle(-129,-12,5,paper)
  braid(p,-129,-9,-108,0,4,false,t)
  crestWave(p,-90,6,33,t)
  c.translate(-88,0);c.scale(.85,.85);skiff(p,0,0,t,true)
  c.restore()
}
function planks(p:Paint,x:number,y:number,w:number,angle:number,side=1){
  const c=p.c;c.save();c.translate(x,y);c.scale(side,1);c.rotate(angle)
  // Cut boards to length, instead of squeezing an entire pier into every span.
  const n=Math.max(1,Math.round(w/179)),len=w/n,h=clamp(w*.15,10,16)
  const pixels=Math.min(1235,len/h*104)
  for(let k=0;k<n;k++)p.crop(p.images.dockyard,627-pixels*.5,81,pixels,110,k*len-1,-3,len+2,h)
  c.restore()
}
function prop(p:Paint,key:string,x:number,y:number,t:number,wind=1){
  const c=p.c
  if(key==='ferry'){skiff(p,x,y,t);return}
  if(key==='leaf'){
    c.save();c.translate(x,y);c.rotate(-.24+.14*Math.sin(t*3))
    artPart(p,'leaf',0,-4,69)
    p.circle(0,13,8,gold,oak,3);p.circle(0,13,3,ink);c.restore();return
  }
  if(key==='bell'){
    const hit=wind<1,fall=(1-wind)**2
    const swing=hit?Math.sin(wind*13)*.79*fall:Math.sin(t*3.4)*.077
    c.save();c.translate(x-3,y-15)
    // Fixed bracket, brass shell and pendulum are separate atlas regions.
    p.crop(p.images.dockyard,997,415,202,111,-5,-15,34,18)
    p.crop(p.images.dockyard,1152,522,48,80,21,2,8,13.4)
    c.rotate(swing)
    p.crop(p.images.dockyard,905,524,244,202,-20.6,0,41,34)
    c.translate(0,25);c.rotate(hit?Math.sin(18*wind-1.2)*fall:.06*Math.sin(t*3))
    p.line([0,5,0,15],'#63340f',3)
    p.circle(0,14,4,p.grad(10,8,paper,'#ecab31','#894515'),'#794416')
    c.restore()
    flare(p,x-11,y-9,3+fall*6,gold);return
  }
  if(key==='anchor'){artPart(p,'anchor',0,0,47);return}
  if(key==='bubble'){
    for(const [dx,dy,r] of [[-23,-19,7],[21,16,8],[0,0,22]]){
      artPart(p,'bubble',x+dx,y+dy,2.33*r)
    }
  }
  const h=key==='bubble'?10:15
  p.circle(x,y+4,h+2,'#6f3b28','#6b3925',6)
  p.circle(x,y+4,h+2,'#246373',gold,4)
  p.line([x-5,y-8,x-8,y-17,x-2,y-20,x+3,y-13,x-4,y-8],gold,4)
  p.line([x+4,y-9,x+12,y-18,x+17,y-14],gold,4)
}
export function bankSize(u:Frame,field:number){
  const m=u.model
  if(!m.reef||m.task)return 0
  if(m.index===1||m.boss)return Math.round(clamp(Math.min(field-258,field*.318),80,212))
  return Math.round(clamp(field*.247,80,128))
}
export function waterfront(p:Paint,u:Frame,w:number,y:number,h:number,now:number){
  const m=u.model,r=m.reef!,c=p.c
  const t=u.reduced?0:now*.001,X=w/2,Y=y+h*.52,S=Math.min(1,h/101)
  const key=r.object,open=!!r.ready,won=m.phase==='won'
  const elapsed=u.reduced?1:clamp((now-(u.demoAt??0))/620,0,1)
  const big=m.boss,bridge=big||m.index===1
  const bend=bridge?Math.min(w*.244,h*1.07,222):Math.min(w*.235,119)
  c.save();c.beginPath();c.rect(0,y,w,h);c.clip()
  const dark=r.night!==undefined
  const wave=4*Math.sin(t*.7),bw=Math.max(w+12,h*2),bh=Math.max(h,Math.min(h*1.32,bw/2))
  c.drawImage(p.images.lagoon,(w-bw)/2+wave,y-(bh-h)*.35,bw,bh)
  p.box(0,y,w,h,0,p.grad(y,h,...dark?['#162956cc','#323775bc','#081638c2']:
    ['#5deede38','#00718f2e','#04233e99']))
  for(let i=0;i<14;i++){
    const xx=w*((.313*i+.037*Math.sin(t+i))%1),yy=y+h*(.08+(i*.137)%.83)
    const r=2.8+2.6*Math.sin(t*2+i*17)
    p.line([xx-r*1.85,yy,xx+r*1.85,yy],i%2?'#c6fffb66':'#fff4b872',1.1)
    if(i%3===0)flare(p,xx,yy,r*.82,paper)
  }
  if(!m.job&&!dark&&m.index<2){
    p.box(0,y,w,h,0,p.grad(y,h,...m.index?['#10344ca6','#1348683a','#05365458']:['#092542f2','#0d3465c6','#082740b0']))
  }
  const z=r.current
  let aimX=X,aimY=Y-9,boatFocusX=X,boatY=Y
  if(r.visitor){
    const {guest,saved,choice}=r.visitor
    const ix=({F05:16,F08:25,F10:31} as Record<string,number>)[guest]
    const spot=w*(saved?.19:.81),v=y+h*.44+Math.sin(t*3)*3
    if(choice||saved){
      glow(p,spot,v-11,24,saved?gold:mint)
      p.sprite(ix,spot,v,Math.min(38,h*.4))
      if(saved)for(let i=0;i<saved;i++)p.star(spot+20+i*13,v-12,6,gold)
      else p.text('!',spot+16,v-22,17,gold,'center',20,900,night)
    }
  }
  const progress=big?r.done:0
  const tug=open?(u.tension??0):0
  const released=u.fx?.target&&u.fx.type==='secure'
  const wind=released?age(u,'secure',725,now):1
  const start=unit(u.fx?.pulled??0)
  const fall=(fraction:number)=>ease(wind)+(1-ease(wind))*fraction*start
  const lowered=big?(progress===3?fall(.74):progress===2?tug*.74:0):
    m.index===1?(r.done?fall(.78):tug*.78):1
  if(bridge){
    const deckY=Y+h*.086,closed=big?progress===3:r.done>0
    const travel=closed?ease((wind-.30)/.70):0
    const lane=y+h*.83
    // Separate the boat lane from the road. The towers pivot around fixed hinges.
    const L=X-bend,R=X+bend
    const hangerScale=Math.min(.82,h/155)
    const crown=y+h*.046
    const lift=progress===1?(released?ease(wind):1):0
    const socket=y+h*(.32-.16*lift)
    if(z){
      if(progress===1)hanger(p,X,crown,socket,hangerScale)
      arch(p,X,crown,bend,deckY-h*.41+7,hangerScale)
    }
    p.box(0,y,w,h,0,p.grad(y,h,'#1a224430','#05416522','#041d4360'))
    for(const side of [-1,1]){
      const xx=X+side*bend,oy=deckY-h*.41
      const end=side<0?0:w
      const reach=Math.abs(end-xx)
      const mast=h*.798,foot=deckY+mast*.326
      const lit=side===-1||closed||big&&progress>=2
      const beam=lit?'#ffb42e':'#81f4fa'
      // Posts go into the water. Their shadows move with the tide, not the bridge.
      p.box(side<0?0:xx,deckY+3,reach,h*.26,0,p.grad(deckY,h*.26,'#091232bf','#06264100'))
      for(let i=1;i*61<reach-7;i++){
        const px=xx+side*i*61
        p.crop(p.images.foundry,212,467,71,146,px-7,deckY+4,14,h*.23)
        crestWave(p,px,deckY+4+h*.22,17,t+i)
      }
      c.save();c.translate(xx,foot);c.scale(1,-.52);c.globalAlpha*=.24
      artPart(p,'tower',0,-mast/2,mast*210/612);c.restore()
      crestWave(p,xx,foot-1,mast*.25,t)
      reflection(p,xx,foot,y+h-foot,t,side===-1||closed||big&&progress>=2)
      planks(p,side<0?0:xx,deckY,reach,0)
      artPart(p,'tower',xx,foot-mast/2,mast*210/612)
      const lantern=foot-mast*.908
      glow(p,xx,lantern,lit?32:16,beam,lit?.92:.56)
      if(lit)flare(p,xx,lantern,4.7+Math.cos(t*2),gold)
      else p.circle(xx,lantern,Math.min(4,h*.024),'#0b465d',mint,1)
      const tilt=-Math.min(1.10,h*.487/bend)*(1-lowered)
      const len=bend*Math.cos(tilt),yy=deckY+Math.sin(tilt)*bend
      const tip=xx-side*len
      // The exposed roots carry the load until the cable takes over.
      if(z&&(!progress||progress===1&&wind<1)){
        c.save()
        c.globalAlpha*=progress?1-wind:1
        tendril(p,xx,deckY+7,(tip-xx)*.74,(yy-deckY)*.71,t)
        c.restore()
      }
      // Each span has its own illuminated edge, posts and moving cable.
      planks(p,xx,deckY,bend,tilt,-side)
      const trim=closed?mint:open?gold:'#ff9876'
      p.line([xx,deckY-2,tip,yy-2],trim,open||closed?2.2:1.2)
      c.save();c.translate(xx,deckY+1);c.rotate(tilt*side*2.1)
      artPart(p,'wheel',0,0,Math.min(29,h*.20));c.restore()
      const top=oy+7
      braid(p,xx,top,tip,yy-7,5*(1-lowered),open||wind<1,t)
      if(z&&progress===1)braid(p,tip,yy,X,socket,8*(1-lift),true,t)
      for(let j=1;j<5;j++){
        const i=j/5,a=xx-side*len*i
        p.line([a,top+(yy-top-7)*i+20*(1-lowered)*i*(1-i),a,deckY+(yy-deckY)*i],gold,1.55)
      }
      if(!closed){
        artPart(p,'wheel',tip,yy,15);p.circle(tip,yy,3,trim,ink,1)
        if(key==='bridge'||key==='rope'){
          for(let j=0;j<2;j++){
            const pos=yy+10+9*j+(open?(t*17)%8:0)
            p.line([tip-6,pos,tip,pos+6,tip+6,pos],open?gold:paper,2.7)
          }
        }
      }
      if(key==='rope'||key==='bridge'||key==='anchor'){
        const centre=Y-3+22*S*tug
        braid(p,xx,top,X+(z?.drift?-23:0),centre-(key==='bridge'?2:20*S),open?3:11,open,t)
      }
      artPart(p,'wheel',xx,top,Math.min(16,h*.109))
    }
    if(z){
      // Roots support both leaves until the hook carries their weight.
      // The keeper withdraws toward the far tower, out of the boat lane.
      const free=!progress?0:progress===1?ease((wind-.26)/.65):1
      const scale=Math.min(h*.333,bend*.79,79)*(1-.31*free)
      const cx=X+free*bend*.74,cy=y+h*(.37+.08*free)
      if(free<1){
        const tilt=-Math.min(1.10,h*.487/bend)
        for(const d of [-1,1]){
          const ax=cx+d*scale*.31,ay=cy-scale*.37
          const tx=X+d*bend*(1-Math.cos(tilt)),ty=deckY+Math.sin(tilt)*bend
          tendril(p,ax,ay,(tx-ax)*(1-free),(ty-ay)*(1-free),t)
        }
      }
      if(progress<2){
        glow(p,cx,cy-scale*.42,scale*.69,gold,.45)
        p.sprite(m.enemy,cx,cy,scale)
        if(free>.92)p.icon('heart',cx,cy-scale*.96,15,'#ff879f')
      }
      if(progress===1)clasp(p,X,socket,hangerScale,true)
    }
    if(closed&&lowered>.975){
      // A brass splice seals the midpoint. No gap, even at fractional device scales.
      const centerY=deckY-bend*Math.sin(Math.min(1.10,h*.487/bend)*(1-lowered))
      artPart(p,'wheel',X,centerY+3,15)
      if(wind<1)flare(p,X,centerY-1,(1-wind)*12,gold)
    }
    const place=Math.min(54,(w/2-bend)*.51),home=R+place
    const large=h>=118
    // A waiting passenger and the destination remain visible even without motion.
    const supporter=m.stage.node==='1-2'&&m.helper?.pet==='F04'&&!won&&!open&&!closed
    if(supporter&&m.helper){
      const active=m.round>1,first=active&&m.round===2
      const v=first&&!u.reduced?age(u,'attack',560,now):1
      const size=Math.min(54,h*.39),dx=X-bend*.79+Math.min(bend*.24,18)*(active?1:0)
      const dy=deckY-5-(first?Math.sin(v*Math.PI)*size*.3:0)
      braid(p,dx,dy-3,X-12,Y,4,true,t)
      glow(p,dx,dy-size*.38,size*.68,active?mint:gold,.6)
      if(m.player.id==='F04')emblem(p,'F04',0,dx,dy,size*.68)
      else p.sprite(m.helper.actor.index,dx,dy,size)
      if(first&&v<1){
        const bx=dx+(X-dx)*v,by=dy-9+(Y-dy)*v-18*Math.sin(v*Math.PI)
        glow(p,bx,by,25,gold);artPart(p,'shield',bx,by,28)
      }
      if(m.round<=2){
        const cy=dy-size*.88,rad=Math.min(14,size*.34)
        p.circle(dx,cy,rad,night,active?mint:gold,1.6)
        artPart(p,'shield',dx,cy,rad*1.45)
        if(active)p.icon('check',dx+rad,cy-6,15,mint)
      }
    }
    if(large&&!supporter&&!(open&&key==='rope')&&!(m.stage.node==='1-2'&&(m.afterWin||m.phase==='invite'||m.player.id==='F04'))){
      const gate=home+Math.min(18,place*.38)
      pier(p,Math.min(w-23,gate),deckY-19,closed,t,Math.min(54,place*1.06))
      const foot=L-place+(home-27-(L-place))*travel
      const leap=closed?Math.abs(Math.sin(travel*Math.PI*3))*9:0
      if(!closed){
        p.line([foot+13,deckY-32,foot+23,deckY-38,foot+23,deckY-26],gold,0,true)
      }else{
        for(let i=1;i<=8;i++){
          const x=L+i*(R-L)/9
          if(x<foot)flare(p,x,deckY-10-7*Math.sin(t*4+i),4+i%3,gold)
        }
      }
      p.sprite(big?m.player.index:m.enemy,foot,deckY-3-leap,Math.min(h*.30,52))
      if(travel>.82)p.icon('heart',foot,deckY-46,20,'#ff85a2')
    }
    if(!z&&!big){
      const xx=X-bend*.48+travel*bend
      crestWave(p,xx,lane+6,36,t)
      c.save();c.translate(xx,lane);c.scale(.68*S,.68*S);skiff(p,0,0,t);c.restore()
    }
    if(z){
      const dock=bend*.73,out=r.done>=2
      const small=(x:number,y:number,s:number,tender=false)=>{
        c.save();c.translate(x,y);c.scale(s,s);skiff(p,0,0,t,tender);c.restore()
      }
      const pull=m.lastMoves.at(-1)?.secured==='pull'
      const half=z.route==='escort'?3:2
      const approach=.11+.39*z.ferry/half
      const crossing=out?(progress===2&&released?.50+.50*ease(wind):1):progress===1?approach:.024*z.bolts
      const clearBank=Math.min(w-34,X+bend+(z.route==='fast'?14:57)*S)
      const boatX=X-dock+2*dock*crossing+(clearBank-X-dock)*Math.max(0,crossing*2-1)-(out&&!pull?5:0)
      if(!progress&&!open&&!z.drift&&large){
        const stop=X+Math.min(bend*.35,30)
        p.circle(stop,lane-7,13,'#a3312a',paper,1.6)
        p.box(stop-9,lane-10,18,6,3,white)
      }
      const surge=z.surge&&u.motion&&!u.reduced?unit((now-u.motion.start)/530):1
      const space=progress===1&&z.route!=='fast'?Math.min(24*S,dock*.35):0
      const moved=boatX+space+(progress===1&&z.drift?19:0)-(1-ease(surge))*S*34
      boatFocusX=moved;boatY=lane-12*S
      if(progress===1){
        aimX=boatFocusX;aimY=boatY
      }else if(progress===0&&z.event==='拉扣')aimX=X+(z.bolts===1?-42:42)
      else if(progress===2){aimX=X+(z.gate===1?-51:51);aimY=Y+15}
      if(surge<1){
        const wake=Math.sin(surge*Math.PI)
        glow(p,moved-16,lane,42*S,gold,.5*wake)
        for(let k=0;k<5;k++)p.icon('go',moved-S*(22+k*11),lane-5+Math.sin(k*1.4)*7,14*wake,gold)
      }
      const gift=won&&m.reward,lift=gift?(1+Math.sin(t*3))*4*S:0
      if(gift){
        rope(p,[moved-40,lane+10,moved,lane+8-lift])
        root(p,moved-41,lane+6,15)
      }
      if(progress===1&&z.route&&!z.drift||progress===2&&wind<1){
        for(let j=0;j<4;j++){
          const ax=moved+24+j*18+(t*26)%12
          if(ax<R-9)p.icon('go',ax,lane,12,gold)
        }
      }
      crestWave(p,moved,lane+7,29,t)
      shipWake(p,moved,lane+10,52*S,t,progress===1?.73:out?1-wind:0)
      small(moved,lane-lift,S*(large?.87:.61))
      if(z.relay||won){
        const x=moved+19*S,b=lane-18*S
        p.circle(x,b,10,night,gold,2)
        p.icon(won?'check':z.relay==='F02'?'heart':'swap',x,b,16,won?mint:gold)
      }
      if(progress===1&&z.drift){
        rope(p,[moved,lane+10,boatX,lane-11])
        p.circle(boatX,lane-11,6,night,gold,3)
      }
      const fork=progress===1&&!z.route&&!open
      const port=Math.max(29,Math.min(L-42*S,X-dock-57*S))
      const fast=z.route==='fast'
      const preview=fork&&(u.pressed||u.hover)==='burst'&&m.energy>=2
      // This pennant belongs to the tender. The left bollard remains its berth on a solo run.
      {
        const waiting=progress===0
        const tied=waiting||fast||preview
        const h0=lane+7*S
        for(let j=0;j<3;j++){
          const xx=port-(24+6*j)*S
          p.line([xx,h0+7*S,xx,h0-17*S],night,7*S)
          p.line([xx,h0+5*S,xx,h0-17*S],j?oak:gold,4*S)
          p.circle(xx,h0-17*S,3*S,paper)
        }
        if(tied&&!waiting){
          // A mooring is not a delivery. Loop the rope around the cleat.
          circleRing(p,port-23*S,h0-12*S,8*S,'#583415',5*S,.48)
          circleRing(p,port-23*S,h0-12*S,8*S,gold,2.2*S,.48)
        }
        const tying=boats(z)===2&&z.ferry===1&&z.event==='推木'&&u.motion&&!u.reduced
        const q=fork?0:tying?ease((now-u.motion!.start)/410):1
        const alongside=moved-(large?66:56)*S
        const returning=fast&&z.ferry===1&&progress===1&&u.motion&&!u.reduced
        const arrival=waiting?0:fast?(returning?1-ease((now-u.motion!.start)/410):0):fork?ease(wind):1
        const spareX=preview||waiting?port:port+(alongside-port)*arrival
        const spareY=lane+(6+2*Math.sin(t*2))*S
        if(tied){
          braid(p,port-23*S,h0-12*S,spareX-9*S,spareY,2,true,t)
          if(fast&&arrival>0)shipWake(p,spareX,spareY+6*S,35*S,t,arrival)
        }else if(fork){
          glow(p,spareX,spareY-10*S,34*S,mint,.68)
          if(u.pressed==='light'||u.hover==='light')braid(p,spareX+10*S,spareY+3*S,moved-18*S,spareY-4*S,4,true,t)
          else{
            for(let n=0;n<4;n++)p.circle(spareX+(16+n*13)*S,spareY+(3-n)*S,2.3,n===Math.floor(t*6)%4?gold:mint)
          }
        }else{
          braid(p,spareX+11*S,spareY+1*S,spareX+11*S+(moved-spareX-30*S)*q,spareY-5*S,5,true,t)
          if(q<1)flare(p,spareX+12*S+24*q*S,spareY,9,gold)
        }
        crestWave(p,spareX,spareY+5*S,24*S,t)
        small(spareX,spareY,(fork?.7:.62)*S,true)
        if(large&&(waiting||fork||won||progress===2&&!open)){
          const tag=(x:number,s:string,green:boolean)=>{
            const w=s.length*13+12
            p.box(x-w/2,lane+12,w,18,7,green?'#035856':'#7b3124',green?mint:'#ffc388')
            p.text(s,x,lane+21,12,paper)
          }
          if(h>=176){tag(spareX,'油艇',true);tag(moved,'客船',false)}
        }
        if((waiting||fork)&&!open&&!z.drift&&m.phase==='choose'&&!r.float){
          // Only the passive hulls open a memory. Never sit on a grip or the mooring.
          if(h<110){
            // The two hulls share a single story. Leave the root's hit area free.
            const l=Math.max(1,spareX-23),height=Math.min(66,h-3)
            if(height>=44&&moved+23-l>=44)p.button('seeTender','客船和油艇，看看船队',l,y+h-height-1,moved+23-l,height)
          }else for(const [id,cx,label] of [['seeTender',spareX,'绿星油艇'],['seeFerry',moved,'红旗客船']] as const){
            if(cx>=23&&spareX+47<=moved&&(!r.root||lane-33>Y))p.button(id,label+'，看看船队',cx-23,lane-33,46,46)
          }
        }
        if(fork||fast&&arrival>0)flare(p,spareX+7*S,spareY-32*S,5*S,mint)
        if(boats(z)===2&&!z.drift){
          glow(p,(spareX+moved)*.5,spareY-3*S,16*S,mint,.6)
          p.icon('check',(spareX+moved)*.5,spareY-15*S,16*S,mint)
        }
      }
      if(progress===0){
        for(let j=0;j<2;j++){
          const xx=X+(j?1:-1)*42
          if(open)continue
          p.circle(xx,Y,12,night,z.bolts>j?mint:paper,2)
          if(z.bolts<=j)artPart(p,'wheel',xx,Y,19)
          if(z.bolts>j)p.icon('check',xx,Y,15,mint)
        }
        if(!open){
          const y0=Y-9
          glow(p,X,y0,33,z.post?mint:gold,z.post?.84:.55)
          artPart(p,'anchor',X,y0,Math.min(h*.36,36))
          if(z.post)p.icon('check',X+16,y0+6,18,mint)
          else if(z.bolts===2){
            // Keep the two latched hooks visible while the middle post is missing.
            const cy=y0+9,flash=u.reduced?0:Math.sin(t*5)
            p.circle(X,cy,15,night,r.heavy?'#ff945e':gold,2)
            artPart(p,z.drift?'anchor':r.hint==='burst'?'anchor':'shield',X,cy,24)
            if(r.heavy){
              breaker(p,X+19+flash*3,cy+5,12,t)
              p.line([X-6,cy-26+flash,X,cy-20+flash,X+6,cy-26+flash],gold,3)
            }
          }
        }
      }
      if(progress===2&&!open)for(const sign of [-1,1]){
        const loose=z.drift&&z.gate===(sign+1)/2
        const xx=X+sign*(loose?29:51),yy=Y+(z.gate>(sign+1)/2?15:loose?8:-17)
        if(loose){
          p.circle(X+sign*51,Y-17,12,night,'#ffba8c',2)
          p.line([xx,yy,X+sign*51,Y-17,xx+sign*10,Y-15],'#ffbc8c',3)
        }
        const hook=X+sign*bend,cap=deckY-h*.41+7
        braid(p,hook,cap,xx,yy,2,false,t)
        artPart(p,'wheel',hook,cap,Math.min(16,h*.109))
        const engaged=z.gate>(sign+1)/2
        p.circle(xx,yy,11,engaged?'#065756':ink,engaged?mint:gold,2)
        if(engaged)p.icon('check',xx,yy,15,mint)
        else artPart(p,'wheel',xx,yy,17)
      }
      if(progress===2&&large&&!open){
        // The passengers are safe. The missing crossing belongs to the people on shore.
        const px=L-place-23*S
        passenger(p,px,deckY-6*S,.78*S)
        p.icon('go',L-6,deckY-20,14,gold)
      }
      if(progress===0&&z.drift){
        rope(p,[X-79,Y+19,X-34,Y-13,X-12,Y-5])
        p.icon('go',X-63,Y+8,22,gold)
      }
      if(z.event==='余火开门'&&progress===1){
        for(const sign of [-1,1]){
          const xx=X+sign*57
          planks(p,xx,Y+8,28,-.91,sign)
          p.star(xx,Y-11,10,'#ff9562')
          p.star(xx+sign*11,Y-22,5,gold)
        }
      }
      if(fork&&!preview){
        for(let i=0;i<3;i++)p.icon('go',moved+(35+i*12)*S,lane-7*S,14*S,i===Math.floor(t*4)%3?white:mint)
      }
    }else if(big&&progress!==1)skiff(p,X+(progress===0?-1:1)*(bend+Math.min(58,w*.13)),Y-8,t)
  }else if(m.index===0){
    const moved=1-m.fog/m.stage.initialFog
    const s=u.motion&&u.motion.damage>0?1-ease((now-u.motion.start-120)/400):0
    const xx=X-58+116*(moved-s*(u.motion?.damage??0)/m.stage.initialFog)
    if(!dark&&!m.job){
      const k=Math.min(1,(X-65)/140,h/104)
      waitingFleet(p,X-58,Y+6,k,t)
      if(moved<1){
        const stop=Math.min(w-20,X+100)
        p.line([stop,Y-26,stop,Y+17],night,6)
        p.circle(stop,Y-26,11,'#ac3d31',white,1.5)
        p.box(stop-7,Y-28,14,4,2,white)
        crestWave(p,stop,Y+16,18,t)
      }
    }
    crestWave(p,xx,Y+11,56,t)
    for(let j=0;j<8;j++){
      const a=(t*.61+j*.129)%1,px=xx-22-a*61,py=Y+12+Math.sin(j*4+t*2)*6
      c.save();c.globalAlpha*=1-a
      p.line([px-8,py+1,px,py-1,px+11,py],j%2?'#bcffff':'#fff4c3',1.2)
      c.restore()
    }
    skiff(p,xx,Y,t)
    if(moved>0)glow(p,xx-5,Y-26,22,'#ffdb4e',.72)
    if(!won&&m.fog&&!r.finish){
      const f=1-moved,wx=X+47-29*f
      c.save();c.globalAlpha*=.44+.56*f
      glow(p,wx,Y+6,50*f,'#36145f',.76)
      artPart(p,'bank',wx+Math.cos(t)*4,Y+4,44+89*f)
      artPart(p,'veil',wx,Y+6,63+94*f)
      c.restore()
    }
    else if(r.last==='burst'){
      for(let j=0;j<4;j++)for(const sign of [-1,1]){
        p.line([X-87+j*18,Y+sign*(j*5+8),X-50+j*18,Y+sign*(j*6+7)],j%2?mint:white,3)
        p.star(X+66-j*28,Y-28+(j%2)*9,8,gold)
      }
    }else for(let j=0;j<4;j++)p.circle(X+j*14-61,Y+(j%2)*10,4,gold)
  }else{
    const xx=X-bend*.8,yy=Y+15
    for(const a of [xx,w-xx]){
      braid(p,a<X?0:w,yy-10,a,yy+6,4,false,t)
      braid(p,a,yy+6,X,Y+(r.done?-10:9),4,false,t)
      p.crop(p.images.foundry,212,463,71,147,a-7,yy-2,14,26)
      artPart(p,'wheel',a,yy,15)
      crestWave(p,a,yy+23,20,t)
    }
    if(key==='bubble')for(const a of [xx,w-xx])braid(p,a,yy,X,Y-8+tug*18,6,open,t)
    if(!key&&r.done){
      prop(p,['','','leaf','bubble','bell'][m.index],X,Y-6,t,wind)
      if(m.index===3||m.index===4){
        c.save();c.translate(X+(r.fixed==='pull'?82:-73),Y+8);c.scale(.78,.78);skiff(p,0,0,t);c.restore()
      }
      if(m.index===4&&wind<1)crestWave(p,X,Y+23,34+wind*41,t)
    }
  }
  if(released&&wind<1){
    const a=u.fx!,col=a.safe?mint:gold
    spray(p,X,Y,Math.min(bend*1.02,94),wind,col)
    for(const side of [-1,1]){
      const xx=X+side*bend
      stream(p,X,Y,xx,Y-16,ease(wind),30,col,2.3)
      if(wind>.28)spray(p,xx,Y-16,38,(wind-.28)/.72,col,12)
    }
    if(a.target==='bell')for(let i=0;i<3;i++){
      const f=unit((wind-.11*i)*1.35)
      if(f>0&&f<1)circleRing(p,X,Y,86*ease(f),'#fff4bc99',2.5*(1-f),.63)
    }
    if(a.target==='bubble')for(let i=0;i<10;i++)p.circle(X+Math.cos(i*4)*85,Y+40-105*wind+(i%4)*14,3+i%5,'#63d0ff70',white,1)
    if(a.target==='leaf')for(let i=0;i<8;i++)p.star(X+Math.sin(i*2)*wind*bend,Y+Math.sin(i*3+wind*7)*28,8-i*.4,mint)
    if((!key||!open)&&(a.safe||a.amount)){
      const sy=Y-(a.target==='bell'?33:14)-10*wind
      if(a.energy)ring(p,X,sy,14,m.energy)
      else if(a.safe)p.icon('heart',X,sy,30,'#ff9fb7')
      else if(z&&a.target!=='bridge')artPart(p,'shield',X,sy,25)
      else if(!z)p.text('−'+a.amount,X,sy,22,white,'center',70,900,ink)
    }
  }
  if(r.float&&r.float!=='rope'&&m.phase==='choose'){
    const xx=X-82,yy=Y+5
    p.button('float-'+r.float,'点浮木稳住绳子',xx-32,yy-26,64,52)
    p.circle(xx,yy,27,'#0f476c',gold,3)
    planks(p,xx-22,yy-8,44,-.06);p.icon('go',xx+30,yy,14,gold)
  }
  if(r.scene==='抬叶'||r.scene==='传火'||r.scene==='接叶'){
    c.save();c.translate(X-75,Y-6);c.scale(.78,.78);prop(p,'leaf',0,0,t);c.restore()
    if(r.scene==='传火')p.sprite(2,X-56,Y+16,34,true)
  }
  harbourTask(p,u,X,Y,bend,S,t)
  if(key&&(!z||open)){
    const choice=hasMechanismChoice(r)
    const physical=['rope','bubble','anchor','bridge'].includes(key)
    const by=Y-3+(physical&&!choice?tug*22*S:0)
    if(open&&!choice)glow(p,X,by,59*S,'#ffc932',.8)
    if(open&&physical&&!choice&&!u.reduced){
      const v=(t*.88)%1
      for(const side of [-1,1]){
        const xx=X+side*(z?74:48)*S,yy=Y-15+30*v
        for(const k of [-1,1])p.line([xx-6,yy+k*5,xx,yy+5+k*5,xx+6,yy+k*5],k===1?gold:white,2.8)
      }
    }
    if(open){
      const extra=z?'，修桥进度加一'+(key==='bridge'?'':'，下招护盾 +2'):''
      const off=p.button('secure-'+key,labels[key]+(choice?'，查看两种效果':extra),X-39,Y-36,78,72)
      if(tug>0){
        p.circle(X,by,40*S,'#a3ffeb38',mint,3)
        p.icon('check',X+34*S,by-22*S,23,white)
      }
      if(!choice)sight(p,X,by+off,35*S,'ready',t)
    }
    c.save();c.translate(X,by+(r.float==='bubble'?-9:0));c.scale(S,S)
    if(!open&&key!=='rope'){
      p.circle(0,0,28,'#073751cf')
      sight(p,0,0,31,'wait',t)
    }
    if(z?.cover){
      const size=36+Math.sin(t*4)*2
      p.circle(0,0,size,'#f993463b','#ff873d',5)
      p.circle(0,0,size-3,'transparent',gold,2)
      for(const side of [-1,1]){
        p.line([side*30,-16,side*39,-37,side*42,-12,side*36,2],'#e65e27',0,true)
        p.star(side*36,-16,8,gold)
      }
      p.sprite(1,0,52,28,true)
    }
    if(key==='ferry'&&z){
      artPart(p,'wheel',0,0,48)
      p.icon('go',0,0,24,white)
    }else if(key==='bridge'&&z){
      planks(p,-27,-3,54,0);p.line([-9,-16,0,-5,9,-16],gold,4)
    }else if(key==='rope'&&!open){
      const high=r.heavy&&r.last!=='guard'
      const dx=Math.sin(t*5)*7
      braid(p,0,-23,dx+17,7,4,true,t)
      artPart(p,'ring',dx+18,8,33)
      breaker(p,-10,11,high?42:27,t)
      if(sharedRope(m)){
        // All available moves unlock the same grip. The ring is a consequence, not a fourth attack.
        glow(p,dx+18,8,30,gold,.45)
        p.icon('check',dx+18,8,17,white)
      }else if(r.float==='rope'&&m.phase==='choose'){
        const off=p.button('float-rope','用浮木架住绳头',X-34,Y-33,68,66)
        p.circle(0,-3+off,28,night,gold,3)
        planks(p,-24,-3+off,48,-.06)
        braid(p,0,-23,0,7+off,2,true,t)
        artPart(p,'ring',0,3+off,25)
        p.line([-8,-6+off,0,2+off,8,-6+off],paper,3)
      }else if(m.phase==='choose'&&!firstBurst(m)){
        const skill=high?'guard':r.hint
        const mId=!r.left?'wick-rope':skill==='guard'?'brace':skill==='burst'?'burst-rope':'light-rope'
        const push=p.button(mId,!r.left?'点灯':high?'挡浪拿绳':'照散雾',X-34,Y-33,68,66)
        p.circle(0,-6+push,21,night,high&&r.left?gold:mint,2.5)
        if(!r.left)cabin(p,0,-5+push,.54,false,t)
        else emblem(p,m.player.id,['light','guard','burst'].indexOf(skill),0,12+push,37)
      }
    }else if(key==='rope'||key==='anchor'||key==='bubble'){
      if(key==='rope'&&open){
        const crab=m.helper?.pet==='F04'?m.helper:undefined
        braid(p,-49,9,0,-6,5,true,t)
        if(m.player.id==='F04')emblem(p,'F04',0,-47,17,33)
        else if(crab||!m.owned)p.sprite(crab?.actor.index??1,-47,24,55)
        if(crab&&m.round===2){
          const v=age(u,'attack',560,now)
          const dx=47-18*Math.sin(v*Math.PI)
          artPart(p,'shield',dx,-2,34)
          p.icon('check',dx+12,-13,16,mint)
        }
        if(m.fog)crestWave(p,52,25,19,t)
      }
      if(key==='anchor')artPart(p,'anchor',0,1,51)
      if(key==='bubble')artPart(p,'bubble',0,0,62)
      if(!choice)grip(p,0,2,1,t,tug,open)
    }else prop(p,key,0,0,t)
    if(z&&open&&!choice&&key!=='bridge'){
      p.circle(-30,23,13,night,gold,1.8)
      artPart(p,'shield',-30,23,19)
    }
    c.restore()
    if(open&&choice){
      const aimed=aimEffect(u)
      const knot=by+13*S
      braid(p,X,by-9*S,X,knot,4,true,t)
      for(const dir of [-1,1]){
        const mark=dir<0?r.pull:r.steady
        const tint=dir<0?gold:mint,lit=aimed?aimed===mark:u.mechanismPeek
        const end=X+dir*56*S,foot=knot+29*S
        const arc=[X,knot,end,foot]
        p.line(arc,night,10*S);p.line(arc,tint,(lit?7:5)*S)
        for(const k of [.25,.5,.75]){
          const cx=X+(end-X)*k,cy=knot+(foot-knot)*k
          p.line([cx-dir*S,cy+2*S,cx+dir*S,cy-2*S],night,1.3)
        }
        const q=u.reduced?1:(t*.94)%1
        if(lit||!aimed)glow(p,X+(end-X)*q,knot+(foot-knot)*q,10*S,tint,.88)
        p.line([end-dir*10*S,foot+4*S,end,foot,end-dir*3*S,foot-10*S],tint,4*S)
      }
      artPart(p,'ring',X,knot,24*S)
    }
    if(open&&!choice&&!tug)finger(p,X+19,Y+6+(physical?Math.sin(t*3)*7:0),t)
  }
  const planned=focusMove(u),next=planned?.rescue
  if(planned&&key&&(planned.object||next?.event||planned.skill==='guard'&&r.heavy)){
    const bolt=next?.event==='拉扣',wheel=next&&progress===2&&next.gate!==z?.gate
    const hull=next&&progress===1
    const xx=hull?boatFocusX:bolt?X+(next.bolts===1?-42:42):wheel?X+(next.gate===1?-51:51):X
    const yy=hull?boatY:wheel?Y-17:bolt?Y:Y-5
    const color=next?.drift?'#ff927a':gold
    circleRing(p,xx,yy,(bolt||wheel?17:30)+2*Math.sin(t*7),color,2.5)
    p.icon('go',xx-35,yy,15,color)
  }
  if(!open&&m.phase==='choose'){
    // The short bank keeps the mooring on the right. Give the wave its own slot.
    const xx=bridge&&progress===2?(h<112?X-79:X):w-(z&&r.root&&h<110?96:38)
    const yy=bridge&&h>=112?y+h-32:Y
    if(!r.heavy&&r.next>=8&&!(z&&progress===1&&!z.route)){
      if(r.hunt){
        const high=yy-11
        breaker(p,xx-7,high,Math.min(36,h*.30),t)
        p.box(xx-30,high+7,54,21,10,night,'#ffaf87')
        p.text('下浪 '+r.next,xx-3,high+17,13,'#ffbd94')
      }else{
        breaker(p,xx+7,yy+3,24,t)
        p.icon('go',xx-24,yy+3,15,paper)
      }
    }
    if(r.heavy&&key!=='rope'){
      breaker(p,xx-5,yy,Math.min(44,h*.47),t)
      if(r.left&&r.last!=='guard'){
        const lift=p.button('brace','守击挡浪',xx-29,yy-30,58,60)
        glow(p,xx,yy+lift,34,gold)
        p.circle(xx,yy+lift,20,'#103859',gold,2)
        emblem(p,m.player.id,1,xx,yy+lift+16,34)
      }else p.text('!',xx+6,yy-6,24,'#fff8a8','center',40,900,'#bf412a')
    }
  }
  if(!z&&r.left&&r.object&&key!=='rope'&&!open&&m.party.length>1&&m.phase==='choose')recipe(p,u,X-82,Y)
  if(z&&r.root&&m.phase==='choose'&&!open){
    const xx=progress===2||h<110?w-33:33,cy=Math.max(y+27,Y-Math.min(h*.26,31))
    if(r.canMoor){
      const yy=cy+p.button('moor','榕根稳船',xx-26,cy-26,52,52)
      p.circle(xx,yy,24+Math.sin(t*4),'#174537',gold,2)
      root(p,xx,yy,20)
    }else if(r.moored&&!z.rootUsed){
      rope(p,[xx,cy+8,xx+10,Y+8,X,Y+24])
      root(p,xx,cy,19);p.icon('check',xx+15,cy-10,15,mint)
    }else if(z.event==='榕根托船'){
      root(p,xx,cy,20);p.star(xx+15,cy-11,10,white)
      p.line([xx-16,cy+18,xx,Y+19,xx+24,Y+12],mint,4)
    }
  }
  if(big&&!z){
    for(let j=0;j<3;j++){
      const xx=22+24*j
      p.circle(xx,y+15,9,progress>j?mint:night,gold)
      if(progress>j)p.icon('check',xx,y+15,14,night)
      else p.text(String(j+1),xx,y+15,11,paper)
    }
  }
  c.restore()
  const motion=u.motion
  if(z&&u.panel==='play'&&!u.reduced&&motion&&motion.kind!=='join'&&!m.lastMoves.at(-1)?.secured&&
    (motion.damage||z.event==='拉回'||z.drift)&&now-motion.start<680){
    // Send the stroke to the exact bolt, boat or wheel used by this turn.
    const q=unit((now-motion.start)/680),k=ease(q/.64)
    const tint=z.drift?'#ff927a':motion.kind==='guard'?mint:gold
    const startX=Math.min(w*.49,w*.24+126),startY=y-Math.min(108,y*.31)
    c.save()
    c.globalAlpha*=Math.min(1,(1-q)*3)
    for(let j=0;j<17;j++){
      const f=unit(k-j*.022),a=1-j/17
      const dx=startX+(aimX-startX)*f+Math.sin(f*Math.PI)*w*.048
      const dy=startY+(aimY-startY)*f
      if(f>0&&f<1){p.circle(dx,dy,4*a,tint);p.circle(dx,dy,2*a,white)}
    }
    if(q>=.48){
      const v=unit((q-.48)/.52)
      glow(p,aimX,aimY,42,tint,.62)
      circleRing(p,aimX,aimY,11+30*v,tint,3*(1-v))
      for(let j=0;j<6;j++)p.star(aimX+(15+v*23)*Math.cos(j*tau/6),aimY+(15+v*23)*Math.sin(j*tau/6),4*(1-v),tint)
    }
    c.restore()
  }
}

export function lantern(p:Paint,x:number,y:number,light:boolean){
  cabin(p,x,y+3,.64,light,0)
}
function recipe(p:Paint,u:Frame,x:number,y:number){
  const m=u.model,r=m.reef!,o=r.object
  if(r.current||!r.left||r.float)return
  const a=o==='ferry'&&r.last==='burst'?[0]:o==='leaf'||o==='bridge'?[0,0]:o==='ferry'||o==='bell'?[2]:o==='bubble'||o==='rope'||o==='anchor'?[1]:[]
  if(!a.length||a[0]===1&&(!r.heavy||r.last==='guard'||!r.moves.guard.target)||!u.compass&&a[0]!==1)return
  const b=a.length*32+38
  p.box(x-b/2,y-18,b,36,15,night,'#5097a6')
  a.forEach((k,i)=>{
    const l=x-b/2+18+32*i
    emblem(p,m.player.id,k,l,y+14,28)
    if(a.length===2&&i===0&&r.last==='light')p.icon('check',l+9,y-7,13,mint)
  })
  p.icon('go',x+b/2-17,y,17,gold)
}
function linkEffect(p:Paint,u:Frame,mid:number,y:number,x:number,top:number,side:number,quay:number){
  const tint=side?mint:gold,aim=aimEffect(u),r=u.model.reef!
  const active=aim?aim===(side?r.steady:r.pull):u.mechanismPeek
  // A stacked deck starts exactly at the ends of the two ropes in
  // waterfront(). In landscape the controls occupy a separate pane.
  const s=Math.min(1,quay/101)
  const start=quay?mid+(side?1:-1)*56*s:mid
  const from=quay?y-quay*.48-3+42*s:y+55
  const turn=quay?y+8:y+55
  const path=quay?[start,from,x,turn,x,top+3]:[mid,y+50,mid,y+55,x,turn,x,top+3]
  p.line(path,night,7)
  p.line(path,tint,active?4:2.7)
  if(active||!aim&&!u.reduced){
    const v=u.reduced?1:(Date.now()/920)%1
    const t=Math.min(1,v*1.6)
    const px=start+(x-start)*t,py=from+(turn-from)*t+Math.max(0,(v-.625)/.375)*(top+3-turn)
    glow(p,px,py,13,tint,.9);p.star(px,py,6,white)
  }
  p.circle(x,top+3,active?6:4,active?white:tint,tint,1)
}
export function helm(p:Paint,u:Frame,w:number,y:number,h:number,quay=0){
  const m=u.model,r=m.reef!,t=u.reduced?0:Date.now()*.001
  const W=Math.min(640,w-20),x=(w-W)/2,mid=w/2,cy=y+35
  const hint=!!r.hunt&&m.round<=2||!!u.compass||!!r.current?.drift||m.total===0&&m.round===1||m.total===1&&m.index===1&&m.round===1||m.aid>0&&m.round<4||(r.current?r.current.stalls>=2:r.n>=5&&!!r.object)
  const cx=x+W-24
  if(!r.ready){
    const off=p.button('compass','看一招',cx-24,cy-24,48,48)
    p.circle(cx,cy+off,20,u.compass?'#488c81':'#17405c',u.compass?gold:'#7fbcd6',2)
    if(r.current){
      const c=p.c
      c.save();c.translate(cx-4,cy+off-6);c.scale(.74,.74);finger(p,0,0);c.restore()
    }else p.text('?',cx,cy+off,23,gold)
  }
  if(r.ready){
    if(r.current)return lockChoice(p,u,x,y,W,h,t,quay)
    const final=!hasMechanismChoice(r)
    const W2=final?Math.min(r.ready==='rope'?190:330,r.ready==='rope'?W*.62:W):W/2-5
    const pullable=['rope','bubble','anchor','bridge'].includes(r.ready)
    if(final&&pullable){
      for(const side of [-1,1]){
        const a=mid+side*(final?81:62)
        p.line([a-6,cy-5,a,cy+1,a+6,cy-5],mint,3)
        p.line([a-6,cy+2,a,cy+8,a+6,cy+2],gold,3)
      }
    }
    if(final&&!r.finish&&r.ready!=='bridge'){
      cloud(p,mid-22,cy,16)
      if(r.pull?.fog)p.text('−'+r.pull.fog,mid+16,cy,21,white)
      else p.icon('check',mid+15,cy,20,mint)
    }else if(final){
      // The action finishes a rescue. A heart here used to promise healing
      // even when neither health nor charge had changed.
      const key=r.ready
      if(key==='bridge')planks(p,mid-55,cy,39,0)
      else if(key==='rope'){
        braid(p,mid-60,cy+2,mid-40,cy-4,4,true,t)
        braid(p,mid-31,cy+3,mid-17,cy-1,4,true,t)
      }else{
        const ctx=p.c
        ctx.save();ctx.translate(mid-36,cy);ctx.scale(.51,.51);prop(p,key,0,0,t);ctx.restore()
      }
      p.icon('go',mid,cy,19,paper)
      if(key==='rope'){
        planks(p,mid+16,cy+3,43,0)
        braid(p,mid+16,cy-7,mid+57,cy-7,3,true,t)
        p.circle(mid+36,cy-7,5,oak,gold,2)
      }else if(key==='bridge')p.sprite(m.player.index,mid+34,cy+19,39)
      else cloud(p,mid+34,cy,15)
      medal(p,'check',mid+57,cy-9,11)
    }else p.text(labels[r.ready],mid,cy,22,gold)
    const H=h-87,top=y+68
    for(let j=0;j<(final?1:2);j++){
      const xx=final?mid:x+W2/2+j*(W2+10)
      const title=!j&&m.duet?.broken&&(r.pull?.held||r.pull?.fog===m.fog)?labels[r.ready]+'合击':final?labels[r.ready]:r.ready==='rope'?j?'稳稳拉':'用力拉':j?'扶稳':'用力'
      const gain=j?r.steady:r.pull
      const benefit=gain?(gain.fog?'，消雾 '+gain.fog:'')+(gain.energy?'，蓄力加 '+gain.energy:gain.health?'，回复 '+gain.health:''):''
      const yy=top+p.button((j?'steady-':'lift-')+r.ready,title+benefit,xx-W2/2,top,W2,H)
      const lit=aimEffect(u)===gain&&!!gain
      tablet(p,xx-W2/2,yy,W2,H,j?'#24887d':'#24699f',j?'#0d5356':'#123969',j?mint:gold,lit||!!u.mechanismPeek&&!aimEffect(u))
      if(!final){
        linkEffect(p,u,mid,y,xx,yy,j,quay)
        const both=!!(gain?.fog&&(gain.energy||gain.health)),gap=Math.min(36,W2*.22)
        const iy=yy+H*.37,tx=both?xx-gap:xx
        if(gain?.fog){
          cloud(p,tx-19,iy,15)
          p.text('−'+gain.fog,tx+13,iy,19,white,'center',36)
        }
        if(gain?.energy||gain?.health){
          const ax=both?xx+gap:xx
          if(gain.energy){
            ring(p,ax-19,iy,13,m.energy+gain.energy)
            p.icon('bolt',ax-19,iy,17,gold)
          }else p.icon('heart',ax-19,iy,25,'#ff999a')
          p.text('+'+(gain.energy||gain.health),ax+13,iy,19,white,'center',36)
        }
        if(!gain?.fog&&!gain?.health&&!gain?.energy)p.icon('check',xx,iy,24,mint)
        const guest=r.visitor?.choice===(j?'steady':'pull')
        if(guest&&r.visitor){
          const face=xx+W2*.32
          glow(p,face,yy+H*.75,21,gold)
          p.sprite(({F05:16,F08:25,F10:31} as Record<string,number>)[r.visitor.guest],face,yy+H*.75+14,32)
          p.star(face+11,yy+H*.75-12,5,paper)
        }
        p.text(title,xx-(guest?16:0),yy+H*.74,19,lit?gold:white,'center',W2-(guest?56:16))
      }else{
        const mx=xx-44,my=yy+H*.5
        if(r.ready==='bridge'){
          planks(p,mx-23,my,46,0)
          p.line([mx-8,my-18,mx,my-9,mx+8,my-18],gold,4)
        }else if(pullable)grip(p,mx,my,.8,t,0,true)
        else prop(p,r.ready!,mx,my,t)
        p.text(title,xx+24,my,r.ready==='rope'?22:21,gold,'center',W2-64)
      }
    }
    return
  }
  const fork=r.object==='ferry'&&r.current&&!r.current.route
  // The wave belongs to the scene. The two lights count moves, not damage.
  const badges=!!m.formation&&r.left>0&&m.round<3
  const weaving=badges&&m.race?.weave
  const waveX=weaving?x+42:badges?x+24:x+36
  if(weaving)loom(p,waveX,cy-8,25,weaving.board.filled)
  else if(r.current?.drift)artPart(p,r.object==='bridge'?'wheel':r.object==='anchor'?'anchor':'boat',waveX,cy-9,32)
  else if(fork)artPart(p,'wheel',waveX,cy-8,30)
  else if(r.heavy){
    if(r.current){
      glow(p,waveX,cy-9,29,'#ff7147',.68)
      circleRing(p,waveX,cy-9,22+1.4*Math.sin(4*t),'#ff9869',2.4,1,Math.PI*.87,Math.PI*1.26)
    }
    breaker(p,waveX,cy-8,24,t)
  }
  else crestWave(p,waveX,cy-6,23,t)
  p.text(r.current?.drift?moveName(m,'light'):fork?'':(r.heavy?'大浪 ':'浪 ')+r.hit,waveX,cy+15,14,r.heavy?'#ffbc95':paper)
  const closer=r.closer?m.party.find(v=>v.id===r.closer):undefined
  const charged=r.finisher||!!closer
  if(!badges&&(r.left&&m.duel||!r.left&&charged))p.text(r.left?(m.round===1?'起手':'接力'):'满能量',x+117,cy+17,13,gold)
  const crew=m.party.filter(a=>a.id!==m.player.id)
  const showWave=r.hunt&&r.left===2&&!crew.length&&r.last!=='guard'&&m.fog>r.moves.guard.damage
  if(badges){
    const step=Math.min(58,(W-136)/3),l=cx-26-step*3,k=(x+51+l)/2
    flagCrew(p,m,l,cy,step,true)
    if(weaving){
      if(l-x>128)scoreFlag(p,k+13,cy,13,m.race!.tier,weaving.start)
    }else if(m.race){
      scoreFlag(p,k,cy-9,12,m.race.tier)
      p.text('★'+m.race.current,k,cy+15,14,gold,'center',l-x-52)
    }else{
      flameSlot(p,k-9,cy-9,true,.73)
      flameSlot(p,k+9,cy-9,r.left>1,.73)
      p.text(m.round===1?'起手':'接棒',k,cy+15,14,gold)
    }
  }else{
    if(showWave){
      // Shield now -> no shield on the next wave. The forecast is from reef.tide.
      const a=x+151,b=cx-26,y0=cy-23,d=b-a
      p.box(a,y0,d,46,12,'#062339','#437791')
      artPart(p,'shield',a+d*.16,cy+1,26)
      p.icon('go',a+d*.33,cy,14,paper)
      const R=r.next>=8,center=a+d*.68
      if(R)breaker(p,center-10,cy-8,13,t)
      else crestWave(p,center-10,cy-8,14,t)
      p.text(''+r.next,center+9,cy-9,15,R?'#ffb792':paper)
      p.text('盾歇',center,cy+10,13,'#ffb792')
    }else if(r.left&&crew.length){
      crew.forEach((v,j)=>{
        const xx=cx-51*(crew.length-j)
        if(m.crew){pickCrew(p,m,v,xx,cy,'swap-'+v.id);return}
        const off=p.button('swap-'+v.id,'换上'+v.name,xx-24,cy-24,48,48,m.swapped)
        p.circle(xx,cy+off,21,'#24616b',m.swapped?'#456b7c':mint,1.7)
        p.sprite(v.index,xx,cy+off+17,37)
        if(m.pose&&!m.swapped&&!m.tagged&&m.round>1)medal(p,bonds[pairing(m.player.id,v.id)].icon,xx+14,cy+12,10)
        const pass=r.passes[v.id]
        if(!m.swapped&&(pass||v.id===r.partner)){
          const n=pass?['light','guard','burst'].indexOf(pass):v.id==='F04'?1:0
          p.circle(xx,cy,23,'transparent',gold,3)
          p.circle(xx-14,cy-13,12,night,gold,2)
          emblem(p,v.id,n,xx-14,cy-2,23)
        }
        if(!m.swapped&&m.bow&&!m.tagged&&m.round>1&&!m.scales.rainbow.includes(m.stage.node)){
          rainbowGem(p,xx+14,cy-12,9)
        }
        if(!m.swapped&&(!m.pose||m.tagged||m.round===1))p.icon('swap',xx+14,cy+14,15,gold)
      })
    }else if(!r.current&&r.object==='rope'&&r.left&&r.heavy){
      const X=cx-82
      emblem(p,m.player.id,1,X-26,cy+16,33)
      p.icon('go',X,cy,14,gold);artPart(p,'ring',X+25,cy,25)
    }else if(!r.current&&r.object&&r.left)recipe(p,u,r.left?cx-80:mid,cy)
    if(r.left){
      fillOars(p,u,w,y,Date.now())
    }
  }
  const top=y+66,bottom=y+h-14,H=bottom-top
  if(!r.left){
    if(charged){
      const solo=firstBurst(m),more=solo?0:Math.max(84,W*.28),gap=solo?0:9,span=W-more-gap,L=x+more+gap,fx=L+span*.5
      if(!solo){
      const ty=top+p.button('charge','再点灯，保留大招',x,top,more,H)
      tablet(p,x,ty,more,H,'#245874',night,'#5b9ab1')
      cabin(p,x+more/2,ty+H*.36,.66,false,t)
      p.text('再点灯',x+more/2,ty+H*.75,16,paper)
      }
      const title=closer?'换上'+closer.name+'，接力大招能打掉最后的雾':m.player.burst+'，满能量直接击破雾怪'
      const yy=top+p.button(closer?'swap-'+closer.id:'burst',title,L,top,span,H)
      tablet(p,L,yy,span,H,closer?'#188478':'#ee9332',closer?'#103f5b':'#932f31',gold,true)
      const R=Math.min(H*.32,span*.152),mx=L+span*.21,my=yy+H*.5
      glow(p,mx,my,R*1.55,'#ffda72',.87)
      if(closer)p.sprite(closer.index,mx,my+R,R*2)
      else emblem(p,m.player.id,2,mx,my+R,R*2)
      ring(p,mx,my,R,2)
      for(let j=0;j<7;j++)p.star(mx+Math.cos(t*2+j*6.28/7)*R*1.14,my+Math.sin(t*2+j*6.28/7)*R*1.14,3+j%3,gold)
      p.text(closer?'换上'+closer.name:m.player.burst,fx+span*.14,yy+H*.36,22,white,'center',span*.58,900,ink)
      p.icon(closer?'swap':'bolt',fx-span*.01,yy+H*.68,20,gold)
      p.text(closer?'接力破雾':'一击破雾',fx+span*.18,yy+H*.68,16,'#fff5bb','center',span*.47)
      if(hint||closer)finger(p,mx+R*.62,my+R*.5,t)
      return
    }
    if(m.energy>0){
      // Preserve the charged move in its normal column. Both halves only open the lamp.
      const tile=(W-16)/3,l=x+W-tile,mx=l+tile/2,bw=W-tile-8
      const off=p.button('charge',m.duel?'点灯接力':m.energy===2?'大招已满，答题点灯补两招':'答题点灯补两招，保留蓄力',x,top,W,H)
      const y0=top+off,yy=y0+H*.48,full=m.energy===2
      const sz=Math.min(57,H*.47),center=y0+sz*.5+4
      keySkin(p,x,y0,bw,H,true,p.hover==='charge')
      const lampX=x+bw*.26
      p.circle(lampX,yy,25,night,paper,2)
      cabin(p,lampX,yy+1,.72,false,t)
      p.text('答题点灯',x+bw*.68,yy-13,19,oak,'center',bw*.49)
      const q=x+bw*.68
      for(const j of [-1,1]){
        p.circle(q+j*16,yy+15,13,night,paper,1)
        flameSlot(p,q+j*16,yy+15,true,.90)
      }
      const fly=u.reduced?1:Math.min(1,(t*1.08)%1.48)
      if(fly<1)stream(p,x+114,cy+7,lampX,yy-22,fly,20,gold,3)
      if(hint||!m.total)finger(p,lampX+16,yy+5,t)
      tablet(p,l,y0,tile,H,'#183953',night,full?gold:'#6387a0',false)
      if(full)glow(p,mx,center,sz*.79,'#ffb741',.36)
      p.c.save();p.c.globalAlpha=full?.86:.48
      emblem(p,m.player.id,2,mx,y0+sz+4,sz);p.c.restore()
      ring(p,mx,center,sz*.51,m.energy)
      p.text(full?'先点灯':'蓄力 1/2',mx,y0+H*.78,15,full?gold:paper,'center',tile-8)
      sparkToMove(p,u,x,top,tile,H)
      return
    }
    const B=Math.min(330,W-6),hh=Math.min(83,H-4),l=mid-B/2
    const base=top+H/2-hh/2
    const oy=base+p.button('charge',m.duel?'点灯，答对后接力':'点灯，答对后出两招',l,base,B,hh)
    const yy=oy+hh/2
    keySkin(p,l,oy,B,hh,true,p.hover==='charge')
    const lampX=mid-94
    glow(p,lampX,yy,46,'#fffcb5',.86)
    p.circle(lampX,yy,28,'#083252','#fffcc2',2)
    cabin(p,lampX,yy+4,.8,false,t)
    p.text('点灯',mid-32,yy-10,21,oak)
    p.text(m.duel?'答对接力':'答对出两招',mid-32,yy+14,13,oak)
    const q=mid+17
    p.circle(q,yy,16,'#12576a',paper,1.6);p.icon('book',q,yy,20,white)
    p.icon('go',mid+43,yy,16,oak)
    for(const j of [0,1]){
      const xx=mid+69+j*32
      p.circle(xx,yy,14,'#123c59',paper,1.4)
      flameSlot(p,xx,yy,true,1)
    }
    flare(p,l+22+(B-44)*(.5+.49*Math.sin(t*1.58)),oy+1,5+2*Math.cos(t*2),gold)
    if(!m.total||hint)finger(p,mid-76,yy+5,t)
    return
  }
  if(r.winch){
    // Both previews are real attacks. A lamp charge is still required to reach this choice.
    const pull=!!r.current?.drift,ids=pull?['light','burst'] as const:['guard','burst'] as const
    for(const [j,id] of ids.entries()){
      const option=m.options.find(o=>o.skill===id),B=(W-8)/2,L=x+j*(B+8),cx=L+B/2
      const label=pull?j?'拉回稳桩':'留力拉回':j?'破浪稳桩':'举盾稳桩'
      const yy=top+p.button(id,option?label+'，'+describeMove(m,option):'蓄力不足',L,top,B,H,!option)
      tablet(p,L,yy,B,H,j?'#b45126':'#216c87',j?'#652833':'#113957',j?gold:mint,true,!option)
      const s=Math.min(40,B*.25,H*.37),v=yy+H*.28
      if(pull)artPart(p,'boat',cx-s,v,s)
      else emblem(p,m.player.id,j?2:1,cx-s,v+s*.52,s)
      p.icon('go',cx,v,18,paper)
      if(j||!pull)artPart(p,'anchor',cx+s,v,s)
      else{
        breaker(p,cx+s+7,v+6,s*.48,t)
        artPart(p,'shield',cx+s-5,v-2,s*.77)
      }
      p.text(label,cx,yy+H*.61,Math.min(19,H*.18),white)
      const row=yy+H*.83
      ring(p,cx-36,row,11,option?.energy??0)
      const heal=option?option.health-m.hp:0
      p.text(!option?'蓄力不足':j?heal?'稳桩  ♥ +'+heal:'稳桩 +1':pull?'下招挡浪':'留住蓄力',cx+13,row,14,j?gold:mint,'center',B-48)
    }
    return
  }
  if(r.current&&r.object==='ferry'&&!r.current.route)return routes(p,u,x,top,W,H,t)
  const B=(W-16)/3,colors=[['#397fb2','#12487d','#81deff'],['#238e83','#105561','#82ffe3'],['#d2552f','#772332','#ffcb7c']]
  const moves=['light','guard','burst'] as const
  if(m.openings[0]?.route){
    // Two aligned rows on phones. On a short landscape deck use one
    // wider row, still with a dedicated blue and gold position.
    const compact=H<96,base=compact?W*.47:W
    const skills=m.options.filter(o=>o.skill!=='burst'||m.energy>=2)
    const span=(base-5*(skills.length-1))/skills.length,rh=compact?H:Math.max(42,H*.43)
    skills.forEach((o,i)=>{
      const id=o.skill,j=moves.indexOf(id),off=id==='guard'&&r.last==='guard',l=x+i*(span+5)
      const Y=top+p.button(id,describeMove(m,o),l,top,span,rh,off)
      tablet(p,l,Y,span,rh,colors[j][0],colors[j][1],colors[j][2],false,off)
      const sz=Math.min(rh*.68,32,span*.36)
      const icon=span>98?l+sz*.68:l+span/2
      emblem(p,m.player.id,j,icon,Y+rh/2+sz*.45,sz)
      if(span>98){
        p.text(moveName(m,id),l+span*.62,Y+rh*.31,15,white,'center',span*.62)
        p.text('−'+r.moves[id].damage+'  ♥ '+(o.health<m.hp?'−'+(m.hp-o.health):'✓'),l+span*.62,Y+rh*.72,13,paper,'center',span*.62)
      }
      if(off)p.line([icon-11,Y+rh*.24,icon+11,Y+rh*.76],'#ff9272',3)
    })
    const dx=compact?base+6:0,dy=compact?0:rh+5,w=(W-dx-6)*.5
    m.openings.forEach((v,i)=>openingTile(p,u,i,x+dx+(v.route==='gold'?w+6:0),top+dy,w,H-dy))
    return
  }
  moves.forEach((id,j)=>{
    const a=r.moves[id],l=x+j*(B+8),mx=l+B/2
    const delta=advance(m,id)
    const off=j===2&&m.energy<2||j===1&&r.last==='guard'
    if(off&&(j===2||m.energy>=2)){
      if(H>=94&&m.openings.length>=2&&!m.openings[0].second){
        const row=(H-4)*.5
        openingTile(p,u,0,l,top,B,row)
        openingTile(p,u,1,l,top+row+4,B,row)
        return
      }
      if(openingTile(p,u,0,l,top,B,H))return
    }
    if(off){
      // Keep the skill's place, but don't render a raised button for a timer.
      const cy=top+H*.48,R=Math.min(24,H*.25,B*.26)
      p.c.save()
      p.c.globalAlpha*=.55
      emblem(p,m.player.id,j,mx,cy+R*.64,R*1.47)
      p.c.restore()
      if(j===2){
        ring(p,mx,cy,R,m.energy)
        p.icon('bolt',mx+R*.74,cy-R*.72,15,gold)
      }else{
        circleRing(p,mx,cy,R,'#85a9bf',2.5,1,-Math.PI*.5,Math.PI)
        p.line([mx,cy-R*.7,mx,cy,mx+R*.55,cy+R*.24],paper,2.6)
      }
      return
    }
    const guiding=badges&&m.onTrack
    const lit=guiding?!off&&watchMove(m,id):!off&&(m.tricks[m.player.id]?.relay?m.tricks[m.player.id]?.skill===id:r.hint===id&&(hint||!!r.current))
    const jewel=!off&&(delta>0||a.rescue?.relay||a.scene==='传火'||a.scene==='压绳')
    const trick=guiding?undefined:m.tricks[m.player.id]
    const focus=trick&&trick.skill===id&&!off
    const title=focus&&trick.relay?trick.name:moveName(m,id)
    const result=m.options.find(o=>o.skill===id)
    const locked=j===1?'盾歇一招':'蓄力 '+m.energy+'/2'
    const warning=j===1&&showWave&&result?'，下一浪 '+r.next+'，盾歇一招':''
    const Y=top+p.button(id,result?describeMove(m,result)+warning+(result.bonus?'，可合击带贝':''):title+'，'+locked,l,top,B,H,off)
    const [from,to,rim]=colors[j]
    tablet(p,l,Y,B,H,from,to,lit||jewel?gold:rim,!!(lit||jewel),off)
    const size=Math.min(H*.47,57)
    if(id==='burst'||jewel||lit){
      glow(p,mx,Y+size*.52,size*.78,id==='burst'?'#ffb731':j===0?'#70dfff':mint,.50)
      const ang=t*2+j
      for(let e=0;e<5;e++){
        const a=ang+tau*e/5
        p.star(mx+Math.cos(a)*size*.54,Y+size*.58+Math.sin(a)*size*.41,2+e*.57,e%2?white:gold)
      }
    }
    emblem(p,m.player.id,j,mx,Y+size+4,size)
    p.text(title,mx,Y+H*.65,Math.min(18,H*.16),white,'center',B-9,800,ink)
    if(j===2){
      ring(p,mx,Y+size/2+4,size*.51,m.energy)
      if(m.currentPower){
        p.box(l+B-34,Y+4,31,19,8,night,gold)
        p.text('+'+m.currentPower,l+B-19,Y+13,13,gold)
      }
    }
    const ey=Y+H*.846
    if(!result)p.text(locked,mx,ey,14,'#c6d7e1')
    else{
      const hp=result.health-m.hp,danger=!!result.rescue?.drift||!result.health
      const scene=sharedRope(m)?'':result.duet?.combo||result.duet?.broken&&!m.duet?.broken&&result.object?eventName(m,result):
        result.object?'可'+labels[result.object]:result.held?'星弓出击':r.current?eventName(m,result):''
      if(scene){
        const gain=delta>0?' +'+delta:''
        p.text(scene+gain,mx,ey,15,danger?'#ffc1ad':result.object||delta?gold:mint,'center',B-7)
        if(hp){
          p.box(l+3,Y+4,39,20,9,night)
          p.icon('heart',l+11,Y+14,13,hp<0?'#ff978a':mint)
          p.text(shift(hp),l+29,Y+14,13,hp<0?'#ffb7a9':mint,'center',21)
        }
      }else{
        cloud(p,mx-32,ey,9)
        p.text(shift(-Math.min(m.fog,a.damage)),mx-13,ey,13,paper,'center',23)
        const shield=hp===0&&a.incoming>0&&a.shield>0
        if(shield)artPart(p,'shield',mx+8,ey,15)
        else p.icon('heart',mx+8,ey,14,hp<0?'#ff8d87':mint)
        p.text(shield?'挡住':hp?shift(hp):'安全',mx+26,ey,13,hp<0?'#ffb699':mint,'center',B*.29)
      }
      if(!off&&actionMark(p,m,id,l+B-15,Y+15)){/* paired with the portrait */}
      else if(result.bonus&&!off)pearlMark(p,l+B-15,Y+15,12)
      else if(result.energy>m.energy){
        p.box(l+B-39,Y+4,36,20,10,night,'#bb8b4f')
        p.icon('bolt',l+B-30,Y+14,14,gold)
        p.text('+'+(result.energy-m.energy),l+B-15,Y+14,12,gold)
      }
    }
    if(jewel&&!delta&&a.health===m.hp){
      p.circle(l+15,Y+14,11,night,gold,2)
      p.icon('swap',l+15,Y+14,16,gold)
    }
    if(focus){
      if(trick.relay&&!m.scales.rainbow.includes(m.stage.node))rainbowGem(p,l+16,Y+16,11)
      else relayMark(p,l+16,Y+16,trick.path==='guard',11)
    }else if(!guiding&&!off&&!trick?.relay&&!m.duet?.broken&&m.pose?.counter===id)medal(p,id,l+16,Y+(result?.object&&result.health!==m.hp||jewel&&!delta?38:16),12)
    if(lit&&hint)finger(p,mx+10,Y+H*.3,t)
    if(j===1&&showWave&&!off){
      const x0=l+B-17
      p.circle(x0,Y+16,13,night,'#eab48a')
      artPart(p,'shield',x0,Y+16,16)
      p.line([x0-8,Y+24,x0+8,Y+8],'#ff9272',3)
    }
    if(j===1&&(!a.shield||r.last==='guard'))p.line([mx-16,Y+9,mx+17,Y+size+4],'#ff8777',4)
  })
  sparkToMove(p,u,x,top,B,H)
}

// Use the same destination silhouette on the choice and on shore.
// Stock oil always lights the tower. Only the tender supplies the pier.
export function shoreLights(p:Paint,x:number,y:number,size:number,oil:boolean,t:number){
  const c=p.c
  c.save();c.translate(x,y);c.scale(size,size)
  p.line([-23,11,22,11],ink,5)
  p.line([-23,10,22,10],gold,1.7)
  p.line([7,10,10,-9,17,-9,20,10],'#fff4ce',1,true)
  p.line([8,5,19,0], '#de5443',4)
  p.box(8,-16,11,8,2,'#ffce52',night,1)
  p.line([5,-16,13,-23,22,-16],'#f5624a',1,true)
  glow(p,13,-12,16,gold,.75)
  p.circle(13,-12,3,white)
  for(const X of [-17,-4]){
    p.line([X,10,X,0],oak,3)
    p.box(X-4,-5,8,10,3,oil?gold:night,oil?white:'#7fa0bc',1.3)
    if(oil){glow(p,X,0,10,gold,.8);flare(p,X,-1,4+Math.sin(t),white)}
  }
  c.restore()
}
function routes(p:Paint,u:Frame,x:number,y:number,w:number,h:number,t:number){
  const m=u.model,r=m.reef!,b=(w-10)/2
  for(const fast of [false,true]){
    const id=fast?'burst':'light',off=fast&&m.energy<2,l=x+(fast?b+10:0),cx=l+b/2
    const title=fast?'抢渡 · 油艇留岸':'护送 · 两船同行',want=r.target===(fast?'fast':'escort')
    const dy=p.button(id,title+(fast?'，抢渡需要满蓄力，灯塔亮':'，护送油艇需挡大浪，岸灯和灯塔亮'),l,y,b,h,off),Y=y+dy
    const c=p.c
    tablet(p,l,Y,b,h,off?'#344e63':fast?'#a6482a':'#13797d',off?night:fast?'#5a2432':'#09395d',want?gold:fast?'#ffb673':mint,want||!off&&!fast&&!r.target,off)
    c.save();c.globalAlpha*=off?.42:1
    // A continuous tow across the water, or a tender physically tied to the quay.
    const z=Math.min(h/136,b/207,1.1)
    c.translate(cx,Y+h*.36);c.scale(z,z)
    const drift=u.reduced?0:Math.sin(t*2.3)*3
    const tug=fast?-67:-49+drift,ship=6+drift
    p.line([-93,17,93,17],'#b5f3ff55',1.4)
    if(fast){
      p.box(-95,-13,7,33,2,oak,gold,1.3)
      rope(p,[-91,-4,-79,7,tug,6])
      for(const j of [-1,1])p.line([-40,4+j*5,ship-13,4+j*5],paper,1.7)
    }else{
      braid(p,tug+9,9,ship-12,6,5,true,t)
      p.line([tug-40,6,tug-17,6],mint,2)
      p.line([tug-32,11,tug-12,11],paper,1.3)
    }
    c.save();c.translate(tug,7);c.scale(.63,.63);skiff(p,0,0,t,true);c.restore()
    c.save();c.translate(ship,4);c.scale(.78,.78);skiff(p,0,0,t);c.restore()
    p.icon('go',42,0,18,paper)
    shoreLights(p,75,1,1.11,!fast,t)
    c.restore()
    if(want)p.star(l+b-18,Y+18,9,gold)
    p.text(title,cx,Y+h*.645,17,off?'#b1c2cc':white,'center',b-13)
    if(off){
      ring(p,cx-41,Y+h*.85,11,m.energy)
      p.text('蓄力 '+m.energy+'/2',cx+14,Y+h*.85,14,paper);continue
    }
    const base=Y+h*.85,accent=fast?gold:mint
    if(fast){
      const cost=m.energy-(m.options.find(o=>o.skill===id)?.energy??0)
      p.icon('bolt',cx-44,base,17,gold)
      ring(p,cx-44,base,10,m.energy)
      p.text('−'+cost,cx-15,base,16,paper)
    }
    else{
      p.text('下招',cx-40,base,14,accent)
      emblem(p,m.player.id,1,cx-10,base+12,26)
    }
    const cleared=advance(m,id)
    for(let j=0;j<2;j++)p.box(cx+13+j*21,base-5,17,10,3,j<cleared?accent:night,accent,1.3)
    if(u.compass&&r.hint===id)finger(p,cx+25,Y+h*.4,t)
  }
}
function lockChoice(p:Paint,u:Frame,x:number,y:number,w:number,h:number,t:number,quay:number){
  const m=u.model,r=m.reef!,key=r.ready!,bonus=r.steady
  const one=!hasMechanismChoice(r)
  const width=one?Math.min(w,342):(w-10)/2,mid=x+w/2
  const title=key==='anchor'?'扣锚撑桥':key==='bridge'?'落桥回家':'开船'
  const cy=y+34,compact=one&&key!=='ferry',top=y+(compact?22:65),H=h-(compact?44:84)
  const part=key==='bridge'?'bridge':key==='anchor'?'anchor':'wheel'
  if(key==='ferry'){
    // The hulls in the scene already show who crossed. Only the launch remains here.
    artPart(p,'wheel',mid-50,cy,34)
  }else if(!one)artPart(p,part,mid-53,cy,30)
  if(!compact)p.text(title,key==='ferry'?mid+21:mid+18,cy,20,gold)
  for(let j=0;j<(one?1:2);j++){
    const cx=one?mid:x+width/2+j*(width+10),l=cx-width*.5
    const gain=bonus?.health||bonus?.energy||0
    const label=one?title:j?!gain?'扶稳':bonus?.health?'回血':'蓄力':'下招'
    const id=(j?'steady-':'lift-')+key
    const guest=r.visitor?.choice===(j?'steady':'pull')
    const route=key==='ferry'?(r.current?.route==='fast'?'客船先过，':'两船同过，'):''
    const Y=top+p.button(id,route+title+'，推进一格'+(one?key==='bridge'?'':'，下招护盾 +2':'，'+(j?label+(gain?' +'+gain:''):'下招护盾 +2')),l,top,width,H)
    tablet(p,l,Y,width,H,j?'#167d75':'#24699f',j?'#083e47':'#103457',j?mint:gold,guest||one||!!u.mechanismPeek&&!aimEffect(u)||aimEffect(u)===(j?bonus:r.pull))
    if(one){
      artPart(p,part,cx-50,Y+H*.51,44)
      p.text(title,cx+24,Y+H*(key==='bridge'?.5:.38),22,white)
      if(key!=='bridge'){
        artPart(p,'shield',cx,Y+H*.73,23)
        p.text('+2',cx+25,Y+H*.73,17,gold)
      }

      continue
    }
    linkEffect(p,u,mid,y,cx,Y,j,quay)
    const yy=Y+H*.38,benefit=Y+H*.75
    const radius=Math.min(H*.26,30),tint=j?mint:gold
    const icon=cx-(guest?14:0)
    glow(p,icon,yy,radius*1.6,tint,.55)
    if(!j)artPart(p,'shield',icon,yy,radius*1.82)
    else if(bonus?.health)p.icon('heart',icon,yy,radius*1.54,'#ff928d')
    else if(bonus?.energy){ring(p,icon,yy,radius*.69,m.energy+1);p.icon('bolt',icon,yy,radius,gold)}
    else p.icon('check',icon,yy,radius,mint)
    const effect=j?label:'下招盾'
    p.box(cx-54,benefit-14,108,28,14,night,tint)
    p.text(effect+(j&&!gain?'':' +'+(j?gain:2)),cx,benefit,16,tint,'center',95,800,night)
    if(guest){
      const face=cx+width*.34
      glow(p,face,yy,27,gold)
      p.sprite(({F05:16,F08:25,F10:31} as Record<string,number>)[r.visitor!.guest],face,yy+15,35)
      p.star(face+7,yy-14,5,paper)
    }

  }
}

function sharedRope(m:Frame['model']){
  return !!m.reef?.left&&!m.reef.float&&m.options.length>1&&m.options.every(o=>o.object==='rope'&&!o.duet?.combo&&!o.bonus)
}
