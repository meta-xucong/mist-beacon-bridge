import {type Paint,gold,mint,paper,tau} from './paint.ts'
import {glow,flare} from './shine.ts'

// A small constellation that swims alongside the crown ship. No collision or bonuses.
export const rayColors=['#5defff','#baff76','#ff9a69','#ff95ea','#ffef74']
export function starRay(p:Paint,x:number,y:number,span:number,skin=0){
  const dye=rayColors[skin]
  const c=p.c,t=p.time
  c.save();c.translate(x,y+Math.sin(2.4*t)*span*.06);c.scale(span/100,span/100)
  const lift=13*Math.sin(t*3.4)
  glow(p,0,1,59,dye,.72)
  const tail=[-7,10,-24,21,-58,19+lift*.4,-80,29+lift*.6]
  p.line(tail,'#0d2b68',5);p.line(tail,gold,2.7)
  for(const d of [-1,1]){
    c.save();c.scale(d,1)
    const wing=[0,-27,18,-15,53,-21-lift,41,4,20,19,0,14]
    const path=[...wing,0,-27]
    c.beginPath();c.moveTo(path[0],path[1])
    for(let j=2;j<path.length;j+=2)c.lineTo(path[j],path[j+1])
    c.fillStyle=p.grad(-28,50,'#fffad5',dye,['#2279c8','#098872','#c13c57','#9127c3','#ea7117'][skin],'#422477');c.fill()
    p.line(path,'#ffe991',2.4)
    p.line([0,10,18,-15,41,4,0,10,53,-21-lift],mint,1.4)
    for(let j=0;j<3;j++)p.circle(21+j*9,8-j*5,2.4,paper)
    if(skin>0){
      for(let m=0;m<skin;m++)p.star(14+m*8,-2-m*2,3.5,gold)
      p.line([38,-14,54,-28-lift,49,-13-lift,67,-7-lift],dye,3)
    }
    flare(p,53,-21-lift,6,gold)
    c.restore()
  }
  p.circle(0,-5,15,'#173870',gold,2)
  for(const d of [-1,1])p.circle(d*6,-4,3,paper)
  flare(p,0,-23,10,gold)
  for(let i=0;i<4;i++)flare(p,-36-12*i,17+Math.sin(i*tau/4+t*3)*5,4+(i%2)*2,dye)
  c.restore()
}

// Four upper stars and four lower wing jewels on each page of the log.
export function skySeal(p:Paint,x:number,y:number,r:number,page:number,bits=255){
  const c=p.c,dye=rayColors[(page+1)%rayColors.length]
  c.save();c.translate(x,y);c.scale(r/26,r/26)
  if(bits===255)glow(p,0,0,36,dye,.57)
  p.circle(0,0,24,inkBlue,bits===255?gold:'#668cad',2)
  p.circle(0,0,16,p.grad(-16,32,'#112057','#20548c','#08153a'),dye,1)
  for(let j=0;j<8;j++){
    const a=(j+.5)*Math.PI/4,x=-20*Math.cos(a),y=-20*Math.sin(a)
    const on=(bits>>j)&1
    if(j<4)p.star(x,y,5,on?gold:'#37597a')
    else p.line([x-4,y-2,x,y+4,x+4,y-2,x,y],on?mint:'#37597a',2.2)
  }
  const n=4+page%5
  const dots=Array.from({length:2*n+1},(_,j)=>{
    const a=j*Math.PI/n-Math.PI/2+(page%13)*.15
    const rad=j%2?4+(page%3):14
    return [Math.cos(a)*rad,Math.sin(a)*rad]
  }).flat()
  p.line(dots,dye,1,true);p.line(dots,paper,1.1)
  p.circle(0,0,4,inkBlue,gold,1.6)
  if(bits===255)flare(p,11,-10,5+Math.sin(p.time*2),gold)
  c.restore()
}
const inkBlue='#081e42'
