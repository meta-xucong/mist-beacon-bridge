import {beacon} from './beacons.ts'
import {crown,crest} from './keepsakes.ts'
import {Paint,white,paper,gold,mint,ink,clamp,tau} from './paint.ts'
import {flourish} from './effects.ts'
import {backdrop} from './harbor.ts'
import type {Frame} from './model.ts'

function stats(p:Paint,x:number,y:number,w:number,player:boolean,ui:Frame,narrow:boolean) {
  const m=ui.model,c=p.c
  const h=narrow?53:64
  const col=player?'#59ebad':'#c2a5ff'
  const val=player?m.hp:m.fog, max=player?m.maxHp:m.stage.initialFog
  const left=x-w/2
  p.box(left,y+3,w,h,13,'rgba(1,19,38,.45)')
  p.box(left,y,w,h,13,'rgba(10,36,57,.94)','#092237',2)
  p.box(left+2,y+2,w-4,h-4,11,'transparent',player?'#699a9e':'#948aaf',1.2)
  const ty=y+h*.34,f=narrow?15:19
  const r=m.reef,z=r?.current
  if(!player&&z&&r){
    const phase=r.done
    p.text([z.drift?'拉回小船':'稳住桥索',z.route==='escort'?'护送两船':z.route?'抢渡':'选择航道','放下吊桥','渡船到港'][phase],x,ty,f,paper,'center',w-14)
    const marks=phase===0?[z.bolts>0,z.bolts>1,z.post]:phase===1?[z.ferry>0,z.ferry>1,...(z.route==='escort'?[z.ferry>2]:[])]:phase===2?[z.gate>0,z.gate>1]:[true,true,true]
    const step=(w-20)/marks.length
    marks.forEach((lit,j)=>{
      const X=left+10+step*j,Y=y+h*.73
      p.box(X,Y-6,step-4,12,5,lit?'#20a88c':'#0c192b',lit?mint:'#90c9e3')
      if(lit)p.icon('check',X+step/2-2,Y,14,paper)
      else if(!phase&&j===2)p.box(X+step/2-6,Y-9,8,18,2,'#996132',gold)
      else p.circle(X+step/2-2,Y,5,ink,gold,2)
    })
    return
  }
  p.icon(player?'heart':'fog',left+17,ty,narrow?15:19,player?'#ff8976':'#dec8ff')
  const pad=narrow?28:33,space=w-pad-19
  const amount=val+'/'+max,numberWidth=Math.min(space*.46,f*(amount.length*.65))
  p.text(player?m.player.name:m.stage.enemy,left+pad,ty,f,white,'left',space-numberWidth)
  p.text(amount,left+w-11,ty,f,player?'#a4ffe1':'#e3d3ff','right',numberWidth)
  const bar=w-24,bh=narrow?8:10,by=y+h*.61
  p.box(left+12,by,bar,bh,5,'#051629','#395265',1)
  if(val>0){
    p.box(left+12,by,bar*val/max,bh,5,p.grad(by,bh,player?'#a7ffca':'#eadbff',col,player?'#29bd93':'#9470f0'))
    c.globalAlpha=.27
    for(let j=1;j<6;j++)p.box(left+12+bar*j/6,by,1.5,bh,0,ink)
    c.globalAlpha=1
  }
  if(!player&&m.reef&&m.boss){
    for(const n of [17,34])p.line([left+12+bar*n/max,by-2,left+12+bar*n/max,by+bh+2],gold,2)
  }
  if(!player&&m.area&&m.boss){
    const done=m.knots===m.land.order.length
    if(!done)p.line([x,by-3,x,by+bh+3],gold,2.5)
    else {p.circle(x,by+bh*.5,8,'#07595b',mint);p.icon('check',x,by+bh*.5,14,white)}
  }
}

export function scene(p:Paint,ui:Frame,w:number,h:number,mobile:boolean,now:number) {
  const c=p.c,m=ui.model,small=w<370, time=ui.reduced?0:now*.001
  c.save()
  c.beginPath();c.rect(0,0,w,h);c.clip()
  const bh=clamp(w/1.60,h,h*1.30),bw=Math.min(Math.max(w,bh*1.6),w*2.1),bx=(w-bw)/2,by=-(bh-h)*.40
  if(m.story.scene===-1)c.drawImage(p.images.cove,bx,by,bw,bh)
  else backdrop(p,m.story.scene,w,h,.54)
  if(m.boss){
    c.fillStyle=p.grad(0,h,'#4413458c','#48182c32','#49193988');c.fillRect(0,0,w,h)
    if(m.revenge>=8&&!m.afterWin){
      c.globalAlpha=.28+Math.sin(time*5)*.12
      c.fillStyle=p.grad(h*.47,h*.53,'#ff3b1000','#ff5e22');c.fillRect(0,h*.47,w,h*.53)
      c.globalAlpha=1
    }
  }
  if(m.reef?.night!==undefined){
    p.box(0,0,w,h,0,p.grad(0,h,'#041033e8','#1525579e','#291f5982'))
    const x=w*.50,y=Math.min(127,h*.30)
    p.circle(x,y,37,'#fff3aa24')
    p.circle(x,y,23,'#fff0ac')
    p.circle(x+10,y-6,20,'#1e2651')
    for(let j=0;j<6;j++){
      const dx=x+(j-2.5)*26,dy=y+39+Math.cos(j*1.26)*8
      p.star(dx,dy,5+Math.sin(time*2+j),j<m.reef.night?gold:'#7f90b4')
    }
  }
  // Light on the water, fireflies under the arch.
  for(let j=0;j<31;j++){
    const x=w*(.17+(j*137%67)/100),y=by+bh*(.412+(j*97%14)/100)
    const pulse=Math.sin(time*2.45+j*3.25)
    if(pulse>.44){c.globalAlpha=.85*pulse;p.star(x,y,pulse*(j%3+1)*(mobile?1.6:2.65))}
  }
  c.globalAlpha=1
  const mid=p.grad(0,Math.min(h*.25,123),'rgba(3,24,36,.55)','rgba(5,38,57,0)')
  c.fillStyle=mid;c.fillRect(0,0,w,Math.min(h*.25,123))
  const sx=mobile?clamp(w*.24,82,w*.3):w*.248,ex=mobile?w-sx:w*.737
  const tight=mobile&&h<250&&!!(m.task?.ref||m.area)
  const sy=tight?h-63:Math.min(by+bh*.742,h-(mobile?65:84)),ey=tight?sy:Math.min(by+bh*.600,h-(mobile?87:125))
  const base=Math.min(h*.397,w*(mobile?.372:.235),tight?h-126:Infinity)
  const size=m.player.index===0?base:base*1.05
  const foe=tight?base:m.boss?Math.min(base*1.45,w*.464,Math.max(56,ey-62)):Math.min(base*1.025,Math.max(50,ey-56))
  const motion=ui.motion,t=motion?(now-motion.start)/(m.reef&&motion.kind!=='join'?620:1000):10
  const action=motion && ['burst','light','guard'].includes(motion.kind)
  const magic=motion?.kind==='burst', attack=action&&t<1.04
  const jump=attack?Math.sin(Math.PI*clamp(t/.49,0,1)):0
  const fidget=Math.sin(time*2.8)
  const shake=attack&&!m.reef?.pattern?Math.sin(68*t)*Math.sin(Math.PI*clamp((t-.32)/.31,0,1))*9:0
  const react=attack&&motion.taken?Math.sin(68*t)*Math.sin(Math.PI*clamp((t-.66)/.32,0,1))*7:0
  const saved=m.joined||m.fog===0
  const friend=saved||m.phase==='invite'
  const joinJump=motion?.kind==='join'?Math.abs(Math.sin(Math.PI*2*clamp(t/.8,0,1))):0
  const shadow=(x:number,y:number,rad:number)=>{
    c.save();c.translate(x,y);c.scale(1,.19)
    const spot=c.createRadialGradient(0,0,0,0,0,rad)
    spot.addColorStop(0,'rgba(41,17,26,.70)');spot.addColorStop(.74,'rgba(29,19,30,.38)');spot.addColorStop(1,'rgba(29,19,30,0)')
    p.circle(0,0,rad,spot);c.restore()
  }
  const arrived=m.joined?clamp(t/.6,0,1):0
  const fx=ex+(sx+size*.82-ex)*arrived,fy=ey+(sy-ey)*arrived
  shadow(fx,fy-1,foe*(.53-.12*arrived));shadow(sx,sy-1,size*.48)
  function mist(layer:number){
    if(friend||!m.fog||m.reef?.pattern)return
    c.save()
    c.globalAlpha=(layer?.40:.58)*m.fog/m.stage.initialFog
    for(let j=0;j<8;j++){
      const phase=time*.73+j*2.77+layer*3.1,rad=foe*(.14+.027*(j%3))
      const fx=ex+foe*(Math.cos(phase)*.49),fy=ey-foe*((layer?.10:.28)+Math.sin(phase*1.3)*(layer?.074:.19))
      const cloud=c.createRadialGradient(fx,fy,0,fx,fy,rad)
      cloud.addColorStop(0,'#eee9ff');cloud.addColorStop(.5,'rgba(201,187,255,.72)');cloud.addColorStop(1,'rgba(128,141,229,0)')
      p.circle(fx,fy,rad,cloud)
    }
    c.restore()
  }
  mist(0)
  const bob=mobile?2.5:4
  p.sprite(saved&&m.enemy===1?4:m.enemy,fx+shake,fy-bob*(.5+.5*fidget)-joinJump*foe*.13,foe*(1-.23*arrived),false,m.enemy===2||m.enemy===0)
  if(m.boss&&m.area)beacon(p,m.area,fx,fy,foe,time,saved?4:m.knots,m.sea?.coast)
  if(m.reef?.pattern&&!saved){
    const z=m.reef.current!,raised=m.reef.heavy||m.reef.next===9
    const dy=fy-foe*(raised?.58:.50)
    for(const side of [-1,1]){
      const xx=fx+side*foe*.39
      p.line([xx,dy+17,xx+side*12,dy-4,xx+side*22,dy-19],'#593831',7)
      p.line([xx,dy+17,xx+side*12,dy-4,xx+side*22,dy-19],gold,3)
    }
    if(z.brace)p.icon('check',fx+foe*.34,fy-foe*.68,20,mint)
  }
  if(m.boss&&!m.reef&&!saved&&h>320&&(!m.area||!m.lighting)){
    const caption=m.lighting?m.land.puzzle:m.job?(m.achieved?'救援目标已达成':m.job.title):m.knots===m.land.order.length?'第二阶段 · '+m.land.goal:m.revenge>=8?'重击将至！':'第一阶段 · '+m.land.wave
    const b=mobile?122:178,cy=mobile?82:114
    const center=mobile&&h<430?w*.27:w/2
    p.box(center-b/2,cy-14,b,29,14,'#5b1c35f2','#ffc176')
    p.text(caption,center,cy,mobile?14:18,gold)
  }
  mist(1)
  const image=m.player.index===0?(attack&&t<.42?5:m.phase==='won'?6:0):m.player.index===1?4:m.player.index
  p.sprite(image,sx+jump*size*.19+react,sy-bob*(.5-.5*fidget)-jump*size*.1,size,false,![0,2,8,10,34,35].includes(m.player.index))
  if(m.player.id==='F04'&&m.pets.crown==='worn')
    crown(p,sx+jump*size*.19+react,sy-bob*(.5-.5*fidget)-jump*size*.1,size)
  if(m.familiar&&m.phase==='invite'){
    const key=({F04:'wedge',F01:'leaf',F02:'fish',F03:'sun'} as Record<string,string>)[m.stage.family]
    if(key)crest(p,fx+foe*.28,fy-foe*.16,foe*.15,key)
    else p.icon('heart',fx+foe*.28,fy-foe*.16,foe*.25,'#ff8394')
  }
  if(magic&&(m.shine||m.reef)&&attack){
    flourish(p,m.player.id,(sx+ex)/2,(sy+ey)/2-size*.42,size*.53,t)
    for(let j=0;j<22;j++){
      const frac=j/21
      p.star(sx+frac*(ex-sx),sy+(ey-sy)*frac-size*(.2+.32*Math.sin(t*9+frac*9)),6+5*Math.sin(t*5+j),[gold,mint,white][j%3])
    }
    p.text(m.player.burst,w/2,h*.37,mobile?24:38,gold,'center',w*.58,900,ink)
  }
  if(m.joined||m.phase==='invite'||m.canInvite){
    p.sprite(3,fx-foe*.21,fy-foe*.65+Math.sin(time*2.5)*4,Math.max(35,foe*.37),true)
    if(m.canInvite)p.button('friend','邀请'+m.stage.enemy,ex-foe*.43,ey-foe*.87,foe*.86,foe*.87)
  }
  if(attack){
    if((m.boss||m.reef)&&motion.taken>0&&t>.42&&t<.94){
      const wave=clamp((t-.42)/.37,0,1),xx=ex+(sx-ex)*wave
      c.save()
      c.globalAlpha=Math.min(1,(.94-t)*6)
      for(let j=0;j<13;j++){
        const rad=size*(.16-j*.008)
        p.circle(xx+j*size*.041,sy-size*(.16+.46*Math.sin(j*.28)),rad,'#39bcdcee','#defff5',2)
      }
      c.restore()
    }
    const r=clamp((t-.10)/.29,0,1),x=sx+(ex-sx)*r,y=sy-size*.48+(ey-sy)*r-Math.sin(Math.PI*r)*h*.135
    if(t>.09&&t<.39){
      for(let j=0;j<6;j++)p.circle(x-j*size*.07,y+Math.cos(j*7+t*19)*size*.035,size*(6-j)*.017,'#97edff99','#edffff',1.5)
      if(m.player.element==='潮')p.sprite(magic?2:0,x,y+size*.17,size*(magic?.53:.38),true)
      else {
        const flame=m.player.element==='焰',col=flame?'#ff7738':'#45cf74'
        for(let i=0;i<7;i++){
          const a=t*14+i*tau/7,z=magic?size*.23:size*.135
          p.star(x+z*.71*Math.cos(a),y+z*.71*Math.sin(a),z*.5,col)
        }
        p.circle(x,y,size*(magic?.14:.099),col,paper,2)
        p.star(x,y,size*.09,flame?gold:paper)
      }
    }
    if(t>.32&&t<.91){
      const v=(t-.32)/.59
      c.globalAlpha=1-v
      for(let j=0;j<19;j++){
        const theta=j*tau/19, len=foe*(.22+.6*v)*(j%2?.75:1)
        p.star(ex+Math.cos(theta)*len,ey-foe*.4+Math.sin(theta)*len+v*v*29,(1-v)*foe*.12,j%2?gold:white)
      }
      c.globalAlpha=1
      if(magic&&m.reef&&!m.fog){
        p.circle(ex,ey-foe*.42,foe*(.25+v*.68),'transparent',gold,4)
        p.circle(ex,ey-foe*.42,foe*(.20+v*.55),'transparent',mint,2)
      }
      const event=m.reef?.ready
      const feedback=m.reef?.current?m.reef.current.event||'卡住了':m.reef?.scene??(event==='ferry'?'破浪！':event?'解开了！':motion.damage?'消雾 '+motion.damage:'绳扣卡住')
      p.text(feedback,ex,ey-foe*(.68+v*.25),mobile?23:36,'#fff197','center',w*.45,900,ink)
    }
    if(t>.62&&motion.taken)p.text('−'+motion.taken,sx,sy-size*.95-(t-.62)*34,mobile?23:34,'#ff9e81','center',90,900,ink)
    if(motion.kind==='guard'&&t>.47)p.sprite(1,sx+size*.3,sy-size*.1,size*.47,true)
    if(motion.heal>0)p.text('+'+motion.heal,sx,sy-size*.74,mobile?24:34,mint,'center',90,900,ink)
  }
  const sw=mobile?Math.min(w*.46,187):Math.min(w*.235,230)
  stats(p,sx,sy+5,sw,true,ui,mobile)
  if(!m.joined)stats(p,ex,ey+5,sw,false,ui,mobile)
  else p.icon('heart',ex,ey+21,32,'#ff9197')
  if(m.reef&&motion&&action&&t<.75){
    const hit=m.lastMoves.at(-1)!,active=m.player
    const blocked=hit.incoming>0&&!motion.taken
    const text=motion.kind==='guard'&&blocked&&hit.incoming>=8?'挡住了！':motion.heal>0?'+'+motion.heal:
      active.id==='F03'&&m.lastMoves[0]?.skill==='burst'?'余火':blocked&&active.id==='F01'?'闪避':hit.exposed?'好！':''
    if(text)p.text(text,sx,Math.max(81,sy-size-5),19,gold,'center',w*.44,900,ink)
  }
  if(mobile && !m.reef && !m.job && !m.area && !m.lighting && m.phase==='choose' && h-sy>107){
    const s=m.guide
    p.box(w*.06,h-47,w*.88,34,16,'rgba(7,36,54,.84)','#749ca5')
    p.text(s,w/2,h-30,15,paper,'center',w*.84)
  }
  if(m.phase==='won'&&!ui.reduced){
    for(let i=0;i<42;i++){
      const xx=((i*333.89+Math.sin(time*1.4+i)*36)%w+w)%w
      const yy=(i*57+time*(30+i%5*11))%h
      p.star(xx,yy,2+i%5,[gold,mint,white,'#ffab89'][i%4])
    }
  }
  for(let i=0;i<14;i++){
    const yy=h*(1-((time*.04+i*.177)%1)),xx=w*((.17*i)%1)+Math.sin(time+i)*6
    c.globalAlpha=.5+.36*Math.sin(time*2+i)
    p.circle(xx,yy,1.3+i%2,'#fff196')
  }
  c.globalAlpha=1
  c.restore()
  // Navigation stays in the artwork, outside the play surface.
  const pad=mobile?10:24,top=mobile?10:19
  const badge=mobile?small?135:158:214,hh=mobile?50:63
  p.box(pad,top+3,badge,hh,16,'#071e30aa')
  p.box(pad,top,badge,hh,16,'#102e43ef','#dbae6e',1.6)
  p.icon('house',pad+(mobile?21:32),top+hh/2,mobile?26:38)
    p.text((m.job?'救援':m.boss?'BOSS':m.land.name)+'  ·  '+m.stage.node+'   Lv.'+m.rank,pad+(mobile?40:60),top+hh*.29,mobile?11:14,gold,'left',badge-48)
  p.text(m.story.title,pad+(mobile?39:59),top+hh*.705,mobile?18:24,paper,'left',badge-49)
  const btn=mobile?48:54,gap=mobile?3:10
  for(const [j,id,ic,label] of [[0,'pause','pause','暂停与设置'],[1,'journal','book','航行手帐'],[2,'sound',ui.muted?'mute':'sound',ui.muted?'开启声音':'关闭声音']] as const){
    const x=w-pad-(btn+gap)*j-btn/2,y=top+hh/2+p.button(id,label,x-btn/2,top+(hh-btn)/2,btn,btn)
    const rr=(mobile?20:25)
    p.circle(x,y+3,rr,'#06182899')
    p.circle(x,y,rr,'#0a2c43ee',p.hover===id?white:'#d5b070',1.5)
    p.icon(ic,x,y,mobile?23:27)
  }
}
