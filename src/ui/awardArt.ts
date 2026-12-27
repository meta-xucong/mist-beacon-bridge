import {Paint,gold,paper,mint} from './paint.ts'
import {glow} from './shine.ts'

export function awardArt(p:Paint,id:number,x:number,y:number,size:number,t=0){
  if(id<0||id>9)return
  const c=p.c
  c.save();c.translate(x,y);c.scale(size/100,size/100)
  const edge=['#afe2d4','#92ecec','#83c0ff','#c99eff','#ffe071','#ff9d73',mint,paper,'#a2fcfa',gold][id]
  glow(p,0,0,52,edge,.52)
  if(id<6){
    for(const d of [-1,1])for(let n=0;n<=Math.min(id,3);n++){
      const yy=6+n*7
      p.line([d*17,yy,d*(46-n*4),yy-16,d*28,yy+1],edge,4)
    }
    p.line([0,-44,32,-29,27,17,0,43,-27,17,-32,-29],gold,2,true)
    p.line([0,-39,28,-26,24,16,0,38,-24,16,-28,-26],'#183e63',2,true)
    p.star(0,-5,23,edge);p.star(0,-5,11,paper)
    for(let a=0;a<=id;a++)p.circle((a-id/2)*6,20-Math.abs(a-id/2)*2,2.5,gold)
  }else if(id===6||id===7){
    p.line([-24,43,-24,-43],gold,4)
    c.beginPath();c.moveTo(-23,-40)
    c.quadraticCurveTo(10,-30+7*Math.sin(t*2),43,id===7?26:-37)
    c.lineTo(id===7?-23:34,id===7?35:6)
    c.quadraticCurveTo(0,20,-23,id===7?35:9)
    c.fillStyle=p.grad(-41,80,id===7?paper:mint,id===7?'#91cfff':'#1377aa');c.fill()
    c.strokeStyle=gold;c.lineWidth=3;c.stroke()
    if(id===7){p.circle(-4,6,14,'#315883');p.circle(1,1,12,'#bdeaff')}
    else p.star(5,-13,15,paper)
  }else if(id===8){
    for(let i=0;i<3;i++)for(let j=0;j<22;j++){
      const col=[mint,'#cba3ff',gold][i]
      p.circle(40-j*4,Math.sin(.24*j+t*2+i)*11+14*i-14,5-j*.2,col)
    }
    p.star(34,-12,14,paper)
  }else{
    p.line([-44,-22,-18,-7,0,-37,18,-7,44,-22,31,26,-31,26],gold,2,true)
    p.line([-31,20,31,20],'#b85c19',5)
    p.circle(0,0,10,'#175d72',paper,3)
    for(const d of [-1,0,1])p.star(d*43,d?-25:-38,8,paper)
  }
  c.restore()
}
