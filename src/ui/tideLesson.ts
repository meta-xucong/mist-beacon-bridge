import {type Paint,gold,ink,mint,paper,white} from './paint.ts'
import {artPart} from './atelier.ts'
import {flare,glow} from './shine.ts'
import {breaker} from './weather.ts'
import {braid} from './rigging.ts'
import {relic} from './tideArt.ts'
import {crystal,pearl} from './tideFeedback.ts'
import {source,fire,surge,affinity,pearlGoal,pearlAt,goal,isBossPort,tow,lee,type SeaBoard} from '../domain/homeward.ts'
import {lifeRing} from './signalArt.ts'
import {ray as manta,windEye} from './seaFoes.ts'

// An example, played forward with ordinary wave blocks. Do not assume that
// the player will arrive with the same pearl count or at a fixed column.
export function lessonBoard(i:number){
  let b=source(i,0,33)
  if(isBossPort(i))while(!b.wave&&!b.end)b=fire(b,0,surge(b),0)
  return b
}

const boards=Array.from({length:11},(_,i)=>lessonBoard(i))

export function shelter(p:Paint,x:number,y:number,r:number){
  p.circle(x,y,r,'#005a52',mint,1.7)
  p.line([x-.64*r,y-.48*r,x,y-.73*r,x+.64*r,y-.48*r,x+.5*r,y+.35*r,x,y+.8*r,x-.5*r,y+.35*r],mint,1,true)
  p.line([x-.31*r,y-.05*r,x-.05*r,y+.27*r,x+.4*r,y-.28*r],ink,2)
}
function stranded(p:Paint,x:number,y:number,s:number){
  artPart(p,'boat',x,y,s)
  const c=p.c
  c.save();c.translate(x+.045*s,y-.43*s);c.scale(s/86,s/86)
  p.line([0,-4,23,-4,23,9,0,9],ink,4)
  p.box(0,-4,23,14,1,white,ink,1)
  p.box(6,-4,10,14,0,'#ff863f')
  c.restore()
  lifeRing(p,x-.08*s,y+.19*s,.17*s)
}
function waveGoal(p:Paint,x:number,y:number,b:SeaBoard){
  p.box(x-44,y-14,88,28,12,ink,'#a6c5df')
  breaker(p,x-27,y+1,12,p.time)
  p.text((b.wave+1)+' / 2',x+11,y,16,paper)
}
function star(p:Paint,x:number,y:number,possible=true){
  p.star(x,y,10,possible?gold:'#8794a8')
  p.star(x,y,5,ink)
}

export function tideStory(p:Paint,i:number,t:number,part:number,count:number){
  const b=boards[i],hot=surge(b),bomb=i===0&&(count===1||part===1)
  const save=count===3&&!part,prizes=count===3&&part===2
  if(prizes){
    for(let j=0;j<3;j++){
      const x=(j-1)*105
      p.box(x-48,-76,96,152,19,p.grad(-76,152,'#213b62','#041d35'),gold,2)
      p.star(x,-48,18,gold)
      p.line([x-28,-20,x+28,-20],'#7298b3',1)
    }
    stranded(p,-108,21,67)
    p.icon('check',-86,47,25,mint)
    for(const j of [-1,0,1])p.icon('heart',j*24,17,22,'#ff8478')
    const need=pearlGoal(b)
    p.icon('sword',86,need?3:22,22,paper);p.text('≤ '+goal(i),119,need?4:22,18,gold)
    if(need){
      p.text('+',105,24,15,mint)
      for(let j=0;j<need;j++)pearl(p,105+27*(j-(need-1)/2),47,12)
    }
    return
  }
  const boss=isBossPort(i),ray=i===4,wind=i===10
  const target=ray?tow(b):wind?lee(b,0):bomb?pearlAt(b):hot
  const pos=(j:number)=>(j-1)*105
  const x=pos(target),h=pos(hot)
  glow(p,0,-28,91,mint,.36)
  if(boss){
    waveGoal(p,-109,-78,b)
    if(ray){
      braid(p,10,-32,x,-21,9,true,t)
      manta(p,-14,-39,70,true)
      stranded(p,x,-30,65)
      braid(p,x-20,-34,x+18,-19,8,true,t)
      braid(p,x,-20,x,35,4,true,t)
    }else{
      windEye(p,86,-44,62,b.turn,true)
      glow(p,x,-26,50,mint,.8)
      artPart(p,'lamp',x,-37,31)
      p.line([x,-16,x-23,38,x+23,38],'#77ffdb66',1,true)
      for(const d of [-1,1])p.line([x,-21,x+d*23,38],mint,2)
    }
  }else{
    stranded(p,0,-38,86)
    for(let j=0;j<3;j++)braid(p,(j-1)*24,-10,pos(j),44,8,true,t)
  }
  for(let j=0;j<3;j++){
    const xx=pos(j)
    if(hot===j){
      p.circle(xx,51,34,'#063b64',gold,2)
      breaker(p,xx-22,11,20,t)
    }
    crystal(p,xx,50,29,affinity(b,j))
    if(j===target&&!save){
      p.circle(xx,50,36,'#43efc519',mint,2.5)
      p.line([xx-7,94,xx,85,xx+7,94],paper,3)
    }
  }
  if(save)return
  if(bomb||ray){
    if(bomb){pearl(p,x+15,25,13);relic(p,1,x-18,3,42)}
    else{
      p.circle(x+25,13,14,ink,gold,2);p.icon('sword',x+25,13,18,paper)
      p.line([x+16,19,x+33,8],mint,2)
    }
    const d=Math.sign(x-h)
    const from=x-d*32,to=h+d*33
    p.line([from,20,to,20],ink,7);p.line([from,20,to,20],mint,4)
    p.line([to+9*d,12,to,20,to+9*d,28],mint,4)
    flare(p,to+(from-to)*(1-(t*.85)%1),20,5,white)
    shelter(p,h+17,17,14)
  }else if(wind)shelter(p,x,14,17)
  else artPart(p,'shield',x+21,20,23)
}

// Three outlines indicate goals, never banked awards. Hearts can recover.
// On two-wave stages the counter in the title stays separate from the ropes.
export function goals(p:Paint,s:SeaBoard,l:number,b:number,tracking:boolean){
  const c=l+b/2,limit=goal(s.i),need=pearlGoal(s),done=s.left.filter(n=>!n).length
  const bg='#041834ef',d=Math.min(98,b/3-2)
  p.box(l,49,d,26,12,bg)
  star(p,l+12,62)
  for(let j=0;j<3;j++)p.icon('heart',l+32+18*j,62,16,s.hearts>j?'#ff887e':'#69789b')
  if(s.ward)artPart(p,'shield',l+83,62,14,18)
  if(!tracking){
    p.box(c-d/2,49,d,26,12,bg)
    star(p,c-36,62)
    p.text('绳',c-15,62,15,paper)
    p.text(done+' / 3',c+18,62,14,done===2?gold:mint)
  }
  const r=l+b
  p.box(r-d,49,d,need?54:26,12,bg)
  star(p,r-d+12,62,s.step<limit)
  p.icon('sword',r-d+32,62,15,paper)
  p.text(s.step+' / '+limit,r-27,62,14,s.step>=limit?'#ffc1b1':gold,'center',48)
  if(need){
    p.text('+',r-d+16,89,16,mint)
    p.text(s.pearls+'/'+need,r-56,89,13,paper)
    for(let j=0;j<need;j++)pearl(p,r-13-j*20,90,8,j<s.pearls)
  }
  p.heading+=(s.ward?'，存盾一面':'')+'，救船解绳 '+done+'/3，满心 '+s.hearts+'/3，限招 '+s.step+'/'+limit+(need?'，珍珠 '+s.pearls+'/'+need:'')
}
