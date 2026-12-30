import {mooring} from './signalArt.ts'
import {coastLantern,lightPath} from './panorama.ts'
import {type Paint,ink,mint,paper,gold,white} from './paint.ts'
import {artPart} from './atelier.ts'
import {flare,glow,ease} from './shine.ts'
import {braid,crestWave} from './rigging.ts'
import {skiff,shoreLights} from './waterfront.ts'
import {cargo,pennant,sentHome} from './tale.ts'
import type {Frame} from './model.ts'

type Model=Frame['model']
const clamp=(n:number)=>Math.max(0,Math.min(n,1))
export function sailor(p:Paint,x:number,y:number,mum:boolean,hug:number,t:number){
  const c=p.c,d=mum?-1:1
  c.save();c.translate(x,y);c.scale(d*(mum?1.16:1),mum?1.16:1)
  const coat=mum?'#126e87':'#c14335',trim=mum?'#61e7e8':'#ff9b52'
  for(const i of [-1,1]){
    p.line([6*i,-11,7*i,-3,7*i+3,-3],ink,7)
    p.line([6*i,-11,7*i,-5],'#295073',4)
  }
  c.translate(0,Math.sin(t*2)*.9)
  if(mum)p.circle(-14,-39,11,'#542f36',ink,1.6)
  p.box(-12,-31,25,23,8,p.grad(-31,23,trim,coat),ink,2)
  p.line([-10,-27,-15,-17,-9,-14],ink,7)
  p.line([-10,-27,-15,-17,-9,-14],coat,4)
  p.line([-9,-29,0,-22,10,-29],paper,3)
  p.circle(0,-41,18,'#5b3028',ink,2)
  p.circle(2,-40,15,'#ffc88a','#894733',1.4)
  for(const i of [-1,1]){
    p.circle(4+i*9,-35,2.6,'#f68764')
    const xx=4+i*6.5
    if(hug>.87)p.line([xx-2,-39,xx,-41,xx+2,-39],ink,1.8)
    else{p.circle(xx,-40,2.3,ink);p.circle(xx+.6,-41,1,white)}
  }
  p.line([1,-35,4,-33,7,-35],'#a3442d',1.6)
  if(mum){
    p.line([-14,-48,-8,-55,10,-54,0,-48,-8,-44,-12,-39],'#5b3028',1,true)
    p.circle(-15,-45,6,coat,white,1.4);p.star(-15,-45,5,gold)
  }else{
    p.box(-17,-63,34,15,7,'#d04335',ink,2)
    p.box(-18,-53,40,7,3,'#ff7141',ink,1.6)
    p.line([-13,-54,12,-54],gold,2)
    p.star(2,-57,6,paper)
  }
  const yy=-24-hug*4+Math.sin(t*3)*(1-hug)*4
  p.line([10,-23,17+6*hug,yy],ink,9)
  p.line([10,-23,17+6*hug,yy],coat,6)
  p.circle(18+6*hug,yy,4,'#ffc88a',ink,1.2)
  glow(p,-3,-18,10,gold,.7);p.star(-3,-18,5,gold)
  c.restore()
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
  const hull=-97+(home?-9:4)*u-16*sailHome
  const kid=hull+14+(home?104*hug+16*sailHome:0),mum=61-(home?13*hug:0)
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
  p.box(78,-105,70,88,7,'#5c3a37',ink,3)
  for(let j=0;j<9;j++)p.line([82,-94+8*j,143,-94+8*j],'#996549',2)
  p.line([62,-98,111,-146,161,-98],'#153459',1,true)
  p.line([62,-98,111,-146,161,-98],ink,11)
  p.line([62,-98,111,-146,161,-98],'#e76e3f',7)
  p.line([62,-101,111,-149,161,-101],gold,2)
  p.box(91,-91,42,49,4,lit>.26?'#ffbf55':'#0a2b4b','#492e32',4)
  if(lit){
    glow(p,111,-64,63,'#ffcb4e',.68*lit)
    artPart(p,'flame',112,-64,20*lit)
  }
  p.line([112,-91,112,-43],'#713834',3);p.line([93,-66,132,-66],'#713834',3)
  p.star(111,-113,10,lit?gold:mint)
  for(let n=0;n<5;n++)artPart(p,'board',10+n*30,-16,38,12)
  for(const i of [8,80,132])p.line([i,-20,i,-3],'#633e30',8)
  sailor(p,mum,-24,true,hug,t)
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
    artPart(p,'boat',x,y-25,60)
    pennant(p,x+3,y-52,.87,true,t)
    if(a===2){
      cargo(p,2,x-9,y-15,22)
      coastLantern(p,124,-6,both&&u>.67,t)
    }
  }
  artPart(p,'boat',hull,-50,113)
  pennant(p,hull-7,-107,1.11,false,t)
  if(home&&hug>.65){p.star(hull-2,-118,8,gold);flare(p,hull+5,-123,4,white)}
  sailor(p,kid,-31+8*hug-11*Math.sin(Math.PI*hug),false,hug,t)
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
