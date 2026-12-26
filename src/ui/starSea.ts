import type {Frame} from './model.ts'
import {type Paint,gold,ink,mint,paper,white} from './paint.ts'
import {panel,tablet} from './atelier.ts'
import {age,glow,flare,ease,corona} from './shine.ts'
import {freshSky,frontier,layout,voyage,columns,memories,wings,meridians,type Sky} from '../domain/starlight.ts'
import {board,personalBest,havens,stars} from '../domain/homeward.ts'
import {starRay,rayColors,skySeal} from './wakePrize.ts'
import {currentExit,reach,type Tile,type Grid} from '../domain/straits.ts'
import {areaName,halo,keyArt,keyLink,token,windArt,river,title,terrain,gust,lilac} from './straitArt.ts'
import {pearl} from './tideFeedback.ts'

const dusk='#668ba7'
// A committed state is replaced as a whole. Do not replay the full log at frame rate.
const atlas=new WeakMap<Sky,ReturnType<typeof memories>>()
function totals(s:Sky){
  let r=atlas.get(s)
  if(!r){r=memories(s);atlas.set(s,r)}
  return r
}
function fins(p:Paint,x:number,y:number,r:number,color:string){
  for(const d of [-1,1]){
    p.line([x,y,x+d*r*.35,y-r*.38,x+d*r,y-r*.68,x+d*r*.69,y,x+d*r*.19,y+r*.28],color,1,true)
    p.line([x+d*r*.21,y+r*.44,x+d*r*.55,y+r*.27],color,1.9)
  }
}
function jewels(p:Paint,x:number,y:number,n:number,m:number,space=19){
  for(let j=0;j<3;j++){
    p.star(x+j*space,y,space*.46,j<n?gold:dusk)
    if(j<m)pearl(p,x+(j+3.5)*space,y,space*.35)
    else p.circle(x+(j+3.5)*space,y,space*.29,'#1a3753',dusk,1.35)
  }
}
function lagoon(p:Paint,l:number,y:number,b:number,h:number,id:number){
  const c=p.c,t=p.time,k=id%4
  c.save()
  p.box(l,y,b,h,15,p.grad(y,h,['#1d1343','#36113e','#0a224d','#15214b'][k],'#1c467b','#11597c','#061e42'),'#50749a')
  c.clip()
  for(let i=0;i<4;i++){
    const x=l+b*(.16+.23*i+.06*Math.sin(.51*t+i*7))
    glow(p,x,y+h*(.15+.17*i),b*.46,['#507ffe','#f5948a','#24ecce','#ad75fa'][(k+i)%4],.28)
  }
  for(let j=0;j<12;j++){
    const points=[]
    for(let a=0;a<=24;a++){
      const k=a/24
      points.push(l+b*k,y+15+j*4+Math.sin(t*.6+6*k+j*.08)*18+18*k)
    }
    p.line(points,j%3?'#9cfff51a':'#728dff44',3)
  }
  for(let n=0;n<63;n++){
    const x=l+(Math.sin(n*37+12)*.48+.5)*b,v=y+(Math.sin(n*71)*.5+.5)*h
    if(n%8===0)flare(p,x,v,1.9+Math.sin(n+t),paper)
    else p.circle(x,v,.8,'#ffffff88')
  }
  for(let j=0;j<7;j++){
    const yy=y+h-12-j*4
    p.line([l-3,yy,l+b*.24,yy-4+3*Math.sin(t+j*.5),l+b*.6,yy+6,l+b*.9,yy-8,l+b+1,yy],'#78f9ea25',1.4)
  }
  c.restore()
}

function seals(s:Sky,page:number){
  let bits=0
  for(let j=0;j<4;j++){
    const id=page*4+j
    if(s.log[id]&&voyage(s,id,s.log[id])?.full)bits|=1<<j
    if(s.drift[id])bits|=16<<j
  }
  return bits
}
function mapBook(p:Paint,u:Frame,s:Sky,l:number,y:number,b:number){
  const c=l+b/2,{scores,perfect,stars:sum}=totals(s)
  const page=u.tab,pending=!!s.line&&s.line.length<layout(s).length
  p.heading='星图，第 '+(page+1)+' 页，满图 '+perfect
  const mask=seals(s,page)
  skySeal(p,c-50,y+33,24,page,mask)
  p.text('星图  '+(page+1),c+19,y+34,20,gold,'center',b-160)
  for(const next of [false,true]){
    const x=next?l+b-46:l
    const off=next?(page+1)*4>scores.length:!page
    p.button(next?'nextPage':'previousPage',next?'后一页':'前一页',x,y+10,46,48,off)
    p.circle(x+23,y+34,18,ink,off?dusk:mint,2)
    p.icon(next?'go':'back',x+23,y+34,21,off?dusk:paper)
  }
  lagoon(p,l,y+62,b,206,page)
  for(let j=0;j<4;j++){
    const id=page*4+j,r=scores[id],w=(b-20)/2
    const x=l+7+(j%2)*(w+6),z=y+70+Math.floor(j/2)*98,on=s.at===id
    const name=id<frontier(s)?meridians[j]:id>scores.length?'星海':areaName(layout(s,id))
    const off=id>scores.length||pending&&!on
    const yy=z+p.button('chart-'+id,'第 '+(id+1)+' 图 '+name,x,z,w,91,off)
    p.box(x,yy,w,90,10,on?'#123e56d9':'#091e40b9',on?gold:r?.full?mint:dusk,on?2:1)
    p.text((id+1)+'  '+name,x+w/2,yy+19,15,on?gold:white,'center',w-8)
    if(r){
      jewels(p,x+w/2-44,yy+45,r.stars,r.pearls,16)
      if(r.full)flare(p,x+w-10,yy+9,7,gold)
    }else p.icon(off?'lock':'play',x+w/2,yy+45,20,off?dusk:mint)
    if(r&&!(pending&&on)){
      p.star(x+w*.22,yy+70,9,r.full?gold:dusk)
      fins(p,x+w*.49,yy+71,12,s.drift[id]?mint:dusk)
      p.icon(off?'lock':'reset',x+w*.78,yy+69,17,off?dusk:paper)
    }else p.text(pending&&on?'继续':off?'·':'出发',x+w/2,yy+70,14,off?dusk:on?gold:mint)
  }
  p.star(l+19,y+292,10,gold)
  p.text(String(sum),l+37,y+292,15,paper,'left',55)
  p.text('满图  '+perfect,c,y+292,16,gold)
  starRay(p,l+b-38,y+291,52,s.skin)
  const cell=b/5
  for(let i=0;i<5;i++){
    const x=l+i*cell,off=perfect<wings[i],on=s.skin===i
    const yy=y+318+p.button('skin-'+i,['星蓝','翡翠','珊瑚','霞光','日冕'][i]+'双翼，满图 '+wings[i],x,y+318,cell-2,94,off||on)
    p.box(x,yy,cell-2,94,11,on?'#135754':ink,on?gold:'#497490',on?2:1)
    starRay(p,x+cell*.53,yy+30,Math.min(cell*.66,57),i)
    if(off){
      p.icon('lock',x+cell*.3,yy+69,16,paper)
      p.text(''+wings[i],x+cell*.66,yy+69,15,paper)
    }else if(on)p.icon('check',x+cell*.5,yy+69,19,gold)
    else p.text('换上',x+cell*.5,yy+69,14,mint)
  }
  p.pill('back','返回',l,y+440,b,52,true,17)
}
function records(p:Paint,u:Frame,s:Sky,l:number,y:number,b:number){
  const c=l+b*.5,v=u.model.homeward,rows=u.tab?6:5
  p.heading='本机战绩'
  p.text(u.copy?'副本 · 战绩':'本机战绩',c,y+33,21,gold)
  p.text('正式',l+b*.19,y+72,15,mint)
  p.text('V0.22',l+b*.56,y+72,15,paper)
  p.text('V0.24',l+b*.86,y+72,15,paper)
  for(let j=0;j<rows;j++){
    const i=j+(u.tab?5:0),z=y+89+40*j
    p.box(l,z,b,37,8,j%2?'#113657':'#092842')
    p.text(havens[i],l+9,z+19,14,white,'left',b*.38)
    for(const edition of [22,24] as const){
      const best=personalBest(v.ports[i],edition),r=best&&board(i,best)
      const x=l+b*(edition===22?.56:.86)
      if(r){
        for(let a=0;a<3;a++)p.star(x+(a-1)*13,z+10,6,a<stars(r)?gold:dusk)
        p.text(r.step+' 招',x,z+27,13,white)
      }else p.text('—',x,z+18,14,dusk)
    }
  }
  p.box(l,y+337,b,42,9,'#243854')
  p.text('试招',l+12,y+358,15,paper,'left')
  p.text('不计分',l+b-12,y+358,15,mint,'right')
  p.box(l,y+386,b,42,9,'#163e51')
  p.text('星鳐远航',l+12,y+407,15,paper,'left')
  p.text(s.log.length+' 图   '+totals(s).stars+' 星',l+b-12,y+407,15,gold,'right')
  p.pill('back','返回',l,y+443,b*.39,51,false,16)
  p.pill('otherScores',u.tab?'四岛救援':'六重潮汐',l+b*.39+6,y+443,b*.61-6,51,true,16)
}

function channel(p:Paint,u:Frame,s:Sky,l:number,y:number,b:number,rows:Grid){
  const id=s.at,n=s.line.length,total=rows.length,c=l+b/2,t=p.time
  const run=voyage(s,id,s.line,rows)!,code=columns(s,id)
  const log=s.log[id],missingWing=log&&voyage(s,id,log,rows)?.full&&!s.drift[id]
  lagoon(p,l,y+63,b,368,id)
  const gap=Math.min(55,276/total),bottom=y+402
  const col=(j:number)=>l+b*(j+.5)/5,row=(r:number)=>bottom-gap*(r+1)
  const X=col(run.pos),Y=row(n-1),slick=rayColors[s.skin]
  const radius=gap<39?16.2:18.3
  jewels(p,c-55,y+83,run.stars,run.pearls,20)
  fins(p,l+19,y+84,12,run.wing?mint:dusk)
  p.text('×'+Number(run.wing),l+36,y+84,14,run.wing?paper:dusk,'left')
  p.text(n+' / '+total,l+b-30,y+83,14,paper)
  const open=run.key
  let last=2,entry=2
  for(let i=0;i<n;i++){
    entry=code.indexOf(s.line[i])
    const end=currentExit(rows[i][entry],entry),h=row(i)
    const pts=[col(last),row(i-1),col(entry),h]
    p.line(pts,'#062451',6.8);p.line(pts,slick,2.65)
    if(end!==entry)river(p,col(entry),col(end),h,true)
    flare(p,col(last),row(i-1),4,paper)
    if(i<n-1)last=end
  }
  const keyRow=rows.findIndex(r=>r.includes('key')),gate=rows.findIndex(r=>r.includes('gate'))
  const wind=rows.findIndex(r=>r.includes('wind'))
  const scout=u.scout
  const backtrack=gate>=n&&!open&&keyRow<n&&scout==='scout-'+gate+'-'+rows[gate].indexOf('gate')
  const watch=(i:number,j:number)=>'scout-'+i+'-'+j
  const selected=(i:number)=>i>=n&&rows[i].some((_,j)=>watch(i,j)===scout)
  if(gate>=n&&keyRow>=n){
    keyLink(p,col(rows[keyRow].indexOf('key')),row(keyRow),col(rows[gate].indexOf('gate')),row(gate),
      keyRow===n||selected(keyRow)||selected(gate))
  }
  if(wind>=n&&(selected(wind)||wind===n)){
    const fan=rows[wind+1].flatMap((v,j)=>v==='rock'||v==='gate'&&keyRow>=wind?[]:[col(j)])
    gust(p,col(rows[wind].indexOf('wind')),row(wind),fan,row(wind+1),false)
  }
  if(!run.end){
    const to=row(n),hands:number[]=[]
    p.box(l+1,to-radius-4,b-2,2*radius+8,11,'#03273f69')
    for(let j=0;j<5;j++){
      const kind=reach(run,j,rows[n])
      if(!kind)continue
      const x=col(j)
      if(kind==='wind'){hands.push(x);continue}
      const tone=kind==='fly'?mint:gold
      if(kind==='fly'){
        for(let a=0;a<7;a++){
          const q=a/7
          p.line([X+(x-X)*q,Y+(to-Y)*q,X+(x-X)*(q+.085),Y+(to-Y)*(q+.085)],tone,2)
        }
      }else p.line([X,Y,x,to],tone,2.1)
      const f=.29+.38*((1.15*t)%1)
      flare(p,X+(x-X)*f,Y+(to-Y)*f,3,tone)
    }
    if(run.wind)gust(p,X,Y,hands,to,true)
  }
  const candidates:{tile:Tile;i:number;j:number}[]=[]
  const guides:number[]=Array(5).fill(row(n)-23)
  for(let i=n;i<total;i++){
    for(let j=0;j<5;j++){
      const v=rows[i][j]
      if(!terrain(v))continue
      const x=col(j),z=row(i),end=currentExit(v,j),active=watch(i,j)===scout
      if(end!==j)river(p,x,col(end),z,i===n||active)
      if(v==='gate'&&i===n&&!open)p.button(watch(i,j),'看看上锁的星门',x-b/10+1,z-22,b/5-2,45)
      if(i!==n){
        const top=Math.min(z-21,guides[j]-44)
        if(top>=y+85&&z<top+44){
          p.button(watch(i,j),'看一看，'+title[v],x-b/10+1,top,b/5-2,43)
          guides[j]=top
        }
      }
      if(v!=='gate'||i===n||active)candidates.push({tile:v,i,j})
    }
  }
  for(let i=total-1;i>=n;i--)for(let j=0;j<5;j++){
    const x=col(j),z=row(i),tile=rows[i][j]
    const move=i===n&&reach(run,j,rows[i])
    const bridge=tile==='water'&&(rows[i][j-1]==='right'||rows[i][j+1]==='left')
    if(move){
      const key='landStar-'+id+'-'+i+'-'+j
      const dy=p.button(key,(move==='wind'?'借风':move==='fly'?'飞跃':'游向')+'第 '+(j+1)+' 列，'+title[tile],x-b/10+1,z-22,b/5-2,45)
      const tone=move==='wind'?lilac:move==='fly'?mint:gold
      glow(p,x,z,24+Math.sin(t*3)*2,tone,.52)
      p.circle(x,z+dy,radius,bridge?'#08265029':dy?'#286877':'#0c2847',tone,2.3)
      if(move==='fly')fins(p,x,z+radius-1,11,mint)
      else if(move==='wind')p.line([x-9,z+radius,x-2,z+radius-3,x+4,z+radius,x+9,z+radius-4],lilac,2.6)
      else p.line([x-5,z+radius,x,z+radius-4,x+5,z+radius],paper,2)
    }else if(tile!=='rock'){
      if(tile!=='water')p.circle(x,z,15,'#0b2946d9','#87bfd775',1)
      else p.circle(x,z,3.4,'#0b29465e','#87bfd775',1)
    }
    if(scout===watch(i,j)){
      halo(p,x,z,radius+1,white)
      const dest=currentExit(tile,j)
      if(dest!==j){
        const tx=col(dest)
        halo(p,tx,z,radius+2,mint)
        const t0=p.time?(.8*t)%1:.5
        flare(p,x+(tx-x)*t0,z-9*Math.sin(Math.PI*t0),6.5,white)
      }
    }
    const filled=(tile==='pearl'||tile==='shell')&&run.pearls===3||tile==='star'&&run.stars===3
    if(filled){p.c.save();p.c.globalAlpha*=.38}
    token(p,tile,x,z+(bridge&&move?3:0),!!move,open)
    if(filled){p.c.restore();p.icon('check',x+9,z+6,12,mint)}
  }
  const q=age(u,'soar',entry===run.pos?300:495,Date.now())
  const jump=Math.abs(entry-last)>1
  const a=ease(q*(entry===run.pos?1:2.1)),d=ease(Math.max(0,(q-.4)/.6))
  const x=col(last)*(1-a)+col(entry)*a+(X-col(entry))*d
  const z=Y+(n?(1-a)*gap:0)-(jump?13:6)*Math.sin(Math.PI*a)-(entry!==run.pos?9*Math.sin(d*Math.PI):0)
  if(run.wind){
    halo(p,X,Y,21,lilac)
    windArt(p,X,Y+11,.74)
  }
  starRay(p,x,z,Math.min(gap<39?44:53,b*.166),s.skin)
  if(open&&gate>=n)keyArt(p,X+(run.pos>2?-1:1)*22,Y+9,.61)
  if(n&&q<1){
    if(open&&n===keyRow+1){
      const gx=col(rows[gate].indexOf('gate')),gy=row(gate)
      keyArt(p,X+(gx-X)*q,Y+(gy-Y)*q,1.1)
      flare(p,gx,gy,14*q,gold)
    }
    flare(p,X,Y,10*q,slick)
  }
  const arrival=age(u,'soar',entry===run.pos?580:710,Date.now())
  if(n&&arrival<1){
    const prev=voyage(s,id,s.line.slice(0,-1),rows)!
    if(prev.wing&&!run.wing){
      const f=arrival
      for(const sign of [-1,1])for(let j=0;j<3;j++){
        const sx=x+sign*(8+f*13),sy=z+2+j*3
        p.line([sx,sy,sx+sign*(1-f)*(8+j*4),sy+7*(1-f)],mint,2*(1-f))
      }
    }
    // Reward motes arrive at their actual slots, including the two separate pearls.
    const d=ease((arrival-.40)/.60)
    for(let j=0;j<run.stars+run.pearls-prev.stars-prev.pearls&&d>0;j++){
      const star=run.stars>prev.stars
      const end=c-55+(star?prev.stars:3.5+prev.pearls+j)*20
      const bx=X+(end-X)*d+(j?1:-1)*14*Math.sin(Math.PI*d),by=Y+(y+83-Y)*d
      if(star)flare(p,bx,by,7,gold)
      else pearl(p,bx,by,5)
    }
  }
  if(run.end)return
  const foot=y+446
  p.pill('undoStar','退一步',l,foot,b*.30,48,false,15,!n)
  if(backtrack){
    const j=rows[keyRow].indexOf('key'),x=col(j),z=row(keyRow)
    halo(p,x,z,18,gold)
    keyArt(p,x,z)
    p.box(l+1,foot+1,b*.30-2,46,10,'transparent',gold,2.6)
    p.icon('back',l+b*.15,foot-10,18,gold)
  }
  const asked=candidates.find(v=>watch(v.i,v.j)===scout)
  const focus=asked??candidates.find(v=>v.i===n&&reach(run,v.j,rows[n])&&v.tile!=='shell')??
    candidates.find(v=>v.tile!=='shell'&&v.tile!=='gate')??candidates[0]
  const panel=l+b*.30+6,width=b*.70-62
  const center=panel+width*.5,cy=foot+24
  if((run.wind&&!asked)||focus){
    const now=run.wind&&!asked
    const lead=now?'wind':focus.tile==='gate'?'key':focus.tile
    const dy=now?0:p.button('look-'+watch(focus.i,focus.j),'看一看，'+title[lead],panel,foot,width,48)
    if(!now)tablet(p,panel,foot+dy,width,48,'#1a4769','#0d233d',asked?mint:'#5388a5')
    const x1=center-width*.30,x2=center+width*.30
    token(p,lead,x1,cy,false)
    p.icon('go',center,cy,17,paper)
    if(lead==='key')token(p,'gate',x2,cy,false,open)
    else if(lead==='wind'){
      for(const d of [-1,0,1]){
        p.line([x2,cy+10,x2+d*13,cy-7],lilac,1.7)
        p.circle(x2+d*13,cy-7,3,paper)
      }
    }else if(lead==='shell'){
      for(const d of [-1,1])pearl(p,x2+d*7,cy,5.8)
    }else token(p,rows[focus.i][currentExit(lead,focus.j)],x2,cy,false)
  }else if(missingWing&&run.wing){
    fins(p,center-31,cy,13,mint)
    for(let j=0;j<3;j++)p.star(center-5+j*18,cy,8.5,gold)
  }else if(!run.wing){
    jewels(p,center-42,cy,run.stars,run.pearls,15)
  }else{
    fins(p,center-width*.34,cy,13,mint)
    p.text('跨两格',center+12,cy,15,mint,'center',width*.63)
  }
  const x0=l+b-48
  const dy=p.button('retryStar','重来',x0,foot,48,48,!n)
  tablet(p,x0,foot+dy,48,48,'#1c425c','#0a283e',n?'#699cad':'#234963')
  p.icon('reset',x0+24,cy+dy,23,n?paper:dusk)
}

export function skyScreen(p:Paint,u:Frame,w:number,h:number){
  const s=u.model.homeward.sky??freshSky(),id=s.at,t=p.time
  const c=w/2,b=Math.min(w-38,456),l=c-b/2,y=(h-516)/2
  panel(p,l-13,y,b+26,516)
  if(u.panel==='wings')return mapBook(p,u,s,l,y,b)
  if(u.panel==='ledger')return records(p,u,s,l,y,b)
  const rows=layout(s),run=voyage(s,id,s.line,rows)!,best=s.log[id]?voyage(s,id,s.log[id],rows):undefined
  const k=id%4
  p.heading='星鳐远航，第 '+(id+1)+' 图，'+run.stars+' 星 '+run.pearls+' 珠，双翼 '+Number(run.wing)
  p.button('back','返回',l,y+8,46,48);p.circle(l+22,y+32,18,ink,mint,2);p.icon('back',l+22,y+32,21,paper)
  p.text((id<frontier(s)?meridians[k]:areaName(rows))+'  '+(id+1),c-7,y+32,20,gold,'center',b-119)
  const page=Math.floor(id/4),mask=seals(s,page)
  const unlocked=run.full&&wings.includes(totals(s).perfect)
  const prize=run.end&&(run.drift||run.full)
  p.pill('wings',unlocked?'翼色':'星图',l+b-61,y+9,61,46,prize,15)
  if(prize)flare(p,l+b-5,y+15,6+Math.sin(t*3),gold)
  channel(p,u,s,l,y,b,rows)
  if(run.end){
    const slick=rayColors[s.skin]
    const mid=y+265
    glow(p,c,mid,120,run.full?gold:slick,.54)
    p.box(l+12,mid-63,b-24,126,18,'#0a1d3aea',run.full?gold:mint,1.5)
    const tx=c+Math.min(42,b*.15)
    if(!run.win)starRay(p,c-b*.27,mid,78,s.skin)
    else skySeal(p,c-b*.27,mid,43,page,mask)
    if(prize)corona(p,c-b*.27,mid,47,t,gold)
    p.text(prize&&mask===255?'星章点亮！':run.full?'星珠集齐！':run.drift?'留翼三星！':run.win?'顺利归航':'再试一次',tx,mid-34,20,gold)
    jewels(p,tx-49,mid,run.stars,run.pearls,18)
    if(best)p.text('最佳   '+best.stars+' 星   '+best.pearls+' 珠',tx,mid+33,14,mint)
    else p.text('★ × 1',tx,mid+33,16,paper)
    const next=id<s.log.length
    if(!run.win){
      p.pill('undoStar','退一步',l,y+443,b*.43,52,false,16)
      p.pill('retryStar','重来',l+b*.43+7,y+443,b*.57-7,52,true,17)
      return
    }
    if(next&&(!s.drift[id]||best&&!best.full)){
      const tryWing=!s.drift[id],w=b*.43
      const zz=y+443+p.button('retryStar',tryWing?'再试一次，留翼三星':'再试一次，集齐星珠',l,y+443,w,52)
      tablet(p,l,zz,w,52,'#245578','#112641',mint)
      p.icon('reset',l+w*.16,zz+26,18,paper)
      if(tryWing){
        fins(p,l+w*.39,zz+27,12,mint)
        for(let j=0;j<3;j++)p.star(l+w*.59+j*13,zz+26,6,gold)
      }else jewels(p,l+w*.32,zz+26,3,3,12)
    }else p.pill('retryStar','再试一次',l,y+443,next?b*.43:b,52,!next,16)
    if(next)p.pill('nextStar','下一张   ›',l+b*.43+7,y+443,b*.57-7,52,true,17)
  }
}
