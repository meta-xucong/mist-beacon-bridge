import type {Frame} from './model.ts'
import {type Paint,gold,ink,mint,paper,white} from './paint.ts'
import {panel,medallion,tablet,artPart} from './atelier.ts'
import {age,celebration,corona,flare,glow,unit} from './shine.ts'
import {backdrop} from './harbor.ts'
import {weasel,souvenir} from './leafFriend.ts'
import {crestWave} from './rigging.ts'
import {breaker} from './weather.ts'
import {tideCrown} from './keepsakes.ts'
import {finger} from './pictures.ts'
import {family} from '../domain/content.ts'
import {pearlAt,fast,catchGoal,aim,affinity,board,codeOf,emptyRun,essence,familyId,gearFor,goal,hauls,havens,helpers,isBossPort,openPort,stars,surge,talents,tools} from '../domain/homeward.ts'

const sea='#0c2747',rose='#ff8d83'
const dyes=['#83ffc2','#7aeaff','#ffac70']
const glyphs=['leaf','bubble','flame'] as const

function vista(p:Paint,i:number,x:number,y:number,w:number,h:number){
  const c=p.c
  p.box(x,y,w,h,14,sea)
  c.save();c.clip();c.translate(x,y)
  backdrop(p,isBossPort(i)?11:i<4?[4,5,7,10][i]:8+i%4,w,h,.45)
  p.box(0,0,w,h,0,p.grad(0,h,'#00163866','#132d5822','#04294ac9','#031930'))
  c.restore()
}
function pearl(p:Paint,x:number,y:number,r:number,on=true){
  if(on)glow(p,x,y,r*2.2,'#ffbcfc',.74)
  p.circle(x,y,r,on?p.grad(y-r,2*r,'#fffdf0','#ff99ec','#b555dd','#713ac9'):ink,on?paper:'#d096e1',1.7)
  if(on){p.circle(x-r*.32,y-r*.3,r*.3,white);flare(p,x+r*.72,y-r*.7,r*.74,gold)}
}
function crystal(p:Paint,x:number,y:number,r:number,k:number){
  const color=dyes[k],c=p.c
  c.save();c.translate(x,y);c.scale(r/30,r/30)
  glow(p,0,2,46,color,.6)
  p.line([-26,-8,0,-32,26,-8,19,14,0,30,-19,14],color,1,true)
  p.line([-23,-7,0,-29,23,-7,16,13,0,27,-16,13],['#08776a','#2656a1','#973743'][k],1,true)
  for(const d of [-1,1]){
    p.line([0,-28,22*d,-7,11*d,-11],white,1,true)
    p.line([0,26,11*d,10,22*d,-6],d===1?'#071b5263':color,1,true)
    p.line([0,-28,12*d,-10,0,-14],color,1,true)
    p.line([0,26,11*d,10,0,15],'#ffffff80',1,true)
  }
  artPart(p,glyphs[k],0,-1,22,23)
  c.restore()
}
// A ray swims by rippling the leading and trailing edges in opposite phase.
// Its four eyes and centre gem change colour when the second swell arrives.
function ray(p:Paint,x:number,y:number,r:number,storm=false){
  const c=p.c,t=p.time*(storm?3.2:2.2),hue=storm?'#ff8c89':'#71efff'
  c.save();c.translate(x,y+Math.sin(t)*r*.045);c.scale(r/100,r/100)
  glow(p,0,0,108,hue,.56)
  c.beginPath();c.moveTo(0,10);c.bezierCurveTo(4,53,-76,10,-66+7*Math.sin(t),55)
  c.strokeStyle='#202149';c.lineWidth=5;c.stroke()
  c.strokeStyle=hue;c.lineWidth=1.3;c.stroke()
  for(const d of [-1,1]){
    c.save();c.scale(d,1)
    const fin=-19+17*Math.sin(t)
    c.beginPath();c.moveTo(-2,-26);c.bezierCurveTo(32,-24,71,fin-26,100,fin)
    c.bezierCurveTo(74,fin+1,67,39,2,32);c.lineTo(-2,30);c.closePath()
    c.fillStyle=p.grad(-35,66,hue,storm?'#99287b':'#344898','#1b1e55','#130e39');c.fill()
    c.strokeStyle=gold;c.lineWidth=1.7;c.stroke()
    c.beginPath();c.moveTo(17,24);c.quadraticCurveTo(48,28,85,fin+1);c.quadraticCurveTo(48,15,17,16)
    c.fillStyle=hue;c.fill()
    for(let k=0;k<4;k++)p.circle(39+k*10,-3+(fin+7)*k/4,3-k*.36,k%2?hue:gold)
    c.restore()
  }
  p.circle(0,0,34,p.grad(-33,66,'#6086de','#132251','#3c235e'),gold,1.7)
  for(const d of [-1,1]){
    p.line([d*6,-20,d*34,-39,d*23,-12],gold,1,true)
    p.circle(17*d,1,8,'#070f2b',gold,2)
    p.circle(16*d,1,4,hue);p.circle(14*d,-1,1.5,white)
    p.circle(26*d,-8,2.3,hue)
  }
  p.line([-10,15,0,12,10,15],paper,2.5)
  p.line([0,-31,8,-19,0,-7,-8,-19],hue,2,true)
  flare(p,0,-19,8,white);c.restore()
}
function relic(p:Paint,n:number,x:number,y:number,r:number){
  if(n===2)souvenir(p,'mirror',x,y,r*1.17)
  else if(n===1){
    p.line([x-r*.25,y+r*.38,x+r*.12,y-r*.2],'#ffcc72',r*.13)
    artPart(p,'leaf',x,y-4,r*.97)
    p.circle(x+2,y-5,r*.09,gold)
  }else artPart(p,n===3?'lamp':'star',x,y,n===3?r*.69:r,r)
}
function buddy(p:Paint,k:number,x:number,y:number,r:number){
  if(!k)weasel(p,x,y,r,p.time,true)
  else{
    p.sprite(31,x,y+r*.48,r)
    glow(p,x+r*.28,y-r*.18,r*.39,gold,.7)
    artPart(p,'lamp',x+r*.28,y-r*.18,r*.27)
  }
}
function medal(p:Paint,x:number,y:number,n:number,r=9){
  for(let j=0;j<3;j++)p.star(x+(j-1)*r*2.35,y+(j===1?-r*.28:0),r,n>j?gold:'#567188')
}

export function homeward(p:Paint,u:Frame,w:number,h:number){
  if(!['homeward','breakers','salvage'].includes(u.panel))return false
  const m=u.model,v=m.homeward,t=p.time,ctx=p.c,W=Math.min(w-12,496),l=(w-W)/2+16,b=W-32,c=w/2,Y=(h-516)/2
  const i=Number(u.focus),k=i===1?0:1,map=u.panel==='homeward',net=u.panel==='salvage'
  const timer=age(u,'expedition',850,Date.now()),tide=map&&u.tab===1
  const totalStars=(from:number,to:number)=>havens.slice(from,to).reduce((n,_,j)=>{
    const r=v.ports[j+from]?.best
    return n+(r?stars(board(j+from,r)!):0)
  },0)
  const open=(j:number)=>openPort(v,m.total,m.goldFleet,j)
  const caption=(s:string,y:number,col=paper,size=18)=>p.text(s,c,Y+y,size,col,'center',b-8,800,ink)
  const confetti=()=>{
    ctx.save();ctx.translate(l,Y+60);celebration(p,b,348,timer,gold,true);ctx.restore()
  }
  panel(p,l-16,Y,W,516)
  const title=map?(tide?'六重潮汐':'逆潮归航'):net?'海上打捞':havens[i]
  p.heading=map&&!tide?'第二章 · '+title:title
  p.text(title,c,Y+33,22,gold,'center',b-94,800,ink)
  if(map&&!tide)p.text('第二章',c,Y+53,12,mint)
  const bx=l+b-19,by=Y+33+p.button('close',map?'回港':'返回',bx-24,Y+9,48,48)
  medallion(p,bx,by,18,false);p.icon(map?'exit':'back',bx,by,20)
  if(map){
    const count=tide?totalStars(5,11):totalStars(0,5)
    p.star(l+10,Y+34,10,gold);p.text(String(count),l+24,Y+34,15,paper,'left')
    for(let j=0;j<(tide?6:5);j++){
      const id=tide?j+5:j,wide=!tide&&j===4,port=v.ports[id],locked=!open(id),boss=isBossPort(id)
      const x=l+(wide||j%2===0?0:(b+8)/2),bw=wide?b:(b-8)/2,top=Y+68+Math.floor(j/2)*97
      const best=port?.best&&board(id,port.best),sailing=port?.run&&!board(id,port.run)!.end
      const y=top+p.button('port-'+id,havens[id]+(sailing?' 继续':''),x,top,bw,89,locked)
      const rim=locked?'#44627b':best?gold:mint
      vista(p,id,x,y,bw,89)
      p.box(x,y,bw,89,14,locked?'#071d37bc':'#03133153',rim,locked?1:2)
      const mid=x+bw*.5
      if(boss){
        ray(p,mid,y+30,wide?64:43,id===10)
        if(wide)for(let n=0;n<4;n++){
          const xx=mid+(n<2?-1:1)*bw*(n%2?.394:.285),yy=y+51+Math.sin(t*2+n)*2
          if(v.ports[n]?.best)artPart(p,'boat',xx,yy,bw*.105)
          else p.icon('ship',xx,yy,bw*.091,'#afc5db')
        }
      }
      else if(locked)p.icon('lock',mid,y+28,27,paper)
      else relic(p,gearFor(id)[0],mid,y+27,38)
      if(best)medal(p,x+26,y+14,stars(best),6.7)
      if(sailing)p.icon('play',x+bw-15,y+16,17,gold)
      if(!best&&!locked&&!sailing)flare(p,mid+18,y+13,7+Math.sin(3*t),gold)
      const hint=locked?(id<4?(id+1)+'-6':id===4?'救齐四船':''):best?best.step+' 招':sailing?'继续':''
      p.text(havens[id],mid,y+57,16,locked?'#bdd3e2':white,'center',bw-6,800,ink)
      if(hint)p.text(hint,mid,y+76,13,locked?paper:gold,'center',bw-6,700,ink)
      else if(!locked)p.icon('go',mid,y+76,18,mint)
    }
    if(!tide){
      for(let n=0;n<2;n++){
        const id=1+n*2,got=v.nets[n].length===3,active=!!v.ports[id]?.best
        const x=l+n*(b+8)/2,bw=(b-8)/2,y=Y+362+p.button('net-'+id,helpers[n]+' 打捞',x,Y+362,bw,61,!active)
        tablet(p,x,y,bw,61,active?'#1d7381':'#244059',sea,active&&!got?gold:'#638da0',active&&!got)
        ctx.globalAlpha=active?1:.55;buddy(p,n,x+30,y+30,53);ctx.globalAlpha=1
        const xx=x+56+(bw-59)*.5
        p.text(active?helpers[n]:havens[id],xx,y+21,14,active?gold:paper,'center',bw-61)
        if(!active)p.icon('lock',xx,y+43,16,paper)
        else if(got)p.icon('check',xx,y+43,18,mint)
        else p.text('打捞',xx,y+43,15,white)
      }
    }else{
      const unlocked=count===18
      glow(p,c,Y+395,59,unlocked?gold:mint,.38)
      if(unlocked)tideCrown(p,c-66,Y+393,42)
      else artPart(p,'star',c-64,Y+394,42)
      p.text(unlocked?'潮汐之冠':count+' / 18',c+18,Y+394,21,gold)
    }
    if(tide||open(5))p.pill(tide?'rescueMap':'tideMap',tide?'回四岛救援':'六重潮汐   ›',l,Y+441,b,54,true,17)
    else{
      const n=[0,1,2,3].filter(a=>v.ports[a]?.best).length
      p.box(l,Y+440,b,55,13,sea,'#497a94')
      breaker(p,l+29,Y+468,21,t)
      artPart(p,'boat',l+b-29,Y+468+Math.sin(t*2)*2,39)
      p.text(n===0?'逆潮卷走了四艘船':n===4?'风眼里的吞潮鳐！':'小船归港   '+n+' / 4',c,Y+468,17,paper,'center',b-103)
    }
    return true
  }
  if(net){
    const n=v.nets[k].length,got=n===3,x=c+(k?1:-1)*b*.21,other=2*c-x
    vista(p,i,l,Y+65,b,347)
    const lake=Y+277+Math.sin(t*2)*4
    crestWave(p,x,lake+46,91,t)
    buddy(p,k,other,lake-83,Math.min(142,b*.39))
    for(let j=0;j<3;j++){
      const xx=c+(j-1)*42
      if(n>j)p.star(xx,Y+96,13,gold)
      else p.circle(xx,Y+96,8,ink,paper)
    }
    if(!got){
      const names=k?['点亮','拉起','挂灯']:['折船','放船','捞起']
      const xx=n===1?c:x
      if(n===1)p.line([other,lake-44,xx,lake+27],paper,3)
      const yy=lake+p.button('haul-'+hauls[k][n],names[n],xx-51,lake-51,102,102)
      glow(p,xx,yy,85,gold,.8);corona(p,xx,yy,50,t,gold)
      if(k)artPart(p,n===0?'flame':n===1?'ring':'lamp',xx,yy,55,71)
      else artPart(p,n===0?'leaf':n===1?'boat':'chest',xx,yy,78)
      finger(p,xx+28,yy+17,t)
      caption(names[n],372,gold,22)
      p.pill('back','返回',l,Y+441,b,54,false)
    }else{
      glow(p,x,lake,93,gold,.66)
      artPart(p,k?'shield':'leaf',x,lake,91)
      caption(helpers[k]+'加入！',340,gold,23)
      caption(k?'替你挡一次浪':'第一击 +1',379)
      p.pill('back','一起出发',l,Y+441,b,54,true)
      confetti()
    }
    return true
  }
  const row=v.ports[i],run=row?.run??emptyRun(v),state=board(i,run)!
  const boss=isBossPort(i),f=Math.floor(u.tab/10),tool=u.tab%10
  const chosen=m.roster.find(a=>a.id===familyId(f))!
  const sail=Y+131+Math.sin(t*2)*3
  if(state.end){
    const won=state.won,canHaul=won&&[1,3].includes(i)&&v.nets[k].length!==3
    vista(p,i,l,Y+66,b,346)
    const allGold=i>=5&&totalStars(5,11)===18
    glow(p,c,Y+189,131,won?gold:mint,.6)
    if(won){
      crestWave(p,c,Y+256,136,t)
      if(boss)for(const d of [-2,-1,1,2])artPart(p,'boat',c+d*b*.19,Y+145+Math.abs(d)*12,43)
      artPart(p,'boat',c,Y+206,130)
      p.sprite(chosen.index,c,Y+230,87)
      if(run.aid&1)buddy(p,0,c-88,Y+233,77)
      if(run.aid&2)buddy(p,1,c+88,Y+233,77)
      if(allGold){
        const cy=Y+154-39*(1-timer)**2
        glow(p,c,cy,39,gold,.64)
        tideCrown(p,c,cy,47)
        flare(p,c+18,cy-8,7,gold)
      }
      medal(p,c,Y+106,stars(state),22)
      caption(allGold?'潮汐之冠！':i===4?'四船归港！':i===10?'风眼平静了！':'小船得救了！',296,gold,23)
    }else{
      p.sprite(chosen.index,c,Y+244,139)
      crestWave(p,c,Y+235,106,t)
      caption('再来一次？',288,gold,23)
    }
    const r=row?.best&&board(i,row.best)
    for(let n=0;n<3;n++)p.icon('heart',c-89+22*n,Y+340,21,n<state.hearts?rose:'#62718b')
    p.icon('sword',c+12,Y+340,22,paper)
    p.text(state.step+' / '+goal(i),c+32,Y+340,19,fast(state)?mint:paper,'left')
    if(r&&won){
      if(i>=5){
        pearl(p,c-76,Y+380,9,!!state.pearls)
        p.text(state.pearls+' / '+catchGoal(i),c-56,Y+380,16,state.pearls===catchGoal(i)?mint:rose,'left')
      }
      p.text('最佳  '+r.step+' 招',c+(i>=5?43:0),Y+380,16,mint)
    }
    else caption('迎着浪花打',382,mint)
    if(!won)p.pill('retryPort','再试一次',l,Y+441,b,54,true)
    else{
      p.pill('retryPort','再挑战',l,Y+441,b*.38,54,false,16)
      p.pill(canHaul?'net-'+i:'back',canHaul?'打捞  ›':'回航图',l+b*.38+8,Y+441,b*.62-8,54,true)
      confetti()
    }
    return true
  }
  if(state.step){
    const xx=l+19,yy=Y+33+p.button('retryPort','重新挑战',l-4,Y+9,48,48)
    medallion(p,xx,yy,17,false);p.icon('reset',xx,yy,19)
  }
  vista(p,i,l,Y+63,b,223)
  const danger=surge(state),xs=[0,1,2].map(n=>l+b*(n+.5)/3)
  if(boss){
    ctx.save()
    ctx.beginPath();ctx.rect(l,Y+63,b,223);ctx.clip()
    p.box(l,Y+63,b,223,14,p.grad(Y+63,223,state.wave?'#5f143cd9':'#172468bb','#192a5ca8','#0021408a'))
    for(const dir of [-1,1]){
      const xx=c+b*.36*dir,yy=Y+137+8*Math.sin(t*2+dir)
      if(state.wave){
        glow(p,xx,yy,65,'#a38aff',.67)
        p.line([xx,Y+60,xx-dir*14,yy-28,xx,yy-34,xx-dir*23,yy+4],paper,1.7)
      }
      ctx.save();ctx.translate(xx,yy);ctx.scale(dir,1);ctx.globalAlpha=.63
      breaker(p,0,0,29,t);ctx.restore()
    }
    ctx.restore()
  }
  // Ropes visibly disappear as their crystals break.
  for(let j=0;j<3;j++)if(state.left[j]){
    const line=[c+(j-1)*26,sail+13,(xs[j]+c)/2,sail+58,xs[j],Y+218]
    p.line(line,ink,7);p.line(line,j===danger?'#fff6c1':'#dda670',3.6)
    const z=(t*1.4)%1
    if(j===danger)flare(p,line[0]+(xs[j]-line[0])*z,line[1]+(Y+210-line[1])*z,7,gold)
  }
  if(boss){
    ray(p,c,sail-1,b*.255,!!state.wave)
    for(let n=0;n<2;n++)p.circle(c+16*n-8,Y+80,5,n<=state.wave?gold:ink,paper,1.3)
  }else{
    crestWave(p,c,sail+30,72,t)
    artPart(p,'boat',c,sail,86)
    p.sprite(chosen.index,c,sail+13,47)
    if(run.aid&1)buddy(p,0,c-51,sail+12,42)
    if(run.aid&2)buddy(p,1,c+51,sail+12,42)
  }
  p.box(l+5,Y+68,86,26,13,'#041834d9')
  for(let j=0;j<3;j++)p.icon('heart',l+18+20*j,Y+81,20,state.hearts>j?rose:'#657387')
  if(state.ward)artPart(p,'shield',l+78,Y+81,17,21)
  p.box(l+b-92,Y+68,87,26,13,'#041834d9')
  p.icon('sword',l+b-78,Y+81,17,paper)
  p.text(state.step+' / '+goal(i),l+b-42,Y+81,15,state.step>=goal(i)?paper:gold)
  if(i>=5){
    for(let n=0;n<catchGoal(i);n++)pearl(p,l+b-18-n*23,Y+110,8,n<state.pearls)
  }
  for(let j=0;j<3;j++){
    const xx=xs[j],power=state.left[j],hot=danger===j
    if(!power){p.icon('check',xx,Y+226,24,mint);crestWave(p,xx,Y+233,42,t);continue}
    const mark=affinity(state,j),a=aim(state,f,j,tool),catchable=j===pearlAt(state)
    const down=p.button('crystal-'+state.step+'-'+j,(hot?'拦浪 ':catchable?'捞珠 ':'')+essence[mark]+'晶，打掉 '+a.damage[j]+(a.hurt?'，失去一颗心':''),xx-b/6+2,Y+161,b/3-4,121)
    const yy=Y+219+down
    if(hot){
      breaker(p,xx-24,yy-42+2*Math.sin(3*t),18,t)
      crestWave(p,xx,yy+27,54,t)
      p.circle(xx,yy,36,'#0e47677f',gold,2.5)
      corona(p,xx,yy,38,t,gold)
      p.line([xx-8,yy-50,xx,yy-40,xx+8,yy-50],gold,4)
    }
    crystal(p,xx,yy,hot?30:26,mark)
    if(catchable)pearl(p,xx+14,yy-22+2*Math.sin(3*t),11)
    const span=Math.min(10,(b/3-19)/power)
    for(let h=0;h<power;h++){
      const px=xx+(h-(power-1)/2)*span
      p.box(px-span*.43,yy+33,span*.86,7,2,h<a.damage[j]?gold:'#456185',paper,.85)
    }
    const yy2=yy+52
    p.box(xx-32,yy2-11,64,22,11,ink)
    if(a.hurt){p.icon('heart',xx-18,yy2,15,rose);p.text('−1',xx+5,yy2,14,rose)}
    else{
      if(hot||tool===4||a.ward)artPart(p,'shield',xx-19,yy2,14,16)
      else p.icon('sword',xx-19,yy2,15,mint)
      p.text('×'+a.damage[j],xx+6,yy2,15,a.match?gold:white)
    }
    if(hot&&!state.step&&i===0)finger(p,xx+21,yy+2,t)
  }
  const list=gearFor(i),bw=(b-6*(list.length-1))/list.length
  for(const [j,a] of list.entries()){
    const lock=state.spent||m.total<6*a,x=l+j*(bw+6),on=a===tool
    const y=Y+294+p.button('relic-'+a,tools[a-1]+(on?' 收起':' 使用'),x,Y+294,bw,56,lock)
    tablet(p,x,y,bw,56,on?'#298f82':lock?'#22394c':'#245979',sea,on?gold:lock?'#41536a':'#80c9d3',on)
    ctx.globalAlpha=lock?.46:1
    if(boss){
      relic(p,a,x+bw/2,y+20,29)
      p.text(tools[a-1],x+bw/2,y+43,13,on?gold:paper,'center',bw-5)
    }else{
      relic(p,a,x+31,y+28,38)
      p.text(tools[a-1],x+61,y+28,18,on?gold:paper,'left')
      p.text(['','重击 +2','双击','全体 +1','挡浪'][a],x+bw-42,y+28,15,gold,'right')
    }
    ctx.globalAlpha=1
    if(lock||on)p.icon(lock&&!state.spent?'lock':'check',x+bw-14,y+(boss?14:28),17,lock?paper:gold)
  }
  const preview=aim(state,f,danger,tool)
  const name=chosen.name+'   ·   '+talents[f]
  p.text(name,l+4,Y+370,16,preview.gift?gold:paper,'left',b*.51)
  const result=preview.damage.reduce((sum,a)=>sum+a,0)
  if(preview.heal)p.icon('heart',l+b-103,Y+370,17,rose)
  p.text('拦浪   ×'+result,l+b-4,Y+370,16,mint,'right')
  const count=Math.min(5,m.roster.length),ww=Math.min((b-(count-1)*6)/count,75)
  m.roster.forEach((pet,j)=>{
    const id=codeOf(pet.id),on=f===id,many=m.roster.length>5
    const len=Math.min(count,m.roster.length-5*Math.floor(j/5)),h=many?51:99
    const x=c+(j%5-len*.5)*(ww+6)+3,top=Y+390+Math.floor(j/5)*54
    const y=top+p.button('bring-'+id,pet.name+' '+talents[id],x,top,ww,h)
    const color=essence.indexOf(family(pet.id).element),xx=x+ww*.5
    const test=aim(state,id,danger,tool)
    tablet(p,x,y,ww,h,on?'#2d8f9b':'#163e55',sea,on?gold:'#32647c',on)
    p.sprite(pet.index,xx,y+(many?44:68),Math.min(ww,many?45:64))
    p.circle(x+10,y+10,9,ink,dyes[color])
    artPart(p,glyphs[color],x+10,y+10,13,14)
    if(on){p.circle(x+ww-8,y+8,8,gold);p.icon('check',x+ww-8,y+8,13,ink)}
    if(!many)p.text(pet.name,xx,y+82,14,on?gold:paper,'center',ww-3)
    const d=test.damage.reduce((sum,a)=>sum+a,0)
    if(d>result){p.circle(x+ww-8,y+h-9,9,mint);p.text('↑',x+ww-8,y+h-9,15,ink)}
  })
  if(run.log&&timer<.62){
    const last=board(i,{aid:run.aid,log:run.log.slice(0,-3)})!
    const progress=unit(timer/.62),target=xs[Number(run.log.at(-2))],x=c+(target-c)*unit(progress*3)
    const y=Y+299-82*unit(progress*3)
    if(last.pearls<state.pearls)pearl(p,target+(l+b-18-target)*progress,Y+204-94*progress,11)
    if(last.hearts>state.hearts){
      const top=Y+86-18*progress
      p.icon('heart',l+58,top,21,rose);p.text('−1',l+80,top,16,rose,'center',50,900,ink)
    }
    ctx.save();ctx.globalAlpha=1-progress**2
    if(progress<.45)p.line([c,Y+289,x,y],mint,4)
    flare(p,x,y,20+Math.sin(progress*Math.PI)*23,white)
    for(let n=0;n<9;n++){
      const a=n*2.4,r=progress*49
      p.star(x+Math.cos(a)*r,y+Math.sin(a)*r,5*(1-progress),n%2?gold:mint)
    }
    ctx.restore()
  }
  return true
}
