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
  if(n===2)souvenir(p,'mirror',x,y,r*1.17)
  else if(n===1){
    p.line([x-r*.25,y+r*.38,x+r*.12,y-r*.2],'#ffcc72',r*.13)
    artPart(p,'leaf',x,y-4,r*.97)
    p.circle(x+2,y-5,r*.09,gold)
  }else artPart(p,n===3?'lamp':'star',x,y,n===3?r*.69:r,r)
}

export function launchButton(p:Paint,u:Frame,x:number,y:number,w:number,h:number,primary:boolean,progress=1){
  const m=u.model,n=nextPort(m.homeward,m.total,m.goldFleet)
  const r=n!==undefined&&m.homeward.ports[n]?.run
  const pending=n!==undefined&&r&&!board(n,r)?.end
  const sky=pennantCount(m.homeward)===12&&n===undefined
  const label=sky?'远航':m.tideCrown&&!pending?'夺旗':primary?(pending?'继续':n!==undefined&&n>=5?'潮汐':'救船'):'逆潮'
  const tool=primary&&n!==undefined?gearFor(n)[0]:m.area+1
  const name=primary&&n!==undefined?havens[n]:tools[tool-1]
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
