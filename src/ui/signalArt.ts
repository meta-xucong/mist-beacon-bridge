import {type Paint,gold,ink,mint,paper,tau,white} from './paint.ts'
import {glow,flare} from './shine.ts'

// Open quadrants and inward pointers mean "use this". A closed rim is a
// receipt. They stay readable at rest without hue or a moving highlight.
export function sight(p:Paint,x:number,y:number,r:number,mode:'wait'|'ready'|'done',t:number){
  const c=p.c,ready=mode==='ready',done=mode==='done'
  c.save();c.translate(x,y);c.scale(r/36,r/36)
  if(ready)glow(p,0,0,51,'#ffc762',.42)
  if(done){
    p.circle(0,0,32,'#03454abc',ink,5)
    p.circle(0,0,30,'#064955a6',mint,3)
    p.icon('check',0,0,38,white)
  }else{
    const a=ready?(1+Math.sin(t*3.5))*.5:0
    for(let j=0;j<4;j++){
      c.save();c.rotate(j*tau/4)
      for(const k of [0,1]){
        c.beginPath();c.arc(0,0,34,.23,1.34)
        c.strokeStyle=!k?'#09263a':ready?gold:'#81a2b7'
        c.lineWidth=k?2.2:5.5;c.stroke()
      }
      if(ready){
        c.translate(0,-39+3.8*a)
        p.line([-7,-3,0,4,7,-3],ink,5.3)
        p.line([-7,-3,0,4,7,-3],white,2.6)
      }else p.circle(0,-34,2,ink,'#88abb9',1.1)
      c.restore()
    }
    if(ready)flare(p,-23,-25,4+2*a,white)
  }
  c.restore()
}

// Show only the steps to the next actual milestone. The open slot is a
// forecast. Only a recorded stamp may close it and turn it into a check.
export function progressSteps(p:Paint,x:number,y:number,width:number,at:number,goal:number,earned:boolean){
  const since=goal>6?6:goal>3?3:goal>1?1:0,n=goal-since,unit=Math.min(15,(width-8)/n)
  const span=unit*n
  p.box(x-span/2-4,y-6,span+8,12,6,ink)
  for(let i=0;i<n;i++){
    const xx=x+(i-(n-1)*.5)*unit,next=since+i===at
    const col=next?gold:since+i<at?mint:'#406180'
    p.box(xx-unit*.39,y-3.5,unit*.78,7,2,next&&!earned?ink:col,col,next?1.8:1)
    if(next&&earned)p.icon('check',xx,y,8,ink)
  }
}

// A shell-shaped pin follows the trainee from the reserve to the arrow
// and back to the training book. The bright segment is exactly one win.
export function pupil(p:Paint,x:number,y:number,r:number,index:number,at:number,goal:number,earned=false){
  const c=p.c
  c.save();c.translate(x,y);c.scale(r/24,r/24)
  p.circle(0,0,24,p.grad(-24,48,'#206270','#102a46'),ink,4)
  p.circle(0,0,23,'#11415c69',mint,1.7)
  p.sprite(index===1?4:index,0,20,42)
  const n=Math.max(1,goal),arc=Math.PI*1.23/n
  for(let j=0;j<n;j++){
    c.beginPath()
    const start=-.115*Math.PI+j*arc
    c.arc(0,0,22,start+.031,start+arc-.031)
    c.lineWidth=4.5;c.strokeStyle=j<at?mint:j===at?gold:'#336075';c.stroke()
  }
  c.restore()
  const cx=x+r*.73,cy=y+r*.47,k=Math.max(8,r*.39)
  p.circle(cx,cy,k,earned?gold:mint,ink,1.7)
  p.line([cx,cy+k*.55,cx,cy-k*.45],ink,2.5)
  p.line([cx-k*.48,cy,cx,cy-k*.5,cx+k*.48,cy],ink,2.5)
}

// Distress pennant on the outer sea carries neither a passenger nor freight.
export function lifeRing(p:Paint,x:number,y:number,r:number){
  const c=p.c
  c.save();c.translate(x,y);c.scale(r/14,r/14)
  p.circle(0,0,14,ink,paper,1)
  p.circle(0,0,10,ink,'#ff714b',6)
  for(let j=0;j<4;j++){
    c.beginPath();c.arc(0,0,10,-.3,.3);c.lineWidth=6;c.strokeStyle=white;c.stroke()
    c.rotate(Math.PI/2)
  }
  p.circle(0,0,5,'#1d5470')
  c.restore()
}

export function passenger(p:Paint,x:number,y:number,s:number){
  const c=p.c;c.save();c.translate(x,y);c.scale(s,s)
  for(const d of [-1,1]){
    c.save()
    c.translate(d*8,0)
    if(d===1)c.scale(.86,.86)
    const cap=d<0?'#c83d35':'#237da8',hair=d<0?'#603325':'#442c30'
    const outline='#351d26'
    for(const k of [-1,1])p.box(k*2.4-1.65,-3.2,3.3,3.3,1.5,'#744230',outline,.8)
    p.box(-5,-12,10,10,2.8,cap,outline,1)
    p.line([-5,-9,1,-6,5,-10],paper,1.6)
    p.line([-4,-5,4,-5],gold,.9)
    p.circle(-.5,-15,7.7,hair,outline,1)
    p.circle(1,-14,6.5,'#ffd69e',hair,.7)
    p.circle(-4.4,-14,1.7,'#e19b6c')
    for(const j of [-1,1]){
      p.circle(1.7+j*2.6,-14,1.05,ink)
      p.circle(1.2+j*2.6,-14.44,.31,paper)
      p.circle(1.4+j*4,-12,1,'#ef947b')
    }
    p.line([1,-11,2,-10.6,3,-11],hair,.84)
    p.line([-7,-18,-3,-13,-1,-17,1,-15,5,-20],hair,0,true)
    p.box(-7.6,-24,15.2,6.8,3.3,cap,outline,1)
    p.line([-6.5,-19,6,-19,8,-18],gold,1.7)
    if(d<0)p.star(.7,-21,2.3,gold)
    else p.line([-4,-22,5,-22],paper,1.1)
    p.line([-4,-7,-6,-6,-7,-8],ink,3.4)
    p.circle(-7,-8,1.6,'#ffd1a3',outline,.7)
    c.restore()
  }
  c.restore()
}

// Two little crests trail a moving keel. A moored tender stays tied to
// the post instead of leaving a wake that looks like forward movement.
export function mooring(p:Paint,x:number,y:number,s:number){
  const c=p.c;c.save();c.translate(x,y);c.scale(s,s)
  p.line([0,-11,11,-3,22,-7],ink,4)
  p.line([0,-11,11,-3,22,-7],gold,2)
  p.box(-4,-23,8,30,2,p.grad(-23,30,'#eeb86b','#734329','#503023'),ink,1.5)
  for(const dy of [-23,-14,-10])p.box(-6,dy,12,3,1,gold,ink,.8)
  p.line([-9,6,-1,8,15,6],mint,1.2)
  c.restore()
}

// Enclose the existing streak. A separate star with a plus is a possible gain.
export function starShield(p:Paint,x:number,y:number,r:number,count:number){
  const c=p.c
  c.save();c.translate(x,y);c.scale(r/26,r/26)
  const rim=[0,-26,12,-21,24,-20,22,0,17,12,0,26,-17,12,-22,0,-24,-20, -12,-21,0,-26]
  p.line(rim,ink,6);p.line(rim,count?'#084154':'#562c3b',1,true);p.line(rim,count?mint:'#ff9e99',2.4)
  p.line([-20,-16,0,-22,20,-16],paper,1.6)
  p.star(0,-10,9,gold)
  p.text(String(count),0,6,18,white,'center',34,900)
  c.restore()
}
