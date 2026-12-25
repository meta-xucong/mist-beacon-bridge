import {artPart} from './atelier.ts'
import {Paint,gold,ink,paper,white,tau} from './paint.ts'

// Keep a stable silhouette across the starter, move strip, quiz and action deck.
// The aureole and crown mean a finisher, independent of the family colour.
export function emblem(p:Paint,id:string,j:number,x:number,base:number,size:number){
  if(j===1||j===3||id==='F02'&&j===0)return p.sprite(j,x,base,size,true)
  const c=p.c,big=j===2
  c.save()
  c.translate(x,base-size*.5)
  c.scale(size/64,size/64)
  if(big){
    for(let i=0;i<8;i++){
      c.rotate(tau/8)
      p.line([-5,-18,0,-32,5,-18],i%2?gold:'#ff903a',1,true)
    }
    p.circle(0,0,23,'#6f3231',paper,2)
    c.scale(.75,.75)
  }
  const shape=(points:number[],color:string)=>{
    p.line([...points,points[0],points[1]],ink,6)
    p.line([...points,points[0],points[1]],paper,3)
    p.line(points,color,0,true)
  }
  if(id==='F03'||id==='F08'){
    artPart(p,'flame',0,0,37)
    p.star(16,-17,4,gold)
  }else if(id==='F01'||id==='F07'){
    shape([-15,17,-19,5,-16,-9,-3,-17,22,-23,19,0,10,13,-4,18],'#49cf71')
    p.line([-21,24,12,-12],'#053f47',5)
    p.line([-21,23,13,-13],paper,3)
    p.line([-4,4,-3,-8,-4,4,9,3],paper,2)
  }else if(id==='F04'){
    shape([-14,16,-22,-2,-17,-18,-7,-24,-6,-5,4,-11,14,-24,22,-9,19,5,7,16,3,25,-10,23],'#f4613c')
    p.line([12,-14,15,-6,12,3],'#ffd48a',5)
    p.star(-12,4,5,gold)
  }else if(id==='F05'||id==='F09'){
    p.circle(0,0,22,'#3f3e94','#cbeaff',2)
    if(id==='F05'){
      p.circle(-3,1,16,gold);p.circle(4,-6,14,'#3f3e94')
      p.star(8,0,6,white)
    }else p.star(0,0,20,gold)
    p.star(18,-15,8,white)
  }else if(id==='F06'){
    for(const [a,b,r] of [[-13,5,12],[0,-5,16],[14,4,11],[0,8,11]])p.circle(a,b,r,'#b7e6ff')
    p.icon('heart',0,1,25,'#ff6d72')
  }else if(id==='F10'){
    shape([-15,-6,17,-6,14,11,1,23,-13,11],'#f8a943')
    p.line([0,-9,3,-23,10,-25],gold,5)
    p.box(-21,-14,42,14,6,'#995931',paper,2)
    p.line([-7,2,-5,8],white,3)
  }else p.sprite(0,0,28,56,true)
  if(big)p.star(22,-18,8,white)
  c.restore()
}
