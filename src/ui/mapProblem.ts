import type {relation} from '../domain/relations.ts'
import {Paint,mint,gold,paper,white} from './paint.ts'

type Relation=NonNullable<ReturnType<typeof relation>>
export function mapProblem(p:Paint,{a,b,t,shape}:Relation,left:number,top:number,w:number,height:number){
  const h=Math.min(76,height),y=top+height/2,x=left+w*.32,r=left+w*.83
  const size=Math.min(17,h*.36)
  const dest=(label=t+' ?')=>{
    p.box(left+w*.68,y-h*.42,w*.31,h*.84,10,'#1a3840',gold)
    p.text(label,r,y,size,gold,'center',w*.29)
  }
  if(shape==='force'){
    const unit=w*.27/Math.max(+a,+b),dy=y+8
    p.circle(x,dy,6,paper)
    for(const [f,d] of [[+a,1],[+b,-1]]){
      const tip=x+d*unit*f
      p.line([x,dy,tip,dy],d===1?mint:gold,3)
      p.line([tip-5*d,dy-5,tip,dy,tip-5*d,dy+5],d===1?mint:gold,2)
      p.text(f+' 牛',x+d*w*.15,y-9,14,paper)
    }
    return dest()
  }
  if(shape==='rect'){
    const scale=Math.min((w*.49)/+a,(h-17)/+b),l=scale*+a,z=scale*+b
    p.box(x-l/2,y+7-z/2,l,z,2,'#135266',mint,2)
    p.text(a,x,y-z/2-2,14,paper)
    p.text(b,x-l/2-13,y+7,14,paper)
    return dest()
  }
  if(shape==='point'){
    const px=Number(a.replace('−','-')),py=Number(b.replace('−','-')),k=(h/2-6)/Math.max(Math.abs(px),Math.abs(py),1)
    const o=left+w*.16,z=o+k*px,d=y-k*py
    p.line([o-h/2,y,o+h/2,y],white,1)
    p.line([o,y-h/2,o,y+h/2],white,1)
    p.line([z,y,z,d,o,d],mint,1)
    p.circle(z,d,4,gold)
    p.text('('+a+', '+b+')',left+w*.47,y,size,mint,'center',w*.28)
    return dest()
  }
  if(shape==='part'){
    const frac=parseFloat(b.match(/\d+/)![0])/parseFloat(a.match(/\d+/)![0]),l=left+w*.03
    p.text(a,x,y-h*.25,15,white)
    p.box(l,y+1,w*.58,h*.36,4,'#634a26',gold)
    if(frac>0)p.box(l,y+1,w*.58*frac,h*.36,4,'#247485',mint)
    p.text(b,x,y+h*.19,14,paper)
    return dest()
  }
  if(shape==='bar'){
    const nums=a.split(' · ').map(Number)
    nums.forEach((n,j)=>{
      const px=left+w*(.05+.09*j),z=(h-20)*n/Math.max(...nums)
      p.box(px-w*.028,y+h*.46-z,w*.056,z,2,'#24828e',mint)
      p.text(String(n),px,y+h*.46-z-9,14,white)
    })
    p.text(b,left+w*.47,y,15,mint,'center',w*.29)
    return dest()
  }
  if(shape==='pair'){
    for(const [j,name] of [a,b].entries()){
      const v=y+(j?1:-1)*h*.235
      p.text(name,left+w*.25,v,size,j?paper:mint,'center',w*.46)
      p.line([left+w*.5,v,left+w*.54,v,left+w*.6,y,left+w*.67,y],j?paper:mint,2)
    }
    return dest()
  }
  const rev=shape==='turn'
  p.text(a+(rev?' ?':''),left+w*.135,y,size,rev?gold:mint,'center',w*.26)
  p.text(b,left+w*.47,y-8,size,paper,'center',w*.36)
  p.line([left+w*.295,y+8,left+w*.65,y+8,left+w*.625,y+3,left+w*.65,y+8,left+w*.625,y+13],mint,2)
  if(rev)p.text(t,r,y,size,white,'center',w*.29)
  else dest()
}

export function ruler(p:Paint,c:number,y:number,w:number){
  const unit=Math.min(w/12,28)
  p.line([c-5*unit,y,c+5*unit,y],mint,3)
  for(let j=-5;j<=0;j++)p.line([c+unit*j,y-4,c+unit*j,y+4],paper,2)
  p.line([c-9,y+16,c,y+3,c+9,y+16],gold,1,true)
  p.text('6 牛 ↓',c-2*unit,y-15,15,paper)
  // The unknown hanging position must not be drawn to scale.
  p.text('3 牛',c+2.8*unit,y-15,15,paper)
  p.text('←   ? 格   →',c+unit*2.65,y+15,14,gold)
}
// On the second encounter compare the heights of two possible barriers.
// Both hypotheses use the same starting and ending levels.
export function barriers(p:Paint,cx:number,y:number,w:number,paths=false){
  for(const d of [-1,1]){
    const x=cx+d*w/4,l=w*.14,c=p.c
    p.line([x-l,y+3,x+l,y+3],'#416479',1)
    for(const high of [0,1]){
      const z=high===0?23:23+d*13
      c.beginPath();c.moveTo(x-l,y+3);c.bezierCurveTo(x-l*.25,y+3,x-l*.44,y+3-z,x,y+3-z)
      c.bezierCurveTo(x+l*.44,y+3-z,x+l*.25,y+9,x+l,y+9)
      c.lineWidth=high?3:1.5;c.strokeStyle=high?gold:'#bce8ed';c.stroke()
    }
    p.text(paths?(d<0?'能垒较低':'能垒较高'):d<0?'降低':'升高',x,y+21,14,white)
  }
}
