import type {Frame} from './model.ts'
import {emblem} from './emblem.ts'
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
// The route sign and the in-battle ribbon read the same wind pair.
const fromRest=['light','guard','light','burst'] as const
// On the tower's first heavy wave guard saves health, but earns no charge.
export function starCourse(m:Frame['model']){
  const last=m.moves.at(-1)
  if(m.sea?.boats===2)return {steps:fromRest,done:4}
  if(m.energy===2){
    if(m.moves.endsWith('lgl'))return {steps:fromRest,done:3}
    if(m.moves.endsWith('gl'))return {steps:['guard','light','burst'] as const,done:2}
    if(m.moves.endsWith('lg'))return {steps:['light','guard','burst'] as const,done:2}
    if(last==='g')return {steps:['guard','light','burst'] as const,done:1}
    return {steps:['light','guard','burst'] as const,done:last==='l'?1:0}
  }
  if(m.energy===1&&last==='g')return m.moves.endsWith('lg')?{steps:fromRest,done:2}:
    {steps:['guard','light','burst'] as const,done:1}
  return {steps:fromRest,done:m.energy===1&&last==='l'?1:0}
}
export function crossingSteps(m:Frame['model']){
  return m.route?.wind??fromRest
}
export function seaRoutes(p:Paint,x:number,y:number,w:number,h:number,t:number,m:Frame['model']){
  const moves=crossingSteps(m)
  const words={light:'轻击',guard:'守击',burst:'大招'}
  const path=moves.map(k=>words[k]).join('接')
  const W=(w-42)/2
  for(const k of [0,1]){
    const cx=x+(k-.5)*(W+10),by=y+h-73,dir=k?-1:1
    const at=by+p.button(k?'land-coast':'land',k?'沿岸点灯，点灯接轻击救小艇':'迎风接力，'+path+'救小艇',cx-W/2,y+105,W,by+56-y-105)
    const col=k?mint:gold
    const y0=y+105
    tablet(p,cx-W/2,y0,W,at-y0+56,k?'#13516c':'#462c66','#092b45',col,p.hover===(k?'land-coast':'land'))
    const span=W*(m.boss?.75:.66),rel=clamp((t%3.2-.25)/2.2,0,1)
    const order=m.boss?m.land.order:[m.land.order[0],m.land.order.at(-1)!]
    const y1=y0+(at-y0)*.54,step=span/(order.length-1)
    const start=k?order.length-1:0,r=Math.min(14,step*.4)
    p.line([cx-span/2,y1,cx+span/2,y1],col,2)
    order.forEach((key,j)=>{
      const xx=cx-span/2+j*step
      p.circle(xx,y1,r,ink,col,j===start?2.5:1)
      mark(p,key,xx,y1,r*.77,j===start?gold:paper)
    })
    artPart(p,'boat',cx+dir*(rel-.5)*span,y1-r-9,24)
    p.icon(k?'back':'go',cx,y1+r+8,15,col)
    p.box(cx-W/2+3,at,W-6,53,12,k?'#137376':'#674897')
    p.text(k?'沿岸点灯':'迎风接力',cx,at+11,15,paper)
    if(k){
      mark(p,'火',cx-32,at+35,14,'#ffa049')
      p.icon('go',cx,at+35,17,paper)
      emblem(p,m.player.id,0,cx+32,at+50,31)
    }else{
      const pitch=Math.min(55,W/moves.length)
      moves.forEach((move,j)=>{
        const xx=cx+(j-(moves.length-1)/2)*pitch
        if(j)p.icon('go',xx-pitch/2,at+35,12,paper)
        const size=Math.min(29,pitch-9)
        p.circle(xx,at+35,size*.53,'#102940',gold,1.3)
        emblem(p,m.player.id,move==='light'?0:move==='guard'?1:2,xx,at+35+size*.47,size)
      })
    }
  }
}
