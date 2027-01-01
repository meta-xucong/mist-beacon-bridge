import type {Frame} from './model.ts'
import {type Paint,gold,ink,mint,paper,white} from './paint.ts'
import {artPart,panel,tablet} from './atelier.ts'
import {age,glow,flare,ease,corona} from './shine.ts'
import {freshSky,frontier,layout,voyage,columns,memories,wings,meridians,type Sky} from '../domain/starlight.ts'
import {board,personalBest,havens,stars} from '../domain/homeward.ts'
import {starRay,rayColors,skySeal} from './wakePrize.ts'
import {badges,availableSeals,pairs,newTwins,twinRun,type Twins} from '../domain/twins.ts'
import {currentExit,reach,replay,type Tile,type Grid} from '../domain/straits.ts'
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
  const goal=perfect>=12&&!pending?nextGoal(s):undefined
  const back=goal?b*.23:b*.35
  p.pill('back','返回',l,y+440,back,52,false,15)
  const rest=b-back-6,w=goal?(rest-6)/2:rest
  if(goal)p.pill('goalStar-'+goal.id,goal.title,l+back+6,y+440,w,52,true,15)
  const t=s.twins,ongoing=t?.line&&!twinRun(t.at,t.line)!.end
  p.pill('twinBook',ongoing?'续双航线':'双航线',l+b-w,y+440,w,52,!goal,16)
}
export function nextGoal(s:Sky){
  const {scores}=totals(s)
  const id=scores.findIndex((r,j)=>!r.full||!s.drift[j])
  if(id>=0)return {id,title:(scores[id].full?'留翼 ':'集齐 ')+(id+1)}
}
function records(p:Paint,u:Frame,s:Sky,l:number,y:number,width:number,side=false){
  const b=side?width*.60:width
  const c=l+b*.5,v=u.model.homeward,rows=u.tab?6:5
  p.heading='本机战绩'
  p.text(u.copy?'副本 · 战绩':'本机战绩',c,y+33,21,gold)
  const slots=Array.from({length:rows},(_,j)=>v.ports[j+(u.tab?5:0)])
  const old=([22,24] as const).filter(e=>slots.some(slot=>personalBest(slot,e)))
  const current=slots.some(slot=>personalBest(slot,33))
  const past=old.length>0&&(!current||u.pastScores)
  const editions=past?old:[33] as const
  const column=(j:number)=>l+b*(.88-.29*(editions.length-1-j))
  if(old.length&&current)p.pill('pastScores',past?'回本期':'旧战绩',side?l+b+18:l+6,y+(side?13:5),side?width-b-18:79,side?50:44,false,14)
  p.text(past?'旧战绩':u.tab?'六重潮汐':'四岛救援',l+b*.2,y+71,15,mint)
  editions.forEach((e,i)=>p.text(e===33?'最佳':'V0.'+e,column(i),y+71,14,gold))
  for(let j=0;j<rows;j++){
    const i=j+(u.tab?5:0),z=y+89+40*j
    p.box(l,z,b,37,8,j%2?'#113657':'#092842')
    p.text(havens[i],l+9,z+19,14,white,'left',b*.38)
    for(const [n,edition] of editions.entries()){
      const best=personalBest(v.ports[i],edition),r=best&&board(i,best)
      const x=column(n)
      if(r){
        for(let a=0;a<3;a++)p.star(x+(a-1)*13,z+10,6,a<stars(r)?gold:dusk)
        p.text(r.step+' 招',x,z+27,13,white)
      }else p.text('—',x,z+18,14,dusk)
    }
  }
  const x=side?l+b+18:l,w=side?width-b-18:b,top=y+(side?89:337)
  p.box(x,top,w,42,9,'#243854')
  p.text('试招',x+12,top+21,15,paper,'left')
  p.text('不计分',x+w-12,top+21,15,mint,'right')
  p.box(x,top+49,w,42,9,'#163e51')
  p.text('星鳐远航',x+12,top+70,15,paper,'left')
  p.text(s.log.length+' 图   '+totals(s).stars+' 星',x+w-12,top+70,15,gold,'right',w-92)
  if(side){
    p.pill('otherScores',u.tab?'四岛救援':'六重潮汐',x,y+206,w,54,true,16)
    p.pill('back','返回',x,y+271,w,54,false,16)
    return
  }
  p.pill('back','返回',l,y+443,b*.39,51,false,16)
  p.pill('otherScores',u.tab?'四岛救援':'六重潮汐',l+b*.39+6,y+443,b*.61-6,51,true,16)
}

const stampNames=['早飞','晚飞','留翼']
const hues=[gold,lilac,mint]
function feather(p:Paint,x:number,y:number,i:number,on:boolean,r=12){
  const hue=on?hues[i]:dusk
  p.circle(x,y,r,on?['#754415','#512c77','#0b584f'][i]:'#071f39',hue,1.5)
  if(i===2)fins(p,x,y,r*.81,hue)
  else if(i===1){
    p.circle(x,y,r*.64,hue)
    p.circle(x+r*.24,y-r*.21,r*.55,on?'#512c77':'#071f39')
    p.star(x+r*.36,y-r*.27,r*.28,white)
  }else{
    for(let n=0;n<8;n++){
      const dx=r*Math.cos(n*Math.PI/4),dy=r*Math.sin(n*Math.PI/4)
      p.line([x+.55*dx,y+.55*dy,x+.78*dx,y+.78*dy],hue,1.5)
    }
    p.circle(x,y,r*.39,hue)
  }
  if(on)flare(p,x+r*.7,y-r*.7,r*.37,white)
}
function twinBook(p:Paint,t:Twins,l:number,y:number,b:number,opened:number,side=false){
  const c=l+b/2,stamps=Object.values(t.log).reduce((n,v)=>n+badges.filter(k=>v[k]).length,0)
  const pending=!!t.line&&!twinRun(t.at,t.line)!.end
  p.heading='双航线，已收集 '+stamps+' 枚航印'
  p.text('双航线',c-30,y+33,22,gold)
  p.text(stamps+' / 36',c+50,y+33,16,paper)
  lagoon(p,l,y+58,b,side?218:373,1)
  for(let i=0;i<3;i++){
    const x=l+b*(i+.5)/3
    feather(p,x-21,y+83,i,true,11)
    p.text(stampNames[i],x+10,y+83,15,hues[i])
  }
  const columns=side?6:3,W=(b-6*(columns+1))/columns
  const shown=Math.min(opened,pairs.length)
  for(let j=0;j<shown;j++){
    const rec=t.log[j],focus=t.at===j,locked=j>=opened||pending&&!focus
    const x=l+6+(j%columns)*(W+6),z=y+107+Math.floor(j/columns)*79
    const done=badges.filter(k=>rec?.[k]).length
    const v=z+p.button('pair-'+j,'双航线 '+(j+1)+'，'+done+' 枚'+(pending&&focus?'，继续':''),x,z,W,73,locked)
    const X=x+W/2
    p.box(x,v,W,73,12,focus?'#104050ee':'#081e40de',focus?gold:done===3?mint:dusk,focus?2:1)
    p.text(pending&&focus?'继续 '+(j+1):'海湾 '+(j+1),X,v+19,15,locked?dusk:focus?gold:paper,'center',W-9)
    if(locked)p.icon('lock',X,v+48,19,dusk)
    else for(let k=0;k<3;k++)feather(p,X+(k-1)*Math.min(28,W*.29),v+48,k,!!rec?.[badges[k]],Math.min(11,W*.12))
    if(done===3)p.star(x+W-6,v+7,7,gold)
  }
  if(shown<pairs.length){
    const ix=shown%columns,yy=y+141+Math.floor(shown/columns)*79
    const mx=l+(ix?6+ix*(W+6)+(b-ix*(W+6)-12)/2:b/2)
    p.icon('lock',mx-32,yy,19,paper)
    p.text('第 '+(1+Math.floor(shown/3))+' 岛',mx+9,yy,15,paper)
  }
  p.pill('back','返回',l,y+(side?286:443),b,50,false,16)
}

// Previous taps remain visible under the playing pieces. Draw the horizontal leg
// of a current as well, since its entrance and the next starting point differ.
function past(p:Paint,rows:Grid,code:string,old:string,now:string,col:(v:number)=>number,row:(i:number)=>number){
  let last=2
  function dotted(x:number,y:number,X:number,Y:number){
    const n=Math.ceil(Math.hypot(X-x,Y-y)/8)
    for(let j=1;j<n;j++)p.circle(x+(X-x)*j/n,y+(Y-y)*j/n,1.7,'#ffb9cdad')
  }
  for(let i=0;i<old.length;i++){
    const j=code.indexOf(old[i]),v=currentExit(rows[i][j],j),y=row(i)
    if(i>=now.length){
      dotted(col(last),row(i-1),col(j),y)
      if(j!==v)dotted(col(j),y,col(v),y)
    }
    last=v
  }
}
function twinGame(p:Paint,u:Frame,s:Sky,l:number,y:number,b:number,side=false){
  const t=s.twins??newTwins(),id=t.at,rec=t.log[id],c=l+b/2
  const run=twinRun(id,t.line)!,board=pairs[id],rows=board.rows
  const choose=u.tab-1
  const hit=run.stamp?badges.indexOf(run.stamp):-1
  const target=hit>=0?hit:choose
  const plain=target<0
  const missed=!plain&&!run.end&&!!t.line&&!(availableSeals(id,t.line)&(1<<target))
  const tint=plain?mint:missed?'#c1abba':hues[target]
  const range=target===2?'三星':target===0?'1–'+board.early:board.early+1+'–'+rows.length
  const caption=plain?'摘一星到岸':stampNames[target]+(target===2?'  三星':'  第'+range+'步')
  p.heading='双航线 '+(id+1)+'，'+caption+(missed?'，本印已错过':'')+'，'+run.stars+' 星 '+run.pearls+' 珠'
  p.button('back',u.stack.at(-1)?.panel==='twinBook'?'返回双航线':'返回小游戏',l,y+8,46,48)
  p.circle(l+22,y+32,18,ink,mint,2);p.icon('back',l+22,y+32,21,paper)
  const dy=run.end?0:p.button('twinGoal','切换目标，'+caption+(missed?'，已错过，可退一步':''),l+53,y+8,b-120,48)
  p.box(l+53,y+12+dy,b-120,40,15,'#0b2742',tint,1.3)
  if(plain)p.star(l+74,y+32+dy,12,run.stars?gold:paper)
  else feather(p,l+74,y+32+dy,target,!missed,12)
  if(missed)p.line([l+62,y+44+dy,l+86,y+20+dy],'#ff9f8b',3)
  const middle=c-4,cy=y+32+dy
  p.text(caption,middle,cy-7,14,tint,'center',b-184)
  const gap=Math.min(15,(b-192)/rows.length)
  for(let n=0;n<rows.length;n++){
    const x=middle+(n-(rows.length-1)*.5)*gap
    const aim=plain||target===2||Number(n>=board.early)===target
    const done=n<t.line.length
    if(n+1===run.fly)fins(p,x,cy+10,gap*.64,white)
    else{
      p.box(x-gap*.39,cy+7,gap*.78,6,2,aim?tint:dusk)
      if(done)p.circle(x,cy+10,1.8,ink)
      else if(n===t.line.length)p.line([x-3,cy+15,x+3,cy+15],white,1.7)
    }
  }
  if(!run.end)p.icon('swap',l+b-85,y+32+dy,16,white)
  p.pill('twinList','图 '+(id+1),l+b-61,y+9,61,46,false,15)
  channel(p,u,s,l,y,b,rows,t,choose,side)
  if(!run.end)return
  const v=y+(side?168:259),foot=y+(side?286:443)
  const done=badges.every(k=>rec?.[k])
  glow(p,c,v,135,hit>=0?hues[hit]:mint,.4)
  p.box(l+10,v-82,b-20,164,20,'#071b36f5',hit>=0?hues[hit]:mint,2)
  p.text(hit>=0?done?'三枚航印集齐！':stampNames[hit]+'成功！':run.win?'顺利归航':'再试一次',c,v-55,22,gold)
  jewels(p,c-54,v-24,run.stars,run.pearls,20)
  for(let i=0;i<3;i++){
    const x=c+(i-1)*Math.min(b*.27,99)
    if(i===hit)corona(p,x,v+16,24,p.time,hues[i])
    feather(p,x,v+16,i,!!rec?.[badges[i]],17)
    p.text(stampNames[i],x,v+52,15,rec?.[badges[i]]?hues[i]:dusk)
  }
  const span=(b-12)/3
  p.pill(run.win?'reviseStar':'undoStar',run.win?'改一步':'退一步',l,foot,span,52,false,15)
  p.pill('retryStar',done?'重来':'换条路',l+span+6,foot,span,52,!done,15)
  const final=id+1>=Math.min(pairs.length,Math.ceil(u.model.total/6)*3)
  p.pill(final?'pairList':'nextPair',final?'看航印':'下一张',l+span*2+12,foot,span,52,done,15)
}

function channel(p:Paint,u:Frame,s:Sky,l:number,y:number,b:number,rows:Grid,twin?:Twins,goal=0,side=false){
  const dock=l,foot=y+(side?270:446)
  if(side){l-=b+32;y-=74}
  const {at:id,line}=twin??s,n=line.length,total=rows.length,c=l+b/2,t=p.time
  const code=twin?'ABCDE':columns(s,id),run=replay(rows,line,code)!
  const log=s.log[id],missingWing=twin?goal===2:log&&voyage(s,id,log,rows)?.full&&!s.drift[id]
  const old=twin?twin.log[id]?.last:s.last?.id===id?s.last.path:log
  lagoon(p,l,y+63,b,368,id)
  const gap=Math.min(55,276/total),bottom=y+402
  const col=(j:number)=>l+b*(j+.5)/5,row=(r:number)=>bottom-gap*(r+1)
  const X=col(run.pos),Y=row(n-1),slick=rayColors[s.skin]
  const radius=gap<39?16.2:18.3
  const crossing=twin?goal<0:!log,keep=twin&&goal===2
  if(crossing){
    p.star(c-21,y+83,12,run.stars?gold:dusk)
    p.icon('go',c,y+83,15,run.stars?mint:paper)
    artPart(p,'boat',c+24,y+82,29)
  }else if(keep){
    for(let j=0;j<3;j++)p.star(c-30+j*20,y+83,10,j<run.stars?gold:dusk)
    fins(p,c+36,y+83,13,run.wing?mint:dusk)
    if(!run.wing)p.line([c+23,y+93,c+49,y+73],'#ff9678',2.5)
  }else jewels(p,c-55,y+83,run.stars,run.pearls,20)
  if(!keep){
    fins(p,l+19,y+84,12,run.wing?mint:dusk)
    p.text('×'+Number(run.wing),l+36,y+84,14,run.wing?paper:dusk,'left')
  }
  p.text(n+' / '+total,l+b-30,y+83,14,paper)
  const open=run.key
  let last=2,entry=2
  for(let i=0;i<n;i++){
    entry=code.indexOf(line[i])
    const end=currentExit(rows[i][entry],entry),h=row(i)
    const pts=[col(last),row(i-1),col(entry),h]
    p.line(pts,'#062451',6.8);p.line(pts,slick,2.65)
    if(end!==entry)river(p,col(entry),col(end),h,true)
    flare(p,col(last),row(i-1),4,paper)
    if(i<n-1)last=end
  }
  if(old&&!run.end)past(p,rows,code,old,line,col,row)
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
      const key=(twin?'twinStar-':'landStar-')+id+'-'+i+'-'+j
      const dy=p.button(key,(move==='wind'?'借风':move==='fly'?'飞跃':'游向')+'第 '+(j+1)+' 列，'+title[tile],x-b/10+1,z-22,b/5-2,45)
      const tone=move==='wind'?lilac:move==='fly'?mint:gold
      glow(p,x,z,24+Math.sin(t*3)*2,tone,.52)
      p.circle(x,z+dy,radius,bridge?'#08265029':dy?'#286877':'#0c2847',tone,2.3)
      if(move==='fly'){
        const y0=z+radius-1+dy
        p.box(x-20,y0-9,40,18,9,ink,mint,1)
        fins(p,x-9,y0,8,mint)
        p.text('−1',x+8,y0,13,paper)
      }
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
    if(old&&old.startsWith(line)&&i===n&&old[i]===code[j]){
      p.circle(x-14,z-10,8,'#712e56','#ffd1d9',1)
      p.icon('reset',x-14,z-10,12,white)
    }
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
    const prev=replay(rows,line.slice(0,-1),code)!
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
      if((crossing||keep)&&(!star||crossing&&prev.stars)){
        flare(p,X,Y-18,7,star?gold:lilac)
        continue
      }
      const end=crossing?c-21:keep?c-30+prev.stars*20:c-55+(star?prev.stars:3.5+prev.pearls+j)*20
      const bx=X+(end-X)*d+(j?1:-1)*14*Math.sin(Math.PI*d),by=Y+(y+83-Y)*d
      if(star)flare(p,bx,by,7,gold)
      else pearl(p,bx,by,5)
    }
  }
  if(run.end)return
  const undo=side?b*.55:b*.30
  p.pill('undoStar','退一步',dock,foot,undo,48,false,15,!n)
  if(backtrack){
    const j=rows[keyRow].indexOf('key'),x=col(j),z=row(keyRow)
    halo(p,x,z,18,gold)
    keyArt(p,x,z)
    p.box(dock+1,foot+1,undo-2,46,10,'transparent',gold,2.6)
    p.icon('back',dock+undo/2,foot-10,18,gold)
  }
  const asked=candidates.find(v=>watch(v.i,v.j)===scout)
  // Never teach a future row as though it were the move in hand.
  const focus=asked??candidates.find(v=>v.i===n&&reach(run,v.j,rows[n])&&v.tile!=='shell')
  const air=rows[n].some((_,j)=>reach(run,j,rows[n])==='fly')
  const panel=dock+b*.30+6,width=b*.70-62
  // In landscape the preview occupies the space between the goal and controls.
  const center=side?dock+b/2:panel+width*.5,cy=side?foot-102:foot+24
  const previewL=side?dock+16:panel,previewW=side?b-32:width,previewH=side?116:48
  const now=run.wind&&!asked
  if(focus||now){
    const lead=(!focus||now)?'wind':focus.tile==='gate'?'key':focus.tile
    const dy=(!focus||now)?0:p.button('look-'+watch(focus.i,focus.j),'看一看，'+title[lead],previewL,cy-previewH/2,previewW,previewH)
    if(!now)tablet(p,previewL,cy-previewH/2+dy,previewW,previewH,'#1a4769','#0d233d',asked?mint:'#5388a5')
    if(side){p.c.save();p.c.translate(center,cy);p.c.scale(1.75,1.75);p.c.translate(-center,-cy)}
    const x1=center-(side?54:width*.30),x2=center+(side?54:width*.30)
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
    }else if(focus)token(p,rows[focus.i][currentExit(lead,focus.j)],x2,cy,false)
    if(side)p.c.restore()
  }else if(air){
    const step=Math.min(32,previewW/5),x=center-2*step
    p.line([x,cy,x+step,cy],gold,2.5)
    for(const xx of [x,x+step])p.circle(xx,cy,5,ink,gold,2)
    p.line([center-5,cy-13,center-5,cy+13],'#648098',1.2)
    const a=center+5,dx=(2*step-5)/2
    for(let k=0;k<10;k++){
      const f=k/10
      p.circle(a+dx*2*f,cy+5-13*Math.sin(Math.PI*f),1.5,mint)
    }
    for(let k=0;k<3;k++)p.circle(a+dx*k,cy+5,k===1?2.5:5,ink,k===1?dusk:mint,2)
    fins(p,a+dx,cy-9,9,mint)
  }else if(missingWing&&run.wing&&!keep){
    fins(p,center-31,cy,13,mint)
    for(let j=0;j<3;j++)p.star(center-5+j*18,cy,8.5,gold)
  }
  if(side){p.pill('retryStar','重来',dock+undo+8,foot,b-undo-8,48,false,15,!n);return}
  const x0=dock+b-48
  const dy=p.button('retryStar','重来',x0,foot,48,48,!n)
  tablet(p,x0,foot+dy,48,48,'#1c425c','#0a283e',n?'#699cad':'#234963')
  p.icon('reset',x0+24,foot+24+dy,23,n?paper:dusk)
}

export function skyScreen(p:Paint,u:Frame,w:number,h:number){
  const s=u.model.homeward.sky??freshSky(),id=s.at,t=p.time
  const side=h<530&&w>=600,book=u.panel==='twinBook'
  const full=book||u.panel==='ledger'
  const b=side?full?Math.min(w-38,784):Math.min((w-64)/2,456):Math.min(w-38,456)
  const c=w/2+(side&&!full?b/2+16:0),l=c-b/2,span=side?346:516,y=(h-span)/2
  panel(p,l-13,y,b+26,span)
  if(book)return twinBook(p,s.twins??newTwins(),l,y,b,Math.ceil(u.model.total/6)*3,side)
  if(u.panel==='twins')return twinGame(p,u,s,l,y,b,side)
  if(u.panel==='wings')return mapBook(p,u,s,l,y,b)
  if(u.panel==='ledger')return records(p,u,s,l,y,b,side)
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
  channel(p,u,s,l,y,b,rows,undefined,0,side)
  if(run.end){
    const foot=y+(side?286:443)
    if(run.win&&totals(s).perfect>=12){
      const goal=nextGoal(s)
      if(goal)p.pill('goalStar-'+goal.id,goal.title,l+b*.22,y+(side?222:362),b*.56,50,false,16)
      else p.pill('twinBook','双航线  ›',l+b*.22,y+(side?222:362),b*.56,50,false,16)
    }
    const slick=rayColors[s.skin]
    const mid=y+(side?148:265)
    glow(p,c,mid,120,run.full?gold:slick,.54)
    p.box(l+12,mid-63,b-24,126,18,'#0a1d3aea',run.full?gold:mint,1.5)
    const tx=c+Math.min(42,b*.15)
    if(!run.win)starRay(p,c-b*.27,mid,78,s.skin)
    else skySeal(p,c-b*.27,mid,43,page,mask)
    if(prize)corona(p,c-b*.27,mid,47,t,gold)
    p.text(prize&&mask===255?'星章点亮！':run.full?'星珠集齐！':run.drift?'留翼三星！':run.win?'顺利归航':'再试一次',tx,mid-34,20,gold)
    jewels(p,tx-49,mid,run.stars,run.pearls,18)
    if(!run.win){
      p.star(tx-34,mid+33,12,'#65819b')
      p.star(tx-34,mid+33,8,ink)
      p.icon('go',tx-9,mid+33,15,mint)
      p.star(tx+14,mid+33,12,gold)
      p.icon('check',tx+36,mid+33,17,mint)
    }else if(best)p.text('最佳   '+best.stars+' 星   '+best.pearls+' 珠',tx,mid+33,14,mint)
    // Keep the left action in one place for both outcomes. Reset is physically separate.
    const width=(b-(run.win?12:6))/(run.win?3:2)
    for(const reset of [false,true]){
      const x=l+(reset?width+6:0),id=reset?'retryStar':run.win?'reviseStar':'undoStar'
      const title=reset?'重来':run.win?'改一步':'退一步'
      const yy=foot+p.button(id,title,x,foot,width,52)
      tablet(p,x,yy,width,52,reset?'#254163':'#17656e','#112641',reset?'#86a8c1':mint)
      const q=x+width/2
      p.icon(reset?'reset':'back',q-(reset?18:24),yy+26,18,reset?paper:mint)
      p.text(title,q+11,yy+26,15,paper)
    }
    if(run.win)p.pill('nextStar','下一张 ›',l+b-width,foot,width,52,true,16)
  }
}
