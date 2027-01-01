import {type Paint,ink,gold,mint,white,paper,clamp} from './paint.ts'
import {type Frame} from './model.ts'
import {tablet,panel,medallion,artPart} from './atelier.ts'
import {glow,flare,corona,age,spray,stream,islandLight} from './shine.ts'
import {backdrop} from './harbor.ts'
import {pin,ribbon,flagship} from './shipDress.ts'
import {balance,crystal,glyphs,dyes} from './tideFeedback.ts'
import {rainbowGem} from './whaleScale.ts'
import {sail} from './sailAlbum.ts'
import {breaker} from './weather.ts'
import {windEye,ray} from './seaFoes.ts'
import {familyId,codeOf,affinity,havens,isBossPort,essence} from '../domain/homeward.ts'
import {emblems,ribbons,course,tide,tideNames,grade,stroke,type TideBoard} from '../domain/tides.ts'
import {whale,whaleBar,whaleGoal,whaleVerdict,seaFriends,tiara,lastGem,pearls} from './whales.ts'
import {starNames,tasks,whaleNames,sailors,trick} from '../domain/tides.ts'
import {nightChart,lights,taskBar,taskGem,constellation} from './skyTrail.ts'
import {crestWave} from './rigging.ts'
import {choices} from '../domain/voyageReplay.ts'
import {replayRoom,type Echo} from './voyageReplay.ts'
import {impact,fracture,missingGold} from './tideRead.ts'

const rose='#ff948d',smoke='#869fb8'
const metal=['#597088','#eb9861','#a7ecff',gold]
const metalNames=['未获章','铜章','银章','金章']
const crewOf=(u:Frame,f:number)=>u.model.roster.find(a=>a.id===familyId(f))!
const mark=(u:Frame,f:number)=>essence.indexOf(crewOf(u,f).element)
function token(p:Paint,x:number,y:number,k:number,level:number,r=12){
  const col=metal[level]
  if(level===3)glow(p,x,y,r*1.65,gold,.4)
  p.circle(x,y,r,ink,col,1.6)
  p.circle(x,y,r*.79,level?p.grad(y-r,2*r,col,'#233662'):ink)
  if(k===0)p.star(x,y,r*.66,level?paper:smoke)
  if(k===1){
    p.line([x,y-r*.66,x+r*.49,y,x,y+r*.66,x-r*.49,y],col,1.2,true)
    p.line([x+3,y-r*.6,x-2,y-1,x+2,y+1,x-2,y+r*.6],ink,1.5)
  }
  if(k===2)for(const n of [-1,1])p.circle(x+r*.25*n,y-r*.15*n,r*.32,ink,level?paper:smoke,1.7)
}
function arrow(p:Paint,id:string,x:number,y:number,label:string,icon='back'){
  const d=p.button(id,label,x-24,y-24,48,48)
  medallion(p,x,y+d,19)
  p.icon(icon,x,y+d,20,paper)
}
function routeChart(p:Paint,u:Frame,x:number,y:number,w:number,h:number){
  const c=u.model.collection,dx=(w+6)/3,dy=(h+5)/4
  for(const r of c.rows){
    const left=x+(r.i%3)*dx,mid=left+(dx-6)/2,top=y+Math.floor(r.i/3)*dy,H=dy-6
    const next=r===c.next,off=!r.open
    const a=p.button('ride-'+r.i,havens[r.i]+(off?'，先去救船':(r.live?'，继续':'，')+tideNames[r.kind]),left,top,dx-6,H,off)
    const Y=top+a
    tablet(p,left,Y,dx-6,H,off?'#1c3346':next?'#3b897e':'#224c74','#092038',next?gold:off?'#45596b':'#5283a2',next,off)
    p.text(havens[r.i],mid,Y+H*.22,14,off?smoke:white,'center',dx-12)
    if(off){p.icon('lock',mid,Y+H*.62,20,smoke);continue}
    for(let k=0;k<3;k++){
      const xx=mid+(k-1)*Math.min(30,dx*.25),cy=Y+H*.54
      token(p,xx,cy,k,r.scores[k].grade,Math.min(H*.155,12))
      if(k===r.kind)p.circle(xx,cy,Math.min(H*.155,12)+2.6,'transparent',mint,1.3)
    }
    p.text(r.live?'继续':tideNames[r.kind]+' ›',mid,Y+H*.83,13,next?gold:mint)
  }
  if(c.stars){
    const xx=x+dx*2,yy=y+dy*3
    const v=yy+p.button('nightChart','星座远航',xx,yy,dx-6,dy-6)
    tablet(p,xx,v,dx-6,dy-6,'#4e497e','#181b42',gold,true)
    p.star(xx+dx*.47,v+dy*.31,12,gold)
    p.text('远航 ›',xx+dx*.47,v+dy*.68,16,paper)
    return
  }
  p.text('金章',x+dx*2.48,y+dy*3.3,15,gold)
  p.text(c.gold+' / 33',x+dx*2.48,y+dy*3.68,17,paper)
}
function wardrobe(p:Paint,u:Frame,x:number,y:number,w:number,h:number){
  const m=u.model,c=m.collection,k=u.tab%4,which=u.tab<4,j=c.badges[k]
  const dx=(w+6)/4,band=Math.min(92,(h-151)/2)
  const X=x+w/2
  const a=age(u,'tide',700,Date.now())
  for(let row=0;row<2;row++){
    const top=y+row*(band+30)
    p.text(row?'尾迹':'双章船徽',x+9,top+9,16,paper,'left')
    p.text((row?c.unlock:c.badges.filter(s=>s.level).length)+' / 4',x+w-10,top+9,15,mint,'right')
    for(let n=0;n<4;n++){
      const b=c.badges[n],l=x+dx*n,W=dx-6,mid=l+W/2
      const have=row?n<c.unlock:b.level>0,wearing=(row?c.wake:c.badge)===n
      const id=(row?'stream-':'coat-')+n,name=(row?ribbons:emblems)[n]
      const yy=top+24+p.button(id,name+(wearing?'，已佩戴':have?'，佩戴':'，查看进度'),l,top+24,W,band)
      tablet(p,l,yy,W,band,wearing?'#357e89':have?'#224e77':'#162b46','#0c1f35',wearing?gold:u.tab===4*row+n?mint:'#446880',wearing)
      const cy=yy+(band-18)*.49
      if(row){
        p.c.save()
        if(!have)p.c.globalAlpha=.48
        ribbon(p,n,l+W*.83,cy,W*.66,21)
        p.c.restore()
      }else pin(p,n,mid,cy,Math.min((band-23)*.37,W*.28),b.level)
      p.text(name,mid,yy+band-12,14,wearing?gold:have?paper:smoke)
      if(!have||wearing){
        p.circle(l+W-10,yy+11,8,ink)
        p.icon(wearing?'check':'lock',l+W-10,yy+11,12,wearing?mint:smoke)
      }
      if(a<1&&u.tab===4*row+n&&wearing)spray(p,mid,cy,W*.71,a,gold,10)
    }
  }
  const bar=y+band*2+79
  p.box(x,bar-17,w,36,12,'#061f36','#284866')
  if(which?j.level===2:k<c.unlock){
    if(which)pin(p,k,X-60,bar,13,j.level)
    else ribbon(p,k,X-38,bar,40,13)
    p.text((which?emblems[k]+'金徽':ribbons[k]+'尾迹')+'  ✓',X+13,bar,16,gold)
  }else if(which){
    const goldStep=j.level>0
    const bits=goldStep?[j.rainbow,j.blue,j.gold]:[j.tower,j.port]
    const labels=[(k+1)+'-6',havens[k]]
    const span=(w-57)/bits.length
    for(let n=0;n<bits.length;n++){
      const cx=x+span*n+(goldStep?span*.45:18)
      if(goldStep){
        if(!n)rainbowGem(p,cx,bar,12,bits[n])
        else sail(p,cx,bar,13,n-1,bits[n])
      }else if(n)artPart(p,'boat',cx,bar,22)
      else artPart(p,'tower',cx,bar,14,29)
      p.circle(cx+12,bar+5,8,ink)
      p.icon(bits[n]?'check':'lock',cx+12,bar+5,13,bits[n]?mint:smoke)
      if(!goldStep)p.text(labels[n],cx+23,bar,13,bits[n]?white:smoke,'left',span-42)
    }
    p.icon('go',x+w-46,bar,16,paper)
    pin(p,k,x+w-21,bar,12,goldStep?2:1)
  }else{
    const ticks=[Math.min(1,c.count),c.visits,c.count,c.gold],targets=[1,11,33,33]
    p.text(['变潮首胜','不同港口获胜','集齐三种章','全金章'][k],x+10,bar,14,paper,'left',w*.4)
    const l=x+w*.44,ww=w*.27
    p.box(l,bar-4,ww,8,4,ink)
    if(ticks[k])p.box(l,bar-4,ww*ticks[k]/targets[k],8,4,islandLight[k])
    p.text(ticks[k]+' / '+targets[k],x+w-10,bar,15,gold,'right')
  }
  const shop=m.screen==='shop'
  p.pill('close',shop?'回船坞':'返回',x,y+h-48,w,48,true)
}

function standing(p:Paint,b:TideBoard,x:number,y:number,w:number){
  p.box(x,y-18,w,36,15,'#061d38ec','#498698')
  const r=Math.min(1,w/330)
  for(let k=0;k<3;k++)p.icon('heart',x+(16+19*k)*r,y,16*r,k<b.hearts?rose:'#435272')
  if(b.ward)artPart(p,'shield',x+77*r,y,23*r)
  const c=x+w*.51
  token(p,c-47*r,y,b.kind,2,11)
  p.text(tideNames[b.kind],c-15*r,y,15,paper)
  for(let k=0;k<2;k++)p.star(c+(15+k*20)*r,y,9,k<b.hits?gold:'#455973')
  p.icon('swap',x+w-49*r,y,21,b.relay?mint:paper)
  if(b.relay)p.icon('check',x+w-23*r,y,15,mint)
  else{
    p.circle(x+w-23*r,y,10,'#1b3354',smoke)
    p.icon('aid',x+w-23*r,y,13,smoke)
  }
}
function duel(p:Paint,u:Frame,b:TideBoard,x:number,y:number,w:number,h:number,echo?:Echo){
  const m=u.model,t=p.time,f=u.tab,flow=b.flow!,hot=flow.start,k=flow.link
  const fs=echo?m.roster.filter(pet=>echo.team.includes(String(codeOf(pet.id)))):m.roster
  const layers=fs.length>5?2:1,body=clamp((h-176)/layers,53,92)
  const head=h-body*layers-27,gap=7,W=(w-gap*2)/3,xx=(j:number)=>x+(W+gap)*j+W/2
  const stars=m.collection.stars,goal=echo?echo.goal:stars?.gates.find(g=>g.i===b.i)?.goal
  const closer=echo?echo.closer:goal!==undefined?stars?.chase?.[stars.route.lights.length]:undefined
  const seeking=goal!==undefined&&b.pilots[goal]<0
  const race=echo?echo.whale:goal!==undefined&&b.crown>=0?stars?.race:undefined
  const log=echo?.log??course(b.i,m.tides?.ports?.[b.i]).log
  const routes=[k,flow.second??-1].filter(j=>j>=0)
  const link=routes.find(j=>affinity(b,j)===mark(u,f))??k
  const focused=p.pressed||p.hover||''
  const target=focused.startsWith('strike-')?Number(focused.at(-1)):-1
  const py=y+head*.405,r=Math.min(W*.33,head*.167,43)
  const h0=y+head-40
  const shots=b.left.map((v,j)=>v?impact(b,f,j):undefined)
  // Located inside each hit area: cost for the real shot, not a hint about another pet.
  for(let j=0;j<3;j++){
    const mid=xx(j),l=mid-W/2,v=b.left[j],a=affinity(b,j)
    if(!v){
      p.box(l,y+6,W,head-12,15,'#06203980')
      crestWave(p,mid,py+12,r*1.5,t)
      p.icon('check',mid,py,27,mint)
      continue
    }
    const {hit,caption}=shots[j]!,color=dyes[a],danger=hit.hearts<0,join=hit.match&&b.previous>=0&&f!==b.previous
    const dx=hit.damage.reduce((n,d)=>n+d,0),bonus=hit.got
    const flowLane=routes.includes(j),bright=seeking&&hit.next.pilots[goal]>=0
    const pearl=race&&hit.next.won&&hit.next.pilots[goal!]>=0&&trick(race.kind,b.i,log+f+j)
    const help=echo?.guide,linkUp=help?.ready[f]?.[j],suggest=help?.lead?.f===f&&help.lead.lane===j
    const action=linkUp==='crown'?'收冠':linkUp?'借盾':hit.shield===1?'攒盾':hit.lit?'留冠':'接力'
    const msg=(suggest||linkUp?action+'，':'')+(j===b.crown?'王冠晶，':'')+caption+'，'+(pearl?'获得鲸珠，':'')+(j===hot?'挡浪':flowLane?'回流':'侧击')+(bright?'，点亮航星':'')+'，'+essence[a]+'晶，打掉'+dx+(bonus?'，获得星星':'')+
      (danger?'，失去一颗心':hit.shield>0?'，获得护盾':hit.shield<0?'，消耗护盾':'，安全')+(join?'，属性接力':'')
    const shift=p.button(['strike',b.q,b.step,f,j].join('-'),msg,l,y,W,head-3)
    const strong=bright||target===j||hit.match&&(flowLane||join)
    const edge=danger||hit.early?rose:target===j?paper:strong?color:j===hot?'#7dccff':'#437496'
    const yy=py+shift
    tablet(p,l,y+shift,W,head-3,danger?'#653751':j===hot?'#18598a':'#184460','#051d39',edge,strong)
    if(echo?.next?.[1]===String(j)&&echo.next[0]===String(f)){
      p.box(l+3,y+3,W-6,head-9,13,'#ac99ff1a','#d3baff',3)
    }
    if(linkUp||suggest){
      const tint=linkUp?gold:mint
      p.box(l+2,y+2+shift,W-4,head-7,12,'#60ffe310',tint,2.8)
      if(linkUp==='crown'||!linkUp&&hit.lit)tiara(p,mid-18,y+20,10)
      else if(linkUp||hit.shield===1)artPart(p,'shield',mid-18,y+20,16,20)
      else p.icon('go',mid-18,y+20,15,tint)
      p.text(action,mid+11,y+20,15,tint)
    }else if(j===hot){
      breaker(p,mid-18,y+20,13,t)
      p.text('挡浪',mid+11,y+20,14,white)
    }else if(flowLane){
      artPart(p,glyphs[a],mid-19,y+20,19)
      p.text('回流',mid+10,y+20,14,hit.match?mint:paper)
    }else{
      p.text(j===b.star&&b.kind===0?'摘星':'侧击',mid,y+20,14,white)
    }
    if(f===closer&&hit.next.won)flare(p,l+W-12,y+14,10,gold)
    else if(bright)taskGem(p,l+W-12,y+14,10,true)
    if(strong)corona(p,mid,yy,r+3,t,color)
    crystal(p,mid,yy,r,a)
    if(j===b.crown&&!b.broken){
      const lit=v===1
      if(lit){
        p.circle(mid,yy,r*1.1,'#ffde673b',gold,2)
        flare(p,mid-r*.57,yy+r*.67,6+Math.sin(t*4)*2,gold)
      }
      glow(p,mid,yy-r*.5,r*.8,gold,lit?.96:.45)
      tiara(p,mid,yy-r*.59,Math.min(14,r*.55))
    }
    if(join){
      p.circle(mid-r*.82,yy-r*.52,11,ink,mint)
      p.icon('swap',mid-r*.82,yy-r*.52,16,mint)
    }
    if(b.kind===0&&j===b.star||b.kind!==0&&bonus){
      const tx=mid+r*.85,ty=yy-r*.66+Math.sin(t*3)*2
      glow(p,tx,ty,21,gold,.82);p.star(tx,ty,12,gold);flare(p,tx+6,ty-6,4,white)
    }
    const cw=Math.min(10,(W-15)/v),bar=Math.min(yy+r+10,h0-12)
    for(let n=0;n<v;n++){
      const crown=j===b.crown&&!b.broken&&n===0
      const sx=mid+(n-v/2)*cw+1
      if(crown){
        p.box(sx,bar-5,cw-2,10,2,hit.early?rose:gold,white)
        p.line([sx+2,bar,sx+cw-4,bar],ink,1.5)
      }else p.box(sx,bar-4,cw-2,8,2,n<v-hit.damage[j]?color:gold,ink)
    }
    p.box(l+4,h0-3,W-8,33,10,'#06172a')
    if(hit.early||hit.closing||hit.lit){
      if(hit.lit)glow(p,mid-W*.35,h0+13,17,gold,.75)
      tiara(p,mid-W*.35,h0+13,10,hit.early)
      if(hit.closing)p.icon('check',mid-W*.26,h0+18,12,mint)
    }else p.icon('bolt',mid-W*.32,h0+13,16,gold)
    if(pearl){
      p.circle(l+12,y+13,8,ink,dyes[mark(u,f)],1.5)
      artPart(p,glyphs[mark(u,f)],l+12,y+13,12)
    }
    // Total damage hides a split hit. Keep health independent of crown safety.
    p.text(''+hit.damage[j],mid-W*.135,h0+13,17,white)
    balance(p,{hearts:hit.hearts,shields:hit.shield},mid+W*.20,h0+13,W<100?.86:1)
  }
  // Paint the arriving part after all three cards, including on touch screens.
  for(let j=0;j<3;j++){
    if(!b.left[j])continue
    const {hit,other}=shots[j]!
    if(other<0)continue
    const mid=xx(j)
    {
      const end=xx(other),sign=Math.sign(end-mid),bad=hit.early&&other===b.crown
      const col=bad?rose:hit.lit||hit.closing?gold:mint,high=y-4
      const A=mid+sign*W*.32,Z=end-sign*W*.31
      const el=target===j||bad
      const line=[A,y+26,A,high+5,A+sign*5,high,Z-sign*5,high,Z,high+5,Z,y+33]
      p.line(line,ink,el?6:5);p.line(line,col,el?3.2:2.3)
      p.circle(A,y+26,4,col,ink)
      p.line([Z-6,y+27,Z,y+34,Z+6,y+27],col,3)
      const f=u.reduced?.5:t*1.1%1
      if(!u.reduced)flare(p,A+(Z-A)*f,high,5,white)
    }
    const s=Math.sign(j-other),X=xx(other)+s*W*.31,Y=y+44
    const col=hit.early?rose:hit.lit||hit.closing?gold:mint
    p.box(X-14,Y-11,28,22,9,ink,col,1.5)
    p.text('−'+hit.damage[other],X,Y,14,col)
    if(other===b.crown&&hit.early){
      tiara(p,X,Y+23,11,true)
      p.line([xx(other)-9,py+2,xx(other)-1,py-3,xx(other)-3,py+4,xx(other)+9,py-4],rose,2.5)
    }
  }
  const top=y+head+24,rx=w/Math.min(fs.length,5),wish=target>=0?target:link
  p.text(crewOf(u,f).name,x+1,top-13,15,paper,'left',w*.43)
  p.text('换伙伴',x+w-24,top-13,14,mint,'right')
  p.icon('swap',x+w-10,top-13,18,mint)
  let choice=-1,score=-1
  if(seeking&&(goal===1||goal===2&&b.step)){
    for(const pet of fs){
      const id=codeOf(pet.id)
      const lane=b.left.findIndex((v,j)=>v&&affinity(b,j)===mark(u,id))
      if(lane<0)continue
      const act=stroke(b,id,lane)
      if(act.hearts<0||act.next.pilots[goal]!==id)continue
      const value=Number(act.got)*100+act.damage.reduce((n,v)=>n+v,0)*3+Number(act.next.ward)
      if(value>score){score=value;choice=id}
    }
  }
  if(!echo&&fs.length>3&&!u.selectTide){
    const hh=body*layers-4,yy=top+p.button('showRiders','换伙伴，当前'+crewOf(u,f).name,x,top,w,hh)
    tablet(p,x,yy,w,hh,'#174d68','#0b2544','#4399aa')
    const size=Math.min(w*.32,hh*.9,116),cx=x+w*.28,cy=yy+hh/2
    p.sprite(crewOf(u,f).index,cx,cy+size*.46,size)
    p.circle(cx-size*.34,cy+size*.23,14,ink,dyes[mark(u,f)],1.6)
    artPart(p,glyphs[mark(u,f)],cx-size*.34,cy+size*.23,21)
    const options=fs.filter(pet=>codeOf(pet.id)!==f).sort((a,b)=>Number(codeOf(b.id)===choice)-Number(codeOf(a.id)===choice))
    options.slice(0,3).forEach((pet,j)=>{
      const k=codeOf(pet.id),X=x+w*(.57+j*.12),r=Math.min(hh*.28,w*.062)
      p.circle(X,cy,r,ink,dyes[mark(u,k)],1.5);p.sprite(pet.index,X,cy+r*.8,r*1.84)
    })
    p.icon('swap',x+w*.93,cy,23,mint)
    return
  }
  fs.forEach((pet,n)=>{
    const id=codeOf(pet.id),l=x+n%5*rx,Y=top+Math.floor(n/5)*body,active=id===f
    const col=mark(u,id),good=wish>=0&&b.left[wish]&&col===affinity(b,wish)
    const helps=id===choice
    const guide=echo?.guide,linkUp=guide?.ready[id],lead=guide?.lead?.f===id
    const yy=Y+p.button('rider-'+id,(lead?'接力，':linkUp?'可接手，':'')+pet.name+'，'+essence[col]+(active?'，正在出战':''),l+2,Y,rx-4,body-4)
    tablet(p,l+2,yy,rx-4,body-4,active?'#287886':'#133b5d','#0a1d39',active?gold:good?dyes[col]:'#326078',active)
    if(echo?.next?.[0]===String(id)){
      p.box(l+4,yy+2,rx-8,body-8,10,'#ac99ff22','#d3baff',3)
      p.star(l+10,yy+10,7,'#eedfff')
    }
    p.sprite(pet.index,l+rx*.51,yy+body-7,Math.min(body-7,rx-7))
    p.circle(l+14,yy+body-16,10,ink,dyes[col],1.4);artPart(p,glyphs[col],l+14,yy+body-16,15)
    if(lead||linkUp){
      const col=lead?gold:mint
      if(lead)p.box(l+3,yy+1,rx-6,body-6,11,'#79eff21a',col,2.5)
      p.circle(l+rx-14,yy+13,10,ink,col)
      if(linkUp&&Object.values(linkUp).includes('crown'))tiara(p,l+rx-14,yy+13,8)
      else if(linkUp)artPart(p,'shield',l+rx-14,yy+13,12,15)
      else p.icon('go',l+rx-14,yy+13,13,col)
    }
    else if(echo?.used?.includes(id)){
      p.circle(l+rx-13,yy+12,9,ink,rose)
      p.line([l+rx-18,yy+17,l+rx-8,yy+7],rose,2.4)
    }
    else if(id===closer&&!seeking)flare(p,l+rx-13,yy+11,10,gold)
    else if(active)p.icon('check',l+rx-13,yy+11,15,gold)
    else if(helps)taskGem(p,l+rx-13,yy+11,9,true)
    else if(choice===-1&&good&&id!==b.previous)flare(p,l+rx-13,yy+11,5.5,dyes[col])
  })
}
function finish(p:Paint,u:Frame,b:TideBoard,x:number,y:number,w:number,h:number){
  const data=u.model.collection,c=x+w/2,g=grade(b),best=data.rows[b.i].scores[b.kind]
  const next=data.rows[b.i].kind
  const row=u.model.tides?.ports?.[b.i],retry=row?.polish
  if(!b.won||u.tideReset){
    p.text(u.tideReset?'重新出发？':'再来一次？',c,y+h*.18,23,gold)
    standing(p,b,x,y+h*.42,w)
    p.pill('resetTide','再战 · '+tideNames[b.kind],x,y+h-113,w,50,true,16)
    p.pill(u.tideReset?'stayTide':'back',u.tideReset?'继续打':'返回',x,y+h-53,w,50,false,16)
    return
  }
  const l=y+h*.12
  token(p,c-89,l,b.kind,g,26)
  p.text(tideNames[b.kind]+' · '+metalNames[g],c+18,l-8,20,metal[g])
  const chance=!!best.grade&&best.grade<3&&!retry&&row?.hold===undefined&&!row?.live
  const bestText=metalNames[best.grade][0]+'章最佳 '+best.step+' 招'
  const caption=u.polished!==undefined?'补金成功 · '+b.step+' 招':
    u.tideHigh&&best.grade===g&&best.step===b.step?(g===3?'金章最佳 ':'本局 ')+b.step+' 招':bestText
  p.text(caption,c+18,l+16,15,paper)
  p.heading+='，'+metalNames[g]+'，'+caption
  const last=retry??(u.polished!==undefined?row!.best![u.polished]:row!.last!)
  const fs=sailors(last.log)
  const r=Math.min(46,(w-34)/fs.length)
  for(const [n,f] of fs.entries())p.sprite(crewOf(u,+f).index,c+(n-(fs.length-1)/2)*r,y+h*.395,Math.min(r,47))
  const yy=y+h*.48
  for(const [k,a] of data.rows[b.i].scores.entries()){
    const X=x+(k+.5)*w/3
    if(a.grade&&a.grade<3&&!retry&&k!==b.kind){
      const W=w/3-6,d=p.button('polish-'+k,'再夺金，'+tideNames[k],X-W/2,yy-21,W,42)
      tablet(p,X-W/2,yy-20+d,W,40,'#315771','#0e2941',gold)
      token(p,X-23,yy+d,k,a.grade,12)
      p.text('补金',X+13,yy+d,15,gold)
    }else{
      token(p,X-24,yy,k,a.grade,13)
      p.text(a.grade?a.step+' 招':tideNames[k],X+12,yy,14,a.grade?white:smoke)
    }
  }
  const X=c+10,s=data.stars
  const earn=s?.route.lights.at(-1)?.q===b.q,complete=s?.recent?.lights.at(-1)?.q===b.q
  const missed=s?.gates.find(g=>g.i===b.i)
  if(retry){
    p.pill('resetTide','再夺金',x,y+h-53,w*.62-7,51,true,16)
    p.pill('back','退出',x+w*.62,y+h-53,w*.38,51,false,16)
    return
  }
  if(u.tideGift!==undefined){
    const n=u.tideGift,on=n===data.wake,baseline=y+h*.665
    const down=on?0:p.button('wearNew','穿上'+ribbons[n],x,baseline-23,w,46)
    tablet(p,x,baseline-23+down,w,46,'#24487e','#153444',islandLight[n])
    ribbon(p,n,X-47,baseline+down,63,17)
    p.text('新尾迹 · '+ribbons[n]+(on?' ✓':'  穿上 ›'),X+28,baseline+down,16,gold)
  }else if(s&&complete){
    const a=s.recent!,Y=y+h*.69
    if(s.caught){
      const z=s.caught,k=z.kind,top=s.whales[k],pb=top?.lap===z.lap
      whale(p,k,c-w*.37,Y,Math.min(68,w*.22),top?.level??z.level,s.sprays[k])
      pearls(p,z,c-w*.14,Y+11,17)
      p.text(whaleNames[k],c-w*.14,Y-11,14,paper)
      constellation(p,u,a.id,c+w*.4,Y,Math.min(54,w*.17),a)
      p.text(starNames[a.id]+(s.justWon?' · 流星':' · '+a.golds+'金'),c+w*.135,Y-12,14,paper,'center',w*.32)
      const verdict=whaleVerdict(z,pb)
      p.text(verdict,c+w*.135,Y+12,15,gold,'center',w*.32)
      p.heading+='，'+whaleNames[k]+'，本趟 '+verdict
    }else{
    constellation(p,u,a.id,c-83,Y,76,a)
    p.text(starNames[a.id]+(s.justWon?' · 流星！':' · '+a.golds+' 金'),c+32,Y-12,19,gold)
    const top=s.best[a.id]!,high=top.steps===a.steps&&top.golds===a.golds
    p.text(high?'最佳 · '+a.steps+' 招':a.steps+'招 / 最佳 '+top.golds+'金 '+top.steps+'招',c+32,Y+12,15,mint,'center',w*.58)
    }
  }else if(s&&earn){
    if(s.race){
      whale(p,s.race.kind,c-86,y+h*.68,49)
      pearls(p,s.race,c-16,y+h*.68)
      for(const [n,v] of s.race.colors.entries())if(s.race.pearls[n])artPart(p,glyphs[v],c-16+(n-1)*22,y+h*.68-17,15)
      taskGem(p,c+42,y+h*.68,10,true)
      p.text(s.route.lights.length+'/3',c+80,y+h*.68,16,mint)
    }else lights(p,u,s.route,c,y+h*.68,w)
  }else if(s&&missed){
    taskGem(p,c-75,y+h*.68,12,false)
    p.text(tasks[missed.goal]+'  ›  点亮航星',c+12,y+h*.68,16,paper)
  }else{
    ribbon(p,Math.max(0,data.wake),X-39,y+h*.665,69,16)
    p.text(data.gold===33?'全金章！':data.count===33?'金章 '+data.gold+'/33':data.visits===11?'变潮 '+data.count+'/33':'获胜 '+data.visits+'/11 港',X+28,y+h*.665,16,mint)
  }
  if(chance){
    const l=x,Y=y+h-53,W=w*.45
    const v=Y+p.button('polish-'+b.kind,'原局补金，重试'+tideNames[b.kind],l,Y,W,51)
    tablet(p,l,v,W,51,'#266d71','#12415a',gold,true)
    tiara(p,l+W*.17,v+25,12)
    p.text('原局补金',l+W*.59,v+25,16,gold,'center',W*.68)
    p.pill('ride-'+b.i,'换潮 · '+tideNames[next]+' ›',l+W+7,Y,w-W-7,51,true,16)
    return
  }
  if(complete&&choices(u.model.tides!).includes(s!.lap-1)){
    p.pill('tripShelf','再走这趟',x,y+h-53,w*.5-4,51,false,16)
    p.pill('nightChart','新航线 ›',x+w*.5+4,y+h-53,w*.5-4,51,true,16)
    return
  }
  p.pill('back','返回',x,y+h-53,w*.36,51,false,16)
  if(s)p.pill('nightChart',complete?'再远航 ›':earn?'下一港 ›':'星座远航 ›',x+w*.36+7,y+h-53,w*.64-7,51,true,16)
  else p.pill('ride-'+b.i,'换潮 · '+tideNames[next]+' ›',x+w*.36+7,y+h-53,w*.64-7,51,true,16)
}

export function tideRoom(p:Paint,u:Frame,w:number,h:number){
  const side=w>=800||w>h*1.42
  const z=Math.min(1,h/(side?338:552),w/(side?620:316))
  if(z<1-.0001){
    p.pane(0,0,z,w/z,h/z,()=>tideRoom(p,u,w/z,h/z))
    return
  }
  if(u.panel==='voyageReplay')return replayRoom(p,u,w,h,duel,standing)
  const m=u.model,c=m.collection,book=u.panel==='coatRoom',chart=book&&u.showRoute
  const night=book&&u.skyRoute&&c.stars
  const i=Number(u.focus),row=m.tides?.ports?.[i],prize=u.polished!==undefined?row?.best?.[u.polished]:row?.last
  const r=u.tideWon&&prize?prize:course(i,row)
  const b=book?null:tide(i,r)!,end=!!b?.end,t=p.time
  const W=Math.min(side?1110:510,w-8),H=Math.min(side?589:830,h-8)
  const L=(w-W)/2,Y=(h-H)/2,B=side?W/2:W,top=side?Y:Y+H-clamp(H*.46,337,420)
  const left=side?L+B:L,deck=Y+H-top,stageH=side?H:top-Y
  const C=L+B*.5,X=left+13,D=B-26,F=deck-28
  const k=book?u.tab%4:[0,1,2,3,0,0,1,2,3,1,3][i]
  const scene=night?10:[4,5,7,10][k]
  const ctx=p.c,light=islandLight[k]
  ctx.save();ctx.translate(L,Y);ctx.beginPath();ctx.rect(0,0,B,stageH);ctx.clip()
  backdrop(p,scene,B,stageH,.56)
  p.box(0,0,B,stageH,0,p.grad(0,stageH,'#041633e5','#05244225','#08345d77','#041736f5'))
  if(night)p.box(0,0,B,stageH,0,p.grad(0,stageH,'#060c2de8','#322c6f82','#09284b85'))
  for(let n=0;n<18;n++){
    const s=(n*.304+t*.093)%1
    p.star((n*83+B*.2)%B,stageH*(1-s*.78),1+2*Math.sin(s*3),n%2?light:paper)
  }
  ctx.restore()
  p.box(L,Y,B,stageH,12,'transparent','#6898aa')
  const label=night?u.whaleBook?'鲸群':('星座远航  ·  '+(night.lap+1)):book?chart?'金章 · '+c.gold+'/33':'我的船':(row?.polish?'补金 · ':'')+havens[i]+(isBossPort(i)&&b?'   '+(b.wave+1)+'/2':'')
  p.heading=book?label:label+'，'+tideNames[b!.kind]+'，'+b!.step+' 招，'+b!.hearts+' 心'
  p.text(label,C,Y+29,20,gold,'center',B-119,900,ink)
  arrow(p,'back',L+B-28,Y+29,night?'回航图':chart?'回港':'返回')
  if(b&&!end&&!u.tideReset&&b.step)arrow(p,'redoTide',L+28,Y+29,'重新出发','reset')
  if(book&&(chart||night)&&c.badge>=0)pin(p,c.badge,L+32,Y+30,17,c.badges[c.badge].level)
  const bottom=Y+stageH-(night?47:book&&!chart?33:book?12:50)
  const extra=night&&night.race&&!u.whaleBook?42:0
  const ship=Math.min(B*.52,(stageH-extra-(night?102:book&&!chart?84:book?55:111))*.73,207)
  const xx=C+ship*(book?.11:.18),yy=bottom+Math.sin(t*2)*2
  if(b&&isBossPort(i)){
    const a=Math.min(ship*.77,B*.19)
    if(i===4)ray(p,C-B*.31,yy-ship*.53,a,!!b.wave)
    else windEye(p,C-B*.31,yy-ship*.53,a,b.turn,!!b.wave)
  }
  if(!book||chart||night)corona(p,xx,yy-ship*.48,ship*.65,t,light)
  if(book&&!chart)for(const d of [-1,1])crestWave(p,C+d*ship*.65,yy,ship*.48,t)
  flagship(p,u,xx,yy,ship)
  const rider=b?crewOf(u,u.tab):m.squad[0]
  if(!chart)p.sprite(rider.index,xx+ship*.47,yy-ship*.015,ship*.49)
  if(b){
    const record=c.rows[i].scores[b.kind]
    const task=c.stars?.gates.find(v=>v.i===i)
    const final=c.stars?.chase?.[c.stars.route.lights.length]
    const race=task&&c.stars?.race
    if(b.crown>=0){
      const broken=fracture(b,r)
      if(broken){
        const {from,to,reason,caption}=broken
        const left=C-135,ay=Y+61,dx=left+from*19,tx=left+to*19
        p.heading+='，'+caption
        p.box(C-145,ay-15,145,30,12,ink,rose)
        // Frozen three-column diagram of the actual shot, not the current wave.
        for(let j=0;j<3;j++){
          const X=left+j*19
          if(j===to)tiara(p,X,ay+3,8,true)
          else p.circle(X,ay+4,5,j===from?mint:'#49647f',paper)
        }
        if(dx!==tx){
          p.line([dx,ay-2,dx,ay-9,tx,ay-9,tx,ay-5],rose,2)
          p.line([tx-3,ay-8,tx,ay-4,tx+3,ay-8],rose,2)
        }
        p.text('第'+b.broken+'招'+reason,C-43,ay,14,rose,'center',80)
      }else lastGem(p,b,C-74,Y+61)
      if(!end&&task)taskBar(p,C+73,Y+61,task.goal,b.pilots[task.goal]>=0,!b.step,final===undefined?undefined:crewOf(u,final).index)
      else{
        p.box(C+1,Y+48,141,26,12,'#061d38e8')
        token(p,C+16,Y+61,b.kind,3,10)
        const need=missingGold(b).join(' · ')
        const short=end&&b.won&&need
        if(short)p.heading+='，金章还缺'+need
        p.text(short||(end?b.step+' 招':record.grade?b.step+' 招 / 最佳 '+record.step+' 招':'满心 · 两星 · 接力'),C+82,Y+61,14,short?rose:paper,'center',113)
      }
      if(!end&&race)whaleGoal(p,u,b,r.log,C,Y+93,race.kind,final)
      if(!end&&!b.step&&!row?.polish&&row?.hold===undefined){
        const missing=c.rows[i].scores.findIndex(s=>s.grade&&s.grade<3)
        if(missing>=0){
          const d=p.button('polish-'+missing,'补金，'+tideNames[missing],L+9,Y+80,100,42)
          p.box(L+9,Y+81+d,100,39,14,'#0b233ddf',gold)
          token(p,L+30,Y+100+d,missing,c.rows[i].scores[missing].grade,12)
          p.text('补金 ›',L+73,Y+100+d,15,gold)
        }
      }
    }else if(!end&&task)taskBar(p,C,Y+54,task.goal,b.pilots[task.goal]>=0,!b.step,final===undefined?undefined:crewOf(u,final).index)
    else if(!end){
      p.box(C-73,Y+42,146,25,12,'#061d38cc')
      token(p,C-58,Y+54,b.kind,3,10)
      p.text(record.grade?b.step+' 招  /  最佳 '+record.step+' 招':'满心 · 两星 · 接力',C+10,Y+54,14,paper,'center',116)
    }else p.text(b.step+' 招',C,Y+54,14,paper,'center',110,800,ink)
    standing(p,b,L+13,Y+stageH-25,B-26)
    const q=age(u,'tide',510,Date.now())
    if(q<1&&b.step){
      const prior=tide(i,{...r,log:r.log.slice(0,-2)})!
      const tx=xx+ship*.42
      spray(p,tx,yy-ship*.25,ship*.78,q,end?gold:light,16)
      if(b.hits>prior.hits)stream(p,tx,yy-ship*.38,C+26,Y+stageH-24,q,-27,gold)
    }
  }else if(night){
    const r=night.worn
    if(extra)whaleBar(p,u,C,Y+75,Math.min(348,B-22))
    if(r&&stageH-ship*1.24-extra>163){
      const width=Math.min(B*.35,(stageH-ship*1.24-extra-106)*1.09)
      constellation(p,u,r.id,C,Y+55+extra+width*.34,width,r)
    }
    lights(p,u,night.route,C,Y+stageH-25,B-26)
  }else if(!chart){
    const worn=(u.tab<4?c.badge:c.wake)===k
    const x=C,y=Y+stageH-16
    if(worn){
      p.icon('check',x-33,y,18,mint)
      p.text((u.tab<4?emblems:ribbons)[k],x+7,y,15,paper,'center',B-52,700,ink)
    }
  }else if(m.tides?.atlas&&choices(m.tides).length){
    p.pill('tripShelf','原航程重赛  ›',C-92,Y+stageH-59,184,48,true,16)
  }else{
    p.box(C-89,Y+stageH-41,178,32,14,'#032345ea',gold)
    p.text('最佳纪录',C-36,Y+stageH-25,15,paper)
    for(let n=0;n<3;n++)token(p,C+15+n*27,Y+stageH-25,n,n+1,11)
  }
  panel(p,left,top,B,deck)
  if(book){
    if(night&&u.whaleBook)seaFriends(p,u,X,top+14,D,F)
    else if(night)nightChart(p,u,X,top+14,D,F)
    else if(chart)routeChart(p,u,X,top+14,D,F)
    else wardrobe(p,u,X,top+14,D,F)
  }else if(end||u.tideReset)finish(p,u,b!,X,top+14,D,F)
  else duel(p,u,b!,X,top+17,D,F-3)
}
