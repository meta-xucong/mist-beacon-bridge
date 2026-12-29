import {artPart} from './atelier.ts'
import {rainbowGem} from './whaleScale.ts'
import type {Frame} from './model.ts'
import {type Paint,ink,paper,mint,gold,white,clamp,tau} from './paint.ts'
import {elementLight,glow,rays,ring,stream,flare,spray,age} from './shine.ts'
import {monster,medal,sigil} from './fieldArt.ts'
import {familiar} from './starPets.ts'
import {backdrop} from './harbor.ts'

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
  backdrop(p,m.story.scene,w,h,.61)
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
      const off=p.button('cast-'+key,name,x-78,Y-68,156,187)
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
      if(strong){
        p.circle(x+45,yy-42,21,ink,color,2)
        p.sprite(crew.index,x+45,yy-26,37)
      }
      p.box(x-74,yy+58,148,49,19,'#071e3df7',color,2)
      p.text(name,x,yy+73,18,color,'center',137)
      const gain=guard?b.net&&strong?'一网救回':ward?'历练 +1':b.oldPaw?'爪印 ✓':'爪印 +1':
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
  const who=shot?.family??u.archer??m.player.id,hero=m.party.find(q=>q.id===who)??m.player
  const link=b.slots.find(q=>q.id===hero.id)!,net=link.left.net
  const hunt=!!u.fishing&&!done,foe=m.enemy===1?4:m.enemy
  const wide=w>h*1.32,W=wide?660:362,H=wide?352:556,scale=Math.min(w/W,h/H,1.7),mid=W/2
  const full=book.level>=3&&!b.raised
  const allyFor=(id?:string)=>m.party.find(q=>q.id===id&&
    (done?q.growth.earned&&!!(q.growth.goal||q.growth.before!==q.growth.level):!!q.growth.goal))
  const ally=allyFor(link.left.mate),other=allyFor(link.right.mate)
  const companion=ally??other
  const train=(q:typeof hero)=>done?(q.growth.before!==q.growth.level?'升级':'历练 +1'):
    q.growth.wins+1===q.growth.goal?'升级':'历练 +1'
  const leftTitle=net?(b.move?.safe?'直救':'救')+m.stage.enemy:ally?ally.name+' · '+train(ally):link.left.paw?'收爪印':'清雾'
  const rightTitle=link.right.star?(full?'收星印':'点星光'):other?other.name+' · '+train(other):'清雾'
  function outcome(hit:typeof link.left){
    const q=allyFor(hit.mate)
    return [hit.net?'套网救'+m.stage.enemy:'',q?q.name+train(q):'',hit.paw?'爪印加一':'',hit.star?full?'收星印':'星光加一':''].filter(Boolean).join('、')||'清雾'
  }
  p.heading=hunt?'找到伙伴，点出'+m.stage.enemy+'或重新瞄准':
    (link.double?'双箭齐发':'星弓出击')+'，'+hero.name+'，最后一箭清雾，'+
    (done?outcome(shot.key==='paw'?link.left:link.right):'左边'+outcome(link.left)+'，右边'+outcome(link.right))
  backdrop(p,m.story.scene,w,h,.54)
  c.fillStyle=p.grad(0,h,'#081934af','#1f235882','#041431ed');c.fillRect(0,0,w,h)
  for(let i=0;i<42;i++){
    const u=(i*17.1%42)/42,x=u*w,y=h*(1-(i*.631+t*.06)%1)
    p.star(x,y,1.6+Math.cos(t*2+i),i%3?'#91eafa97':'#ffe69dbb')
  }
  p.pane((w-W*scale)/2,(h-H*scale)/2,scale,W,H,()=>{
    const monsterY=wide?83:117,r=wide?50:60,y=wide?154:267,bow=wide?216:392
    const spread=wide?172:97,base=wide?302:492
    const header=wide?mid-224:mid
    const caption=hunt?'找到'+m.stage.enemy:m.intercept?m.intercept.name+' · 双箭':link.double?'双箭齐发':'星弓出击'
    p.box(header-92,7,184,38,19,'#071e3dda','#8aafcd',1.4)
    p.text(caption,header,25,20,gold,'center',163)
    if(m.intercept&&!hunt){
      const actor=m.party.find(z=>z.id===m.intercept?.to)!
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
      const a=t*1.1%1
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
    p.box(mid-44,mark-12,88,26,12,ink,'#bea0ee')
    p.text(done?'雾散了':b.move?'余雾 '+(b.held!-b.move.damage):'最后一箭',mid,mark,15,paper)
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
    if(match.linked&&!m.scales.rainbow.includes(m.stage.node)){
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
    if(!hunt&&m.party.length>1)emblem(match.target,match.wanted,mid+r*.88,centerY-r*.6)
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
    for(const d of [-1,1]){
      const left=d<0,x=mid+spread*d,col=left?mint:gold,R=wide?44:51
      const picked=done&&(left?b.result!.paw:b.result!.star)
      const title=left?leftTitle:rightTitle
      const benefits=left?link.left:link.right
      const old=left?!benefits.paw:!benefits.star
      const label=(link.double?'双箭 · ':'')+outcome(benefits)
      const off=done?0:p.button(left?'shoot-paw':'shoot-star',label,x-R-20,y-R-10,R*2+40,R*2+57)
      const yy=y+off
      const both=link.double&&(!net||left&&link.left.star&&!full)
      // The rescue net is only cast on the left. A star shot never takes that route.
      const via=left&&done&&!shot.net&&shot.key==='star'
      const live=!!picked||!done&&both
      if(!done||picked){
        arrow(bow+10,yy,mid,x,col,live)
        arrow(yy,centerY+(yy-centerY)*.29,x,mid+(x-mid)*.29,col,live)
      }
      choice(x,yy,R,col)
      if(left){
        if(net&&!via||ally){
          p.sprite(net?foe:ally!.index,x,yy+R*.64,R*1.48)
          if(net){
            const gx=x+R*.67,gy=yy-R*.61
            p.circle(gx,gy,16,ink,col,1.6)
            p.icon('heart',gx,gy,21,'#ff879c')
            ring(p,x,yy,R*.84,paper,1.7)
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
        else {p.icon('check',x,yy,37,mint)}
      }else{
        if(m.pets.nest?.eggs[k]?.step===2)familiar(p,x,yy-5,R*.64,k)
        else{
          // A star is a mark, never a picture of the rare egg.
          glow(p,x,yy-5,R*.84,gold,.9)
          p.star(x,yy-5,R*.53,'#e89438');p.star(x,yy-7,R*.46,gold)
          flare(p,x-5,yy-13,8,white)
        }
        if(other){
          p.circle(x+R*.73,yy-R*.62,18,ink,mint,2)
          p.sprite(other.index,x+R*.73,yy-R*.62+14,32)
        }
        for(let i=0;i<3;i++){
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
      p.box(x-labelW*.5,yy+R+4,labelW,30,15,col,white)
      p.text(text,x,yy+R+18,17,ink,'center',labelW-8)
      if(!done&&!old&&left){
        const X=x-R*.73,Y=yy-R*.65
        p.circle(X,Y,14,ink,mint,1.7);paw(p,X-3,Y,7,mint);p.text('+',X+7,Y-2,13,white)
      }
      if(!done&&(link.double||b.move)&&(left?benefits.star&&!full:benefits.paw)){
        // Alternate benefit, not a second automatic capture.
        const X=x+(left?1:-1)*(R-2),Y=yy+R*.43
        p.circle(X,Y,14,ink,gold,2)
        if(left)p.star(X,Y,9,gold)
        else paw(p,X,Y,9,mint)
      }
      if(old&&!left)medal(p,'check',x-R*.82,yy-R*.52,11)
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
      }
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
    if(f>.55)spray(p,mid,centerY,100,(f-.55)*2,white,23)
    const gap=wide?138:113
    for(const [j,q] of m.party.entries()){
      const x=mid+(j-(m.party.length-1)/2)*gap,active=hero.id===q.id,col=elementLight(q.element),duo=b.slots[j].double
      const dy=done?0:p.button('archer-'+q.id,q.name+(duo?' 双箭':' 出击'),x-52,base-48,104,97)
      const Y=base+dy
      if(active){
        p.line([x,Y-25,mid,bow+14],gold,2)
        glow(p,x,Y,51,col,.61)
      }
      p.box(x-49,Y-45,98,91,22,p.grad(Y-45,91,active?'#436689':'#223e64','#071b34'),active?gold:'#6582ad',active?3:1)
      p.sprite(q.index,x,Y+18,62)
      p.text(q.name,x,Y+31,15,active?gold:paper,'center',89)
      if(m.party.length>1)emblem(q.element,q.role,x+36,Y-32)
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
      if(active)medal(p,'check',x-36,Y-32,11)
      if(!active&&companion?.id!==q.id&&match.linked&&q.id===match.opener)medal(p,'swap',x-36,Y-32,11)
    }
  })
}
