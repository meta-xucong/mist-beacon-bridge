import {plans} from '../domain/rescue.ts'
import {Paint,ink,paper,gold,mint,white} from './paint.ts'
import {artPart} from './atelier.ts'
import {glow} from './shine.ts'
import type {Frame} from './model.ts'

// Objects are drawn in their current state, including the final frame after reload.
export const verbs:Record<string,string[]>={
  F01:['送回巢','护小鸟'],F02:['敲回声','挡水'],F03:['上发条','护钟','敲钟'],
  F04:['敲木钉','撑桥板'],F05:['引小鱼','挡大浪'],F06:['添柴','护壶','煮茶'],
  F07:['拍水','挡水','吹干'],F08:['拨灯芯','护灯'],F09:['点光','聚光','唤星'],F10:['短音','长音']
}
const steps=(id:string)=>[...(id==='F09'?'GLB':plans[id])].map(k=>verbs[id]['LGB'.indexOf(k)])
export const instruction=(id:string)=>id==='F05'?'大浪来时挡住它':id==='F09'?'集齐三种光，顺序都可以':steps(id).join(' → ')

// Always use the names printed on the action tiles, including after a wrong sequence.
export function workSteps(p:Paint,id:string,x:number,y:number,width:number,at:number,moves=''){
  const list=steps(id),slot=width/list.length
  for(const [j,word] of list.entries()){
    const cx=x+(j-(list.length-1)/2)*slot,free=id==='F09'
    const completed=free?moves.includes('glb'[j]):j<at,now=free?!completed:j===at
    if(j&&!free)p.icon('go',cx-slot/2,y,11,completed||now?mint:'#7993aa')
    p.box(cx-slot/2+6,y-20,slot-12,40,9,completed?'#11585b':now?'#14577a':ink,completed?mint:now?gold:'#41687e',now?2:1)
    if(completed)p.icon('check',cx,y-9,14,mint)
    else if(free)p.star(cx,y-9,6,now?gold:paper)
    else p.text(String(j+1),cx,y-9,12,now?gold:'#8abcd1')
    p.text(word,cx,y+8,14,now?gold:completed?mint:paper,'center',slot-16)
  }
}
export function workSite(p:Paint,u:Frame,w:number,h:number,now:number){
  const m=u.model,job=m.job!,v=m.work!,c=p.c,t=u.reduced?0:now*.001
  const k=job.id,done=v.done,a=v.at,scale=Math.min(w/345,(h-66)/196,1.88)
  const f=u.fx&&!u.reduced?Math.max(0,1-(now-u.fx.start)/620):0
  const x=w/2,y=(h+57)/2
  p.box(0,0,w,h,0,p.grad(0,h,'#071f3344','#092c4655','#071c39ab'))
  if(m.options.length&&h>122){
    const bx=Math.min(162,w*.45),by=Math.min(h-51,y+74*scale-25)
    const top=by+p.button('compare','试招，'+job.title+'，不消耗回合',x-bx,by,Math.max(78,bx-26),48)
    const tx=x-bx+Math.max(78,bx-26)/2
    p.box(tx-56,top+5,112,39,14,ink,gold)
    p.icon('heart',tx-43,top+19,14,'#ff928c')
    p.text(String(m.hp),tx-24,top+19,15,white)
    p.text('试招  ›',tx+23,top+19,15,gold)
    p.box(tx-46,top+31,92,6,3,'#21445c')
    p.box(tx-46,top+31,92*m.hp/m.maxHp,6,3,mint)
  }
  c.save();c.translate(x,y);c.scale(scale,scale)
  const bob=Math.sin(t*2)
  glow(p,65,0,112,done?gold:'#91e6ea',.6)
  artPart(p,'board',-89,40,138,20)
  p.sprite(m.player.index,-88+f*9,36+2*bob,123)
  if(!m.options.length){
    p.box(-150,61,123,26,12,ink,'#638ea3')
    p.icon('heart',-135,74,18,'#ff928c')
    p.box(-122,69,84,10,5,'#21445c')
    p.box(-122,69,84*m.hp/m.maxHp,10,5,mint)
  }
  c.translate(74,2)
  const wood='#aa5937',sky='#67d8ff'
  const spark=(xx:number,yy:number)=>{p.star(xx,yy,10,gold);p.star(xx,yy,5,white)}
  const wave=(xx:number,yy:number)=>{
    p.line([xx-30,yy+16,xx-13,yy+4,xx,yy-17,xx+17,yy-22,xx+27,yy-16,xx+13,yy-10,xx+13,yy+4,xx+30,yy+16], '#208cca',0,true)
    p.line([xx-30,yy+16,xx-13,yy+4,xx,yy-17,xx+17,yy-22,xx+27,yy-16,xx+13,yy-10],white,4)
  }
  if(k==='F04'){
    for(const d of [-1,1]){
      p.box(48*d-9,3,18,54,4,wood,gold,2)
      p.line([48*d,12,48*d,47],'#652b23',3)
    }
    p.line([-56,42,0,done?17:38,56,42],done?mint:wood,6)
    c.save();c.rotate(done?0:a?.10:.29)
    artPart(p,'board',0,5,137,26)
    const top=a?-13:-36
    p.box(15,top,10,12-top,3,wood,paper,2)
    p.box(9,top-4,22,8,3,gold,ink,2)
    if(!a){
      const off=3*bob
      p.line([-34,-4+off,13,-55+off],gold,9)
      p.line([-3,-69+off,27,-42+off],ink,22)
      p.line([-3,-69+off,27,-42+off],sky,15)
    }else if(!done)artPart(p,'shield',-2,29,40)
    else spark(19,-20)
    c.restore()
  }else if(k==='F01'){
    for(let j=0;j<4;j++)p.line([-52+j*5,12+j*7,0,26+j*6,52-j*5,12+j*7],j%2?wood:gold,8)
    const yy=done?5:-19+bob*4
    p.circle(0,yy,22,gold,paper,2);p.circle(-9,yy-5,3,ink)
    p.line([-21,yy-5,-34,yy,-21,yy+6],'#ea7242',1,true)
    if(a&&!done)artPart(p,'shield',26,-33,50)
  }else if(k==='F02'||k==='F05'){
    const heavy=k==='F05'
    if(!heavy){p.circle(9,0,52,'#286278',sky,4);p.circle(9,0,40,ink)}
    if(heavy&&!done)wave(-25,-12+(m.revenge>=8?0:23))
    for(let j=0;j<(heavy?3:1);j++){
      const xx=done?-38+j*29:36-a*22+j*7,yy=heavy?j*24-14:0
      p.line([xx+8,yy,xx+27,yy-12,xx+27,yy+12],gold,1,true)
      p.box(xx-17,yy-10,34,21,10,done?mint:gold,white,2);p.circle(xx-9,yy-2,2.7,ink)
    }
    if(!heavy)for(let j=0;j<a;j++)p.circle(-30-j*16,-15-j*8,9,'#8affff22',mint,2)
  }else if(k==='F03'){
    c.save();c.translate(0,-40);c.rotate(done?.25*Math.sin(t*8):-.36+.13*a)
    p.line([0,0,0,75],wood,6);p.circle(0,74,13,gold,paper,2)
    c.restore()
    p.circle(0,-21,36,wood,gold,4);p.circle(0,-21,29,paper)
    p.line([0,-43,0,-21,16,-14],ink,4);p.circle(0,-21,4,wood)
    if(done)for(const d of [-1,1])p.line([d*43,-31,d*49,-19,d*43,-7],gold,4)
  }else if(k==='F06'){
    p.circle(35,0,21,ink,gold,6)
    p.line([-24,5,-51,-25,-64,-25,-47,14,-18,22],paper,2,true)
    p.box(-37,-24,74,55,23,'#18888f',paper,3)
    p.box(-29,-32,58,10,5,gold);p.circle(0,-37,7,gold)
    if(a>=3&&!done)artPart(p,'shield',0,5,50)
    if(done)for(let j=0;j<3;j++)p.circle(-49+j*12,-46-j*7-bob*4,10,'#fffdecce')
    for(let j=0;j<Math.min(2,a);j++)artPart(p,'flame',-12+j*24,42,23,28)
  }else if(k==='F07'){
    p.box(-53,-42,106,84,6,paper,gold,3)
    p.line([-44,28,-30,5,-12,16,17,-15,41,-11],done?'#194b68':'#c5d1cc',4)
    if(done)spark(38,-11)
    for(let j=0;j<3-a;j++)p.circle(26-j*29,j%2?14:-13,13,'#2096dcaa',sky,2)
  }else if(k==='F08'){
    for(let j=0;j<2;j++){
      const xx=(j-.5)*60
      p.box(xx-20,-33,40,69,13,j===0?a?'#da632b':ink:done?'#da632b':ink,gold,3)
      if(j?done:a)artPart(p,'flame',xx,0,31,46)
    }
    if(!done)wave(12,41)
  }else if(k==='F09'){
    p.star(0,0,48,done?gold:'#416084');p.star(0,0,28,done?paper:ink)
    for(let j=0;j<(v.lights??0);j++)spark(Math.sin(j*2.09)*49,Math.cos(j*2.09)*49)
  }else{
    p.line([-60,22,-58,-50,56,-50,60,22],wood,7)
    for(let j=0;j<3;j++){
      const xx=36*(j-1)
      p.line([xx,-50,xx,-25],paper,2)
      p.box(xx-11,-25,22,j===1?66:35,10,a>j?gold:ink,paper,2)
    }
  }
  if(done){
    p.circle(44,-54,17,'#145459',mint,2);p.icon('check',44,-54,23,white)
    for(let j=0;j<6;j++)p.star(-65+j*23,-60-9*Math.sin(j+t),4+j%3,gold)
  }else if(f>0)p.star(-35,-14,26*f,gold)
  c.restore()
}
