import {objectArt,type Still} from './harborArt.ts'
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
  objectArt(p,'whale',21.5,24,45,50)
  if(t)flare(p,17,24,1.7+Math.cos(t*3),paper)
}
function jewel(p:Paint,k:Item,t:number){
  objectArt(p,k.id as Still,0,0,30)
  if(t)flare(p,7,-9,1.4+Math.cos(t*3),gold)
}
export function swatch(p:Paint,a:Item,x:number,y:number,r:number,t:number){
  const c=p.c
  c.save();c.translate(x,y)
  if(a.slot===0){c.scale(r/40,r/40);c.translate(16,-2);pennon(p,a,t)}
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
