import {flare,glow} from './shine.ts'
import {artPart,tablet} from './atelier.ts'
import {Paint,ink,mint,gold,paper,clamp} from './paint.ts'
import {mark,marks} from './locks.ts'

// Keep these silhouettes exclusive to the keepers, never draw them on an
// ordinary third form in the family album.
export function beacon(p:Paint,area:number,x:number,y:number,size:number,t:number,lit:number,reverse=false){
  if(!area||size<42)return
  p.c.save();p.c.translate(x,y);p.c.scale(size/150,size/150)
  if(area===1){
    for(const side of [-1,1]){
      p.line([side*53,-62,side*75,-93,side*52,-112,side*25,-105],ink,7)
      p.line([side*53,-62,side*75,-93,side*52,-112,side*25,-105],mint,3)
      p.circle(side*72,-93,10,ink,gold,2)
      p.star(side*72,-93,5+Math.sin(t*4),paper)
    }
    glow(p,-14,-119,33,'#a1ecff',.64);flare(p,-24,-126,5+Math.sin(t*3),gold)
  }else if(area===2){
    const s=Math.sin(t*1.7)*15
    const c=p.c
    c.save();c.translate(14,-120);c.rotate(s*.014)
    for(const d of [-1,1]){
      const g=c.createLinearGradient(0,0,d*105,0)
      g.addColorStop(0,'#ffffbdda');g.addColorStop(1,'#ffd26200')
      c.beginPath();c.moveTo(0,-4);c.lineTo(d*105,-21);c.lineTo(d*103,19);c.lineTo(0,4);c.closePath()
      c.fillStyle=g;c.fill()
    }
    c.restore()
    glow(p,14,-120,30,'#ffb634',.74);flare(p,14,-120,8,gold)
    for(const k of [-1,1])mark(p,'火',k*56,-87+Math.sin(t*3)*4,15,k<0||lit>=3?'#ff9232':mint)
  }else{
    const high=(i:number)=>-102-Math.sin(i*Math.PI/3)*23
    for(let i=1;i<4;i++)p.line([(i-2.5)*37,high(i-1),(i-1.5)*37,high(i)],(reverse?4-i:i)<lit?gold:mint,3)
    for(let i=0;i<4;i++){
      const xx=(i-1.5)*37,yy=high(i),on=(reverse?3-i:i)<lit
      p.circle(xx,yy,15,ink,on?gold:'#99a3ee',2)
      mark(p,marks[i],xx,yy,10,on?gold:paper)
      if(on)p.star(xx,yy-16,5+Math.cos(t*3+i)*2,gold)
    }
  }
  p.c.restore()
}
export function seaRoutes(p:Paint,x:number,y:number,w:number,h:number,t:number){
  const W=(w-42)/2
  for(const k of [0,1]){
    const cx=x+(k-.5)*(W+10),by=y+h-73,dir=k?-1:1
    const at=by+p.button(k?'land-coast':'land',k?'沿途点灯，驶向桥港':'轻守接力，驶向星港',cx-W/2,y+105,W,by+56-y-105)
    const col=k?mint:gold
    const y0=y+105
    tablet(p,cx-W/2,y0,W,at-y0+56,k?'#13516c':'#462c66','#092b45',col,p.hover===(k?'land-coast':'land'))
    const span=W*.66
    p.line([cx-span/2,y0+24,cx+span/2,y0+24],col,2)
    for(const j of [-1,1]){
      p.circle(cx+j*span*.5,y0+24,14,ink,col,j===dir?2:1)
      mark(p,j<0?'桥':'星',cx+j*span*.5,y0+24,10,j===dir?gold:'#77b5ca')
    }
    const rel=clamp((t%2.6)/1.9,0,1)
    artPart(p,'boat',cx+dir*(rel-.5)*(span-39),y0+13,22)
    p.icon(k?'back':'go',cx,y0+36,19,col)
    p.box(cx-W/2+3,at,W-6,53,12,k?'#137376':'#674897')
    if(k){
      mark(p,'火',cx-32,at+26,16,'#ffa049')
      p.icon('go',cx,at+26,17,paper)
      p.sprite(0,cx+32,at+44,37,true)
    }else for(let j=0;j<3;j++)p.sprite(j,cx+(j-1)*Math.min(38,W*.30),at+44,Math.min(37,W*.30),true)
  }
}
