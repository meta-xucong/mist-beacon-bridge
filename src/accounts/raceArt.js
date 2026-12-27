import {Paint,gold,mint,paper} from '../ui/paint.ts'
import {artPart} from '../ui/atelier.ts'
import {glow,flare,stream} from '../ui/shine.ts'
import {crystal,pearl} from '../ui/tideFeedback.ts'
import {weapon,scene,foe} from '../ui/fair.ts'
import {breaker} from '../ui/weather.ts'
import {targets} from '../domain/festival.ts'
import {preview,trace} from '../domain/regatta.ts'
import {card} from '../domain/ladder.ts'

const rose='#ff8994',sky='#8edfff',dim='#7894aa'
const swatch=i=>['#fd8553','#bfa7ff','#53f1d8','#ffc64f','#82bbff'][Math.abs(i)%5]
function lantern(p,x,y,r,on=0){
  const c=p.c,lit=on>0,broken=on<0
  const border=broken?rose:lit?gold:'#bfdee3',fill=lit?'#ffb127':'#173b58'
  c.save();c.translate(x,y);c.scale(r/16,r/16)
  if(lit)glow(p,0,0,33,'#ffd653',.85)
  p.circle(0,-13,5,'#12364f',border,2)
  p.box(-10,-10,20,22,7,p.grad(-11,22,lit?paper:'#3d7990',fill,lit?'#ed7121':'#112e48'),border,1.8)
  p.box(-12,-13,24,5,2,'#a67c43',border)
  p.box(-10,10,20,4,2,'#805330',border)
  if(broken)p.line([-6,-9,2,-3,-2,1,6,10],rose,3.2)
  else p.star(0,1,lit?9:5,lit?paper:'#89a9c0')
  c.restore()
}
function pennant(p,x,y,r,index){
  const c=p.c
  c.save();c.translate(x,y);c.scale(r/38,r/38)
  const color=swatch(index)
  p.line([-14,18,-14,-17],gold,2.4)
  p.circle(-14,-17,2.5,paper)
  p.line([-13,-14,1,-17,17,-12,11,-5,18,3,2,0,-13,4,-13,-14],color,0,true)
  p.line([-13,-14,1,-17,17,-12,11,-5,18,3,2,0,-13,4],gold,1.4)
  p.star(-2,-7,6,paper)
  c.restore()
}
function ship(p,x,y,size,flag,pattern){
  const s=size
  if(pattern>=0){
    const color=swatch(pattern)
    glow(p,x,y+s*.13,s*.63,color,.55)
    for(const side of [-1,1]){
      p.line([x,y+s*.31,x+side*s*.27,y+s*.34,x+side*s*.42,y+s*.16],color,3)
      lantern(p,x+side*s*.42,y+s*.16,s*.115,1)
      p.star(x+side*s*.36,y+s*.33,s*.047,color)
    }
  }
  artPart(p,'boat',x,y,s*.88)
  if(flag>=0)pennant(p,x+s*.095,y-s*.32,s*.37,flag)
}
export function paintLeague(p,k,w,h){
  const [kind,i=0,j=-1,n=-1]=k.split('_').map((s,id)=>id?+s:s)
  const x=w/2,y=h/2
  if(kind==='raceShield')artPart(p,'shield',x,y,w*.9,w*.9)
  if(kind==='raceGuest'){
    p.circle(x,y,w*.45,'#1d5068',gold,2)
    p.circle(x,h*.38,w*.16,paper)
    p.box(w*.21,h*.58,w*.58,h*.22,w*.10,mint)
  }
  if(kind==='raceBadge'){
    const edge=['#afe2d4','#92ecec','#83c0ff','#c99eff','#ffe071','#ff9d73'][i]||gold
    glow(p,x,y,w*.56,edge,.68)
    const c=p.c
    c.save();c.translate(x,y);c.scale(w/100,w/100)
    for(const d of [-1,1])for(let n=0;n<=Math.min(i,3);n++){
      const yy=7+n*6
      p.line([d*17,yy,d*(44-n*4),yy-15,d*28,yy+1],edge,3)
    }
    c.beginPath();c.moveTo(0,-39);c.lineTo(29,-25);c.lineTo(24,16);c.lineTo(0,39);c.lineTo(-24,16);c.lineTo(-29,-25);c.closePath()
    c.fillStyle=p.grad(-39,78,edge,'#17466b','#0b1d41');c.fill();c.strokeStyle=gold;c.lineWidth=3;c.stroke()
    p.star(0,-5,21,edge);p.star(0,-5,12,paper)
    for(let a=0;a<=i;a++)p.circle((a-i/2)*6,20-Math.abs(a-i/2)*2,2,gold)
    c.restore()
  }
  if(kind==='raceHalf'){
    const [,,,phase,wid]=k.split('_').map(Number)
    const v=card({chart:i,lamp:j},phase,wid)
    scene(p,0,0,w,h,i)
    p.box(0,0,w,h,9,'#04162a80')
    for(let a=0;a<3;a++){
      const cx=w*(a+.5)/3,r=Math.min(w/10,19)
      if(a===v.hot)breaker(p,cx,h*.44,r*1.4,0)
      if(a===v.lamp)lantern(p,cx,h*.175,r*.86,1)
      crystal(p,cx,h*.56,r,a)
      if(a===v.gem)pearl(p,cx+r*.72,h*.38,r*.63,true)
      p.circle(cx,h*.83,r*.83,'#06223fea',a===v.lamp?gold:mint,1)
      p.text(v.left[a],cx,h*.83,Math.min(16,r*1.3),paper)
    }
  }
  if(kind==='raceGear')weapon(p,i,x,y,w*.85)
  if(kind==='raceArms'){
    weapon(p,0,x-w*.18,y,w*.64)
    weapon(p,1,x+w*.21,y,w*.57)
  }
  if(kind==='racePearl')pearl(p,x,y,w*.32,true)
  if(kind==='raceWave')breaker(p,x,y,w*.38,0)
  if(kind==='raceFlag')pennant(p,x,y,w*.88,i)
  if(kind==='raceMark'){
    glow(p,x,y,w*.6,swatch(i))
    p.line([w*.15,y,w*.5,h*.83,w*.85,y],swatch(i),2)
    for(const d of [-1,1])lantern(p,x+d*w*.23,y,w*.28,1)
  }
  if(kind==='raceCup'){
    glow(p,x,y,x,gold,.65)
    p.line([w*.17,h*.84,w*.35,h*.49,w*.5,h*.75,w*.65,h*.49,w*.83,h*.84],gold,2)
    p.star(x,h*.42,w*.37,gold)
    p.star(x,h*.42,w*.21,paper)
  }
  if(kind==='raceLamp')lantern(p,x,y,w*.42,i)
  if(kind==='raceStar')p.star(x,y,w*.44,i?gold:'#52748f')
  if(kind==='raceSea'||kind==='raceFit'){
    scene(p,0,0,w,h,i)
    const solo=kind==='raceFit'
    const size=Math.min(h*.95,w*(solo?.58:.4))
    if(!solo)foe(p,i,w*.745,y+3,Math.min(w*.235,h*.55),0,false)
    ship(p,solo?x:w*.265,y+4,size,j,n)
    if(solo){
      for(const side of [-1,1])for(let a=0;a<3;a++)
        p.star(x+side*w*(.27+.055*a),h*(.33+.24*a),a===1?7:4,a===1?gold:mint)
    }else{
      p.star(x,y-5,8,gold)
      p.line([x-9,y+12,x,y+17,x+9,y+12],gold,2)
    }
  }
}
export const traceOf=r=>trace(r.map,r.weapon,r.line)
export function drawArena(el,images,r,aim,fx,training){
  const c=el.getContext('2d')
  const w=360,h=358,run=traceOf(r),b=run.b
  const {hot,gem,choices}=targets(b)
  const pick=aim==null?null:preview(b,r.map,aim)
  const lamp=r.map.lanterns[b.phase]
  const p=new Paint(c,images),born=performance.now()
  const still=matchMedia('(prefers-reduced-motion:reduce)').matches
  const X=j=>60+120*j
  el.width=720;el.height=716;c.scale(2,2)
  let last=-1
  function frame(now){
    if(!el.isConnected||el.closest('[hidden]'))return
    if(!still)requestAnimationFrame(frame)
    if(document.hidden||now-last<42)return
    last=now
    const t=still?0:now/1000,sway=Math.sin(t*3),dy=sway*2,pulse=still?1:(1+sway)/2
    p.time=t
    scene(p,0,0,w,h,b.chart)
    foe(p,b.chart,w/2,99+dy,69,b.turn,!!b.phase)
    p.box(7,6,346,36,14,'#041f3cde','#47778e')
    for(let i=0;i<3;i++)p.icon('heart',24+i*21,24,18,i>=b.hearts?'#496482':rose)
    if(pick&&!pick.shield)p.icon('exit',24+(b.hearts-1)*21,24,16,paper)
    for(let i=0;i<2;i++){
      pearl(p,105+i*22,24,9,i<b.pearls)
      if(pick?.take&&i===b.pearls)p.circle(105+i*22,24,11+dy,'#ffda8820',gold,2)
      lantern(p,173+i*26,25,12,run.lamps[i])
    }
    p.icon('sword',266,24,19,paper)
    p.text(b.steps+' / 6',309,24,17,b.steps<6?paper:gold)
    const hue=r.weapon?sky:gold
    const cx=180,cy=228,y0=335
    if(pick){
      const a=X(aim),z=X(pick.link)
      const ctx=p.c
      p.line([cx,y0,a,cy],hue,3)
      if(pick.link!==aim&&pick.damage[pick.link]){
        ctx.save();ctx.setLineDash([5,6]);ctx.lineDashOffset=-t*26
        ctx.beginPath();ctx.moveTo(a,cy);ctx.quadraticCurveTo((a+z)/2,cy-86,z,cy)
        ctx.strokeStyle=pick.lamp<0?rose:sky;ctx.lineWidth=3;ctx.stroke();ctx.restore()
      }
    }
    for(let j=0;j<3;j++){
      const x=X(j),hp=b.left[j],focus=aim===j,opts=choices[j]
      if(!hp||!opts){
        p.circle(x,cy,23,'#0f354fa8','#4e9d9d')
        p.icon('check',x,cy,25,mint)
        continue
      }
      const harm=pick?.damage[j]||0
      const outcome=pick?.lamp||0
      const color=lamp===j&&outcome<0?rose:focus?hue:mint
      if(j===hot)breaker(p,x,cy-22,39,t)
      if(j===lamp){
        const off=outcome<0
        p.line([x,cy-25,x,cy-44],off?rose:gold,2)
        if(!off)glow(p,x,cy-61,27+5*pulse,gold,.55)
        lantern(p,x,cy-61+dy,20,outcome)
        if((training||!b.steps)&&!pick){
          for(const d of [-1,1])p.line([x+d*39,cy-68+dy,x+d*32,cy-61+dy,x+d*39,cy-54+dy],gold,3)
        }
      }
      if(focus||(!pick&&training&&j===lamp)){
        glow(p,x,cy,48,hue,.55);p.circle(x,cy,34+dy,'#10324866',hue,2)
      }
      crystal(p,x,cy,26,j)
      if(j===gem)pearl(p,x+29,cy-23,11,true)
      if(harm){
        p.circle(x,cy,17,'#031a32ef',color)
        p.text('−'+harm,x,cy,18,color)
      }
      for(let k=0;k<hp;k++){
        const xx=x+(k-(hp-1)/2)*12
        if(k>=hp-harm)p.star(xx,cy+38,6,color)
        else p.circle(xx,cy+38,4,paper,'#51a2c8',1)
      }
      p.box(x-41,cy+51,82,33,12,focus?'#19635e':'#08253aed',focus?gold:'#5f92ac')
      if(opts.shield)artPart(p,'shield',x-23,cy+68,19,20)
      else p.icon('heart',x-23,cy+68,16,rose)
      p.text(opts.shield?'✓':'−1',x,cy+68,14,opts.shield?mint:paper)
      if(opts.take)pearl(p,x+23,cy+68,9,true)
      else p.icon('play',x+22,cy+68,13,gold)
    }
    p.box(5,318,350,36,15,'#07253ee0')
    weapon(p,r.weapon,180,336,36)
    p.text(r.weapon?'双雷':'金锤',123,336,16,hue)
    p.text('第 '+(1+b.phase)+' 波',248,336,16,paper)
    if(fx&&!still){
      const u=(now-born)/630,x=X(fx.aim)
      if(u<.65)stream(p,cx,y0,x,cy,Math.max(0,u*1.5),23,hue,5)
      if(u>.3&&u<1)flare(p,x,cy,(1-u)*70+8,hue)
      if(fx.lamp&&u<1){
        const z=(1-Math.cos(Math.max(u,0)*Math.PI))/2
        lantern(p,X(fx.col)*(1-z)+(173+fx.phase*26)*z,167-142*z,24-12*z,fx.lamp)
      }
    }
  }
  frame(born)
}
