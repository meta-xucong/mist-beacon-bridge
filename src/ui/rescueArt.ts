import {type Paint,ink,gold,mint,paper,white,clamp} from './paint.ts'
import {flare,glow,ease} from './shine.ts'
import {artPart} from './atelier.ts'
import {shipWake} from './coast.ts'

// Logical bounds on the four original 1254px alpha sheets. The packaged
// images share a 480px grid. Paint.crop also applies the phone preview scale.
export const rescueParts={
  ferry:['lifeboats',7,3,620,575],tender:['lifeboats',651,276,594,298],
  starKid:['lifeboats',10,619,599,635],skipper:['lifeboats',628,615,626,639],
  lamp:['brass',145,0,338,577],bolt:['brass',650,37,571,519],
  hook:['brass',10,585,607,669],bell:['brass',656,585,558,648],
  carry:['carapace',0,25,627,590],rest:['carapace',631,97,623,525],
  caught:['carapace',4,709,618,468],aboard:['carapace',631,682,594,553],
  leaf:['relief',43,10,527,571],coil:['relief',655,13,565,558],
  winch:['relief',24,624,566,584],beacon:['relief',714,582,455,665]
} as const
export function cut(p:Paint,id:keyof typeof rescueParts,x:number,y:number,w:number,h?:number){
  const [key,a,b,c,d]=rescueParts[id],k=480/1254,H=h??w*d/c
  p.crop(p.images[key],a*k,b*k,c*k,d*k,x-w/2,y-H/2,w,H)
}
export function portrait(p:Paint,x:number,y:number,r:number,green:boolean){
  const c=p.c
  p.circle(x,y,r+2,ink,gold,1.6)
  c.save()
  p.circle(x,y,r,p.grad(y-r,r*2,green?'#82ddd2':'#ffdca1','#224159'));c.clip()
  cut(p,green?'skipper':'starKid',x,y+r*.18,r*2.15)
  c.restore()
  p.star(x-r*.78,y-r*.59,r*.18,paper)
}
export function hull(p:Paint,x:number,water:number,width:number,oil:boolean,t:number,moving=false){
  const c=p.c,part=oil?'tender':'ferry',height=width*(oil?.51:.915),bob=Math.sin(t*2.45+(oil?1:0))*Math.min(width*.019,1.8)
  c.save();c.translate(x,water+bob)
  if(moving)shipWake(p,0,-1,width*.94,t,.7)
  c.save();c.scale(1,-.32);c.globalAlpha*=.24
  cut(p,part,0,-height*.48,width,height);c.restore()
  c.save();c.scale(1,.12);p.circle(0,0,width*.46,'#071a348a');c.restore()
  c.rotate(.021*Math.sin(2.1*t+(oil?1.3:0)))
  cut(p,part,0,-height*.48,width,height)
  c.restore()
  const W=width*.52
  for(let j=0;j<3;j++){
    const v=water+bob+1+j*2.6,u=x+(j-1)*W*.47+2*Math.sin(t*2+j)
    p.line([u-.49*W,v,u-.19*W,v+.8,u+.42*W,v-.6],j===0?'#acf4edc7':'#79e0f27d',j===0?1.7:1.1)
  }
}
// A travelling glint runs on the very same curve as the rope, never on a
// separate arrow path. In the last frame a taut rope holds its load.
export function cable(p:Paint,x:number,y:number,X:number,Y:number,sag:number,t:number,k=1,lit=false){
  const path:number[]=[],along=(q:number)=>[x+(X-x)*q,y+(Y-y)*q+4*sag*q*(1-q)]
  for(let n=0;n<=16;n++)path.push(...along(n/16))
  p.line(path,'#382430',7*k);p.line(path,lit?'#e9953b':'#aa5c34',5.1*k)
  p.line(path.map((n,j)=>j%2?n-1.24*k:n),lit?'#fff6b2':'#ffd188',1.75*k)
  const pitch=Math.max(2,Math.ceil(Math.hypot(x-X,y-Y)/(9*k)))
  if(k>.64)for(let j=1;j<pitch;j++){
    const [u,v]=along(j/pitch)
    p.line([u-1,v+1.9*k,u+1,v-1.7*k],'#5327229e',1.25*k)
  }
  if(lit&&t){
    const [u,v]=along((t*.66)%1)
    flare(p,u,v,6*k,paper)
  }
}
export function fibres(p:Paint,x:number,y:number,dir:number,t:number,k=1){
  for(let n=-1;n<=1;n++){
    const X=x+dir*k*(9-3*n),Y=y+8*k*n+Math.sin(t*4+n)*1.2
    p.line([x,y,(x+X)/2,y+n*2,X,Y],'#502822',3.5*k)
    p.line([x,y,(x+X)/2,y+n*2,X,Y],n?'#ffbd66':'#ffe19d',2*k)
  }
}
export function sailMeter(p:Paint,x:number,y:number,n:number){
  p.box(x-24,y-10,48,20,9,'#071829ec',n>=2?gold:'#93b7cb')
  // Mast, sail and two bolt sockets use the same silhouette on the route card.
  p.line([x-19,y+3,x-13,y-6,x-13,y+3],n===2?gold:paper,1,true)
  p.line([x-21,y+5,x-11,y+5],mint,2)
  for(let i=0;i<2;i++){
    const a=x-3+15*i
    p.circle(a,y,5.7,n>i?'#b05d25':'#183450',n>i?gold:'#89a5b7',1.3)
    if(n>i)p.icon('bolt',a,y,10,paper)
  }
}
export function shortSpan(p:Paint,x:number,y:number,r:number,t:number,f:number,wave:boolean){
  const c=p.c
  const m=ease(clamp(f,0,1))
  for(const side of [-1,1]){
    c.save();c.translate(x,y);c.scale(side,1)
    for(const q of [.64,1.26]){
      const u=r*q
      p.box(u-6,-6,12,52,4,'#784025','#452a24',2)
      p.line([u-3,-4,u-3,38],'#f9ac58',2)
      p.line([u-12,46,u+7,46],mint,1.2)
    }
    artPart(p,'board',r,0,r*.99,13)
    p.line([r*.56,26,r*.9,4,r*1.25,26],'#a66941',5)
    c.save();c.translate(r*.54,0);c.rotate(-.77*(1-m))
    artPart(p,'board',-r*.268,0,r*.56,13)
    c.restore()
    const end=(1-m)*(r*.41+(wave?7*Math.sin(t*3+side):0))
    const dy=(1-m)*(side>0?-19:6)
    cable(p,r*1.25,-14,end,-14+dy,4+(1-m)*7,t,.88,f===1)
    if(f<1)fibres(p,end,-14+dy,-1,t)
    if(f===1)glow(p,r*.64,-9,17,gold,.57)
    c.restore()
  }
}
