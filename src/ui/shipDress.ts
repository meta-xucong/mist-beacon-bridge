import type {Frame} from './model.ts'
import {type Paint,ink,mint,gold,white,paper} from './paint.ts'
import {artPart,tablet} from './atelier.ts'
import {rig} from './sails.ts'
import {glow,flare,islandLight} from './shine.ts'
import {crestWave} from './rigging.ts'
import {essence,familyId} from '../domain/homeward.ts'
import {dyes} from './tideFeedback.ts'
import {constellation} from './skyTrail.ts'
import {whale} from './whales.ts'
import {train} from './seaLights.ts'

export function pin(p:Paint,k:number,x:number,y:number,r:number,level:number){
  const c=p.c,color=islandLight[k],trim=level===2?gold:level?color:'#6f8ba1'
  c.save();c.translate(x,y);c.scale(r/22,r/22)
  if(level===2)glow(p,0,0,36,gold,.6)
  if(!level)c.globalAlpha*=.6
  for(const d of [-1,1]){
    p.line([0,10,13*d,8,15*d,25,7*d,21,3*d,26],trim,1,true)
    p.line([4*d,12,11*d,12,12*d,21,7*d,18,4*d,22],'#155082',1,true)
  }
  p.circle(0,0,22,ink,trim,2)
  p.circle(0,0,18,p.grad(-19,38,'#357d8a','#13245c','#0a183a'),trim)
  artPart(p,(['leaf','moon','flame','star'] as const)[k],0,0,27)
  for(const a of [-1,1])p.circle(a*20,0,1.7,white)
  if(level===2){
    p.line([-10,-18,-12,-27,-5,-23,0,-30,5,-23,12,-27,10,-18],gold,1,true)
    p.circle(0,-24,2.1,'#bf345d')
    flare(p,13,-16,5+Math.cos(p.time*3),white)
  }
  c.restore()
}
// Different silhouettes survive low motion and the small map scale.
export function ribbon(p:Paint,k:number,x:number,y:number,length:number,r:number){
  const t=p.time,c=p.c,colour=islandLight[k]
  c.save();c.translate(x,y);c.scale(length/104,r/20)
  const bands=[1,3,2,4][k]
  for(let j=0;j<bands;j++){
    const col=k===3?['#d293ff','#739bff','#80edff','#a8ffdf'][j]:j%2?white:colour
    const line:number[]=[]
    for(let a=0;a<=28;a++){
      const u=a/28,d=(j-(bands-1)/2)*5
      const dy=(k===2?Math.abs(Math.sin(u*10+j-t*3))*-16:Math.sin(u*7-t*3+j*.65)*(k===0?7:5))+d
      line.push(-u*104,dy*(.4+.6*u))
    }
    p.line(line,col+'30',k===0?11:7)
    p.line(line,col,k===2?3:2)
    for(let i=0;i<(k===0?8:3);i++){
      const u=(i/(k===0?8:3)+t*.29+j*.13)%1,a=Math.floor(u*27)*2
      const dx=line[a],dy=line[a+1]+Math.sin(16*u+j)*u*8
      if(!k){glow(p,dx,dy,9,colour,.7);p.star(dx,dy,3+2*(1-u),paper)}
      else if(k===1)p.circle(dx,dy,1.9+u*1.5,'#7efaff60',paper,.8)
      else if(k===2)p.line([dx,dy,dx-6,dy-6,dx-1,dy-4,dx+3,dy],gold,1,true)
      else flare(p,dx,dy,4,white)
    }
  }
  c.restore()
}
export function streamer(p:Paint,u:Frame,x:number,y:number,size:number){
  const {wake,stars}=u.model.collection
  const friend=stars?.whales[stars.escort]
  if(friend){
    const w=Math.min(88,size*.5),cx=Math.max(w*.55,x-size*.67)
    whale(p,friend.kind,cx,y-size*.195,w,friend.level,stars?.sprays[friend.kind])
  }
  if(wake>=0)ribbon(p,wake,x-size*.23,y-size*.055,Math.min(size*1.16,Math.max(12,x-size*.24)),size*.13)
}
export function figurehead(p:Paint,u:Frame,x:number,y:number,size:number){
  const {badge,badges,stars}=u.model.collection
  if(stars?.worn){
    // The pennant and the festival lantern both hang to port.
    const cx=x+size*.394,cy=y-size*.975+Math.sin(p.time*2)*size*.016
    const d=size*.41
    p.line([cx-d*.32,cy,x-size*.071,y-size*1.033],gold,1)
    p.circle(cx,cy,d*.54,'#0b2142de','#94c9df',1.3)
    constellation(p,u,stars.worn.id,cx,cy,d*.83,stars.worn)
    stars.comet?.forEach((f,n)=>{
      const pet=u.model.roster.find(v=>v.id===familyId(f))!
      const col=dyes[essence.indexOf(pet.element)],a=p.time*1.35+Math.PI*2*n/3
      for(let k=6;k>=0;k--){
        const arc=a-k*.1,X=cx+.57*d*Math.cos(arc),Y=cy+.57*d*Math.sin(arc)
        if(k)p.circle(X,Y,d*(7-k)*.005,col)
        else{glow(p,X,Y,d*.17,col,.92);flare(p,X,Y,d*.1,white)}
      }
    })
  }
  if(badge>=0)pin(p,badge,x-size*.228,y-size*.224,Math.max(9,size*.109),badges[badge].level)
}
export function flagship(p:Paint,u:Frame,x:number,y:number,size:number){
  crestWave(p,x,y-size*.05,size*.74,p.time)
  train(p,u.model.homeward.festival?.wear,x-size*.24,y-size*.03,size,p.time,u.model.cups)
  streamer(p,u,x,y,size)
  p.sprite(14,x,y,size)
  rig(p,u,x,y,size,p.time)
  figurehead(p,u,x,y,size)
}
export function wardrobeButton(p:Paint,u:Frame,x:number,y:number,w:number,small=false,title?:string){
  const m=u.model.collection,k=m.badge,n=m.badges.filter(b=>b.level).length
  const cleared=!!title&&m.rows.every(s=>s.open)
  const continueAt=cleared&&(m.stars?'星座远航':m.next?.live?'继续变潮':'变潮 '+m.gold+'/33')
  const by=y+p.button('coatRoom',(continueAt?continueAt+'，':'')+'船徽和尾迹，已有 '+n+' 枚船徽',x,y,w,48)
  tablet(p,x,by,w,48,'#244b73','#0a2340',k>=0?gold:'#70acba')
  const r=Math.min(17,w*.16)
  pin(p,k<0?0:k,x+7+r,by+24,r,k>=0?m.badges[k].level:0)
  if(title)p.text(title,x+w*.61,by+14,14,paper,'center',w-2*r-25)
  p.text(continueAt||(m.stars?'船徽 ✦':small?'船徽':'船徽 '+n+'/4'),x+w*.61,by+(title?33:24),title?14:15,continueAt?gold:title?mint:paper,'center',w-2*r-25)
  p.icon('go',x+w-10,by+24,13,mint)
}
