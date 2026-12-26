import {tablet,medallion,artPart} from './atelier.ts'
import {age as since,glow,islandLight,spray} from './shine.ts'
import {Paint,ink,mint,white,gold,paper,clamp} from './paint.ts'
import {cargo} from './tale.ts'
import {token} from './pictures.ts'
import type {Frame} from './model.ts'

const sea='#0c273f',dim='#62839b',sky='#7eeaff',orange='#ff9653'
export const marks=['桥','月','火','星']
export function mark(p:Paint,key:string,x:number,y:number,r:number,col=gold,bg=sea){
  const shape=({'星':'star','桥':'bridge','火':'flame','月':'moon','日':'sun'} as const)[key as '星'|'桥'|'火'|'月'|'日']
  if(shape&&r>=10&&col!==dim&&col!=='#92aebd'&&col!==mint){
    if(shape==='bridge')glow(p,x,y,r*1.25,'#ffe693',.92)
    artPart(p,shape,x,y,r*(shape==='flame'?1.43:shape==='bridge'?2.36:2.05))
    return
  }
  const c=p.c
  c.save();c.translate(x,y);c.scale(r/20,r/20)
  if(key==='火'){
    p.line([-1,-21,8,-12,10,-4,14,-10,17,1,16,9,10,16,1,19,-8,18,-15,13,-18,5,-16,-4,-11,-11,-10,-3,-4,-9],col,0,true)
    p.line([1,-6,5,1,9,8,6,14,0,17,-6,15,-9,9,-6,3,-4,7],col===dim||col==='#92aebd'?bg:'#fff4a0',0,true)
  }else if(key==='桥'){
    for(const i of [-1,1]){
      p.line([i*14,12,i*14,-14],col,4)
      p.line([i*19,-5,i*14,-13,i*9,-7,i*4,-4,0,-4],col,2.6)
      p.line([i*7,-6,i*7,4],col,2)
      p.circle(i*14,-14,3,col)
    }
    p.line([-20,5,20,5],col,5)
    p.line([-10,14,-5,12,0,14,5,12,10,14],col,2)
  }else token(p,key,0,0,20,col,bg)
  c.restore()
}

export function collectible(p:Paint,area:number,x:number,y:number,r:number,filled:boolean){
  const color=filled?(area===1?paper:area===2?orange:gold):dim
  if(area===1)p.icon('post',x,y,r*2.25,color)
  else mark(p,marks[area],x,y,r,color)
}

// One continuous course. Only persisted stops get a green check.
export function chart(p:Paint,keys:string[],x:number,y:number,width:number,step:number,t:number,small=false){
  const reverse=keys[0]==='星'&&keys.length===4
  const gap=width/keys.length,r=small?15:Math.min(24,gap*.325),pos=(i:number)=>x+((reverse?keys.length-i-1:i)+.5)*gap
  for(let i=1;i<keys.length;i++){
    const a=pos(i-1),b=pos(i),color=step>=i?gold:dim
    p.line([a,y,b,y],color,3)
    p.icon(reverse?'back':'go',(a+b)/2,y,Math.min(20,gap-2*r-2),color)
  }
  keys.forEach((key,i)=>{
    const cx=pos(i),active=step===i,got=i<step,bg=got?'#12635f':active?'#225278':sea
    if(active)p.circle(cx,y,r+4+Math.sin(t*5)*2,'#ffda7933')
    p.circle(cx,y,r,bg,active?gold:got?mint:dim,active?3:1.6)
    mark(p,key,cx,y,r*.72,active?gold:got?white:'#92aebd',bg)
    if(got&&!small){p.circle(cx+r*.72,y+r*.74,9,ink);p.icon('check',cx+r*.72,y+r*.74,16,mint)}
    if(active&&!small){
      const travel=clamp(t*1.9,0,1)
      artPart(p,'boat',cx+(reverse?1:-1)*(step?gap:0)*(1-travel)**2,y-r-15+Math.sin(t*4)*1.7,26)
      p.line([cx-6,y+r+5,cx+6,y+r+5,cx,y+r+12],gold,1,true)
    }
  })
}

export function puzzle(p:Paint,u:Frame,w:number,y:number,h:number){
  const m=u.model,step=m.knots,order=m.land.order,mirror=m.area===1,fire=m.area===2
  const W=Math.min(w-26,488),L=(w-W)/2,c=w/2,now=Date.now()
  const t=u.reduced?2:(now-(u.demoAt??u.since))/1000
  const miss=u.missed,show=!!miss||!!u.replay
  const keys=mirror?['左','中','右']:fire?['一','二','三']:['月','星','桥','火']
  const stride=(W+10)/keys.length,bw=stride-10,bh=h<230?60:70,by=y+h-bh-16
  const lane=(i:number)=>L+i*stride+bw/2
  const pos=(i:number)=>lane(mirror?(i+(m.sea?.offset??0))%3:i)
  const yy=y+(by-y)*.63
  const title=mirror?'镜中航标':fire?'添火入炉':'四岛星图'
  p.text(title,L+3,y+33,18,paper,'left')
  p.text((step+1)+' / '+order.length,L+90,y+33,16,gold,'left')
  const dx=L+W-25,dy=y+34+p.button('showPath','再看一次路线',dx-24,y+10,48,48)
  medallion(p,dx,dy,19,show)
  p.icon('reset',dx,dy,23,white)
  const shapes=['月','日','星']
  if(mirror){
    if(m.sea?.available){
      const xx=dx-68,cy=y+34+p.button('signal','拨镜接船，送小星的家书',xx-38,y+10,76,48)
      tablet(p,xx-37,cy-21,74,42,'#178b82','#155064',gold,true)
      p.icon('swap',xx-17,cy,21,paper)
      cargo(p,1,xx+12,cy-2+Math.sin(t*3),31)
    }else if(m.sea?.boats===2){
      cargo(p,1,dx-83,y+34,27)
      p.icon('check',dx-57,y+33,22,mint)
    }
    const top=y+76,bot=by-5
    for(const j of [0,1,2].sort((a,b)=>Number(a===step)-Number(b===step))){
      const sx=lane(2-j),ex=pos(j),on=step===j,done=j<step
      const color=on?gold:done?'#56b7af':'#476987'
      const points=[sx,top+15,ex,bot-8]
      p.line(points,sea,on?9:5);p.line(points,color,on?4:2)
      if(on)glow(p,sx,top,35,'#7ffeff',.57)
      if(on){
        const phase=(t*.78)%1
        p.star(sx+(ex-sx)*phase,top+15+(bot-top-23)*phase,8,white)
        p.line([ex-6,bot-10,ex+6,bot-10,ex,bot-2],gold,1,true)
      }
    }
    for(let j=0;j<3;j++){
      const x=lane(2-j),on=step===j,done=j<step
      if(on)p.circle(x,top,25+Math.cos(t*4)*2,'#ffdd7940')
      p.circle(x,top,20,sea,on?gold:done?mint:dim,on?3:1.5)
      mark(p,shapes[j],x,top,14,on?gold:done?mint:dim)
    }
  }else if(fire){
    const n=(k:string)=>keys.indexOf(k)+1
    const start=order.slice(0,step).reduce((a,k)=>a+n(k),0),count=n(order[step])
    const unit=Math.min(51,W/6),X=c-3*unit,mid=X+(start+count/2)*unit
    p.box(X+start*unit+1,yy-29,count*unit-2,58,11,'#72412c',gold,2.5)
    for(let j=0;j<6;j++){
      const xx=X+(j+.5)*unit,lit=j<start,on=!lit&&j<start+count
      p.box(xx-unit*.39,yy-21,unit*.78,42,7,lit?'#af4726':sea,on?paper:lit?orange:'#335367',1.6)
      if(lit)glow(p,xx,yy-1,24,'#ff8c29',.82)
      if(on||lit)mark(p,'火',xx,yy,14,lit?orange:dim)
      else p.circle(xx,yy,3,dim)
    }
    p.line([mid-6,yy+34,mid+6,yy+34,mid,yy+41],gold,1,true)
    const phase=t%2
    if(!u.reduced&&phase<1.5)p.star(mid+(Math.min(count-1,Math.floor(phase*count/1.5))-(count-1)/2)*unit,yy-16,6,white)
  }else chart(p,order,L,yy,W,step,t)
  keys.forEach((k,j)=>{
    const done=order.indexOf(k)<step,wrong=miss===k,guide=show&&order[step]===k
    const label=mirror?shapes[j]+'形灯':fire?k+'团火':k
    const top=by+p.button('knot-'+k,label,pos(j)-bw/2,by,bw,bh,done)
    const age=now-(u.lastMiss??0)
    const x=pos(j)+(wrong&&!u.reduced?Math.sin(age/29)*Math.max(0,4-age/90):0),cy=top+bh/2
    const bg=done?'#132e46':fire?'#7d392c':mirror?'#145978':'#403e83'
    tablet(p,x-bw/2,top,bw,bh,bg,fire?'#491b19':mirror?'#082d45':'#22204b',wrong?'#ff916e':guide?gold:done?'#34526c':fire?'#ffba6c':mirror?sky:'#b2baff',!!guide,done)
    if(done&&u.fx?.target===k)spray(p,x,cy,bh*.57,since(u,'knot',530,now),islandLight[m.area],12)
    if(done)p.icon('check',x,cy,30,mint)
    else if(fire){
      const gap=Math.min(31,(bw-10)/3)
      for(let i=0;i<=j;i++)mark(p,'火',x+(i-j/2)*gap,cy,gap*.51,orange)
    }else mark(p,mirror?shapes[j]:k,x,cy,22,mirror?gold:paper,bg)
    if(wrong){p.circle(x+bw/2-9,top+9,11,'#a83a39');p.icon('exit',x+bw/2-9,top+9,19,paper)}
    if(guide)p.star(x-bw/2+9,top+9,8+Math.sin(5*t)*1.8,gold)
  })
}
