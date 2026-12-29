import {type Paint,gold,ink,mint,white,paper} from './paint.ts'
import {glow,flare} from './shine.ts'
import {artPart} from './atelier.ts'

// A twilight harbour in the illustration's 340 x 228 coordinate system.
// Raster game props and the tide share a clipped horizon and a light source.
export function seascape(p:Paint,a:number,t:number){
  const c=p.c
  const [zenith,rim,sea,light]=[
    ['#16345c','#f09c69','#107086','#ffe0a3'],
    ['#112d5a','#73cfd2','#156186','#b2fdff'],
    ['#361e51','#e9864c','#225471','#ffd09a'],
    ['#211f56','#b389b1','#2f497b','#ffdf96'],
    ['#121e45','#5f93be','#185875','#b4f6ff']
  ][a]
  c.save()
  p.box(-169,-107,338,216,24,p.grad(-107,218,zenith,rim,sea,'#061c39'),ink,3)
  c.clip()
  for(let i=0;i<25;i++){
    const x=(i*97)%333-164,y=(i*53)%76-98
    if(i%7)p.circle(x,y,.6+i%3*.17,'#fffbebac')
    else p.star(x,y,2+.55*Math.sin(t+i),light)
  }
  glow(p,83,-51,60,light,.45)
  if(a===1||a>2){
    c.beginPath();c.moveTo(86,-70)
    c.bezierCurveTo(114,-61,100,-20,69,-36)
    c.bezierCurveTo(89,-33,99,-56,86,-70)
    c.closePath();c.fillStyle='#ffebb8';c.fill()
  }else p.circle(83,-51,19,'#ffe7b3b3',paper,1)
  for(let j=0;j<3;j++){
    const x=-101+j*22+5*Math.sin(t*.21+j),y=-58-j*7,flap=2+Math.sin(t*2+j)*1.4
    p.line([x-6,y-flap,x-2,y-1,x,y+1,x+3,y-2,x+7,y-flap],ink,1.4)
  }
  for(const d of [-1,1]){
    c.save();c.scale(d,1)
    p.line([1,22,32,-7,53,4,84,-15,115,2,149,-37,177,-29,177,23],'#1540668c',0,true)
    p.line([54,24,84,11,98,14,119,-4,131,-1,139,-12,162,-21,182,-17,182,24],'#102e47',0,true)
    for(let i=0;i<7;i++){
      const dx=104+i*10,dy=14-i*3
      p.box(dx,dy-7,9,12,1,'#122c47')
      p.line([dx-1,dy-7,dx+4,dy-14,dx+10,dy-7],'#21405a',0,true)
      p.box(dx+2,dy-5,3,4,.8,light)
    }
    c.restore()
  }
  p.box(-171,22,342,93,0,p.grad(22,93,sea,'#0d4566','#071b35'))
  p.line([-166,22,166,22],light+'80',1.4)
  for(let j=0;j<15;j++){
    const y=25+j*5,dx=83+6*Math.sin(j*5+t*1.3),r=(4+4*Math.cos(j*6+t*.64)+j*.92)
    p.line([dx-r,y,dx+r,y],light+(j<6?'98':'5b'),1.4)
  }
  for(let j=0;j<28;j++){
    const y=26+j*19%69,x=-160+(j*71)%305+Math.sin(t*.6+j)*7
    p.line([x-6,y,x+7,y+Math.sin(j)],j%2?'#e1fcff52':'#69d2ed70',1.3)
  }
  c.restore()
  p.box(-168,-106,336,214,24,'transparent','#efc17e',1.6)
  p.box(-165,-103,330,208,21,'transparent','#fef0c450',1)
  for(const d of [-1,1]){
    p.line([d*37,-106,d*48,-101,d*121,-101,d*129,-106],gold,1.1)
    p.star(d*142,-101,4,light)
  }
}

// Tower fuel is the fixed reward. Pier lights can only be fed by the
// green boat. The silhouettes remain different even in a still frame.
export function tower(p:Paint,x:number,y:number,s:number,on:boolean,t:number){
  const c=p.c
  c.save();c.translate(x,y);c.scale(s,s)
  if(on){
    c.save();c.translate(0,-56);c.rotate(-.11+.06*Math.sin(t*.65))
    for(const side of [-1,1]){
      c.save();c.scale(side,1)
      const ray=c.createLinearGradient(0,0,97,0)
      ray.addColorStop(0,'#ffec99ce');ray.addColorStop(1,'#fffaac00')
      c.beginPath();c.moveTo(0,-4);c.lineTo(97,-19);c.lineTo(97,13);c.lineTo(0,4)
      c.closePath();c.fillStyle=ray;c.fill();c.restore()
    }
    c.restore()
  }
  p.line([-17,0,-10,-42,10,-42,17,0],ink,5)
  p.line([-17,0,-10,-42,10,-42,17,0],'#ffe9ba',0,true)
  p.line([3,0,3,-42,10,-42,17,0],'#e0ad75',0,true)
  p.line([-13,-27,11,-38,12,-30,-14,-19],'#cf4531',0,true)
  p.line([-15,-11,13,-23,15,-15,-16,-3],'#cf4531',0,true)
  p.box(-5,-13,10,16,5,ink,gold)
  for(const y of [-46,-68])p.box(-17,y,34,6,2,'#b77134',ink,1.6)
  p.box(-12,-65,24,19,2,on?'#ffad34':'#08294a',gold,1.4)
  if(on){glow(p,0,-55,33,gold,.69);flare(p,0,-55,8,white)}
  else{
    p.box(-10,-63,20,15,1,p.grad(-63,15,'#5488a4','#19355a','#2c6081'))
    for(const dx of [-5,5])p.line([dx,-64,dx,-47],'#ce9c5a',1.5)
    p.line([-8,-61,-8,-56],'#c5eaff',2)
  }
  p.line([-19,-67,0,-84,19,-67],'#e55f3e',0,true)
  p.line([-19,-67,0,-84,19,-67],ink,2);p.star(0,-83,5,gold)
  p.box(-21,-3,42,6,2,'#8d623f',ink,2)
  c.restore()
}

export function coastLantern(p:Paint,x:number,y:number,on:boolean,t:number){
  p.box(x-4,y-30,8,32,2,'#b37644',ink,2)
  p.box(x-8,y-5,16,6,2,'#976231',gold)
  if(on){
    glow(p,x,y-36,29,'#ffac48',.87)
    artPart(p,'lamp',x,y-36,26,39)
    flare(p,x,y-32,6+Math.cos(t*2+x),paper)
  }else{
    p.box(x-10,y-48,20,26,6,'#0b2742','#be9958',2)
    p.line([x-12,y-45,x+12,y-45],paper,2)
    p.box(x-6,y-39,12,10,2,'#1c5570')
  }
}

// Ribbons of reflected light connect the last torch to the family window.
export function lightPath(p:Paint,x:number,y:number,t:number,progress:number){
  const k=Math.min(1,Math.max(0,progress))
  for(let n=0;n<4;n++){
    const q=x+n*28,v=y-6*(n%2),lit=k>=(n+1)/4
    if(n)p.line([q-22,y-6*((n-1)%2),q-6,v],lit?gold:'#81adc2',1.5)
    if(lit)glow(p,q,v,16,n===3?gold:mint,.58)
    p.star(q,v,6.5,lit?gold:'#66889d')
    if(lit)p.star(q,v,3.3+.7*Math.sin(t*2+n),white)
  }
}
