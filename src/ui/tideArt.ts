import {sigil} from './paths.ts'
import {branchKind,branchForm} from '../domain/homeward.ts'
import {Paint,paper,mint,gold,ink} from './paint.ts'
import {artPart,tablet} from './atelier.ts'
import {souvenir} from './leafFriend.ts'
import {breaker} from './weather.ts'
import {flare} from './shine.ts'
import type {Frame} from './model.ts'
import {nextPort} from './portGuide.ts'
import {havens} from '../domain/homeward.ts'

export function relic(p:Paint,n:number,x:number,y:number,r:number){
  if(n===22||n===23){
    p.circle(x,y,r*.47,ink,n===22?mint:gold,1.5)
    if(n===22)artPart(p,'shield',x,y,r*.75)
    else p.icon('swap',x,y,r*.75,gold)
    return
  }
  if(n>=10){
    const hot=n>=18,color=hot?'#d9b4ff':n>=14?gold:mint,c=p.c
    c.save();c.translate(x,y);c.scale(r/40,r/40)
    p.circle(0,0,18,'#09294a',color,1.6)
    p.circle(0,0,15,'#16496a','#31808e',1)
    if(!hot)relic(p,(n-10)%4+1,0,0,25)
    else if(n===18)breaker(p,0,4,12,p.time)
    else if(n===19)for(const d of [-1,1]){
      c.save();c.scale(d,1)
      p.line([1,10,10,3,9,-9,5,-3,1,-7,2,2,1,10],'#ffad77',1,true)
      p.line([2,6,6,2,6,-1],paper,1.6)
      c.restore()
    }else if(n===20){
      p.circle(0,0,10,'#9adcec',paper,1.6)
      p.circle(-3,-4,4,paper)
      p.line([-11,7,-7,10,4,11,11,4],gold,2.4)
    }else{
      for(let j=0;j<3;j++){c.rotate(2*Math.PI/3);p.line([-1,2,-5,0,-6,-6,0,-12,8,-11],mint,2.8)}
      p.star(0,0,5,gold)
    }
    if(n>=14)for(const d of [-1,1])flare(p,d*13,-12,5,color)
    c.restore()
    return
  }
  if(n>=5)return sigil(p,branchKind(n),x,y,r,branchForm(n))
  if(n===2)souvenir(p,'mirror',x,y,r*1.17)
  else if(n===1){
    const c=p.c
    c.save();c.translate(x,y);c.rotate(.58);c.scale(r/42,r/42)
    p.box(-4,-10,8,33,3,'#ad5a26','#38241a',2)
    p.line([-1,-4,-1,18],gold,2)
    for(let i=0;i<3;i++)p.line([-4,7+i*4,4,4+i*4],mint,2)
    p.box(-19,-16,38,17,4,p.grad(-16,17,'#ffe8a4','#b66a2c','#684724'),'#422211',2)
    for(const d of [-1,1])p.box(16*d-3,-18,6,21,2,'#dc9948',paper,1.4)
    p.circle(0,-8,9,'#11695b',gold,1.6)
    artPart(p,'leaf',0,-8,16)
    c.restore()
  }else artPart(p,n===3?'lamp':'star',x,y,n===3?r*.69:r,r)
}

export function launchButton(p:Paint,u:Frame,x:number,y:number,w:number,h:number,primary:boolean){
  const m=u.model,n=nextPort(m.homeward,m.total,m.goldFleet)
  const title=m.homeward.ports[10]?.best?'第二章 · 重赛':'第二章 · 逆潮归航'
  const yy=y+p.button('go-homeward',title+(n===undefined?'':'，'+havens[n]),x,y,w,h)
  tablet(p,x,yy,w,h,primary?'#ffdb84':'#155479',primary?'#e69839':'#0a2a46',primary?gold:'#69adc4',primary)
  artPart(p,'boat',x+24,yy+h*.5,32)
  p.text(title,x+w/2+16,yy+h*.5,w>200?18:16,primary?'#3a240c':paper,'center',w-52,900)
}
