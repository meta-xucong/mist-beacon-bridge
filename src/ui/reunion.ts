import {objectArt} from './harborArt.ts'
import {piece,carrier,convoy} from './voyageArt.ts'
import {mooring} from './signalArt.ts'
import {coastLantern,lightPath} from './panorama.ts'
import {type Paint,ink,mint,paper,gold,white} from './paint.ts'
import {artPart} from './atelier.ts'
import {flare,glow,ease} from './shine.ts'
import {braid,crestWave} from './rigging.ts'
import {skiff,shoreLights} from './waterfront.ts'
import {cargo,sentHome} from './tale.ts'
import type {Frame} from './model.ts'

type Model=Frame['model']
const clamp=(n:number)=>Math.max(0,Math.min(n,1))
// These are three distinct painted poses. During the approach the girl's
// feet follow the pier. The final still also works for reduced motion.
export function welcome(p:Paint,x:number,y:number,mother:number,hug:number,t:number,scale=1){
  if(hug<.72){
    const steps=Math.sin(hug*Math.PI*4)
    piece(p,'kneel',mother,y-46*scale,93*scale)
    piece(p,'runner',x,y-(36+Math.abs(steps)*6)*scale,57*scale)
    if(hug>0&&t)for(let j=0;j<3;j++){
      const phase=(j/3+t*2)%1
      p.circle(x-(13+24*phase)*scale,y-9*phase,2*(1-phase),gold)
    }
  }else{
    const together=(x+mother)*.5
    glow(p,together,y-58*scale,80*scale,'#ffb232',.45+(1-hug))
    piece(p,'embrace',together,y-50*scale,107*scale)
    if(hug<1)for(let j=0;j<7;j++){
      const angle=j*.61-.26,rad=54+(hug-.72)*86
      flare(p,together+Math.cos(angle)*rad*scale,y-(44+Math.sin(angle)*rad)*scale,(1-hug)*16,gold)
    }
  }
}

// A single wide shot stays readable if the player skips animation or reloads.
// The crest on the letter, the child's cap and the waiting parent match.
export function reunion(p:Paint,m:Model,x:number,base:number,width:number,height:number,t:number,elapsed:number){
  const c=p.c,a=m.area,posted=sentHome(m),home=a===3
  const k=Math.min(width/336,height/(home?169:232),1.72)
  const u=ease(clamp((elapsed-.16)/.99)),hug=home?ease(clamp((elapsed-.48)/.86)):0
  const saved=!!m.homeward.ports[4]?.best
  c.save();c.translate(x,base);c.scale(k,k)
  const horizon=home?0:-43
  const sailHome=home&&!saved?ease(clamp((elapsed-1.48)/1.08)):0
  const hull=-97+(home?-5:4)*u-11*sailHome
  const kid=hull+14+(home?100*hug+11*sailHome:0),mum=61-(home?13*hug:0)
  glow(p,60,-83+horizon,109,a>1?'#ffbe65':'#8de7ff',.47)
  for(let n=0;n<8;n++)crestWave(p,-145+n*37,-14+Math.sin(t*3+n)*2,34,t+n)
  if(!a&&m.docking){
    // The closing panorama follows this crossing, never the trophy case.
    // Freeze on the actual moorings if motion has been disabled.
    const escort=m.docking.route==='escort',sail=ease(clamp((elapsed-.05)/.93))
    const lower=ease(clamp((elapsed-.96)/.46))
    const deck=-136
    for(const side of [-1,1]){
      const post=side*60
      // Pilings sit behind the passing boats. The post cannot drift with the span.
      objectArt(p,'trestle',side*104,deck+34,88,69)
      for(const foot of [side*78,side*130])crestWave(p,foot,deck+67,21,t)
      artPart(p,'tower',post,deck-14,28)
      const span=side<0?1:-1
      c.save();c.translate(post,deck);c.rotate(-span*(1-lower)*.66)
      artPart(p,'board',span*30,0,61,10)
      p.line([0,-8,span*58,-8],gold,2.6)
      for(let i=1;i<5;i++)p.line([span*i*12,-1,span*i*12,-9],'#b57232',2)
      c.restore()
      p.line([post,deck-46,side*17,deck-7-33*(1-lower)],gold,2)
      for(let n=0;n<3;n++)artPart(p,'board',post+side*(17+n*30),deck,32,10)
    }
    const red=-52+sail*160,green=escort?red-73:-121,water=-40
    if(escort)braid(p,green+17,water-4,red-22,water-3,4,true,t)
    else{
      p.line([-155,water+6,-155,water-23],gold,6)
      braid(p,-155,water-15,green-17,water-3,3,true,t)
    }
    skiff(p,red,water,t)
    c.save();c.translate(green,water);c.scale(.78,.78);skiff(p,0,0,t,true);c.restore()
    shoreLights(p,108,deck-21,1.48,escort&&sail>.84,t)
    if(escort&&sail>.8)flare(p,91,deck-30,7,gold)
    if(lower>.75){
      glow(p,0,deck-8,18,mint,.6)
      p.circle(0,deck-8,12,ink,mint,2)
      p.icon('check',0,deck-8,17,mint)
    }
    c.restore()
    return
  }
  // Before landfall the house is in a separate, raised memory bubble.
  c.save()
  if(!home){
    const cx=81,cy=-144
    for(let i=0;i<3;i++){
      const dx=-46+i*24,dy=-87-13*i+2*Math.sin(t*2+i)
      p.circle(dx,dy,4+i*2,'#184477',paper,1.6)
    }
    glow(p,cx,cy,94,'#74edff',.48)
    p.circle(cx,cy,82,'#0030599e',gold,2.4)
    p.circle(cx,cy,77,p.grad(cy-77,154,'#142555','#387795','#084761'),paper,2)
    c.beginPath();c.arc(cx,cy,76,0,Math.PI*2);c.clip()
    for(let n=0;n<11;n++)p.star(cx+58*Math.sin(n*3.5),cy+64*Math.cos(n*1.1),n%3+2,gold)
    c.translate(0,horizon-13)
  }
  const lit=a>1?(a===3?1:u):0
  objectArt(p,'landing',74,-1,172,48)
  if(lit<1)objectArt(p,'darkHome',111,-84,102,128)
  if(lit){
    c.save();c.globalAlpha*=lit
    objectArt(p,'litHome',111,-84,102,128)
    glow(p,111,-60,47,'#ffad36',.6)
    c.restore()
  }
  if(home)for(const spot of [6,78,141])crestWave(p,spot,18,23,t)
  if(!home)piece(p,'kneel',mum,-64,83)
  c.restore()
  // The workboat can stay behind while the mail from an earlier crossing
  // is already in the house. Only this run supplies the boat's position.
  if(!home&&a&&m.sea){
    const both=m.sea.boats===2,x=both?11+56*u:-110,y=both?-4:-138
    if(both){
      for(let j=0;j<3;j++)crestWave(p,x-36+j*23,y-1,24,t+j)
    }else{
      p.box(x-52,y-68,98,78,26,'#04233ec4','#a3ccdcaa',1.6)
      p.line([x-40,y,x+39,y],'#84dbdc',1.6)
      mooring(p,x-39,y,1.12)
    }
    carrier(p,a,x,y,70,t,both)
    if(a===2){
      coastLantern(p,124,-6,both&&u>.67,t)
    }
  }
  convoy(p,a,hull,-4,105,t,false)
  if(home&&hug>.65){p.star(hull-2,-118,8,gold);flare(p,hull+5,-123,4,white)}
  if(home)welcome(p,kid,-20,mum,hug,t,.84)
  else piece(p,'runner',kid,-56,43)
  if(a){
    const send=posted?(a===1?u:1):home?hug:0
    const px=home?(posted?mum+20:kid+12):kid+23+(mum-kid-44)*send
    const py=-41-52*Math.sin(send*Math.PI)+(home?0:(horizon-13)*send)
    cargo(p,1,px,py,home?23:30)
    if(a===1&&posted)for(let j=0;j<4;j++)flare(p,px-14-j*4,py+Math.sin(j+t)*4,3,mint)
    if(a===2)for(let j=0;j<4;j++)flare(p,100+12*j,-124+horizon+Math.sin(j+t)*6,5*lit,gold)
  }
  if(home){
    lightPath(p,-103,-138,t,ease(clamp(elapsed/.85)))
    if(hug>.65){glow(p,34,-108,24,'#ff8670',.7);p.icon('heart',34,-108,22,'#ff7963')}
    if(!saved&&elapsed>1.1){
      for(let n=0;n<3;n++)p.line([-151+n*9,-111,-157+n*11,-120],paper,2.5)
      p.circle(-143,-92,14,'#be4932',paper,2);p.text('!',-143,-92,21,white)
    }
  }
  c.restore()
}
