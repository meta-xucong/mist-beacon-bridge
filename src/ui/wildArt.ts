import type {Visitor} from '../domain/wild.ts'
import {gold,ink,mint,paper,white,tau,type Paint} from './paint.ts'
import {flare,glow} from './shine.ts'

export const hues=['#a6ffb5','#ffb8e5','#abe4ff']
// The three portraits are built at the same scale, so the face in a 30px
// battle forecast matches the animal the player met on the shore.
export function portrait(p:Paint,id:Visitor,x:number,y:number,size:number,t=0,shade=false){
  const c=p.c,tint=hues[id-1],whale=id===3,bunny=id===2,z=size/100
  const lift=Math.sin(t*2+id)
  const rim=whale?'#292259':bunny?'#564073':'#59322d',sil='#102a48'
  c.save();c.translate(x,y);c.scale(z,z);c.translate(0,lift*1.9)
  const oval=(X:number,Y:number,a:number,b:number,color:string|CanvasGradient,edge='',rot=0,thick=1.6)=>{
    c.beginPath();c.ellipse(X,Y,a,b,rot,0,tau);c.fillStyle=shade?sil:color;c.fill()
    if(edge){c.lineWidth=thick;c.strokeStyle=shade?tint:edge;c.stroke()}
  }
  const petal=(path:number[],fill:string|CanvasGradient,edge=rim)=>{
    c.beginPath();c.moveTo(path[0],path[1])
    for(let j=2;j<path.length;j+=6)c.bezierCurveTo(path[j],path[j+1],path[j+2],path[j+3],path[j+4],path[j+5])
    c.closePath();c.fillStyle=shade?sil:fill;c.fill()
    if(edge){c.strokeStyle=shade?tint:edge;c.lineWidth=1.65;c.stroke()}
  }
  if(size>=52&&!shade)glow(p,0,0,59,tint,.63)
  if(whale){
    c.save();c.translate(24,-7);c.rotate(lift*.13)
    petal([0,14,11,7,9,-13,3,-28,15,-26,19,-19,17,-13,19,-22,30,-22,34,-21,32,-9,22,-6,18,-4,16,7,19,20,0,23],p.grad(-27,43,mint,'#008bb9','#7342ad'))
    if(!shade)p.line([10,-21,16,-8,27,-17],paper,1.4)
    c.restore()
    petal([-31,2,-44,5,-54,-6,-53,-20,-41,-20,-37,-17,-26,-7],p.grad(-20,28,mint,'#9478ff'))
    petal([-47,4,-47,-31,-11,-43,16,-21,32,-7,36,17,17,27,-9,42,-47,31,-47,4],p.grad(-33,62,'#8ce2ff','#5475dd','#412a98','#161e5e'))
    petal([-46,10,-27,19,-10,7,0,12,16,18,22,16,24,14,20,36,-33,45,-46,10],p.grad(7,30,'#bbfff9',white,'#a8b5f9'),'')
    c.save();c.translate(12,12);c.rotate(-.16+lift*.25)
    petal([-3,1,15,-2,27,10,41,-2,39,8,30,15,24,16,26,17,28,19,29,19,16,26,0,15,-3,1],p.grad(0,20,'#4aa3ef',mint,'#fbf4ff'))
    if(!shade)p.line([3,6,18,13,29,10],white,1.4)
    c.restore()
    if(!shade){
      p.star(-12,-20,7,gold);p.star(5,-13,3,mint)
      for(let k=0;k<5;k++)p.circle(11+k*3,-3+Math.sin(k)*2,1.4,white)
      for(const d of [-1,1])oval(-15+d*9,-38+lift*1.4,3,6,mint,white,d*.78,.7)
    }
  }else{
    const cream=p.grad(-12,53,white,paper,bunny?'#eaaade':'#ee9d4a')
    if(bunny){
      for(let d=-2;d<=2;d++)oval(0+d*15,15+Math.abs(d)*4,12,22,p.grad(-9,46,'#ffdbfb','#ec8dc8','#745cd2'),rim,d*.57)
    }else oval(-26,19,8,13,cream,rim,-.9)
    oval(0,25,21,18,bunny?cream:'#dc7e3b',rim)
    oval(0,29,13,12,cream)
    for(const d of [-1,1]){
      oval(d*14,40,bunny?10:6,6,bunny?white:'#592e35',rim,d*.23)
      c.save();c.scale(d,1);c.rotate(.05*lift)
      if(bunny){
        oval(16,-23,10,26,p.grad(-48,54,mint,white,'#daaeff'),rim,.31)
        oval(16,-23,5,19,p.grad(-44,36,'#c186d4','#ffbbd3'),'',.31)
      }else{
        for(const thick of [5.8,3.4]){
          const col=shade?sil:thick>4?rim:gold
          p.line([11,-12,12,-29,5,-39],col,thick)
          p.line([12,-25,23,-35,23,-42],col,thick)
          p.line([15,-28,14,-40],col,thick)
        }
        oval(23,-40,5,9,'#68d897',rim,.91)
        petal([12,-6,12,-19,30,-28,42,-24,38,-8,29,0,12,-6],p.grad(-24,18,'#75f5c0','#1a9c7b'))
        oval(29,-15,10,3,paper,'',-.47)
      }
      c.restore()
    }
    oval(0,3,31,24,bunny?p.grad(-20,46,'#e5fcff',white,'#c4adfa'):p.grad(-21,48,'#ffd674','#df762f','#ffd994'),rim)
    if(!bunny){
      petal([-29,2,-24,0,-18,4,-13,4,-5,4,-4,-1,0,-1,4,-1,6,4,13,4,18,4,24,0,29,2,29,32,-29,33,-29,2],paper,'')
      if(!shade)for(const d of [-1,1])for(const k of [0,1,2])p.circle(d*(9+5*k),-9+k*2,1.7,white)
    }
    for(const d of [-1,1])oval(17*d,27,6,8,cream,rim,d*.6)
    if(!shade){
      p.star(0,-12,7,bunny?'#9e76f4':mint)
      p.circle(0,-12,2,white)
      p.line([-2,11,0,13,2,11],rim,2)
      p.line([-4,14,0,16,4,14],rim,1.4)
      p.circle(0,31,bunny?9:6,bunny?p.grad(22,18,white,mint,'#8879ff'):gold,rim,1.3)
      if(!bunny)p.line([-4,32,4,32],rim,1.3)
      flare(p,-2,28,3,white)
    }
  }
  if(!shade)for(const d of [-1,1]){
    const a=whale?-20+d*15:d*14,b=whale?1:6
    oval(a+d*6,b+7,5,2.5,'#ff889dbd')
    if(t&&t%5>4.86)p.line([a-4,b+1,a,b-1,a+4,b+1],rim,2)
    else{
      oval(a,b,5.6,7.4,p.grad(b-6,14,'#0a1433','#192342',whale?'#4bacc5':'#198678'),rim,0,1.1)
      p.circle(a-1.4,b-3,2.6,white);p.circle(a+2,b+2,1.1,mint)
    }
  }
  if(!shade&&whale)p.line([-25,9,-21,11,-17,9],rim,1.5)
  c.restore()
}
export function gem(p:Paint,id:Visitor,x:number,y:number,r:number,lit:boolean){
  const hue=hues[id-1]
  if(lit)glow(p,x,y,r*1.8,hue,.9)
  p.circle(x,y,r,ink,lit?gold:'#6f89a6',1.5)
  portrait(p,id,x,y,r*1.92)
  if(lit)flare(p,x+r*.7,y-r*.7,r*.39,hue)
}
