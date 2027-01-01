import {doubleArrow} from './flagDeck.ts'
import {progressSteps,pupil,starShield} from './signalArt.ts'
import {shell} from './seaLights.ts'
import {pearlValue} from '../domain/prism.ts'
import type {Skill} from '../domain/content.ts'
import type {Frame} from './model.ts'
import {type Paint,ink,paper,gold,mint,white} from './paint.ts'
import {tablet,artPart} from './atelier.ts'
import {glow,flare} from './shine.ts'

const styles={
  light:['截击','#89edff','#17658e'],
  guard:['盾反',mint,'#116763'],
  burst:['破甲',gold,'#914533']
} as const

function sign(p:Paint,move:Skill,x:number,y:number,r:number){
  const [,col,base]=styles[move]
  p.circle(x,y,r,p.grad(y-r,r*2,base,ink),col,1.8)
  if(move==='guard')artPart(p,'shield',x,y,r*1.28)
  else p.icon(move==='light'?'sword':'bolt',x,y,1.49*r,col)
}

// A wind-up is visible even with movement switched off. The shield stops
// a fireball, the blade cuts a moving wing and lightning splits a shell.
function missile(p:Paint,k:Skill,x:number,y:number,r:number,t:number,again:boolean,bare=false){
  const color=styles[k][1],pass=t?(.5-.5*Math.cos(t*5)):.83
  glow(p,x,y,r*1.65,color,.44)
  if(again){
    for(let i=2;i>=0;i--)p.icon('go',x+r*(.42-i*.63+pass*.38),y,r*.96,i===0?white:i===1?gold:'#ea8044')
    return
  }
  const cx=x+r*(bare?.45-pass*.4:.98-pass*.39)
  if(k==='guard'){
    for(const side of [-1,0,1])p.line([cx,y+r*side*.23,cx+r*(side?.64:1),y+side*r*.36],'#ff9261',r*.11)
    artPart(p,'fire',cx,y,r*1.08)
  }else if(k==='light'){
    for(const side of [-1,1]){
      const y1=y+side*r*.46
      p.line([cx-r*.43,y,cx+r*.63,y1,cx+r*.2,y+side*r*.09,cx+r*.55,y,cx,y+side*r*.27],color,1,true)
    }
    p.star(cx-.2*r,y,r*.36,white)
  }else{
    p.circle(cx,y,r*.55,p.grad(y-r*.55,r,'#ffe187','#a8552c','#42193e'),gold,2)
    p.line([cx+.09*r,y-.49*r,cx-.23*r,y+.06*r,cx+.11*r,y-.04*r,cx-.08*r,y+.51*r],ink,r*.11)
  }
  if(!bare)sign(p,k,x-r*.49,y,r*.7)
  if(pass>.7)flare(p,x+r*.12,y-r*.16,r*.33,white)
}

// Keep the real trail solid, even in a still frame. The echo peels away
// into broken rings. No timing window, colour test or moving buttons.
function orderBadge(p:Paint,x:number,y:number,n:number,r:number,active:boolean){
  const edge=n===1?mint:gold
  p.circle(x,y,r,active?edge:ink,edge,active?2.2:1.4)
  p.text(String(n),x,y,r*1.52,active?ink:edge,'center',r*1.8,900)
}
export function threat(p:Paint,q:NonNullable<Frame['model']['reply']>,x:number,y:number,r:number,t:number,step?:number){
  if(!q.echo||q.again)return missile(p,q.skill,x,y,r,t,q.again,q.motion)
  const c=p.c,d=q.high?-1:1,shift=Math.min(34,r*.86)
  const cy=y+shift*d,ghost=y-shift*d
  if(step){
    for(const [i,k] of [q.skill,q.echo].entries()){
      const yy=i?ghost:cy,n=i+1,on=n===step,col=i?gold:mint
      const radius=Math.min(13,r*.48)
      const tail=x-r*.83
      p.box(tail-radius-4,yy-r*.65,x-tail+radius+r*1.24,r*1.3,r*.63,'#031930e5',on?col:'#6290a7',on?2:1)
      p.line([tail,yy,x,yy],ink,6)
      p.line([tail,yy,x,yy],col,on?3:1.6)
      if(on)glow(p,x,yy,r,col,.45)
      missile(p,k,x+r*.08,yy,r*.92,t,false,true)
      orderBadge(p,tail,yy,n,radius,on)
    }
    return
  }
  const turn=t?(.5+.5*Math.sin(4*t)):.55
  c.save()
  c.globalAlpha=.38-.13*turn
  missile(p,q.echo,x+r*(.2+.24*turn),ghost,r*.69,t,false,q.motion)
  c.restore()
  for(let j=0;j<6;j++){
    const u=j/6+turn*.17
    p.circle(x-r*(.22+u),ghost+(j%2?1:-1)*r*.42*u,r*(.085-.054*u),'#94d4ff57','#ebf9ff97',1)
  }
  const l=x-r*1.13,edge=styles[q.skill][1]
  p.line([l-r*.32,cy,l+r*1.73,cy],ink,7)
  p.line([l-r*.32,cy,l+r*1.73,cy],edge,3)
  for(const u of [0,.21]){
    const xx=l-r*(.16+u+.14*turn)
    p.line([xx+r*.19,cy-r*.17,xx,cy,xx+r*.19,cy+r*.17],ink,6)
    p.line([xx+r*.19,cy-r*.17,xx,cy,xx+r*.19,cy+r*.17],white,2.6)
  }
  missile(p,q.skill,x,cy,r*(q.motion?1.12:.9),t,false,q.motion)
}

// An outlet is an effect, only the nocks below the paths fire the bow.
// Each strand is drawn unbroken over the previous one, including at rest.
function drawCircuit(p:Paint,u:Frame,left:number,top:number,W:number,H:number){
  const m=u.model,c=m.lines!,n=c.paths.length
  const cell=W/n,X=(k:number)=>left+cell*(k+.5)
  const r=Math.min(22,cell*.19,H*.136),cy=top+r+2
  const height=Math.min(62,Math.max(45,H*.29)),Y=top+H-height
  const from=Y+5,to=cy+r*.64,time=u.reduced?0:p.time
  const aim=c.twin?u.twinAim:undefined
  const key=(i:number)=>c.twin?'twin75-'+m.player.id+'-'+(aim??'x')+'-'+i:'prism73-'+m.player.id+'-'+i
  const focus=c.paths.find(x=>key(x.start)===(p.pressed||p.hover))
  const claim=m.scales.taken?undefined:c.pearl
  const bend=c.crossings.length
  const damage=claim?Math.max(0,m.hp-(m.options.find(o=>o.skill===claim)?.health??m.hp)):0
  const lit=(i:number)=>aim===i||focus?.start===i
  for(const lane of [...c.paths].sort((a,b)=>Number(lit(a.start))-Number(lit(b.start)))){
    const active=lit(lane.start),line:number[]=[]
    const point=(v:number)=>{
      const k=Math.min(bend-1,Math.floor(v*bend)),mix=v*bend-k
      const amount=mix*mix*(3-2*mix)
      return [X(lane.via[k])*(1-amount)+X(lane.via[k+1])*amount,from+(to-from)*v]
    }
    for(let j=0;j<=24;j++)line.push(...point(j/24))
    p.c.save()
    if(focus&&!active)p.c.globalAlpha*=.25
    const color=active?(aim===lane.start?mint:gold):c.twin&&aim!==undefined?'#ffe2a2':'#86f0ff'
    p.line(line,'#031326',13)
    p.line(line,c.twin?(active?'#15866b':aim!==undefined?'#9c682b':'#177996'):active?'#bf692e':'#177996',8)
    p.line(line,color,3)
    for(const v of [.18,.72]){
      const [x,y]=point(time?(v+.57*time)%1:v)
      glow(p,x,y,9,color,.81);p.circle(x,y,2.7,white)
    }
    p.c.restore()
  }
  for(const [i,skill] of c.exits.entries()){
    const x=X(i),prize=claim===skill
    if(focus?.skill===skill){
      glow(p,x,cy,r*1.65,gold,.76)
      p.circle(x,cy,r+3,ink,gold,2.5)
    }
    sign(p,skill,x,cy,r)
    if(aim!==undefined&&c.paths[aim].skill===skill)orderBadge(p,x+r+8,cy,1,10,true)
    if(prize){
      const side=i===n-1?-1:1,px=x+side*(r+24),py=cy-(damage?7:0)
      p.box(px-21,py-11,42,22,11,'#622e25',gold,1.3)
      shell(p,px-10,py,9)
      p.text('+'+pearlValue,px+9,py,14,gold,'center',18,800,ink)
      if(damage){
        p.icon('heart',px-10,py+19,14,'#ff8277')
        p.text('−'+damage,px+8,py+19,13,'#ffb59b','center',23,800,ink)
      }
      if(!u.reduced)flare(p,px-5,py-6,4+Math.sin(time*4),paper)
    }
  }
  for(const path of c.paths){
    const i=path.start,x=X(i),active=path===focus
    const label=(c.twin?(aim===i?'收回第一弓，':aim===undefined?'第一弓，截实招，':'第二弓，接回声并发射，'):'')+(n===2?['左','右']:['左','中','右'])[i]+'路，通往'+styles[path.skill][0]+(claim===path.skill?'，捞贝后追击'+(damage?'，损失'+damage+'点体力':''):'')
    const yy=Y+p.button(key(i),label,x-cell/2+3,Y,cell-6,height)
    tablet(p,x-cell/2+3,yy,cell-6,height,active?'#ad5c31':'#176289','#061c39',active?gold:'#8adced',active)
    const ay=yy+height*.5,tone=active?gold:mint
    if(c.twin){
      const locked=aim===i,second=aim!==undefined&&!locked
      orderBadge(p,x-cell*.28,ay,second?2:1,Math.min(13,cell*.119),!locked)
      if(locked){
        p.icon('swap',x+2,ay,19,mint)
        p.text('撤回',x+cell*.28,ay,14,white,'center',cell*.32)
        continue
      }
    }
    glow(p,x,ay,height*.56,tone,active?.7:.27)
    p.line([x-19,ay+6,x-8,ay+1,x,ay-8,x+8,ay+1,x+19,ay+6],gold,2.5)
    p.line([x-19,ay+6,x,ay+10,x+19,ay+6],'#b6e3eb',1.2)
    const a=ay-1-(time?Math.sin(time*3)*2:0)
    for(const dx of c.third&&(!c.twin||aim!==undefined)?[-6,6]:[0]){
      const cx=x+dx
      p.line([cx,a+12,cx,a-11],white,2.8)
      p.line([cx-4.5,a-7,cx,a-12,cx+4.5,a-7],white,2.6)
    }
  }
}

export function counterDeck(p:Paint,u:Frame,w:number,y:number,h:number){
  const m=u.model,q=m.reply!,team=m.party
  const W=Math.min(660,w-12),left=(w-W)/2,c=w/2
  const tactical=!!m.rival?.tactics&&!q.again
  const pursuit=tactical&&m.chasing.length===team.length
  const head=tactical?Math.min(108,Math.max(48,h*.39)):m.lines&&!q.direct?Math.max(48,Math.min(80,h*.327)):Math.min(88,Math.max(48,h*.40)),cy=y+head*.5+3
  const twin=m.finishers.length>0&&!q.again
  const watch=q.again?undefined:m.watchReward
  const guarding=watch?.target==='flag'
  const trainee=m.roster.find(pet=>pet.id===watch?.target)
  const hovering=team.find(a=>m.canSwap&&a.id!==m.player.id&&(u.pressed||u.hover)==='swap-'+a.id)
  const staying=watch?.mentor===(hovering??m.player).id
  const chase=m.chasing.includes((hovering??m.player).id)
  const title=chase?'挡后追':q.again?'追击':staying?(guarding?'保星':'带练'):m.lines?.third?'合击':m.lines?'反弹':'拆招'
  p.heading=q.again?title:title+'，实招'+({guard:'火球',light:'飞影',burst:'甲壳'} as const)[q.skill]
  const cards=tactical||!!watch&&!m.lines?.twin
  if(q.again){
    p.heading='追击'
    const top=y+8,H=h-16
    const Y=top+p.button('read71-3-'+m.player.id+'-light',m.race?.recover?'追击，追回一星':'追击',left,top,W,H)
    tablet(p,left,Y,W,H,'#296f90','#092843',gold,true)
    const r=Math.min(H*.27,W*.07)
    for(const s of [-1,1])for(let j=1;j<=3;j++)
      p.icon('go',c+s*W*(.21+j*.061),Y+H/2,r*.87,j===1?white:j===2?gold:'#e29857')
    if(m.gathering)shell(p,c-33,Y+H/2,r)
    else sign(p,'light',c-33,Y+H/2,r)
    p.text('追击',c+28,Y+H/2,20,paper)
    if(m.race?.recover){
      p.circle(c-33+r*.74,Y+H/2-r*.65,11,ink,'#72daff',2)
      p.star(c-33+r*.74,Y+H/2-r*.65,8,'#72daff')
    }
    return
  }
  // Stable slots even after a swap. The protected object gets its own space.
  const extra=cards&&!tactical?.44:0,mentor=team.findIndex(q=>q.id===watch?.mentor)
  const cell=pursuit?Math.min(91,(W-81)/team.length):cards?Math.min(148,W/(team.length+extra)):Math.min(84,head*1.08,(W-82)/team.length)
  const r=Math.min(cell*.42,head*.4)
  const start=c-((team.length+extra)*cell+(cards&&!pursuit?0:68))/2
  if(pursuit){
    artPart(p,'shield',start+12,cy,25)
    p.icon('go',start+31,cy,13,paper)
    p.icon('sword',start+51,cy,25,gold)
  }
  if(cards&&trainee&&(!tactical||staying))p.heading+='，'+trainee.name+'可跟射'
  if(m.lines?.twin&&q.echo&&!q.again){
    const k=u.twinAim===undefined?1:2
    p.heading='双弦，第一弓'+styles[q.skill][0]+'，第二弓'+styles[q.echo][0]
    orderBadge(p,start+11,cy,1,10,k===1)
    orderBadge(p,start+35,cy,2,10,k===2)
  }else if(!cards&&m.race&&m.onTrack&&!q.again&&m.player.id===m.formation?.back){
    p.text(m.race.gold?'冲星':'稳接',start+23,cy-9,14,paper)
    p.text(m.race.gold?'★ +2':'★ +1',start+23,cy+9,14,m.race.gold?gold:'#8deaff')
  }else if(!cards)p.text(title,start+23,cy,Math.min(19,head*.31),paper)
  if(!cards)p.icon('go',start+54,cy,16,gold)
  for(const [i,a] of team.entries()){
    const active=a.id===m.player.id,off=active||!m.canSwap
    const plus=twin&&m.finishers.includes(a.id)&&(!off||active)
    const stay=a.id===watch?.mentor
    const slot=cell*(1+Number(stay)*extra)
    const mid=start+(cards&&!pursuit?0:68)+i*cell+slot/2+(cards&&i>mentor?cell*extra:0)
    const x=mid
    const wager=plus&&m.race&&m.onTrack
    const gain=m.race?.gold?2:1
    const focus=!off&&(u.pressed||u.hover)==='swap-'+a.id
    const slow=m.chasing.includes(a.id)
    const effect=off&&!active?'':slow?'，挡下再追击':stay?guarding?'，拆对射星保住'+m.race!.current+'星':'，拆对射星带练'+trainee?.name:plus?wager?'，可争取'+gain+'星':m.freePair?'，拆招可接双箭和灯贝':'，拆招可接双箭':m.chasing.length?'，反制可直接拉弓':''
    const Y=cy+p.button('swap-'+a.id,(active?'出战中':'换上')+a.name+effect,mid-slot/2+1,cy-head/2+1,slot-2,head-2,off)
    if(tactical){
      // All three hit boxes stay fixed. Only the selected hand expands
      // into an outcome. Other hands keep one small, comparable emblem.
      const chosen=focus||!hovering&&active
      const top=Y-head/2+2,col=chosen?gold:slow?'#7ca0b6':mint
      const big=chosen&&(stay||plus||slow&&!pursuit),dx=big?Math.min(slot*.23,36):0
      const R=Math.min(head*.34,slot*(big?.214:.29),34),cx=mid-dx
      const right=big?mid+dx:mid+R*.73,dy=big?Y:Y+R*.54
      const rad=big?R*.84:Math.min(14,R*.52)
      p.box(mid-slot/2+3,top,slot-6,head-5,13,p.grad(top,head,chosen?'#76502a':'#153f58',ink),chosen?gold:'#537994',chosen?2.6:1.3)
      if(chosen)glow(p,cx,Y,R*1.46,col,.44)
      p.sprite(a.index,cx,Y+R,R*2)
      if(active){
        p.circle(cx-R*.68,Y-R*.58,8.5,gold,ink,1.4)
        p.icon('check',cx-R*.68,Y-R*.58,13,ink)
      }
      if(big)p.icon('go',mid,Y,Math.min(14,slot*.12),gold)
      if(stay&&trainee&&big){
        const g=trainee.growth
        pupil(p,right,dy,rad,trainee.index,g.wins,g.goal??10)
        if(head>=73)progressSteps(p,right,Y+rad+4,Math.min(58,slot*.405),g.wins,g.goal??10,false)
      }else if(stay&&trainee){
        p.circle(right,dy,rad,ink,mint,1.4)
        p.sprite(trainee.index,right,dy+rad,rad*2)
        p.circle(right+rad*.77,dy-rad*.67,7,mint)
        p.text('↑',right+rad*.77,dy-rad*.67,12,ink)
      }else if(plus){
        p.circle(right,dy,rad,ink,mint,1.6)
        p.c.save();p.c.translate(right,dy);p.c.scale(rad/13,rad/13);doubleArrow(p,0,0);p.c.restore()
        if(m.freePair&&chosen)shell(p,right+rad*.68,dy+rad*.6,Math.min(11,rad*.59))
      }else if(slow&&!pursuit){
        artPart(p,'shield',right,dy,rad*1.87)
        p.icon('go',right+rad*.72,dy+rad*.54,Math.max(11,rad),gold)
      }else if(m.chasing.length&&!pursuit){
        p.circle(right,dy,rad,ink,mint,1.4)
        p.icon('sword',right,dy,rad*1.42,mint)
      }
      continue
    }
    if(cards){
      p.c.save()
      if(hovering&&!focus)p.c.globalAlpha*=.49
      const top=Y-head/2+3,half=slot/2
      const R=Math.min(head*.343,cell*.26,30),dx=Math.min(slot*.259,R+15)
      const X=stay?mid-dx:plus?mid-slot*.19:mid
      if(active){
        glow(p,mid,Y,Math.min(slot*.54,62),gold,.24)
        p.line([mid-half+12,top+head-6,mid+half-12,top+head-6],gold,2)
      }else p.box(mid-half+3,top,slot-6,head-6,13,p.grad(top,head,focus?'#186f76':'#214864',ink),focus?mint:'#639bb9',focus?2.6:1.2)
      if(focus||active&&(stay||plus)){
        const to=stay?mid+dx:plus?mid+slot*.25:mid
        glow(p,to,Y,R*1.4,mint,.34)
        if(stay||plus){
          const t=u.reduced?1:(p.time*1.6)%1
          p.line([X,Y,to,Y],mint,2)
          flare(p,X+(to-X)*t,Y,5,gold)
        }
      }
      p.circle(X,Y,R,active?'#674328':ink,active?gold:'#5e89a3',active?2.5:1)
      p.sprite(a.index,X,Y+R,R*2)
      if(active){
        p.circle(X-R*.69,Y-R*.57,9,gold,ink,1.5)
        p.icon('check',X-R*.69,Y-R*.57,13,ink)
      }
      if(stay&&(active||!off)){
        p.icon('go',mid,Y,Math.min(20,slot*.14),active?gold:paper)
        const xx=mid+dx
        if(guarding)starShield(p,xx,Y,R*1.09,m.race!.current)
        else if(trainee){
          const g=trainee.growth
          pupil(p,xx,Y,R,trainee.index,g.wins,g.goal??10)
          if(head>=68)progressSteps(p,xx,Y+R+3,Math.min(slot*.47,78),g.wins,g.goal??10,false)
        }
      }else if(plus){
        const bx=mid+slot*.251
        if(wager){
          p.star(bx,Y-9,10,gold)
          p.text('+'+gain,bx,Y+9,16,gold)
        }else{
          if(m.rival?.relay){
            p.circle(bx,Y,Math.min(14,slot*.144),ink,mint,1.6)
            doubleArrow(p,bx,Y)
          }else p.text('双箭',bx,Y,Math.min(16,slot*.168),mint,'center',slot*.41)
          if(m.freePair)shell(p,X+R*.62,Y+R*.59,10)
        }
      }
      p.c.restore()
      continue
    }
    if(active)glow(p,x,Y,r*1.52,gold,.45)
    p.circle(x,Y,r,active?'#784828':ink,active?gold:plus?mint:'#6796ba',active?2.8:1.5)
    p.sprite(a.index,x,Y+r,r*2.05)
    if(m.chasing.length){
      const tx=x+r*.61,ty=Y+r*.52
      const slow=m.chasing.includes(a.id)
      p.circle(tx,ty,11,ink,slow?gold:mint,1.5)
      if(slow)p.icon('go',tx,ty,16,gold)
      else p.icon('check',tx,ty,17,mint)
    }else if(plus){
      const xx=x+r*.56,yy=Y+r*.52,rr=Math.max(11,r*.46)
      glow(p,xx,yy,rr*1.6,mint,.46)
      p.box(xx-rr*1.21,yy-rr*.82,rr*2.42,rr*1.64,rr*.6,gold,ink,1.3)
      for(const dx of [-.42,.42]){
        const X=xx+rr*dx
        p.line([X,yy+rr*.46,X,yy-rr*.42],ink,2.2)
        p.line([X-rr*.30,yy-rr*.07,X,yy-rr*.44,X+rr*.30,yy-rr*.07],ink,2.1)
      }
      if(m.freePair&&!m.race){
        p.circle(x-r*.64,yy,rr,ink,gold,1.5)
        shell(p,x-r*.64,yy,rr*.84)
      }
      if(!active)flare(p,x-r*.66,Y-r*.56,6+Math.cos(u.reduced?0:p.time*5),gold)
    }
  }
  const list=m.options,top=y+head+7,H=h-head-14,gap=6
  if(m.lines&&!q.direct)return drawCircuit(p,u,left,top,W,H)
  // In the first encounter the aim is the skill. Keep the same left-to-right
  // order after a swap. The original route key still goes to the rules engine.
  const lanes=m.lines?.paths
  const claim=m.scales.taken?undefined:m.lines?.pearl
  const picks=lanes?list.filter(o=>lanes.some(l=>l.skill===o.skill)):list
  const B=(W+gap)/picks.length-gap
  for(const [i,move] of picks.entries()){    const k=move.skill,[label,col,fill]=styles[k]
    const x=left+i*(B+gap),mid=x+B/2,tall=H>84
    const route=lanes?.find(l=>l.skill===k)
    const key=route?'prism73-'+m.player.id+'-'+route.start:'read71-'+(m.round-1)+'-'+m.player.id+'-'+k
    const prize=claim===k,damage=Math.max(0,m.hp-move.health)
    const Y=top+p.button(key,label+(prize?'，捞贝后追击，损失'+damage+'点体力':''),x,top,B,H)
    const selected=(u.pressed||u.hover)===key
    tablet(p,x,Y,B,H,fill,'#091f3d',selected?gold:col,selected)
    const size=Math.max(11,Math.min(H*(tall?.26:.33),B*.19,34))
    if(prize){
      p.box(mid-38,Y+4,76,22,10,ink,gold)
      shell(p,mid-28,Y+15,8)
      p.text('+'+pearlValue,mid-10,Y+15,14,gold)
      if(damage){
        p.icon('heart',mid+9,Y+15,14,'#ff8277')
        p.text('−'+damage,mid+25,Y+15,14,paper)
      }
    }
    const xx=tall?mid:mid-Math.min(B*.24,33)
    const yy=Y+H*(tall?.36:.5)+(prize?8:0)
    if(H>145&&!q.direct&&!prize){
      const a=yy-size-5,b=yy+size+5
      for(const [py,dir] of [[a,-1],[b,1]])for(const d of [-1,1]){
        p.line([mid,py,mid+11*d,py+dir*6,mid+29*d,py+dir*6],col+'9c',1.1)
        p.star(mid+30*d,py+dir*6,3,col)
      }
      p.line([x+14,yy,mid-size-4,yy],col+'80',1.5)
      p.line([mid+size+4,yy,x+B-14,yy],col+'80',1.5)
    }
    glow(p,xx,yy,size*1.5,col,.25)
    sign(p,k,xx,yy,size)
    p.text(label,tall?mid:mid+Math.min(B*.21,28),tall?Y+H*.80:yy,Math.min(B*.18,20),white)
  }
}
