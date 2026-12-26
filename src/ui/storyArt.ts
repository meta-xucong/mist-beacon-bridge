import {type Paint,gold,ink,mint,paper,white} from './paint.ts'
import {artPart} from './atelier.ts'
import {glow,flare} from './shine.ts'
import {braid,crestWave} from './rigging.ts'
import {lampBoat,feedHearth} from './transfer.ts'
import {cloud} from './weather.ts'

const ice='#7defff',seam='#754122',cord='#ff7058'
function thread(p:Paint,pts:number[],w=4,color=cord){
  p.line(pts,ink,w+3)
  p.line(pts,color,w)
  p.line(pts,paper,.9)
}

export function ropeEnd(p:Paint,x:number,y:number,z:number,t:number){
  const c=p.c
  c.save();c.translate(x,y);c.scale(z,z)
  braid(p,-33,-16,6,11,16,true,t)
  for(const d of [-1,0,1])thread(p,[6,11,17,9+d*3,26,5+d*10],3,gold)
  for(let i=0;i<3;i++)p.line([i*3,6,i*3+2,16],cord,3)
  c.restore()
}

function envelope(p:Paint,x:number,y:number,k:number,tilt:number,fromStar=true){
  const c=p.c
  c.save();c.translate(x,y);c.rotate(tilt);c.scale(k,k)
  p.box(-36,-24,72,48,5,p.grad(-24,48,'#fffcea','#ffd68e'),seam,2)
  p.line([-35,22,0,-3,35,22],'#be7d43',1.8)
  p.line([-35,-20,0,5,35,-20],'#fff8dc',1,true)
  p.line([-35,-20,0,5,35,-20],seam,2)
  p.circle(0,3,13,'#ba3238',gold,2)
  if(fromStar)p.star(0,2,10,gold)
  else p.icon('heart',0,3,16,paper)
  c.restore()
}
function kiln(p:Paint,n:number,t:number){
  p.box(-37,-39,74,78,31,'#874739','#401e32',3)
  for(let j=0;j<9;j++){
    const a=j*Math.PI/8
    p.line([36*Math.cos(a),-3-36*Math.sin(a),24*Math.cos(a),-3-24*Math.sin(a)],'#fbb174',2)
  }
  p.box(-25,-27,50,66,22,'#201632','#fec186',2)
  p.box(-41,25,82,12,4,'#683226','#ffc275',2)
  if(n===1){
    p.box(-19,-22,38,46,12,'#243964','#986458',3)
    for(const x of [-11,-1,9])p.line([x,-18,x,21],'#92604b',3)
    for(const x of [-22,-1,21]){
      const top=x===-1?-36:-20
      p.line([x-14,27,x,top,x+12,27],'#68ddffc9',1,true)
      p.line([x-14,27,x,top,x+4,top+13],white,2.5)
      p.line([x,top,x,16,x+12,27],'#4e91d6a6',1,true)
    }
  }else if(n===2){
    for(let i=0;i<4;i++){
      const x=i%2?12:-7,y=6-13*i+2*Math.sin(t*2-i)
      p.circle(x,y,13+i*2,'#282339','#8682a4',1.4)
      p.circle(x+5,y-5,8,'#514765')
    }
  }
}

function chartPiece(p:Paint,n:number,t:number,stitched:boolean){
  const c=p.c
  const border=[-39,-28,20,-28,15,-19,32,-14,40,29,-40,29,-39,-28]
  p.line(border,ink,6);p.line(border,'#ffe4a1',1,true)
  p.line([-35,-23,15,-23,10,-14,28,-10,34,24,-35,24],'#253568',1,true)
  if(n===2){
    artPart(p,'moon',18,-32,35)
    for(const x of [-22,0,22])p.line([14,-23,x-3,10,x+2,10], '#c5fbff80',2,true)
  }
  const stars=[-22,10,-9,-10,4,7,20,-2]
  if(n>0)p.line(stars,mint,2)
  for(let j=0;j<stars.length;j+=2){
    const x=stars[j],y=stars[j+1]
    p.circle(x,y,4,ink,gold,1)
    if(n>0){
      flare(p,x,y,4,white)
      if(n===2)p.line([x,y,x-4,42,x+2,42],'#a3faff8f',1,true)
    }
  }
  if(!n){
    c.save();c.translate(22,-14);c.rotate(.15)
    p.line([2,-23,23,-23,23,-2,10,-8,-3,-13],paper,1,true);c.restore()
    thread(p,[37,-32,45,-35,48,-27,43,-21],3)
  }
  if(n===3){
    if(!stitched){
      p.line([-40,-28,-12,-27,-32,-7],'#ffedb4',1,true)
      p.line([-12,-27,-32,-7,-40,-14],gold,2)
      for(const j of [0,1,2]){
        const yy=3+8*j
        p.line([-51,yy,-35,yy,-23,yy-4],ice,2)
      }
    }
    for(let i=stitched?0:4;i<5;i++)p.line([-37+i*13,21,-31+i*13,34],cord,3)
    thread(p,[22,32,36,39,45,34,39,27,31,25],3)
    p.line([10,33,38,-11],ink,5);p.line([10,33,38,-11],white,3)
    flare(p,38,-11,6+Math.sin(t*3),white)
  }
}

// One local coordinate system for both the story close-up and its smaller
// counterpart in the following harbour. No timing or colour is needed to match.
export function evidence(p:Paint,a:number,n:number,x:number,y:number,k:number,t:number,stitched=false){
  const c=p.c
  c.save();c.translate(x,y);c.scale(k,k)
  const f=Math.sin(t*2)*2
  glow(p,0,0,67,a===2?'#ff9751':ice,.46)
  if(a===0){
    if(n===0){
      cloud(p,0,1,44)
      p.sprite(1,-7,32,75)
      ropeEnd(p,18,11,.95,t)
    }else if(n===1){
      crestWave(p,-6,18,47,t)
      for(const d of [-1,1]){
        artPart(p,'board',d*35,12,47,10)
        p.box(d*50-3,-13,7,43,2,'#945431',gold,1)
        braid(p,d*50,-8,d*14,-3,5,true,t)
        for(let j=0;j<3;j++)p.line([d*15,-3,d*7,-8+5*j],paper,2)
      }
      artPart(p,'shield',-4,-26,30)
    }else if(n===2){
      artPart(p,'ring',2,14,48)
      artPart(p,'leaf',-6,-19+f,79)
      flare(p,17,6,9,gold)
    }else if(n===3){
      p.line([-43,-30,-26,-35,6,-29,25,-34,46,-31],ice,3)
      artPart(p,'bubble',0,6,72)
      ropeEnd(p,0,7,.91,t)
      for(let j=0;j<3;j++)artPart(p,'bubble',-28-j*6,19-17*j,12-j)
    }else if(n===4){
      braid(p,0,-48,0,-24,1,true,t)
      c.save();c.rotate(.09*f);artPart(p,'bell',0,6,58);c.restore()
      for(const d of [-1,1])for(let i=0;i<2;i++){
        const dx=d*(32+i*9)
        p.line([dx,-12,dx+d*5,0,dx,12],paper,3)
      }
    }else{
      for(const d of [-1,1])braid(p,48*d,-34,d*10,-20,4,true,t)
      artPart(p,'anchor',0,11,49)
      artPart(p,'ring',0,-20,25);flare(p,9,-22,6,gold)
    }
  }else if(a===1){
    if(n===0){
      artPart(p,'moon',0,-15,48);p.line([-46,12,46,12],ice,2)
      c.save();c.translate(0,26);c.scale(1,-.51);artPart(p,'moon',0,0,48);c.restore()
      for(let j=0;j<3;j++)p.line([-34+9*j,20+j*7,18+j*10,20+j*7],ice,2)
    }else if(n===1){
      c.save();c.rotate(.65)
      p.box(-4,-49,8,79,3,'#b46032',gold,2)
      p.box(-15,2,30,47,9,p.grad(2,47,'#ffad46','#a6452e'),paper,2)
      p.star(0,22,12,mint);p.box(-10,-46,20,6,2,'#a25633',gold,1)
      c.restore()
      thread(p,[12,-26,31,-20,33,10,20,17,11,10,21,1,39,25],4)
    }else if(n===2){
      p.box(-34,-26,68,57,14,'#56312d',gold,2)
      envelope(p,-12,-20,.62,-.35,false);envelope(p,12,-19,.7,.24,false)
      p.box(-37,-5,74,42,10,p.grad(-5,42,'#e58746','#934127'),gold,2)
      p.line([-35,1,1,17,35,1],paper,2)
      p.circle(1,17,9,seam,gold,2);p.icon('heart',1,17,10,white)
      thread(p,[-36,7,-47,-14,-41,-31,-33,-29],3)
    }else if(n===3||n===4){
      if(n===3){
        for(let j=0;j<3;j++){
          const pts=[]
          for(let i=0;i<=22;i++){
            const a=i*.23+t*.8,r=47-12*j-i*.53
            pts.push(Math.sin(a)*r,9+Math.cos(a)*r*.64)
          }
          p.line(pts,j===2?white:ice,3)
        }
      }
      envelope(p,0,n===3?-6+f:0,n===3?.72:1.15,n===3?.35:-.12)
      if(n===4)flare(p,13,-5,9,gold)
    }else{
      c.save();c.rotate(.46);artPart(p,'beacon',0,0,43);c.restore()
      p.line([-44,34,-26,30,4,34,32,29,46,32],ice,3)
    }
  }else if(a===2){
    if(!n){
      p.line([-46,36,-34,-26,-17,1,-3,-7,40,28],ice,0,true)
      p.line([-46,36,-34,-26,-17,1],white,3)
      thread(p,[-28,19,-22,-7,6,-15,20,-4,15,16,-4,21,-17,9,-8,-3,7,-1,7,8,-2,9],7,paper)
      thread(p,[19,10,33,-8,26,-34],7,paper)
      p.circle(26,-35,5,ink,gold,1)
    }else if(n===3){
      artPart(p,'leaf',-17,1,56)
      p.line([-42,30,-8,-8],paper,3)
      for(const d of [-1,0,1]){
        p.line([4,11*d,18,11*d+3,32,12*d,36,12*d-3],ice,2.6)
        flare(p,42+f*d,23*d,5,'#ffac2c')
      }
    }else if(n===4){
      lampBoat(p,0,2,.99,t,true)
      artPart(p,'veil',0,28,95,19)
    }else if(n===5){
      feedHearth(p,6,0,1.07,0,false,t)
      artPart(p,'veil',6,11,82,37)
    }else kiln(p,n,t)
  }else{
    if(n===1){
      thread(p,[-39,34,-13,36,16,26,15,10,9,6],3)
      p.line([-31,-15,6,-44,38,-17,9,19,-31,-15],ink,5)
      p.line([-31,-15,6,-44,38,-17,9,19],'#ff7560',1,true)
      p.line([-31,-15,6,-44,7,-15,9,19],'#489fd5',1,true)
      p.line([-31,-15,38,-17],paper,2);p.line([6,-44,9,19],gold,2)
      for(const x of [-24,0])p.line([x-5,29,x+6,39,x+5,29,x-7,42],mint,2,true)
    }else if(n===4){
      artPart(p,'house',0,4,91)
      glow(p,7,7,32,gold,.8)
      p.box(-6,-8,26,31,3,'#fff2a2',seam,3)
      p.line([7,-7,7,23],seam,2);p.line([-6,6,20,6],seam,2)
      p.icon('heart',7,-21,18,'#ff7272')
    }else if(n===5){
      artPart(p,'beacon',13,2,46)
      p.circle(13,-28,11,ink,'#9fb6d5',2)
      for(let i=0;i<3;i++)flare(p,-34+i*15,15-i*17,7,gold)
      p.line([-34,15,-19,-2,-4,-19],gold,2)
    }else chartPiece(p,n,t,stitched)
  }
  c.restore()
}

export function handoff(p:Paint,a:number,n:number,t:number){
  // The thread is what was found after the first moon, before the oar appears.
  const clue=(i:number,x:number,y:number,k:number)=>{
    if(a===1&&i===1&&n===1){
      thread(p,[x-44,y+19,x-9,y-22,x+21,y-14,x+39,y+18,x+49,y+7],6)
      crestWave(p,x,y+52,38,t)
    }else evidence(p,a,i,x,y,k,t,n===4)
  }
  p.circle(-94,2,65,'#04263bc4','#9ae8e0',2)
  p.circle(83,0,79,'#071c38e1','#b47939',5)
  p.circle(83,0,78,'#091e34a8',paper,2)
  for(let i=0;i<14;i++){
    const r=i*Math.PI/7+t*.14
    p.circle(83+73*Math.cos(r),73*Math.sin(r),1.6,gold)
  }
  if(a===0&&n===1){
    p.sprite(1,-101,38,80)
    ropeEnd(p,-67,14,.81,t)
  }else if(a===0&&n===2){
    artPart(p,'board',-94,15,106,13)
    for(const x of [-134,-54])p.box(x-3,-18,7,43,2,seam,gold,1)
    braid(p,-134,-14,-54,-14,10,true,t)
    p.icon('check',-94,10,23,mint)
  }
  else if(n>0)clue(n-1,-94,0,1)
  clue(n,83,0,1.25)
  for(let j=0;j<2;j++)p.icon('go',-20+j*13,0,18,j===0?mint:gold)
  flare(p,135,-55,9+Math.cos(t*3),paper)
}
