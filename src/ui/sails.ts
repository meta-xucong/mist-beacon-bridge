import {wardrobe,outfit,guideItem,pilot} from '../domain/outfits.ts'
import type {Frame} from './model.ts'
import {type Paint,gold,mint,ink,paper} from './paint.ts'
import {artPart} from './atelier.ts'
import {flare} from './shine.ts'

type Item=typeof wardrobe[number]
export function fitting(u:Frame){
  const sample=u.dress&&outfit(u.dress)
  const wear=u.model.equipment.filter(k=>!sample||outfit(k)!.slot!==sample.slot)
  if(sample)wear.push(sample.id)
  return {lead:pilot(wear,sample&&guideItem(sample.id)?sample.id:u.model.guideBoat),
    items:[0,1,2].map(slot=>wardrobe.find(a=>a.slot===slot&&wear.includes(a.id)))}
}
function pennon(p:Paint,k:Item,t:number){
  const fork=wardrobe.indexOf(k)>7,dy=5*Math.sin(t*4)
  const tint=(fork?['#087364','#1655b8','#b75286','#3847a1']:['#15925b','#009bb9','#df8b22','#6d43ce'])[k.area]
  p.line([0,24,0,-13],ink,3)
  p.line([0,24,0,-13],gold,1.5)
  const flag=[0,-10,-14,-12+dy*.5,-38,-10+dy,...(fork?[-28,dy]:[]),-36,9+dy,-15,8+dy*.4,0,10]
  p.line(flag,tint,1,true)
  p.line([...flag,...flag.slice(0,2)],'#ffdb88',1)
  p.line([-2,-7,-16,-9+dy*.45,-31,-7+dy],'#ffffff73',1.3)
  if(fork){
    p.line([-8,-5,-20,0,-8,5],mint,2.5)
    p.line([-15,-5,-25,0,-15,5],gold,1.4)
  }else artPart(p,(['leaf','bubble','sun','star'] as const)[k.area],-13,0,14)
  p.circle(0,-12,1.8,gold)
}
function whale(p:Paint,t:number){
  const c=p.c
  c.beginPath();c.moveTo(0,0);c.bezierCurveTo(23,6,46,25,43,51)
  c.quadraticCurveTo(30,41,0,46);c.quadraticCurveTo(3,24,0,0)
  c.fillStyle=p.grad(0,53,'#301578','#1661a4','#29d3cf')
  c.fill();c.strokeStyle=gold;c.lineWidth=1.6;c.stroke()
  p.line([5,5,14,10,24,18,33,28,38,39,39,45,31,42,21,41,8,42],'#99ffe5',.58)
  p.line([6,35,9,31,14,31,20,35,23,35,25,32,22,29,26,30,29,27,28,33,24,38,18,41,10,41,6,38],paper,1,true)
  p.circle(10,35,1.2,ink)
  p.line([13,29,11,25,8,25,13,26,16,23],mint,1)
  for(let i=0;i<3;i++)p.star(7+6*i,15+i*5,1.7+.7*Math.sin(t*4+i),gold)
}
function jewel(p:Paint,k:Item,t:number){
  const alt=wardrobe.indexOf(k)>7
  p.circle(0,0,14,ink,gold,1.7)
  if(!alt)artPart(p,(['sun','moon','flame','star'] as const)[k.area],0,0,23)
  else{
    if(k.area===0){
      p.circle(0,1,8,'#d97e2a',gold,1.6)
      p.line([-9,-2,-6,-8,6,-8,9,-2],mint,1,true)
      p.line([-6,2,6,2],gold,1.6)
      p.circle(0,6,2,ink)
    }else if(k.area===1){
      p.line([0,-12,7,0,7,5,0,10,-7,5,-7,0],'#43e8fa',1,true)
      p.line([-4,0,-4,4,0,6],paper,2)
    }else if(k.area===2){
      p.line([0,-12,9,-3,0,12,-9,-3],'#ff768b',1,true)
      p.line([-9,-3,9,-3,0,12,-4,-3,0,-11,4,-3,0,12],gold,1.3)
    }else{
      p.circle(0,0,8,'#8462ef',paper,1)
      p.line([-12,4,-6,5,8,-2,12,-6],gold,2.5)
      p.star(6,-6,4,mint)
    }
  }
  flare(p,9,-9,2.9+Math.cos(t*3),gold)
}
export function swatch(p:Paint,a:Item,x:number,y:number,r:number,t:number){
  const c=p.c
  c.save();c.translate(x,y)
  if(a.slot===0){c.scale(-r/40,r/40);c.translate(16,-2);pennon(p,a,t)}
  else if(a.slot===1){c.scale(r/28,r/28);jewel(p,a,t)}
  else{c.scale(r/49,r/49);c.translate(-17,-25);whale(p,t)}
  c.restore()
}
export function rig(p:Paint,u:Frame,x:number,y:number,r:number,t:number){
  const [flag,ornament,sail]=fitting(u).items,c=p.c
  c.save();c.translate(x,y);c.scale(r/100,r/100)
  if(flag){c.save();c.translate(-7.5,-103);pennon(p,flag,t);c.restore()}
  if(sail){c.save();c.translate(-4,-88);whale(p,t);c.restore()}
  if(ornament){c.save();c.translate(24,-20);c.scale(.72,.72);jewel(p,ornament,t);c.restore()}
  c.restore()
}
