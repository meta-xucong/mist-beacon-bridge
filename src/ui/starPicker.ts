import {starDuo} from '../domain/currentCharts.ts'
import {ringCourse} from '../domain/ringWaters.ts'
import {firstChart,nextChart,relayScore,detour,drift} from '../domain/lanterns.ts'
import type {Frame} from './model.ts'
import {type Paint,gold,ink,mint,paper} from './paint.ts'
import {festivalMark,riverLamp} from './lampArt.ts'
import {coasts,medal} from './lightTrail.ts'
import {halo} from './ringNight.ts'
import {glow} from './shine.ts'
import {tablet,panel} from './atelier.ts'

export function reefRock(p:Paint,x:number,y:number,r:number){
  p.c.save();p.c.translate(x,y);p.c.scale(r,r)
  p.line([-1,.39,-.59,-.43,-.23,-.88,.12,-.2,.47,-.36,.89,.44,.16,.61,-.73,.56],'#1a243d',1,true)
  p.line([-.93,.37,-.56,-.42,-.23,-.8,-.39,.1],'#97acca',1,true)
  p.line([-.39,.1,-.23,-.8,.1,-.09,.47,-.31,.24,.29],'#537391',1,true)
  p.line([-1,.43,-.55,.56,-.06,.47,.48,.61,1,.41],'#aee5ee',.105)
  p.c.restore()
}

type Net=(p:Paint,a:Frame['model']['roster'][number],x:number,y:number,r:number)=>void

export function starPicker(p:Paint,u:Frame,L:number,Y:number,B:number,F:number,X:number,A:number,T:number,net:Net){
  const card=u.ringCard!,book=u.model.lanterns!,r=book.relay,rows=r?.rows??[],c=L+B/2
  const saved=r?.best,view=u.relayReview,record=view!==undefined?saved?.[view]:undefined
  const selected=record?.card??card,who=record?.pilot??u.focus,entries=record?saved!:rows
  const pair=starDuo(selected)!.map(id=>u.model.roster.find(a=>a.id===id)!)
  const map=ringCourse(who,selected)!,stage=selected%3,best=r?.best&&relayScore(r.best)
  const complete=rows.length===3&&!relayScore(rows).extra
  const heading=record?'最佳航迹':(complete?'三站全金':'星潮接力')+'  ·  第 '+((r?.page??0)+1)+' 程'
  p.heading=heading+'，第 '+(1+stage)+' 站，穿环换伙伴，送到'+coasts[map.side]
  p.pill('leaveAlbum','‹',L+8,Y+5,46,44,false,22)
  p.box(c-92,Y+7,184,40,19,'#061833ef',gold)
  p.text(heading,c,Y+27,17,gold,'center',166)
  const dx=Math.min((B-14)/3,145),h=Math.min(93,F*.23)
  for(let k=0;k<3;k++){
    const cx=c+(k-1)*dx,y=Y+55,t=entries[k],locked=!record&&firstChart(book)+k>nextChart(book)
    const width=dx-7,a=k===stage
    const top=locked?y:y+p.button((record?'trace-':'stage-')+k,'第 '+(1+k)+' 站'+(t?'，最好 '+t.path.length+' 步':''),cx-width*.5,y,width,h)
    tablet(p,cx-width*.5,top,width,h,a?'#485175':'#144064','#06192e',a?gold:'#447598',a)
    const my=top+h*.34,R=Math.min(18,h*.23)
    if(t&&!detour(t))medal(p,cx,my,R)
    else if(locked)p.icon('lock',cx,my,R*1.73,'#748aa4')
    else halo(p,cx,my,R,!!t)
    p.text(t?t.path.length+' 步':'第 '+(k+1)+' 站',cx,top+h*.78,15,a?gold:locked?'#91adbd':paper,'center',width-6)
  }
  const top=Y+55+h,step=Math.min((F-h-102)/3.45,(B-42)/4.3,67)
  const mid=(Y+F-43+top)*.5
  waterMap(p,map,c,mid,step,record)
  if(record)p.pill('leaveTrace','回到本程',c-88,Y+F-44,176,44,true,16)
  else if(rows.length===3)p.pill('newTide','开启新一程   ›',c-92,Y+F-44,184,44,false,16)
  else{
    p.box(c-125,Y+F-40,250,35,15,'#051932ee')
    if(best){
      p.button('bestTide','查看最佳航迹',c-125,Y+F-44,250,44)
      p.icon('go',c+111,Y+F-22,14,gold)
      p.text('最佳',c-92,Y+F-22,15,paper)
      for(let k=0;k<3;k++)if(k<best.golds)medal(p,c-49+k*25,Y+F-22,9)
      else p.star(c-49+k*25,Y+F-22,9,'#628095')
      p.text(best.extra?'多 '+best.extra+' 步':'三站最短',c+66,Y+F-22,15,gold)
    }else p.text('穿环换网   ·   送到'+coasts[map.side],c,Y+F-22,16,paper)
  }
  panel(p,X,A,B,T)
  const w=B-24,x=X+12,slot=(T-110)/2
  if(record){
    const [a,b]=pair[0].id===who?pair:[pair[1],pair[0]],cx=x+w*.5,cy=A+T*.42,sz=Math.min(w*.32,T*.36)
    p.text('第 '+(stage+1)+' 站   ·   '+record.path.length+' 步',cx,A+T*.117,19,gold)
    for(const [i,m] of [a,b].entries()){
      const px=cx+(i?1:-1)*w*.288
      p.circle(px,cy,sz*.54,'#102c4d',i?mint:gold,2)
      p.sprite(m.index,px,cy+sz*.48,sz)
      net(p,m,px,cy+sz*.72,10)
    }
    halo(p,cx,cy,20)
    p.icon('go',cx,cy,17,gold)
    p.heading='最佳航迹，第 '+(stage+1)+' 站，'+a.name+' 交给 '+b.name
    p.pill('nextTrace','下一站   ›',x,A+T-60,w,49,true,17)
    return
  }
  p.text(complete?'换网再试':'谁先划？',x+4,A+25,18,paper,'left')
  if(rows.length===3)p.pill('bestTide','最佳航迹  ›',x+w-119,A+2,119,44,false,15)
  else p.text('穿环换网',x+w-5,A+25,16,gold,'right')
  pair.forEach((pilot,i)=>{
    const mate=pair[1-i],on=pilot.id===u.focus,H=slot-6,y=A+48+i*slot
    const par=ringCourse(pilot.id,selected)!.par
    const t=y+p.button('order-'+i,pilot.name+'先划，过环换'+mate.name+'，'+par+' 步夺金',x,y,w,H)
    tablet(p,x,t,w,H,on?'#215f76':'#183455','#081a32',on?gold:'#4b7290',on)
    const cy=t+H*.5,s=Math.min(w*.188,H*.85,96)
    for(const [idx,a] of [pilot,mate].entries()){
      const xx=x+w*(idx?.686:.181)
      if(on)glow(p,xx,cy,s*.82,mint,.36)
      p.sprite(a.index,xx,cy+s*.48,s)
      net(p,a,xx+w*.158,cy,Math.min(s*.195,w*.038))
    }
    const mid=x+w*.486
    const previous=rows[stage]?.pilot===pilot.id?rows[stage]:undefined
    halo(p,mid,cy-H*.115,Math.min(19,w*.046))
    p.icon('go',mid,cy-H*.115,15,gold)
    const text=previous&&detour(previous)?previous.path.length+'→'+par+'步':par+'步'
    p.text(text,mid,cy+H*.245,15,on?gold:paper,'center',w*.218)
    if(previous&&!detour(previous))medal(p,x+w-16,cy,9)
    if(on)p.icon('check',x+15,cy,18,mint)
  })
  p.pill('launchRing','送到'+coasts[map.side]+'    ·    '+map.par+' 步夺金   ›',x,A+T-60,w,49,true,17)
}

export function waterMap(p:Paint,map:NonNullable<ReturnType<typeof ringCourse>>,c:number,mid:number,step:number,record?:import('../domain/lanterns.ts').Outing){
  p.box(c-step*2.18,mid-step*1.6,step*4.36,step*3.2,15,'#041c32d8','#52859b')
  const current=record&&drift(record)
  if(current){
    const trail=current.trail,turn=trail.indexOf(map.buoy)
    for(let i=1;i<trail.length;i++){
      const line=trail.slice(i-1,i+1).flatMap(n=>[c+(n%4-1.5)*step,mid+((n>>2)-1)*step])
      p.line(line,ink,6)
      p.line(line,turn<0||i<=turn?gold:mint,3)
      const [x,y,X,Y]=line
      p.c.save();p.c.translate((x+X)/2,(y+Y)/2);p.c.rotate(Math.atan2(Y-y,X-x))
      p.line([-3,-3,1,0,-3,3],paper,2)
      p.c.restore()
    }
  }
  for(let n=0;n<12;n++){
    const xx=c+(n%4-1.5)*step,yy=mid+((n>>2)-1)*step
    if(n===map.rock)reefRock(p,xx,yy,step*.45)
    else if(n===map.buoy)halo(p,xx,yy,step*.32)
    else if(map.lamps.includes(n)){
      if(current&&!current.completed){
        if(current.caught.includes(n)){
          p.circle(xx,yy,step*.26,ink,mint)
          p.icon('check',xx,yy,step*.43,mint)
          continue
        }
        glow(p,xx,yy,step*.68,'#ff8546',.68)
        p.circle(xx,yy,step*.44,'#271833c7','#ffc077',2)
      }
      riverLamp(p,xx,yy,step*.29)
    }
    else if(n===3+map.side*8)festivalMark(p,xx,yy,step*.415,map.side===0)
    else if(n===4)p.icon('ship',xx,yy,step*.76,mint)
    else p.circle(xx,yy,2,'#6387a4')
  }
}
