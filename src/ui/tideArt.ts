import {sigil} from './paths.ts'
import {branchKind,branchForm} from '../domain/homeward.ts'
import {Paint,paper,mint,gold} from './paint.ts'
import {artPart,tablet} from './atelier.ts'
import {souvenir} from './leafFriend.ts'
import {crestWave} from './rigging.ts'
import {breaker} from './weather.ts'
import {ease,flare} from './shine.ts'
import type {Frame} from './model.ts'
import {starRay} from './wakePrize.ts'
import {nextPort} from './portGuide.ts'
import {pennantCount,board,havens,tools,gearFor} from '../domain/homeward.ts'

export function relic(p:Paint,n:number,x:number,y:number,r:number){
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

export function launchButton(p:Paint,u:Frame,x:number,y:number,w:number,h:number,primary:boolean,progress=1){
  const m=u.model,n=nextPort(m.homeward,m.total,m.goldFleet)
  const r=n!==undefined&&m.homeward.ports[n]?.run
  const pending=n!==undefined&&r&&!board(n,r)?.end
  const sky=pennantCount(m.homeward)===12&&n===undefined
  const label=sky?'远航':pending?'继续':m.tideCrown?'夺旗':n!==undefined&&n>=5?'潮汐':primary||n!==undefined?'救船':'逆潮'
  const tool=n!==undefined?gearFor(n)[0]:m.area+1
  const name=n!==undefined?havens[n]:tools[tool-1]
  const yy=y+p.button('go-homeward',label+'，逆潮航图，'+name,x,y,w,h)
  const q=x+w/2
  tablet(p,x,yy,w,h,primary?'#ffdb84':'#155479',primary?'#e69839':'#0a2a46',primary?gold:'#69adc4',primary)
  const small=w<114
  const a=small?q:q-27,b=small?yy+14:yy+h*.49
  if(!m.tideCrown||pending){crestWave(p,a,b+7,23,p.time);artPart(p,'boat',a+4,b+1,small?28:34)}
  if(sky)starRay(p,a,b,36,m.homeward.sky?.skin)
  else if(m.tideCrown&&!pending){
    p.icon('cup',a-10,b,23,gold)
    if(pennantCount(m.homeward))p.text(String(pennantCount(m.homeward)),a+20,b-6,13,paper,'center',20,900,'#0c2432')
  }else if(primary&&pending)p.icon('play',a-9,b-3,16,paper)
  else if(primary)breaker(p,a-10,b,13,p.time)
  else{
    const k=ease(Math.min(1,progress))
    relic(p,tool,a-9,b-1-30*(1-k),small?21:28)
    if(progress>.62&&k<1)flare(p,a-9,b-3,7,mint)
  }
  p.text(label,small?q:q+14,small?yy+h-13:b+1,small?15:17,primary?'#3a240c':paper,'center',small?w-7:w-60,900)
}
