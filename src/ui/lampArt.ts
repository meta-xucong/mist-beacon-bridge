import {type Paint,gold,ink,paper,mint,white} from './paint.ts'
import {artPart} from './atelier.ts'
import {glow,flare} from './shine.ts'

const coral='#ff8b82',pink='#ffb0d2'
export function riverLamp(p:Paint,x:number,y:number,r:number,on=true,blue=false){
  const c=p.c,flame=blue?'#98faff':gold
  c.save();c.translate(x,y);c.scale(r/12,r/12)
  if(on)glow(p,0,0,22,flame,.77)
  p.line([0,-9,0,-14],gold,2)
  p.box(-9,-9,18,19,7,on?p.grad(-9,19,blue?'#0988af':'#eb4756',flame,blue?'#36b6d5':'#f9675d'):'#163753',on?paper:'#59708e',1.5)
  for(const d of [-1,1]){
    p.line([d*3,-8,d*4,0,d*3,9],on?paper:'#7298a4',1.2)
    p.box(-6,d*10-1,12,3,1,on?gold:'#7490a2')
  }
  if(on)flare(p,0,0,6.4,white)
  p.line([0,11,0,16],on?coral:'#547488',2.5)
  c.restore()
}

export function paperBoat(p:Paint,x:number,y:number,r:number,on=true){
  const c=p.c
  c.save();c.translate(x,y);c.scale(r/26,r/26)
  if(on)glow(p,0,4,30,mint,.52)
  p.line([-25,-5,-9,-3,1,-22,10,-4,25,-6,14,9,-14,9],on?paper:'#7792ac',1,true)
  p.line([-9,-3,1,-22,2,2],on?'#63c6cb':'#355577',1,true)
  p.line([-25,-5,14,9,-14,9],on?'#ffc893':'#485777',1,true)
  p.line([25,-6,14,9,-8,9],on?'#e47975':'#466786',1,true)
  p.line([-24,-5,0,3,24,-6],on?white:'#7594af',1.5)
  p.line([-22,10,19,10],on?'#a5faff':'#5b81a1',1.3)
  if(on)flare(p,4,-12,5,white)
  c.restore()
}
function petals(p:Paint,x:number,y:number,r:number,phase:number){
  for(let k=0;k<5;k++){
    const a=phase+k*Math.PI*.4
    p.circle(x+Math.cos(a)*r*.59,y+Math.sin(a)*r*.59,r*.45,k%2?pink:'#ffe1dc')
  }
  p.circle(x,y,r*.35,gold)
}

export function lampTree(p:Paint,x:number,y:number,r:number,on=true,t=0){
  const c=p.c;c.save();c.translate(x,y);c.scale(r/51,r/51)
  const twig=[0,31,-8,12,-4,-8,13,-26]
  p.line([-27,32,-7,23,13,29,27,33],ink,6)
  p.line(twig,'#13233a',13);p.line(twig,'#995c50',7)
  p.line([-3,29,-9,10,-8,1,-23,-7,-28,-18],'#784046',6)
  p.line([-2,21,-4,12,7,1,32,-13],'#8f5351',6)
  p.line([1,27,-4,11,7,1,28,-10],on?'#ffbb81':'#669684',2)
  for(const [a,b,s] of [[-28,-7,17],[23,-11,24],[-7,-18,23],[6,-30,16]]){
    p.circle(a,b,s,on?'#79364e':'#104558','#213347',2)
    for(let i=0;i<13;i++){
      const v=i*2.4,z=s*Math.sqrt(i/14)
      const xx=a+Math.cos(v)*z,yy=b+Math.sin(v)*z*.84
      p.circle(xx,yy,s*.44,on?(i%2?'#e16777':'#c54772'):(i%2?'#1e7473':'#235c63'))
      if(on&&i%2)petals(p,xx,yy-3,3.1+i%4,v)
    }
  }
  if(on){
    for(const [a,b] of [[-32,16],[29,10],[13,21]]){
      const X=a+Math.sin(t*1.7+a)*1.75
      p.line([a,b-18,X,b],gold,1)
      riverLamp(p,X,b,6)
    }
    for(let i=0;i<6;i++){
      const q=(i*.35+t*.16)%1
      petals(p,36+i*3+Math.sin(i+q*4)*13,q*62-27,2.8,i+q*3)
    }
  }
  c.restore()
}
export function festivalMark(p:Paint,x:number,y:number,s:number,tree:boolean,on=true){
  if(tree)lampTree(p,x,y,s*.88,on,p.time)
  else paperBoat(p,x,y,s,on)
}

// The shore is one continuous vista. The tower has its own light, even
// when the oil tender and its cargo are still tied to the left pier.
// One projection for the landscape, the two shore controls and the wake.
export function quay(w:number,h:number){
  const water=h*.504,S=Math.min(w*.136,h*.172),x=w*.876
  const low=h-66-S*.19,row=Math.min(water+S*.51,low-Math.min(h*.21,2*S))
  return {water,S,x,treeY:water-S*.60,boatY:low,
    X:(n:number)=>w*(.207+n%4*.165),Y:(n:number)=>row+(low-row)*Math.floor(n/4)/2}
}
export function bay(p:Paint,w:number,h:number,oil:boolean,tree:boolean,boats:boolean,t:number){
  const {water,S,x,treeY,boatY}=quay(w,h),Y=water-10
  p.box(0,0,w,water,0,p.grad(0,water,'#080e33b0','#41336091','#fe9c7969'))
  const mx=w*.715,my=h*.258,moon=Math.min(23,h*.066)
  glow(p,mx,my,moon*3.2,'#ffb47b',.55)
  p.circle(mx,my,moon+3,'#fff5c534')
  p.circle(mx,my,moon,p.grad(my-moon,moon*2,'#fffcdb','#ffe4ae','#ffbf88'))
  for(const [a,b,r] of [[-.31,-.48,.2],[.43,-.15,.29],[.1,.45,.18],[-.59,.19,.13]])
    p.circle(mx+moon*a,my+moon*b,moon*r,'#eeac7e40')
  for(let n=0;n<32;n++){
    const x=(n*41.3%100)*w*.01,y=(n*31.731%55)*h*.01
    if(n%5===0)flare(p,x,y,2.8+Math.sin(t*2+n),paper)
    else p.circle(x,y,.6+n%4*.19,white)
  }
  p.box(0,water-1,w,h-water+1,0,p.grad(water,h-water,'#348199','#12506e','#0c2e53','#0a1836'))
  for(let i=0;i<78;i++){
    const k=i/78,xx=(.03+i*.618)%1*w+Math.sin(i+t*1.5)*6,yy=water+k*(h-water)
    p.line([xx-5-i%7,yy,xx+6+i%4,yy],i%2?'#74d2dc44':'#ab94fc42',1.3)
    if(i%3===0){
      const x=mx+Math.sin(t+i)*moon*(.35+k)
      p.line([x-5-10*k,yy,x+5+8*k,yy],'#ffdb9077',1.5)
    }
  }
  // A wooden arch, ferry lights on the rails and two low stone jetties.
  const rail:number[]=[]
  for(let i=0;i<=24;i++){
    const k=i/24,x=w*(.1+.8*k),rise=Math.sin(k*Math.PI)
    const y=water-3-h*.11*rise
    rail.push(x,y)
    if(i%2===0)p.line([x,y+1,x,y-S*.19],ink,3)
    if(i%4===0){
      p.line([x,y+4,x,water+3],ink,5)
      // Oil belongs in a fixed brass lamp, separate from the floating red lanterns.
      const r=S*.098,cy=y-S*.245
      p.line([x,y,x,cy],ink,3)
      if(oil)glow(p,x,cy,r*2.35,gold,.8)
      p.box(x-r*.62,cy-r,r*1.24,r*1.9,1,oil?'#fff1a2':'#30465c',oil?gold:ink,1.2)
      p.line([x-r,cy-r*.8,x,cy-r*1.69,x+r,cy-r*.8],oil?'#8b5423':'#486379',1,true)
      if(oil)flare(p,x,cy,r*(1.15+.23*Math.cos(t*2.2+i*.28)),white)
    }
  }
  const top=rail.map((v,i)=>i%2?v-S*.15:v)
  p.line(rail,ink,S*.156);p.line(rail,'#a86656',S*.074)
  p.line(top,ink,3);p.line(top,oil?gold:'#86acac',1)
  if(oil&&t){
    const f=1-(t*.28%1)
    flare(p,w*(.1+f*.8),water-3-h*.11*Math.sin(f*Math.PI)-S*.15,S*.14,gold)
  }
  for(const x of [0,w*.8])p.box(x,Y+5,w*.2,17,6,'#172745','#67738c',2)
  const tx=w*.12
  artPart(p,'tower',tx,water-S*.86,S*.63,S*1.87)
  glow(p,tx,water-S*1.56,S*.61,gold,.74)
  flare(p,tx,water-S*1.56,S*.16,paper)
  lampTree(p,x,treeY,S*.91,tree,t)
  const bob=boatY+Math.sin(t*2)*1.6
  glow(p,x,bob,S*.93,boats?'#ffd087':'#639fc4',.57)
  p.line([x-S*.8,bob+S*.37,x+S*.7,bob+S*.37],'#83e6fe',1.6)
  paperBoat(p,x,bob,S*.75,boats)
  if(!boats)p.line([x-S*.61,bob-S*.1,x,bob+S*.12,x+S*.61,bob-S*.1],'#bfddfa',1.8)
  if(boats)for(let j=0;j<3;j++){
    const f=(.18+j*.19+t*.027)%1,xx=w*(.76+f*.214),yy=boatY-S*(.65+j%2*.25)+Math.sin(t*2+j)*2
    paperBoat(p,xx,yy,S*(.21+j%3*.068))
  }
}
