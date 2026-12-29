import {effectName,waveName,goalFor,opportunity} from './sealLesson.ts'
import {gem} from './wildArt.ts'
import {canLink,pilotAllowed,rescueMethod,affinity,essence,codeOf,drop,sealProgress,familyId,havens,isBossPort,lee,pearlAt,surge,tow,type SeaBoard} from '../domain/homeward.ts'
import {method,prize,seals} from '../domain/sigils.ts'
import {artPart,medallion,panel,tablet} from './atelier.ts'
import {person,type Frame} from './model.ts'
import {type Paint,ink,mint,paper,gold,white} from './paint.ts'
import {forecast} from './portGuide.ts'
import {crestWave} from './rigging.ts'
import {flare,glow} from './shine.ts'
import {relic} from './tideArt.ts'
import {balance,dyes,glyphs,cells,crystal,pearl} from './tideFeedback.ts'

const coral='#ffa18d',purple='#debaff'
const effects=['单点 +3','浪头 +2','全体 +1','挡浪  ♥ +1','单点 +4','浪头 +3','全体 +1 · 目标再 +1','挡浪  ♥ +1 · 目标 +1','迎浪 +3 · 邻列 +1','邻列再打一次','捞珠 +3 · 挡浪','两侧 +1 · 同色 +2']
const slots=(m:Frame['model'])=>[10,11,12,13].map(k=>m.skills.includes(k+4)?k+4:k).concat(18,19,20,21)
const mate=(u:Frame,f:number)=>u.model.roster.find(x=>x.id===familyId(f))??person(familyId(f))
const target=(b:SeaBoard)=>tow(b)>=0?tow(b):lee(b,0)>=0?lee(b,0):surge(b)
export function partners(u:Frame,b:SeaBoard){
  return u.model.roster.map(p=>codeOf(p.id)).filter(f=>canLink(b,f)&&pilotAllowed(b,u.model.homeward.ports[b.i]?.run,f))
}
export function openDuo(u:Frame,b:SeaBoard){
  const pool=partners(u,b),lead=Math.floor(u.tab/10),j=target(b)
  const tool=slots(u.model)[b.wave&&b.i===4?1:0]
  const f=pool.includes(lead)?lead:pool.find(n=>forecast(b,n,j,tool).match)??pool[0]
  return {f,j,tool}
}
export function duoButton(p:Paint,u:Frame,b:SeaBoard,x:number,y:number){
  if(b.edition!==33||u.challenge)return
  const boss=isBossPort(b.i),k=goalFor(u,b),id=prize(b.i,k),solo=u.model.roster.length<2
  const ready=boss&&opportunity(b,k),chasing=boss&&(u.sealGoal||!u.model.skills.includes(id))
  if(!b.step||b.link||solo){
    if(!boss)return
    const key=b.link?(b.link.wave?'rescue':'rush'):k,n=prize(b.i,key)
    const status=sealProgress(b,key)
    const done=b.link&&status.effect
    const txt=solo?'需两宠':b.link?done?'合击 ✓':'合击已用':u.sealGoal?(key==='rush'?'一波':'二波')+'合击':'试合击'
    const dy=solo||b.link?0:p.button('sealBook','选招试合击，'+objective(n),x,y,79,48)
    tablet(p,x,y+dy,79,48,done?'#22665a':'#423568',ink,done?mint:gold)
    relic(p,n,x+17,y+dy+16,24)
    p.text(method(n),x+50,y+dy+15,14,gold)
    if(b.link&&key==='rush'){
      p.icon('check',x+11,y+dy+35,14,mint)
      for(let j=0;j<3;j++)p.icon('heart',x+27+19*j,y+dy+35,15,b.hearts>j?coral:'#5d7890')
    }else p.text(txt,x+39,y+dy+35,13,done?mint:paper)
    return
  }
  if(!partners(u,b).length)return
  const now=chasing&&ready
  const cy=y+24+p.button('duo','合击，换一只伙伴一起出招，每场一次'+(chasing?'，'+objective(id)+(ready?'，现在可试':'') :''),x,y,79,48)
  if(now)glow(p,x+38,cy,51,gold,.75)
  tablet(p,x,cy-24,79,48,now?'#98602f':'#573578','#182641',now?mint:'#f9cd78',true)
  const next=openDuo(u,b)
  p.sprite(mate(u,b.previous).index,x+16,cy+(chasing?5:12),32)
  p.sprite(mate(u,next.f).index,x+36,cy+(chasing?4:11),32)
  flare(p,x+26,cy-1,5+Math.sin(p.time*4),gold)
  if(chasing){
    const label=ready?k==='rush'?'满心胜':effectName(b.i,k):!b.wave?'留二波':k==='rush'?'过一波':b.freed?'缆已断':lee(b,10)<0?'等风眼':'二波'
    p.box(x+1,cy+5,49,19,8,ink,now?mint:'#9674ae')
    p.text(label,x+25,cy+14,13,now?gold:paper,'center',46)
  }
  p.text('合',x+62,cy-8,15,gold)
  p.text('击',x+62,cy+9,15,gold)
}
function objective(tool:number){
  const i=tool<20?4:10
  return havens[i]+' · '+(tool%2?(i===4?'第二波合击断缆':'第二波合击避风'):'第一波合击 · 满心胜')
}
export function duoScreen(p:Paint,u:Frame,b:SeaBoard,w:number,h:number){
  if(h<301){p.pane(0,0,h/301,w*301/h,301,()=>duoScreen(p,u,b,w*301/h,301));return true}
  const side=h<530,W=Math.min(485,side?(w-14)/2:w-12),dx=side?W+4:0
  const H=side?Math.min(340,h-6):532
  let c=(w-dx)/2,l=c-W/2+14,Y=(h-(side?281:532))/2
  const width=W-28
  const {tool,f,j}=u.duo!,m=u.model,first=mate(u,b.previous),ally=mate(u,f)
  const locked=!m.skills.includes(tool),hit=forecast(b,f,j,tool),t=p.time
  const hot=surge(b),boss=isBossPort(b.i),live=partners(u,b)
  const hover=p.pressed||p.hover||'',over=hover.startsWith('duoAim-')?Number(hover.at(-1)):-1
  const point=b.left[over]?over:j,peek=forecast(b,f,point,tool)
  p.heading=first.name+'和'+ally.name+'合击，'+method(tool)+(locked?'，尚未获得':'，'+hit.label)
  panel(p,l-14,(h-H)/2,W+dx,H)
  p.text('合击  ·  每场一次',c,Y+29,boss?17:20,gold)
  if(boss){
    const k=goalFor(u,b),id=prize(b.i,k)
    const top=Y+7+p.button('sealBook','选招试合击，'+objective(id),l-6,Y+7,62,45)
    p.box(l-6,top,62,45,13,'#194363',gold)
    relic(p,id,l+9,top+22,26)
    p.text('试招',l+38,top+22,13,paper)
  }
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
  if(side){Y=(h-244)/2-282;l+=dx;c+=dx}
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
    balance(p,peek,c+57,Y+412)
    if(boss){
      const second=!!b.wave,waiting=!second&&u.sealGoal==='rescue',full=b.hearts+peek.hearts===3
      const name=method(prize(b.i,second?'rescue':'rush'))
      const status=!second?full?'第一波合击 · 满心胜':'合击后要补心':
        b.i===4?b.freed?'拖绳已断':peek.release?'断缆 ✓':'没打中绳':
        lee(b,tool)<0?'等待避风位':peek.sheltered?'避风 ✓':'没避风'
      const ok=!waiting&&(second?peek.release||peek.sheltered:full)
      const line=waiting?'留到第二波再合击':name+' · '+status
      p.text(line,c,Y+444,15,ok?mint:waiting?gold:coral,'center',width)
      p.heading+='，'+line
    }else if(tool<=13){
      const line=tool===10?'强化 · 抢渡和护送都平稳到港':'强化 · '+(tool-9)+'-6 双船接力'
      p.text(line,c,Y+444,14,mint,'center',width)
    }
  }
  p.pill('duoBack','返回',l,Y+467,width*.34,48,false,16)
  p.pill('duoCast-'+b.step,locked?'待解锁':ally.name+' · '+method(tool),l+width*.34+6,Y+467,width*.66-6,48,true,16,locked)
  return true
}
export function rescueBanner(p:Paint,u:Frame,b:SeaBoard,c:number,y:number,w:number){
  const hit=b.rescue
  if(!hit)return
  const actor=mate(u,hit.f),name=effectName(b.i,'rescue'),kind=rescueMethod(hit.tool)
  const W=Math.min(w,190),x=c-W/2
  p.box(x,y-14,W,28,14,'#073e48',mint,1.4)
  p.sprite(actor.index,x+16,y+12,28)
  p.text('第'+hit.step+'招',x+50,y,14,paper,'center',42)
  const icon=x+W-15
  p.icon('check',icon,y,18,mint)
  p.text(kind+name,(x+71+icon-9)/2,y,15,mint,'center',W-97)
  p.heading+='，第'+hit.step+'招，'+actor.name+kind+name+'成功'
}
export function spoils(p:Paint,u:Frame,b:SeaBoard,l:number,y:number,w:number){
  const slot=u.model.homeward.ports[b.i],win=drop(b),bw=(w-6)/2
  for(const [n,key] of seals.entries()){
    const id=prize(b.i,key),lit=!!slot[key],on=win===key,x=l+n*(bw+6)
    const fresh=u.gained===id,c=x+bw/2,{linked,effect}=sealProgress(b,key)
    const possible=!u.challenge&&u.model.roster.length>1
    const name=method(id),first=waveName(key),last=effectName(b.i,key)
    const combined=key==='rescue'
    const aim=first+(combined?'':'＋')+last
    const label=name+'，'+(lit?'已收藏，':'')+(on?'本局达成':'学招条件为')+aim
    p.heading+='，'+label
    const dy=lit?p.button('studySeal-'+key,'回放'+name+'的合击并试招',x,y,bw,53):
      possible?p.button('learnSeal-'+key,'试招，'+label,x,y,bw,53):0
    const top=y+dy
    p.box(x,top,bw,53,11,on?'#226660':'#102d48',on?gold:lit?mint:'#8a8bab',on?2.2:1.3)
    if(on)glow(p,x+22,top+15,24,gold,.5)
    relic(p,id,x+19,top+15,27)
    p.text(name,x+36,top+15,15,lit?gold:paper,'left',37)
    const action=fresh?'学会了':lit?'回放':u.challenge?'普通战':possible?'试招':'需两宠'
    p.text(action,x+bw-21,top+15,13,lit?mint:gold,'right',bw-93)
    p.icon(lit||possible?'play':'lock',x+bw-12,top+15,13,lit?mint:gold)
    if(combined){
      // One condition on one cast. Never pair an unrelated duo with an
      // ordinary rescue, or show an empty completion mark beside a real save.
      p.box(x+4,top+28,bw-8,22,7,on?'#146459':'#081e34')
      if(on)p.icon('check',x+16,top+39,15,mint)
      else if(!lit)p.icon('lock',x+16,top+39,13,gold)
      p.text(aim,c+(on||!lit?6:0),top+39,14,on?mint:paper,'center',bw-29)
      continue
    }
    const split=c+6
    for(const [j,ok] of [linked,effect].entries()){
      const left=j?split:x+3,span=(j?x+bw-2:split)-left
      p.box(left+1,top+29,span-2,20,7,ok?'#146459':'#081e34')
      if(ok)p.icon('check',left+9,top+39,13,mint)
      else p.circle(left+9,top+39,4,ink,'#a2b7cf',1.5)
      p.text(j?last:first,left+17,top+39,13,ok?mint:paper,'left',span-18)
    }
  }
}

// The two sailors converge on the committed target only during the existing
// impact. Never cover an enabled crystal while the player is choosing.
export function duetFlash(p:Paint,u:Frame,b:SeaBoard,f:number,j:number,tool:number,l:number,w:number,y:number,t:number){
  if(u.reduced||tool<10||tool>21||b.previous<0||t>=1)return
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
