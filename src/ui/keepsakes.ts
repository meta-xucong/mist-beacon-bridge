import {artPart} from './atelier.ts'
import {Paint,gold,ink,white,mint,paper,tau} from './paint.ts'

export function footprint(p:Paint,x:number,y:number,r:number,col=mint){
  for(let i=-1;i<=1;i++)p.circle(x+i*r*.66,y+r*(i?-.34:-.68),r*.28,col)
  p.circle(x,y+r*.36,r*.54,col)
}
export function flower(p:Paint,x:number,y:number,r:number,bright=false){
  for(let i=0;i<5;i++){
    const a=i*tau/5-1.57
    p.circle(x+r*Math.cos(a)*.59,y+r*Math.sin(a)*.59,r*.46,bright?paper:'#ff96b6','#a43958',Math.max(1,r*.08))
  }
  p.circle(x,y,r*.37,gold,'#95401f',1)
}
export function tideCrown(p:Paint,x:number,y:number,w:number){
  const c=p.c
  c.save();c.translate(x,y);c.scale(w/60,w/60)
  const edge=[-22,12,-28,-13,-11,0,0,-21,11,0,28,-13,22,12]
  p.line(edge,'#532657',6);p.line(edge,'#ffb62e',1,true);p.line(edge,'#fff098',2)
  p.box(-23,8,46,8,4,'#f08923','#fffca9',2)
  p.circle(0,3,7,'#187cbe','#fffcc0',2)
  for(const d of [-1,0,1])p.circle(d*28,d?-13:-21,3,'#88ffec','#fff3af',1.5)
  c.restore()
}
export function crown(p:Paint,x:number,base:number,size:number){
  const y=base-size*.77
  p.line([x-size*.21,y+size*.07,x,y,x+size*.21,y+size*.06],'#0b5749',size*.07)
  for(let j=-2;j<=2;j++)flower(p,x+size*.111*j,y+size*.016*j*j,size*(j?.074:.098),Math.abs(j)===1)
}
export function root(p:Paint,x:number,y:number,r:number){
  const c=p.c
  c.save();c.translate(x,y);c.scale(r/23,r/23)
  for(const sign of [-1,1]){
    const curve=[0,-9,sign*3,5,sign*12,14,sign*21,3]
    p.line(curve,'#623b27',9);p.line(curve,'#e19048',6);p.line(curve,'#ffe280',2)
    p.line([0,-7,sign*5,-19,sign*20,-18,sign*11,-8,0,-7],'#14513a',6)
    p.line([0,-7,sign*5,-19,sign*20,-18,sign*11,-8,0,-7],'#8ee953',1,true)
  }
  p.circle(0,-4,5,'#ffda67','#763721',1.5)
  c.restore()
}
export function crest(p:Paint,x:number,y:number,r:number,key:string){
  const c=p.c
  c.save();c.translate(x,y);c.scale(r/24,r/24)
  if(key==='leaf'){artPart(p,'leaf',0,0,51)}
  else if(key==='dry'){
    const color='#ffb652'
    const pts=[-14,17,-23,-3,-11,1,-14,-13,-3,-8,5,-23,8,-9,21,-13,13,2,20,7,-14,17]
    p.line(pts,ink,5);p.line(pts,color,1,true)
    p.line([-22,22,0,0,10,-10],'#367245',3);p.line([-6,-9,-6,6,7,6],'#367245',2)
  }else if(key==='shoal'){
    crest(p,10,-11,11,'fish');crest(p,-11,0,12,'fish');crest(p,11,11,11,'fish')
  }else if(key==='ember'){
    artPart(p,'flame',0,0,32)
  }else if(key==='pot'){
    p.circle(12,1,9,ink,'#9b4d20',6);p.circle(12,1,9,ink,gold,2.8)
    p.line([-8,3,-16,1,-22,-9],'#642b1a',8);p.line([-8,3,-16,0,-22,-9],gold,5)
    p.circle(-2,4,15,p.grad(-11,30,mint,'#168284','#063a52','#109a96'),'#623017',2)
    p.box(-13,15,22,5,2,p.grad(15,5,paper,gold,'#7c340c'))
    p.box(-16,-13,28,6,3,p.grad(-13,6,paper,gold,'#86421a'))
    p.circle(-2,-16,4,gold,ink)
    p.star(-2,3,8,gold);p.star(-2,3,4,white)
    p.line([-12,-1,-10,-5],paper,2)
  }else if(key==='letter'){
    p.box(-22,-16,44,32,4,p.grad(-16,32,'#ffe5a8',paper,'#e4a256'),'#723820',2)
    p.line([-21,14,0,-4,21,14],'#d88e46',1.5)
    p.line([-21,-14,0,2,21,-14],'#bd622d',3)
    p.circle(0,3,7,'#bd3521',gold,1.4);p.star(0,3,4,paper)
  }else if(key==='post'){
    p.box(-4,3,8,20,2,p.grad(3,20,'#653419','#cf8740','#74301b'),ink)
    p.box(-20,-17,40,30,8,p.grad(-17,30,'#ffcb67','#ec4c32','#952334'),ink,2)
    p.box(-21,8,42,5,2,gold,'#8b4120')
    p.box(-14,-10,28,7,2,ink,gold,1.6);p.star(0,3,5,paper)
  }else if(key==='lamp'){
    artPart(p,'lamp',0,0,30)
    artPart(p,'flame',0,8,10)
  }else if(key==='ring'||key==='echo'){
    if(key==='ring')p.circle(0,0,15,'#146a86',paper,4)
    else for(let j=1;j<=3;j++)p.circle(0,0,7*j,'#00000000',j===2?gold:mint,3)
    p.circle(0,0,3,gold)
  }else if(key==='nut'){
    p.sprite(7,0,23,48)
  }else if(key==='log'){
    c.drawImage(p.images.dockyard,41,90,92,82,-22,-13,37,28)
    p.circle(13,1,14,'#d79845','#54290e',2)
    for(let i=0;i<3;i++)p.circle(13,1,10-i*3,'#efb557','#9f4a24',1.5)
    p.line([12,-12,14,-7],ink,1.5)
  }else if(key==='fish'){
    c.rotate(Math.sin(p.time*5)*.09)
    p.line([3,0,21,-14,17,0,21,13,3,0],'#9b370d',4)
    p.line([3,0,21,-14,17,0,21,13,3,0],'#ffb944',1,true)
    p.line([-7,-8,0,-17,7,-11,5,-3],'#e56520',1,true)
    p.circle(-5,0,14,p.grad(-14,28,'#ffe883','#fa741e','#e44917','#ffcd61'),'#702012',2)
    p.circle(-10,-3,4,ink,paper);p.circle(-11,-4,1.4,white)
    p.line([0,-11,3,-3,3,4,0,11],paper,3)
    p.line([-6,1,0,4,-3,8],'#ffa21b',1,true)
  }else if(key==='star'||key==='moon'||key==='sun'){
    artPart(p,key,0,0,45)
  }else if(key==='tap'){
    c.rotate(.46)
    p.box(-4,-13,8,36,3,p.grad(-15,38,'#ffc453','#9e4319','#f49b39'),'#583122',2)
    p.box(-20,-20,40,18,4,p.grad(-20,18,paper,'#a65a22','#632e10'),'#743d1b',2)
    for(const d of [-1,1])p.box(d*14-3,-20,6,18,1,p.grad(-20,18,gold,'#fff7bd','#bc681b'))
    p.circle(0,-11,3,gold)
  }else if(key==='wedge'){
    c.save();c.beginPath();c.moveTo(-21,-17);c.lineTo(21,-17);c.lineTo(21,17);c.closePath();c.clip()
    c.drawImage(p.images.dockyard,44,89,92,81,-21,-17,55,36)
    for(let j=-12;j<18;j+=6)p.line([-21,j,3,j+1,21,j-2],'#9a4a15aa',1)
    c.restore()
    p.line([-21,-17,21,-17,21,17,-21,-17],'#693018',4)
    p.line([-21,-17,21,-17,21,17,-21,-17],'#ffcf72',1.6)
    p.circle(14,-9,3,p.grad(-12,6,paper,'#f2b442','#a5500c'),'#794612')
  }else if(key==='rock'){
    const outline=[-22,12,-14,-9,0,-19,17,-10,22,13,10,17,-22,12]
    p.line(outline,ink,4);p.line(outline,'#72879a',1,true)
    p.line([-22,12,-5,4,0,-19,-14,-9],'#a6c9cd',1,true)
    p.line([-5,4,10,17,22,13,17,-10],'#3f566c',1,true)
    p.line([-14,-9,0,-19,17,-10,0,-8],'#e1f8f8',1,true)
    p.line([-4,4,5,1,16,-9],'#bed4dc',1.6)
  }else if(key==='flower')flower(p,0,0,22)
  else if(key==='root')root(p,0,0,23)
  else p.icon('heart',0,0,37,'#ff7488')
  c.restore()
}
export function keepsakeButton(p:Paint,id:'flowers'|'roots',x:number,y:number,r=26){
  const bloom=id==='flowers'
  y+=p.button(id,bloom?'花冠苔帽蟹':'试试榕根',x-r,y-r,2*r,2*r)
  p.circle(x,y+2,r,'#092339');p.circle(x,y,r-1,bloom?'#47305a':'#10514a',gold,2)
  crest(p,x,y,r*.79,bloom?'flower':'root')
}
export function showTalent(p:Paint,id:string,x:number,y:number,t:number){
  const pair=id==='F01',fire=id==='F03',tide=id==='F02'
  const lift=Math.sin(t*4)*4
  p.box(x-96,y-23,192,46,22,'#092b42','#437b8a')
  p.sprite(pair?0:tide||fire?2:1,x-63,y+18,36,true)
  if(pair||fire)p.sprite(0,x-29,y+18,36,true)
  p.icon('go',x+9+lift,y,19,gold)
  if(pair){
    crest(p,x+46,y,14,'leaf')
    for(let j=0;j<3;j++)p.line([x+58,y-7+j*7,x+73+lift,y-9+j*7],mint,2)
  }else if(tide){
    p.sprite(1,x+49,y+18,36,true);p.icon('heart',x+66,y+lift,21,'#ff819d')
  }else if(fire){
    for(let i=0;i<3;i++)p.star(x+39+i*16,y+(i%2?-5:4),10+lift,i%2?gold:'#ff804f')
  }else{
    p.icon('go',x+42,y,22,'#ff9960');p.star(x+66,y,13+lift,gold)
  }
}
