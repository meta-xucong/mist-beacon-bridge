import {artPart} from './atelier.ts'
import {cut,cable} from './rescueArt.ts'
import {ringView} from '../domain/starRing.ts'
import {aurora,wings} from './ringField.ts'
import {skyFigure} from './skyArt.ts'
import {sailBadge} from './starSail.ts'
import {type Paint,white,mint,gold,tau,ink} from './paint.ts'
import {glow,flare,rays,ring,ease,unit,spray} from './shine.ts'
import type {Frame} from './model.ts'

// The attacker has its own silhouette. The animal is carried in a small
// rescue bubble, away from the point of impact, until the fog breaks.
const shades=[
  ['#cbb6ff','#7955cd','#322667','#ffc46e'],
  ['#9aefff','#4468c9','#212755','#5dffff'],
  ['#ffa8cb','#ad388a','#37204d','#ff9459'],
  ['#d3d1ff','#5541ac','#1a144d','#ffe266']
]
export const foes=['卷雾怪','镜雾怪','烟雾怪','星雾怪']
import {monster} from './fieldArt.ts'
export function fogling(p:Paint,ui:Pick<Frame,'model'|'motion'|'reduced'>,size:number,time:number,age:number){
  const m=ui.model,c=p.c
  const won=m.fog===0||m.joined
  const freed=won&&!m.joined&&!ui.reduced&&!!ui.motion?.damage
  // The final blast clears the hostile silhouette before the rescue bubble opens.
  const share=freed?unit((age-.29)/.31):won?1:0
  const reveal=ease(share),t=ui.reduced?0:time
  const ratio=m.fog/m.stage.initialFog,ready=m.revenge>=8
  const [rim,lit,deep,gem]=shades[m.area]
  if(reveal<1){
    const scale=size*(.81+.19*ratio)*(1-.6*reveal)/120
    c.save();c.globalAlpha*=1-reveal
    c.translate(0,-size*.4+Math.sin(t*3)*size*.025)
    c.scale(scale,scale)
    glow(p,0,0,82,ready?'#ff5661':lit,.8)
    if(m.pose)monster(p,m.reply&&m.pose.mimic?{...m.pose,mimic:undefined}:m.pose,t)
    else{
    const line=(w:number,color:string|CanvasGradient)=>{
      c.lineJoin='round';c.strokeStyle=deep;c.lineWidth=w;c.stroke()
      c.fillStyle=color;c.fill()
    }
    for(const side of [-1,1]){
      c.save();c.scale(side,1);c.rotate(.09*Math.sin(t*2.4))
      c.beginPath();c.moveTo(13,-26);c.quadraticCurveTo(45,-34,49,-54)
      c.bezierCurveTo(51,-29,39,-28,58,-36)
      c.quadraticCurveTo(56,-7,31,2);c.closePath()
      line(3,p.grad(-53,53,rim,lit,deep))
      p.line([27,-26,43,-37,36,-22,48,-26,35,-11],rim,1,true)
      c.restore()
    }
    c.beginPath();c.moveTo(-41,-1)
    c.bezierCurveTo(-46,-19,-32,-40,-12,-41)
    c.quadraticCurveTo(-2,-47,5,-59);c.quadraticCurveTo(11,-53,7,-44)
    c.bezierCurveTo(30,-50,47,-20,44,0)
    c.bezierCurveTo(46,20,29,34,14,37)
    c.quadraticCurveTo(2,39,16,46);c.bezierCurveTo(-6,54,-30,41,-25,31)
    c.quadraticCurveTo(-43,27,-41,-1);c.closePath()
    line(4,p.grad(-50,95,rim,lit,deep,lit))
    c.beginPath();c.moveTo(-33,-10);c.quadraticCurveTo(-24,-33,-6,-35)
    c.lineWidth=2.5;c.strokeStyle=rim;c.stroke()
    p.circle(-23,-28,3,white)
    c.beginPath();c.moveTo(-36,-12)
    c.bezierCurveTo(-23,-23,-8,-10,-3,-10)
    c.bezierCurveTo(16,-11,36,-22,34,-2)
    c.bezierCurveTo(33,32,-38,38,-36,-12)
    line(2.3,p.grad(-19,39,'#221439','#110d2d',deep))
    const eye=ready?'#ff7355':gem
    for(const side of [-1,1]){
      c.save();c.translate(-2,0);c.scale(side,1)
      glow(p,17,0,24,eye,.66)
      c.beginPath();c.moveTo(5,2);c.lineTo(28,-9)
      c.bezierCurveTo(28,8,13,14,5,2);c.closePath()
      c.fillStyle=p.grad(-10,18,white,'#fffab8',eye);c.fill()
      p.line([13,-1,16,-2,14,5],deep,1,true)
      p.line([4,-4,30,-16,21,-8,7,-2],rim,1,true)
      c.translate(43,13+(ready?-15:0)+4*Math.sin(t*4+side))
      p.circle(0,0,13,lit,deep,2.7)
      for(let j=0;j<3;j++){
        const x=j*8-9
        p.line([x-4,3,x+1,14-Math.abs(j-1)*3,x+4,2],rim,1,true)
      }
      ring(p,2,-1,7,rim,2,1,3,2)
      c.restore()
    }
    p.line([-15,11,-7,14,-3,11,2,15,12,11,6,19,-2,17,-7,20],white,1,true)
    p.star(-2,-27,11,deep)
    p.star(-2,-27,8,eye)
    if(ready){
      for(const sign of [-1,1])p.line([sign*44,-24,sign*55,-37,sign*52,-27,sign*61,-29,sign*44,-12,sign*49,-24],'#ffe265',1,true)
    }
    }
    c.restore()
  }
  if(share>0&&share<1)spray(p,0,-size*.42,size*.6,share,rim,13)
  return freed?ease((age-.60)/.38):reveal
}
export function prisoner(p:Paint,ui:Frame,size:number,reveal:number){
  const m=ui.model,c=p.c,t=ui.reduced?0:p.time
  // The untamed helper is already holding the rope below this foe.
  if(m.stage.node==='1-2'&&m.reef&&!m.afterWin&&m.phase!=='invite'&&!m.joined)return
  if(!m.bow?.released&&(!m.owned||m.joined)){
    if(m.stage.node==='1-1'&&m.reef&&!m.job&&!m.owned&&!m.joined&&reveal<.99){
      const ratio=unit(m.fog/m.stage.initialFog),d=Math.max(reveal,1-ratio)
      const w=size*(.61+d*.23),x=size*(.085-d*.085),y=-size*.193-3*Math.sin(t*2)
      cable(p,-size*.56,y+5,x-w*.38,y+w*.18,6,t,.71)
      cut(p,'caught',x,y,w)
      c.save();c.globalAlpha*=ratio*.94
      artPart(p,'veil',x+Math.sin(t*2.5)*4,y+w*.19,w*1.45,w*.43)
      c.restore()
      return
    }
    const small=1-reveal,b=size*(.43+.57*reveal),jump=Math.sin(Math.PI*reveal)
    const x=size*(.335*small-.16*jump),y=-size*(.026*small+.19*jump)
    if(jump>.01){
      glow(p,x,y-b*.42,b*.65,mint,.47*jump)
      for(const d of [-1,1])flare(p,x+d*b*.44,y-b*.43,7*jump,gold)
    }
    if(small){
      p.circle(x,y-b*.46,b*.55,'#174867f5',m.canInvite?gold:'#c0faff',2)
      p.circle(x-b*.22,y-b*.81,b*.08,white)
    }
    p.sprite(reveal>.5&&m.enemy===1?4:m.enemy,x,y,b,false,m.enemy===2||m.enemy===0)
  }else if(reveal){
    c.save();c.globalAlpha*=reveal
    const y=-size*.4
    rays(p,0,y,size*.47,t,gold,.68)
    const sail=m.race?.weave,ringNow=sail?.now.ring,old=sail?.start.ring
    if(m.afterWin&&ringNow&&(ringNow.crowns>(old?.crowns??0)||ringNow.short>(old?.short??0))){
      aurora(p,0,y,size*.33,t,ringNow.last.length===6)
    }else if(m.afterWin&&sail&&ringNow?.rush&&m.bow?.shot?.flight){
      const done=ringNow.rounds>(old?.rounds??0)
      const score=ringView(m.stage.node,sail.now,done).score
      if(!score)p.icon('check',0,y,size*.39,mint)
      else{
        const silver=score===5,medal=done&&score>=3
        const col=medal?silver?'#a6f7ff':'#ef9957':mint
        glow(p,0,y,size*.54,col,.55)
        wings(p,0,y,size*.47,score,col)
        if(medal)for(let k=-1;k<=1;k++)p.star(k*size*.14,y-size*.22+(k?size*.06:0),size*.046,silver?white:gold)
      }
    }else if(m.afterWin&&m.race?.weave?.done){
      const r=size*.343
      const w=m.race.weave,lit=w.now.sky?.lights??0
      if(lit>(w.start.sky?.lights??0)){
        p.box(-r*1.29,y-r*.91,r*2.58,r*1.82,r*.42,'#061935f2',gold,2)
        const colour=w.start.sky?.help||((m.race.gold?w.sky?.gold:w.sky?.blue)?.via??0)>1
        skyFigure(p,0,y,r*2,Math.floor((lit-1)/3),(lit-1)%3+1,t,(w.start.sky?.trail??'')+(colour?'a':'A'))
      }else{
        sailBadge(p,0,y,r,w.now)
        if((w.now.sky?.teams??0)>(w.start.sky?.teams??0))
          for(let j=-1;j<=1;j++)p.star(j*r*.48,y-r*(j?.78:1),r*.26,gold)
      }
      for(let i=0;i<7;i++){
        const a=i*Math.PI*2/7+t*.36
        flare(p,Math.cos(a)*r*1.12,y+Math.sin(a)*r*1.09,r*(.09+.04*Math.sin(t*3+i)),i%2?white:gold)
      }
    }else if(m.bow?.released){
      const drift=Math.sin(t*1.8)*size*.025
      p.sprite(m.enemy===1?4:m.enemy,drift,y+size*.26,size*.75,false,true)
      for(const i of [-1,0,1]){
        const x=i*size*.2
        p.line([x-size*.1,y+size*.24,x,y+size*.20,x+size*.1,y+size*.24],mint,3)
      }
      p.icon('go',size*.38+drift,y-size*.17,size*.18,white)
    }else{
      p.circle(0,y,size*.23,'#14475c',gold,2)
      p.icon('check',0,y,size*.32,mint)
    }
    c.restore()
  }
}

// A knotted cord, four floats and a lit heart. It stays visible when
// effects are reduced and the player never has to race an animation.
export function lifeline(p:Paint,x:number,y:number,r:number,t:number,lit=true){
  const c=p.c
  c.save();c.translate(x,y);c.rotate(.09*Math.sin(t*2))
  ring(p,0,0,r,ink,Math.max(4,r*.098))
  ring(p,0,0,r,lit?gold:'#81cdeb',Math.max(2.4,r*.056))
  if(r<=42){
    ring(p,0,0,r,ink,9)
    ring(p,0,0,r,'#fff6d6',6)
    for(let i=0;i<4;i++)ring(p,0,0,r,'#f06a4b',6.3,1,i*tau/4-.28,.56)
  }else for(let i=0;i<20;i++)ring(p,0,0,r,i%5?'#fff7bb':'#ef7559',Math.max(2,r*(i%5?.026:.085)),1,i*tau/20,i%5?.12:.28)
  for(let j=0;j<4;j++){
    const a=j*tau/4+.13
    flare(p,r*Math.cos(a),r*Math.sin(a),Math.min(7,r*.12),gold)
  }
  c.restore()
}
export function joinedLight(p:Paint,x:number,y:number,size:number,frame:number){
  const k=unit(frame/.72)
  if(k<1){
    const r=size*(.7-.4*Math.sin(k*Math.PI))
    lifeline(p,x,y,r,k*2.8)
    spray(p,x,y,size*.51,k,'#fff1a4',14)
  }
  if(k>.45)glow(p,x,y,size*.77,'#ffee71',.49)
}
