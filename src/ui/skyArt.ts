import {type Paint,gold,mint,ink,paper,white} from './paint.ts'
import {glow} from './shine.ts'

const stars=[
  ['海豚',[0,29,15,12,34,9,42,0,52,8,68,11,87,26,100,18,96,41,85,32,53,24,46,33,38,24,17,23,0,29],[1,5,8]],
  ['风筝',[0,37,17,29,25,40,34,26,60,20,57,6,100,1,87,36,60,20,100,1],[1,4,6]],
  ['鲸尾',[0,1,23,4,45,16,50,29,55,16,77,4,100,1,85,19,60,26,57,40,43,40,40,26,15,19,0,1],[1,3,5]],
  ['山峰',[0,37,25,12,36,23,55,0,75,24,83,16,100,37,0,37,36,23,55,37,75,24],[1,3,5]],
  ['星舟',[0,25,100,25,82,40,18,40,0,25,50,25,50,0,19,21,82,21,50,0],[0,6,1]],
  ['飞燕',[0,0,32,8,50,18,68,8,100,0,71,22,55,27,65,40,50,32,35,40,45,27,29,22,0,0],[1,8,3]]
] as const
export const constellation=(n:number)=>stars[n%stars.length][0]+'座'
export function skyFigure(p:Paint,cx:number,cy:number,diameter:number,index:number,count:number,t:number,marks=''){
  const [,points,keys]=stars[index%stars.length],scale=diameter/100
  const pts=points.map((q,i)=>i%2?cy+(q-20)*scale:cx+(q-50)*scale)
  const done=count===3,r=Math.min(14,diameter*.08)
  const tint=[gold,'#71ffdb','#ff92cf','#c8a7ff','#8eddff'][Math.floor(index/stars.length)%5]
  glow(p,cx,cy,diameter*.58,done?'#ffb646':'#327cea',.21)
  p.line(pts,done?'#ffe19530':'#73d3ff24',1,true)
  p.line(pts,done?tint:'#6388be',Math.max(1,scale))
  for(let j=0;j<pts.length;j+=2)p.circle(pts[j],pts[j+1],Math.max(1.15,r*.153),done?gold:'#d1eaff')
  keys.forEach((id,i)=>{
    const x=pts[id*2],y=pts[id*2+1],on=i<count,edge=on?tint:i===count?mint:'#7d9ac0'
    p.circle(x,y,r*.82,ink,edge,1.5)
    if(on)glow(p,x,y,r*2.1,gold,.68)
    if(on&&marks[i]&&marks[i]===marks[i].toLowerCase())halo(p,x,y,r*1.13,t)
    p.star(x,y,r*(on?1.15:i===count?.78+.11*Math.cos(t*3):.56),edge)
    if(on)p.star(x,y,r*.53,white)
  })
}
export function halo(p:Paint,x:number,y:number,r:number,t:number){
  const colors=['#ffc263','#ff96c9','#99daff','#7bffe4']
  for(let i=0;i<4;i++){
    const a=i*Math.PI*.5+t*.28
    const dot=(angle:number)=>[x+Math.cos(angle)*r,y+Math.sin(angle)*r]
    p.line([...dot(a),...dot(a+.48),...dot(a+.97),...dot(a+1.47)],colors[i],Math.max(1.6,r*.12))
    p.star(x+r*Math.cos(a),y+r*Math.sin(a),r*.26,white)
  }
}
export function starFace(p:Paint,x:number,y:number,index:number,r:number,earned=false){
  const edge=earned?gold:'#93d8ff'
  p.circle(x,y,r+1,'#0b203c',edge,1.6)
  p.sprite(index,x,y+r*.9,r*2)
  if(earned){
    p.circle(x+r*.69,y-r*.64,r*.45,ink)
    p.star(x+r*.69,y-r*.64,r*.55,gold)
  }
}
export function skyHeader(p:Paint,cx:number,cy:number,lights:number,w:number){
  p.text(constellation(Math.floor(lights/3))+'  '+(lights%3)+'/3',cx,cy,16,paper,'center',w-4)
}
