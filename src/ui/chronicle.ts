import {piece,speakerBadge,glintPath,glacier,cloth} from './voyageArt.ts'
import {cut,portrait,hull,cable,shortSpan,sailMeter} from './rescueArt.ts'
import {cabin} from './rigging.ts'
import {lifeRing,mooring} from './signalArt.ts'
import {seascape,tower,coastLantern,lightPath} from './panorama.ts'
import {welcome} from './reunion.ts'
import {type Paint,gold,paper,white,mint,ink} from './paint.ts'
import {artPart,tablet,panel,medallion} from './atelier.ts'
import {rescueCoast,backdrop} from './harbor.ts'
import {vessel,tableau,plate,cargo} from './tale.ts'
import {flameSlot,braid,crestWave} from './rigging.ts'
import {breaker,cloud} from './weather.ts'
import {tideStory} from './tideLesson.ts'
import {emblem} from './emblem.ts'
import {glow,flare,unit,ease,stream} from './shine.ts'
import {mark,chart,mirrors,reflected} from './locks.ts'
import {lineup} from './flagDeck.ts'
import {openingMoves,seaLesson,portLesson} from './lesson.ts'
import {type currentPage,directDeparture} from './plot.ts'
import {handoff} from './storyArt.ts'
import {deliverLamp,feedHearth} from './transfer.ts'
import type {Frame} from './model.ts'
type Page=NonNullable<ReturnType<typeof currentPage>>

// The illustrated space is independent of the clickable battle. A still frame
// already shows the cause and its consequence, including with motion disabled.
function illustration(p:Paint,u:Frame,page:Page,x:number,top:number,width:number,height:number,f:number,progress:number){
  const m=u.model,[shot]=page.beat,t=p.time,ctx=p.c
  const a=m.area
  const landing=shot==='stage'&&a===2&&m.boss
  if(!a&&shot==='fleet'&&m.index===5&&page.c.key!=='fork'){
    tableau(p,m,x,top,width,height,t,'mast')
    return
  }
  if(!landing&&['storm','sail','stage','anchor','road','fork'].includes(shot)){
    tableau(p,m,x,top,width,height,t,shot,undefined,progress)
    return
  }
  const z=Math.min((width-6)/340,(height-5)/228,2.3)
  ctx.save()
  ctx.translate(x,top+height*.5);ctx.scale(z,z)
  const red='#ffd5a4'
  const sea=shot==='tide'
  seascape(p,sea?4:a,t)
  const beacon=(xx:number,yy:number,lit:boolean)=>tower(p,xx,yy+26,.72,lit,t)
  const pier=(xx:number,y:number,len:number)=>{
    for(let i=xx+8;i<xx+len-4;i+=34){
      p.box(i-4,y+4,8,20,2,'#583623',ink,1)
      p.line([i-4,y+12,i+4,y+12],gold,2)
      p.line([i-7,y+25,i+8,y+25],'#84d1dd',1.2)
    }
    p.box(xx,y,len,10,3,p.grad(y,10,'#ffcb76','#ae6438','#65391d'),ink,1.4)
    for(let i=xx+13;i<xx+len;i+=14)p.line([i-1,y+1,i,y+5],'#83421d',1)
    p.line([xx+2,y+6,xx+len-2,y+6],'#f4b15f',1)
  }
  const shoreLamp=(xx:number,base:number,on:boolean)=>coastLantern(p,xx,base,on,t)
  if(!a&&(shot==='red'||shot==='green')){
    // The same two vessels remain in shot. Only the person speaking changes.
    const oil=shot==='green',focus=oil?-107:6
    portrait(p,-119,-61,38,oil)
    const goal=115
    pier(67,41,97)
    artPart(p,'house',119,-3,76)
    for(const xx of [81,154])shoreLamp(xx,41,false)
    if(!oil)p.icon('heart',115,-55,25+Math.sin(t*3)*2,'#ff8289')
    glow(p,focus,24,68,oil?mint:gold,.44)
    hull(p,-107,62,92,true,t)
    hull(p,6,56,105,false,t)
    for(let j=1;j<=3;j++){
      const q=(j-1+(t?.56*t%1:.54))/3
      const x0=focus+(goal-focus)*q
      p.star(x0,-32-37*Math.sin(q*Math.PI),3+q*2,oil?mint:gold)
    }
    plate(p,-107,89,'送灯油',true)
    plate(p,6,89,'送人回家',false)
  }else if(!a&&shot==='signal'&&m.index===0){
    const f0=unit(progress*1.4),dx=-104
    p.line([dx,-108,dx,-62],gold,3)
    cabin(p,dx,-19,1.21,f0>.5,t)
    cable(p,168,10,110,18,8,t)
    glow(p,79,-4,88,'#7554c7',.86)
    artPart(p,'bank',81,-30,174,110)
    cut(p,'caught',82,-6,126)
    artPart(p,'veil',78+Math.sin(t*2)*5,21,150,54)
    for(let j=0;j<2;j++){
      flameSlot(p,-17+32*j,-12,true,1.05)
      if(progress<1)stream(p,dx+7,-10,-17+j*32,-12,unit((progress-.25-j*.09)*2),24,gold,2)
    }
    lifeRing(p,74,76,21)
    p.sprite(m.player.index,-75,94,59)
    p.icon('go',1,74,24,mint)
  }else if(!a&&shot==='clue'&&m.index===1){
    const q=t?unit((progress-.18)*2.5):1
    shortSpan(p,0,-10,115,t,0,q<1)
    cut(p,'caught',-80,-48,92)
    breaker(p,82-54*q,34,47-12*q,t)
    glow(p,-12,14,42,mint,.53)
    artPart(p,'shield',-12,14,48)
    if(q>.65)flare(p,12,18,9,paper)
  }else if(!a&&shot==='fleet'&&page.c.key==='fork'){
    for(const fast of [false,true]){
      const y=fast?81:-22
      ctx.save()
      if(fast&&m.energy<2)ctx.globalAlpha*=.54
      p.box(-160,y-76,320,96,16,'#0a223cbd',fast?gold:mint,1.6)
      const tx=fast?-113:-42
      if(fast)mooring(p,-151,y-1,1)
      else cable(p,tx+28,y-9,16,y-14,4,t,.77,true)
      hull(p,tx,y,68,true,t)
      hull(p,45,y,74,false,t)
      pier(91,y-15,65)
      for(const u of [100,146])shoreLamp(u,y-16,!fast)
      tower(p,125,y-15,.61,true,t)
      if(fast)sailMeter(p,-31,y-23,m.energy)
      else artPart(p,'shield',-119,y-30,34)
      ctx.restore()
    }
  }else if(landing){
    deliverLamp(p,m.enemy,t,progress)
  }else if(shot==='password'&&a===1){
    // The first beat is one cast. The following beat shows what the two rays tow.
    const key=openingMoves(m)[0]??'light'
    p.sprite(m.player.index,-102,15,92)
    cloud(p,101,-26,50-20*f)
    p.circle(0,-26,31,ink,mint,2)
    p.icon('book',0,-26,37,paper)
    if(progress>.52)p.icon('check',25,-44,24,mint)
    stream(p,28,-26,101,-26,progress,12,gold,4)
    const k=['light','guard','burst'].indexOf(key)
    emblem(p,m.player.id,k,-97,86,50)
    p.icon('go',-50,62,18,mint)
    p.icon('book',0,62,34,paper)
    p.icon('go',50,62,18,mint)
    cloud(p,98,62,22)
    p.icon('check',111,70,20,mint)
  }else if(shot==='signal'&&a===1){
    const path=openingMoves(m),at=-114+61*ease(progress)
    vessel(p,95,10,1,false,t,1.03)
    for(let i=0;i<2;i++){
      const bx=-13+55*i,by=-57+26*i
      const done=progress>=(i+1)*.48,light=done?gold:'#bbecff'
      p.line([90,-22,bx,by,at+12,-22+14*i],ink,5)
      p.line([90,-22,bx,by,at+12,-22+14*i],light,2.5)
      piece(p,'reflector',bx,by,36)
      if(done)glintPath(p,bx,by,at+12,-22+14*i,t,.5*i)
      if(done)glow(p,bx,by,21,gold,.58)
      const cx=-51+i*102
      p.circle(cx,63,29,ink,light,2)
      emblem(p,m.player.id,['light','guard','burst'].indexOf(path[i]??'light'),cx,86,45)
      if(done)p.icon('check',cx+25,43,17,mint)
    }
    p.icon('go',0,63,18,mint)
    vessel(p,at,12,1,true,t,.87)
    if(progress===1)braid(p,at+32,7,62,9,5,true,t)
  }else if(shot==='signal'&&(a===2||a===3)&&m.route){
    const path=openingMoves(m),ice=a===2,thick=ice&&path.length===3
    const step=Math.min(path.length,Math.floor(progress*(path.length+.3)))
    const go=ease(unit((progress-.72)/.28)),v=go*44
    vessel(p,-110+(ice?v*.48:v*.23),12,a,true,t,ice?.83:.81)
    vessel(p,103,12,a,false,t,.96)
    if(ice){
      for(let k=0;k<(thick?2:1);k++){
        const X=thick?(k?26:-26):0
        glacier(p,X+go*(k?6:-6),9+3*go,55-go*8,k<step,t,(k?.25:-.25)*go)
      }
    }else{
      for(const j of [0,1]){
        const d=path[j]==='guard'?-1:1,Y=-78+j*18,tone=j<step?gold:mint
        glintPath(p,-24*d,Y,24*d,Y,t,j*.43,tone)
        p.line([18*d,Y-5,24*d,Y,18*d,Y+5],tone,2.8)
        if(j===Math.min(1,step))cloth(p,-14*d,9,1.21,d,!!step,t)
      }
    }
    path.forEach((key,j)=>{
      const xx=(j-(path.length-1)/2)*90
      if(j)p.icon('go',xx-45,65,17,mint)
      p.circle(xx,65,28,ink,j<=step?gold:'#629bc2',2)
      emblem(p,m.player.id,['light','guard','burst'].indexOf(key),xx,87,43)
      if(j<step)p.icon('check',xx+23,48,17,mint)
    })
  }else if(shot==='clue'){
    handoff(p,a,m.index,t)
  }else if(shot==='shoal'){
    const both=m.docking?.route==='escort'
    const k=ease(unit(progress/.72)),red=2+37*k,green=both?red-76:-109
    pier(-14,-4,48)
    tower(p,8,-5,.99,true,t)
    pier(90,53,74)
    for(const xx of [107,144])shoreLamp(xx,52,both&&k>.78)
    if(both)braid(p,green+13,57,red-19,56,4,true,t)
    else mooring(p,green-31,56,1.25)
    vessel(p,green,55,0,true,t,.67,false,!both)
    vessel(p,red,57,0,false,t,.91)
    if(both&&k>.66)for(let j=0;j<4;j++){
      const f=(j/4+t*.36)%1
      flare(p,green+(116-green)*f,32-26*Math.sin(f*Math.PI),3.2,gold)
    }
    plate(p,-100,88,both?'两船到港':'油艇留岸',true)
    plate(p,101,88,both?'岸灯亮了':'岸灯没油',both)
  }else if(shot==='reunion'){
    const meet=page.c.part===1
    glow(p,74,-26,100,gold,.58)
    artPart(p,'house',86,-21,125)
    vessel(p,-106,54,3,false,t,.7,true)
    pier(-55,36,222)
    if(m.sea){
      const both=m.sea.boats===2,xx=both?-39:-117
      if(!both)mooring(p,xx-35,94,1.2)
      vessel(p,xx,94,3,true,t,.51,false,!both)
    }
    const h=meet?ease(unit(progress/.8)):0,starX=-13+57*h,mother=92-10*h
    welcome(p,starX,35,mother,h,t,1.05)
    const sent=m.fleet['2-6']===2
    cargo(p,1,sent?mother+32:starX-16,14,26)
    if(meet&&h>.71)p.icon('heart',61,-86,20+f*5,'#fa667d')
    plate(p,56,89,meet?'团聚了':'星帆屿',false)
  }else if(shot==='red'||shot==='green'){
    const oil=shot==='green',bx=-63
    glow(p,bx,-10,102,oil?mint:gold,.44)
    vessel(p,bx-(1-f)*18,63,a,oil,t,1.26)
    if(a&&oil)speakerBadge(p,page.beat[1],-125,-66,34)
    plate(p,bx,89,oil?(a?'绿星小艇':'绿星油艇'):'红旗客船',oil)
    const goal=-bx*1.62
    if(oil){
      if(!a||a===2){
        pier(56,42,110)
        shoreLamp(91,42,true);shoreLamp(134,42,true)
        if(a===2)for(const x of [91,134])cargo(p,2,x,6,17)
      }else if(a===3){
        pier(69,35,83)
        tower(p,goal,35,1.2,false,t)
        cargo(p,3,goal,36,39)
      }else{
        artPart(p,'house',goal,-9,85)
        cargo(p,a,goal,33,40)
      }
    }else{
      artPart(p,'house',goal,1,95)
      if(a===1)cargo(p,1,goal,30,42)
      p.icon('heart',goal,-54,28+Math.sin(t*3)*2,'#ff8896')
    }
    for(let j=0;j<3;j++){
      const xx=j*15+4
      ctx.save();ctx.translate(xx,13)
      p.icon('go',0,0,15,(u.reduced||j===Math.floor(t*3)%3)?gold:paper)
      ctx.restore()
    }
    plate(p,goal,83,oil?['岸灯','送信','点岸灯','送图'][a]:a===1?'给妈妈':'回家',oil)
  }else if(shot==='lamps'||shot==='home'){
    const n=Math.min(4,m.area)
    for(let j=0;j<4;j++){
      const xx=-120+j*80,yy=-10-(j%2)*28
      if(j)p.line([xx-65,yy+(j%2?28:-28),xx-17,yy],j<n?gold:'#afcfdd',2)
      beacon(xx,yy,j<n)
      if(j===3)artPart(p,'house',xx+19,yy+25,46)
      if(j<n)p.icon('check',xx,yy+36,21,mint)
    }
    const tx=Math.min(101,-120+80*n)
    vessel(p,tx,89,a,false,t,.85)
    p.icon('go',tx+48,63,21,gold)
    if(a===1&&m.docking)shoreLamp(-142,88,m.docking.route==='escort')
  }else if(shot==='fleet'){
    glow(p,-78,0,86,mint,.48);glow(p,81,0,88,gold,.48)
    vessel(p,-81,60,a,true,t,1.09)
    vessel(p,79,60,a,false,t,1.37)
    cargo(p,a,-84,-72,43)
    p.icon('heart',77,-86,27,'#ff8e82')
    plate(p,-81,89,'送'+['灯油','家书','火种','星图'][a],true)
    plate(p,79,89,'送人回家',false)
  }else if(shot==='tide'){
    tideStory(p,Number(page.c.key.slice(4)),t,page.c.part,page.count)
  }else if(shot==='lock'&&a===1){
    // Choosing the post boat can rotate the lights. Show destinations
    // until that choice is committed, then reflect the actual puzzle.
    if(m.sea?.available){
      vessel(p,-85,66,a,true,t,1.14)
      vessel(p,85,66,a,false,t,1.16)
      cargo(p,1,0,-61,53)
      for(const sign of [-1,1]){
        p.line([sign*19,-43,sign*57,-18],ink,7)
        p.line([sign*19,-43,sign*57,-18],gold,3.5)
        p.line([sign*44,-18,sign*57,-18,sign*52,-30],gold,3.5)
      }
      plate(p,-85,87,'寄回家',true);plate(p,85,87,'自己带',false)
    }else{
      const lane=(j:number)=>(j-1)*102
      for(const j of [2,1,0]){
        const from=lane(2-j),to=lane(reflected(j,m.sea?.offset))
        const edge=j?'#a5c4dc':gold
        p.line([from,-25,to,28],ink,j?6:10)
        p.line([from,-25,to,28],edge,j?2:5)
        for(const [x,y] of [[from,-52],[to,57]]){
          if(!j)glow(p,x,y,44,gold,.75)
          p.circle(x,y,26,ink,edge,j?1.5:3)
          mark(p,mirrors[j],x,y,18,j?paper:gold)
        }
      }
    }
  }else if(shot==='lock'){
    const order=m.land.order
    glow(p,0,-21,92,gold,.46)
    if(a===2){
      p.sprite(m.enemy,-79,9,108)
      feedHearth(p,63,-41,1.28,0,false,t)
      for(const j of [-1,0,1]){
        const xx=78*j
        p.line([63,-6,xx,19,xx,32],ink,5)
        p.line([63,-6,xx,19,xx,32],gold,2)
      }
    }else p.sprite(m.enemy,0,13,111)
    if(a===3)chart(p,order,-144,65,288,0,t)
    else for(const [i,key] of order.entries()){
      const xx=(i-(order.length-1)/2)*78
      p.circle(xx,65,29,ink,i?paper:gold,2)
      if(a===2)for(let n=0;n<'一二三'.indexOf(key)+1;n++)mark(p,'火',xx+(n-'一二三'.indexOf(key)/2)*13,65,8,'#ffae58')
      else mark(p,key,xx,65,15,i?paper:gold)
    }
  }else{
    const first=!a
    p.sprite(m.player.index,-99,17,91)
    if(first){
      p.sprite(m.enemy,98,21,88)
      cloud(p,94,2,52-19*f)
      stream(p,-60,-15,58,-15,f,22,gold,3)
    }else vessel(p,99,17,a,true,t,1)
    p.icon('go',0,-7,32,gold)
    if(m.brief||m.formation)lineup(p,m,0,64,(m.brief??m.formation)!)
    else if(first){
      p.icon('book',-100,62,38,white)
      p.icon('go',-57,62,21,mint)
      for(let j=0;j<2;j++)flameSlot(p,-14+j*44,62,true,1.5)
      p.icon('go',69,62,20,mint);emblem(p,m.player.id,0,113,87,49)
    }else if(shot==='password'){
      seaLesson(p,m,0,64)
    }else{
      const path=openingMoves(m)
      path.forEach((k,j)=>{
        const xx=(j-(path.length-1)/2)*82
        if(j)p.icon('go',xx-41,65,18,mint)
        p.circle(xx,65,30,ink,red,1.5)
        emblem(p,m.player.id,['light','guard','burst'].indexOf(k),xx,89,48)
      })
    }
  }
  ctx.restore()
}

export function chronicle(p:Paint,u:Frame,page:Page,w:number,h:number,now:number){
  const m=u.model,{beat,c,count}=page,[shot,speaker,title,line,second,action]=beat
  const side=h<530,wide=!side&&w>=835,W=side?Math.min(520,w*.53):wide?Math.min(526,w*.45):Math.min(w-18,535)
  const H=side?Math.min(249,h-6):wide?294:h<611?213:241,x=side?w-W/2-6:wide?w-W/2-w*.045:w/2,L=x-W/2,Y=side?(h-H)/2:wide?(h-H)/2+35:h-H-13
  const sea=c.key.startsWith('sea-')
  const fade=u.reduced?1:ease(unit((now-c.at)/420))
  const coast=sea?5:shot==='lamps'?11:shot==='reunion'?10:rescueCoast(m)
  backdrop(p,coast,w,h,.5)
  p.box(0,0,w,h,0,p.grad(0,h,'#031529ed','#092f4ebc','#04213ad0','#031728f2'))
  const tw=wide||side?L-12:w,artX=wide||side?L/2:w/2
  const artY=side?64:wide?83:h<611?95:129
  const space=side?h-artY-4:(wide?h-48:Y)-artY
  const bw=wide?tw:Math.min(tw,space*1.62)
  // Continue the brass frame in the margins of tall screens, clear of the
  // illustration and of the page controls. Never use a clickable silhouette.
  const inset=(space-bw*228/340)/2
  if(inset>54&&!wide&&!side){
    for(const d of [-1,1]){
      const cy=artY+space/2+d*(space-inset)/2
      for(const dir of [-1,1]){
        const x=artX+dir*11
        p.line([x,cy,x+dir*bw*.15,cy,x+dir*bw*.18,cy+d*4,x+dir*bw*.25,cy+d*4],'#ffdb8c97',1)
        p.circle(x+dir*bw*.25,cy+d*4,2,'#ffe0a0')
      }
      glow(p,artX,cy,25,gold,.18)
      flare(p,artX,cy,6,paper)
    }
  }
  p.c.save()
  p.c.beginPath();p.c.rect(artX-bw/2,artY,bw,space);p.c.clip()
  p.c.globalAlpha*=.85+.15*fade
  const sail=!c.manual&&c.key==='start'&&c.part===count-1&&directDeparture(m)
  const strip=sail&&shot==='clue'
  const height=strip?Math.min(72,space*.30):0
  illustration(p,u,page,artX,artY,bw,space-height,fade,u.reduced?1:unit((now-c.at)/(shot==='fork'?1260:shot==='signal'&&m.area?1570:shot==='reunion'?1300:840)))
  if(strip){
    const scale=Math.min(bw/310,height/63)
    p.c.save();p.c.translate(artX,artY+space-height/2);p.c.scale(scale,scale)
    p.box(-148,-30,296,60,17,'#041e36de','#45768b')
    if(m.guest?.pet==='F04'){
      p.sprite(m.guest.actor.index,-76,25,51)
      artPart(p,'shield',-29,0,27)
      p.text('+'+m.guest.shield,-2,0,19,mint)
      p.icon('fog',40,0,23,'#cebcff')
      p.text('−'+m.guest.damage,71,0,19,paper)
    }else if(m.brief)lineup(p,m,0,0,m.brief)
    else if(m.area)seaLesson(p,m,0,0)
    else portLesson(p,m,0,0,p.time)
    p.c.restore()
  }
  p.c.restore()
  p.heading=title+(/[？！]$/.test(title)?'':'。')+speaker+'说，'+line+second
  const name=sea?'第二章　逆潮归航':m.stage.node+'　'+m.land.name
  const z=side?artX:wide?x:w/2
  p.text(name,z,wide?Y-94:side?15:32,wide?19:15,mint,'center',side?tw-110:wide?W:w-130,800,ink)
  p.text(title,z,wide?Y-47:side?43:h<611?71:89,wide?35:h<611?24:29,white,'center',side?tw-116:W-10,900,ink)
  if(u.voice){
    const v=p.button('plot-say','朗读这一幕',side?L-60:w-60,10,50,50)
    medallion(p,(side?L:w)-35,35+v,22);p.icon('sound',(side?L:w)-35,35+v,23,paper)
  }
  if(c.manual||m.screen==='story'||sea){
    const v=p.button('plot-exit',c.manual?'回故事':sea?'回航图':'回海图',10,10,50,50)
    medallion(p,35,35+v,22);p.icon('back',35,35+v,21,paper)
  }
  panel(p,L,Y,W,H)
  const sy=Y+(wide?50:37)
  if(speaker==='小星'||speaker==='油船长'){
    if(!m.area&&(shot==='red'||shot==='green'))cut(p,shot==='red'?'ferry':'tender',L+42,sy,48)
    else portrait(p,L+42,sy,wide?28:24,speaker==='油船长')
  }else if(!speakerBadge(p,speaker,L+43,sy,wide?30:25))p.sprite(sea?13:m.guideArt,L+44,sy+23,wide?72:56)
  p.text(speaker,L+74,sy,wide?23:19,gold,'left',W-166)
  for(let i=0;i<count;i++)p.circle(L+W-31-16*(count-1-i),sy,i===c.part?5:3,i===c.part?gold:i<c.part?mint:'#51728d')
  const yy=sy+(wide?56:H<220?39:48)
  for(const [j,s] of [line,second].entries())p.text(s,x,yy+j*(wide?40:H<220?29:32),wide?22:18,j?paper:white,'center',W-34)
  const y=Y+H-(wide?87:71),b=wide?61:53
  const prev=c.part>0
  if(prev){
    const off=p.button('plot-prev','上一幕',L+18,y,b,b)
    tablet(p,L+18,y+off,b,b,'#246488','#08283b','#92bbcd')
    p.icon('back',L+18+b/2,y+b/2+off,24,paper)
  }
  const margin=prev?b+8:0
  p.pill('plot-next-'+c.key+'-'+c.part,c.manual&&c.part===count-1?'看完了':action+'  ›',L+18+margin,y,W-36-margin,b,true,wide?21:17)
}
