import {type Paint,gold,white,mint,ink} from './paint.ts'
import {glow,flare,ring} from './shine.ts'
import type {Frame} from './model.ts'

type Pose=NonNullable<Frame['model']['pose']>
export function brush(p:Paint,edge:string){
  const c=p.c
  function oval(x:number,y:number,w:number,h:number,fill:string|CanvasGradient,outline='',r=2){
    c.save();c.translate(x,y);c.scale(1,h/w);p.circle(0,0,w,fill,outline,r);c.restore()
  }
  function petal(fill:string|CanvasGradient,x:number,y:number,...pts:number[]){
    c.beginPath();c.moveTo(x,y)
    for(let i=0;i<pts.length;i+=6)c.bezierCurveTo(pts[i],pts[i+1],pts[i+2],pts[i+3],pts[i+4],pts[i+5])
    c.closePath();c.lineJoin='round';c.lineWidth=3.4;c.strokeStyle=edge;c.stroke();c.fillStyle=fill;c.fill()
  }
  return {oval,petal}
}

export function monster(p:Paint,pose:Pose,t:number){
  const c=p.c,k=pose.kind,lit=!!pose.counter
  const [trim,mid,deep,eye]=[
    ['#ffe3a7','#af6246','#461e48','#65ffef'],
    ['#89f5ff','#3475af','#182058','#ffab49'],
    ['#ffacc3','#ae376e','#3b1745','#ffe958'],
    ['#dabaff','#7251b2','#201947','#80f3ff']
  ][k]
  const {oval,petal}=brush(p,deep),wave=Math.sin(t*4)
  const body=p.grad(-42,74,trim,mid,deep),sheen=p.grad(-36,55,white,trim,mid)
  const gem=p.grad(-27,49,white,eye,mid)
  glow(p,0,-6,69,pose.full?eye:trim,.73)
  c.save()
  if(k===0){
    oval(-3,30,53,12,body,deep,4)
    p.circle(12,-9,43,body,deep,3)
    for(let i=0;i<10;i++){
      c.save();c.translate(12,-9);c.rotate(i*.628)
      p.line([-12,-38,1,-47,11,-38,7,-30,-5,-28],i%2?trim:mid,1,true)
      p.line([1,-47,11,-38,7,-30],white,1,true);c.restore()
    }
    p.circle(12,-9,29,deep,trim,2)
    for(let i=0;i<3;i++)ring(p,12,-9,24-i*8,i?trim:mid,5,1,1+i*3.14,3.4)
    if(pose.cracked||pose.swap||pose.full){
      p.line([28,-51,14,-27,30,-29,9,-6,20,-7,11,12],deep,8)
      p.line([28,-51,14,-27,30,-29,9,-6,20,-7,11,12],eye,4)
      flare(p,10,-6,14,eye)
    }
    c.translate(-21,9)
    for(const x of [-22,4]){
      const X=x-7+wave*3
      p.line([x,-10,X,-36],deep,6);p.circle(X,-36,5,eye,deep,2)
    }
  }else if(k===1){
    if(lit)c.translate(-3+wave*2,6)
    for(const i of [-1,1]){
      oval(i*23,29,12,13,deep)
      p.box(i*23-12,32,24,7,3,trim)
      petal(body,i*23,-9,i*56,-10,i*41,-27,i*54,-39,i*6,-31,i*26,-18,i*23,-9)
    }
    oval(4,3,45,32,body,deep,4)
    for(let i=0;i<3;i++){
      const d=i*15
      petal(sheen,d-15,-10,d-28,-40,d-6,-31,d+9,-47,d+7,-22,d+3,-23,d+13,-4)
      if(lit)p.line([40,d-15,63-7*i,d-19],eye,3)
    }
    c.translate(-13,lit?9:1);c.rotate(lit?-.21:0)
    petal(gem,-13,-5,-37,-13,-52,-35,-52,-54,-33,-29,-30,-32,5,-23)
    p.line([-52,-54,-32,-27,-14,-19],white,2)
    if(lit)flare(p,-52,-54,13,eye)
  }else if(k===2){
    for(const side of [-1,1]){
      c.save();c.scale(side,1);c.rotate(wave*.15)
      petal(body,9,-6,32,-12,44,-36,65,-34,50,-10,63,15,55,30,46,14,34,11,30,27,29,20,20,13,9,12)
      p.line([14,0,54,-23,41,3,50,16],trim,2)
      p.line([15,1,33,3,30,18],mid,3)
      petal(sheen,6,-9,5,-39,25,-32,32,-51,38,-16,28,-5,6,-9)
      p.line([14,-14,29,-39,25,-15],deep,1,true);c.restore()
    }
    c.translate(0,-2)
  }else{
    for(const side of [-1,1]){
      c.save();c.scale(side,1);c.rotate(-wave*.13)
      petal(body,2,-15,26,-13,56,-47,65,-38,43,-27,60,15,33,23,16,28,17,37,1,39)
      p.line([12,-6,55,-30,40,9,16,20],sheenColor(pose),1,true)
      p.line([55,-30,27,-3,40,9],mid,1,true)
      p.line([40,9,31,18,16,20],white,1,true)
      p.star(40,-10,8,eye);c.restore()
    }
    p.line([0,-54,28,-18,0,26,-28,-18],deep,1,true)
    p.line([0,-50,23,-19,0,11,-23,-19],gemColor(pose),1,true)
    p.line([0,-50,-6,-19,-23,-19],white,1,true)
    if(pose.mimic)medal(p,pose.mimic,0,-31,12)
  }
  oval(0,4,29,k===1?23:21,body,deep,3)
  oval(-1,4,25,16,p.grad(-10,25,deep,'#121236'))
  for(const s of [-1,1]){
    c.save();c.scale(s,1);c.rotate(-.35)
    oval(12,5,7,5,eye);p.circle(10,3,2,white)
    p.line([3,-1,15,-10,24,-9,8,1],trim,1,true)
    c.restore()
    if(k!==0)p.line([s*7,13,s*10,20,s*13,12],white,1,true)
  }
  if(k===1){
    oval(-12,15,16,8,mid,deep);for(const x of [-18,-7])p.circle(x,15,2,deep)
  }else if(k===2){
    const r=pose.full?14:9
    p.line([0,17,0,32],gold,3);glow(p,0,33,r*2,eye)
    p.circle(0,33,r,p.grad(18,27,white,eye,'#ff6227'),deep,2)
    p.box(-8,29-r,16,5,2,trim);p.box(-7,32+r,14,4,2,gold)
    p.icon('bolt',0,33,r+4,deep)
  }else p.star(0,-10,6,eye)
  c.restore()
}
const sheenColor=(pose:Pose)=>pose.swap?'#95ffdc':'#c0a5fa'
const gemColor=(pose:Pose)=>pose.mimic?'#89f5ff':'#977ae1'
export function sigil(p:Paint,id:string,x:number,y:number,size:number,hue:string){
  if(id==='guard'||id==='shield'){
    const s=size/2
    p.line([x,y-s,x+s*.87,y-s*.7,x+s*.69,y+s*.4,x,y+s,x-s*.69,y+s*.4,x-s*.87,y-s*.7],hue,1,true)
    p.line([x,y-s*.64,x,y+s*.56],ink,1.6)
  }else if(id==='burst')p.star(x,y,size*.54,hue)
  else p.icon(id==='light'?'sword':id,x,y,size,hue)
}
export function medal(p:Paint,id:string,x:number,y:number,r=12){
  const hue=id==='guard'?mint:id==='burst'?gold:'#b7efff'
  p.circle(x,y,r,ink,gold,1.6);sigil(p,id,x,y,r*1.42,hue)
}
