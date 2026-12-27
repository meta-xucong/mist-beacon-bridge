import type {Frame} from './model.ts'
import {type Paint,ink,white,paper,gold,mint,tau} from './paint.ts'
import {artPart,medallion,panel,tablet} from './atelier.ts'
import {corona,flare,glow,ring,spray,unit} from './shine.ts'
import {hues,portrait} from './wildArt.ts'
import {paw} from './field.ts'
import {crestWave} from './rigging.ts'
import {crystal,pearl} from './tideFeedback.ts'
import {affinity,aim,board,fire,havens,stars,surge,type Crossing} from '../domain/homeward.ts'
import {readTool} from '../domain/sigils.ts'
import {species,visitors,places,deeds,bonded,unlocked,nextSite,habitat,isVisitor,sockets,type Visitor} from '../domain/wild.ts'

const sky='#0a2949',deep='#00192f',dyes=['#a5ff94','#ff96c4','#ffdc74']
type Scene={p:Paint;u:Frame;x:number;y:number;l:number;b:number;t:number;q:number;h:ReturnType<typeof habitat>}

export function wildDoor(p:Paint,u:Frame,l:number,y:number,w:number,height:number){
  const m=u.model,v=m.homeward,id=nextSite(v,m.total),active=v.wild?.active,n=species.filter(k=>bonded(v,k)).length
  const fresh=unlocked(v,m.total,id)&&!bonded(v,id)
  const Y=y+p.button('wildDoor','星野寻访 '+n+'/3'+(active?'，'+visitors[active-1]+'同行':''),l,y,w,height)
  tablet(p,l,Y,w,height,'#554583','#143457',fresh?gold:'#b5baff',fresh)
  const x=l+25,cy=Y+height/2
  portrait(p,fresh?id:active??id,x,cy,41,p.time)
  if(fresh)flare(p,x+16,cy-11,6,gold)
  p.text('星野寻访',l+w/2+17,cy-7,15,paper,'center',w-49)
  species.forEach(k=>p.star(l+w/2+17+(k-2)*18,cy+10,6,bonded(v,k)?gold:'#8292bb'))
}

function token(p:Paint,k:number,x:number,y:number,r:number){
  const col=dyes[k]
  if(!k){
    const c=p.c
    c.beginPath();c.moveTo(x-r*.7,y+r*.7);c.quadraticCurveTo(x-r,y-r*.58,x+r*.93,y-r*.9)
    c.quadraticCurveTo(x+r*.7,y+r,x-r*.7,y+r*.7);c.fillStyle=col;c.fill()
    p.line([x-r*.89,y+r*.94,x+r*.47,y-r*.41],sky,r*.14)
  }else if(k===1){
    for(let a=0;a<5;a++)p.circle(x+r*.62*Math.sin(a*tau/5),y-r*.62*Math.cos(a*tau/5),r*.42,col)
    p.circle(x,y,r*.32,paper)
  }else p.star(x,y,r*1.13,col)
}
function creek({p,u,x,y,l,b,t,q,h}:Scene){
  const n=h.steps.length,at=h.options[0],next=h.order.indexOf(at),yy=y+141
  p.c.save();p.c.beginPath();p.c.rect(l+1,y+2,b-2,301);p.c.clip()
  p.box(l,y+100,b,118,0,p.grad(y+100,118,'#19667821','#155371c5','#0b2948e5'))
  for(let j=0;j<10;j++){
    const X=l+((j*89+t*17)%b)
    crestWave(p,X,yy-19+j%3*26,29+j%5*5,t+j)
  }
  p.c.restore()
  const X=(j:number)=>l+b*(.266+.296*j)
  for(let j=0;j<3;j++){
    const k=h.order[j],a=X(j),placed=j<n,active=j===next,R=placed?25:23
    const Y=yy+(j===1?-7:5)
    if(active)glow(p,a,Y,49,dyes[k])
    if(placed){
      p.box(a-28,Y-9,56,36,14,'#305768','#84fff8',1.5)
      p.box(a-28,Y-18,56,33,15,'#b1ebce','#fffbc2',1.5)
    }else{
      ring(p,a,Y,R+2,active?gold:'#a2e1ee',active?3:1,.85)
      if(active)ring(p,a,Y,31+2*Math.sin(t*3),gold,1.7,.85)
    }
    p.circle(a,Y,18,placed?'#135054':active?deep:'#00192f90')
    token(p,k,a,Y,13)
    if(active){
      p.line([a-7,Y-38,a,Y-32,a+7,Y-38],gold,3)
      if(u.missed)flare(p,a+20,Y-16,6,white)
    }
  }
  const prev=n?X(n-1):l+32,from=n>1?X(n-2):l+32
  const px=prev-(prev-from)*(1-q)
  portrait(p,1,px,yy-51-13*Math.sin(q*Math.PI),n?73:65,t)
  if(h.ready){
    for(let j=0;j<3;j++)flare(p,X(j)+19,yy-15,6,gold)
    p.icon('heart',px-27,yy-77,20,'#ff86a1')
    return
  }
  const goal=l+b-26
  for(const d of [-1,1])p.circle(goal+d*5,y+77,6,'#ff6889',white,1)
  token(p,0,goal,y+66,7)
  for(let k=0;k<3;k++){
    const a=l+b*(k+.5)/3,used=h.steps.includes(String(k))
    const Y=y+262+(used?0:p.button('wildStep-'+k,['叶子','花朵','星星'][k],a-34,y+227,68,70))
    const hint=!!u.missed&&k===at
    if(hint){
      glow(p,a,Y,50,dyes[k],.96)
      const tx=X(next)
      p.line([a,Y-31,a,y+207,tx,y+207,tx,yy+33],gold,2)
      p.line([tx-5,yy+40,tx,yy+33,tx+5,yy+40],gold,2)
    }
    medallion(p,a,Y,29,hint)
    if(used)p.icon('check',a,Y,24,mint)
    else token(p,k,a,Y,17)
  }
  p.text('补好踏石',x,y+329,18,paper)
}

function moon({p,x,y,l,b,t,q,h}:Scene){
  const xx=[x-b*.21,x-b*.21,x+b*.21],yy=[y+99,y+234,y+234]
  const start=l+24,X=xx[2],Y=yy[0]
  portrait(p,2,X,Y-16,87,t)
  const light=(pts:number[],on:boolean)=>{
    p.line(pts,deep,16);p.line(pts,on?'#2fc7cc':'#537895',10)
    p.line(pts,on?paper:'#173450',5)
    if(on){
      const r=t%1
      flare(p,pts[0]*(1-r)+pts[2]*r,pts[1]*(1-r)+pts[3]*r,5,mint)
    }
  }
  const [a,d,e]=h.turns
  light([start,Y,xx[0]-19,Y],true)
  light([xx[0],Y+19,xx[0],yy[1]-19],!a)
  light([xx[0]+19,yy[1],X-19,yy[1]],!a&&!d)
  light([X,yy[1]-19,X,Y+24],!a&&!d&&!e)
  glow(p,start,Y,43,gold,.85);p.circle(start,Y,15,paper,gold,2);p.circle(start+5,Y-5,12,'#4d6298')
  if(h.ready)glow(p,X,Y+16,43,gold,.95)
  pearl(p,X,Y+16,14,h.ready)
  for(let k=0;k<3;k++){
    const left=h.turns[k],active=k===h.options[0],fixed=!left
    const pressed=fixed?0:p.button('wildStep-'+k,'转动弯管 '+(k+1),xx[k]-34,yy[k]-34,68,68)
    const cx=xx[k],cy=yy[k]+pressed
    if(active)glow(p,cx,cy,47,gold)
    p.circle(cx,cy,34,deep,fixed?mint:active?gold:'#acbbdb',2)
    p.circle(cx,cy,27,p.grad(cy-27,54,'#21446f',deep),fixed?mint:'#89b2e4')
    const angle=(sockets[k]-left-(h.steps.at(-1)===String(k)?(1-q)**3:0))*Math.PI/2,c=p.c
    c.save();c.translate(cx,cy);c.rotate(angle)
    for(const [col,width] of [[deep,19],[fixed?mint:'#aac4ee',14],[fixed&&(h.ready||k<h.options[0])?paper:'#254b6f',7]] as const){
      c.beginPath();c.moveTo(0,-34);c.lineTo(0,-17);c.quadraticCurveTo(0,0,17,0);c.lineTo(34,0)
      c.strokeStyle=col;c.lineWidth=width;c.lineCap='round';c.stroke()
    }
    c.restore()
    if(!fixed){
      ring(p,cx,cy,39,gold,2.6,1,-.86,1.45)
      p.line([cx+32,cy+12,cx+32,cy+23,cx+43,cy+20],gold,2.7)
    }else{
      p.circle(cx+23,cy-25,11,ink,mint);p.icon('check',cx+23,cy-25,15,mint)
    }
  }
  if(!h.ready)p.text('转动弯管，接通月光',x,y+329,17,paper)
}

function tangles({p,u,x,y,l,b,t,h}:Scene){
  portrait(p,3,x,y+130,Math.min(196,b*.66),t)
  const knots=h.order.slice(h.steps.length),front=knots[0]
  for(const k of [...knots].reverse()){
    const peak=k===front,xx=l+b*(k+.5)/3
    const X=x+(1-k)*b*.38,yy=y+249,col=dyes[k]
    // Full-width dark outlines break the lower rope at every crossing.
    const pts=[X,y+48,x+(k-1)*-b*.16,y+85,x+(k-1)*b*.07,y+164,xx,yy]
    p.line(pts,deep,20);p.line(pts,'#6c4456',15);p.line(pts,col,11)
    for(let r=0;r<3;r++){
      const a=pts[r*2],A=pts[r*2+2],v=pts[r*2+1],V=pts[r*2+3]
      const count=Math.ceil(Math.hypot(A-a,V-v)/12)
      for(let m=0;m<count;m++){
        const d=(m+.4)/count,px=a*(1-d)+A*d,py=v*(1-d)+V*d
        p.line([px-4,py+2,px+4,py-2],'#45345794',2.2)
      }
      if(peak){
        const d=(t*1.6+3-r)%3
        if(d<1)flare(p,a*(1-d)+A*d,v*(1-d)+V*d,5,white)
      }
    }
    const Y=yy+p.button('wildStep-'+k,'松开绳结 '+(k+1),xx-34,yy-35,68,70)
    if(peak){
      glow(p,xx,Y,50,col,.82)
      if(u.missed)corona(p,xx,Y,33,t,gold,true)
    }
    medallion(p,xx,Y,26,peak&&!!u.missed)
    token(p,k,xx,Y,13)
    if(peak&&u.missed)p.line([xx-8,Y-43,xx,Y-37,xx+8,Y-43],gold,3)
  }
  if(!h.ready)p.text('先解最上面的绳',x,y+329,17,paper)
}

function memory(p:Paint,id:Visitor,photo:{i:number;run:Crossing},x:number,y:number,b:number,t:number){
  const {i,run}=photo,result=board(i,run)!,step=result.helped!,pos=(step-1)*3
  const before=board(i,{...run,log:run.log.slice(0,pos)})!,f=Number(run.log[pos]),j=Number(run.log[pos+1]),tool=readTool(run.log[pos+2])
  const hit=aim(before,f,j,tool),without={...before,friend:undefined},alone=aim(without,f,j,tool)
  const delta=hit.damage.map((n,k)=>n-alone.damage[k])
  const a=fire(without,f,j,tool),z=fire(before,f,j,tool)
  const phase=(Math.sin(t*2)+1)*.5
  portrait(p,id,x,y+101,116,t)
  for(let k=0;k<3;k++){
    const on=k<stars(result)
    p.star(x+(k-1)*24,y+171,10,on?gold:'#637c95')
    const X=x+b*(k-1)*.29,Y=y+214
    if(id===1){
      if(k>=z.hearts)continue
      if(k>=a.hearts){glow(p,X,Y,30,mint);artPart(p,'shield',X,Y,57)}
      p.icon('heart',X,Y,29,'#ff838b')
    }else if(before.left[k]){
      if(delta[k])glow(p,X,Y,33+phase*7,mint,.92)
      crystal(p,X,Y,21,affinity(before,k))
      if(k===j&&id===2)pearl(p,X+15,Y-15,10)
      if(delta[k]){
        p.box(X-19,Y+15,38,21,10,sky,mint)
        p.text('+'+delta[k],X,Y+26,15,mint)
      }
    }else p.icon('check',X,Y,24,mint)
  }
  const extra=id===2&&tool===20?'逐珠 · ':''
  p.text(extra+deeds[id-1],x,y+273,18,gold,'center',b-8,800,ink)
  p.text(havens[i]+'   第 '+step+' 招',x,y+329,16,paper)
  p.heading=visitors[id-1]+'首次立功，'+havens[i]+'第 '+step+' 招，'+extra+deeds[id-1]
}
function saved(p:Paint,u:Frame,id:Visitor,x:number,y:number,b:number,t:number,q:number){
  const v=u.model.homeward,w=v.wild!,site=w.sites[id]!,photo=site.photo,active=w.active===id
  const watching=u.wildPhoto&&photo
  if(watching)memory(p,id,watching,x,y,b,t)
  else{
    const Y=y+237
    portrait(p,id,x,y+129,171,t)
    if(q<1)spray(p,x,y+118,91,q,gold)
    p.box(x-114,Y-18,228,40,17,'#021635ef',hues[id-1],1.4)
    if(id===1){p.icon('heart',x-90,Y+2,25,'#ff7384');artPart(p,'shield',x-81,Y+7,24)}
    else if(id===2)pearl(p,x-88,Y+2,14)
    else crystal(p,x-88,Y+2,15,2)
    p.icon('go',x-59,Y+2,18,paper)
    if(id===1)p.icon('heart',x-35,Y+2,22,'#ff8c9b')
    else crestWave(p,x-34,Y+6,33,t)
    p.text(deeds[id-1]+' ×1',x+44,Y+2,16,paper)
    p.text(active?'下一场同行':'留在岸边',x,y+284,16,active?gold:white,'center',b-8,800,ink)
    if(photo){
      p.text('首次立功  ·  '+havens[photo.i],x,y+329,16,gold)
    }else{
      const i=id===2?0:id===3?2:1
      artPart(p,'boat',x-69,y+327,34)
      p.icon('go',x-40,y+329,18,paper)
      p.text(havens[i],x+16,y+329,16,paper)
      p.icon('go',x+71,y+329,17,mint)
      p.star(x+96,y+329,10,gold)
    }
  }
  const w1=photo?b*.48:b
  p.pill(active?'wildStay':'wildBoard',active?'留在岸边':w.active?'换上船':'带上船',x-b/2,y+355,w1,48,!active,17)
  if(photo)p.pill('wildPhoto',watching?'看伙伴':'看留影',x-b/2+w1+7,y+355,b-w1-7,48,!!active,16)
}

export function refuge(p:Paint,u:Frame,width:number,height:number){
  const W=Math.min(466,width-12),x=width/2,top=(height-536)/2,l=x-W/2+15,b=W-30,y=top+117
  const m=u.model,v=m.homeward,id=isVisitor(u.tab)?u.tab:1,site=v.wild?.sites[id],h=habitat(id,m.lap,site?.path??'')
  const open=unlocked(v,m.total,id),t=u.reduced?0:p.time,q=u.reduced?1:unit((Date.now()-(u.demoAt??0))/390)
  const col=hues[id-1],n=species.filter(k=>bonded(v,k)).length,c=p.c
  const label=!open?id===1?'4-1':id===2?havens[4]:havens[10]:h.ready?visitors[id-1]:places[id-1]
  p.heading='星野寻访 '+n+'/3，'+label
  panel(p,x-W/2,top,W,536)
  p.text('星野寻访   '+n+' / 3',x-8,top+28,20,gold)
  const cy=top+29+p.button('close','返回',l+b-40,top+6,46,46)
  medallion(p,l+b-17,cy,17,false);p.icon('exit',l+b-17,cy,18)
  const bw=(b-12)/3
  const complete=species.every(k=>v.wild?.sites[k]?.photo)
  for(const k of species){
    const own=bonded(v,k),active=v.wild?.active===k,lit=k===id,ready=unlocked(v,m.total,k)
    const a=l+(k-1)*(bw+6),Y=top+56+p.button('wildTab-'+k,places[k-1]+(own?' '+visitors[k-1]:'')+(active?' 同行':''),a,top+56,bw,55)
    tablet(p,a,Y,bw,55,lit?'#605276':'#23486a',lit?'#2f3f67':sky,lit?gold:own?mint:'#53718a',lit)
    portrait(p,k,a+bw*.42,Y+27,48,t,!ready)
    const r=a+bw-15
    if(v.wild?.sites[k]?.photo){p.star(r,Y+16,9,gold);if(complete)flare(p,r+5,Y+11,4,gold)}
    else if(!ready)p.icon('lock',r,Y+27,18,paper)
    else if(own)p.icon('heart',r,Y+16,16,'#ff9995')
    else flare(p,r,Y+25,6,gold)
    if(active)artPart(p,'boat',r-1,Y+38,25)
  }
  p.box(l,y,b,306,17,deep,col,2)
  c.save();c.clip()
  const index=[0,1,3][id-1]
  c.drawImage(p.images.scenes,2+768*(index%2),2+512*Math.floor(index/2),764,508,x-234,y,468,306)
  p.box(l,y,b,306,0,p.grad(y,306,'#021939d8',id===2?'#272258a8':'#052b485c','#0020438c','#001737ea'))
  for(let k=0;k<16;k++){
    const X=l+(k*79+Math.sin(t+k)*6)%b,Y=y+290-(k*19+t*11)%275
    p.circle(X,Y,k%3===0?2:1,col+'b6')
  }
  if(open&&(h.caught||h.ready&&id===3)){
    glow(p,x,y+133,134,col,.65)
    corona(p,x,y+127,h.caught?91:82,t,col)
  }
  c.restore()
  p.text(!open?places[id-1]:label,x,y+23,18,paper,'center',b-10,800,ink)
  if(!open){
    portrait(p,id,x,y+123,158,0,true)
    p.icon('lock',x,y+135,39,gold)
    p.box(x-99,y+224,198,46,18,deep,gold)
    artPart(p,'boat',x-73,y+247,39);p.icon('go',x-43,y+247,15,gold)
    p.text(label,x+27,y+247,18,paper)
    p.text('救援后相遇',x,y+329,16,paper)
  }else if(h.caught){
    saved(p,u,id,x,y,b,t,q)
    return
  }else if(h.ready){
    const scene={p,u,x,y,l,b,t,q,h}
    if(id===1)creek(scene)
    else if(id===2)moon(scene)
    else portrait(p,3,x,y+129-21*Math.sin(q*Math.PI),177,t)
    if(q<1)spray(p,id===1?l+b*.84:id===2?x+b*.21:x,y+107,72,q,col)
    const py=y+(id===2?164:247),Y=py+p.button('wildTouch','碰爪，和'+label+'结伴',x-42,py-42,84,86)
    glow(p,x,Y,50,gold,.84)
    medallion(p,x,Y,29,true);paw(p,x,Y,18,gold)
    flare(p,x+21,Y-19,6,white)
    p.text('碰爪',x,y+329,18,gold)
  }else{
    const scene={p,u,x,y,l,b,t,q,h}
    if(id===1)creek(scene)
    else if(id===2)moon(scene)
    else tangles(scene)
    if(u.missed){
      const k=Number(u.missed.at(-1)),X=l+(k+.5)*b/3,Y=y+(id===1?262:249),a=unit((Date.now()-(u.lastMiss??0))/480)
      if(a<1&&!u.reduced)ring(p,X,Y,30+4*Math.sin(a*8),paper,2)
    }
  }
  p.pill('back','返回',l,y+355,b,48,false,16)
}
