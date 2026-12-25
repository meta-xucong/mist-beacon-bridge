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
  if(key==='leaf'||key==='dry'){
    const color=key==='leaf'?'#b9f95e':'#ffb652'
    const pts=key==='leaf'?[-16,15,-16,-1,-7,-14,21,-20,18,1,8,14,-16,15]:[-14,17,-23,-3,-11,1,-14,-13,-3,-8,5,-23,8,-9,21,-13,13,2,20,7,-14,17]
    p.line(pts,ink,5);p.line(pts,color,1,true)
    p.line([-22,22,0,0,10,-10],'#367245',3);p.line([-6,-9,-6,6,7,6],'#367245',2)
  }else if(key==='shoal'){
    crest(p,10,-11,11,'fish');crest(p,-11,0,12,'fish');crest(p,11,11,11,'fish')
  }else if(key==='ember'){
    p.line([0,-23,13,-5,17,-11,20,5,11,20,-7,22,-19,12,-17,-8,-9,-1],'#ff7737',1,true)
    p.line([1,-6,9,9,7,16,-6,16,-8,10],gold,0,true)
  }else if(key==='pot'){
    p.circle(13,2,10,ink,gold,4)
    p.line([-8,2,-22,-8,-12,8,0,10],gold,4)
    p.circle(-2,4,15,'#faf1bd','#f49849',3)
    p.box(-15,-13,26,6,3,'#f28749')
    p.circle(-2,-17,4,gold)
    p.line([-7,2,-2,7,4,1],'#177c90',3)
  }else if(key==='letter'){
    p.box(-22,-16,44,32,4,paper,gold,2)
    p.line([-21,-14,0,2,21,-14],'#bd622d',3)
    p.icon('heart',0,3,15,'#f65552')
  }else if(key==='post'){
    p.box(-3,4,7,19,2,gold)
    p.box(-19,-16,38,28,6,'#dc4844',paper,2)
    p.line([-12,-6,12,-6],ink,4)
    p.line([-5,4,5,4],gold,4)
  }else if(key==='lamp'){
    p.box(-13,-14,26,30,5,'#ffec90',gold,3)
    p.box(-18,-17,36,6,3,'#ea7954')
    p.box(-17,14,34,6,3,'#ea7954')
    p.circle(0,-21,4,gold)
    crest(p,0,2,10,'ember')
  }else if(key==='ring'||key==='echo'){
    if(key==='ring')p.circle(0,0,15,'#146a86',paper,4)
    else for(let j=1;j<=3;j++)p.circle(0,0,7*j,'#00000000',j===2?gold:mint,3)
    p.circle(0,0,3,gold)
  }else if(key==='nut'){
    p.line([-13,-11,14,-11,12,10,0,21,-12,10],gold,0,true)
    p.box(-17,-16,34,12,5,'#9a542b',paper,2)
    p.line([0,-17,7,-23],mint,4)
    for(let j=-1;j<=1;j++)p.line([j*7,0,j*5,9],'#974922',2)
  }else if(key==='log'){
    p.box(-20,-13,32,28,6,'#a75c2e',gold,2)
    p.line([-17,-6,6,-6],'#683c2d',3)
    p.circle(10,0,13,'#ffdc91','#995527',3);p.circle(10,0,6,'#dd9853','#ae663b',2)
  }else if(key==='fish'){
    p.line([7,0,21,-12,21,12,7,0],'#ffaf43',1,true)
    p.circle(-5,0,14,'#ffb755',white,2);p.circle(-10,-3,3,ink)
    p.line([1,-10,1,10],white,4)
  }else if(key==='star'){
    const pts=[]
    for(let i=0;i<=10;i++){
      const a=i*tau/10-1.57,d=i%2?10:23
      pts.push(Math.cos(a)*d,Math.sin(a)*d)
    }
    p.line(pts,white,4);p.line(pts,gold,1,true)
  }else if(key==='moon'){
    p.circle(0,0,20,'#ffed92');p.circle(9,-8,17,'#255188')
  }else if(key==='sun'){
    for(let j=0;j<8;j++){
      const a=j*tau/8
      p.line([16*Math.cos(a),16*Math.sin(a),22*Math.cos(a),22*Math.sin(a)],gold,3)
    }
    p.circle(0,0,12,'#ff963d',white,2)
  }else if(key==='tap'){
    p.box(-4,-13,8,36,3,'#f5aa4d','#583122',2)
    p.box(-18,-19,36,16,4,'#d17b30',paper,2)
    p.line([-11,-17,-11,-5],gold,4)
  }else if(key==='wedge'){
    p.line([-20,-18,21,-18,21,18,-20,-18],'#5f392d',5)
    p.line([-20,-18,21,-18,21,18],'#f7ab43',1,true)
    p.line([-9,-14,16,-14,16,7],paper,2)
  }else if(key==='rock'){
    p.line([-22,12,-14,-9,0,-19,17,-10,22,13,10,17,-22,12],ink,5)
    p.line([-22,12,-14,-9,0,-19,17,-10,22,13,10,17],'#8ba9b7',1,true)
    p.line([-15,2,0,-13,14,-5],'#d2f4f6',4)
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
