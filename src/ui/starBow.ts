import {lifeline} from './fogling.ts'
import {cloud} from './weather.ts'
import {starShield,progressSteps,pupil} from './signalArt.ts'
import {ringField} from './ringField.ts'
import {pennant} from './flagDeck.ts'
import {artPart} from './atelier.ts'
import {shell} from './seaLights.ts'
import {rainbowGem} from './whaleScale.ts'
import type {Frame} from './model.ts'
import {type Paint,ink,paper,mint,gold,white,clamp,tau} from './paint.ts'
import {elementLight,glow,rays,ring,stream,flare,spray,age} from './shine.ts'
import {monster,medal,sigil} from './fieldArt.ts'
import {familiar} from './starPets.ts'
import {rescueCoast,backdrop} from './harbor.ts'

export function paw(p:Paint,x:number,y:number,r:number,col=gold){
  p.circle(x,y+.28*r,.55*r,col)
  for(const d of [-1,1]){
    p.circle(x+d*r*.33,y-r*.54,.25*r,col)
    p.circle(x+d*r*.78,y-r*.09,.21*r,col)
  }
}
function breakWave(p:Paint,u:Frame,w:number,h:number){
  const m=u.model,b=m.bow!,t=u.reduced?0:p.time,c=p.c
  const wide=w>h*1.32,W=wide?660:362,H=wide?352:556,k=Math.min(w/W,h/H,1.7),mid=W/2
  const heroes=b.pilots.map(slot=>({...slot,q:m.roster.find(q=>q.id===slot.id)!}))
  const pilot=heroes.find(v=>v.id===u.archer)??heroes[0],crew=pilot.q
  const ward=m.roster.find(p=>p.id===pilot.support)
  const trainee=m.roster.find(p=>p.id===pilot.trainee&&p.growth.goal)
  const target=b.net?m.stage.enemy:ward?.name??'小船',foe=m.enemy===1?4:m.enemy
  p.heading=crew.name+'出手，护住'+target+'，或追星光'
  backdrop(p,rescueCoast(m),w,h,.61)
  c.fillStyle=p.grad(0,h,'#101734b8','#16236650','#041938ed');c.fillRect(0,0,w,h)
  p.pane((w-k*W)/2,(h-k*H)/2,k,W,H,()=>{
    const cy=wide?92:107,r=wide?54:59,Y=wide?118:276,base=wide?300:486
    const title=wide?93:mid
    p.box(title-75,8,150,36,18,'#061b38ee','#b8beec')
    p.text(crew.name+'出手',title,26,18,paper,'center',137)
    const y=25+p.button('pause','暂停',W-50,0,50,50)
    p.circle(W-25,y,18,ink,'#9ac6e0')
    for(const d of [-1,1])p.box(W-27+d*4,y-7,4,14,1,paper)
    const gap=Math.min(wide?135:104,(W-8)/heroes.length)
    const origin=mid+(heroes.indexOf(pilot)-(heroes.length-1)/2)*gap
    for(const dir of [-1,1]){
      const guard=dir<0,key=guard?'guard':'chase',x=mid+dir*(wide?193:87)
      const strong=pilot.guest||pilot.path===key,color=guard?mint:gold
      const name=guard?'护住'+target:'追星光',size=wide?61:59
      const next=m.party.find(q=>q.id===pilot[key])
      const off=p.button('cast-'+key,name+(next?'，传给'+next.name+'接双箭':''),x-78,Y-68,156,187)
      const yy=Y+off,move=u.reduced?.5:t*1.1%1
      // The dark wave from the beast and the coloured counterstroke meet at the object.
      p.line([mid,cy,x,yy],'#8c64d66b',15)
      p.line([mid,cy,x,yy],'#ffc6ff91',2)
      for(const f of [move*.65+.1,move*.65+.25]){
        const X=mid+(x-mid)*f,D=cy+(yy-cy)*f
        p.circle(X,D,9,'#58317f99','#d5b5ff')
        p.circle(X-2,D-2,3,'#ffb7e3')
      }
      const sy=base-36
      p.line([origin,sy,x,yy],strong?color+'ba':color+'77',strong?5:2)
      flare(p,origin+(x-origin)*move,sy+(yy-sy)*move,7,color)
      glow(p,x,yy,104,color,strong?.65:.29)
      p.circle(x,yy,size,'#072952ed',color,strong?4:2)
      ring(p,x,yy,size+6,color,2,1,dir*t,4.2)
      const bob=Math.sin(t*3)*3
      if(guard){
        artPart(p,'boat',x,yy+4+bob,93)
        if(b.net)p.sprite(foe,x,yy+16+bob,65)
        else if(ward)p.sprite(ward.index,x,yy+16+bob,65)
        artPart(p,'shield',x-39,yy+24,39)
      }else{
        const d=Math.sin(t*2.7)*7
        rays(p,x+d,yy,56,t*.37,gold,.46)
        artPart(p,'star',x+d,yy+bob,70)
        for(const i of [0,1])p.line([x-45+i*13,yy+18,x-36+i*13,yy+27,x-45+i*13,yy+36],paper,4)
      }
      if(next){
        const a=x+dir*50,h=yy-39
        p.circle(a,h,24,ink,color,2.7)
        p.sprite(next.index,a,h+18,42)
        p.box(a-14,h+12,28,17,7,color,ink)
        for(const i of [-1,1])p.icon('go',a+i*5,h+20,13,ink)
      }else if(strong){
        p.circle(x+45,yy-42,21,ink,color,2)
        p.sprite(crew.index,x+45,yy-26,37)
      }
      p.box(x-74,yy+58,148,49,19,'#071e3df7',color,2)
      p.text(name,x,yy+73,18,color,'center',137)
      const gain=guard&&b.net&&strong?'一网救回':guard&&ward?'历练 +1':
        next?'传给'+next.name:guard?b.oldPaw?'爪印 ✓':'爪印 +1':
          strong&&b.net&&trainee?'带'+trainee.name+'练习':
          b.oldStar?'星光 ✓':m.glints[m.area+1].level>=3?'收星印':'星光 +1'
      p.text(gain,x,yy+94,14,paper,'center',135)
      if(guard)paw(p,x-50,yy-39,10,mint)
    }
    rays(p,mid,cy,r*1.55,-t*.3,'#ba93fd',.55)
    c.save();c.translate(mid,cy+Math.sin(t*3)*3);c.scale(r/78,r/78);monster(p,m.pose!,t);c.restore()
    p.box(mid-44,cy+r-15,88,27,14,ink,'#cfabff',1.5)
    p.text('余雾 '+b.held,mid,cy+r-2,16,paper)
    for(const [i,v] of heroes.entries()){
      const x=mid+(i-(heroes.length-1)/2)*gap,width=Math.min(102,gap-6)
      const active=v.id===pilot.id,col=active?gold:'#84afcb'
      const yy=base+p.button('pilot-'+v.id,v.q.name+'出手',x-width/2,base-46,width,93)
      p.box(x-width/2,yy-46,width,93,20,p.grad(yy-46,93,active?'#327d90':'#193d65','#071835'),col,active?3:1.4)
      p.sprite(v.q.index,x,yy+20,60)
      p.text(v.q.name,x,yy+32,15,active?gold:paper,'center',width-8)
      const X=x-width/2+12
      p.circle(X,yy-31,13,ink,v.guest?gold:paper)
      if(v.guest)p.text('新',X,yy-31,15,gold)
      else if(v.path==='guard')artPart(p,'shield',X,yy-31,18)
      else for(const s of [-1,1])p.icon('bolt',X+s*5,yy-31,14,gold)
      if(active)p.icon('check',x+width/2-12,yy-31,18,mint)
    }
  })
}

export function bowField(p:Paint,u:Frame,w:number,h:number,now:number){
  const m=u.model,b=m.bow!,t=p.time,c=p.c,k=m.area+1,book=m.glints[k]
  if(b.pending)return breakWave(p,u,w,h)
  const shot=b.shot,done=!!shot,f=done?age(u,'shoot',490,now):0
  // Rehearse a different archer without moving the hit target or the saved aim.
  const chosen=shot?.family??u.archer??m.player.id
  const test=!shot&&!u.fishing&&!m.ringOffer?m.party.find(q=>u.pressed==='archer-'+q.id):undefined
  const hero=test??m.party.find(q=>q.id===chosen)??m.player
  const staged=!test&&!done&&!u.fishing&&u.nocked?.actor===hero.id&&u.nocked.turn===m.round-1?u.nocked.choice:undefined
  const hover=u.pressed||u.hover
  const aiming=!done&&!u.fishing?(hover?.startsWith('shoot-')?hover:staged?'shoot-'+staged:''):''
  const side=aiming==='shoot-paw'?-1:aiming==='shoot-star'?1:0
  const link=b.slots.find(q=>q.id===hero.id)!,net=link.left.net
  const hunt=!!u.fishing&&!done,foe=m.enemy===1?4:m.enemy
  const wide=w>h*1.32,W=wide?660:362,H=wide?352:556,scale=Math.min(w/W,h/H,1.7),mid=W/2
  const full=book.level>=3&&!b.raised
  const protecting=b.support==='flag'&&hero.id===m.player.id
  const allyFor=(id?:string)=>m.roster.find(q=>q.id===id&&
    (done?q.growth.earned&&!!(q.growth.goal||q.growth.before!==q.growth.level):!!q.growth.goal))
  const ally=allyFor(link.left.mate),other=allyFor(link.right.mate)
  const companion=ally??other
  const relay=m.party.find(q=>q.id===b.move?.pass)
  const tint=b.move?.key==='guard'?mint:gold
  const train=(q:typeof hero)=>done?(q.growth.before!==q.growth.level?'升级':'历练 +1'):
    q.growth.wins+1===q.growth.goal?'升级':'历练 +1'
  const leftTitle=net?'带它上船':ally?ally.name+' · '+train(ally):link.left.paw?'收爪印':link.left.star?full?'收星印':'点星光':'清雾'
  const mentoring=!!b.support&&hero.id===m.player.id&&b.support===other?.id
  const watch=protecting||mentoring
  const risk=!done&&b.support==='flag'&&m.race?.current&&!m.race.gain
  // The same stamps on both routes are a reward for the combo, not a reason to forfeit a rescue.
  const leave=!!(net||b.released)
  const rightTitle=leave?'放它走':protecting?'保住连星':mentoring?other!.name+' '+train(other!):link.right.star?(full?'收星印':'点星光'):other?other.name+' · '+train(other):link.right.paw?'收爪印':'清雾'
  function outcome(hit:typeof link.left){
    const q=allyFor(hit.mate)
    return [hit===link.right&&protecting?'保住 '+m.race!.current+' 星':risk?'连星归零':'',hit.net?'带'+m.stage.enemy+'上船':hit===link.right&&(net||b.released)?'放走'+m.stage.enemy:'',q?q.name+train(q):'',hit.paw?'爪印加一':'',hit.star?full?'收星印':'星光加一':''].filter(Boolean).join('、')||'清雾'
  }
  p.heading=hunt?'找到伙伴，点出'+m.stage.enemy+'或重新瞄准':
    (link.double?'双箭齐发':'星弓出击')+'，'+hero.name+'，最后一箭清雾，'+
    (done?outcome(shot.key==='paw'?link.left:link.right):(relay?relay.name+'接双箭，':'')+
      (link.together?outcome(link.left):'左边'+outcome(link.left)+'，右边'+outcome(link.right)))
  backdrop(p,rescueCoast(m),w,h,.54)
  c.fillStyle=p.grad(0,h,'#081934af','#1f235882','#041431ed');c.fillRect(0,0,w,h)
  for(let i=0;i<42;i++){
    const u=(i*17.1%42)/42,x=u*w,y=h*(1-(i*.631+t*.06)%1)
    p.star(x,y,1.6+Math.cos(t*2+i),i%3?'#91eafa97':'#ffe69dbb')
  }
  if(m.ringOffer||shot?.ring)return ringField(p,u,w,h,now)
  p.pane((w-W*scale)/2,(h-H*scale)/2,scale,W,H,()=>{
    const monsterY=wide?83:117,r=wide?50:60,y=wide?154:267,bow=wide?216:392
    const spread=wide?172:97,base=wide?302:492
    const header=wide?mid-224:mid
    const caption=hunt?'找到'+m.stage.enemy:m.gathering?'捞贝 · 收弓':m.freeShot&&link.double?'合击 · 双箭':m.duel&&link.double?m.duet!.label+' · 双箭':m.intercept&&link.double?m.intercept.name+' · 双箭':
      relay&&!done?relay.name+'接双箭':link.double?'双箭齐发':'星弓出击'
    p.box(header-92,7,184,38,19,'#071e3dda','#8aafcd',1.4)
    p.text(caption,header,25,20,gold,'center',163)
    if(m.intercept&&!hunt&&(!m.duel||link.double)){
      const actor=m.party.find(z=>z.id===(m.duel?hero.id:m.intercept?.to))!
      const X=header+74
      p.circle(X,26,16,ink,gold);p.sprite(actor.index,X,40,29)
    }
    if(!done){
      const off=p.button('pause','暂停',W-50,0,50,50)
      p.circle(W-25,25+off,18,ink,'#9ac6e0')
      for(const s of [-1,1])p.box(W-27+s*4,18+off,4,14,1,paper)
    }
    const choice=(x:number,Y:number,R:number,color:string)=>{
      glow(p,x,Y,R*1.7,color,.47)
      p.circle(x,Y,R,'#103361f2',color,2.3)
      ring(p,x,Y,R+5,color,1.5,1,t,4.9)
      ring(p,x,Y,R-4,'#ffffffbe',2,1,3.6,1.1)
      p.circle(x-R*.55,Y-R*.61,R*.09,white)
    }
    const centerY=monsterY+Math.sin(t*3)*3
    const arrow=(from:number,to:number,x:number,X:number,tint:string,live:boolean)=>{
      const a=u.reduced?.36:t*1.1%1
      p.line([x,from,X,to],live?tint+'af':'#d2ebff69',live?3:1.5)
      if(!done){
        const d=a*.72+.14
        const cx=x+(X-x)*d,cy=from+(to-from)*d
        c.save();c.translate(cx,cy);c.rotate(Math.atan2(to-from,X-x))
        p.line([-6,-5,3,0,-6,5],live?white:tint,2.8);c.restore()
      }
    }
    if(!hunt){
      // Carry the reserved mist on the string instead of starting a new health bar.
      const y0=centerY+r*.60,y1=bow-12
      for(const sign of [-1,1]){
        const ray=[mid,y0,mid+sign*22,y0+32,mid+sign*12,(y0+y1)/2,mid,y1]
        p.line(ray,'#a48aff45',10);p.line(ray,'#ecd9ff95',1.8)
        const a=u.reduced?.5:((t*.7+(sign>0?.5:0))%1)
        flare(p,mid+sign*Math.sin(a*Math.PI)*13,y0+(y1-y0)*a,6,'#edd4ff')
      }
    }
    rays(p,mid,centerY,r*1.68,-t*.16,'#ceaaff',.51)
    ring(p,mid,centerY,r+4,'#bdabfa',2,1,t*.75,5.3)
    ring(p,mid,centerY,r+9,'#cfffff',1,1,-t,3.2)
    c.save();c.translate(mid,centerY)
    const z=r*.013*(1-.69*Math.max(0,(f-.52)*2))
    c.scale(z,z);monster(p,m.pose!,t);c.restore()
    const mark=monsterY+r-1
    const mistX=wide&&link.together&&!done&&!hunt?mid+188:mid,mistY=mistX===mid?mark:53
    p.box(mistX-44,mistY-12,88,26,12,ink,'#bea0ee')
    // Show stamps common to rescue and release once, out of the choice circles.
    const shared=leave&&!done&&!hunt
    const sharedPaw=shared&&link.left.paw&&link.right.paw
    const sharedStar=shared&&link.left.star&&link.right.star
    if(sharedPaw||sharedStar){
      const gap=sharedPaw&&sharedStar?18:0
      if(sharedPaw)paw(p,mistX-gap-6,mistY,9,mint)
      if(sharedStar)p.star(mistX+gap-6,mistY,10,gold)
      for(const x of gap?[-gap,gap]:[0])p.text('+',mistX+x+8,mistY-1,14,white)
    }else p.text(done?'雾散了':b.move?'余雾 '+(b.held!-b.move.damage):'最后一箭',mistX,mistY,15,paper)
    if(b.move&&!done&&!hunt){
      const v=b.move,guard=v.key==='guard',color=guard?mint:gold
      const actor=m.roster.find(q=>q.id===v.family)!
      const x=mid+(guard?-1:1)*(wide?88:101),y=wide?56:104
      const f=age(u,'intervene',480,now)
      p.circle(x,y,27,ink,color,2)
      p.sprite(actor.index,x,y+19,47)
      if(guard)artPart(p,'shield',x-21,y+12,23)
      else p.star(x+21,y+12,13,gold)
      const support=m.roster.find(q=>q.id===v.support)
      if(support){
        const X=x+42
        p.circle(X,y+26,17,ink,mint)
        p.sprite(support.index,X,y+39,30)
        p.icon('go',X+16,y+20,16,mint)
      }
      if(v.damage)p.text('−'+v.damage,x,y+40,17,color,'center',56,800,ink)
      if(f>0&&f<1){stream(p,x,y,mid,centerY,f,10,color,5);spray(p,mid,centerY,98,f,color,14)}
    }
    const match=b.match!
    if(m.freeShot||m.gathering){
      p.circle(mid+58,mark,13,ink,gold,1)
      shell(p,mid+58,mark,11)
      p.text('+3',mid+83,mark,15,gold,'center',32,800,ink)
    }
    if(m.race&&!b.support){
      pennant(p,mid-58,mark,13,m.race.tier,m.race.weave?.start)
      m.race.shots?.forEach((hit,i)=>{
        const x=mid+60+i*28
        p.circle(x,mark,11,ink,hit?mint:'#ff907b',1.8)
        if(hit)p.icon('check',x,mark,16,mint)
        else for(const d of [-1,1])p.line([x-4,mark+4*d,x+4,mark-4*d],'#ff907b',2.6)
      })
      if(m.race.gain)p.text('+'+m.race.gain,mid-83,mark,15,gold,'center',32,800,ink)
    }else if(!m.race&&match.linked&&!m.scales.rainbow.includes(m.stage.node)){
      rainbowGem(p,mid-58,mark,12)
      p.text('+2',mid-83,mark,15,gold,'center',32,800,ink)
    }
    const emblem=(element:string,role:string,x:number,y:number)=>{
      const use=match.kind===0||match.kind===3,lit=use?elementLight(element):paper
      p.circle(x,y,12,ink,lit,1.6)
      if(use){
        if(element==='焰')sigil(p,'bolt',x,y,16,lit)
        else if(element==='芽')p.line([x-6,y+5,x-5,y-4,x+6,y-7,x+4,y+4,x-4,y+6],lit,2,true)
        else for(const s of [-1,1])p.line([x-7,y+2*s,x-2,y+2*s-2,x+3,y+2*s+1,x+7,y+2*s-1],lit,1.7)
      }else sigil(p,role==='愈'?'heart':role==='守'?'shield':'sword',x,y,16,role==='愈'?'#ff91b1':gold)
    }
    const showMatch=!b.support&&m.party.length>1&&!relay
    if(!hunt&&showMatch)emblem(match.target,match.wanted,mid+r*.88,centerY-r*.6)
    if(hunt){
      const Y=wide?208:304
      for(const j of [0,1,2]){
        const x=mid+(j-1)*(wide?167:113),R=wide?49:46,lit=j===b.lane
        const yy=Y+Math.sin(t*3+j)*4
        if((u.popped??0)&(1<<j)){ring(p,x,Y,23,'#a7eff488',1.5,.36);continue}
        const off=p.button('bubble-'+j,lit?m.stage.enemy:'海泡泡',x-R-7,Y-R-7,R*2+14,R*2+14)
        choice(x,yy+off,R,lit?mint:'#96bcfa')
        if(lit){
          p.sprite(foe,x,yy+R*.78,R*1.57)
          paw(p,x+R*.65,yy-R*.66,14)
        }else{
          const other=m.party[(b.lane+j)%m.party.length]
          c.save();c.globalAlpha=.49
          p.sprite(other.index,x,yy+R*.64,R*1.32)
          c.restore()
          for(const i of [-1,1])ring(p,x+i*19,yy+i*12,i===1?8:13,'#9cdeff',2)
        }
      }
      if(!wide){
        const center=mid,at=419
        p.line([center-25,at+35,center-8,at+11],'#643334',8)
        p.line([center-25,at+35,center-8,at+11],gold,4)
        for(const side of [-1,1])for(let i=-1;i<=1;i++)
          p.line([center+i*9-12*side,at-12,center+i*9+12*side,at+12],mint,1.5)
        ring(p,center,at,21,paper,3.5)
      }
      p.pill('unhook','重新瞄准',mid-75,wide?285:457,150,50,false,16)
      return
    }
    const joint=!done&&link.together
    const paired=joint&&link.double&&!link.left.mate&&!risk
    if(joint){
      const extent=spread+(wide?61:69)
      const Y=test?y:y+p.button('shoot-pair','双箭 · '+outcome(link.left),mid-extent,y-54,extent*2,wide?146:155)
      p.box(mid-extent,Y-53,extent*2,wide?143:146,38,wide?'#124b6978':'#124b69c9',tint,2)
      p.line([mid-spread,Y,mid+spread,Y],tint,4)
    }
    for(const d of [-1,1]){
      const left=d<0,x=mid+spread*d,col=left?mint:leave?'#b2c9df':watch?gold:'#9cdcff',R=wide?44:51
      const picked=done&&(left?b.result!.paw:b.result!.star)
      const title=left?leftTitle:rightTitle
      const benefits=left?link.left:link.right
      const old=left?!benefits.paw:!benefits.star
      const label=(link.double?'双箭 · ':'')+outcome(benefits)
      const off=done||joint||test?0:p.button(left?'shoot-paw':'shoot-star',label,x-R-20,y-R-10,R*2+40,R*2+57)
      const yy=y+off
      const both=link.double&&(!net||left&&link.left.star&&!full)
      // The rescue net is only cast on the left. A star shot never takes that route.
      const via=left&&done&&!shot.net&&shot.key==='star'
      const tracing=side===d||!!test&&watch&&!left
      const live=!!picked||!done&&(tracing||both)
      c.save()
      if(side&&side!==d&&!joint||done&&!picked)c.globalAlpha*=.43
      if(tracing||picked){
        glow(p,x,yy,R*1.65,col,.69)
        ring(p,x,yy,R+7,col,3.5)
      }
      if(!done||picked){
        // A single growth arc on the pupil, a single arrow behind the label.
        arrow(bow+10,yy,mid,x,col,live||mentoring&&!left&&!joint&&side!==-1)
        arrow(yy,centerY+(yy-centerY)*.29,x,mid+(x-mid)*.29,col,live)
      }
      choice(x,yy,R,col)
      if(left){
        if(net&&!via||ally){
          p.sprite(net?foe:ally!.index,x,yy+R*.64,R*1.48)
          if(net){
            lifeline(p,x,yy,R*.79,t)
            if(ally){
              p.circle(x-27,yy+30,18,ink,mint)
              p.sprite(ally.index,x-27,yy+44,34)
            }
          }else if(ally){
            const g=ally.growth,after=done?g.wins:g.wins+1
            const goal=done&&g.before!==g.level?g.wins:g.goal!
            const length=R*1.24,X=x-length*.5,Y=yy+R*.52
            p.box(X-2,Y-2,length+4,12,6,ink)
            p.box(X,Y,length,8,4,'#58728b')
            p.box(X,Y,length*after/goal,8,4,gold)
            if(after>1)p.box(X,Y,length*(after-1)/goal,8,4,mint)
            p.icon('go',x+R*.65,yy-R*.55,19,mint)
          }
        }else if(!old)paw(p,x,yy,R*.58)
        else if(link.left.star)p.star(x,yy,R*.51,gold)
        else cloud(p,x,yy,R*.47)
      }else{
        if(leave){
          const dx=u.reduced?0:Math.sin(t*2)*2
          p.sprite(foe,x-R*.15+dx,yy+R*.49,R*1.08,false,true)
          p.icon('go',x+R*.55+dx,yy,25,paper)
          p.line([x-28,yy+R*.57,x-14,yy+R*.62,x,yy+R*.57,x+14,yy+R*.62,x+28,yy+R*.57],mint,2)
          if(protecting)starShield(p,x+R*.71,yy-R*.58,19,m.race!.current)
          else if(benefits.star&&!sharedStar){
            p.circle(x+R*.74,yy-R*.57,16,ink,gold,1.6)
            p.star(x+R*.74,yy-R*.57,12,gold)
          }
        }else if(protecting){
          const badge=!done&&watch&&net
          starShield(p,x-(badge?6:0),yy-(badge?7:0),R*(badge?.70:.82),m.race!.current)
        }else if(mentoring){
          glow(p,x,yy,R*.87,mint,.47)
          const g=other!.growth
          pupil(p,x,yy,R*.78,other!.index,g.wins-Number(done),done&&g.before!==g.level?g.wins:g.goal??10,done)
          progressSteps(p,x,yy+R*.82,R*1.38,g.wins-Number(done),done&&g.before!==g.level?g.wins:g.goal??10,done)
          if(done&&f<1)flare(p,x+R*.59,yy+(1-f)*R*.34,9*Math.sin(f*Math.PI),gold)
        }else if(old){
          // No new star on this side. Never cover the cost or promise a duplicate.
          if(other)p.sprite(other.index,x,yy+R*.64,R*1.48)
          else if(benefits.paw)paw(p,x,yy,R*.53)
          else cloud(p,x,yy,R*.47)
        }else if(m.pets.nest?.eggs[k]?.step===2)familiar(p,x,yy-5,R*.64,k)
        else{
          // A star is a mark, never a picture of the rare egg.
          glow(p,x,yy-5,R*.84,gold,.9)
          p.star(x,yy-5,R*.53,'#e89438');p.star(x,yy-7,R*.46,gold)
          flare(p,x-5,yy-13,8,white)
        }
        if(other&&(leave||!mentoring&&!old)){
          p.circle(x-R*.73,yy-R*.62,18,ink,mint,2)
          p.sprite(other.index,x-R*.73,yy-R*.62+14,32)
        }
        // Island light is distinct from a protected streak. Show only a real gain here.
        if(!leave&&watch&&benefits.star){
          const X=x+R*.71,A=yy-R*.65
          p.circle(X,A,14,ink,gold,1.7)
          p.star(X-3,A,9,gold);p.text('+',X+7,A-1,13,white)
        }
        if(!watch&&!leave&&!old)for(let i=0;i<3;i++){
          const px=x+(i-1)*19,py=yy+R*.67
          const next=!done&&!b.oldStar&&i===book.level
          p.star(px,py,9,i<book.level?gold:next?white:'#597087')
          if(next){
            p.star(px,py,6,ink);p.text('+',px,py,12,gold)
          }
        }
      }
      const text=via?(ally?leftTitle:link.right.paw?'收爪印':'清雾'):title
      const labelW=text.length>6?146:118
      if(!paired){
        p.box(x-labelW*.5,yy+R+4,labelW,30,15,col,white)
        p.text(text,x,yy+R+18,17,ink,'center',labelW-8)
      }else if(!left){
        p.box(mid-75,yy+R+4,150,30,15,gold,white)
        p.text('双箭齐发',mid,yy+R+18,17,ink)
        p.circle(mid,yy,17,ink,gold,2)
        p.text('+',mid,yy,26,gold)
      }
      if(!done&&net&&left){
          const hull=[x-36,yy+17,x-23,yy+36,x+23,yy+36,x+36,yy+17]
          p.line(hull,ink,10)
          p.line(hull,mint,5)
          p.icon('heart',x,yy+29,16,'#ff829b')
      }
      if(risk&&(protecting||joint)&&left){
        const X=x,Y=yy-R*.87
        p.box(X-50,Y-14,100,28,12,'#301f32','#ffa78a',1.7)
        p.star(X-36,Y,10,gold)
        p.text(String(m.race!.current),X-13,Y,16,gold,'center',25)
        p.icon('go',X+10,Y,16,paper)
        p.text('0',X+32,Y,19,'#ffad8a')
      }
      if(!done&&!sharedPaw&&!old&&left&&(ally||net)&&!(risk&&ally&&net)){
        const X=x-R*.73,Y=yy+R*(risk?.6:-.65)
        p.circle(X,Y,14,ink,mint,1.7);paw(p,X-3,Y,7,mint);p.text('+',X+7,Y-2,13,white)
      }
      if(!done&&!paired&&(link.double||b.move)&&(left?!sharedStar&&benefits.star&&!full&&(!old||net||ally):!sharedPaw&&benefits.paw&&(!old||other||watch))){
        // Alternate benefit, not a second automatic capture.
        const X=x+(left?1:-1)*(R-2),Y=yy+R*.43
        p.circle(X,Y,14,ink,gold,2)
        if(left)p.star(X,Y,9,gold)
        else paw(p,X,Y,9,mint)
      }
      if(picked){
        if(left&&shot.net){
          ring(p,x,yy,R*(1.44-f*.64),paper,3.5)
          for(const side of [-1,1])for(const j of [-1,0,1])
            p.line([x+j*R*.36-R*.34*side,yy-R*.53,x+j*R*.36+R*.34*side,yy+R*.53],mint+'aa',2)
          p.icon('heart',x+R*.56,yy-R*.59-21*f,19+9*f,'#ff739e')
        }
        const v=clamp(f*2,0,1)
        stream(p,mid,bow,x,yy,v,13,col,5)
        if(f>.4)stream(p,x,yy,mid,centerY,Math.min(1,(f-.4)*2),13,col,6)
        spray(p,x,yy,R*1.77,Math.max(0,f*1.7-.55),col,16)
        p.circle(x+R*.72,yy+R*.62,13,ink,mint,2)
        p.icon('check',x+R*.72,yy+R*.62,18,mint)
      }
      c.restore()
    }
    if(risk&&!protecting&&!joint){
      // The lost streak is shared by both shots when the guard leaves.
      const Y=wide?y+6:y+17
      p.box(mid-43,Y-16,86,32,14,'#301f32','#ffa78a',1.8)
      starShield(p,mid-25,Y,13,m.race!.current)
      p.icon('go',mid,Y,14,paper)
      starShield(p,mid+24,Y,13,0)
    }
    if(joint&&!paired){
      p.circle(mid,y,22,ink,tint,2.5)
      p.icon('bolt',mid,y,25,tint)
      p.box(mid-34,wide?y-43:y+24,68,24,12,ink,tint)
      p.text(link.left.star&&link.left.paw?'一起收':'发射',mid,wide?y-31:y+36,15,tint)
    }
    // The nock sits above the selected portrait. Gold limbs frame the same
    // two endpoints as the touch targets even when motion is disabled.
    const color=elementLight(hero.element)
    glow(p,mid,bow,56,color,.66)
    for(const d of [-1,1]){
      const line=[mid,bow-11,mid+d*20,bow-14,mid+d*37,bow-9,mid+d*48,bow-23]
      p.line(line,'#542c48',9);p.line(line,gold,6);p.line(line,white,1.5)
      p.line([mid+d*48,bow-23,mid,bow+14],paper,1.65)
      flare(p,mid+d*48,bow-23,6,gold)
    }
    flare(p,mid,bow-11,10+Math.sin(t*5)*2,gold)
    if(staged&&!joint){
      const dy=p.button('fireBow-'+hero.id+'-'+(m.round-1)+'-'+staged,'发射，'+outcome(staged==='paw'?link.left:link.right),mid-54,bow-29,108,52)
      p.box(mid-53,bow-28+dy,106,50,23,'#173553',gold,2)
      p.icon('bolt',mid-28,bow-3+dy,20,gold);p.text('发射',mid+9,bow-3+dy,17,paper)
    }
    if(f>.55)spray(p,mid,centerY,100,(f-.55)*2,white,23)
    const gap=wide?138:113
    for(const [j,q] of m.party.entries()){
      const x=mid+(j-(m.party.length-1)/2)*gap,active=hero.id===q.id,col=elementLight(q.element),duo=b.slots[j].double
      const pass=relay===q&&!done
      const selected=!!b.support&&chosen===q.id
      const perk=b.support&&q.id===m.player.id?b.support==='flag'?' 可保住连星':' 可带练'+m.roster.find(v=>v.id===b.support)?.name:''
      const dy=done?0:p.button('archer-'+q.id,q.name+(pass?' 接棒双箭':duo?' 双箭':' 出击')+perk,x-52,base-48,104,97,selected)
      const Y=base+dy
      if(active){
        p.line([x,Y-25,mid,bow+14],gold,2)
        glow(p,x,Y,51,col,.61)
      }
      if(active&&b.support)p.line([x-38,Y+44,x+38,Y+44],gold,2.5)
      else p.box(x-49,Y-45,98,91,22,p.grad(Y-45,91,active?'#436689':'#223e64','#071b34'),active?gold:'#6582ad',active?3:1)
      p.sprite(q.index,x,Y+18,62)
      p.text(q.name,x,Y+31,15,active?gold:paper,'center',89)
      if(pass){
        p.box(x-23,Y-47,46,20,8,tint,ink)
        p.text('接棒',x,Y-37,14,ink)
        if(!active)ring(p,x,Y,46,tint,2.5,1,t,3.6)
      }else if(showMatch)emblem(q.element,q.role,x+36,Y-32)
      if(duo){
        p.box(x+14,Y-18,37,21,9,gold)
        for(const s of [-1,1]){
          const xx=x+32+s*6
          p.line([xx,Y-1,xx,Y-13,xx-4,Y-8,xx,Y-13,xx+4,Y-8],ink,2.1)
        }
      }
      if(companion?.id===q.id&&(!done||b.result?.mate===q.id)){
        // The matching badge stays over the beneficiary when changing shooter.
        const X=x-35,A=Y-30
        p.circle(X,A,14,ink,mint,1.7)
        p.text('+1',X,A,14,mint)
        if(done&&b.result?.mate===q.id&&f>.35){
          const start=mid+spread*(shot?.key==='star'?1:-1)
          stream(p,start,y+19,X,A,(f-.35)/.65,31,mint,4)
        }
      }
      if(active)medal(p,test&&hero.id!==chosen?'swap':'check',x-36,Y-32,11)
      else if(perk){
        if(b.support==='flag')starShield(p,x+34,Y-30,16,m.race!.current)
        else {
          const child=m.roster.find(v=>v.id===b.support)!
          pupil(p,x+34,Y-30,16,child.index,child.growth.wins,child.growth.goal??10)
        }
      }
      if(!active&&companion?.id!==q.id&&match.linked&&q.id===match.opener)medal(p,'swap',x-36,Y-32,11)
    }
  })
}
