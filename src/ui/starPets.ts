import {type Paint,ink,mint,gold,paper,white,tau,clamp} from './paint.ts'
import {elementLight,age,rays,glow,ring,flare,spray} from './shine.ts'
import {brush,sigil,medal} from './fieldArt.ts'
import {relic} from './tideArt.ts'
import type {Frame} from './model.ts'
import {starNames,starGifts,pairing,bonds} from '../domain/encounter.ts'

type Model=Frame['model']
const tones=['',mint,'#87dfff','#ff9a50','#dba7ff']
const coats=['','#088c86','#2666a9','#c33931','#7543c4']
const gift=['','shield','heart','sword','bolt']
export const pendingStar=(m:Model)=>[m.surprise,m.area+1,1,2,3,4].find(v=>(m.pets.nest?.eggs[v]?.step??2)<2)
export function eggDoor(p:Paint,m:Model,x:number,y:number,w:number,k:number){
  const born=m.pets.nest!.eggs[k].step===1
  const mark=born?'结伴':'孵化'
  const off=p.button('hatchAt-'+k,'第'+k+'岛 · '+(born?starNames[k]:'星蛋')+'，'+mark,x,y,w,48)
  const X=x+w/2,Y=y+24+off
  p.box(x,y+off,w,48,13,p.grad(y,48,'#503455','#192344'),gold,1.8)
  if(born)familiar(p,X,Y-9,14,k)
  else crystal(p,X,Y-8,13,k)
  p.text(mark,X,Y+13,14,paper)
}
export function crystal(p:Paint,x:number,y:number,r:number,k:number){
  const c=p.c,lit=tones[k]
  c.save();c.translate(x,y);c.scale(r/40,r/40);c.rotate(.09*Math.sin(p.time*4))
  const {petal,oval}=brush(p,'#fcdd9b')
  glow(p,0,0,74,lit,.98)
  petal(p.grad(-42,83,white,lit,coats[k],'#151846'),0,-43,33,-43,56,38,0,39,-56,38,-33,-43,0,-43)
  oval(-10,-26,7,8,'#ffffffc1')
  p.line([-32,3,-18,14,0,0,18,14,32,3],gold,6)
  p.line([-32,3,-18,14,0,0,18,14,32,3],white,2)
  p.circle(0,6,14,ink,gold,2)
  p.star(0,6,12,gold);p.star(0,6,6,white)
  for(const s of [-1,1]){p.star(s*19,-7,5,white);p.star(13*s,24,4,lit)}
  flare(p,25,-23,11+4*Math.cos(p.time*5),gold)
  c.restore()
}

// A bird, a ray, a dragon and a comet fox, drawn in local coordinates for both the field and the hatchery.
export function familiar(p:Paint,x:number,y:number,r:number,k:number){
  const c=p.c,t=p.time,b=Math.sin(t*4),lit=tones[k],dark=coats[k],edge='#192044'
  c.save();c.translate(x,y+r*b*.042);c.scale(r/50,r/50)
  const {petal,oval}=brush(p,edge),fur=p.grad(-36,66,white,lit,dark),wing=p.grad(-44,62,lit,dark,'#281761')
  glow(p,0,0,69,lit,.72)
  if(k===4||k===3){
    c.save();c.rotate(.16*b)
    petal(wing,7,28,43,36,54,7,52,-25,31,-10,50,0,7,28)
    petal(fur,52,-7,57,-30,45,-31,53,-48,34,-42,35,-20,38,-12)
    p.star(48,-26,11,gold);c.restore()
  }
  for(const s of [-1,1]){
    c.save();c.scale(s,1)
    if(k===2){
      c.rotate(.15*b)
      petal(fur,0,-4,26,-5,41,-18,58,-32,59,3,42,26,13,27)
      p.line([12,15,37,6,51,-13,38,15],white,1,true)
      p.circle(43,-5,3,gold)
      petal(wing,19,-12,39,-28,30,-39,28,-41,20,-31,7,-27,8,-14)
    }
    if(k===1){
      c.rotate(.28*b)
      petal(wing,16,2,39,0,48,-21,54,-24,54,-12,53,1,46,5,53,7,47,12,41,14,38,20,30,24,19,24)
      p.line([24,9,47,-9,42,2,31,13],white,1,true)
      p.star(38,8,5,gold)
    }
    if(k===3){
      petal(wing,13,28,33,27,38,14,47,20,42,9,33,-3,19,-4)
      petal(p.grad(-51,38,paper,gold,dark),7,-9,8,-35,22,-26,32,-48,36,-35,23,-20,24,-11)
      p.line([10,-14,22,-21,44,-19,27,-1,12,-1],dark,1,true)
    }
    if(k===4){
      petal(fur,27,5,40,-8,33,-34,36,-48,7,-38,7,-20,6,-16)
      p.line([14,-15,30,-36,27,-8],'#64348d',1,true)
    }
    if(k!==2)oval(12,32,8,6,k===1?gold:lit,edge)
    c.restore()
  }
  oval(0,12,24,k===2?17:24,fur,edge)
  oval(0,17,18,k===2?10:17,p.grad(4,28,white,paper,lit))
  if(k===1)petal(wing,3,-15,-24,-28,-4,-41,17,-44,5,-33,19,-23,3,-15)
  oval(0,-5,29,k===2?22:25,fur,edge,2.6)
  for(const s of [-1,1]){
    c.save();c.scale(s,1)
    petal(white,0,8,4,-6,21,-9,30,0,21,17,10,17,0,14)
    oval(13,-1,5.6,7.7,edge)
    p.circle(13,2,3.9,dark);p.circle(11,-4,2.6,white)
    oval(21,6,4,2.5,'#ff9b92')
    if(k===4)p.line([17,18,32,13,24,28,4,31],white,1,true)
    if(k===2)p.circle(39,-34+3*s,5,lit+'76',white,1)
    c.restore()
  }
  if(k===1)p.line([-6,4,0,0,6,4,0,10],'#ef7e19',1,true)
  else p.line([-5,6,0,9,5,6],edge,1.9)
  if(k===4)p.line([-3,3,0,6,3,3],edge,1,true)
  p.star(0,-16,9,dark);p.star(0,-16,7,gold)
  p.circle(0,21,6,dark,gold,1.6);p.star(0,21,5,white)
  c.restore()
}
function crown(p:Paint,x:number,y:number,r:number){
  const pts=[x-r,y-r*.6,x-r*.41,y-r*.26,x,y-r,x+r*.41,y-r*.26,x+r,y-r*.6,x+r*.72,y+r*.21,x-r*.72,y+r*.21]
  p.line(pts,'#763654',3);p.line(pts,gold,1,true)
  p.star(x,y-r*.31,r*.39,white)
}
export function sidekick(p:Paint,u:Frame,x:number,y:number,size:number,t:number){
  const k=u.model.sky!,w=u.model.aura,ready=w?u.model.round<=w.level+1:u.model.round===2,done=w?u.model.round===w.level+2:u.model.round===3
  const r=clamp(size*.18,15,31),X=Math.max(r*1.3+4,x-size*.46),Y=y-size*.78
  if(ready||done&&u.motion&&t<.75)rays(p,X,Y,r*1.85,p.time,tones[k])
  familiar(p,X,Y,r,k)
  if(u.model.glints[k].paws>=2)crown(p,X,Y-r*.76,r*.47)
  if(ready||done)medal(p,done?'check':w?w.art==='ward'?'shield':'bolt':gift[k],X+r*.62,Y+r*.63,10)
  if(done&&u.motion&&t<.75&&!u.reduced){
    spray(p,X,Y,r*2.7,t/.75,tones[k],10)
    if(!w){
      const f=t/.75,tx=X+(x-X)*f,ty=Y+(y-Y-size*.45)*f-r*Math.sin(f*Math.PI)
      glow(p,tx,ty,24,tones[k])
      medal(p,gift[k],tx,ty,12)
    }
  }
}
export function nestDoor(p:Paint,u:Frame,x:number,y:number){
  const n=pendingStar(u.model),v=u.model.pets.nest?.active
  y+=p.button('starNest','队伍搭配和星伴',x,y,56,65)
  p.box(x,y,56,65,13,p.grad(y,65,'#444574','#132e4b'),n?gold:'#66dce7',1.6)
  if(n)crystal(p,x+28,y+22,16,n)
  else if(v)familiar(p,x+28,y+23,18,v)
  else{
    for(const s of [-1,1])p.circle(x+28+7*s,y+21,10,'#00000000',s===1?mint:gold,3)
    p.star(x+28,y+11,6,white)
  }
  p.text(u.model.squad.length>1?'搭配':'星伴',x+28,y+51,15,gold)
}
export function offerStar(p:Paint,u:Frame,w:number,h:number){
  const m=u.model,k=m.surprise,egg=m.pets.nest?.eggs[k]
  if(!egg||egg.step===2||m.phase!=='won'||m.familiar&&!m.joined)return
  // A quiet badge beside the new friend. Its hit area stays large on short screens.
  const size=h<260?42:52,radius=size/2
  for(const [x,y] of [[w*.86,h*.38],[w*.81,h*.62],[w*.57,h*.28],[w*.16,h*.4]]){
    if(p.buttons.some(b=>b.x<x+radius&&b.x+b.w>x-radius&&b.y<y+radius&&b.y+b.h>y-radius))continue
    const cy=y+p.button('starEgg-'+k,egg.step?'星伴结伴':'发现星蛋，孵化',x-radius,y-radius,size,size)
    p.circle(x,cy,radius-2,'#092c45',gold,1.7)
    if(egg.step)familiar(p,x,cy,radius*.75,k)
    else crystal(p,x,cy,radius*.69,k)
    p.star(x+radius*.68,cy-radius*.68,6,gold)
    return
  }
  const r=h<300?29:37
  for(const [x,y] of [[w*.43,h*.48],[w*.42,h*.62],[w*.5,h*.47],[w*.18,h*.4],[w*.35,h*.4]]){
    if(p.buttons.some(b=>b.x<x+r&&b.x+b.w>x-r&&b.y<y+r+12&&b.y+b.h>y-r))continue
    const Y=y+p.button('starEgg-'+k,egg.step?'结伴':'雾散后发现稀有星蛋',x-r,y-r,r*2,2*r+12)
    // Sprigs open at the rescue site, separate from the bow's two receipts.
    for(const side of [-1,1]){
      const v=Y+r*.56
      p.line([x,v,x+side*r*.97,v-r*.54,x+side*r*.76,v+r*.14,x,v+6],'#176955',1,true)
      p.line([x,v+3,x+side*r*.74,v-r*.23],mint,1.6)
    }
    rays(p,x,Y-5,r*1.5,p.time,gold)
    ring(p,x,Y-3,r,gold,1.4)
    if(egg.step)familiar(p,x,Y-4,r*.88,k)
    else crystal(p,x,Y-5,r*.78,k)
    p.box(x-r,Y+r-12,2*r,24,12,'#452152',gold,1.5)
    p.text(egg.step?'结伴 ›':'发现星蛋',x,Y+r,14,gold,'center',2*r-4)
    return
  }
}

export function starsPanel(p:Paint,u:Frame,w:number,h:number,now:number){
  const m=u.model,k=+u.focus,nest=m.pets.nest,egg=nest?.eggs[k]
  const detail=u.panel==='starEgg'&&egg,wide=h<468&&w>h*1.3
  const W=wide?546:334,H=wide?246:464,z=Math.min(1.34,(w-10)/W,(h-10)/H)
  p.pane((w-W*z)/2,(h-H*z)/2,z,W,H,()=>{
    const t=p.time,mid=W/2
    p.box(2,2,W-4,H-4,24,p.grad(0,H,'#1c4166','#131735','#0b2b45'),gold,2)
    p.box(7,7,W-14,H-14,20,'#00000000','#6298b5')
    for(let i=0;i<41;i++){
      const x=24+(i*233)%(W-48),y=21+(i*97)%(H-42)
      p.star(x,y,1.3+.9*Math.sin(i+t*3),i%3?'#87dee07e':'#ffecadab')
    }
    const dy=p.button('back','返回',W-61,8,53,52)
    p.circle(W-33,33+dy,19,ink,'#8abfd3',1.4)
    p.icon('exit',W-33,33+dy,20,paper)
    if(detail){
      const light=m.glints[k]
      const step=detail.step,v=tones[k],done=step===2,active=nest!.active===k
      const title=step===0?'稀有星蛋':starNames[k],circleX=wide?128:mid,circleY=wide?119:186
      const labelX=wide?365:mid,capY=wide?49:42,R=wide?84:103
      p.heading=title+(step?'，普通战第 2 招助战'+starGifts[k]:'')
      const a=age(u,'starPet',760,now)
      p.text(title,labelX,capY,25,paper)
      const txt=done?(active?'跟随中':'已结伴'):step?'结伴':'孵化'
      const action='starTouch-'+step
      const switchable=done&&!active&&(m.screen==='crew'||m.screen==='fight'&&!!m.bow?.shot&&m.surprise===k)&&!m.suspended
      const id=!done?action:switchable?'follow-'+nest!.active:'returnStars'
      const off=!done?p.button('starOrb-'+step,'触摸'+title,circleX-R,circleY-R,R*2,R*2):0
      const Y=circleY+off
      rays(p,circleX,Y,R*1.4,t*.8,v,.65)
      glow(p,circleX,Y,R*1.4,v,.86)
      ring(p,circleX,Y,R*1.03,v,1.4)
      ring(p,circleX,Y,R*.93,gold,2,1,t,4.4)
      for(let j=0;j<7;j++){
        const f=j*tau/7-t*.6
        flare(p,circleX+Math.cos(f)*R,circleY+Math.sin(f)*R,4+j%3*2,gold)
      }
      if(!step)crystal(p,circleX,Y,R*.63,k)
      else familiar(p,circleX,Y,R*(.68+.13*Math.sin(a*Math.PI)),k)
      if(done&&light.paws>=2)crown(p,circleX,Y-R*.55,R*.29)
      if(a<1)spray(p,circleX,Y,R*1.44,a,v,26)
      if(step){
        const row=wide?104:325
        p.box(labelX-105,row-20,210,40,19,ink,v,1.5)
        p.text('第 2 招',labelX-57,row,16,paper)
        p.icon('check',labelX-93,row,12,mint)
        p.icon('go',labelX-18,row,17,mint)
        sigil(p,gift[k],labelX+9,row,21,gold)
        p.text(starGifts[k],labelX+57,row,17,gold)
      }else{
        for(const [j,pet] of m.squad.entries()){
          const xx=labelX+(j-(m.squad.length-1)/2)*47
          p.sprite(pet.index,xx,wide?114:344,42)
          p.icon('heart',xx+14,wide?78:307,13,'#ff93a2')
        }
      }
      if(done){
        if(light.level){
          const X=labelX,V=wide?73:298
          p.icon('ship',X+57,V,18,mint)
          p.box(X-68,V-8,16,16,3,ink,mint,1)
          p.text('塔',X-60,V,13,mint)
        }
        if(light.level)for(let i=0;i<3;i++)p.star(labelX+(i-1)*23,wide?73:298,9,i<light.level?gold:'#73889c')
        else{
          const V=wide?72:355
          p.star(labelX-60,V,9,gold);p.icon('go',labelX-39,V,13,mint)
          p.text('守塔',labelX-10,V,14,paper)
          p.icon('ship',labelX+22,V,16,mint)
          p.text('海战',labelX+48,V,14,paper)
        }
        if(light.level){
          for(const [j,art] of (['ward','bolt'] as const).entries()){
            const x=labelX-105+j*109,y=wide?126:349,on=art===light.art
            const dy=y+p.button('starArt-'+art,art==='ward'?'塔战与远航 · 星盾':'塔战与远航 · 星火',x,y,101,45,on||m.suspended)
            p.box(x,dy,101,43,14,on?'#205c69':ink,on?gold:'#57769a',on?2:1)
            sigil(p,j?'bolt':'shield',x+19,dy+22,19,on?gold:mint)
            p.text(j?'星火':'星盾',x+53,dy+22,16,paper)
            if(on)p.icon('check',x+86,dy+22,15,gold)
          }
        }
      }
      const left=labelX-99,y=done&&light.level?(wide?177:400):wide?153:379
      const yy=y+p.button(id,!done?txt:switchable?'跟随':txt+'，返回',left,y,198,56)
      p.box(left,yy,198,56,19,p.grad(yy,56,'#fff8b8','#ffac48'),paper,2)
      sigil(p,!done?(step?'heart':'burst'):switchable?'swap':'check',left+45,yy+28,24,ink)
      p.text(switchable?'跟随':txt,labelX+11,yy+28,21,ink)
      return
    }
    const reserves=m.roster.filter(v=>!m.squad.some(s=>s.id===v.id))
    if(u.panel==='starBench'){
      const lead=m.squad[0],mate=m.squad.find(v=>v.id===u.focus)!
      p.heading='替换'+mate.name
      p.sprite(lead.index,mid-76,63,50)
      p.icon('go',mid-39,39,18,mint)
      p.sprite(mate.index,mid+2,63,50)
      p.text('换谁',mid+53,39,19,gold)
      const cols=wide?4:2,B=(W-28)/cols,Ht=wide?80:93
      reserves.forEach((pet,i)=>{
        const L=17+i%cols*B
        const duo=bonds[pairing(lead.id,pet.id)]
        const top=(wide?70:74)+Math.floor(i/cols)*Ht
        const y=top+p.button('place-'+pet.id,'换上'+pet.name+'，'+duo.name,L,top,B-6,Ht-6,!!m.suspended)
        const hue=elementLight(pet.element)
        p.box(L,y,B-6,Ht-6,14,p.grad(y,Ht,'#23526a','#102337'),hue,1.4)
        p.sprite(pet.index,L+25,y+(wide?46:50),43)
        p.text(pet.name,L+49,y+18,15,white,'left',B-60)
        p.text(duo.name,L+49,y+39,15,hue,'left',B-61)
        sigil(p,duo.icon,L+22,y+Ht-23,18,gold)
        p.text(duo.delta,L+B*.57,y+Ht-23,15,gold,'center',B-44)
      })
      return
    }
    const teamView=u.tab===1
    p.heading=teamView?'队伍搭配':'我的星伴'
    const bx=wide?42:mid-94,by=wide?H-71:teamView?H-82:H-108
    if(!teamView||!wide)p.pill('nestView',teamView?'我的星伴':'队伍搭配',bx,by,188,50,false,17)
    else p.pill('nestView','我的星伴',318,H-93,182,52,false,17)
    if(!teamView&&!wide){
      const id=pendingStar(m)??nest?.active
      if(id){
        const e=nest?.eggs[id]
        glow(p,mid,112,89,tones[id],.84)
        if(e)p.button('starEggFocus-'+id,'看看星伴',mid-61,52,122,119)
        if(e?.step)familiar(p,mid,113,53,id)
        else crystal(p,mid,113,52,id)
      }else p.star(mid,116,37,gold)
    }
    if(teamView){
    const x=wide?141:mid,Y=wide?77:113
    p.text('首次接力',x,wide?19:34,wide?16:20,gold)
    const leader=m.squad[0],others=m.squad.slice(1)
    if(leader){
      const team=(v:typeof leader,X:number,y:number,r:number)=>{
        const col=elementLight(v.element)
        glow(p,X,y,r*1.4,col,.65)
        p.circle(X,y,r,ink,col,2)
        p.sprite(v.index,X,y+r*.83,r*1.83)
        p.circle(X+r*.69,y+r*.63,11,col,ink,1.3)
        p.text(v.element,X+r*.69,y+r*.63,14,ink)
      }
      team(leader,x,Y-6,34)
      p.star(x,Y-42,8,gold)
      for(let j=0;j<2;j++){
        const X=x+(j?1:-1)*(wide?67:77),y=Y+(wide?52:62),v=others[j]
        if(!v){p.circle(X,y,26,ink,'#416684',2);p.icon('family',X,y,24,'#537299');continue}
        const duo=bonds[pairing(leader.id,v.id)]
        p.icon('swap',(X+x)/2,Y+27,22,gold)
        const V=y+p.button('captain-'+v.id,'换领队 '+v.name+'，'+duo.name,X-57,y-30,114,96,!!m.suspended)
        p.box(X-57,V+14,114,52,14,'#123552','#5495a8',1.3)
        team(v,X,V-5,25)
        sigil(p,duo.icon,X-25,V+31,16,gold)
        p.text(duo.name,X+11,V+31,15,gold)
        p.text(duo.delta,X,V+52,14,white)
        if(reserves.length)p.pill('bench-'+v.id,'换队员',X-53,y+68,106,wide?39:45,false,16,!!m.suspended)
      }
    }
      if(wide)for(const [j,pet] of m.squad.entries())p.sprite(pet.index,408+(j-1)*57,126,59)
      return
    }
    const A=wide?381:mid,T=wide?65:205
    if(wide)p.icon('family',134,88,64,mint)
    p.text('星伴   '+Object.values(nest?.eggs??{}).filter(e=>e.step===2).length+' / 4',A,T,18,gold)
    for(let i=1;i<=4;i++){
      const e=nest?.eggs[i],on=i===nest?.active,X=A+(i-2.5)*(wide?61:73),Y=T+67
      const dy=e?p.button('starEgg-'+i,'第'+i+'岛，'+(e.step===2?starNames[i]:e.step?'结伴':'孵化'),X-29,Y-41,58,98):0
      const y=Y+dy
      p.box(X-28,y-40,56,96,17,on?'#27466c':'#122842',on?gold:e?tones[i]:'#30516b',on?2:1)
      if(e){
        if(e.step===2){
          familiar(p,X,y-9,21,i)
          if(m.glints[i].paws>=2)crown(p,X,y-26,11)
          for(let n=0;n<3;n++)p.star(X+(n-1)*14,y+14,5,n<m.glints[i].level?gold:'#5c7893')
          medal(p,gift[i],X,y+33,13)
          if(on){p.circle(X+16,y-29,10,gold);p.icon('check',X+16,y-29,15,ink)}
        }else{
          if(e.step)familiar(p,X,y,18,i)
          else crystal(p,X,y,18,i)
          relic(p,i,X,y-27,23)
          p.text(e.step?'结伴':'孵化',X,y+33,15,gold)
        }
      }else{
        p.star(X,y-6,17,'#365573')
        p.text(i+' 岛',X,y+34,14,'#acc7d6')
      }
    }
  })
}
