import {lifeline} from './fogling.ts'
import {cable,cut} from './rescueArt.ts'
import {finger} from './pictures.ts'
import {artPart} from './atelier.ts'
import {emblem} from './emblem.ts'
import {age,corona,glow,elementLight,stream,spray,whirl} from './shine.ts'
import {braid,crestWave} from './rigging.ts'
import {greetings,drills} from '../domain/companions.ts'
import {person,type Frame} from './model.ts'
import {backdrop} from './harbor.ts'
import {Paint,ink,white,paper,gold,mint,clamp,tau} from './paint.ts'
import {flower,crown,root,crest} from './keepsakes.ts'

const labels:Record<string,string>={shoal:'引来鱼群',ember:'火苗',pot:'茶壶',letter:'信封',post:'邮箱',lamp:'提灯',ring:'水纹',echo:'回声',nut:'松果',log:'木头',leaf:'嫩叶',dry:'枯叶',wedge:'木楔',rock:'石头',tap:'敲进去',sun:'太阳铃',moon:'月亮铃',fish:'小鱼泡泡',star:'星星泡泡',flower:'递花'}
function bell(p:Paint,x:number,y:number,moon:boolean,t:number){
  p.c.save();p.c.translate(x,y);p.c.rotate(t)
  artPart(p,'bell',6,-6,65)
  p.circle(0,-4,19,'#255188',paper,1.5);crest(p,0,-4,16,moon?'moon':'sun')
  p.c.restore()
}
function choice(p:Paint,u:Frame,id:string,key:string,x:number,y:number,r:number,t:number,next:boolean){
  const bad=u.missed===key
  y+=p.button(id,labels[key],x-r,y-r,2*r,2*r)
  x+=bad?Math.sin(t*24)*3:0
  const air=key==='star'||key==='fish'
  if(next&&u.missed)p.circle(x,y,r+5+Math.sin(t*4)*2,'#ffdc6c54',gold,2)
  p.c.globalAlpha=bad?.55:1
  if(key==='sun'||key==='moon'){
    p.circle(x,y,r,'#154262',bad?'#ff8a79':gold,2)
    bell(p,x,y, key==='moon',Math.sin(t*4)*.06)
  }else{
    p.circle(x,y+3,r,'#06243c')
    p.circle(x,y,r,p.grad(y-r,r*2,...(air?['#39b3d6','#136793','#61dbe6']:['#387e90','#0b404f'])),bad?'#ff8a79':air?mint:gold,2.5)
    p.circle(x-r*.47,y-r*.56,4,'#e2ffffba')
    crest(p,x,y,r*.62,key)
  }
  p.c.globalAlpha=1
}
function skiff(p:Paint,x:number,y:number,lift:number,t:number){
  p.c.save();p.c.translate(x,y+Math.sin(t*3)*2);p.c.rotate(-.25*(1-lift))
  artPart(p,'boat',0,-17,76)
  p.line([-27,15,-12,18,11,17,26,16],'#adfff3',1.6)
  p.c.restore()
}
function handRail(p:Paint,x:number,y:number,t:number){
  for(let i=0;i<5;i++)p.circle(x+i*14,y,2+((i+t*3)%5),i===4?white:gold)
  p.icon('go',x+77,y,25,gold)
}
function tug(p:Paint,u:Frame,x:number,y:number,b:number,h:number,t:number,now:number){
  const done=!!u.demo,left=x-b*.29,right=x+b*.29
  const tight=h<=400,sy=y+h*(tight?.49:.36),by=y+h*.7
  p.sprite(12,x,sy,b*(tight?.32:.40))
  root(p,x-b*.11,sy-11,22)
  braid(p,x-b*.11,sy-2,right,by-31,14,true,t)
  const lift=done?(u.reduced?1:clamp((now-u.lastMiss!)/400,0,1)):u.dragX===undefined?0:clamp((u.dragX-left)/(right-left),0,1)
  const bx=left+(right-left)*lift
  if(lift>0)glow(p,bx,by,57,gold,.77)
  if(done&&!u.reduced)spray(p,right,by,68,(now-u.lastMiss!)/740,mint)
  for(let j=-1;j<=1;j++)p.line([right+18*j,by-35,right+18*j,by+35],'#84472e',13)
  p.line([right-28,by+23,right+28,by+23],gold,7)
  root(p,right,by-28,28)
  if(!done){
    braid(p,bx,by-4,right,by-30,16*(1-lift),lift>.6,t)
    handRail(p,x-37,by,t)
    p.button('pullHome','把漂船拉回榕根',left-46,by-51,92,92)
    p.button('pullRoot','榕根托船',right-40,by-54,80,90)
    p.circle(bx,by-9,43+Math.sin(t*4)*2,'#ffcd5025',gold,2)
  }
  if(lift>0)p.line([right,by-30,bx,by-4],'#ffdfa0',5)
  skiff(p,bx,by,lift,t)
  if(done){
    p.icon('check',right,by-72,24,mint)
    p.pill('againRoot','再试一次',x-114,y+h-55,108,48)
    p.pill('back','完成',x+5,y+h-55,108,48,true)
  }
}
function blossom(p:Paint,u:Frame,x:number,y:number,b:number,h:number,t:number,now:number){
  const m=u.model,collected=m.pets.crown,owns=m.roster.some(a=>a.id==='F04')
  const tight=h<=400,by=y+h*(tight?(!collected&&!u.demo?.66:.58):.57)
  for(let i=0;i<21;i++){
    const j=(t*.09+i*.41)%1
    flower(p,x+b*(.44*Math.sin(i*2.2+t*.45)),y+h*(tight?.19+j*.64:.04+j*.77),3+i%4)
  }
  if(!collected&&!u.demo){
    crown(p,x,y+h*.35,h<=400?81:131)
    for(let i=0;i<3;i++){
      const xx=x+(i-1)*b*.326,rare=i===m.pets.at%3
      const sz=b*.30,yy=by+Math.sin(t*3+i*1.8)*5
      if(rare&&u.missed)p.circle(xx,yy-sz*.43,sz*.54,'#fff49d4d',gold,2)
      p.sprite(4,xx,yy,sz)
      if(rare)crown(p,xx,yy,sz)
      if(u.missed==='peek-'+i)p.icon('heart',xx,yy-sz-12,23,'#ff93b2')
      p.button('peek-'+i,rare?'花冠苔帽蟹':'苔帽蟹',xx-b*.155,by-sz-9,b*.31,sz+27)
      for(let j=-2;j<=2;j++){
        const cx=xx+j*sz*.18
        p.circle(cx,by+12+4*Math.cos(j*2),sz*.175,j%2?'#167265':'#2e9381','#55b386')
        if(j%2)flower(p,cx,by+7,sz*.09,j===1)
      }
    }
    return
  }
  const wave=!!u.lastMiss&&now-u.lastMiss<1600,sz=Math.min(b*.61,h*(tight?.39:.44))
  const bottom=by+(u.reduced?0:Math.sin(t*3)*(wave?8:3))
  corona(p,x,by-sz*.39,sz*.596,t,'#fff1a8',true)
  if(wave&&!u.reduced)spray(p,x,by-sz*.56,sz*.72,(now-(u.lastMiss??0))/930,'#ff9ed1')
  const sway=wave&&!u.reduced?Math.sin(t*13)*.095:0
  p.c.save();p.c.translate(x,bottom);p.c.rotate(sway)
  p.sprite(4,0,0,sz)
  if(!collected||collected==='worn'||!owns)crown(p,0,0,sz)
  p.c.restore()
  if(!collected){
    p.icon('heart',x,by+22,25,'#ff89a9')
    choice(p,u,'offer','flower',x,y+h*.81,43,t,true)
  }else{
    p.button('waveCrab','招手',x-sz*.5,by-sz,sz,sz+16)
    const dx=x+sz*.43,dy=by-sz*.5
    if(wave){
      p.icon('heart',dx,dy-34,29,'#ff7ea3')
      for(let j=0;j<3;j++)p.line([dx+5,dy+j*10,dx+16+Math.sin(t*8)*4,dy+j*12-4],gold,3)
    }else p.star(dx,dy,10+Math.sin(t*4)*2,gold)
    const top=y+h-111
    p.pill('waveCrabAgain','招手',x-117,top,109,48)
    if(owns)p.pill(collected==='worn'?'storeCrown':'wearCrown',collected==='worn'?'摘下':'戴上',x+8,top,109,48,true)
    else p.text('已收藏',x+60,top+24,17,mint)
    p.pill('back','收好',x-117,top+59,234,48,true)
  }
}
function rehearsal(p:Paint,u:Frame,id:string,x:number,y:number,b:number,h:number,t:number){
  const m=u.model,hero=person(id),moves=['light','guard','burst'],path=drills[id]
  const done=!!m.pets.memories[id]
  const i=done?path.length:Number(m.pets.drill===id),r=Math.min(46,b*.14,h*.085)
  const rowY=y+h*.13,base=y+h*.6,size=Math.min(b*.49,h*.34),dx=x-b*.165
  const right=x+b*.245,cy=base-size*.47,beat=Math.sin(t*4)
  p.box(x-88,rowY-32,176,64,28,'#12304edb',gold,2)
  path.forEach((k,j)=>{
    const xx=x+(j-(path.length-1)/2)*70
    p.circle(xx,rowY,25,ink,j===i?gold:mint,j===i?3:1)
    if(j<i)p.icon('check',xx,rowY,29,mint)
    else emblem(p,id,moves.indexOf(k),xx,rowY+20,41)
    if(j)p.icon('go',x,rowY,15,white)
  })
  p.box(x-b*.45,base-4,b*.9,17,8,'#a4642f',gold,2)
  const py=base-3+beat*3
  glow(p,dx,py-size*.5,size*.77,elementLight(hero.element),.64)
  if(done)corona(p,dx,py-size*.5,size*.56,t,gold)
  p.sprite(id==='F04'?4:hero.index,dx,py,size,false,!['F01','F02'].includes(id))
  if(id==='F04'&&m.pets.crown==='worn')crown(p,dx,py,size)
  if(done){
    if(id==='F02'){
      p.circle(right,cy,51,'#65f4ff50',mint,3)
      skiff(p,right,cy+17,1,t);p.icon('heart',right,cy-54+beat*3,27,'#ff7b93')
      p.box(right-32,cy+45,64,9,4,mint,white)
    }else if(id==='F04'){
      p.sprite(1,right,cy+27+beat*3,72,true)
      crest(p,right,base-18,17,'wedge')
    }else{
      for(let j=0;j<4;j++){
        const a=t*1.7+j*1.57
        crest(p,right+Math.cos(a)*31,cy+Math.sin(a)*31,16,id==='F03'?'sun':'leaf')
      }
    }
    for(let j=0;j<9;j++)p.star(x+b*.39*Math.cos(j*2.6),cy+Math.sin(t+j*3)*size*.56,4+j%4,gold)
    p.circle(right,cy+2,18,'#086456',mint,2)
    p.icon('check',right,cy+2,23,paper)
    const by=y+h*.785
    if(m.forms>1){
      p.pill('back','返回',x-127,by,104,56)
      p.pill('evolve-'+id,'进化',x-12,by,140,56,true,19)
      p.sprite(person(id,2).index,x+101,by+48,42)
    }else p.pill('back','完成',x-99,by,198,56,true)
    return
  }
  if(id==='F04'){
    p.line([right-53,base-26,right-35,cy-4,right-48,cy-22,right-20,cy-20,right+12,cy+7,right+43,base-14],'#36b6ed',1,true)
    p.line([right-49,cy-21,right-20,cy-20,right+12,cy+7,right+43,base-14],paper,4)
    crest(p,right-49,base-19+beat*4,17,'wedge')
  }else if(id==='F02'){
    skiff(p,right,cy+34,0,t);p.icon('heart',right,cy-43,29,'#ff6c89')
    p.box(right-31,cy-22,62,8,4,ink,white)
    p.box(right-30,cy-21,16,6,3,'#ff625a')
  }else{
    for(let j=0;j<5;j++)p.circle(right+Math.sin(j*5)*18,cy+Math.cos(j*5)*18,32+beat*2,'#4c4879d0')
    if(i&&id==='F03')for(let j=-1;j<=1;j++)p.star(right+j*24,cy+beat*5,19,gold)
    else {
      crest(p,right,cy,22,id==='F01'?'leaf':'sun')
      if(i)p.line([right-34,cy+33,right+33,cy-27],white,5)
    }
  }
  moves.forEach((k,j)=>{
    const cx=x+(j-1)*b*.325,glow=path[i]===k,bad=u.missed===k
    const at=y+h*.808+p.button('pet-'+k,['轻击','挡浪','大招'][j],cx-r,y+h*.808-r,2*r,2*r)
    if(glow)p.circle(cx,at,r+5+beat*2,'#ffde7080',gold,2)
    p.circle(cx,at,r,glow?'#166565':'#10394e',bad?'#f98d89':glow?paper:'#78b8c2',2)
    p.c.globalAlpha=bad?.42:1;emblem(p,id,j,cx,at+r*.68,r*1.37);p.c.globalAlpha=1
  })
}
// Each reunion plays the original encounter, then shows the family on duty.
// This never invokes the study, badge or growth commands.
function reunionWork(p:Paint,u:Frame,id:string,x:number,y:number,b:number,h:number,t:number){
  const left=x-b*.2,right=x+b*.21,base=y+h*.59
  const a=u.model.roster.find(q=>q.id===id)!,size=Math.min(h*.33,b*.42)
  const k=u.reduced?1:clamp((Date.now()-(u.demoAt??0))/840,0,1)
  const sway=Math.sin(t*3)*4
  corona(p,left,base-size*.5,size*.56,t,elementLight(a.element))
  if(k<1)stream(p,right,base-size*.38,left,base-size*.49,k,size*.34,'#ffabc5')
  p.sprite(a.index===1?4:a.index,left,base+sway,size,false,true)
  if(id==='F04'&&u.model.pets.crown==='worn')crown(p,left,base+sway,size)
  p.icon('heart',left+size*.38,base-size*.85+sway,32,'#ff7c8a')
  const cy=base-size*.44
  if(id==='F01'||id==='F02'){
    skiff(p,right,cy+44-30*k,k,t)
    for(let j=0;j<3;j++){
      const dx=(t*.55+j*.34)%1
      if(id==='F01')crest(p,x+dx*b*.33,cy-44+Math.sin(j*2)*21,11,'leaf')
      else p.circle(right,cy+21,38+dx*26,'#66dcec18',mint,2)
    }
  }else if(id==='F03')bell(p,right,cy,false,sway*.08)
  else if(id==='F04'){
    for(let j=0;j<5;j++){
      const px=x+5+j*b*.086,py=cy+33-Math.sin(j*.785)*31*k
      p.box(px-13,py,26,22,5,'#af642f',gold,2)
      p.circle(px,py+7,3,paper)
    }
    root(p,right,cy-18,27)
  }else if(id==='F05'){
    crest(p,right,cy-26,29,'moon')
    crest(p,x+(right-x)*k,cy+31+sway,32,'shoal')
    p.line([right-34,cy+11,right+34,cy+11],mint,3)
  }else if(id==='F06'){
    crest(p,right,cy+12,45,'pot')
    for(let j=0;j<4;j++)p.circle(right-26+sway,cy-17-12*j,6+j,'#ffffff8c')
  }else if(id==='F07'){
    crest(p,right,cy,42,'post')
    crest(p,x+(right-x)*k,cy-13-24*Math.sin(k*3.14),20,'letter')
  }else if(id==='F08'){
    p.circle(right,cy,47+sway*2,'#fff09b55',gold,2)
    crest(p,right,cy,36,'lamp')
  }else if(id==='F09'){
    for(let j=0;j<4;j++){
      const px=x+b*.11*(j+.35),py=cy+Math.cos(j*2)*30
      if(j)p.line([px-b*.11,cy+Math.cos((j-1)*2)*30,px,py],mint,2)
      p.star(px,py,10+Math.sin(t*3+j)*3,gold)
    }
  }else{
    p.line([right,cy+57,right,cy-17],'#c58639',10)
    for(let j=0;j<3;j++){
      const r=(38-j*5)*k,py=cy+32-j*25
      p.line([right-r,py,right,py-42*k,right+r,py],j===1?'#1e966d':'#78d981',0,true)
    }
    crest(p,right,cy+60,15,'nut')
  }
  const index=Number(id.slice(1))-1
  p.text(['升起风帆','听潮引航','摇铃报时','架起树根桥','校正航标','烧一壶茶','送回家书','点灯巡夜','画出星图','种下松树'][index],x,y+h*.18,25,paper,'center',b,800,ink)
  p.pill('playMemory','再玩',x-120,y+h*.81,111,53)
  p.pill('back','回图鉴',x+9,y+h*.81,111,53,true)
}
export function encounter(p:Paint,u:Frame,w:number,h:number,now:number){
  const m=u.model,meet=m.meeting,visit=u.panel==='rehearsal',rare=u.panel==='flowers',gift=u.panel==='roots'
  const memory=u.panel==='reunion'
  const id=gift||rare?'F04':visit||memory?u.focus:meet!.id
  const t=u.reduced?0:now/1000
  const landscape=h<530
  const x=landscape&&!gift&&!rare?w*.255:w/2,H=landscape?Math.min(h,400):Math.min(h-70,650),y=landscape?(h-H)/2:(h-H)/2+25,b=landscape?gift||rare?Math.min(h*.98,414):Math.min(412,w*.46):Math.min(w-20,H*.68,414)
  const stage=memory?[0,1,6,2,4,7,5,10,9,8][Number(id.slice(1))-1]:visit?0:gift?3:rare?1:m.story.scene
  backdrop(p,!memory&&!rare&&!gift&&!visit&&m.stage.node==='1-1'?-2:stage,w,h,.54)
  p.box(0,0,w,h,0,p.grad(0,h,'#061e38d9','#09243e38','#082a459d','#052338fa'))
  p.buttons=[]
  p.heading=gift?'巨蟹的榕根':rare?'花冠苔帽蟹':person(id).name
  const bar=landscape?32:y-21
  p.circle(x,bar,10,'#1c4560')
  p.box(x-96,bar-20,192,40,19,'#082940e8',gold,1.5)
  p.text(gift?'巨蟹的榕根':rare&&!m.pets.crown?'花丛里…':p.heading,x,bar,21,paper)
  const dx=Math.max(34,x-b*.46)
  p.circle(dx,bar,23,'#113651',paper,1.5)
  p.icon('back',dx,bar,25)
  p.button(memory||visit&&!m.pets.memories[id]?'back':visit||rare||gift?'close':'leavePet','返回',dx-24,bar-24,48,48)
  if(gift)return tug(p,u,x,y,b,H,t,now)
  if(rare)return blossom(p,u,x,y,b,H,t,now)
  if(visit)return rehearsal(p,u,id,x,y,b,H,t)
  if(!memory&&m.reef?.hunt&&meet){
    const cast=meet.step===1,dx=landscape?w*.742:w*.5
    const cy=y+H*(landscape?.56:.375),r=Math.min(landscape?w*.17:b*.312,H*(landscape?.292:.194))
    const pulse=Math.sin(t*3.5)
    const enter=age(u,'befriend',460,now)
    const shift=cast?1-enter:0,xx=x+shift*(dx-x),yy=cy+shift*(y+H*(landscape?.55:.79)-cy)-r*.4*Math.sin(enter*Math.PI)
    glow(p,x,cy,r*1.68,'#74f0ef',.46)
    corona(p,x,cy,r*1.2,t,gold,true)
    const bob=pulse*3
    if(cast){
      const anchor=y+H*(landscape?.55:.79),endX=landscape?dx-56:dx-43,endY=anchor-6
      const s=(Math.max(0,enter-.62)/.38)**2
      cable(p,xx,yy+r*.36,endX,endY,Math.min(22,r*.25)*enter,t,.88,true)
      if(s<1){
        p.c.save();p.c.globalAlpha*=1-s
        cut(p,'caught',x,cy+bob,r*1.84)
        lifeline(p,xx,yy,r*(.66+.34*enter),t)
        p.c.restore()
      }
      p.c.save();p.c.globalAlpha*=s
      cut(p,'aboard',x,cy+bob,r*(1.95+.12*Math.sin(s*Math.PI)))
      p.c.restore()
      p.button('pet-cast','收网，接苔帽蟹上船',x-r,cy-r,2*r,2*r)
      p.icon('heart',x+r*.61,cy-r*.68,r*.38,'#ff7791')
      if(enter>.68)finger(p,x+r*.33,cy+r*.25,t)
    }else{
      cut(p,'caught',x,cy+bob,r*1.84)
      p.circle(x+r*.68,cy-r*.72,28,ink,paper,2)
      lifeline(p,x+r*.68,cy-r*.72,20,t)
    }
    const bx=dx,by=y+H*(landscape?.55:.79),s=Math.max(25,Math.min(47,r*.52,landscape?w*.054:b*.119))
    if(cast){
      const width=Math.min(landscape?w*.416:b*.76,260)
      const ty=by-31+p.button('haulPet','收网，苔帽蟹上船',bx-width/2,by-31,width,62)
      p.box(bx-width/2,ty,width,62,22,p.grad(ty,62,'#fff7c1',gold,'#e69a41'),paper,2)
      p.icon('ship',bx-44,ty+31,31,ink)
      p.text('收网',bx+18,ty+31,23,ink)
    }else{
      const span=Math.max(s*2+5,Math.min(landscape?w*.122:b*.29,s*2.55))
      for(const [j,k] of ['rock','ring','leaf'].entries()){
        const cx=bx+span*(j-1)
        if(k!=='ring')choice(p,u,'pet-'+k,k,cx,by,s,t,false)
        else {
          const oy=by+p.button('pet-ring','抛救生圈',cx-s,by-s,s*2,s*2)
          glow(p,cx,oy,s*1.38,gold,.51)
          p.circle(cx,oy,s,'#12526d',mint,2)
          lifeline(p,cx,oy,s*.75,t)
          if(u.missed)finger(p,cx+11,oy+13,t)
        }
      }
    }
    for(let j=0;j<2;j++){
      const cx=dx-16+j*32
      if(!j&&cast)p.icon('heart',cx,y+H*.944,20,'#ff8c9c')
      else p.circle(cx,y+H*.944,6,j===Number(cast)?gold:'#94bac4')
    }
    return
  }
  const steps=greetings[id],i=memory?u.reunionStep??0:meet!.step,key=steps[i]
  if(memory&&i>=steps.length)return reunionWork(p,u,id,x,y,b,H,t)
  const later=!drills[id]
  const bells=id==='F03',crab=id==='F04',mouse=id==='F01'
  const cy=landscape?h/2:y+H*.123
  const a=person(id)
  const floor=landscape?y+H*.84:y+H*.598,sz=Math.min(b*(.49+i*.056),H*(landscape?.48:.35))
  const xx=x+(i?0:b*.058),yy=floor-8+Math.sin(t*3)*3
  const color=i?'#ffb287':elementLight(a.element)
  corona(p,xx,yy-sz*.45,sz*.57,t,color,crab||later)
  const entered=age(u,'befriend',850,now)
  if(entered<1){
    if(i)stream(p,x,cy+25,xx,yy-sz*.53,clamp(entered*1.82,0,1),0,'#ff9dbc',2)
    else whirl(p,xx,yy-sz*.45,sz*.6,entered*3,color,1-entered)
    spray(p,xx,yy-sz*.47,sz*.76,entered,color)
  }
  if(!crab)p.box(x-b*.37,floor-20,b*.74,32,15,'#023343ab')
  p.sprite(crab?4:a.index,xx,yy,sz,false,mouse)
  if(i)p.icon('heart',xx+sz*.45,yy-sz*.7,29,'#ff7087')
  const row=(bells||later?steps:[key])
  if(landscape){
    p.c.save()
    p.c.translate(w*.49,-H*.24)
  }
  p.box(x-(row.length*54+32)/2,cy-31,row.length*54+32,62,29,'#113049e8',paper,2)
  p.line([x-10,cy+29,x,cy+43,x+10,cy+29],paper,1,true)
  row.forEach((symbol,j)=>{
    const cx=x+(j-(row.length-1)/2)*54
    if((later||bells)&&j<i)p.icon('check',cx,cy,26,mint)
    else{
      p.circle(cx,cy,23,bells&&symbol==='moon'?'#255188':'#22526a',(!bells&&!later)||j===i?gold:'#4f8192',(!bells&&!later)||j===i?3:1)
      crest(p,cx,cy,18,symbol)
      if((bells||later)&&j===i)p.star(cx,cy-28,7,white)
    }
  })
  if(landscape)p.c.restore()
  if(crab){
    const c=p.c
    // A diagonal brace makes the matching empty half of the joint visible.
    const f=i?(memory&&u.demoAt&&!u.reduced?clamp((now-u.demoAt)/370,0,1):Math.min(1,entered*2.3)):0
    const settle=1-(1-f)**3
    c.save();c.translate(x,floor-5)
    const scale=Math.min(1,H/560)
    c.scale(scale,scale)
    artPart(p,'board',0,61,216,19)
    p.crop(p.images.dockyard,65,83,88,95,-82,10,34,44)
    artPart(p,'cord',-65,26,42,10)
    c.save();c.beginPath();c.moveTo(23,15);c.lineTo(23,53);c.lineTo(70,53);c.closePath();c.clip()
    p.crop(p.images.dockyard,39,83,119,103,22,12,59,43);c.restore()
    p.line([23,15,23,53,70,53,23,15],'#75421b',2)
    p.circle(32,44,3,gold,'#653613')
    c.save();c.translate(-65,6);c.rotate(.052*(1-settle))
    artPart(p,'board',65,0,215,22);c.restore()
    if(i){
      const travel=1-settle
      crest(p,46.5+44*travel,34+46*travel,27,'wedge')
      if(f<1)spray(p,65,21,34,f,'#ffd779',13)
    }else{
      glow(p,56,25,45,'#ffc341',.38+.15*Math.sin(4*t))
      p.line([23,15,70,15,70,53,23,15],gold,2.5)
      p.star(70,15,5+2*Math.sin(t*4),white)
    }
    c.restore()
  }else if(bells){
    for(let j=0;j<i;j++)p.star(x-22+j*44,floor+21,13,gold)
  }else if(later){
    if(id==='F05')for(let j=0;j<=i*2;j++)crest(p,x-45+(t*43+j*37)%116,floor+19+Math.sin(t*4+j)*8,14,'fish')
    if(id==='F06'){
      crest(p,x,floor+11,25,'pot')
      if(i)for(let j=0;j<3;j++){
        const k=(t*.83+j/3)%1
        p.c.save();p.c.globalAlpha*=1-k
        p.circle(x-22+Math.sin(t*4+j)*4,floor-42*k,4+6*k,'#faf9f9af');p.c.restore()
      }
    }
    if(id==='F07'){
      const f=i?Math.min(1,entered*1.65):0
      crest(p,x+43,floor+9,26,'post')
      crest(p,x-52+f*94,floor+4-17*Math.sin(Math.PI*f),18-9*f,'letter')
    }
    if(id==='F08'){p.circle(x-60,floor,32,'#fff69436',gold,2);crest(p,x-60,floor,20,'lamp')}
    if(id==='F09')for(let j=0;j<=i*2;j++)p.circle(x,floor,12+j*10+Math.sin(t*4)*3,'#71eff615',mint,2)
    if(id==='F10')for(let j=0;j<3;j++)crest(p,x+(j-1)*46,floor+17-(j===i?Math.abs(Math.sin(t*4))*18:0),16,steps[j])
  }else if(!mouse){
    p.circle(x,floor+19,24,'#1f8ab9b0',mint,2)
    crest(p,x,floor+19,16,key)
    if(i)crest(p,x-56,floor+19,16,'fish')
  }
  const props:Record<string,string[]>={F05:['shoal','fish'],F06:['ember','pot'],F07:['post','letter'],F08:['rock','lamp'],F09:['echo','ring'],F10:['nut','log']}
  const opts=later?props[id]:crab?i?['tap']:['rock','wedge']:mouse?['leaf','dry','rock']:bells?['moon','sun']:['star','fish']
  const gap=b/(opts.length===3?3.08:2.34),r=Math.min(51,gap*.429,H*(landscape?.166:.087))
  const by=y+H*(landscape?.68:.825)
  opts.forEach((option,j)=>{
    const cx=x+(landscape?w*.49:0)+gap*(j-(opts.length-1)/2)
    choice(p,u,'pet-'+option,option,cx,by,r,t,key===option)
  })
  for(let j=0;j<steps.length;j++){
    const px=x+(landscape?w*.49:0)+26*(j-(steps.length-1)/2)
    if(j<i)p.icon('heart',px,y+H*.962,19,'#ff8ca2')
    else p.circle(px,y+H*.962,j===i?6:4,j===i?gold:'#92b8bb')
  }
}
