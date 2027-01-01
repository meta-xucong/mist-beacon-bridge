import {type Paint,ink,gold,paper,mint,white} from './paint.ts'
import type {Frame} from './model.ts'
import {artPart} from './atelier.ts'
import {glow,flare,ring} from './shine.ts'
import {cargo} from './tale.ts'

// The find in each scene belongs to the shore. Only the green tender on
// the real route carries cargo. Its success never gates the red boat.
function post(p:Paint,x:number,y:number,lean:number,lit:boolean,t:number){
  const c=p.c
  c.save();c.translate(x,y);c.rotate(lean)
  p.line([-6,1,-3,-43,3,-43,6,1],'#442f41',1,true)
  p.line([-2,-1,0,-41],'#df894a',3)
  for(const h of [-26,-14,-6])p.line([-5,h,5,h-1],gold,2)
  p.line([3,-36,30,-38+Math.sin(t*3)*2,21,-29,30,-21,3,-19],'#167e75',1,true)
  p.line([3,-36,30,-38+Math.sin(t*3)*2,21,-29,30,-21,3,-19],mint,1.4)
  p.star(13,-28,6,white)
  artPart(p,'ring',0,-46,20,22)
  if(lit)flare(p,0,-46,7,mint)
  c.restore()
}

function mirror(p:Paint,i:number,progress:number,t:number){
  const c=p.c,bright=progress>=1
  const lean=i===0||i===5?-.98*(1-progress):-.07
  const pole=i===0||i===5?21:-47
  glow(p,0,0,105,'#267dce',.8)
  ring(p,0,16,68,'#9afff788',1.5,.14)
  post(p,pole,10,lean,bright,t)
  // The broken beam reaches the letter as the tender finds the channel.
  const start=pole+46*Math.sin(lean),h=10-46*Math.cos(lean)
  const q=bright?61:46,dy=bright?-25:14
  p.line([start,h,6,13,q,dy],bright?'#ffef9f':'#affffd',bright?3:1.5)
  if(i===1){
    for(let j=0;j<4;j++)ring(p,5+j*4,2-j*2,14,'#663345',4,.65)
    for(let j=0;j<4;j++)ring(p,5+j*4,2-j*2,14,'#ffc16a',2,.65)
    p.line([-47,6,-29,13,-7,6,30,-3,52,3],gold,2.3)
  }else if(i===2){
    c.save();c.translate(4,-8);c.rotate(-.5-.26*progress)
    p.line([-37,0,44,0],'#623744',8);p.line([-36,0,44,0],'#ffcb77',4)
    p.line([-7,-4,9,-12,40,-10,40,9,9,12,-7,4],'#bd6839',1,true)
    p.line([-7,-4,9,-12,40,-10,40,9,9,12,-7,4],gold,2)
    p.star(19,0,10,'#20efd4');c.restore()
  }else if(i===3||i===4){
    c.save();c.translate(5,-4-9*progress+Math.sin(t*2)*2)
    c.rotate(i===3?(1-progress)*.33*Math.sin(t*2):.11)
    cargo(p,1,0,0,47)
    if(i===4){p.circle(16,7,13,'#aa2b3e',gold,2);p.star(16,7,10,mint)}
    c.restore()
  }else{
    c.save();c.translate(-40,0);c.rotate(.28);cargo(p,1,0,0,32);c.restore()
    if(bright)flare(p,q,dy,7,gold)
  }
  for(let j=0;j<7;j++){
    const z=j*11+t*2,x=Math.sin(z)*46
    p.line([x-9,12+j*2.3,x+11,12+j*2.3],j%2?'#b6e5ff':'#f8ffff90',1.4)
  }
}

function kiln(p:Paint,i:number,progress:number,t:number,ice?:number){
  const c=p.c
  // Arch built from separate stones. The crack, shutters and plume change
  // in place so the player can see what their last stroke actually did.
  const fire=i===0?.31:i===1?.08:i===2?.18:i===3?.33:i===4?.52:.64
  const heat=Math.min(1,fire+progress*.42),glint=Math.sin(t*5)*2
  glow(p,0,0,108,'#612438',.8)
  for(const d of [-1,1]){
    p.line([d*44,12,d*83,38,d*81,50,d*21,33],'#803c3b',1,true)
    p.line([d*43,11,d*84,38],'#fbaf54',2.8)
    p.line([d*46,19,d*66,32,d*62,44,d*45,41],'#562f3a',1,true)
  }
  p.box(-53,26,106,30,0,p.grad(26,30,'#67292d','#7c353400'))
  p.box(-42,-39,84,66,25,'#512a3d','#ffc077',2)
  p.box(-41,-4,82,32,3,'#622b32')
  for(let j=-4;j<5;j++){
    c.save();c.translate(0,1);c.rotate(j*.355)
    p.line([-6,-42,6,-42,4,-27,-4,-27],'#b86344',1,true)
    p.line([-6,-42,6,-42,4,-27,-4,-27,-6,-42],'#f0aa70',1.4)
    c.restore()
  }
  p.box(-25,-25,50,52,21,p.grad(-25,52,'#241632','#942f23','#f47b2a'))
  p.box(-25,1,50,27,1,p.grad(1,27,'#942f23','#f47b2a'))
  glow(p,0,6,46,'#ff7b18',heat)
  artPart(p,'flame',0,17-heat*15,heat*34,heat*(49+glint))
  for(const d of [-1,1]){
    p.box(d*35-8,0,16,27,3,'#924533','#ffb36a',1)
    for(const y of [6,19])p.circle(d*35,y,2.5,gold)
  }
  artPart(p,'board',0,27,112,9)
  if(ice!==undefined){
    for(const [k,d] of [-1,1].entries()){
      const x=17*d
      if(k<ice){
        glow(p,x,9,26,'#ff8122',.85)
        artPart(p,'flame',x,4,27,41+glint*d)
        p.line([x-13,21,x+13,21],gold,3)
        continue
      }
      c.save();c.translate(x,23);c.scale(d,1)
      p.line([-16,0,-15,-38,-6,-55,10,-43,17,-6,13,0],'#4788be',1,true)
      p.line([-15,-4,-15,-38,-6,-55,0,-24,-8,-8],'#bcf7ff',1,true)
      p.line([-6,-55,10,-43,14,-18,1,-23],'#64d3f3',1,true)
      p.line([-15,0,-15,-38,-6,-55,10,-43,17,-6,13,0,-15,0],white,1.6)
      p.line([-10,-39,3,-31,-4,-21,8,-6],ink,3.4)
      p.line([-10,-41,3,-33,-4,-23,8,-8],white,2.1)
      c.restore()
    }
  }else if(i===0||i===4){
    artPart(p,'lamp',-27,1,32,52)
    if(i===4){
      artPart(p,'beacon',35,0,31,57)
      if(progress)flare(p,35,-14,7,gold)
    }
  }else if(i===1||i===5){
    for(let j=0;j<5;j++){
      const x=(j-2)*15,top=21-(54-9*Math.abs(j-2))*(1-progress)
      if(top>17)continue
      p.line([x-12,23,x-8,top+14,x+4,top,x+11,23],'#50c4edef',1,true)
      p.line([x-12,23,x-8,top+14,x+4,top,x+1,17],'#c6f8ff',1,true)
      p.line([x+4,top+9,x,top+21,x+3,top+24,x-3,23],'#589cc8',1.3)
      p.line([x-12,23,x-8,top+14,x+4,top,x+11,23],white,1)
    }
  }else if(i===2){
    c.save();c.globalAlpha*=1-progress
    for(let j=0;j<5;j++)artPart(p,'veil',j*7-5,5-j*11+3*Math.sin(j+t*2),63+j*8,44)
    c.restore()
  }else{
    c.save();c.translate(-24,1);c.rotate(-.82+(.28+progress*.26)*Math.sin(t*4))
    for(const j of [-1,0,1]){c.save();c.rotate(j*.86);artPart(p,'leaf',0,-14,28,22);c.restore()}
    p.circle(0,0,4,gold);c.restore()
  }
}

function stars(p:Paint,i:number,progress:number,t:number){
  const c=p.c
  glow(p,0,0,91,'#6451be',.63)
  if(i===4||i===5){
    const towers=i===5?4:1
    const line:number[]=[]
    for(let j=0;j<towers;j++){
      const x=(j-(towers-1)/2)*37,y=-17+Math.sin(j*2.3)*11
      const lit=i===5?(j===0||j<=progress*3):progress>=1
      glow(p,x,y+48,28,'#544394',.8)
      p.line([x-21,y+48,x-9,y+40,x+14,y+41,x+25,y+50,x+5,y+58,x-9,y+56],'#292857',1,true)
      p.line([x-21,y+48,x-9,y+40,x+14,y+41,x+25,y+50],'#9399dc',2)
      artPart(p,'tower',x,y+19,22,63)
      if(lit){
        line.push(x,y)
        flare(p,x,y,7,gold)
      }
    }
    if(line.length>=4)p.line(line,paper,1.7)
    if(i===4){artPart(p,'house',32,3,45,41);glow(p,32,6,19,'#ffcd41',.92)}
    return
  }
  if(i===2){artPart(p,'moon',-42,-19,43,44);p.line([-37,-19,24,-7,23,15],'#ffffb970',1,true)}
  c.save();c.translate(i===2?12:0,0);c.rotate(-.18+(i===3?.2*Math.sin(t*2)*(1-progress):0))
  if(i===0){
    p.line([-23,21,-27,-13,26,-25,9,-11,16,-3,-6,5,-4,16], '#373566',1,true)
    p.line([-23,21,-27,-13,26,-25,9,-11,16,-3,-6,5,-4,16,-23,21],gold,1.9)
    p.line([-23,11,-12,-6,0,-10,9,-18],mint,1.7)
    p.star(-12,-5,7,gold)
  }else if(i===1){
    const v=-11+4*Math.sin(t*2)
    p.line([-17,v,3,v-22,22,v,4,v+26],'#f38244',1,true)
    p.line([-17,v,3,v-22,4,v+26],'#25cdcd',1,true)
    p.line([-17,v,3,v-22,22,v,4,v+26,-17,v,22,v],paper,1.8)
    p.line([4,v+25,-8,17,-24,11,-43,21,-62,14],gold,2)
  }else{
    cargo(p,3,0,0,55)
    if(i===3)for(let j=0;j<5;j++)p.line([-4,-15+j*8,4,-18+j*8],j<progress*5?gold:'#140b29',2.5)
  }
  c.restore()
  if(i<2||i===2&&progress){
    p.line([-57,12,-35,-1,-8,-7,24,6,48,-24],i===2?gold:'#fff1cebb',1.5)
    for(const [x,y] of [[-57,12],[-35,-1],[24,6],[48,-24]])flare(p,x,y,4,gold)
  }
}

export function islandScene(p:Paint,u:Frame,w:number,h:number,t:number){
  const m=u.model
  if(!m.area||m.job||!m.sea)return
  const c=p.c,a=m.area,i=m.index,r=m.route
  const done=m.phase==='won'||m.fog===0
  const fill=done?1:m.boss?m.knots/Math.max(1,m.land.order.length):
    r?.saved?1:r?.area===2?Math.min(1,r.heat/(r.armored?2:1))*.72:Math.min(1,r?.rays||r?.span||0)*.47
  const tone=a===1?'#6ffff2':a===2?'#ffb136':'#c4acff'
  const shade=a===1?'#133971':a===2?'#40213d':'#100e47'
  c.save()
  if(!m.boss){
    c.globalAlpha*=1-fill*.43
    p.box(0,0,w,h,0,p.grad(0,h,shade+'d4',shade+'53',shade+'1e',shade+'7a'))
    if(a===1){
      // Cover the decorative hull in the daylight mural with a bank of mist.
      const height=h*.47
      p.box(0,h*.31,w,height,0,p.grad(h*.31,height,'#2e80ac00','#4b9cbaed','#195b8e00'))
      artPart(p,'bank',w*.32,h*.48,w*1.23,h*.29)
    }
    c.globalAlpha=1
    for(let n=0;n<19;n++){
      const f=(n*.237+t*.076)%1,x=(.5+.49*Math.sin(n*3.46))*w,y=h*(.6-f*.56)
      const light=a===2?'#ffb55e':tone
      p.line([x,y,x+3,y-(n%4+1)],light+'bb',1.4)
    }
  }
  const compact=h<350||m.boss
  if(h>192&&!m.task&&!m.lighting){
    const y=compact?Math.min(h*.36,146):Math.min(h*.277,159)
    const size=Math.min(w/342,1.58,(y-61)/55,h/322)*(m.boss?.81:1)
    if(size>.26){
      c.translate(m.boss?w*.258:w*.47,y)
      c.scale(size,size)
      if(m.boss&&a===2){c.translate(-36,51);c.scale(.69,.69)}
      if(a===1)mirror(p,i,fill,t)
      if(a===2)kiln(p,i,fill,t,r?.armored&&!m.boss?(done||r.saved?2:r.heat):undefined)
      if(a===3)stars(p,i,fill,t)
      if(fill===1)flare(p,41,-26+2*Math.sin(t*2),6,tone)
    }
  }
  c.restore()
}

// Contact under both feet, behind the shadow and the actual attack.
export function foothold(p:Paint,u:Frame,x:number,y:number,size:number,t:number){
  const m=u.model
  if(!m.area||!m.sea||m.job)return
  const c=p.c,a=m.area,tone=a===1?'#91fffe':a===2?'#ffca71':'#d9ccff'
  const r=Math.min(132,size*.55)
  c.save();c.translate(x,y);c.scale(1,.19)
  const body=a===1?'#16617d':a===2?'#773434':'#302960'
  for(let k=0;k<2;k++)p.circle(0,10-10*k,r*(k?.99:1),k?body+'d1':body,tone,1.5)
  ring(p,0,0,r*.94,tone,2)
  for(let k=0;k<4;k++)ring(p,0,0,r*(.81+.042*Math.sin(t*2)),tone,2,1,k*1.57,1)
  c.restore()
}
