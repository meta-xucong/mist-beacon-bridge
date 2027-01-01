import {hull} from './rescueArt.ts'
import {carrier,convoy,piece,trialSea} from './voyageArt.ts'
import {passenger,mooring} from './signalArt.ts'
import {schoolAtSea} from './paths.ts'
import {scaleGem,deliverySeal} from './whaleScale.ts'
import {cargo,pennant} from './tale.ts'
import {channelHeight,routeWater} from './courseRibbon.ts'
import {shipWake} from './coast.ts'
import {wick,hearth,furnaceY} from './transfer.ts'
import {panel,artPart} from './atelier.ts'
import {Paint,clamp,ink,gold,paper,white,mint,tau} from './paint.ts'
import {person,type Frame} from './model.ts'
import {rules,stage} from '../domain/content.ts'
import {values} from '../domain/battle.ts'
import {breaker} from './weather.ts'
import {age,ease,glow,ring,flare,stream,islandLight} from './shine.ts'
import {talentAtSea} from '../domain/tactics.ts'
import {emblem} from './emblem.ts'
import {crestWave} from './rigging.ts'

export function launchBoat(p:Paint,x:number,y:number,s:number,tilt:number,flag=false,raise=1){
  const c=p.c
  c.save();c.translate(x,y);c.scale(s,s);c.rotate(tilt)
  // The keel stays level while the sail rises out of the hull.
  const h=10+23*raise
  p.crop(p.images.foundry,632,643,614,393,-24,-h-5,48,h+.6)
  p.crop(p.images.foundry,632,1036,614,172,-24,-5,48,13)
  pennant(p,2,-h-4,.72,flag,p.time)
  c.restore()
}
export function pier(p:Paint,x:number,y:number,mature:boolean,t:number,width=52){
  const c=p.c
  c.save();c.translate(x,y+17);c.scale(width/52,width/52);c.translate(0,-17)
  artPart(p,'house',0,-7,52)
  if(mature){
    glow(p,6,-26,25,'#ffd274',.91);flare(p,6,-26,6+Math.sin(t*4),gold)
  }
  c.restore()
}

// A berth and a departing boat never share the same wake. The cargo and
// pennants are the ones the player steered in the preceding turn.
function returnBoats(p:Paint,u:Frame,w:number,h:number,now:number){
  const m=u.model,d=m.duet!,c=p.c
  const k=u.reduced||!u.fx?.win?1:ease(clamp((now-u.fx.start)/680,0,1))
  const size=Math.min(1.3,w/351,(h-64)/266,h<355?Math.max(.51,(h-194)/188):1.3),t=p.time
  c.save();c.translate(w/2,h-21*size);c.scale(size,size)
  const a=d.escorted?-60:-120,b=d.escorted?60:106
  const bob=Math.sin(t*2)*1.4
  if(!d.escorted){
    p.box(a-37,-45,77,59,15,'#112339c9','#6988a7')
    p.line([a-34,4,a+32,4,a+38,-8],gold,4)
    for(const i of [-1,1])p.line([a+31*i,10,a+31*i,-12],paper,3)
    p.line([a+29,-8,a+18,-1],paper,2)
    p.icon('house',a-26,-34,18,gold)
    p.icon('go',b+39,-11,21,mint)
  }else{
    const col=d.combo?gold:mint
    p.line([a+18,-4,0,0,b-20,-4],col,3)
    glow(p,0,-11,25,col,.82)
    if(d.combo)scaleGem(p,0,-11,16,true,true)
    else p.icon('check',0,-10,23,mint)
    shipWake(p,a,7,53,t,.7)
  }
  shipWake(p,b,7,62,t,.88)
  const left=a-(1-k)*(d.escorted?65:5),right=b-25*(1-k)
  convoy(p,m.area,left,d.escorted?bob+5:5,56,t,true,!d.escorted)
  if(d.escorted)deliverySeal(p,left-30,-23,13,m.area)
  convoy(p,m.area,right,6-bob,65,t,false)
  c.restore()
}
// The same two hulls travel from the action ribbon to the harbour.
export function escort(p:Paint,u:Frame,w:number,h:number,now:number){
  const m=u.model,b=m.sea,t=u.reduced?0:now*.001
  const prize=m.job?.elite&&m.keepsake&&m.starSail&&m.phase==='won'
  if(!b&&!prize||m.lighting||m.phase==='lost')return
  if(b&&m.duet&&m.phase==='won')return returnBoats(p,u,w,h,now)
  const channel=channelHeight(u,h)
  if(channel)return routeWater(p,u,w,h-channel,channel,now)
  const duo=prize||b?.boats===2,win=m.phase==='won'
  const c=p.c,room=h>314,large=win&&room
  const convoy=!!(m.boss&&b&&!m.task&&!win&&h>=414)
  const x=w*.5,y=h-(large||convoy?20:room?14:9)
  const f=prize?1.42:convoy?1.07:large?1:.73
  const lift=prize?ease(age(u,u.fx?.type??'pick',820,now)):1
  const k=u.reduced?1:ease(age(u,u.fx?.type??'pick',580,now))
  c.save();c.beginPath();c.rect(0,65,w,Math.max(0,h-65));c.clip()
  c.translate(x,y);c.scale(f,f)
  if(!room)c.scale(.67,.67)
  const col=prize?gold:duo?mint:islandLight[m.area]
  const space=convoy?63:large?40:26
  const alpha=win?1:.92
  c.globalAlpha=alpha
  if(convoy){
    p.box(-space-50,-40,2*space+100,60,0,p.grad(-40,60,'#06254a00','#092d4cad','#092d4c'))
    if(!duo){
      for(let i=0;i<3;i++)p.line([-23,-10+i*4,0,-15+i*4,23,-10+i*4],'#8ccde8',1.65)
    }
  }else p.box(-space-32,-4,2*space+64,15,7,'#092d4caa')
  for(let j=0;j<2;j++){
    const safe=!j||duo
    // Keep the tender at the berth if only the passenger boat sailed.
    const dx=(j?-1:1)*space+(win&&safe?(1-k)*-23:0)
    const bob=Math.sin(t*3+j*2)
    if(m.area&&!prize){
      if(j){
        carrier(p,m.area,dx,bob+5,convoy?62:45,t,duo,duo||win?0:.11*Math.sin(t*3)-.14)
        if(!duo&&win)mooring(p,dx-25,bob,.75)
        if(!duo&&!win)p.text('!',dx+18,-26,18,gold,'center',20,900,ink)
      }else hull(p,dx,bob+5,convoy?61:50,false,t,safe)
      continue
    }
    if(safe){
      glow(p,dx,-5,29,col,.35)
      p.line([dx-20,7,dx-9,6+bob,dx+10,8,dx+18,6],paper,1.4)
      if(!m.task)shipWake(p,dx,6,42,t,win?1-k:.46)
      launchBoat(p,dx,bob,j?.82:1,bob*.055,!!j,lift*(win?1-.49*k:.96+.04*Math.sin(t*3+j)))
      if(duo&&win)flare(p,dx+13,-31,5,gold)
    }else if(win){
      launchBoat(p,dx,bob,.77,0,true)
      mooring(p,dx-26,bob,.75)
    }else{
      launchBoat(p,dx,3+bob,.73,.17+.10*bob,true)
      p.line([dx-22,5,dx-10,-6,dx,0,dx+13,-12,dx+19,6],'#208eb1',0,true)
      p.line([dx-22,5,dx-10,-6,dx,0,dx+13,-12],mint,2)
      p.text('!',dx+13,-23,17,gold,'center',20,900,ink)
    }
    if(j&&convoy){
      p.circle(dx-24,bob-13,14,ink,duo?mint:gold,1.4)
      cargo(p,m.area,dx-24,bob-13,23)
    }else if(j)cargo(p,m.area,dx-11,bob-6,26)
    else passenger(p,dx,bob,.64)
  }
  if(duo){
    p.line([-space+15,-2,0,2,space-12,-2],gold,2)
    if(b?.beacon||prize){
      glow(p,0,-18,25,gold);p.star(0,-18,11,paper)
      if(prize)for(let j=0;j<4;j++)flare(p,(j-1.5)*20,-45-12*Math.sin(j*Math.PI/3),6*lift,gold)
    }
  }
  c.restore()
}

// Draw scenery behind the actors. The keeper and the environment follow the
// same progress used by the lock, with no timer or random outcome in the rules.
export function keeperField(p:Paint,u:Frame,w:number,h:number,x:number,y:number,size:number,t:number,now:number){
  const m=u.model,area=m.area
  if(!m.boss||!area||h<180)return
  const c=p.c,qty=m.land.order.length,n=m.phase==='won'?qty:m.knots
  const k=age(u,'knot',690,now),light=n/qty
  const pulse=m.revenge>=8&&m.phase==='choose'&&!m.lighting
  c.save();c.beginPath();c.rect(0,56,w,h-56);c.clip()
  c.globalAlpha=.88
  if(area===1){
    const floor=y-size*.32
    // A broken mirror assembles over the water, facet by facet.
    for(let j=0;j<6;j++){
      const tilt=k<1&&j>=n*2-2&&j<n*2?Math.sin(k*Math.PI):0
      const xx=x+(j-2.5)*size*.34,yy=floor+Math.sin(t*2+j)*7-tilt*13
      const b=size*.144*(1-.68*tilt),on=j<n*2
      const pts=[xx-b,yy,xx,yy-b*2,xx+b,yy,xx,yy+b,xx-b,yy]
      p.line(pts,on?'#a7ffeb8c':'#507bd466',1,true)
      p.line(pts,on?gold:'#b5faff',1.6)
      p.line([xx-b,yy,xx,yy-b*2,xx,yy+b],on?'#ffffad70':'#8ad5ff60',1,true)
      if(on)flare(p,xx,yy-b,5,gold)
    }
    for(let j=0;j<3;j++)ring(p,x,y-1,size*(.59+j*.14+Math.sin(t*2+j)*.06),j<n?gold:mint,1.8,.19)
  }else if(area===2){
    for(let j=0;j<17;j++){
      const v=(t*.42+j*.169)%1,phase=j*2.4
      const xx=x+(1-v)*size*1.3*Math.cos(phase),yy=y-size*(.09+.76*v)+Math.sin(j)*11
      glow(p,xx,yy,10+light*7,'#ff7626',.76)
      p.line([xx-6*(xx-x)/size,yy+8,xx,yy],j%3?'#ffad48':paper,2.4)
    }
    // One lantern supplies three sockets. The optional green boat never
    // supplies these lights. Each socket follows a committed puzzle step.
    const fireY=furnaceY(h)
    const scale=Math.min(1.1,w/430,Math.max(.58,(h-148)/130))
    const lit=n===qty&&m.fog===0
    const start=w*.11
    p.line([start,51,start,fireY-15*scale],gold,2.5)
    wick(p,start,fireY,.72*scale,t,true)
    if(!n&&!m.lighting){
      p.line([start+18*scale,fireY, .52*w,fireY],gold,2)
      artPart(p,'veil',.35*w,fireY,.38*w,42*scale)
    }else{
      const step=w*.13
      for(let j=0;j<qty;j++){
        const xx=start+(j+1)*step
        const count='一二三'.indexOf(m.land.order[j])+1
        const warm=j<n
        p.line([xx,51,xx,fireY-21*scale],ink,4)
        p.line([xx,51,xx,fireY-21*scale],gold,1.7)
        if(warm&&j===n-1&&k<1)stream(p,start+12*scale,fireY,xx,fireY,ease(k),-10,gold,3)
        hearth(p,xx,fireY,.61*scale,warm?count:0,lit,t,count)
        if(!warm&&j===n)p.line([xx-5,fireY+29*scale,xx,fireY+24*scale,xx+5,fireY+29*scale],gold,2)
      }
    }
  }else{
    const pts=[[.13,.39],[.34,.29],[.62,.36],[.87,.26]]
    if(m.land.order[0]==='星')pts.reverse()
    for(let i=0;i<pts.length;i++){
      const [xx,yy]=pts[i],lit=i<n
      if(i)p.line([pts[i-1][0]*w,pts[i-1][1]*h,xx*w,yy*h],lit?'#f8de97':'#b5c6ff88',lit?2:1)
      flare(p,xx*w,yy*h,(lit?7:3)+Math.sin(t*2+i),lit?gold:'#9abcff')
    }
    if(m.lighting&&n<qty)piece(p,'rose',pts[n][0]*w,pts[n][1]*h,29)
  }

  if(pulse)for(const dir of [-1,1]){
    const yy=y-size*.45
    const ox=x+dir*size*(.56+.027*Math.sin(t*7))
    p.line([ox,yy-16,ox-dir*9,yy,ox,yy+16],ink,7)
    p.line([ox,yy-16,ox-dir*9,yy,ox,yy+16],'#ffbf65',4)
  }
  c.restore()
}

// This is a read-only comparison on a common wave, not a second combat engine.
export function trial(p:Paint,u:Frame,w:number,h:number,now:number){
  if(u.model.screen==='crew'&&(u.model.total<24||u.tab>1))return schoolAtSea(p,u,w,h,now)
  const starter=u.model.screen==='starter',a=person(u.focus,u.tab)
  const name=a.id,sea=talentAtSea(name,a.form),skill=starter?'burst':sea.skill
  const compare=(form:number)=>values(skill,name,1,stage('2-1').element,{balance:5,node:'2-1',sea:{forms:{[name]:form}}})
  const result=compare(a.form),base=compare(1)
  const progress=u.demoAt===undefined?0:u.reduced?1:clamp((now-u.demoAt)/700,0,1)
  const side=h<530,shown=ease(progress),b=Math.min(side?(w+10)/2:w-18,456),width=b-32
  let x=side?(w-width-18)/2:w/2,y=(h-(side?282:498))/2,l=x-width/2
  const col=['#7cf7b7','#6ce7ff','#ffae60'][['芽','潮','焰'].indexOf(a.element)]??gold
  panel(p,l-16,y,side?2*width+50:b,side?282:498)
  p.heading=a.name+' · '+(starter?a.burst:sea.name)
  p.text(p.heading,x,y+31,21,gold,'center',width-8)
  const dx=width*.244,cy=y+201
  p.box(l,y+56,width,154,16,p.grad(y+56,154,'#14325b','#255a82','#11889b','#0a384f'),'#619eb0')
  if(starter)trialSea(p,x,y+56,width,progress,a.index,result,p.time)
  else{
  glow(p,x-dx,cy-62,75,col,.63)
  crestWave(p,x+dx,cy-8,84,p.time)
  breaker(p,x+dx+shown*9,cy-44,45-shown*16,p.time)
  const drift=Math.sin(shown*Math.PI)
  p.sprite(a.index,x-dx+drift*22,cy-3-drift*13,Math.min(120,width*.39))
  if(progress){
    if(progress<.77)stream(p,x-dx+5,cy-52,x+dx,cy-42,Math.min(1,progress/.77),-46,col,5)
    if(shown>.45){
      flare(p,x+dx,cy-44,13+drift*24,col)
      p.text('−'+result.damage,x+dx,cy-98,24,gold,'center',90,900,ink)
      if(result.shield)artPart(p,'shield',x-dx+36,cy-35,43,48)
      if(result.heal)p.icon('heart',x-dx-27,cy-103,25,'#ff9295')
    }
  }
  }
  const props=['damage','shield','heal','energy'] as const
  if(starter){
    // Compare the same wave for all three companions. Keep only the effect of this skill.
    const effect=result.heal?'heart':result.shield?'shield':'sword'
    const v=result.heal||result.shield||result.damage
    piece(p,'wave',x-60,y+243,41)
    p.icon('go',x-22,y+243,17,mint)
    if(effect==='shield')piece(p,'shield',x+15,y+243,32)
    else p.icon(effect,x+15,y+243,30,effect==='heart'?'#ff9893':gold)
    p.text((result.heal?'+':'')+v,x+53,y+243,19,paper)
  }else props.forEach((key,i)=>{
    const xx=l+width*(i+.5)/4,yy=y+244,bright=result[key]>base[key]
    p.box(xx-width*.119,yy-27,width*.238,54,10,bright?'#205651':'#0b293e',bright?gold:'#386782')
    if(i===1)artPart(p,'shield',xx,yy-10,19,21)
    else p.icon(['sword','','heart','bolt'][i],xx,yy-10,20,[paper,mint,'#ff918e',gold][i])
    p.text(bright?base[key]+'→'+result[key]:''+result[key],xx,yy+13,17,bright?gold:paper)
  })
  if(side){l+=width+18;x+=width+18;y=(h-198)/2-282}
  for(let j=1;j<=3;j++){
    const char=starter?person(rules.starters[j-1]):person(name,j)
    const on=starter?char.id===name:j===a.form,q=(width-12)/3,xx=l+(j-1)*(q+6)
    const yy=y+282+p.button('compare-'+j,'试用'+char.name,xx,y+282,q,72)
    p.box(xx,yy,q,72,12,on?'#216771':'#10334f',on?gold:'#507b97',on?2.4:1)
    p.sprite(char.index,xx+q/2,yy+51,50)
    if(starter)p.text(char.name,xx+q/2,yy+60,13,paper,'center',q-4)
    else for(let n=0;n<j;n++)p.star(xx+q/2+(n-(j-1)/2)*15,yy+60,6,on?gold:mint)
  }
  p.pill('trialCast',progress?'再来一次':'试一招',l,y+365,width,56,!starter,18)
  emblem(p,name,['light','guard','burst'].indexOf(skill),x-width*.31,y+412,38)
  p.pill('back','返回',l,y+430,starter?(width-8)/2:width,50)
  if(starter)p.pill('adopt-'+name,'一起出发',x+4,y+430,(width-8)/2,50,true,16)
}
