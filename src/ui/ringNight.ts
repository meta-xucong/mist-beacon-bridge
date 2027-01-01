import {detour,mastered,inPhoto,ringId,type Outing,type Water} from '../domain/lanterns.ts'
import {ringCourse,coursesPerPilot} from '../domain/ringWaters.ts'
import {type Frame} from './model.ts'
import {type Paint,gold,paper,ink,mint} from './paint.ts'
import {festivalMark,riverLamp} from './lampArt.ts'
import {coasts,medal,score} from './lightTrail.ts'
import {glow,flare} from './shine.ts'
import {tablet} from './atelier.ts'

type Hero=Frame['model']['roster'][number]
export function halo(p:Paint,x:number,y:number,r:number,done=false){
  const col=done?mint:gold
  p.circle(x,y,r,'#00000000','#603d1e',5)
  p.circle(x,y,r,'#00000000',col,3)
  for(const dir of [-1,1])flare(p,x+r*.72*dir,y-r*.72,r*.26,paper)
  if(done)p.icon('check',x,y,r*1.13,mint)
}
export function groupPhoto(p:Paint,u:Frame,x:number,y:number,w:number,h:number){
  const {roster,lanterns:l}=u.model,selected=u.focus
  const together=roster.filter(m=>inPhoto(l!,m.id))
  const cols=Math.min(5,roster.length),rows=Math.ceil(roster.length/cols)
  const dx=Math.min((w-12)/cols,99),dy=Math.min((h-56)/rows,92)
  const center=x+w*.5,base=y+(h+51-dy*rows)*.5
  const count=Object.entries(l!.night?.album??{}).filter(([key,path])=>path.length===ringCourse(key.slice(0,3),+key[4])!.par).length
  if(mastered(l!))p.pill('relayBook','星潮接力   ›',center-86,y+3,172,46,true,17)
  else{
    p.box(center-82,y+5,164,42,18,'#062039e8',gold)
    if(u.nightEdit==='mate'){
      p.text('合影伙伴   '+together.length+' / 10',center,y+26,16,mint)
    }else{
      medal(p,center-53,y+26,12)
      p.text('最短  '+count+' / 60',center+14,y+26,16,gold)
    }
  }
  if(u.nightEdit!=='mate'){
    const m=roster.find(q=>q.id===selected)??roster[0]
    const H=Math.min(h-74,181),Y=y+56+(h-59-H)/2
    const W=Math.min(w-40,292)
    const dy=p.button('nightMate','换伙伴，'+m.name,center-W/2,Y,W,H)
    const r=Math.min(H-24,W*.45)
    p.box(center-W/2,Y+dy,W,H,24,'#042341ad','#639eaf',1.6)
    p.sprite(m.index,center-W*.23,Y+dy+H*.5+r*.48,r)
    p.text(m.name,center+W*.21,Y+dy+H*.38,19,paper,'center',W*.49)
    p.icon('swap',center+W*.11,Y+dy+H*.64,20,mint)
    p.text('换搭档',center+W*.26,Y+dy+H*.64,15,mint,'center',W*.31)
    return
  }
  // A dim outline is an invitation. Only witnessed crew pose on the dock.
  for(let line=0;line<rows;line++){
    const list=roster.slice(line*cols,line*cols+cols)
    const yy=base+dy*(line+.5)
    p.box(center-dx*list.length/2,yy+dy*.35,dx*list.length,dy*.13,6,'#713545',gold)
    for(const [i,m] of list.entries()){
      const X=center+(i-(list.length-1)*.5)*dx,lit=together.includes(m)
      const a=m.id===selected,r=Math.min(dx-6,dy-5)*.48
      const Y=yy+p.button('album-'+m.id,m.name+(lit?'已入镜':'来合影'),X-dx/2+2,yy-dy/2+1,dx-4,dy-2)
      if(a)glow(p,X,Y,r*1.7,gold,.75)
      p.circle(X,Y,r,'#071f39df',a?gold:lit?mint:'#97aaca',a?3:1)
      p.c.save()
      if(!lit)p.c.globalAlpha=.58
      p.sprite(m.index,X,Y+r*.92,r*1.93)
      p.c.restore()
      if(lit)medal(p,X-r*.66,Y-r*.64,Math.max(7,r*.33))
      else{
        p.circle(X-r*.65,Y-r*.62,10,ink,paper)
        p.text('+',X-r*.65,Y-r*.62,16,paper)
      }
      if(a)p.icon('check',X+r*.65,Y+r*.54,17,gold)
    }
  }
}
export function album(p:Paint,u:Frame,m:Hero,x:number,y:number,w:number,h:number){
  const l=u.model.lanterns!,card=u.ringCard!,book=l.night?.album
  const count=Array.from({length:coursesPerPilot},(_,k)=>book?.[ringId(m.id,k)]).filter(Boolean).length
  p.heading='金环夜航，'+m.name+'，过金环、捞三灯、送到'+coasts[ringCourse(m.id,card)!.side]
  p.text(m.name+(u.nightEdit==='mate'?'':'   '+count+' / 6'),x+8,y+18,17,paper,'left',w-115)
  p.pill('leaveAlbum','回灯会',x+w-98,y-4,98,44,false,15)
  const editing=u.nightEdit==='chart'
  const dx=(w+6)/3,dy=(h-99)/(editing?2:1)
  for(let k=0;k<coursesPerPilot;k++){
    if(!editing&&k!==card)continue
    const c=ringCourse(m.id,k)!,on=k===card,prior=book?.[ringId(m.id,k)]
    const X=x+(editing?k%3*dx:0),W=editing?dx-6:w,H=dy-6
    const top=y+45+(editing?Math.floor(k/3)*dy:0),Y=top+p.button(editing?'ring-'+k:'nightChartEdit','金环 '+(k+1)+'，去'+coasts[c.side]+(prior?'，最好 '+prior.length+'步':''),X,top,W,H)
    tablet(p,X,Y,W,H,on?'#355777':'#123355','#061936',on?gold:'#507695',on)
    if(!editing){p.icon('swap',X+W-55,Y+H-14,17,mint);p.text('换图',X+W-24,Y+H-14,14,mint)}
    const size=Math.min(W*.19,(H-21)/3.5)
    for(let n=0;n<12;n++){
      const ax=X+W*.5+(n%4-1.5)*size*1.15,ay=Y+(H-19)*.5+(Math.floor(n/4)-1)*size
      if(c.lamps.includes(n))riverLamp(p,ax,ay,size*.29)
      else if(n===c.buoy)halo(p,ax,ay,size*.36)
      else if(n===3+8*c.side)festivalMark(p,ax,ay,size*.5,c.side===0)
      else if(n===4)p.icon('ship',ax,ay,size*.86,mint)
      else p.circle(ax,ay,2,'#6495ac')
    }
    if(prior?.length===c.par)medal(p,X+14,Y+H-12,8)
    else if(prior)p.icon('check',X+14,Y+H-12,16,mint)
    p.text(prior?'最佳 '+prior.length+' 步':coasts[c.side],X+W*.55,Y+H-12,14,prior?gold:paper,'center',W-22)
  }
  if(u.nightEdit)return p.pill('nightFold','收起',x,y+h-50,w,50)
  p.pill('launchRing','穿金环，送三灯到'+coasts[ringCourse(m.id,card)!.side],x,y+h-50,w,50,true,17)
}
export function nightResult(p:Paint,u:Frame,run:Outing,b:Water,m:Hero,x:number,y:number,w:number,h:number){
  const c=b.course!,cx=x+w*.5,D=h-55,prior=u.model.lanterns!.night!.album[ringId(m.id,run.card!)]
  const f=u.ringFinish,win=b.completed,crown=win&&b.steps===c.par
  const relay=!!c.mate,done=relay&&win&&u.model.lanterns?.relay?.rows.length===3
  const perfect=done&&u.model.lanterns!.relay!.rows.every(row=>!detour(row))
  const title=perfect?'三站全金！':!win?'差一点':f==='first'?(done?'三站到齐！':relay?'接力成功':'合影留念'):f==='better'?'新纪录':f==='tie'?'追平最佳':'送到啦'
  p.text(title,cx,y+D*.094,21,gold)
  const cy=y+D*.41,r=Math.min(D*.205,46)
  glow(p,cx,cy,r*2,gold,win?.8:.36)
  p.circle(cx,cy,r,'#153759',win?gold:paper,2)
  p.sprite(m.index,cx,cy+r*.91,r*1.91)
  if(crown)medal(p,cx+r*.85,cy-r*.63,14)
  halo(p,cx-w*.315,cy,22,b.hoop)
  festivalMark(p,cx+w*.315,cy,28,c.side===0)
  if(!b.hoop)p.text('漏过',cx-w*.315,cy+38,15,gold)
  if(b.end===c.side)p.icon('check',cx+w*.315+17,cy+16,20,mint)
  else p.text('另一岸',cx+w*.315,cy+38,15,gold)
  score(p,cx,y+D*.731,b,11)
  const sub=win?(crown?'最短 '+b.steps+' 步':b.steps+' 步   ·   试试 '+c.par+' 步')+(!relay&&f==='longer'?'   最佳 '+prior.length+' 步':''):
    !b.hoop?'从金环里划过去':b.caught.length<3?'还有灯在水上':'送到'+coasts[c.side]
  p.heading=title+'，'+sub
  p.text(sub,cx,y+D*.915,16,paper)
  if(perfect){
    p.pill('ringAgain','看本程  ›',x,y+h-49,w*.44-4,49,false,16)
    p.pill('finishRelay','回灯会',x+w*.44+4,y+h-49,w*.56-4,49,true,17)
    return
  }
  if(done){
    p.pill('ringAgain','看本程  ›',x,y+h-49,w,49,true,17)
    return
  }
  if(win&&!relay&&!crown){
    p.pill('ringAgain','下一张  ›',x,y+h-49,w*.4-4,49,false,16)
    p.pill('retryRing','再试这张  ›',x+w*.4+4,y+h-49,w*.6-4,49,true,17)
    return
  }
  p.pill('nightShelf',relay?'看航程':'看合影',x,y+h-49,w*.44-4,49,false,16)
  p.pill('ringAgain',win?(relay?'下一站  ›':'下一张  ›'):'再划一次',x+w*.44+4,y+h-49,w*.56-4,49,true,16)
}
