import {total} from '../domain/cup.ts'
import {type Frame} from './model.ts'
import {spread,type Paint,gold,ink,paper,mint,clamp} from './paint.ts'
import {artPart,panel,tablet} from './atelier.ts'
import {glow,flare,stream} from './shine.ts'
import {crestWave} from './rigging.ts'
import {crystal,pearl} from './tideFeedback.ts'
import {ray,windEye} from './seaFoes.ts'
import {breaker} from './weather.ts'
import {relic} from './tideArt.ts'
import {train,honor,colors,shell} from './seaLights.ts'
import {backdrop} from './harbor.ts'
import {charts,chartFor,canPay,paid,doubleGold,paints,prices,purse,limit,awards,pace,personal,rating,replay,targets,freshFestival,type Round,type Festival} from '../domain/festival.ts'

const rose='#ff99a5',blue='#a1efff'
const name=(c:number)=>c%2?'风眼':'吞潮鳐'
const gear=['金锤','双雷']
export function weapon(p:Paint,n:number,x:number,y:number,r:number){
  if(!n)relic(p,1,x,y,r)
  else{
    glow(p,x,y,r*.6,blue)
    for(const d of [-1,1])p.icon('bolt',x+r*.16*d,y+r*.075*d,r*.85,d>0?paper:blue)
  }
}
export function scene(p:Paint,l:number,y:number,w:number,h:number,i:number){
  p.box(l,y,w,h,15,'#123d65')
  const ctx=p.c
  ctx.save();ctx.clip();ctx.translate(l,y)
  backdrop(p,i%2?11:8,w,h,.58)
  p.box(0,0,w,h,0,p.grad(0,h,'#08183658',i%2?'#41216540':'#041c3d44','#061f38ed'))
  ctx.restore()
}
export function foe(p:Paint,c:number,x:number,y:number,r:number,turn=0,second=false){
  if(c%2)windEye(p,x,y,r*.8,turn,second)
  else ray(p,x,y,r,second)
}
export function iconButton(p:Paint,id:string,label:string,x:number,y:number,icon:string,hot=false){
  const dy=p.button(id,label,x-23,y-23,46,46)
  p.circle(x,y+dy,19,'#0b3551',hot?gold:'#6599ac',1.5)
  p.icon(icon,x,y+dy,19,hot?gold:paper)
}
export function boat(p:Paint,u:Frame,x:number,y:number,size:number,style?:number){
  const cy=y+3*Math.sin(p.time*2)
  crestWave(p,x,cy+size*.34,size*.64,p.time)
  train(p,style,x-size*.19,cy+size*.32,size,p.time,u.model.cups)
  artPart(p,'boat',x,cy,size)
  p.sprite(u.model.squad[0].index,x+size*.11,cy+size*.2,size*.56)
}
export function rowStars(p:Paint,x:number,y:number,n:number,r:number){
  for(let i=0;i<3;i++)p.star(x+r*(i-1)*2.45,y-(i===1?r*.24:0),r,i<n?gold:'#476682')
}
function wallet(p:Paint,u:Frame,x:number,y:number){
  shell(p,x-19,y+3,12);p.text(String(u.model.shells),x+12,y,16,gold)
}

function lobby(p:Paint,u:Frame,l:number,y:number,w:number,f:Festival,gap:number){
  let c=l+w/2
  const m=u.model,day=chartFor(m.day),a=u.tab,now=day===a
  const r=f.run,active=r&&!replay(r.chart,r.weapon,r.line)!.end
  const k=active?r.chart:a
  const title=name(k),t=p.time
  p.heading='双潮赛，'+title+'，第'+(k+1)+'图'
  p.text('双潮赛',c,y+30,21,gold)
  wallet(p,u,l+w-32,y+30)
  scene(p,l,y+60,w,159,k)
  foe(p,k,c,y+127,Math.min(103,w*.33),Math.floor(t),true)
  crestWave(p,c,y+185,w*.42,t)
  p.box(c-82,y+179,164,31,15,'#051c36df','#4b93ac')
  p.text((active?'继续':now?'今日':'练习')+' · '+title+'  '+(k+1),c,y+195,16,paper)
  const half=(w-8)/2
  if(!active){
    iconButton(p,'fairPrev','上一张',l+26,y+130,'back')
    iconButton(p,'fairNext','下一张',l+w-26,y+130,'go')
  }
  if(gap){c+=gap;l+=gap;y-=258}
  if(!active){
    for(const n of [0,1]){
      const x=l+n*(half+8),mid=x+half/2,best=personal(f,k,n)
      const earn=now&&!m.dateHold&&canPay(f,m.day,n),done=now&&paid(f,m.day,n)
      const label=gear[n]+(earn?'，首胜得 '+purse+' 灯贝':done?'，今日已领取':'，挑战纪录')
      const top=y+229+p.button('race-'+n,label,x,y+229,half,130)
      tablet(p,x,top,half,130,n?'#28467b':'#865332',ink,n?blue:gold,earn)
      weapon(p,n,mid-30,top+26,33)
      p.text(gear[n],mid+12,top+25,18,paper)
      const col=n?blue:gold
      for(const d of [-1,1]){
        const xx=mid+d*27,hits=n?2:d<0?4:0
        crystal(p,xx,top+56,10,d<0?0:1)
        for(let j=0;j<4;j++)p.circle(xx+(j-1.5)*7,top+70,2.9,j<hits?col:ink,'#9db3c0',.7)
        if(hits)p.line([mid,top+40,xx,top+49],col,n?1.6:3.4)
      }
      rowStars(p,mid,top+85,best?rating(best):0,8)
      if(earn||done){
        shell(p,mid-29,top+112,11);p.text('+'+purse,mid,top+111,16,done?mint:gold)
        p.icon(done?'check':'play',mid+29,top+111,16,done?mint:paper)
      }else{
        p.icon('play',mid-29,top+111,15,mint)
        p.text(best?best.steps+' 手':'试一场',mid+9,top+111,15,paper)
      }
    }
  }else{
    const b=replay(r.chart,r.weapon,r.line)!
    weapon(p,r.weapon,c-49,y+254,39)
    p.text(gear[r.weapon]+' · '+(b.phase+1)+'/2',c+20,y+254,18,paper)
    for(let j=0;j<3;j++)p.icon('heart',c+24*(j-1),y+284,21,j<b.hearts?rose:'#44658b')
    p.pill(u.festivalAsk?'keepHeat':'dropHeat',u.festivalAsk?'保留':'换赛道',l,y+305,half,54)
    p.pill(u.festivalAsk?'confirmDrop':'resumeHeat',u.festivalAsk?'放弃本局':'继续',l+half+8,y+305,half,54,!u.festivalAsk)
  }
  for(let j=0;j<charts.length;j++){
    const x=l+(j+.5)*w/charts.length
    for(let n=0;n<2;n++){
      const top=personal(f,j,n)
      p.star(x,y+380+16*n,Math.min(7,w/42),top&&rating(top)===3?gold:top?mint:'#37536d')
    }
    if(j===k)p.box(x-w/24+2,y+369,w/12-4,38,7,'#fff1',paper)
    if(j===day)p.circle(x,y+413,2.6,mint)
  }
  const count=m.cups
  if(count)honor(p,count,c-47,y+430,15,t)
  else p.icon('cup',c-44,y+428,20,gold)
  p.text(count+' / 12',c+5,y+428,16,gold)
  if(f.wins.length===limit)p.icon('check',c+57,y+428,16,mint)
  if(u.cupMode&&u.cupMode!=='file'){
    const part=(w-12)/3
    p.pill(now||active?'back':'fairToday',now||active?'返回':'今日',l,y+453,part,52,false,15)
    p.pill('raceShop','换船迹',l+part+6,y+453,part,52,false,15)
    p.pill('cupDoor','联赛',l+2*part+12,y+453,part,52,true,16)
    return
  }
  const w1=now||active?w*.32:half
  p.pill(now||active?'back':'fairToday',now||active?'返回':'回到今日',l,y+453,w1,52)
  const bx=l+w1+8,bw=w-w1-8
  const dy=y+453+p.button('raceShop','换船迹，余额 '+m.shells+' 灯贝',bx,y+453,bw,52)
  tablet(p,bx,dy,bw,52,'#1c6871',ink,mint,true)
  train(p,f.wear??2,bx+bw*.42,dy+30,Math.min(56,bw*.38),p.time,count)
  artPart(p,'boat',bx+bw*.38,dy+23,32)
  p.text('换船迹',bx+bw*.7,dy+26,16,paper)
}

function dressing(p:Paint,u:Frame,l:number,y:number,w:number,f:Festival){
  const c=l+w/2,m=u.model,k=u.tab,owned=f.owned.includes(k),on=f.wear===k,cost=prices[k]
  p.heading='船迹 · '+paints[k]
  p.text('船迹',c,y+30,21,gold);wallet(p,u,l+w-31,y+30)
  scene(p,l,y+60,w,193,1)
  const r=Math.min(142,w*.34)
  boat(p,u,c+w*.16,y+151,r,k)
  p.text(paints[k],c,y+226,18,paper,'center',w,800,ink)
  const part=(w-12)/3
  for(const [i,label] of paints.entries()){
    const x=l+i*(part+6),mid=x+part*.5
    const yy=y+263+p.button('paint-'+i,'试装'+label,x,y+263,part,102,!!u.festivalAsk)
    tablet(p,x,yy,part,102,i===k?'#265477':'#153954',ink,i===k?colors[i]:'#3c6484',i===k)
    train(p,i,mid+part*.23,yy+32,Math.min(64,part*.7),p.time)
    p.text(label,mid,yy+58,16,paper)
    if(f.owned.includes(i))p.text(f.wear===i?'已装备':'已拥有',mid,yy+83,14,mint)
    else{shell(p,mid-13,yy+86,9);p.text(String(prices[i]),mid+10,yy+84,15,gold)}
  }
  if(!owned||u.festivalAsk){
    shell(p,c-53,y+405,14)
    const next=m.shells+(owned?cost:-cost)
    if(next<0)p.text('还差 '+(-next)+' 灯贝',c+14,y+403,17,gold)
    else{
      p.text(String(m.shells),c-21,y+403,17,paper)
      p.icon('go',c+9,y+403,17,mint)
      p.text(String(next),c+41,y+403,17,gold)
    }
  }else{
    p.icon('check',c-33,y+403,21,mint)
    p.text(on?'已装备':'试装中',c+14,y+403,16,mint)
  }
  const half=(w-8)/2
  if(u.festivalAsk){
    p.pill('keepPaint','留下',l,y+448,half,54,true)
    p.pill('paintRefund','退回 +'+cost,l+half+8,y+448,half,54)
  }else{
    p.pill(owned?'returnPaint':'back',owned?'退回':'返回',l,y+448,half,54)
    const lack=!owned&&m.shells<cost
    p.pill(lack?'earnPaint':owned?on?'paintOff':'paintWear':'paintBuy',lack?'去双潮赛':owned?on?'取下':'装备':'买下装备',l+half+8,y+448,half,54,!on,16)
  }
}
function result(p:Paint,u:Frame,l:number,y:number,w:number,f:Festival|undefined,b:Round){
  const c=l+w/2,k=b.chart,stars=rating(b),top=f&&personal(f,k,b.weapon)
  const me=!f?u.cup?.board?.me:undefined,got=f?u.festivalPrize??0:0
  p.heading=(b.won?'挑战成功':'再出发')+'，'+stars+' 星，'+b.steps+' 手，'+b.pearls+' 珠'
  p.text((me?'联赛':name(k))+' · '+gear[b.weapon],c,y+31,19,gold)
  scene(p,l,y+61,w,205,k)
  if(b.won){
    boat(p,u,c+w*.09,y+170,108,f?.wear)
    rowStars(p,c,y+101,stars,20)
    if(f&&doubleGold(f,k))p.icon('cup',l+w-26,y+94,28,gold)
    if(f&&doubleGold(f,k))honor(p,u.model.cups,l+w-26,y+96,17,p.time)
    if(got)for(let n=0;n<10;n++){
      const angle=n*2.4
      flare(p,c+Math.cos(angle)*w*.39,y+161+Math.sin(angle+p.time)*63,4+n%5,gold)
    }
  }else foe(p,k,c,y+156,97,b.turn,true)
  p.box(c-94,y+220,188,37,18,'#0b1d39dc','#4d8aa3')
  if(me){
    p.icon('cup',c-68,y+239,21,gold)
    p.text(me.rank?'第 '+me.rank+' 名':'待上榜',c-27,y+239,16,paper)
    p.star(c+16,y+239,9,gold)
    p.text(total(me)+' / 6',c+51,y+239,15,mint)
  }else if(got){
    shell(p,c-62,y+242,15)
    p.text('+'+got,c-29,y+239,19,gold)
    p.icon('go',c+6,y+239,15,mint)
    p.text(String(u.model.shells),c+44,y+239,20,paper)
  }else if(top){
    rowStars(p,c-53,y+240,rating(top),8)
    p.text('最佳 '+top.steps+' 手',c+32,y+239,16,mint)
  }else p.text('再试一次',c,y+239,16,paper)
  const half=(w-8)/2
  const goals=awards(b)
  for(const [j,on] of goals.entries()){
    const x=l+w*(j+.5)/3
    if(on)glow(p,x,y+293,22,gold,.55)
    p.star(x,y+293,14,on?gold:'#476682')
    if(j===0){
      p.icon('cup',x,y+333,30,on?gold:'#7487a4')
    }else if(j===1){
      for(const d of [-1,0,1])p.icon('heart',x+21*d,y+333,19,d+1<b.hearts?rose:'#44607a')
    }else{
      p.icon('sword',x-23,y+323,18,gold)
      p.text(b.steps+' / '+pace,x+10,y+323,14,b.steps<=pace?mint:rose)
      pearl(p,x-23,y+345,8,b.pearls>0)
      p.text(b.pearls+' / 2',x+10,y+345,14,b.pearls===2?mint:paper)
    }
  }
  if(me){
    p.pill('cupStart-'+b.weapon,'再挑战',l,y+378,half,53,!b.won)
    p.pill('cupStart-'+(1-b.weapon),'换'+gear[1-b.weapon],l+half+8,y+378,half,53,b.won)
    p.pill('back','看联赛榜',l,y+443,w,54)
    return
  }
  p.pill('reHeat','再挑战',l,y+378,half,53,!b.won)
  p.pill('otherHeat','换'+gear[1-b.weapon],l+half+8,y+378,half,53,b.won)
  p.pill('back','赛场',l,y+443,half,54)
  p.pill('raceShop','换船迹',l+half+8,y+443,half,54,false)
}
export function arena(p:Paint,u:Frame,l:number,y:number,w:number,r:{chart:number;weapon:number;line:string},f?:Festival){
  const b=replay(r.chart,r.weapon,r.line)!
  if(b.end)return result(p,u,l,y,w,f,b)
  const c=l+w/2,i=b.chart,t=p.time,tool=b.weapon,a=u.festivalAim
  const {hot,gem,choices,dir}=targets(b),pick=a===undefined?undefined:choices[a]
  const q=u.reduced?1:clamp((Date.now()-(u.demoAt??0))/540,0,1)
  const col=tool?blue:gold,dy=Math.sin(t*4)
  p.heading=name(i)+'，第'+(1+b.phase)+'阶段，第'+(b.steps+1)+'手，'+b.hearts+'心'
  p.text((f?name(i):'联赛 · '+name(i))+'   '+(b.phase+1)+' / 2',c,y+30,f?18:16,gold,'center',w-95)
  weapon(p,tool,l+w-26,y+30,33)
  scene(p,l,y+60,w,332,i)
  const offset=b.phase&&b.turn===0?Math.sin(q*Math.PI)*.16:0
  foe(p,i,c,y+151,Math.min(94,w*.31)*(1+offset),b.turn,!!b.phase)
  for(let k=0;k<3;k++)p.icon('heart',l+19+k*20,y+83,17,k>=b.hearts?'#354965':pick&&!pick.shield&&k===b.hearts-1?'#b77b83':rose)
  if(pick&&!pick.shield)p.icon('exit',l+19+(b.hearts-1)*20,y+83,17,paper)
  for(let k=0;k<2;k++){
    const x=c-11+k*22
    pearl(p,x,y+83,9,k<b.pearls)
    if(pick?.take&&k===b.pearls)p.circle(x,y+83,10+dy,'#ffdc6430',gold,1.7)
  }
  p.star(l+w-73,y+83,8,b.steps<pace?gold:'#627c96')
  p.icon('sword',l+w-55,y+83,16,paper)
  p.text(b.steps<pace?b.steps+' / '+pace:b.steps+' 手',l+w-26,y+83,14,paper)
  const xs=[0,1,2].map(j=>l+w*(j+.5)/3),cy=y+283
  // The tether goes to the live current. Preview the exact split before committing.
  const link=pick?.link
  if(pick&&a!==undefined&&link!==undefined&&link!==a&&pick.damage[link]){
    const x=xs[a],xx=xs[link]
    p.line([x,cy-19,(x+xx)/2,cy-78,xx,cy-19],col,2.5)
    stream(p,x,cy-19,xx,cy-19,u.reduced?.7:t*1.45%1,44,col,3)
  }else{
    const xx=c+Math.sin(t*3)*4*dir
    p.icon(dir===1?'go':'back',xx,cy-66,24,mint)
    for(const d of [-1,1])p.icon(dir===1?'go':'back',xx+d*22,cy-66,16,'#6eb9cc')
  }
  for(let j=0;j<3;j++){
    const x=xs[j],hp=b.left[j],option=choices[j],focused=a===j
    if(!hp||!option){p.icon('check',x,cy,26,mint);continue}
    const loss=pick?.damage[j]??0
    const desc=(focused?'出手':'瞄准')+['左','中','右'][j]+'晶，'+hp+' 格，'+option.damage.join('、')+'，'+(option.shield?'挡浪':'失一心')+(option.take?'，得珠':'')
    const yy=cy+p.button('aimHeat-'+b.steps+'-'+j,desc,x-w/6+3,cy-52,w/3-6,141)
    if(hot===j){
      glow(p,x,yy-18,46,'#5defff',.65)
      breaker(p,x,yy-25,35,t)
    }
    if(focused){
      glow(p,x,yy,39,col,.64)
      p.circle(x,yy,31+dy*2,'#17395662',col,2.4)
    }
    crystal(p,x,yy,24,j)
    if(gem===j)pearl(p,x+18,yy-25,12,true)
    if(hot===j){
      const dx=x-28
      p.line([dx-5,yy-40+dy*3,dx,yy-33+dy*3,dx+5,yy-40+dy*3],gold,3)
    }
    if(loss){
      p.circle(x,yy,15,'#071c36e8')
      p.text('−'+loss,x,yy,17,col)
    }
    for(let n=0;n<hp;n++){
      const px=x+(n-(hp-1)/2)*10
      if(n>=hp-loss)p.star(px,yy+40,5,col)
      else p.circle(px,yy+40,3.8,paper,'#63d3e0',1)
    }
    p.box(x-35,yy+54,70,28,12,focused?'#155c66':'#0b2944',focused?gold:'#4a7991')
    if(option.shield)artPart(p,'shield',x-23,yy+68,18,20)
    else p.icon('heart',x-23,yy+68,16,rose)
    p.text(option.shield?'✓':'−1',x-3,yy+68,14,option.shield?mint:paper)
    if(option.take)pearl(p,x+23,yy+68,8,true)
    else p.icon('play',x+22,yy+68,12,gold)
  }
  if(u.demoAt&&q<1&&b.steps){
    const j=Number(r.line.at(-1))
    stream(p,c,y+418,xs[j],cy,q,25,col,4)
    if(q>.45)flare(p,xs[j],cy,25*(1-q)+9,col)
  }
  const player=u.model.squad[0]
  if(f)train(p,f.wear,c-35,y+430,70,t,u.model.cups)
  p.sprite(player.index,c-37,y+440,47)
  weapon(p,tool,c+5,y+416,30)
  p.text(gear[tool],c+44,y+418,15,col)
  if(pick){
    const label=pick.take?'取珠':pick.shield?'挡浪':'出手'
    const dmg=pick.damage.reduce((n,k)=>n+k,0)
    p.pill('fireHeat-'+b.steps,label+'    ×'+dmg+(pick.shield?'':'    −1 心'),l,y+449,w,53,true)
  }else{
    // The first tap only aims. Use the same crystals here as on the board.
    p.icon('sword',c-68,y+475,24,paper)
    p.icon('go',c-39,y+475,18,mint)
    for(let j=0;j<3;j++)if(b.left[j])crystal(p,c+j*32-6,y+475,13,j)
    else p.icon('check',c+j*32-6,y+475,16,mint)
  }
}
export function fairScreen(p:Paint,u:Frame,w:number,h:number){
  const {side,gap,width}=spread(w,h,478)
  const b=width-30,l=(w-gap-b)/2,y=(h-(side?228:522))/2,f=u.model.homeward.festival??freshFestival()
  panel(p,l-15,side?y-49:y,width+gap,side?326:522)
  if(u.panel==='arena')arena(p,u,l,y,b,f.run!,f)
  else if(u.panel==='paints')dressing(p,u,l,y,b,f)
  else lobby(p,u,l,y,b,f,gap)
  if(!p.buttons.some(v=>v.id==='back'))iconButton(p,'back','返回',l+23,y+30,'back')
}
