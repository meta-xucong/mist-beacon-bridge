import {gem} from './wildArt.ts'
import {affinity,essence,codeOf,drop,familyId,havens,isBossPort,lee,pearlAt,surge,tow,type SeaBoard} from '../domain/homeward.ts'
import {method,prize,seals} from '../domain/sigils.ts'
import {artPart,medallion,panel,tablet} from './atelier.ts'
import type {Frame} from './model.ts'
import {type Paint,ink,mint,paper,gold,white} from './paint.ts'
import {forecast} from './portGuide.ts'
import {crestWave} from './rigging.ts'
import {flare,glow} from './shine.ts'
import {relic} from './tideArt.ts'
import {dyes,glyphs,cells,crystal,pearl} from './tideFeedback.ts'

const coral='#ffa18d',purple='#debaff'
const effects=['单点 +3','浪头 +2','全体 +1','挡浪  ♥ +1','单点 +4','浪头 +3','全体 +1 · 目标再 +1','挡浪  ♥ +1 · 目标 +1','迎浪 +3 · 邻列 +1','邻列再打一次','捞珠 +3 · 挡浪','两侧 +1 · 同色 +2']
const slots=(m:Frame['model'])=>[10,11,12,13].map(k=>m.skills.includes(k+4)?k+4:k).concat(18,19,20,21)
const mate=(u:Frame,f:number)=>u.model.roster.find(x=>x.id===familyId(f))!
const target=(b:SeaBoard)=>tow(b)>=0?tow(b):lee(b,0)>=0?lee(b,0):surge(b)
export function partners(u:Frame,b:SeaBoard){
  return u.model.roster.map(p=>codeOf(p.id)).filter(f=>f!==b.previous)
}
export function openDuo(u:Frame,b:SeaBoard){
  const pool=partners(u,b),lead=Math.floor(u.tab/10),j=target(b)
  const tool=slots(u.model)[b.wave&&b.i===4?1:0]
  const f=pool.includes(lead)?lead:pool.find(n=>forecast(b,n,j,tool).match)??pool[0]
  return {f,j,tool}
}
export function duoButton(p:Paint,u:Frame,b:SeaBoard,x:number,y:number){
  if(!b.step||b.edition!==33||u.model.roster.length<2||u.challenge||b.link)return
  const cy=y+24+p.button('duo','合击，换一只伙伴一起出招，每场一次',x,y,79,48)
  tablet(p,x,cy-24,79,48,'#573578','#182641','#f9cd78',true)
  const next=openDuo(u,b)
  p.sprite(mate(u,b.previous).index,x+16,cy+12,32)
  p.sprite(mate(u,next.f).index,x+36,cy+11,32)
  flare(p,x+26,cy-1,5+Math.sin(p.time*4),gold)
  p.text('合',x+62,cy-8,15,gold)
  p.text('击',x+62,cy+9,15,gold)
}
function objective(tool:number){
  const i=tool<20?4:10
  return havens[i]+' · '+(tool%2?(i===4?'第二波合击断缆':'第二波合击避风'):'第一波合击 · 满心胜')
}
export function duoScreen(p:Paint,u:Frame,b:SeaBoard,w:number,h:number){
  const W=Math.min(485,w-12),c=w/2,l=c-W/2+14,width=W-28,Y=(h-532)/2
  const {tool,f,j}=u.duo!,m=u.model,first=mate(u,b.previous),ally=mate(u,f)
  const locked=!m.skills.includes(tool),hit=forecast(b,f,j,tool),t=p.time
  const hot=surge(b),boss=isBossPort(b.i),live=partners(u,b)
  const hover=p.pressed||p.hover||'',over=hover.startsWith('duoAim-')?Number(hover.at(-1)):-1
  const point=b.left[over]?over:j,peek=forecast(b,f,point,tool)
  p.heading=first.name+'和'+ally.name+'合击，'+method(tool)+(locked?'，尚未获得':'，'+hit.label)
  panel(p,l-14,Y,W,532)
  p.text('合击  ·  每场一次',c,Y+29,20,gold)
  const rx=l+width-17,ry=Y+31+p.button('close','收起合击',rx-23,Y+8,46,46)
  medallion(p,rx,ry,17,false);p.icon('exit',rx,ry,18)
  glow(p,c,Y+77,51,purple,.5)
  for(const d of [-1,1]){
    const a=d<0?first:ally,x=c+d*53
    p.sprite(a.index,x,Y+95,53)
    const color=essence.indexOf(a.element)
    p.circle(x+21,Y+78,10,ink,dyes[color],1.8)
    artPart(p,glyphs[color],x+21,Y+78,14,15)
    p.text(a.name,x,Y+107,13,d<0?paper:mint,'center',86)
    if(live.length>1){
      const px=d<0?l+23:l+width-23,py=Y+83+p.button(d<0?'duoPrev':'duoNext',d<0?'上一只':'下一只',px-23,Y+58,46,50)
      p.circle(px,py,18,'#215172','#82dacf',1.5)
      p.icon(d<0?'back':'go',px,py,20,mint)
    }
  }
  p.line([c-11,Y+76,c+11,Y+76],gold,3);p.line([c,Y+65,c,Y+87],gold,3)
  const bw=(width-15)/4
  slots(m).forEach((id,n)=>{
    const x=l+(n%4)*(bw+5),top=Y+123+Math.floor(n/4)*61,on=id===tool,own=m.skills.includes(id)
    const y=top+p.button('duoMove-'+id,method(id)+(own?' · '+effects[id-10]:' · '+(n>=4?objective(id):(n+1)+'-6')),x,top,bw,56)
    const tint=n>=4?purple:mint
    tablet(p,x,y,bw,56,on?'#2d6b72':own?'#173f5b':'#122b46',ink,on?gold:own?tint:'#405575',on)
    p.c.save();if(!own)p.c.globalAlpha=.58
    relic(p,id,x+bw*.5,y+18,32)
    p.c.restore()
    p.text(method(id),x+bw*.5,y+44,14,on?gold:own?white:'#a5b9c8','center',bw-4)
    if(!own)p.icon('lock',x+bw-10,y+12,14,paper)
    else if(on)p.icon('check',x+bw-10,y+12,14,gold)
  })
  const paired=!locked&&tool===20&&b.friend===2&&!b.helped&&pearlAt(b)>=0
  const desc=locked?tool>=18?objective(tool):'点亮 '+(tool-9)+'-6 的灯塔':paired?'捞珠 +3 · 浪头再 +3 · 挡浪':effects[tool-10]
  p.text(desc,c+(paired?14:0),Y+260,16,locked?gold:mint,'center',width-(paired?42:0))
  if(paired)gem(p,2,c-Math.min(113,width*.41),Y+259,15,true)
  const focus=locked?undefined:peek
  const band=(width-12)/3
  for(let k=0;k<3;k++){
    const x=l+k*(band+6),cx=x+band*.5,hp=b.left[k],on=k===point&&!locked
    const q=hp?forecast(b,f,k,tool):undefined
    const y=Y+282+(q&&!locked?p.button('duoAim-'+k,['左','中','右'][k]+q.label,x,Y+282,band,105):0)
    const color=on?gold:focus?.damage[k]?mint:'#567290'
    p.box(x,y,band,105,14,on?'#1e5266':'#0d2d49',color,on?2.6:1.25)
    if(!q){p.icon('check',cx,y+48,30,mint);continue}
    if(on)p.line([cx-6,y+6,cx,y+12,cx+6,y+6],gold,2.6)
    if(k===hot)crestWave(p,cx,y+53,43,t)
    if(q.match&&!locked)p.circle(cx,y+35,23,'#12636635',mint,2)
    crystal(p,cx,y+35,20,affinity(b,k))
    if(k===pearlAt(b))pearl(p,cx+18,y+17,9)
    if(tow(b)===k)artPart(p,'boat',cx-20,y+18,25)
    if(lee(b,tool)===k)artPart(p,'shield',cx-19,y+19,19)
    if(!locked&&q.help)gem(p,q.help,cx+21,y+43,12,true)
    cells(p,cx,y+65,hp,focus?.damage[k]??0,!on,band-4)
    const left=hp-(focus?.damage[k]??0)
    p.text(left?hp===left?String(hp):hp+' → '+left:'解开 ✓',cx,y+88,16,!left?mint:paper)
  }
  if(locked){
    p.icon('lock',c-65,Y+420,20,gold)
    p.text('胜利后获得',c+13,Y+420,16,paper)
  }else{
    for(let k=0;k<3;k++)p.icon('heart',c-28+22*k,Y+412,19,k<b.hearts+peek.hearts?coral:'#627697')
    p.icon('sword',c-94,Y+412,20,gold)
    p.text('×'+peek.total,c-70,Y+412,18,gold)
    if(peek.pearl)pearl(p,c+94,Y+412,10)
    if(peek.hearts<0)p.text('−1',c+57,Y+412,17,coral)
    else artPart(p,'shield',c+57,Y+412,19)
    if(peek.ward)p.line([c+47,Y+422,c+67,Y+402],gold,2)
    const line=boss?b.wave?b.i===4?b.freed?'拖绳已断':peek.release?'断缆 ✓':'合击断缆':lee(b,tool)<0?'下回合避风':peek.sheltered?'避风 ✓':'合击避风':'第一波合击 · 满心胜':tool<=13?tool===10?'强化 · 抢渡和护送都平稳到港':'强化 · '+(tool-9)+'-6 双船接力':''
    if(line)p.text(line,c,Y+444,14,boss?gold:mint,'center',width)
  }
  p.pill('duoBack','返回',l,Y+467,width*.34,48,false,16)
  p.pill('duoCast-'+b.step,locked?'待解锁':ally.name+' · '+method(tool),l+width*.34+6,Y+467,width*.66-6,48,true,16,locked)
  return true
}
export function spoils(p:Paint,u:Frame,b:SeaBoard,l:number,y:number,w:number){
  const slot=u.model.homeward.ports[b.i],win=drop(b),bw=(w-6)/2
  for(const [n,key] of seals.entries()){
    const id=prize(b.i,key),lit=!!slot[key],on=win===key,x=l+n*(bw+6)
    const fresh=u.gained===id,c=x+bw/2,txt=n?(b.i===4?'第二波断缆':'第二波避风'):'第一波满心'
    p.heading+='，'+method(id)+(lit?'已得':'，'+objective(id))
    if(lit)p.button('studySeal-'+key,'回放'+method(id)+'的合击并试招',x,y,bw,53)
    p.box(x,y,bw,53,11,on?'#226660':'#102d48',on?gold:lit?mint:'#8a8bab',on?2.2:1.3)
    if(on)glow(p,x+23,y+26,27,gold,.5)
    relic(p,id,x+21,y+26,35)
    if(!lit)p.icon('lock',x+32,y+37,15,paper)
    p.text((lit?'✓ ':'')+method(id),c+15,y+16,15,lit?gold:paper,'center',bw-45)
    if(lit)p.icon('play',x+bw-13,y+14,13,mint)
    p.text(fresh?'学会合击！':lit?'回看这一招':txt,c+17,y+36,13,lit?mint:paper,'center',bw-41)
  }
}

// The two sailors converge on the committed target only during the existing
// impact. Never cover an enabled crystal while the player is choosing.
export function duetFlash(p:Paint,u:Frame,b:SeaBoard,f:number,j:number,tool:number,l:number,w:number,y:number,t:number){
  if(u.reduced||tool<10||b.previous<0||t>=1)return
  const x=l+w*(j+.5)/3,c=p.c,r=Math.min(78,w*.17),v=Math.sin(t*Math.PI)
  c.save()
  c.globalAlpha*=Math.min(1,(1-t)*5)
  for(const d of [-1,1]){
    const a=mate(u,d<0?b.previous:f),color=dyes[essence.indexOf(a.element)]
    const dx=l+w/2+d*r*(1-t*.54),dy=y-31-42*v
    p.line([dx,dy-13,dx+(x-dx)*.55,y-44*v,x,y],color,5)
    p.line([dx,dy-13,dx+(x-dx)*.55,y-44*v,x,y],white,1.6)
    glow(p,dx,dy-18,30,color,.68)
    p.sprite(a.index,dx,dy,44)
  }
  glow(p,x,y,36+28*v,gold,.67)
  for(let k=0;k<8;k++){
    const a=k*Math.PI/4+t,radius=12+45*t
    flare(p,x+radius*Math.cos(a),y+radius*.7*Math.sin(a),3+5*v,k%2?mint:gold)
  }
  relic(p,tool,x,y,32+22*v)
  c.restore()
}
