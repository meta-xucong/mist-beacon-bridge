import type {Frame} from './model.ts'
import {type Paint,gold,ink,mint,paper,white} from './paint.ts'
import {tablet} from './atelier.ts'
import {quay,festivalMark,riverLamp} from './lampArt.ts'
import {drift,drifts,litQuay,reach,shores,shortestCatch,startPier,type Outing,type Water} from '../domain/lanterns.ts'

type Mate=Frame['model']['roster'][number]
export const coasts=['榕树','纸船']
export const lampNames=['榕树花灯','纸船巡游']
const sea='#8ae3ff'
const cellX=(n:number)=>n%4,cellY=(n:number)=>Math.floor(n/4)
export function describe(b:Water){
  return '亲手'+b.caught.length+'盏'+(b.assist?'，星伴补一盏':'')+'，'+b.steps+'步'
}
export function medal(p:Paint,x:number,y:number,r:number){
  p.line([x-r,y-r*.5,x-r*.45,y-r*.1,x,y-r*.85,x+r*.45,y-r*.1,x+r,y-r*.5,x+r*.72,y+r*.42,x-r*.72,y+r*.42],gold,0,true)
  p.line([x-r*.64,y+r*.72,x+r*.64,y+r*.72],paper,r*.21)
}

// A hanging lantern has a handle. A companion brings a blue star in a seal.
// Different silhouettes remain visible without colour or motion.
export function score(p:Paint,x:number,y:number,b:Water|undefined,r:number){
  for(let i=0;i<3;i++){
    const X=x+(i-1)*r*2.7
    if(i<(b?.caught.length??0)){
      if(r>=9)riverLamp(p,X,y,r)
      else{
        p.box(X-r*.39,y-r*1.25,r*.78,r,2,ink,gold,1.3)
        p.box(X-r*.85,y-r*.71,r*1.7,r*1.53,r*.48,'#ff9942','#ffe5a2',1.2)
        p.line([X,y-r*.64,X,y+r*.7],paper,1.4)
      }
    }else if(b?.assist&&i===2){
      p.circle(X,y,r*1.12,'#0b557e',sea,1.6)
      p.star(X,y,r*.91,'#d7faff')
    }else{
      p.box(X-r*.77,y-r*.76,r*1.54,r*1.56,r*.46,'#091e35','#6f93ad',1.2)
    }
  }
}

function current(p:Paint,x:number,y:number,toX:number,toY:number,col:string,width:number){
  p.line([x,y,toX,toY],col,width)
  p.c.save();p.c.translate((x+toX)/2,(y+toY)/2)
  p.c.rotate(Math.atan2(toY-y,toX-x))
  p.line([-3,-4,2,0,-3,4],white,2)
  p.c.restore()
}

// Show one available cast on the selected pool. No search for a solution.
export function cast(p:Paint,u:Frame,m:Mate,x:number,y:number,w:number,h:number){
  const lights=drifts[u.tab],d=w*.244,e=h*.334
  const X=(n:number)=>x+(cellX(n)-1.5)*d,Y=(n:number)=>y+(cellY(n)-1)*e
  p.box(x-w/2,y-h/2,w,h,12,'#041930ee','#64899d')
  const options=[5,0,8].filter(n=>lights.some(j=>reach(m.element,n,j)))
  const at=options[0]??5
  for(let n=0;n<12;n++){
    if(n%4!==3)p.line([X(n),Y(n),X(n+1),Y(n)],'#356079',1)
    if(n<8)p.line([X(n),Y(n),X(n+4),Y(n+4)],'#356079',1)
    p.circle(X(n),Y(n),1.9,'#83a3bc')
  }
  current(p,X(startPier),Y(startPier),X(at),Y(at),mint,2)
  p.circle(X(at),Y(at),e*.41,'#2b5568',mint,1.6)
  for(const n of lights){
    const caught=reach(m.element,at,n)
    if(caught&&n!==at){
      const a=X(at),b=Y(at),c=X(n),v=Y(n)
      p.line([a,b,c-3,v,a+3,b],gold,1.5)
      const z=u.reduced?.52:p.time*.85%1
      p.circle(c+(a-c)*z,v+(b-v)*z,2.4,white)
    }
    p.star(X(n),Y(n),e*.33,caught?gold:'#99b4c8')
  }
  for(const i of [0,1]){
    const n=3+8*i,r=Math.min(e*.43,d*.41)
    if(u.lampTarget===i)p.circle(X(n),Y(n),r*1.12,ink,gold,1.7)
    festivalMark(p,X(n),Y(n),r*.94,!i)
  }
  p.sprite(m.index,X(startPier),Y(startPier)+e*.48,e*1.16)
}

export function destinations(p:Paint,u:Frame,x:number,y:number,w:number,h:number){
  const water=u.tab
  const q=u.lampPeek??u.lampTarget
  const W=Math.min(132,Math.max(89,w*.28)),map=quay(w,h)
  for(let i=0;i<2;i++){
    const left=x+map.x-map.S*.88-W,hot=q===i
    const record=u.model.lanterns?.best?.[2*water+i],saved=record&&drift(record)
    const tone=hot?gold:mint
    const title=coasts[i]+(saved?'，回看最佳，'+describe(saved):'，看去向')
    const cy=y+(i?map.boatY:map.treeY)
    if(hot)current(p,x+map.X(4)+w*.092,y+map.Y(4),left,cy,gold,2)
    p.line([left+W-5,cy,left+W+map.S*.4,cy],tone,2)
    const dy=u.lampPeek!==undefined||u.lampReset||u.lampEdit?0:p.button('bank-'+i,title,left,cy-23,x+w-left-1,46)
    const ay=cy+dy
    tablet(p,left,ay-22,W,44,hot?'#765233':'#1c475a','#0a223b',tone,hot)
    festivalMark(p,left+19,ay+1,15,i===0)
    p.text(coasts[i],left+W*.57,ay,15,white)
    const X=left+W-13
    if(hot)p.icon('check',X,ay,15,gold)
    else if(saved)p.icon('play',X,ay,12,mint)
    else p.icon('go',X,ay,14,tone)
  }
}

// Only display a player's own recorded path. The playback has no movement
// controls and cannot award lights, open a different save or alter the crew.
export function trailSheet(p:Paint,u:Frame,m:Mate,x:number,y:number,w:number,h:number,run?:Outing){
  const side=u.lampPeek??0
  const entry=run??u.model.lanterns?.best?.[u.tab*2+side]
  const b=entry&&drift(entry),mate=entry?u.model.roster.find(a=>a.id===entry.pilot)??m:m
  const fork=!run&&!!b&&litQuay(u.model.lanterns).every(Boolean)
  const mid=x+w*.5,title=run?'回到起点？':coasts[side]+(b?shortestCatch(u.tab,b)?' · 最短航迹':b.caught.length===3?' · 试试少划一步':fork?' · 点灯试划':' · 最佳':' · 送灯')
  p.text(title,mid,y+15,19,gold)
  if(b){
    p.sprite(mate.index,x+w*.13,y+66,38)
    if(fork)for(const [i,n] of b.lights.entries()){
      const X=mid+(i-1)*49,on=b.caught.includes(n),blue=!on&&b.assist
      const cy=y+51+p.button('tryL-'+n,(on?'脚印':blue?'星伴灯':'漏灯')+'，试划',X-22,y+29,44,44)
      p.box(X-21,cy-21,42,42,12,ink,on?mint:blue?sea:gold,1.8)
      if(blue)p.star(X,cy,13,sea)
      else riverLamp(p,X,cy,10,on)
      p.icon('play',X+13,cy+12,12,gold)
    }else score(p,mid,y+46,b,11)
    p.text(b.steps+' 步',x+w*.87,y+46,16,paper)
  }
  const pad=b?74:32,H=h-pad-55,d=Math.min(H/3,w/4.6)
  const X=(i:number)=>mid+(cellX(i)-1.5)*d*1.16,Y=(i:number)=>y+pad+H/2+(cellY(i)-1)*d
  const trail=b?.trail??[startPier],lights=b?.lights??drifts[u.tab]
  for(let i=0;i<12;i++){
    if(i%4!==3)p.line([X(i),Y(i),X(i+1),Y(i)],'#496986',1.5)
    if(i<8)p.line([X(i),Y(i),X(i+4),Y(i+4)],'#496986',1.5)
    p.circle(X(i),Y(i),4,'#89b2c9')
  }
  for(let j=1;j<trail.length;j++){
    const n=trail[j],a=trail[j-1]
    current(p,X(a),Y(a),X(n),Y(n),mint,4)
  }
  const R=Math.min(14,d*.23)
  if(b?.course)p.circle(X(b.course.buoy),Y(b.course.buoy),R*1.6,'#ffffff00',gold,2.5)
  for(let i=0;i<2;i++){
    const n=shores[i],hot=!run&&side===i
    p.circle(X(n),Y(n),R*1.58,ink,hot?gold:'#5b87a1',hot?3:1)
    festivalMark(p,X(n),Y(n),R*1.3,i===0)
  }
  for(const n of lights){
    const index=b?.gains.findIndex(g=>g.includes(n))??-1
    const ax=X(n)-R,ay=Y(n)-R
    if(index>=0){
      const k=trail[index+1]
      p.line([ax,ay,X(k),Y(k)],gold,1.7)
    }
    if(b?.assist&&index<0)p.star(ax,ay,R*.88,sea)
    else riverLamp(p,ax,ay,R*.65,!b||index>=0)
  }
  for(let j=0;j<trail.length;j++){
    const n=trail[j]
    if(shores.includes(n))continue
    p.circle(X(n),Y(n),R,ink,mint,1.7)
    if(!j)p.sprite(mate.index,X(n),Y(n)+R*.87,R*1.95)
    else p.text(String(j),X(n),Y(n),Math.min(16,R*1.58),white)
  }
  if(!u.reduced&&b?.steps){
    const f=p.time*1.5%b.steps,k=Math.floor(f),a=trail[k],n=trail[k+1]
    p.circle(X(a)+(X(n)-X(a))*(f-k),Y(a)+(Y(n)-Y(a))*(f-k),4,white,gold,2)
  }
  const v=y+h-49
  p.pill(run?'rowOn':'closeTrail',run?'接着划':'返回',x,v,w*.44-4,49,!!run,16)
  p.pill(run?'dock-'+run.water+'-'+run.path:'aimBank',run?'回起点':'去'+coasts[side],x+w*.44+4,v,w*.56-4,49,!run,16)
}
