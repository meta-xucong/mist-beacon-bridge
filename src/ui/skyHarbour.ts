import {ringView,wingRank,wingFill} from '../domain/starRing.ts'
import {compassFace,aurora,wings,featherMark} from './ringField.ts'
import {chartCourse} from '../domain/skyCourse.ts'
import {actor,vivid} from '../domain/voyageStars.ts'
import type {Frame} from './model.ts'
import {type Paint,gold,mint,ink,white,paper} from './paint.ts'
import {glow} from './shine.ts'
import {skyFigure,halo,skyHeader,starFace,constellation} from './skyArt.ts'
import {loom,patch,shapes} from './starSail.ts'
import {prize} from './flagDeck.ts'

type Model=Frame['model']
type Pet=Model['roster'][number]
const ice='#85dcff'
function face(p:Paint,m:Model,pet:Pet,x:number,y:number,r:number,swap:boolean){
  const s=m.skyPort!,id=pet.id,bright=s.stars.includes(id)
  const want=id===s.aim,blue=s.paths[id]==='guard'
  if(want)glow(p,x,y,r*1.55,gold,.7)
  starFace(p,x,y,pet.index,r,bright)
  if(want)p.circle(x,y,r+3,'#00000000',gold,2)
  if(pet.form>=2)prize(p,x+r*.75,y+r*.55,!blue)
  if(pet.form>=3)p.star(x+r*.96,y+r*.16,5,mint)
  if(swap)p.icon('swap',x-r*.83,y+r*.61,18,white)
}

function drill(p:Paint,u:Frame,L:number,T:number,W:number,H:number){
  const m=u.model,s=m.skyPort!,path=u.skyTrial!
  const trial=chartCourse(s.course,path)!
  const old=s.sail.sky?.stars??'',history=s.sail.path.length
  const c=L+W/2,big=H>308,step=Math.min(W*.285,114)
  const row=H-(big?110:H>205?74:57)
  p.pill('skyBack','返回',L+W-74,T+6,67,41,false,15)
  p.pill('skyUndo','撤回',L+7,T+6,67,41,false,15,!path)
  p.text('试走',c,T+25,18,mint,'center',W-151)
  const y=T+(49+row)/2-(big?8:0)
  const r=Math.min((row-62)*.35,step*.32,39)
  p.line([c-step,y,c+step,y],'#698db8',3)
  for(let i=0;i<3;i++){
    const slot=trial.dots[i-history],x=c+(i-1)*step
    const hero=slot?.lift.hero??actor(old[i])
    const code=slot?.mark??s.board.filled[i],gain=slot?.gain??Number(s.sail.path[i])
    const hot=i===history+path.length
    p.circle(x,y,r+1,ink,hot?mint:'#487597',hot?2:1)
    const v=m.roster.find(q=>q.id===hero)
    if(v){
      starFace(p,x,y,v.index,r,true)
      if((slot?.lift.via??0)>1||s.sail.sky?.help===i+1)halo(p,x,y,r+2,u.reduced?0:p.time)
    }else p.star(x,y,r*.57,hot?mint:'#697e99')
    if(code!==undefined){
      patch(p,x+r*.81,y+r*.68,10,code,true)
      prize(p,x-r*.81,y+r*.68,gain===2)
    }
    if(big&&v)p.text(v.name,x,y+r+23,14,white,'center',step-4)
  }
  if(!trial.choices.length){
    const n=trial.sail.sky!,oldStars=s.sail.sky
    const colour=!!oldStars?.help||trial.dots.some(d=>d.lift.via>1)
    const word=n.lights>(oldStars?.lights??0)?colour?'彩星 ＋1':'星座 ＋1':n.teams>(oldStars?.teams??0)?'合力帆':trial.sail.fine>s.sail.fine?'无瑕帆':'星帆'
    const cy=T+(row+H)/2
    if(colour&&n.lights>(oldStars?.lights??0))halo(p,c-75,cy,15,u.reduced?0:p.time)
    p.star(c-75,cy,14,gold)
    p.text('预计  '+word,c+8,cy,big?23:18,gold)
    return
  }
  trial.choices.forEach(({gain,used,mark,lift},i)=>{
    const two=gain===2,span=(W-24)/2,x=L+8+i*(span+8),mid=x+span/2
    const h=H-row-7,col=used?'#637c98':two?gold:ice,tag=two?'双星':'蓝星'
    const holder=used?undefined:m.roster.find(v=>v.id===lift.hero)
    const title=tag+'，'+shapes[mark]+(used?'已收好':holder?'，'+holder.name+(lift.via>1?'代接':'接星'):'，只织帆')
    const top=T+row+p.button(two?'skyTwo':'skyOne',title,x,T+row,span,h,used)
    p.box(x,top,span,h,14,used?ink:two?'#392948':'#11455a',col,2)
    const cy=top+h*(big?.38:.49),dx=Math.min(span*.31,49)
    prize(p,mid-dx,cy,two)
    patch(p,mid-3,cy,Math.min(14,span*.11),mark,!used)
    if(holder){
      const radius=Math.min(dx*.47,20)
      starFace(p,mid+dx,cy,holder.index,radius,true)
      if(lift.via>1)halo(p,mid+dx,cy,radius+3,u.reduced?0:p.time)
    }
    else if(used)p.icon('check',mid+dx,cy,21,mint)
    else p.star(mid+dx,cy,10,'#849cbc')
    if(big)p.text(used?'已收好':holder?holder.name+(lift.via>1?'代接':''):'只织帆',mid,top+h-21,15,col,'center',span-12)
  })
}

export function skyHarbour(p:Paint,u:Frame,w:number,h:number,t:number){
  const m=u.model,s=m.skyPort!,team=m.party.map(v=>v.id)
  const rest=m.roster.filter(v=>!team.includes(v.id))
  const chosen=m.roster.find(v=>v.id===u.skySwap)
  const W=Math.min(524,w-16),H=Math.min(h-74,510),L=(w-W)/2,c=w/2,T=67+(h-74-H)/2
  const width=W-16,low=H<255,big=H>360,far=s.sail.laps>=6
  const k=s.sail.sky,n=k?.lights??0,run=Math.floor(n/3)
  const time=u.reduced?0:t
  p.box(L,T,W,H,20,p.grad(T,H,'#07182df7','#142952f7','#07172cfa'),'#d2a960',1.8)
  for(let j=0;j<47;j++){
    const x=L+14+((j*89+17)%97)/97*(W-28),y=T+13+((j*37+2)%101)/101*(H-26)
    p.star(x,y,1.4+.62*Math.sin(time+j),j%4?'#8398c290':'#cff0ffbf')
  }
  if(big){
    const ctx=p.c
    ctx.save()
    ctx.beginPath();ctx.rect(L+3,T+20,W-6,H-40);ctx.clip()
    for(let layer=0;layer<3;layer++){
      const wave=[]
      for(let j=0;j<=36;j++){
        const x=j/36
        const y=.29+layer*.092+.073*Math.cos(x*7+time*.23+layer*.9)
        wave.push(L+x*W,T+y*H)
      }
      const glowCol=layer===1?'#60edd8':'#8394ff'
      for(const thick of [34,19,6,1])p.line(wave,glowCol+(thick>6?'08':thick>1?'0a':'20'),thick)
    }
    ctx.restore()
  }
  if(u.skyRing&&far){
    const old=u.skyRing==='last',v=ringView(m.stage.node,s.sail,old),z=v.log
    const trail=old&&H>=221
    const fresh=v.track.size===6&&v.offset<6
    const rr=Math.min(W*.266,(H-(trail?112:62))*.385),cx=L+W*.32,cy=T+49+(H-(trail?99:49))*.5
    if(trail)for(const [j,d] of [...v.line].entries()){
      const span=Math.min(49,(W-22)/v.line.length),a=c+(j-(v.line.length-1)/2)*span,b=T+H-34
      const step=v.track.racks[Math.floor(j/3)][Number(d)>>1]
      const right=!!(Number(d)%2),x1=a-8,dx=right?1:-1,col=right?gold:'#6ce6ff'
      p.box(a-span*.45,b-16,span*.9,32,8,ink,col)
      p.line([x1-6*dx,b,x1+6*dx,b,x1+dx,b-5,x1+6*dx,b,x1+dx,b+5],col,2)
      p.text(String(step),a+8,b,16,paper)
      if(fresh){
        const k=v.landings[j]
        if(k==='feather')featherMark(p,a,b-17,7)
        else if(k==='star')p.star(a,b-17,7,gold)
        else p.circle(a,b-17,5,'#532b41','#ffb790',2)
      }
    }
    p.pill('skyBack','返回',L+W-76,T+6,68,41,false,15)
    if(z.last)p.pill('skyHistory',old?'本轮':'上轮',L+7,T+6,65,41,false,15)
    p.text((old?'上轮':v.track.size===6?'极光':'逐星')+'  '+v.score+'/'+v.track.size,c,T+24,17,gold,'center',W-158)
    compassFace(p,v,cx,cy,rr,time)
    if(v.lit.length===v.track.size)aurora(p,cx,cy,rr*.45,time,v.track.size===6)
    else if(old&&fresh){
      if(v.score)wings(p,cx,cy-rr*.12,rr*.55,v.score,v.score===5?'#7eeaff':v.score>=3?'#f6a26b':mint)
      p.text(wingRank(v.score),cx,cy+rr*.34,Math.min(17,rr*.26),white)
    }else p.text(v.line.length+' / '+v.track.size+' 箭',cx,cy,Math.min(rr*.34,19),white)
    const xx=L+W*.8,h=Math.min((H-(trail?101:54))/(z.rush?6:5),40)
    const text=[[z.rush?'金星':'收星',z.sparks],['满环',z.short+z.crowns],['极光冠',z.crowns],['连冠',z.chain],['最佳',z.best]]
    if(z.rush)text.push(['星羽',z.rush.plumes])
    for(const [i,[title,value]] of text.entries()){
      const y=cy+(i-(z.rush?2.5:2))*h
      p.text(String(title),xx-9,y,Math.min(15,h*.63),paper,'right',W*.144)
      p.text(String(value),xx+4,y,Math.min(17,h*.7),i===2?gold:mint,'left',W*.137)
    }
    return
  }
  if(u.skyTrial!==undefined)return drill(p,u,L,T,W,H)
  if(chosen||u.skyAtlas){
    p.pill('skyBack',chosen?'取消':'返回',L+W-76,T+6,68,41,false,15)
    if(chosen){
      const left=team.includes(chosen.id),pick=left?rest:team.map(id=>m.roster.find(v=>v.id===id)!)
      const cols=pick.length<=3?pick.length:Math.ceil(pick.length/2)
      const rows=pick.length<=3?1:2,step=Math.min(93,width/cols),dy=Math.min(110,(H-54)/rows)
      p.sprite(chosen.index,L+33,T+48,42)
      p.text(left?'谁来上船？':'换下谁？',L+61,T+26,17,gold,'left',W-142)
      pick.forEach((v,i)=>{
        const row=Math.floor(i/cols),len=Math.min(cols,pick.length-row*cols)
        const x=c+(i%cols-(len-1)/2)*step,y=T+49+(H-52-dy*rows)/2+dy*(row+.5)
        const hit=p.button((left?'skyJoin-':'skySeat-')+v.id,'把'+chosen.name+'和'+v.name+'换位',x-step/2+1,y-dy*.5+2,step-2,dy-4)
        const r=Math.min(29,step*.318,dy*.32)
        face(p,m,v,x,y+hit-(dy>74?8:0),r,false)
        if(dy>74)p.text(v.name,x,y+dy*.37,13,v.id===s.aim?gold:paper,'center',step-5)
      })
    }else if(u.skyPage!==undefined&&k){
      const index=u.skyPage,record=k.album.slice(index*3,index*3+3)
      p.text(constellation(index)+'   彩星 '+vivid(record)+'/3',L+17,T+24,17,gold,'left',W-105)
      const y=T+H-(low?29:big?76:51)
      skyFigure(p,c,(T+44+y-31)/2,Math.min(W*.58,(H-(low?112:151))*1.92),index,3,time,record)
      const step=Math.min(106,W*.29),r=low?17:big?33:23
      for(let i=0;i<3;i++){
        const id=actor(record[i].toUpperCase()),v=m.roster.find(pet=>pet.id===id)!
        const x=c+(i-1)*step
        starFace(p,x,y,v.index,r,true)
        if(vivid(record[i]))halo(p,x,y,r+3,time)
        if(!low)p.text(v.name,x,y+r+12,13,paper,'center',step-3)
      }
    }else{
      const earned=s.sail.ring?.crowns??0
      p.text(earned?'第 '+(Math.floor(earned/6)+1)+' 巡':'星图 '+run+' 幅',L+13,T+26,16,gold,'left',W*.3)
      p.pill('skyWind',earned?'逐星 '+earned:'逐星',c-42,T+6,84,41,false,15)
      const dx=width/3,dy=(H-54)/2
      for(let i=0;i<6;i++){
        const x=c+((i%3)-1)*dx,y=T+50+(Math.floor(i/3)+.5)*dy
        const total=Math.floor((run+5-i)/6)
        const record=k?.album.slice(i*3,i*3+3)??''
        const down=total?p.button('skyPage-'+i,constellation(i)+'，领航合影，彩星 '+vivid(record),x-dx/2+2,y-dy*.5+2,dx-4,dy-4):0
        if(total)p.box(x-dx/2+3,y-dy*.5+3+down,dx-6,dy-6,11,'#1e3c56ba','#d9b875',1.4)
        skyFigure(p,x,y-9+down,Math.min(dx*.77,(dy-26)*2),i,total?3:i===run?n%3:0,time,record)
        const wing=wingFill(s.sail.ring?.rush?.plumes??0,i)
        if(wing.lit){
          const r=Math.min(22,dy*.13,dx*.18)
          wings(p,x+dx*.27,y-dy*.30+down,r,wing.lit)
          if(wing.total>1)p.text('×'+wing.total,x+dx*.25,y-dy*.30+down+r,11,mint,'center',dx*.35,800,ink)
        }
        if(earned>i){
          const count=Math.ceil((earned-i)/6)
          aurora(p,x-dx*.32,y-dy*.27,Math.min(13,dy*.125),time)
          if(count>1)p.text('×'+count,x-dx*.14,y-dy*.28,12,gold,'left',dx*.39,800,ink)
        }
        p.text(constellation(i)+(total?'  ›':''),x,y+dy*.32,14,total?gold:ice,'center',dx-3)
      }
    }
    return
  }

  const band=big?113:low?61:82,Y=T+H-band
  p.pill('skyTrial','试走',L+7,T+5,Math.min(W*.23,71),38,false,14)
  const top=T+(low?38:48),middle=(top+Y)/2-(big?14:0)
  if(far){
    const dx=Math.min(77,W*.25)
    const join=m.roster.find(q=>q.id===s.aim)!
    const x=L+W*.8,spare=!team.includes(join.id),r=Math.min(big?44:30,(Y-top)*.282,W*.092)
    skyHeader(p,c,T+23,n,W*.46)
    p.pill('skyBook','星图 '+run,L+W-dx-9,T+5,dx,38,false,14)
    skyFigure(p,L+W*.32,middle+4,Math.min(W*.48,(Y-top-17)*2),run,n%3,time,k?.trail)
    if(!big&&s.sail.ring?.crowns)aurora(p,L+W*.13,top+16,12,time)
    if(big){
      const log=s.sail.ring,marks=log?.crowns??0
      const wind=p.button('skyWind','逐星，查看星环和上次航迹',L+W*.32-60,Y-134,120,45)
      const y=Y-111+wind
      p.box(L+W*.32-57,y-19,114,38,17,'#222951',marks?gold:'#82b6f5',1.6)
      aurora(p,L+W*.32-34,y,12,time,!!marks)
      p.text(marks?'逐星 '+marks:'逐星  ›',L+W*.32+14,y,15,white,'center',72)
      const line=k?.trail??''
      for(let j=0;j<3;j++){
        const xx=L+W*.32+(j-1)*50,yy=top+28
        const pet=m.roster.find(v=>v.id===actor(line[j]?.toUpperCase()))
        if(pet){
          starFace(p,xx,yy,pet.index,16,true)
          if(vivid(line[j]))halo(p,xx,yy,19,time)
        }else p.star(xx,yy,8,'#76a7d0')
      }
    }
    const cy=middle+(low?-5:1)
    const pressed=spare?p.button('skyJoin-'+join.id,'请'+join.name+'来领航',x-r-9,cy-r-5,r*2+18,r*2+21):0
    face(p,m,join,x,cy+pressed,r,false)
    p.box(x-36,cy+r-3,72,20,9,spare?'#804219':'#114358',spare?gold:mint)
    p.text(spare?'＋ 上船':'领航',x,cy+r+6,14,spare?gold:mint)
  }else{
    p.text('伙伴星帆   '+s.sail.laps+' / 6',c,T+23,big?22:16,gold,'center',W*.55)
    const r=Math.min(W*.105,(Y-top)*.26,42),step=Math.min(W*.30,104)
    const cy=middle+2
    p.line([c-step,cy+6,c,cy-7,c+step,cy+6],'#78b5dd',2)
    for(let j=0;j<3;j++){
      const member=m.roster.find(v=>v.id===s.stars[j]),x=c+(j-1)*step,y=cy+(j===1?-7:6)
      glow(p,x,y,r*1.45,member?gold:ice,member?.56:.22)
      if(member)starFace(p,x,y,member.index,r,true)
      else{
        p.circle(x,y,r,ink,j===s.sail.path.length?mint:ice,1.7)
        if(j<s.sail.path.length)p.icon('check',x,y,r,mint)
        else p.star(x,y,r*(.67+.06*Math.sin(time*3+j)),j===s.sail.path.length?mint:ice)
      }
    }
    // One socket, two possible contributors. Keep the later legs unknown.
    if(big&&s.sail.path.length<3){
      const j=s.sail.path.length
      const xx=c+(j-1)*step,yy=cy+(j===1?-7:6)+r
      for(const [n,route] of [s.blue,s.gold].entries()){
        const used=s.board.filled.includes(n?s.board.gold:s.board.blue)
        const pet=m.party.findIndex(v=>v.id===route.hero)
        if(used||pet<0)continue
        const X=c+(pet-1)*Math.min(width/3,123),base=Y-18
        const color=n?gold:ice
        const points=[X,base,X,base-13,xx,yy+12,xx,yy+2]
        p.line(points,'#0b2549',5)
        p.line(points,color,2)
        const x=X+(n?10:-10)
        prize(p,x,base,n===1)
      }
    }
  }
  if(big&&far){
    const y=Y-51
    p.line([c-68,y,c+68,y],'#5381ac',2)
    for(let j=0;j<3;j++){
      const v=m.roster.find(q=>q.id===s.stars[j]),x=c+(j-1)*68
      if(v)starFace(p,x,y,v.index,21,true)
      else {p.circle(x,y,18,ink,ice);p.star(x,y,12,j===s.sail.path.length?mint:'#51729e')}
    }
  }
  p.line([L+14,Y,L+W-14,Y],'#436a91',1.3)
  const step=Math.min(width/3,123)
  m.party.forEach((a,i)=>{
    const x=c+(i-1)*step,y=Y+band*(low?.5:.41)
    const pet=m.roster.find(v=>v.id===a.id)!
    const press=rest.length?p.button('skySeat-'+a.id,'换下'+a.name,x-step/2+2,Y+4,step-4,band-8):0
    face(p,m,pet,x,y+press,Math.min(band*.316,step*.30),!!rest.length)
    if(!low)p.text(a.name,x,Y+band-14,14,s.aim===a.id?gold:paper,'center',step-3)
  })
}

export function skyGuide(p:Paint,m:Model,c:number,y:number,w:number){
  const s=m.skyPort!,delta=Math.min(w*.26,117)
  for(const [i,route] of [s.blue,s.gold].entries()){
    const x=c+(i-.5)*delta*1.82,two=i===1,code=two?s.board.gold:s.board.blue
    const used=s.board.filled.includes(code)
    const member=m.roster.find(v=>v.id===route.hero)
    prize(p,x-40,y,two)
    patch(p,x-13,y,11,code,!used)
    p.icon('go',x+8,y,14,ice)
    if(member&&!used)starFace(p,x+34,y,member.index,17,true)
    else if(used)p.icon('check',x+34,y,22,mint)
    else p.star(x+34,y,12,'#6880a4')
  }
  if(w>455)loom(p,c,y,22,s.board.filled)
}
