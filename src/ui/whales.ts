import {type Paint,gold,ink,mint,paper,white} from './paint.ts'
import type {Frame} from './model.ts'
import {glow,flare} from './shine.ts'
import {tablet,artPart} from './atelier.ts'
import {dyes,glyphs} from './tideFeedback.ts'
import {type Hunt,type TideBoard,whaleNames,pace,sailors,trick} from '../domain/tides.ts'
import {familyId} from '../domain/homeward.ts'

const colours=['#5cf1e2','#ebb5ff','#ffa586'],rose='#ff948d'
export function tiara(p:Paint,x:number,y:number,r:number,lost=false){
  const c=p.c,col=lost?rose:gold
  c.save();c.translate(x,y);c.scale(r/12,r/12)
  const shape=[-9,7,-12,-6,-5,-1,0,-9,5,-1,12,-6,9,7,-9,7]
  p.line(shape,ink,4)
  p.line(shape,col,1,true)
  p.line([-8,4,8,4],'#ac622c',1.6)
  p.line([0,-5,2,0,0,3,-2,0],'#d33153',1,true)
  if(lost){
    p.line([-10,10,10,-10],ink,5)
    p.line([-10,10,10,-10],rose,3)
  }else flare(p,0,-7,3.8,white)
  c.restore()
}
// A single emblem appears on the crystal, the shot preview and the verdict.
export function lastGem(p:Paint,b:TideBoard,x:number,y:number){
  const col=b.broken?rose:b.end&&b.won?mint:gold
  p.box(x-69,y-13,138,26,12,'#041c36ee',col)
  if(b.broken){
    tiara(p,x-48,y,10,true)
    p.text(b.skipped?'没留一格':'第'+b.broken+'招早碎',x+12,y,14,rose)
  }else{
    if(!b.end&&b.left[b.crown]>1){
      tiara(p,x-54,y,10)
      p.text('留1格',x-24,y,14,gold)
      p.icon('go',x+4,y,14,paper)
      p.text('最后打',x+36,y,14,paper)
      return
    }
    const rest=b.left.filter((v,j)=>v&&j!==b.crown).length
    for(let n=0;n<2;n++){
      const a=x-58+n*14
      if(n<rest)p.line([a-5,y,a,y-8,a+5,y,a,y+8],paper,1,true)
      else p.icon('check',a,y,13,mint)
    }
    p.icon('go',x-30,y,12,paper)
    tiara(p,x-14,y,10)
    p.text(rest?'最后打碎':b.end?'收尾 ✓':'现在打',x+31,y,14,col)
  }
}
export function whale(p:Paint,k:number,x:number,y:number,w:number,level=1,spray?:number[]){
  const c=p.c,t=p.time+k,accent=colours[k],dark=['#095291','#642c9a','#9a354e'][k]
  c.save();c.translate(x,y+Math.sin(t*2.3)*w*.032);c.scale(w/100,w/100)
  if(level===0)c.globalAlpha*=.56
  if(level>=2)glow(p,4,0,63,accent,.55)
  if(spray){
    for(const [n,v] of spray.entries()){
      const a=(p.time*1.1+n*.19)%1,dx=(n-1)*26
      const at=(s:number)=>[3+dx*s,-19-26*s*(2-s)+9*s**3]
      const line=Array.from({length:11},(_,i)=>at(i*.1)).flat()
      p.line(line,ink,4);p.line(line,dyes[v],2.5)
      const [lx,ly]=at(a)
      p.circle(lx,ly,3,dyes[v],white)
      const [x,y]=at(1)
      glow(p,x,y,10,dyes[v],.8)
      flare(p,x,y,5,dyes[v])
    }
  }
  if(k===1){
    p.circle(16,-4,29,'#ac99ff29',paper,1.2)
    p.circle(16,-4,24,'#fff4ff29',accent,1)
  }
  function one(){
    const lift=6*Math.sin(t*3)
    c.save();c.translate(-32,-2);c.rotate(lift*.036)
    c.beginPath();c.moveTo(3,5);c.quadraticCurveTo(-16,2,-18,-14)
    c.quadraticCurveTo(-4,-13,0,-6);c.quadraticCurveTo(4,-21,16,-22)
    c.quadraticCurveTo(15,-7,3,5)
    c.fillStyle=accent;c.fill();c.strokeStyle=paper;c.lineWidth=1.6;c.stroke();c.restore()
    c.beginPath();c.moveTo(-36,-7);c.bezierCurveTo(-10,16,-8,-26,23,-20)
    c.bezierCurveTo(61,-15,54,18,18,21);c.bezierCurveTo(-14,27,-36,10,-36,-7)
    c.fillStyle=p.grad(-20,41,level>1?gold:accent,level>1?'#64dffe':accent,dark);c.fill()
    c.lineWidth=2;c.strokeStyle=white;c.stroke()
    c.beginPath();c.moveTo(-29,7);c.bezierCurveTo(-10,23,28,7,46,0)
    c.bezierCurveTo(31,26,-13,29,-29,7);c.fillStyle=paper;c.fill()
    p.circle(24,-3,5.5,ink,white,1.4);p.circle(25,-5,2,white)
    c.beginPath();c.moveTo(9,5);c.quadraticCurveTo(-6,10,-17,23+lift*.56);c.quadraticCurveTo(3,26,13,9)
    c.fillStyle=accent;c.fill();c.stroke()
    for(let n=0;n<3;n++)p.circle(n*6-8,2-n*4,1.8+n*.38,white)
    if(k===0)for(let n=0;n<3;n++)p.line([-48,-1+n*7,-26+n*3,6+n*5],mint,2)
    if(level>=3)tiara(p,13,-22,15)
    if(level>1)flare(p,6,-10,7+2*Math.sin(t*4),white)
  }
  if(k===2){
    c.save();c.translate(-22,-10);c.scale(.55,.55);one();c.restore()
    c.translate(11,6);c.scale(.77,.77)
  }
  one()
  if(level>=2)for(let j=0;j<5;j++){
    const a=(j*.24+t*.36)%1
    p.circle(-10-30*a,-25*Math.sin(Math.PI*a),2+1.6*a,'#86f4ff66',white,1)
  }
  c.restore()
}
export function pearls(p:Paint,r:Hunt,x:number,y:number,gap=22){
  for(let n=0;n<3;n++){
    const l=x+(n-1)*gap,v=r.pearls[n]
    if(v===undefined){p.circle(l,y,6,ink,n===r.pearls.length?paper:'#668baa',1.4);continue}
    if(!v){p.line([l-4,y,l+4,y],'#92b2cf',2);continue}
    p.circle(l,y,7,p.grad(y-7,14,white,v===2?gold:mint,v===2?'#b86425':'#1972ac'),white,1)
    if(v===2)p.star(l,y,5,'#995121')
    else p.circle(l-2,y-2,2,white)
  }
}
// Keep the colour, number of pearls and duration from the same crossing.
// The permanent higher-tier record (possibly slower) lives in the album.
export function whaleVerdict(z:Hunt,personalBest:boolean){
  const prize=z.rainbow?'彩泉':personalBest&&z.level?['','同行','变彩','加冕'][z.level]:z.count+'珠'
  return prize+' '+z.steps+'招'
}
export const whaleRule=(k:number,i?:number)=>k===0?i===undefined?'比招数':pace[i]+'招内':k===1?'首发收尾':'只用两只'
export function whaleBar(p:Paint,u:Frame,x:number,y:number,w:number){
  const s=u.model.collection.stars!,a=s.race!,k=a.kind,best=s.whales[k]
  const l=x-w/2,d=p.button('whaleBook',whaleNames[k]+'，'+whaleRule(k)+'，查看伴游鲸',l,y-23,w,46)
  tablet(p,l,y-22+d,w,44,'#31507f','#071b40',colours[k],true)
  whale(p,k,l+32,y+d,47,best?.level,s.sprays[k])
  p.text(whaleNames[k],l+66,y-9+d,14,colours[k],'left')
  p.text(whaleRule(k),l+66,y+9+d,14,paper,'left')
  pearls(p,a,l+w*.57,y+d,20)
  if(best){
    for(let n=0;n<3;n++){
      const px=l+w-55+(n-1)*19
      p.circle(px,y+d-8,8,ink,a.colors.includes(n)?dyes[n]:'#61738f')
      artPart(p,glyphs[n],px,y+d-8,a.colors.includes(n)?15:10)
    }
    p.text('三色喷泉',l+w-55,y+d+10,13,paper)
  }else p.text('两珠伴游',l+w-55,y+d,14,paper,'center',70)
  p.icon('go',l+w-13,y+d,13,mint)
}
export function seaFriends(p:Paint,u:Frame,x:number,y:number,w:number,h:number){
  const a=u.model.collection.stars!,dx=(w+6)/3,H=h-108
  p.text('伴游鲸',x+4,y+17,20,gold,'left')
  if(a.sprays.some(Boolean))p.pill('tripDye','收藏彩泉 ›',x+w-133,y-4,133,40,false,15)
  else p.text('两珠同行   三珠变彩',x+w-4,y+17,14,paper,'right')
  for(const [k,r] of a.whales.entries()){
    const on=a.escort===k,l=x+k*dx,W=dx-6,mid=l+W/2
    const top=y+40+p.button('escort-'+k,whaleNames[k]+(on?'，已同行':r?'，一起游':'，未解锁'),l,y+40,W,H,!r||on)
    tablet(p,l,top,W,H,r?'#2a6088':'#293d61','#071832',on?gold:r?colours[k]:'#496886',on)
    p.text(whaleNames[k],mid,top+21,17,colours[k])
    whale(p,k,mid,top+H*.35,Math.min(W*.9,119,H*.42),r?.level??0,a.sprays[k])
    p.text(whaleRule(k),mid,top+H*.56,14,paper)
    if(r){
      pearls(p,r,mid,top+H*.68)
      p.text('最佳 '+r.steps+'招',mid,top+H*.79,14,paper)
      p.text(on?'同行 ✓':'选它 ›',mid,top+H-18,15,on?gold:mint)
    }else{
      p.icon('lock',mid,top+H*.72,19,'#85a7bd')
      p.text(a.race!.kind===k?'本轮':'再远航',mid,top+H-18,14,a.race!.kind===k?gold:paper)
    }
  }
  const hide=!!a.whales[a.escort]
  if(hide)p.pill('escort-3','收起',x,y+h-51,w*.33,51,false,15)
  const gap=hide?w*.33+8:0
  p.pill('whaleBook','回航图',x+gap,y+h-51,w-gap,51,true,16)
}
export function whaleGoal(p:Paint,u:Frame,b:TideBoard,log:string,x:number,y:number,k:number,finish?:number){
  const ids=sailors(log),limit=pace[b.i],off=k===0&&b.step>=limit&&!b.won||k===2&&ids.length>2
  const first=ids[0]??finish??u.tab,met=trick(k,b.i,log)
  p.box(x-71,y-14,142,28,13,'#021635ef',off?rose:colours[k])
  whale(p,k,x-51,y,32)
  if(k===0){
    const gap=51/limit
    for(let i=0;i<limit;i++)p.box(x-32+gap*i,y-5,gap-1.5,10,2,i<b.step?'#446182':mint)
    p.text(b.step+'/'+limit,x+43,y,14,off?rose:paper)
    return
  }
  function pet(f:number|undefined,l:number){
    p.circle(l,y,11,'#143e5f',colours[k])
    if(f===undefined)p.text('+',l,y,17,mint)
    else p.sprite(u.model.roster.find(a=>a.id===familyId(f))!.index,l,y+12,26)
  }
  if(k===1){
    pet(first,x-20);p.icon('go',x-1,y,13,mint);pet(first,x+17)
    p.text('收尾',x+47,y,13,met?mint:paper)
  }else{
    pet(ids[0],x-18);pet(ids[1],x+9)
    p.text(off?'× 3':'两只',x+44,y,14,off?rose:met?mint:paper)
  }
}
