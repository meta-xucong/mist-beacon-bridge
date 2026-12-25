import {type Paint,ink,mint,paper,white,gold} from './paint.ts'
import {artPart} from './atelier.ts'
import {glow,flare} from './shine.ts'

// A folded leaf cape, long curved tail and pale muzzle. All pivot points
// stay in the same local coordinate system, including the harbour miniature.
export function weasel(p:Paint,x:number,y:number,w:number,t:number,happy=false){
  const c=p.c,k=w/144,a=Math.sin(t*3),brown='#482627'
  c.save();c.translate(x,y);c.scale(k,k)
  const oval=(x:number,y:number,w:number,h:number,col:string|CanvasGradient,line='',angle=0)=>{
    c.save();c.translate(x,y);c.rotate(angle);c.scale(1,h/w)
    p.circle(0,0,w,col,line||undefined,2.6);c.restore()
  }
  const fur=p.grad(-44,79,'#ffdb76','#de7030','#ac4528','#692735')
  oval(0,51,55,8,'#02253460')
  c.save();c.translate(21,30);c.rotate(.096*a)
  c.beginPath();c.moveTo(-8,12);c.bezierCurveTo(50,34,62,-13,34,-57)
  c.bezierCurveTo(43,-22,0,-24,9,1);c.closePath()
  c.fillStyle=p.grad(-54,68,'#fff99c','#ffa446','#ae4525','#56243e');c.fill()
  c.strokeStyle=brown;c.lineWidth=3;c.stroke()
  p.line([21,-25,32,-18,44,-24],paper,5)
  c.restore()
  oval(-4,15,35,38,fur,brown)
  oval(-8,22,23,23,'#ffdf9b')
  for(const d of [-1,1])oval(-6+d*21,44,15,9,'#743032',brown)
  c.save();c.translate(-6,-13+a*1.7);c.rotate(.04*a)
  for(const d of [-1,1]){
    oval(d*32,-28,15,17,'#ac4828',brown,.31*d)
    oval(d*32,-28,10,11,'#ffb488')
  }
  oval(0,-2,44,36,fur,brown)
  for(const d of [-1,1]){
    oval(d*16,11,24,17,'#fff1bd','',-.32*d)
    oval(d*26,12,6,3,'#ffab7d')
    if(happy||t&&t%4<.13){
      c.beginPath();c.arc(d*18,1,6,Math.PI,2*Math.PI);c.strokeStyle=brown;c.lineWidth=3;c.stroke()
    }else{
      oval(d*18,-3,7,9,ink,brown)
      p.circle(d*18-2,-7,3,white)
      p.circle(d*18+1,1,1.6,mint)
    }
    p.line([0,13,4*d,16,8*d,14],brown,1.9)
    p.line([32*d,9,49*d,6],paper,1.6)
  }
  oval(0,10,5,3.7,brown)
  artPart(p,'leaf',0,-37,51)
  p.circle(-9,-34,4,mint,white,1.3)
  c.restore()
  for(const d of [-1,1]){
    c.save();c.translate(-6,15);c.rotate(d*(.12+.1*a));c.scale(d,1)
    p.line([0,2,28,-5,45,12,37,12,43,20,21,16,0,8],'#00685a',1,true)
    p.line([1,2,25,5,40,16],mint,2)
    oval(24,13-(happy?9:0),8,13,'#9f4829',brown,happy?.45:-.5)
    oval(24,18-(happy?16:0),7,5,paper)
    c.restore()
  }
  p.circle(-6,22,7,gold,brown,1.5);p.star(-6,21,5,white)
  c.restore()
}
export function souvenir(p:Paint,id:string,x:number,y:number,r:number,t=0){
  const c=p.c
  if(id==='paw'){
    p.circle(x,y+r*.15,r*.24,gold)
    for(let d=-1;d<=1;d++)p.circle(x+r*d*.25,y+r*(d?-.14:-.28),r*.11,paper)
  }else if(id==='mirror'){
    p.circle(x,y,r*.4,p.grad(y-r*.4,r*.8,'#3b7bbc','#a0ffff','#2a81c1'),gold,3)
    for(const d of [-1,1])p.line([x+d*r*.1-r*.1,y+r*.13,x+d*r*.1+r*.1,y-r*.13],white,2)
  }else if(id==='pot'){
    p.circle(x+r*.31,y,r*.18,'transparent',gold,4)
    p.line([x,y+r*.21,x-r*.52,y-r*.14,x-r*.35,y-r*.12,x,y],gold,1,true)
    p.circle(x,y,r*.32,'#12868b',gold,2.3);artPart(p,'leaf',x,y,r*.39)
    p.box(x-r*.22,y-r*.36,r*.44,5,2,gold);p.circle(x,y-r*.39,r*.07,paper)
  }else if(id==='photo')p.icon('camera',x,y,r,paper)
  else artPart(p,id as Parameters<typeof artPart>[1],x,y,r*(id==='lamp'||id==='flame'?.59:.94))
}
export function badge(p:Paint,i:number,x:number,y:number,r:number,t:number){
  glow(p,x,y,r*.93,gold,.45)
  p.circle(x,y,r*.51,'#0e4058',gold,1.8)
  artPart(p,(['leaf','moon','star'] as const)[i],x,y,r*.78)
  flare(p,x+r*.3,y-r*.34,r*.14+Math.sin(t*3)*.6,paper)
}