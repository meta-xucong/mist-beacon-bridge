import {harbourSky} from './mossHarbour.ts'
import {skiff,waitingFleet} from './waterfront.ts'
import {choosingDuel,duelPreview} from './duelMoves.ts'
import {aimEffect} from './mechanism.ts'
import {beasts,bonds} from '../domain/encounter.ts'
import {sidekick} from './starPets.ts'
import {medal} from './fieldArt.ts'
import {foes,fogling,prisoner,joinedLight,lifeline} from './fogling.ts'
import {mark} from './locks.ts'
import {ropeEnd} from './storyArt.ts'
import {focusMove,shift,lastCrossing} from './actionGuide.ts'
import {emblem} from './emblem.ts'
import {workSite} from './errands.ts'
import {itinerary,mistGauge} from './crossingView.ts'
import {tablet,medallion,artPart} from './atelier.ts'
import {cloud,shroud} from './weather.ts'
import {threat} from './counterDeck.ts'
import {labels} from '../domain/reef.ts'
import {perform,bellResponse} from './poses.ts'
import {islandScene,foothold} from './islandLight.ts'
import {channelHeight} from './courseRibbon.ts'
import {keeperField,escort} from './escort.ts'
import {bridgeWork,furnaceY} from './transfer.ts'
import {lanternField} from './rigging.ts'
import {battleLight} from './surge.ts'
import {answerLight} from './coast.ts'
import {wakeReview} from './wakeReview.ts'
import {exchange} from './exchange.ts'
import {celebration,spray,elementLight,islandLight,rays,stream,glow} from './shine.ts'
import {beacon} from './beacons.ts'
import {crown,crest} from './keepsakes.ts'
import {Paint,white,paper,gold,mint,ink,clamp,tau} from './paint.ts'
import {flourish} from './effects.ts'
import {rescueCoast,backdrop} from './harbor.ts'
import type {Frame} from './model.ts'

import {sight} from './signalArt.ts'
function stats(p:Paint,x:number,y:number,w:number,player:boolean,ui:Frame,narrow:boolean) {
  const m=ui.model,c=p.c
  const h=narrow?53:64
  const col=player?'#59ebad':'#c2a5ff'
  const val=player?m.hp:m.fog, max=player?m.maxHp:m.stage.initialFog
  const left=x-w/2
  tablet(p,left,y,w,h,player?'#134655':'#322c56','#071c30',player?'#87cdb7':'#c7b6e8')
  const ty=y+h*.34,f=narrow?15:19
  const r=m.reef,z=r?.current
  if(!player&&m.wild&&m.phase==='won'){
    const x=left+w/2,cy=y+h/2
    if(m.canInvite){
      p.icon('heart',x-43,cy,19,'#ff859d')
      p.text('可以捕捉',x+12,cy,16,gold,'center',w-52)
      p.button('catchMeter','捕捉'+m.stage.enemy,left,y,w,h)
    }else{
      p.icon('check',x-38,cy,20,mint)
      p.text(m.bow?.released?'回大海了':'雾怪退散',x+11,cy,15,mint,'center',w-42)
    }
    return
  }
  if(!player&&r?.finish&&r.ready){
    const at=y+h*.5
    cloud(p,x-40,at,15)
    p.icon('check',x-28,at+4,18,mint)
    p.text(m.bow?'星弓待发':'雾散了',x+13,at,f,mint,'center',w*.5)
    return
  }
  if(!player&&z&&r){
    mistGauge(p,ui,x,y,w,h)
    return
  }
  if(player)p.icon('heart',left+17,ty,narrow?15:19,'#ff8976')
  else cloud(p,left+16,ty,narrow?11:14)
  const look=focusMove(ui),show=player&&!m.reply&&m.options.length>0&&!choosingDuel(m)
  const pad=narrow?27:32,space=w-pad-15
  const effect=aimEffect(ui)
  const after=effect?val+(player?effect.health:-effect.fog):look?(player?look.health:look.fog):val
  const delta=after-val
  if(show){
    p.button('compare','试招，'+m.player.name+'，体力 '+val+'，只看效果，不消耗回合',left,y,w,h)
    const xx=left+w-30
    p.box(xx-21,y+5,44,24,11,'#0d3646',ui.hover==='compare'?white:gold,1.3)
    p.text('试招',xx,y+17,14,gold)
  }
  const amount=val+'/'+max,numberWidth=Math.min(space*.46,f*(amount.length*.65))
  const name=player?(m.party[duelPreview(ui)]??m.player).name:m.job?m.stage.enemy:m.lighting?['','对镜','添火','接星'][m.area]:m.pose?beasts[m.pose.kind]:m.wild?foes[m.area]:'海雾'
  const tint=player?'#a4ffe1':'#e3d3ff'
  if(look||effect&&delta){
    p.text(String(val),left+pad,ty,f,white,'left')
    p.icon('go',left+pad+29,ty,14,gold)
    p.text(String(after),left+pad+41,ty,f,player&&delta<0?'#ffb29b':gold,'left')
    if(!player)p.text(look?.held?'星弓':!after?'雾散':look?.locks?'机关':shift(delta),left+w-11,ty,f-1,mint,'right',w-116)
  }else if(show){
    p.text(amount,left+pad,ty,f,tint,'left',w-pad-58)
    if(w>=182)p.text(name,left+w-61,ty,13,white,'right',w-143)
  }else{
    p.text(name,left+pad,ty,f,white,'left',space-numberWidth)
    p.text(amount,left+w-11,ty,f,tint,'right',numberWidth)
  }
  const bar=w-24,bh=narrow?8:10,by=y+h*.61
  p.box(left+12,by,bar,bh,5,'#051629','#395265',1)
  if(val>0){
    p.box(left+12,by,bar*val/max,bh,5,p.grad(by,bh,player?'#a7ffca':'#eadbff',col,player?'#29bd93':'#9470f0'))
    c.globalAlpha=.27
    for(let j=1;j<6;j++)p.box(left+12+bar*j/6,by,1.5,bh,0,ink)
    c.globalAlpha=1
  }
  if((look||effect)&&delta){
    const a=left+12+bar*Math.min(after,val)/max,b=bar*Math.abs(delta)/max
    const tx=left+12+bar*after/max
    p.box(a,by,b,bh,2,player&&delta<0?'#f18777':'#ffda78')
    p.line([tx,by-4,tx,by+bh+3],white,2)
  }
  if(player&&z&&!r.ready&&m.phase==='choose'&&m.lastMoves.at(-1)?.secured==='pull'){
    p.circle(left+17,ty,12,ink,gold)
    artPart(p,'shield',left+17,ty,21)
  }
  if(player&&z&&r.ready&&r.ready!=='bridge'){
    const focus=ui.pressed||ui.hover
    const lift=focus==='lift-'+r.ready,recover=focus==='steady-'+r.ready
    const delta=recover?r.steady?.health??0:0
    const charge=recover&&r.steady?.energy
    if(lift||delta||charge){
      const q=left+17
      p.circle(q,ty,12,ink,lift?gold:mint)
      if(lift)artPart(p,'shield',q,ty,21)
      else if(charge)p.icon('bolt',q,ty,20,gold)
      else p.icon('heart',q,ty,17,'#ff8597')
    }
  }
  if(!player&&m.reef&&m.boss){
    for(const n of [17,34])p.line([left+12+bar*n/max,by-2,left+12+bar*n/max,by+bh+2],gold,2)
  }
  if(!player&&m.area&&m.boss){
    const done=m.knots===m.land.order.length
    if(!done){
      const sy=by+bh*.5
      p.circle(x,sy,11,ink,m.lighting?mint:gold,1.8)
      mark(p,['','月','火','星'][m.area],x,sy,8,m.lighting?mint:gold)
    }
    else if(!val){p.circle(x,by+bh*.5,8,'#07595b',mint);p.icon('check',x,by+bh*.5,14,white)}
    else{
      // The seal is open. Never stamp a check on a half-full fog bar.
      const edge=left+12+bar*val/max
      p.icon('back',Math.max(left+23,edge-11),by+bh*.5,16,ink)
    }
  }
}

export function scene(p:Paint,ui:Frame,w:number,h:number,mobile:boolean,now:number,touchScale=1) {
  const c=p.c,m=ui.model,small=w<370, time=ui.reduced?0:now*.001
  const hud=Math.min(1/touchScale,w/318)
  const nav=()=>hud>1?p.pane(0,0,hud,w/hud,64,()=>navigation(p,ui,w/hud,true,time,true)):navigation(p,ui,w,mobile,time)
  c.save()
  c.beginPath();c.rect(0,0,w,h);c.clip()
  const bh=clamp(w/1.60,h,h*1.30),bw=Math.min(Math.max(w,bh*1.6),w*2.1),bx=(w-bw)/2,by=-(bh-h)*.40
  if(rescueCoast(m)===-1)c.drawImage(p.images.cove,bx,by,bw,bh)
  else backdrop(p,rescueCoast(m),w,h,.54)
  if(m.work){
    workSite(p,ui,w,h,now)
    c.restore()
    nav()
    return
  }
  harbourSky(p,ui,w,h,time)
  if(ui.fold==='loot'&&m.wake&&!m.canInvite&&h<395){
    p.box(0,0,w,h,0,p.grad(0,h,'#08163267','#051932c2','#092843ba'))
    c.restore()
    wakeReview(p,m,w,h,hud,true)
    escort(p,ui,w,h,now)
    nav()
    return
  }
  islandScene(p,ui,w,h-channelHeight(ui,h),time)
  if(m.reef&&!m.task){
    const haze=m.reef.night!==undefined?'#233d73':'#61dbce'
    p.box(0,h-29,w,30,0,p.grad(h-29,30,haze+'00',haze+'53',haze+'e8'))
  }
  if(m.boss){
    c.fillStyle=p.grad(0,h,'#4413458c','#48182c32','#49193988');c.fillRect(0,0,w,h)
    if(m.revenge>=8&&!m.afterWin){
      c.globalAlpha=.28+Math.sin(time*5)*.12
      c.fillStyle=p.grad(h*.47,h*.53,'#ff3b1000','#ff5e22');c.fillRect(0,h*.47,w,h*.53)
      c.globalAlpha=1
    }
  }
  if(m.reef?.night!==undefined){
    const n=m.reef.night
    const tone=['#2278b1','#ec753b','#9e6dff'][n%3]
    glow(p,w*.5,h*.48,w*.48,tone,.63)
    p.box(0,0,w,h,0,p.grad(0,h,'#041033e8','#1525579e','#291f5982'))
    const x=w*.50,y=Math.min(127,h*.30)
    if(m.reef.visitor)for(let i=0;i<13;i++){
      const xx=w*((i*.223+time*.027)%1),yy=h*(.25+.51*((time*.11+i*.37)%1))
      if(n%3===0)p.circle(xx,yy,3+i%5,'#5adbf440','#9bfaff')
      else if(n%3===1)p.line([xx-5,yy+10,xx,yy],'#ffbf59',2)
      else p.star(xx,yy,4+i%4,'#f4cfff')
    }
    p.circle(x,y,37,'#fff3aa24')
    p.circle(x,y,23,'#fff0ac')
    p.circle(x+10,y-6,20,'#1e2651')
    for(let j=0;j<6;j++){
      const dx=x+(j-2.5)*26,dy=y+39+Math.cos(j*1.26)*8
      p.star(dx,dy,5+Math.sin(time*2+j),j<m.reef.night?gold:'#7f90b4')
    }
  }
  // Light on the water, fireflies under the arch.
  for(let j=0;j<(m.stage.node==='1-1'?6:31);j++){
    const x=w*(.17+(j*137%67)/100),y=by+bh*(.412+(j*97%14)/100)
    const pulse=Math.sin(time*2.45+j*3.25)
    if(pulse>.44){c.globalAlpha=.85*pulse;p.star(x,y,pulse*(j%3+1)*(mobile?1.6:2.65))}
  }
  c.globalAlpha=1
  const mid=p.grad(0,Math.min(h*.25,123),'rgba(3,24,36,.55)','rgba(5,38,57,0)')
  c.fillStyle=mid;c.fillRect(0,0,w,Math.min(h*.25,123))
  const sx=mobile?clamp(w*.24,82,w*.3):w*.248,ex=mobile?w-sx:w*.737
  const channel=channelHeight(ui,h)
  h-=channel
  const tight=mobile&&h<250&&!!(m.task?.ref||m.area)
  const sy=tight?h-63:Math.min(by+bh*.742,h-(mobile?65:84)),ey=tight?sy:Math.min(by+bh*.600,h-(mobile?87:125))
  const base=Math.min(h*.397,w*(mobile?.372:.235),tight?h-126:Infinity)
  const size=m.player.index===0?base:base*1.05
  const foe=tight?base:m.boss?Math.min(base*1.45,w*.464,Math.max(56,ey-62)):Math.min(base*1.025,Math.max(50,ey-56))
  const motion=ui.reduced?null:ui.motion,t=motion?(now-motion.start)/(m.reef&&motion.kind!=='join'?580:m.lighting?490:655):10
  const action=motion && ['burst','light','guard'].includes(motion.kind)
  const magic=motion?.kind==='burst', attack=action&&t<1.04
  const jump=attack?Math.sin(Math.PI*clamp(t/.49,0,1)):0
  const fidget=Math.sin(time*2.8)
  const shake=attack&&!m.reef?.pattern?Math.sin(68*t)*Math.sin(Math.PI*clamp((t-.32)/.31,0,1))*9:0
  const react=attack&&motion.taken?Math.sin(68*t)*Math.sin(Math.PI*clamp((t-.66)/.32,0,1))*7:0
  const saved=m.joined||m.fog===0
  const rescued=saved&&!!(m.wild||m.pose)
  const rescueHit=!!(rescued&&!m.joined&&attack&&motion.damage)
  const hitEffects=!rescued||rescueHit&&t<.60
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
  battleLight(p,ui,w,h,sx,sy,size,fx,fy,foe,now)
  if(attack&&magic){
    const focus=Math.sin(Math.PI*clamp(t/.84,0,1))
    const col=elementLight(m.player.element)
    c.save()
    c.globalAlpha*=focus
    p.box(0,0,w,h,0,'#03173472')
    glow(p,sx,sy-size*.42,size*.94,col,.86)
    rays(p,sx,sy-size*.42,size*1.08,t,col,.65)
    if(t>.3&&hitEffects)rays(p,ex,ey-foe*.42,foe*1.08,t,gold,.54)
    c.restore()
  }
  if(!attack)lanternField(p,ui,w,h,now)
  bellResponse(p,ui,w,h,now)
  keeperField(p,ui,w,h,fx,fy,foe,time,now)
  if(m.story.scene===0){
    const jetty=(x:number,y:number,b:number)=>{
      const span=Math.min(b*1.21,sw*.98)
      for(const d of [-1,1])p.crop(p.images.foundry,212,478,70,133,x+d*span*.41-6,y,12,21)
      artPart(p,'board',x,y+1,span,Math.min(19,span*.118))
    }
    const sw=mobile?w*.462:w*.26
    jetty(sx,sy,size)
    if(!m.joined)jetty(ex,ey,foe)
  }
  foothold(p,ui,sx,sy,size,time)
  if(!m.joined)foothold(p,ui,fx,fy,foe,time)
  shadow(fx,fy-1,foe*(.53-.12*arrived));shadow(sx,sy-1,size*.48)
  if(m.reef?.current)glow(p,fx,fy-foe*.42,foe*.61,gold,.29)
  else shroud(p,ui,fx,fy,foe,time,t,false)
  const bob=mobile?2.5:4
  const recoil=attack&&!m.reef?.current?Math.sin(Math.PI*clamp((t-.29)/.38,0,1)):0
  c.save()
  c.translate(fx+shake*.42+recoil*foe*.065,fy-bob*(.5+.5*fidget)-joinJump*foe*.13)
  c.rotate(.12*recoil+(m.boss&&m.revenge>=8&&!saved?.048*Math.sin(time*3):0))
  const reveal=m.wild||m.pose?fogling(p,ui,foe*(1-.23*arrived),time,t):0
  if(m.stage.node==='1-2'&&m.reef?.finish&&!m.fog&&m.reef.ready){
    const b=foe*.46
    artPart(p,'cord',0,-b,b*1.3)
    p.icon('go',0,-b*.34,b*.44,mint)
  }else if(!m.reef?.current&&!m.wild&&(!m.pose||saved&&(!rescueHit||reveal>.35)))p.sprite(saved&&m.enemy===1?4:m.enemy,0,0,foe*(1-.23*arrived),false,m.enemy===2||m.enemy===0)
  // Mount the light on the moving shell itself, including recoil and landing.
  if(m.boss&&m.area===2)beacon(p,m.area,0,0,foe*(1-.23*arrived),time,saved?4:m.knots)
  c.restore()
  if(m.boss&&m.area&&m.area!==2)beacon(p,m.area,fx,fy,Math.min(foe,(w-fx-3)/.56),time,saved?4:m.knots,m.sea?.coast)
  if(m.reef?.current){
    c.save();c.translate(fx,fy)
    bridgeWork(p,ui,foe,time,attack?t:1)
    c.restore()
  }
  if(!attack&&m.boss&&!m.reef&&!saved&&h>320&&(!m.area||!m.lighting)){
    const clear=!m.lighting&&!m.job&&m.knots===m.land.order.length
    const caption=m.lighting?m.land.puzzle:m.job?(m.achieved?'救援目标已达成':m.job.title):clear?'接着清雾':m.revenge>=8?'重击将至！':'第一阶段 · '+m.land.wave
    const b=mobile?122:178,cy=m.area===2?furnaceY(h)+(mobile&&h<430?42:49):mobile?82:114
    const center=mobile&&h<430?w*.27:w/2
    p.box(center-b/2,cy-14,b,29,14,'#5b1c35f2','#ffc176')
    if(clear){
      const bx=center-b*.36
      mark(p,['','月','火','星'][m.area],bx,cy,8,mint)
      p.icon('check',bx+8,cy+5,13,white)
    }
    p.text(caption,center+(clear?9:0),cy,mobile?14:18,gold)
  }
  if(!m.reef?.current)shroud(p,ui,fx,fy,foe,time,t,true)
  if(m.wild){
    c.save();c.translate(fx,fy-bob*(.5+.5*fidget)-joinJump*foe*.13)
    prisoner(p,ui,foe*(1-.23*arrived),reveal)
    c.restore()
  }
  if((!rescueHit||reveal>.6)&&!m.area&&!m.index&&saved&&!m.job&&(!m.owned||m.joined))ropeEnd(p,fx+foe*.21,fy-foe*.18,Math.min(1.32,foe/84),time)
  // Large evolved partners reach into the path of the numbered projectiles.
  let frontThreat:(()=>void)|undefined
  if(m.reply&&!attack){
    const r=Math.min(44,Math.max(23,h*.135),w*.088)
    const extra=m.reply.echo&&!m.reply.again
    const span=extra?Math.min(r,Math.max(15,(h-60*hud)/3.7)):r
    const offset=extra?span*1.65:r
    const q=m.reply,x=(sx+ex)/2,y=Math.max(54*hud+offset,Math.min(h-offset-5,ey-foe*.47)),tick=ui.reduced?0:time
    if(m.lines?.twin)frontThreat=()=>threat(p,q,x,y,span,tick,ui.twinAim===undefined?1:2)
    else threat(p,q,x,y,span,tick)
  }else if(m.pose&&m.phase==='choose'&&!m.task&&!m.reef?.ready&&m.fog>0&&!attack){
    const short=h<252||hud>1.15
    const x=short?w*.505:Math.max(ex-foe*.3,w*.5+50)
    const y=short?Math.min(ey-14,Math.max(73*hud,ey-foe*.6)):Math.max(68,ey-foe*.96),q=m.pose
    const counter=!m.duet?.broken&&q.counter&&(!m.route||m.route.saved||m.route.guide===q.counter)&&(!m.reef||m.reef.left)?q.counter:null
    const r=counter?34:22
    p.box(x-r,y-12,r*2,24,12,'#100f34ef',counter?gold:'#beb1ea',1.4)
    if(counter)medal(p,counter,x-21,y,12)
    p.text(m.duet?.broken?m.duet.label:q.label,x+(counter?10:0),y,14,m.duet?.broken?mint:counter?gold:paper)
  }
  if(m.sky&&!m.task&&h>168)sidekick(p,ui,sx,sy,size,t)
  const hand=duelPreview(ui)
  const actor=m.party[hand]??m.player
  const trick=m.tricks[actor.id]
  const route=m.route&&m.seaGuide?{...m.route,guide:trick?.relay?trick.skill:m.seaGuide}:m.route
  const trial=hand>=0?{...ui,model:{...m,player:actor,route}}:ui
  const image=actor.index===0?(attack&&motion.kind!=='guard'&&t<.42?5:m.phase==='won'?6:0):actor.index===1?4:actor.index
  if(hand>=0){
    glow(p,sx,sy-size*.48,size*.84,mint,.68)
    p.circle(sx-size*.31,sy-size*.73,15,ink,mint,2)
    p.icon('swap',sx-size*.31,sy-size*.73,19,mint)
  }
  perform(p,trial,image,sx+react*.45,sy-bob*(.5-.5*fidget),size,attack?t:10,motion?.taken??0)
  if(actor.id==='F04'&&m.pets.crown==='worn')
    crown(p,sx+jump*size*.19+react,sy-bob*(.5-.5*fidget)-jump*size*.1,size)
  frontThreat?.()
  if(m.familiar&&m.phase==='invite'){
    const key=({F04:'wedge',F01:'leaf',F02:'fish',F03:'sun'} as Record<string,string>)[m.stage.family]
    if(key)crest(p,fx+foe*.28,fy-foe*.16,foe*.15,key)
    else p.icon('heart',fx+foe*.28,fy-foe*.16,foe*.25,'#ff8394')
  }
  if(magic&&(m.shine||m.reef)&&attack&&hitEffects)flourish(p,m.player.id,(sx+ex)/2,(sy+ey)/2-size*.42,size*.53,t)
  if(m.joined&&m.stage.family==='F04'&&motion?.kind==='join'&&t<.55){
    const k=clamp(t/.55,0,1)
    const px=fx+foe*.32,py=fy-foe*.09
    c.save();c.globalAlpha*=1-k*k
    crest(p,px,py-foe*.23*(1-Math.sin(k*Math.PI)),foe*.16,'tap')
    if(k>.4)spray(p,px,py,foe*.32,(k-.4)/.59,gold,10)
    c.restore()
  }
  if(m.joined&&motion?.kind==='join'&&t<.82)joinedLight(p,fx,fy-foe*.38,foe,t)
  const freed=m.wild&&m.fog>0&&!m.joined
  if(m.canInvite&&m.wild&&(!rescueHit||reveal>.6))lifeline(p,fx+(freed?foe*.335:0),fy-foe*(freed?.224:.47),foe*(freed?.247:.51),time)
  if(m.joined||m.phase==='invite'||m.canInvite){
    if(freed)p.icon('heart',fx+foe*.17,fy-foe*.4,Math.max(18,foe*.15),'#ff8199')
    else if(!rescueHit||reveal>.6)p.sprite(3,fx-foe*.21,fy-foe*.65+Math.sin(time*2.5)*4,Math.max(35,foe*.37),true)
    if(m.canInvite)p.button('friend','捕捉'+m.stage.enemy,ex-foe*.43,ey-foe*.87,foe*.86,foe*.87)
  }
  const guardRope=m.stage.node==='1-2'&&m.helper?.pet==='F04'
  if(guardRope&&m.phase==='won'&&m.player.id!=='F04'&&m.helper?.actor.growth.earned&&!m.joined){
    const span=Math.min(size*.61,(ex-sx)*.46),x=sx+size*.59,y=sy-4
    glow(p,x,y-span*.36,span*.61,gold,.48)
    p.sprite(m.helper.actor.index,x,y,span)
    p.star(x+span*.41,y-span*.84,8,gold)
  }
  if(m.helper&&m.round<=2&&!m.meeting&&h>179&&!guardRope){
    const g=m.helper,used=m.round===2,v=used&&attack?clamp(t/.6,0,1):0
    const q=Math.sin(v*Math.PI),r=Math.min(62,size*.48)
    const hx=sx+size*.41+q*(ex-sx)*.48,hy=sy-r*.05-q*r
    if(g.actor.id!==m.player.id){
      p.circle(hx,hy-r*.45,r*.48,'#0a324bcc',used?mint:gold,1.7)
      p.sprite(g.actor.index,hx,hy,r)
    }
    if(v&&v<1){
      p.line([hx,hy-r/2,(hx+ex)/2,hy-r*1.4,ex,ey-foe*.35],gold,3)
      spray(p,ex,ey-foe*.35,foe*.45,v,gold,9)
    }
    if(!m.task&&m.phase==='choose'&&r>27){
      const a=Math.min(w-52,sx+size*.46),y=sy-r-11
      p.box(a-32,y-11,64,23,10,ink,used?mint:gold)
      p.text(g.name,a-6,y,14,used?mint:gold)
      p.icon(used?'check':'bolt',a+18,y,15,used?mint:gold)
    }
  }
  if(m.reef?.current&&attack&&motion.damage>0&&t<.62){
    stream(p,sx+size*.26,sy-size*.35,ex,ey-foe*.4,clamp(t/.42,0,1),24,elementLight(m.player.element),4)
  }
  if(!ui.reduced&&hitEffects&&(attack||ui.tails?.length))exchange(p,ui,sx,sy,size,ex,ey,foe,t,now)
  if(attack){
    if(magic&&h>286&&t<.78){
      const bw=Math.min(w*.43,217),cy=mobile?86:47
      p.box(w/2-bw/2,cy-17,bw,34,17,'#102947f5',gold,1.6)
      for(const dir of [-1,1])p.star(w/2+dir*(bw/2-13),cy,6,gold)
      p.text(m.player.burst,w/2,cy,mobile?20:23,paper,'center',bw-39,900)
    }
    if(t>.26&&t<(rescueHit?.56:.98)){
      const v=(t-.32)/.59
      const event=m.reef?.ready
      const feedback=m.reef?.finish?'雾散了！':m.reef?.scene??(event==='ferry'?'破浪！':event?'解开了！':motion.damage?(m.wild?(magic?'重击！':'−'):'消雾 ')+motion.damage:'绳扣卡住')
      if(!m.reef?.current)p.text(feedback,rescueHit?ex-foe*.16:ex,ey-foe*(.68+v*.25),mobile?23:36,'#fff197','center',w*.45,900,ink)
    }
    if(t>.62&&motion.taken)p.text('−'+motion.taken,sx,sy-size*.95-(t-.62)*34,mobile?23:34,'#ff9e81','center',90,900,ink)

    if(!m.reef&&motion.heal>0)p.text('+'+motion.heal,sx,sy-size*.74,mobile?24:34,mint,'center',90,900,ink)
  }
  answerLight(p,ui,w,h,fx,fy,foe,now)
  const zoom=Math.max(1,Math.min(1.36,hud))
  const sw=mobile?Math.min(w*.46,187*zoom):Math.min(w*.235,230)
  const meter=(cx:number,top:number,player:boolean)=>{
    if(zoom===1)return stats(p,cx,top,sw,player,ui,mobile)
    const span=sw/zoom
    p.pane(cx-sw/2,Math.min(top,h-54*zoom),zoom,span,54,()=>stats(p,span/2,0,span,player,ui,true))
  }
  if(!m.reply&&m.pose&&!m.task&&m.phase==='choose'&&h>176){
    const duo=actor===m.player?m.pairReady??m.pairWon:undefined
    if(duo!==undefined){
      const x=sx,y=Math.min(sy-13,h-54*zoom-14)
      p.box(x-42,y-12,84,24,12,ink,m.pairReady!==undefined?gold:mint,1.6)
      medal(p,bonds[duo].icon,x-30,y,11)
      p.text(bonds[duo].name+(m.pairReady!==undefined?'!':' ✓'),x+10,y,14,gold,'center',57)
    }
  }
  meter(sx,sy+5,true)
  if(m.wild&&!m.task&&!m.meeting&&h>184&&(!m.pose||m.pairReady===undefined&&m.pairWon===undefined||m.phase!=='choose')){
    const g=actor.growth,cx=sx-sw*.5+24,cy=Math.min(sy-9,h-54*zoom-12)
    p.box(cx-23,cy-11,46,22,10,ink,g.earned?gold:mint,1.3)
    p.text('Lv.'+g.level,cx,cy,14,g.earned?gold:paper)
  }
  if(!m.joined)meter(ex,ey+5,false)
  else p.icon('heart',ex,ey+21,32,'#ff9197')
  if(m.task&&m.stage.node==='1-1'&&!m.job&&h>210){
    const s=Math.min(.86,w/405,(h-ey-64)/80)
    if(s>.4){
      const x=w*.67
      waitingFleet(p,x,h-19,s,time)
      c.save();c.translate(x,h-19);c.scale(s,s);skiff(p,0,0,time);c.restore()
    }
  }
  // Read back a committed turn, including when animation is off or after reload.
  const last=m.lastMoves.at(-1),seal=last?.secured,ry=ey+(mobile?72+(zoom-1)*53:86)
  if(!m.reply&&!m.reef?.ready&&(m.reef||m.sea&&!m.lighting)&&last&&!m.task&&m.phase==='choose'&&ry+12<=h){
    const cleared=(m.lastMoves.at(-2)?.fog??m.stage.initialFog)-last.fog
    const goal=last.exposed,stroke=m.reef&&lastCrossing(m)
    const effect=m.duet?.at===m.round-2&&m.duet?.broken?m.duet.label+(goal?' · '+labels[goal]:'！'):seal&&goal?({anchor:'锚已扣紧',ferry:'船已过桥',bridge:'桥已落下',rope:'桥绳拉好'} as Record<string,string>)[goal]??'已完成':
      stroke&&last.rescue?.drift&&m.reef?.object==='bridge'?'绞盘歪了':
      stroke&&last.rescue?.drift&&m.reef?.object==='anchor'?'锚扣松了':
      stroke?stroke.effect:
      goal?'可'+labels[goal]:cleared?'雾 −'+cleared:'雾没变'
    const changed=seal||!last.rescue&&cleared||last.rescue?.event&&last.rescue.event!=='偏航'
    const color=changed?mint:last.rescue?.drift?'#ffab8c':gold
    const rw=Math.min(sw-5,stroke?164:146),left=ex-rw/2
    p.box(left,ry-11,rw,22,11,ink,'#467184')
    if(stroke){
      emblem(p,stroke.actor,stroke.icon,left+13,ry+10,20)
      if(stroke.hp){
        p.icon('heart',left+33,ry,14,'#ff928d')
        p.text(shift(stroke.hp),left+54,ry,14,stroke.hp>0?mint:'#ffab8c','center',27)
      }else p.icon(last.skill==='guard'?'shield':'check',left+46,ry,18,mint)
      p.icon('go',left+74,ry,12,color)
      p.text(effect,ex+40,ry,14,color,'center',rw-88)
    }else{
      const actor=m.party.find(v=>v.id===last.active)
      if(actor)p.sprite(actor.index,left+18,ry+11,24)
      else p.icon('check',left+18,ry,16,mint)
      p.icon('go',left+43,ry,12,color)
      p.text(effect,ex+21,ry,14,color,'center',rw-56)
    }
  }
  if(m.reef&&motion&&action&&t<.75){
    const hit=m.lastMoves.at(-1)!,active=m.player
    const blocked=hit.incoming>0&&!motion.taken
    const text=motion.kind==='guard'&&blocked&&hit.incoming>=8?'挡住了！':motion.heal>0?'+'+motion.heal:
      active.id==='F03'&&m.lastMoves[0]?.skill==='burst'?'余火':blocked&&active.id==='F01'?'闪避':hit.exposed?'好！':''
    if(text&&!(m.reef?.current&&motion.taken))p.text(text,sx,Math.max(81,sy-size-5),motion.heal?24:19,motion.heal?mint:gold,'center',w*.44,900,ink)
  }
  if(mobile && !m.reef && !m.job && !m.area && !m.lighting && m.phase==='choose' && h-sy>107){
    const s=m.guide
    p.box(w*.06,h-47,w*.88,34,16,'rgba(7,36,54,.84)','#749ca5')
    p.text(s,w/2,h-30,15,paper,'center',w*.84)
  }
  if(m.reef?.current&&!m.task&&ui.fx?.type==='secure'&&ui.fx.amount&&!ui.reduced){
    const q=clamp((now-ui.fx.start)/600,0,1)
    c.save();c.globalAlpha*=Math.sin(q*Math.PI)
    const x=ex-foe*.29,y=ey-foe*.29-22*q
    sight(p,x,y,19,'done',0);c.restore()
  }
  if(m.duet&&ui.fx&&!ui.reduced&&!m.task&&(ui.fx.win||!!motion)){
    const d=m.duet,k=clamp((now-ui.fx.start-110)/680,0,1)
    if(k>0&&k<1&&(d.combo&&ui.fx.win||d.broken&&d.at===m.round-2)){
      const col=d.combo?gold:mint
      // On a rescue the two trails meet between the sprites, away from the lifebuoy.
      const targetX=rescued?(sx+fx)/2:fx,targetY=rescued?Math.min(sy,fy)-foe*.25:fy
      c.save();c.globalAlpha*=Math.sin(k*Math.PI)
      if(d.combo){
        for(const dir of [-1,1]){
          const sx=w*.5+dir*Math.min(63,w*.14),sy=h-26
          const v=Math.min(1,k*1.7),cx=sx+(targetX-sx)*v,cy=sy+(targetY-sy)*v-46*Math.sin(v*Math.PI)
          c.beginPath();c.moveTo(sx,sy);c.quadraticCurveTo((sx+cx)/2,(sy+cy)*.5-65*v*v,cx,cy)
          c.strokeStyle=dir<0?mint:gold;c.lineWidth=3;c.stroke()
          glow(p,cx,cy,29,col,.89);p.star(cx,cy,11,white)
        }
      }
      for(let j=0;j<9;j++){
        const q=j*tau/9+1.3*k,r=rescued?Math.min(foe*.19,(fx-sx)*.11)*k:foe*(.31+.5*k)
        p.star(targetX+Math.sin(q)*r,targetY+Math.cos(q)*r,4+4*(j%2),j%2?col:paper)
      }
      c.restore()
    }
  }
  // The lifebuoy and heart already celebrate this win. Side bursts look like fresh hits.
  if(ui.fx?.win&&!ui.reduced&&!rescued&&!m.task&&ui.panel==='play')celebration(p,w,Math.max(36,h-58),(now-ui.fx.start-260)/1310,islandLight[m.area],m.boss)
  c.globalAlpha=1
  c.restore()
  // Navigation stays in the artwork, outside the play surface.
  escort(p,trial,w,h+channel,now)
  if(ui.fold==='loot'&&m.wake)wakeReview(p,m,w,h,hud)
  nav()
}
function navigation(p:Paint,ui:Frame,w:number,mobile:boolean,time:number,short=false){
  const m=ui.model,small=w<370
  const pad=mobile?10:24,top=short?1:mobile?10:19
  const badge=mobile?small?135:158:214,hh=short?46:mobile?50:63
  tablet(p,pad,top,badge,hh,'#133a50','#061b32','#dbb573')
  if(!m.job&&m.isVoyage){
    const dy=p.button('recap','回看故事，'+m.story.title,pad,top,badge,hh)
    p.circle(pad+badge-16,top+15+dy,10,'#144456',gold,1.4)
    p.icon('play',pad+badge-15,top+15+dy,12,gold)
  }
  if(!m.reef?.current)artPart(p,'beacon',pad+(mobile?20:31),top+hh/2,mobile?20:27)
  if(m.reef?.current)p.text(m.stage.node+'  '+['撑住桥','船过桥','放桥回家','两岸通了'][m.reef.done],pad+badge/2,top+hh*.24,mobile?12:15,gold)
  else p.text((m.job?'救援':m.boss?'BOSS':m.land.name)+'  ·  '+m.stage.node,pad+(mobile?40:60),top+hh*.29,mobile?11:14,gold,'left',badge-48)
  if(m.reef?.current)itinerary(p,pad+badge*.50,top+hh*.69,Math.min(badge*.78,hh*1.97),m.reef.done,time)
  else p.text(m.job?.title??m.story.title,pad+(mobile?39:59),top+hh*.705,mobile?18:24,paper,'left',badge-49)
  const btn=short?46:mobile?48:54,gap=mobile?3:10
  for(const [j,id,ic,label] of [[0,'pause','pause','暂停与设置'],[1,'journal','book','航行手帐'],[2,'sound',ui.muted?'mute':'sound',ui.muted?'开启声音':'关闭声音']] as const){
    const simple=ui.trial||ui.cloud
    if(simple&&id!=='pause')continue
    const x=w-pad-(btn+gap)*j-btn/2,y=top+hh/2+p.button(id,simple?'菜单':label,x-btn/2,top+(hh-btn)/2,btn,btn)
    const rr=(mobile?20:25)
    medallion(p,x,y,rr,p.hover===id)
    p.icon(ic,x,y,mobile?23:27)
  }
}
