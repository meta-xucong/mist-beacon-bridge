import {objectArt} from './harborArt.ts'
import {method} from '../domain/sigils.ts'
import {relic} from './tideArt.ts'
import {artPart} from './atelier.ts'
import {type Paint,gold,mint,white,paper,tau} from './paint.ts'
import {type Frame,person} from './model.ts'
import {corona,flare,spray,ease,unit,glow,ring,islandLight,elementLight} from './shine.ts'
import {adorn} from './discovery.ts'

const {sin,cos,PI,min,max}=Math
const pulse=(q:number)=>sin(unit(q)*PI)

// A barrel lid hinged along its back rail. Project the curved staves until the
// inside is visible, then draw the earned island badge behind the front rim.
function openChest(p:Paint,medal:number,x:number,y:number,scale:number,k:number,t:number,col:string){
  const c=p.c,release=ease((k-.06)*6),open=ease((k-.21)*3.35)
  const a=1.95*open+.09*pulse((k-.44)*6),lift=ease((k-.36)*2.05)
  const cy=18-97*lift-2.7*sin(t*3)*lift
  const edge='#552a10'
  const brass=(y:number,h:number)=>p.grad(y,h,'#fffcc2','#ffbd45','#a05412','#ffe47b')
  const stud=(x:number,y:number)=>p.circle(x,y,2.35,brass(y-2,4),edge,.8)
  c.save();c.translate(x,y);c.scale(scale,scale)
  ring(p,0,45,62,col+'70',3,.095)
  glow(p,0,-11,91,'#ff9825',.34)
  artPart(p,'board',0,44,123,12)
  if(lift>0)corona(p,0,cy,49,t,col,true)
  const project=(z:number,h:number)=>.35*(z*cos(a)-h*sin(a))-(z*sin(a)+h*cos(a))
  const seam=project(38,0)
  if(seam<0){
    p.box(-54,seam,108,-seam,4,p.grad(seam,-seam,'#6b2010','#c06c24'),edge,2)
    if(seam<-10)p.box(-49,seam+4,98,-seam-8,3,p.grad(seam,-seam,'#330f15','#782610'),gold,2)
    for(const x of [-42,34])p.box(x,seam,8,-seam,2,brass(seam,-seam),edge,.8)
  }
  for(let i=0;i<12;i++){
    const at=(j:number)=>project(19-19*cos(j*PI/12),24*sin(j*PI/12))
    const sy=at(i),h=at(i+1)-sy
    if(h<=0)continue
    p.box(-54,sy,108,h+.9,0,p.grad(sy,h,'#fe9e35','#b83e13'))
    for(const x of [-55,-37,-5,28,46])p.box(x,sy,9,h+.85,0,brass(-25,50),edge,.4)
  }
  p.box(-55,seam-5,110,7,2,brass(seam-5,7),edge,1.4)
  for(let i=-2;i<=2;i++)stud(i*21,seam-1)
  if(open>0){
    p.box(-53,0,106,17,2,brass(0,17),edge,1.2)
    p.box(-47,2,94,12,1,p.grad(2,12,'#f87914','#fff6b6'))
    c.save();c.globalAlpha*=open
    for(let i=-4;i<=4;i++){
      const xx=i*10,top=-46-10*cos(i*6+t*4)
      c.beginPath();c.moveTo(xx,12);c.lineTo(xx*1.55-9,top);c.lineTo(xx*1.55+9,top);c.closePath()
      c.fillStyle=p.grad(top,12-top,'#fff89500','#fff29596');c.fill()
    }
    glow(p,0,10,66,'#ffce34',.8)
    c.restore()
  }
  if(lift>0){
    c.save();c.beginPath();c.rect(-79,-140,158,154);c.clip()
    const size=77
    p.sprite(medal,0,cy+size*.5,size)
    c.restore()
    spray(p,0,cy,66,(k-.4)*1.88,gold,15)
    flare(p,24,cy-25,4+3*cos(t*4),gold)
  }
  p.box(-54,14,108,30,4,p.grad(14,30,'#cb4d18','#7b260e'),edge,2)
  for(let j=0;j<2;j++)p.box(-52,18+j*10,104,9,1,p.grad(18+j*10,9,'#ffaf4b','#922c0f'),edge)
  for(const x of [-54,-38,29,45]){
    p.box(x,14,9,29,2,brass(14,29),edge,.9);stud(x+4.5,27)
  }
  for(const h of [11,37])p.box(-55,h,110,7,2,brass(h,7),edge,1.2)
  c.translate(0,15+release*9);c.rotate(-.18*release)
  p.box(-11,-10,22,23,5,brass(-10,23),edge,2)
  p.box(-8,-7,16,16,3,p.grad(-7,16,'#123553','#05aba3'),gold)
  p.star(0,1,7,white);flare(p,2,-2,11*pulse((k-.07)*5),mint)
  c.restore()
}

// The buttons below this area remain live for the entire reveal. Returning to
// an already saved result displays the open box without another unlock.
export function treasure(p:Paint,u:Frame,w:number,y:number,title:string,record:string){
  const m=u.model
  const elapsed=!u.reduced&&u.fx?.win?unit((p.time*1000-u.fx.start)/1390):1
  const width=min(596,w-24),margin=(w-width)/2
  const side=min(147,width*.345),room=width-side-8,x=margin+side+room/2
  const full=u.fold==='loot'
  openChest(p,m.medalArt,margin+side*.5+(full?6:0),y+111,min((side-(full?22:0))/128,full?.72:.87),elapsed,p.time,islandLight[m.area])
  p.text(title,x,y+35,w<420?20:25,gold,'center',room,900)
  if(u.fold!=='loot'){
    const skill=m.skills.includes(14+m.area)?14+m.area:10+m.area
    relic(p,skill,x-room*.36,y+77,44)
    p.text('合击「'+method(skill)+'」',x+22,y+77,19,mint,'center',room*.72)
    return
  }
  p.text(record,x,y+65,w<420?14:17,paper,'center',room)
  const dx=Math.min(room*.232,62)
  p.text('+'+m.stage.xp+' 经验',x-dx,y+95,w<420?16:19,mint,'center',room*.46)
  objectArt(p,'shell',x+dx*.45,y+95,21)
  p.text('+'+m.stage.shells,x+dx*.45+15,y+95,18,gold,'left',room*.28)
  const skill=m.skills.includes(14+m.area)?14+m.area:10+m.area
  relic(p,skill,x-room*.39,y+126,36)
  p.text(m.land.medal+' · 合击「'+method(skill)+'」',x+16,y+126,16,gold,'center',room*.76)
}

// Reveal the new silhouette from feet to crest. Hands, tails and feathers
// emerge at the moving boundary, never stretch the two atlas drawings.
export function grow(p:Paint,u:Frame,x:number,y:number,size:number,k:number,t:number,a=u.model.evolved!){
  const old=person(a.id,a.form-1),c=p.c
  const q=unit((k-.16)/.68),lift=pulse(q),front=y+size*(.06-q*1.12)
  const color=elementLight(a.element)
  const shape=(top:boolean)=>{
    c.beginPath();c.moveTo(x-size,front)
    for(let i=-10;i<=10;i++)c.lineTo(x+i*.10*size,front+lift*size*(.045*cos(i*.85+k*10)-.10*(1-Math.abs(i)/10)))
    const edge=y+size*(top?-1.3:.24)
    c.lineTo(x+size,edge);c.lineTo(x-size,edge);c.closePath();c.clip()
  }
  if(q<1){
    c.save();shape(true)
    const offset=a.id==='F02'&&a.form===2?-.056:a.id==='F03'?.025:0
    p.sprite(old.index,x+size*offset,y,size*.93);c.restore()
  }
  if(q>0){
    c.save();shape(false)
    p.sprite(a.index,x,y+4*sin(t*2)*q,size)
    adorn(p,u,a.id,x,y+4*sin(t*2)*q,size);c.restore()
  }
  if(q>0&&q<1){
    c.save();c.globalAlpha*=lift
    const r=size*(.35+.15*lift)
    glow(p,x,front,r,color,.7)
    ring(p,x,front,r,gold,3,.17)
    for(let i=0;i<11;i++){
      const ang=i*tau/11+6*q
      const X=x+r*cos(ang),Y=front+r*.19*sin(ang)-size*.03
      if(i%3===0)flare(p,X,Y,size*.058,color)
      else artPart(p,a.element==='潮'?'bubble':a.element==='芽'?'leaf':'flame',X,Y,size*(.048+.042*sin(ang)**2))
    }
    c.restore()
  }
}
