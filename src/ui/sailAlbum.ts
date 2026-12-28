import {board,convoyGoal,familyId,havens,stars,relayHits,affinity,type Homeward,type SeaBoard} from '../domain/homeward.ts'
import {type Paint,ink,mint,paper,gold,white} from './paint.ts'
import {artPart,tablet,panel} from './atelier.ts'
import {flare,glow,unit} from './shine.ts'
import {balance,crystal,pearl} from './tideFeedback.ts'
import type {sailingChoices} from './portGuide.ts'
import type {Frame} from './model.ts'
const sky='#7ceaff',hues=[sky,gold]
const crew=(u:Frame,f:number)=>u.model.roster.find(a=>a.id===familyId(f))
type Choices=ReturnType<typeof sailingChoices>

// A round-bottomed shield and a pointed, forked pennon remain distinct without colour.
export function sail(p:Paint,x:number,y:number,r:number,k:number,on:boolean,light=false){
  const c=p.c,col=on?hues[k]:'#7992a7'
  if(on&&light)glow(p,x,y,r*2.1,col,.52)
  c.save();c.translate(x,y);c.scale(r/14,r/14)
  c.beginPath();c.moveTo(-11,-10)
  c.quadraticCurveTo(-1,-16,11,-10)
  if(k){c.lineTo(11,13);c.lineTo(0,7);c.lineTo(-11,13)}
  else{c.lineTo(11,0);c.quadraticCurveTo(11,9,0,14);c.quadraticCurveTo(-11,9,-11,0)}
  c.closePath()
  c.fillStyle=on?p.grad(-13,27,...(k?['#fff29a','#e18427','#9b3853']:['#67f9ff','#157bbf','#36318c'])):'#11263e'
  c.fill();c.strokeStyle=ink;c.lineWidth=4;c.stroke();c.strokeStyle=col;c.lineWidth=2;c.stroke()
  if(k)p.line([-7,0,0,-7,7,0,0,5,-7,0],on?white:col,2.2)
  else p.line([-6,-4,0,3,6,-4],on?white:col,3.1)
  if(on&&light)flare(p,8,-10,4+Math.sin(p.time*4),white)
  c.restore()
}
export function showSails(p:Paint,u:Frame,x:number,y:number,r:number){
  const book=u.model.homeward.banners
  if(!book)return
  const n=Object.keys(book.ports).length,m=Object.keys(book.crew).length
  const t=p.time,dy=Math.sin(t*2)*2
  for(const k of [0,1]){
    if(!Object.keys(book.ports).some(i=>+i%2===k))continue
    const sign=k?1:-1,col=hues[k]
    const a=x+sign*r*.29,b=x+sign*r*.7
    p.line([a,y,b,y-r*.32+dy],ink,4)
    p.line([a,y,b,y-r*.32+dy],col,1.6)
    sail(p,b,y-r*.25+dy,r*.22,k,true,true)
    for(let j=0;j<Math.min(5,Math.floor(m/4));j++){
      const q=(t*.52+j*.2)%1
      flare(p,b+sign*r*.51*q,y+dy-r*.26+Math.sin(q*6)*r*.105,2+(1-q)*3,col)
    }
  }
  if(n===22||m===20)p.star(x,y-r*.64,9,n===22?gold:sky)
}
// Three lantern ships mirror the last three wins in the rotating relay.
export function flotilla(p:Paint,v:Homeward,x:number,y:number,w:number){
  const lamps=v.banners?.convoy
  if(!lamps)return
  for(const [index,{f}] of lamps.entries()){
    const dx=x+(index-(lamps.length-1)/2)*w*.27
    const yy=y+2*Math.sin(p.time*2+index*2)
    const tint=['#abffae','#80eaff','#ffc495','#ecb6ff'][f%4]
    glow(p,dx,yy,18,tint,.64)
    artPart(p,'boat',dx,yy+3,33)
    p.star(dx,yy-7,7,tint)
  }
}
export function tourButton(p:Paint,u:Frame,x:number,y:number,w:number){
  const target=convoyGoal(u.model.homeward,u.model.roster.length)
  if(!target)return false
  const {i,f,side}=target,pet=crew(u,f)!,col=hues[side]
  const go=p.button('convoy','接力巡航，'+havens[i]+'，'+pet.name+(side?'借潮':'护船'),x,y-27,w,54)
  tablet(p,x,y-27+go,w,54,side?'#70452d':'#165177','#0a213f',col)
  p.sprite(pet.index,x+22,y+go+20,43)
  sail(p,x+41,y+go+9,10,side,true,true)
  const c=x+w*.5+14,span=w-66
  p.text('接力再战',c,y+go-10,14,col,'center',span)
  p.text(havens[i],c,y+go+10,15,paper,'center',span)
  p.icon('play',x+w-12,y+go,13,col)
  return true
}
export function sailBook(p:Paint,u:Frame,w:number,h:number){
  if(h<320){
    p.pane(0,0,h/320,w*320/h,320,()=>sailBook(p,u,w*320/h,320))
    return true
  }
  const v=u.model.homeward,book=v.banners,wide=h<532&&w>=590
  const W=Math.min(w-12,wide?910:456),H=wide?Math.min(384,h-10):Math.min(546,h-8)
  const L=(w-W)/2,Y=(h-H)/2,B=wide?(W-34)/2:W-24,x=L+12
  const mid=x+B*.5,ports=Object.keys(book?.ports??{}).length,mates=Object.keys(book?.crew??{}).length
  p.heading='彩帆 · '+ports+'/22 · 伙伴 '+mates+'/20'
  panel(p,L,Y,W,H)
  const head=wide?Y+27:Y+30
  p.text('接力伙伴',x+6,head,19,gold,'left',B*.36)
  for(const k of [0,1]){
    const x0=x+B*(.42+.253*k)
    sail(p,x0,head,11,k,true)
    p.text(k?'借潮':'护船',x0+15,head,14,hues[k],'left',B*.15)
  }
  const closeX=L+W-30
  const shift=p.button('back','回航图',closeX-23,Y+4,46,46)
  p.circle(closeX,Y+27+shift,18,ink,mint,1.4);p.icon('back',closeX,Y+27+shift,21)
  const gap=5,cell=(B-gap*4)/5
  const top=Y+57,ct=wide?Math.min(108,(H-110)/2):Math.min(87,(H-304)/2)
  for(let i=0;i<10;i++){
    const animal=crew(u,i),hired=u.sailWish===i
    const left=x+i%5*(cell+gap),center=left+cell/2,yy=top+Math.floor(i/5)*ct
    const blue=!!book?.crew[2*i],amber=!!book?.crew[2*i+1]
    const label=animal?animal.name+(hired?'，取消接棒':'，下一场接棒')+(blue?'，已护船':'')+(amber?'，已借潮':''):'尚未结伴'
    const y=yy+p.button('aimSail-'+i,label,left,yy,cell,ct-5,!animal)
    tablet(p,left,y,cell,ct-5,hired?'#158982':blue&&amber?'#58437d':'#174267',ink,hired?gold:blue&&amber?'#d697ee':'#537c9c',hired)
    if(animal){
      const size=Math.min(cell-2,ct-25)
      if(blue&&amber)glow(p,center,y+size*.57,size*.65,gold,.55)
      p.sprite(animal.index,center,y+ct-25,Math.max(27,size))
      if(hired)p.icon('check',left+11,y+11,16,gold)
    }else p.icon('lock',center,y+ct*.39,21,paper)
    for(const k of [0,1])sail(p,center+(k?1:-1)*cell*.21,y+ct-17,10,k,k?amber:blue,hired)
  }
  const chosen=u.sailWish===undefined?undefined:crew(u,u.sailWish)
  const yy=wide?top+ct*2+18:Y+249
  p.sprite(chosen?.index??u.model.squad[0].index,x+21,yy+15,36)
  p.icon('swap',x+52,yy,20,mint)
  p.text(chosen?chosen.name+'接棒':'选谁接棒？',x+70,yy,16,paper,'left',B-147)
  p.text(mates+'/20',x+B-6,yy,16,gold,'right',66)
  if(wide)flotilla(p,v,mid,Y+H-22,B*.69)
  else if(!u.tab)flotilla(p,v,mid,Y+H-31,B*.69)
  const start=wide?Y+69:Y+300,l=wide?x+B+10:x,c=l+B/2
  p.text('双帆战绩',l+5,start-13,17,mint,'left',B*.47)
  p.text(ports+'/22',c+26,start-13,16,paper)
  const rh=Math.min(37,(Y+H-start-8)/6)
  for(let n=0;n<(u.tab?6:5);n++){
    const i=n+(u.tab?5:0),y=start+rh*(n+.5)
    p.box(l,y-rh*.5+2,B,rh-4,8,n%2?'#0a263f':'#153552')
    p.text(havens[i],l+6,y,14,paper,'left',B*.30)
    for(const k of [0,1]){
      const r=book?.ports[i*2+k],pos=l+B*(.36+.329*k)
      sail(p,pos,y,10,k,!!r)
      if(!r){p.text('—',pos+B*.148,y,16,'#7a96ac');continue}
      const b=board(i,r)!
      for(let z=0;z<3;z++)p.star(pos+B*(.074+.04*z),y,5.4,z<stars(b)?gold:'#456079')
      p.text(b.step+'招',pos+B*.23,y,13,hues[k],'center',B*.132)
    }
  }
  return true
}
export function courseButton(p:Paint,u:Frame,l:number,y:number,b:number){
  const n=Object.keys(u.model.homeward.banners?.ports??{}).length
  const pet=u.sailWish===undefined?undefined:crew(u,u.sailWish)
  const width=Math.min(146,b*.43)
  const off=p.button('bannerBook','彩帆 '+n+'/22，选接棒伙伴，双帆战绩',l,y-27,width,54)
  tablet(p,l,y-27+off,width,54,'#294e77','#112b51','#86cef7')
  if(pet)p.sprite(pet.index,l+23,y+off+22,46)
  else for(const k of [0,1])sail(p,l+15+16*k,y+off,10,k,true)
  p.text(pet?'接棒':'彩帆',l+width*.65,y-9+off,14,mint)
  p.text(n+'/22',l+width*.65,y+10+off,15,gold)
  p.icon('go',l+width-10,y+off,11,mint)
}
// The route mark above the crystal repeats on its card. The three mini bars
// show actual damage on all lanes, including a split or reflected hit.
export function sailCards(p:Paint,u:Frame,b:SeaBoard,choices:Choices,xs:number[],cy:number,size:number,c:number,w:number){
  const by=cy+size*66+3,span=Math.min(219,(w-8)/2)
  for(const move of choices){
    const k=move.side,x=c+(choices.length===1?-span/2:k?4:-span-4)
    const mate=crew(u,move.f)!,a=move.hit,col=hues[k],q=Math.min(1,span/164)
    const focus=p.hover===move.id||p.pressed===move.id,tx=xs[move.j],ty=cy-size*42
    const lit=!!u.model.homeward.banners?.ports[2*b.i+k]
    const label=mate.name+'接棒，'+move.name+'，'+a.label+(move.reply>=0?'，下次打'+['左','中','右'][move.reply]+'列反击':'')+(lit?'':'，争取新彩帆')
    const y=by+p.button(move.id,label,x,by,span,45)
    if(focus){
      const mid=x+span*.5
      p.line([tx,by-6,mid,by+4],col,2)
    }
    const target=u.sailRoute&&convoyGoal(u.model.homeward,u.model.roster.length)
    const goal=!!target&&target.i===b.i&&target.side===k&&target.f===move.f
    sail(p,tx+(k?-18:18)*size,ty,11*size,k,true,focus||goal)
    const risk=a.hearts<0
    tablet(p,x,y,span,45,k?'#724023':'#11567e',ink,risk?'#ff999a':col,focus)
    p.sprite(mate.index,x+23*q,y+43,44*q)
    sail(p,x+9,y+10,8,k,true,move.fresh)
    if(goal){
      p.box(x+2,y+2,span-4,41,10,'#faffcb19',white,2)
      p.star(x+36*q,y+9,8,gold)
    }else if(!move.fresh)p.icon('check',x+9,y+10,11,ink)
    const effect=move.effect&&move.effect!==move.name
    p.text(move.name,x+60*q,y+(effect?13:22),16,col,'center',35*q)
    if(effect){
      p.icon('go',x+47*q,y+32,10*q,col)
      p.text(move.effect,x+64*q,y+32,13,white,'center',26*q)
    }
    const mid=x+96*q
    for(let j=0;j<3;j++){
      const value=a.damage[j],xm=mid+(j-1)*11*q
      p.box(xm-4*q,y+24,8*q,14,3,'#092138',move.j===j?col:'#627284')
      if(move.second&&value)p.text(String(value),xm,y+31,12,white,'center',9*q)
      else if(value)p.box(xm-3*q,y+37-Math.min(value*3,12),6*q,Math.min(value*3,12),2,col)
    }
    crystal(p,mid,y+13,12,affinity(b,move.j))
    if(a.pearl)pearl(p,mid+9,y+8,6)
    const right=x+span-23*q
    balance(p,a,right,y+12,.87*q)
    p.icon('sword',right-8*q,y+32,14*q,gold)
    p.text(String(a.total),right+9*q,y+32,15,white)
  }
}
export function sailWin(p:Paint,u:Frame,b:SeaBoard,log:string,c:number,y:number,w:number,t:number){
  const stamps=relayHits(log).filter((hit,i,all)=>!i||hit.f!==all[0].f||hit.side!==all[0].side)
  if(!stamps.length)return false
  const mid=c,wid=Math.min(w,stamps.length===1?202:298),span=wid/stamps.length
  p.box(mid-wid/2,y-20,wid,40,18,'#041a35f5','#83acc3')
  for(const [n,{f,side}] of stamps.entries()){
    const x=mid-wid/2+span*(n+.5),fresh=u.sailFresh?.includes(side)
    if(fresh)glow(p,x-span*.33,y,28,gold,.58)
    p.sprite(crew(u,f)!.index,x-span*.35,y+17,Math.min(36,span*.29))
    sail(p,x-span*.15,y,13*(1+.24*Math.sin(unit(t)*Math.PI)),side,true,fresh)
    const r=u.model.homeward.banners!.ports[b.i*2+side]
    const last=u.model.homeward.banners?.convoy?.at(-1)
    const lamp=last?.i===b.i&&last.f===f&&last.run.log===log
    // A sail belongs to a rescue partner. The third star has its own pace goal.
    p.text(lamp?'灯船归队':fresh?(side?'借潮':'护船')+'彩帆 ✓':(side?'借潮':'护船')+' '+r.log.length/3+'招',x+span*.19,y,15,hues[side],'center',span*.52)
  }
  return true
}
