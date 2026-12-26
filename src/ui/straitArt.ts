import {type Paint,gold,paper,white,mint,tau,ink} from './paint.ts'
import {glow,ring,flare} from './shine.ts'
import {pearl} from './tideFeedback.ts'
import {type Grid,type Tile} from '../domain/straits.ts'

export const surf='#52eaff',lilac='#d1baff',amber='#ffb241'
const deep='#09214c'
export const terrain=(tile:Tile)=>tile==='key'||tile==='wind'||tile==='gate'||tile==='right'||tile==='left'||tile==='shell'
export const symbol=(t:Tile)=>t==='gate'?'key':t==='left'?'right':t
export function areaName(rows:Grid){
  const has=(t:Tile)=>rows.some(r=>r.includes(t))
  const key=has('key'),wind=has('wind'),tide=has('right')||has('left')
  return key&&wind&&tide?'风潮王庭':key&&wind?'风铃城':key&&tide?'锁潮湾':wind&&tide?'逐风海':key?'金钥港':wind?'乘风峡':'流光湾'
}
export const title:Record<Tile,string>={
  key:'金钥匙',gate:'星门',right:'向右的急流',left:'向左的急流',wind:'风口',shell:'双珠贝',
  star:'星星',pearl:'彩珠',water:'海面',rock:'礁石'
}
export function keyArt(p:Paint,x:number,y:number,r=1){
  const c=p.c
  c.save();c.translate(x,y);c.scale(r,r);c.rotate(-.78)
  glow(p,0,0,22,amber,.7)
  const path=[-3,0,13,0,13,5,10,5,10,2,7,2,7,5]
  p.line(path,'#7e3713',6);p.line(path,gold,3.5);p.line([-3,-1,13,-1],white,1.15)
  p.circle(-8,0,7,'#8c451a',gold,2.8)
  ring(p,-8,0,7.6,paper,1.3,1,Math.PI,.73*Math.PI)
  p.circle(-8,0,4,'#9d3842')
  p.star(-8,0,4.7,white)
  c.restore()
}
export function windArt(p:Paint,x:number,y:number,r=1){
  const c=p.c
  c.save();c.translate(x,y);c.scale(r,r)
  glow(p,0,0,21,'#b897ff',.61)
  for(let i=0;i<3;i++){
    const u=p.time?((p.time*1.38+i/3)%1):i/3
    ring(p,0,10-u*15,5+9*u,'#bf91ff',3.6,.36,-u*7,5)
    ring(p,0,10-u*15,5+9*u,white,1.55,.36,-u*7,4.8)
  }
  p.line([-6,-8,0,-15,6,-8,0,-10],paper,1,true)
  c.restore()
}
function fan(p:Paint,x:number,y:number,r:number){
  const c=p.c
  c.save();c.translate(x,y);c.scale(r,r)
  for(let a=-3;a<=3;a++){
    const t=a*.37
    p.line([0,9,Math.sin(t)*15,8-Math.cos(t)*16],a%2?'#ee96ae':'#faccac',5)
    p.circle(Math.sin(t)*15,8-Math.cos(t)*16,3.4,'#ffbc9b',paper,1)
  }
  p.line([-14,5,-8,11,0,14,8,11,14,5,8,8,0,10,-8,8],'#fc8179',1,true)
  p.line([-14,5,-8,9,0,11,8,9,14,5],gold,1.8)
  for(const d of [-1,1])pearl(p,d*6.4,1,6.2)
  c.restore()
}
function shrine(p:Paint,x:number,y:number,opened:boolean){
  const col=opened?mint:gold
  glow(p,x,y,19,opened?mint:amber,.36)
  p.box(x-13,y-13,26,26,8,'#18214a',col,1.6)
  p.line([x-14,y-8,x,y-16,x+14,y-8],col,2.8)
  p.line([x-15,y+12,x+15,y+12],col,2.5)
  if(opened){
    p.star(x,y,11,gold);flare(p,x-3,y-3,3.6,white)
    for(const d of [-1,1])p.line([x+11*d,y-8,x+16*d,y-5,x+16*d,y+9,x+11*d,y+12],mint,2)
  }else{
    p.star(x,y-4,8,gold)
    for(let a=-2;a<=2;a++)p.circle(x+a*6,y+5-Math.abs(a)*1.4,2.5,ink,'#efb467',1.6)
    p.icon('lock',x,y+5,17,gold)
  }
}
export function token(p:Paint,t:Tile,x:number,y:number,live:boolean,open=false){
  if(t==='rock'){
    p.line([x-16,y+8,x-11,y-5,x-5,y-1,x+1,y-13,x+9,y+1,x+12,y-2,x+16,y+8],'#111d42',1,true)
    p.line([x-16,y+8,x-11,y-5,x-5,y-1,x+1,y-13,x+9,y+1,x+12,y-2,x+16,y+8],'#93b4da',1.6)
    p.line([x+1,y-11,x+2,y+5,x-5,y+1],'#46658e',1,true)
    p.line([x-17,y+10,x,y+8,x+17,y+10],'#71d7f9',1.5)
  }else if(t==='star'){
    glow(p,x,y,19,gold,.56);p.star(x,y,live?13:11,gold);flare(p,x-3,y-4,3,white)
  }else if(t==='pearl')pearl(p,x,y,live?10:8.6)
  else if(t==='gate')shrine(p,x,y,open)
  else if(t==='shell')fan(p,x,y,live?.94:.88)
  else if(t==='key')keyArt(p,x,y,live?1:.94)
  else if(t==='wind')windArt(p,x,y)
  else if(t==='left'||t==='right'){
    const d=t==='left'?-1:1
    glow(p,x,y,18,surf,.54)
    for(const a of [-4,4])p.line([x+(a-4)*d,y-7,x+(a+3)*d,y,x+(a-4)*d,y+7],a<0?surf:white,3.7)
  }else if(live)p.circle(x,y,4,'#9bc6dd')
}

export function river(p:Paint,x:number,z:number,y:number,bright:boolean){
  const dx=z-x,d=Math.sign(dx),c=p.c
  c.save();c.globalAlpha=bright?1:.75
  const pts=[]
  for(let i=0;i<=20;i++)pts.push(x+dx*i/20,y-9*Math.sin(Math.PI*i/20))
  p.line(pts,deep,13);p.line(pts,surf,10.5);p.line(pts,'#147bc2',8)
  for(let i=0;i<3;i++){
    const q=.18+.64*((p.time*.65+i/3+.125)%1)
    const a=x+dx*q,b=y-9*Math.sin(q*Math.PI)
    p.line([a-d*3,b-3,a+d,b,a-d*3,b+3],paper,2.3)
  }
  c.restore()
}
export function keyLink(p:Paint,x:number,y:number,X:number,Y:number,on:boolean){
  const dx=X-x,dy=Y-y,t=p.time
  const len=Math.hypot(dx,dy),n=Math.max(9,Math.ceil(len/8))
  for(let i=0;i<n;i++){
    const f=(i+(t*.9)%1)/n
    if(f*len<16||(1-f)*len<16)continue
    p.circle(x+dx*f+Math.sin(Math.PI*f)*(dx<0?10:-10),y+dy*f,on?2.45:1.6,on?paper:'#ffbb65bb')
  }
  if(on){
    ring(p,X,Y,19,amber,2,1,t,5)
    const f=p.time?((t*.76)%1):.53
    keyArt(p,x+dx*f,y+dy*f,.72)
  }
}
// A single shared field of air. The wide fan ends at the available destinations.
export function gust(p:Paint,x:number,y:number,ends:number[],z:number,bright:boolean){
  const c=p.c
  c.save();c.globalAlpha=bright?.95:.52
  for(const X of ends){
    const path=[]
    for(let i=0;i<=14;i++)path.push(x+(X-x)*i/14,y+(z-y)*i/14-8*Math.sin(i/14*Math.PI))
    p.line(path,'#b099ff51',7)
    p.line(path,lilac,1.65)
    const f=.28+.45*((p.time*1.24)%1)
    p.star(x+(X-x)*f,y+(z-y)*f-8*Math.sin(f*Math.PI),3.7,white)
    if(!bright)ring(p,X,z,15,lilac,1.6,1,p.time,5.7)
  }
  c.restore()
}
export function halo(p:Paint,x:number,y:number,r:number,dye:string){
  const a=p.time*1.4
  ring(p,x,y,r,dye,2,1,a,2.5)
  ring(p,x,y,r,dye,2,1,a+tau*.5,2.5)
}
