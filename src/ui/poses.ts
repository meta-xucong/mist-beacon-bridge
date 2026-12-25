import {Paint,clamp,ink,mint,gold,paper,tau,white} from './paint.ts'
import type {Frame} from './model.ts'
import {glow,flare,ring,elementLight} from './shine.ts'
import {artPart} from './atelier.ts'
import {adorn} from './discovery.ts'

const peak=(t:number,a:number,b:number)=>Math.sin(Math.PI*clamp((t-a)/(b-a),0,1))

// The feet, leading claw and feather fan have independent pivots. Wind-up,
// launch and landing each finish before the next resting pose.
export function perform(p:Paint,u:Frame,sprite:number,x:number,y:number,size:number,t:number,received:number){
  const m=u.model,c=p.c,id=m.player.id
  const stance=u.motion?.kind,defend=stance==='guard',big=stance==='burst',done=m.phase==='won'
  const still=u.reduced,hit=still?0:received
  const prep=peak(t,0,.19),reach=peak(t,.09,.48),land=peak(t,.4,.61)
  const recoil=peak(t,.58,.95)*Math.min(hit,8)/8
  const joy=done&&p.time?Math.max(0,Math.sin(p.time*4))**3:0
  const pitch=(defend?.13:.065)*reach-.085*prep-.18*recoil
  const breathe=!still&&t>=1&&!done&&p.time&&!m.task?Math.sin(p.time*3.5):0
  const brace=defend?peak(t,.59,.94):0
  const height=(defend?.035:big?-.215:-.083)*reach+.04*prep+.024*land-.085*joy+.017*brace-.009*breathe
  const dx=(defend?.039:big?.10:.16)*reach-.041*prep-.085*recoil-.041*brace
  c.save();c.translate(x+size*dx,y+size*height);c.rotate(pitch)
  const wing=reach+joy*.43
  const col=elementLight(m.player.element)
  if(wing>.02){
    c.save();c.scale(size/120,size/120)
    if(big)glow(p,0,-54,83,col,.65*wing)
    if(id==='F03'||id==='F01'||id==='F07'){
      // Desaturate the wake as it leaves the lifted wing.
      for(let j=0;j<4;j++){
        c.save();c.translate(-13-(25+7*j)*wing,-49+(j-1.5)*12*wing)
        c.rotate((j-1.5)*.34-.2*wing);c.globalAlpha*=wing*.89
        if(id==='F03'){c.rotate(-.9);artPart(p,'fire',0,0,18+13*wing)}
        else artPart(p,'leaf',0,0,21+10*wing)
        c.restore()
      }
    }else if(id==='F04'){
      c.save();c.translate(27,-42);c.rotate(-wing*.89)
      p.line([0,0,23,3,32,-5],'#6f291c',11)
      p.line([0,0,23,3,32,-5],'#f58330',7)
      for(const side of [-1,1]){
        c.save();c.translate(29,-5);c.rotate(side*(.25+.52*prep+.42*(1-wing)))
        p.line([0,0,10,side*13,19,side*10,25,0,12,side*3],'#ff6022',0,true)
        p.line([0,0,10,side*13,19,side*10,25,0],gold,2)
        c.restore()
      }
      c.restore()
    }else{
      for(let j=0;j<7;j++){
        const k=(j+1)/8,xx=-(22+wing*k*50),yy=-9-53*wing*k*(1-k)*3
        if(id==='F02'||id==='F05'||id==='F09')p.circle(xx,yy,2+4*k,'#80f2feaa',white,1)
        else p.star(xx,yy,3+4*k,col)
      }
    }
    c.restore()
  }
  p.sprite(sprite,0,0,size,false,![0,2,8,10,34,35].includes(m.player.index))
  // Eyelids use local coordinates of the six starter paintings, after facing.
  if(!still&&p.time&&!m.task&&!done&&t>=1&&size>=70){
    const blink=peak((p.time+Number(id.slice(1))*.67)%4.7,0,.156)
    if(blink>.07)blinkAt(p,sprite,size,blink)
  }
  if(done&&joy>.07){
    for(let i=0;i<3;i++)flare(p,size*(.26+i*.085),-size*(.69+.15*joy-.07*i),joy*size*.046,gold)
  }
  adorn(p,u,id,0,0,size)
  if(m.hp>0&&m.hp*4<m.maxHp&&!done&&!u.motion){
    const dy=still?0:Math.sin(p.time*3)*3
    p.circle(-size*.29,-size*.81+dy,4,'#70e3ff',white)
    p.line([-size*.29-3,-size*.81+dy,-size*.29,-size*.81+dy-8,-size*.29+4,-size*.81+dy],'#70e3ff',0,true)
  }
  c.restore()
}
const eyes:Record<number,number[][]>={
  0:[[.059,-.72,.041],[.23,-.747,.028]],
  2:[[.094,-.579,.045],[.246,-.577,.032]],
  3:[[.126,-.644,.044],[.282,-.611,.031]],
  8:[[.04,-.716,.032],[.169,-.721,.021]],
  10:[[.138,-.656,.036],[.246,-.65,.022]],
  11:[[.067,-.714,.027],[.195,-.69,.02]]
}
function blinkAt(p:Paint,index:number,size:number,k:number){
  const c=p.c
  for(const [dx,dy,r] of eyes[index]??[]){
    c.save();c.translate(dx*size,dy*size);c.scale(r*size,r*size)
    c.beginPath();c.arc(0,0,1.14,0,tau);c.clip()
    const h=2.3*k-1.2
    p.box(-1.2,-1.2,2.4,h+1.2,0,index===0||index===8?'#466781':'#f9d6a6')
    c.beginPath();c.moveTo(-1,h-.48);c.quadraticCurveTo(0,h+.1,1,h-.48)
    c.strokeStyle=ink;c.lineWidth=.27;c.stroke();c.restore()
  }
}

// The tower bell is already in the painting. Its vibrations propagate from that
// bell, while the moving foreground bell remains the only object struck.
export function bellResponse(p:Paint,u:Frame,w:number,h:number,now:number){
  if(u.fx?.type!=='secure'||u.fx.target!=='bell'||u.reduced)return
  const t=clamp((now-u.fx.start)/920,0,1)
  const scale=Math.max(w/764,h/508)
  const x=(w-764*scale)*.54+386*scale,y=(h-508*scale)*.43+174*scale
  const c=p.c;c.save();c.globalAlpha*=Math.sin(t*Math.PI)
  glow(p,x,y,scale*81,gold,.65)
  for(let i=0;i<3;i++){
    const k=clamp((t-.09*i)*1.36,0,1)
    if(k>0&&k<1)ring(p,x,y,k*Math.min(w*.36,167),'#fff9bc',3*(1-k),.56)
  }
  for(let i=0;i<6;i++){
    const k=peak(t,.06*i,.67+.06*i)
    if(k)flare(p,(.12+i*.15)*w,h*.62,9*k,mint)
  }
  c.restore()
}
