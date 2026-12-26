import {type Paint,gold,paper,white,mint,ink} from './paint.ts'
import {artPart,tablet,panel,medallion} from './atelier.ts'
import {backdrop} from './harbor.ts'
import {vessel,tableau,plate,cargo} from './tale.ts'
import {flameSlot,braid,crestWave} from './rigging.ts'
import {cloud,breaker} from './weather.ts'
import {emblem} from './emblem.ts'
import {glow,flare,unit,ease,stream} from './shine.ts'
import {mark} from './locks.ts'
import {type currentPage} from './plot.ts'
import type {Frame} from './model.ts'
type Page=NonNullable<ReturnType<typeof currentPage>>

// The illustrated space is independent of the clickable battle. A still frame
// already shows the cause and its consequence, including with motion disabled.
function illustration(p:Paint,u:Frame,page:Page,x:number,top:number,width:number,height:number,f:number){
  const m=u.model,[shot]=page.beat,t=p.time,ctx=p.c
  const a=m.area
  if(['storm','sail','stage','anchor','road','clue'].includes(shot)){
    tableau(p,m,x,top,width,height,t,shot==='clue'?'stage':shot)
    return
  }
  const z=Math.min((width-6)/340,(height-5)/228,2.3)
  ctx.save()
  ctx.translate(x,top+height*.5);ctx.scale(z,z)
  const red='#ffd5a4'
  p.box(-169,44,338,65,18,p.grad(44,65,'#0b577664','#0b506dda','#051e38a6'))
  for(let i=0;i<25;i++){
    const q=(i*51+t*6)%310-155,y=50+(i*29)%50
    p.line([q-7,y,q+9,y+1],i%3?'#b1edff65':'#ffde856c',1.6)
  }
  const beacon=(xx:number,yy:number,lit:boolean)=>{
    if(lit)glow(p,xx,yy-28,57,gold,.88)
    artPart(p,'beacon',xx,yy,56)
    if(lit)flare(p,xx,yy-28,10,gold)
  }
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
  const shoreLamp=(xx:number,base:number,on:boolean)=>{
    p.box(xx-4,base-29,8,31,3,'#995a36',ink,1.6)
    p.box(xx-9,base-3,18,4,2,'#985329',gold,1)
    if(on){
      glow(p,xx,base-36,36,'#ffb736',.84)
      artPart(p,'lamp',xx,base-35,24,37)
      flare(p,xx,base-34,7+Math.cos(t*3+xx),gold)
    }else{
      p.box(xx-10,base-49,20,29,6,'#0c3949','#b79055',2)
      p.line([xx-12,base-44,xx+12,base-44],paper,2)
      p.circle(xx,base-34,4,'#487283')
    }
  }
  if(shot==='shoal'){
    const both=m.docking?.route==='escort'
    pier(-52,22,84)
    beacon(-10,-26,true)
    vessel(p,both?48:-109,57,0,true,t,.92)
    pier(86,48,81)
    for(const xx of [108,144])shoreLamp(xx,48,both)
    if(!both)braid(p,-139,51,-159,31,4,false,t)
    plate(p,-100,88,both?'两船到港':'油艇留岸',true)
    plate(p,101,88,both?'岸灯亮了':'岸灯没油',both)
  }else if(shot==='reunion'){
    const meet=page.c.part===1
    glow(p,74,-26,100,gold,.58)
    artPart(p,'house',86,-21,125)
    vessel(p,-106,58,3,false,t,.7,true)
    pier(-55,36,222)
    const starX=meet?38:-21+21*f
    const person=(xx:number,big:boolean)=>{
      ctx.save();ctx.translate(xx,36);ctx.scale(big?1.32:1,big?1.32:1)
      p.box(-11,-24,22,23,6,big?'#0e887b':'#bb3733',ink,2)
      p.line([-9,-21,0,-14,9,-21],paper,3)
      if(big)p.circle(10,-51,11,'#5b3229',ink,2)
      p.circle(0,-36,18,'#673a29',ink,2)
      p.circle(0,-34,15,'#ffce9b','#64331e',1)
      if(big)p.line([-16,-37,-11,-48,0,-53,16,-48,16,-37,6,-45,-3,-40],'#673a29',0,true)
      else{
        p.box(-17,-56,34,16,7,'#cc4935',ink,2)
        p.box(-15,-45,37,5,2,gold,ink,1)
        p.star(0,-49,6,gold)
        p.star(1,-8,5,gold)
      }
      for(const j of [-1,1]){
        p.circle(j*6,-34,2,ink)
        p.circle(j*9,-29,2.4,'#f87a61')
      }
      p.line([-3,-30,0,-28,3,-30],'#942726',2)
      ctx.restore()
    }
    person(starX,false);person(78,true)
    const sent=m.fleet['2-6']===2
    cargo(p,1,meet||sent?58:starX+15,21,25)
    p.icon('heart',meet?53:32,-61,28+f*7,'#fa667d')
    plate(p,56,89,meet?'团聚了':'星帆屿',false)
  }else if(shot==='red'||shot==='green'){
    const oil=shot==='green',bx=-63
    glow(p,bx,-10,102,oil?mint:gold,.44)
    vessel(p,bx-(1-f)*18,63,a,oil,t,1.52)
    plate(p,bx,89,oil?'绿星小艇':'红旗客船',oil)
    const goal=-bx*1.62
    if(oil){
      if(!a){
        pier(56,42,110)
        shoreLamp(91,42,true);shoreLamp(134,42,true)
      }else{
        artPart(p,'house',goal,-9,85)
        cargo(p,a,goal,33,40)
      }
    }else{
      artPart(p,'house',goal,1,95)
      p.icon('heart',goal,-54,28+Math.sin(t*3)*2,'#ff8896')
    }
    for(let j=0;j<3;j++){
      const xx=j*15+4
      ctx.save();ctx.translate(xx,13)
      p.icon('go',0,0,15,(u.reduced||j===Math.floor(t*3)%3)?gold:paper)
      ctx.restore()
    }
    plate(p,goal,83,oil?['岸灯','送信','送火','送图'][a]:'回家',oil)
  }else if(shot==='lamps'||shot==='home'){
    const n=Math.min(4,m.area)
    for(let j=0;j<4;j++){
      const xx=-120+j*80,yy=-10-(j%2)*28
      if(j)p.line([xx-65,yy+(j%2?28:-28),xx-17,yy],j<n?gold:'#afcfdd',2)
      beacon(xx,yy,j<n)
      if(j===3)artPart(p,'house',xx+19,yy+25,46)
      if(j<n)p.icon('check',xx,yy+36,21,mint)
      else{p.circle(xx,yy-27,8,'#233351',paper,1);p.line([xx-5,yy-22,xx+5,yy-32],paper,2)}
    }
    const tx=-120+80*n
    vessel(p,tx,89,a,false,t,.85)
    p.icon('go',tx+48,63,21,gold)
    if(a===1&&m.docking)shoreLamp(-122,88,m.docking.route==='escort')
  }else if(shot==='fleet'||shot==='fork'){
    const tie=shot==='fork'
    glow(p,-78,0,86,mint,.48);glow(p,81,0,88,gold,.48)
    if(tie){
      braid(p,-47,45,46,45,5,true,t)
      breaker(p,-113,7,36,t)
      artPart(p,'shield',-113,-25,48)
    }
    vessel(p,-81,60,a,true,t,1.09)
    vessel(p,79,60,a,false,t,1.37)
    if(!tie){
      cargo(p,a,-84,-72,43)
      p.icon('heart',77,-86,27,'#ff8e82')
    }
    plate(p,-81,89,tie?'挡浪护艇':'送'+['灯油','家书','火种','星图'][a],true)
    plate(p,79,89,tie?'牵住小艇':'送人回家',false)
  }else if(shot==='tide'){
    const boss=page.c.key==='sea-4'||page.c.key==='sea-10'
    glow(p,0,-39,78,gold,.5)
    if(boss)breaker(p,103,-31,57,t)
    vessel(p,0,-2,0,false,t,.91)
    for(const j of [-1,0,1]){
      const xx=j*103
      braid(p,j*26,-3,xx,46,4,true,t)
      if(j===-1)breaker(p,xx-13,22,29,t)
      p.line([xx,23,xx+24,49,xx,75,xx-24,49],['#25af82','#287cc5','#c06135'][j+1],0,true)
      p.line([xx,23,xx+24,49,xx,75,xx-24,49,xx,23],white,2)
      mark(p,['星','月','火'][j+1],xx,49,9,white)
    }
    if(page.c.part)artPart(p,'shield',-132,46,34)
    for(let j=-1;j<=1;j++)p.icon('heart',j*22,94,18,'#ff8887')
  }else if(shot==='lock'){
    const order=m.land.order
    glow(p,0,-21,92,gold,.46)
    p.sprite(m.enemy,0,13,111)
    for(const [i,key] of order.entries()){
      const xx=(i-(order.length-1)/2)*78
      p.circle(xx,65,29,ink,i?paper:gold,2)
      if(a===2)for(let n=0;n<'一二三'.indexOf(key)+1;n++)mark(p,'火',xx+(n-'一二三'.indexOf(key)/2)*13,65,8,'#ffae58')
      else mark(p,a===1?['月','日','星'][i]:key,xx,65,15,i?paper:gold)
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
    const opening=shot==='password'
    if(first||opening){
      if(!first)emblem(p,m.player.id,0,-120,88,47)
      p.icon('book',first?-100:-58,62,38,white)
      p.icon('go',first?-57:-15,62,21,mint)
      for(let j=0;j<2;j++)flameSlot(p,(first?-14:29)+j*44,62,true,1.5)
      if(first){p.icon('go',69,62,20,mint);emblem(p,m.player.id,0,113,87,49)}
    }else{
      const r=m.route
      const path=a===1?r?.lane==='light'?['light','guard']:['guard','light']:
        a===2?r?.armored?['light','light','burst']:['light','guard']:r?.wind??[]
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
  const wide=w>=835,W=wide?Math.min(526,w*.45):Math.min(w-18,535)
  const H=wide?294:h<611?213:241,x=wide?w-W/2-w*.045:w/2,L=x-W/2,Y=wide?(h-H)/2+35:h-H-13
  const sea=c.key.startsWith('sea-')
  const fade=u.reduced?1:ease(unit((now-c.at)/420))
  const coast=sea?5:shot==='lamps'?11:shot==='reunion'?10:shot==='shoal'?0:m.story.scene
  backdrop(p,coast,w,h,.5)
  p.box(0,0,w,h,0,p.grad(0,h,'#031625dc','#05193657','#002b44aa','#031728ea'))
  const tw=wide?L-20:w,artX=wide?L/2:w/2
  const artY=wide?83:h<611?95:129
  const space=(wide?h-48:Y)-artY
  const bw=wide?tw:Math.min(tw,space*1.62)
  p.c.save()
  p.c.globalAlpha*=.78+.22*fade
  illustration(p,u,page,artX,artY,bw,space,fade)
  p.c.restore()
  p.heading=title+(/[？！]$/.test(title)?'':'。')+speaker+'说，'+line+second
  const name=sea?'第二章　逆潮归航':m.stage.node+'　'+m.land.name
  const z=wide?x:w/2
  p.text(name,z,wide?Y-94:32,wide?19:15,mint,'center',wide?W:w-130,800,ink)
  p.text(title,z,wide?Y-47:h<611?71:89,wide?35:h<611?24:29,white,'center',W-10,900,ink)
  if(u.voice){
    const v=p.button('plot-say','朗读这一幕',w-60,10,50,50)
    medallion(p,w-35,35+v,22);p.icon('sound',w-35,35+v,23,paper)
  }
  if(c.manual||m.screen==='story'||sea){
    const v=p.button('plot-exit',c.manual?'回故事':sea?'回航图':'回海图',10,10,50,50)
    medallion(p,35,35+v,22);p.icon('back',35,35+v,21,paper)
  }
  panel(p,L,Y,W,H)
  const sy=Y+(wide?50:37)
  if(speaker==='小星'||speaker==='油船长'||speaker==='妈妈'){
    const green=speaker==='油船长'
    p.circle(L+42,sy,20,green?'#136c69':'#84332f',gold)
    if(green)cargo(p,0,L+42,sy,29)
    else if(speaker==='妈妈')p.icon('heart',L+42,sy,23,'#ff9998')
    else p.star(L+42,sy,13,gold)
  }else p.sprite(sea?13:m.guideArt,L+44,sy+23,wide?72:56)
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
