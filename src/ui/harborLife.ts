import {spread,type Paint,paper,gold,ink,mint,white} from './paint.ts'
import {artPart,medallion,panel,tablet} from './atelier.ts'
import {cargo,shipment,pennant} from './tale.ts'
import {flare,glow,ease,unit,stream} from './shine.ts'
import {finger} from './pictures.ts'
import {emblem} from './emblem.ts'
import {cabin,crestWave} from './rigging.ts'
import {relic} from './tideArt.ts'
import type {Frame} from './model.ts'
import {tools,source,fire,codeOf,board,emptyRun,surge,havens,pearlAt,pearlGoal,tow,lee} from '../domain/homeward.ts'
import {tidePath} from '../domain/currents.ts'
import type {Skill} from '../domain/content.ts'
type Model=Frame['model']

export const mail=['','月光邮局','不熄的炉火','归航星座']
export const helped=(m:Model,id:string)=>m.pets.memories[id]?.kind==='harbor'
export const landed=(m:Model)=>m.island.filter(d=>m.fleet[d.node]===2).length
export const cargoCount=(m:Model)=>m.area?m.island.slice(0,5).filter(d=>m.fleet[d.node]===2).length:Math.min(5,m.cleared)
export function convoyIcon(p:Paint,x:number,y:number,s=1){
  for(const k of [-1,1]){
    const cx=x+k*9*s,cy=y+k*2*s
    artPart(p,'boat',cx,cy+4*s,22*s)
    pennant(p,cx-2*s,cy-7*s,.36*s,k>0,p.time)
  }
}
export function harborBadge(p:Paint,id:string,x:number,y:number){
  p.circle(x,y,13,ink,gold,1.5)
  cargo(p,id==='F05'?1:2,x,y,17)
}

function windowAt(p:Paint,w:number,h:number,title:string,a:number){
  const {side,gap,width:W,center:x}=spread(w,h,484)
  const y=(h-(side?328:508))/2,b=W-38,l=x-b/2,t=p.time
  panel(p,x-W/2,y,W+gap,side?328:508)
  p.heading=title
  p.text(title,x,y+38,22,gold,'center',b-92)
  const exit=l+b+gap-17,dy=p.button('close','返回',exit-24,y+14,48,48)
  medallion(p,exit,y+38+dy,19);p.icon('back',exit,y+38+dy,20)
  const c=p.c
  c.save();p.box(l,y+74,b,236,16,ink);c.clip()
  const bg=[0,4,6,8][a]
  if(!a)p.crop(p.images.vista,0,0,1536,1024,l,y+74,b,236)
  else p.crop(a<3?p.images.horizon:p.images.night,2,2+(bg%4?512:0),764,508,l,y+74,b,236)
  p.box(l,y+74,b,236,16,p.grad(y+74,236,'#030c2e38','#0732556e','#061837e0'))
  for(let j=0;j<18;j++)p.star(l+12+(b-24)*((j*.35)%1),y+87+(t*13+j*53)%199,j%3+1)
  c.restore()
  return {x,y,b,l,t,gap}
}

export function shoreScene(p:Paint,u:Frame,w:number,h:number){
  const m=u.model,id=u.focus,fish=id==='F05',a=fish?1:2,pet=m.roster.find(r=>r.id===id)!
  const done=u.tab===1,found=helped(m,id)
  let {x,y,b,l,t,gap}=windowAt(p,w,h,fish?'水下的回信':'最后一盏岸灯',a)
  const k=!done?0:u.reduced?1:ease(unit((Date.now()-(u.demoAt??0))/740))
  const target=(m.lap+(fish?1:2))%3
  const button=(j:number)=>'shorePick-'+id+'-'+j
  const xx=(j:number)=>l+b*(j+.5)/3
  for(let j=0;j<3;j++){
    const q=xx(j),v=y+211,hit=j===target,miss=u.missed===button(j)
    if(!done)p.button(button(j),fish?'水纹 '+(j+1):'岸灯 '+(j+1),q-b*.15,v-48,b*.3,91)
    if(fish){
      for(let i=0;i<3;i++){
        const r=17+(i+Math.sin(t*4)*.32)*6
        crestWave(p,q,v+i*6,r,t+i)
      }
      if(hit){
        glow(p,q,v-7,39,mint,.7)
        cargo(p,1,q,v-3-65*k,24+21*k)
      }else artPart(p,'bubble',q,v-3,20)
    }else{
      artPart(p,'board',q,v+37,55,9)
      cabin(p,q,v,.79,!hit||k>.45,t)
      if(!hit||k>.45){
        p.line([q-10,v+48,q+9,v+48],gold,3)
        p.line([q-6,v+54,q+5,v+54],gold,2)
      }
      if(hit&&k)flare(p,q,v,12*k,gold)
    }
    if(miss)p.icon('back',q,v-47,24,mint)
    if(hit&&done)p.icon('check',q+22,v-46,26,mint)
    if(hit&&!done){
      p.circle(q,v,36,'#ffffff00',gold,2)
      finger(p,q+12,v+17,t)
    }
  }
  const actor=x+(xx(target)-x)*k
  if(!fish&&k>0&&k<1)stream(p,x,y+263,xx(target),y+209,k,65,gold,4)
  p.sprite(pet.index,actor,y+304-27*k+Math.sin(t*3)*3,67+15*k)
  if(done&&k>.8)for(let i=0;i<7;i++)flare(p,actor+Math.cos(i)*34,y+244+Math.sin(i)*36,5+i%4,gold)
  if(gap){x+=gap;l+=gap;y-=237}
  p.text(pet.name,x,y+339,21,gold)
  p.text(done?(fish?'捞到了！飞鳐寄来的平安信。':'三盏岸灯齐了，小船能认出码头了。'):
    fish?'水纹下面，有一封信在闪。':'岸边少了一束光。',x,y+378,17,paper,'center',b)
  if(found){harborBadge(p,id,x-48,y+411);p.text('归港合影',x+17,y+411,15,mint)}
  if(done){
    p.pill('shoreAgain','再来',l,y+437,b*.37,50)
    p.pill('shoreDone','返回小游戏',l+b*.37+8,y+437,b*.63-8,50,true)
  }
}

// The same two/three strokes as the playable route. The board shows both
// courses before committing a voyage, including which one needs a signal.
export function convoy(node:string,alt:boolean){
  const area=Number(node[0])-1
  const state={id:'/wake24/',node,sea:area===3&&alt?{coast:true as const}:{}}
  const r=tidePath(state)!
  const signal=area===1?alt:area===2?r.armored!==alt:alt
  const first=r.lane==='light'?'light':'guard'
  const second=first==='light'?'guard':'light'
  const actions:Skill[]=area===1?alt?[second,first]:[first,second]:
    area===2?alt?['light','light','burst']:['light','guard']:alt?['light']:r.wind
  const route=tidePath({...state,sea:{...state.sea,signal:signal?0:undefined},turns:actions.map(skill=>({skill,active:'F01'}))})!
  return {actions,route,signal,coast:!!state.sea.coast,
    name:area===1?alt?'拨镜':'顺光':area===2?alt?'双火破冰':'趁热护船':alt?'沿岸点灯':'迎风接力'}
}
export function harborLights(p:Paint,x:number,y:number,a:number,count:number,s:number){
  const c=p.c,t=p.time;c.save();c.translate(x,y);c.scale(s,s)
  for(let j=0;j<6;j++){
    const q=(j-2.5)*36,v=-Math.sin(j*Math.PI/5)*27
    if(j&&a===3)p.line([q-36,-Math.sin((j-1)*Math.PI/5)*27,q,v],j<count?gold:'#8497bd',2)
    if(j>=count)p.circle(q,v,10,ink,'#8cacba',1.3)
    else if(a===2)cabin(p,q,v,.48,true,t+j)
    else if(a===3){glow(p,q,v,23,gold);p.star(q,v,11,white)}
    else cargo(p,a,q,v+Math.sin(t*3+j)*3,25)
  }
  c.restore()
}

export function manifest(p:Paint,u:Frame,w:number,h:number){
  const m=u.model,a=m.area,n=u.tab%6,alt=u.tab>=6,count=landed(m)
  const {x,y,b,l,t}=windowAt(p,w,h,mail[a]+' · 双船 '+count+'/6',a)
  const d=m.island[n],boat=m.fleet[d.node]
  const mid=y+173
  harborLights(p,x,mid-41,a,count,Math.min(1.48,b/240))
  p.box(l+3,y+160,b-6,150,14,'#031d34cf')
  for(const [j,d] of m.island.entries()){
    const dx=b/6,X=l+(j+.5)*dx,on=m.fleet[d.node]===2,locked=j>=m.cleared
    const v=y+197+p.button('cargo-'+j,d.node+' '+(locked?'未到达':on?'两船到港':'接回小艇'),X-dx/2,y+168,dx,60,locked)
    p.circle(X,v,20,on?'#0f625b':ink,n===j?gold:on?mint:'#6788a6',n===j?3:1)
    if(locked)p.icon('lock',X,v,20,paper)
    else if(on)convoyIcon(p,X,v,.83)
    else{artPart(p,'boat',X,v,30);pennant(p,X+1,v-14,.61,true,t)}
    if(m.beacons.includes(d.node))p.star(X+14,v-15,8,gold)
    p.text(d.node,X,v+30,13,n===j?gold:paper)
  }
  p.text(d.name,x,y+259,18,white)
  p.text(boat===2?shipment(a,n)+'已送到，'+['','信箱里有回音了！','岸边又亮了一盏灯！','星光连得更远了！'][a]:
    '小艇还在湾里等你。',x,y+287,15,mint,'center',b-16)
  if(n<5){
    for(const i of [0,1]){
      const route=convoy(d.node,!!i),selected=!!i===alt,W=(b-8)*.5,L=l+i*(W+8)
      const cy=y+321+p.button('courseView-'+i,route.name,L,y+321,W,101)
      tablet(p,L,cy,W,101,selected?'#175869':'#253952','#0a2947',selected?gold:'#5e869c',selected)
      const cx=L+W*.5
      p.text(route.name,cx,cy+24,16,selected?gold:paper)
      const gap=Math.min(36,(W-10)/(route.actions.length+Number(route.signal))),q=cx-(route.actions.length-1+Number(route.signal))*.5*gap
      if(route.signal)relic(p,a+1,q,cy+65,gap*.88)
      route.actions.forEach((s,j)=>emblem(p,m.squad[0].id,['light','guard','burst'].indexOf(s),q+gap*(j+Number(route.signal)),cy+65+gap*.45,gap*.96))
      if(selected)p.icon('check',L+15,cy+18,18,mint)
    }
  }else{
    p.text(['','月光折回时拨镜，或换伙伴接力。','雾散一半后，用大招把火送回去。','沿岸点灯后轻击，或连招接大招。'][a],x,y+369,16,paper,'center',b)
  }
  p.pill('loadBoat',(boat===2?'重走 ':'接回小艇  ')+d.node+'   ›',l,y+437,b,50,true,18,!m.eligible)
}

export function routeMark(u:Frame){
  const m=u.model,order=u.sailing
  if(m.tricks[m.player.id]?.relay||!order||order.node!==m.stage.node||!m.route||m.route.saved||m.boss)return
  const r=convoy(order.node,order.alt)
  if(m.screen==='story')return r.coast?'land-coast':'land'
  if(!m.sea||r.coast!==m.sea.coast||!m.moves.split('').every((s,i)=>r.actions[i]?.[0]===s))return
  if(r.signal&&!m.sea.used)return !m.moves&&m.sea.available?'signal':undefined
  if(r.signal!==m.sea.used)return
  return r.actions[m.moves.length]
}

export const requests=[
  '外海的救艇被三根浪绳缠住了！','倒影牵住渡船。镜子能同时解两根绳。',
  '冰把船封住了。灯火能同时融三处。','风把船往外推。星网能护住船身。',
  '四船脱困，吞潮鳐却卷起了巨浪。','追着散开的潮水，找回发光的珍珠。','双月照出藏在浪下的珠子。',
  '碎冰里还有一颗珠子！','借星光找到浪里的珠子。','这里的浪反着走。','最后两颗珍珠，藏在风眼里。'
]
export function distress(m:Model,i:number){
  const b=board(i,m.homeward.ports[i]?.run??emptyRun(m.homeward))!
  if(b.wave&&i===4)return tow(b)>=0?'小船被拖走了，先解拖船的那根绳！':'船已脱困，拦住剩下的浪！'
  if(b.wave&&i===10)return lee(b,0)>=0?'风停了一拍，趁现在驶进避风处！':'风又来了，先拦住浪头。'
  if(b.pearls<pearlGoal(b)&&pearlAt(b)<0)return '只剩一根绳，拦住浪头！'
  if(i>=5&&b.pearls===(i===10?2:1))return '珍珠收齐了，解开剩下的绳结。'
  if(i===0&&b.edition===33&&pearlAt(b)>=0&&!b.spent)return '用锤敲珍珠，弹回去挡浪！'
  return requests[i]
}
export function toolScene(p:Paint,u:Frame,w:number,h:number){
  const m=u.model,i=Number(u.focus),practice=u.stack.at(-1)?.panel!=='breakers'
  const a=practice?i:([0,1,2,3,0,0,1,2,3,1,3][i])
  const {l,b,t,x,y}=windowAt(p,w,h,practice?'试一试  '+tools[a]:havens[i],a)
  const s=practice?source(a,0,33):board(i,m.homeward.ports[i]?.run??emptyRun(m.homeward,!!u.challenge))!
  const hot=surge(s),picked=u.tab-1,opening=practice&&!a?pearlAt(s):hot,focus=picked<0?opening:picked
  const result=practice?fire(s,codeOf(m.squad[0].id),focus,a+1):s
  const q=picked<0?0:u.reduced?1:unit((Date.now()-(u.demoAt??0))/530)
  const mid=y+128
  for(let j=0;j<3;j++){
    const cx=l+b*(j+.5)/3,Y=y+234
    const hp=s.left[j],now=picked<0?hp:result.left[j]
    if(hp&&now){
      p.line([x,mid+9,cx,Y-3],ink,7)
      p.line([x,mid+9,cx,Y-3],hot===j?gold:'#e0ad67',4)
    }
    if(!hp){p.icon('check',cx,Y,30,mint);continue}
    if(practice)p.button('castDemo-'+j,'试打'+['左','中','右'][j]+'绳结',cx-b*.15,Y-40,b*.3,92)
    if(!now)glow(p,cx,Y,42,mint)
    if(j===hot){
      crestWave(p,cx,Y-33,35,t);p.line([cx-7,Y-43,cx,Y-35,cx+7,Y-43],gold,3)
    }
    p.circle(cx,Y,23,now?'#175879':'#146352',now?j===hot?gold:paper:mint,2.4)
    if(now)artPart(p,'wheel',cx,Y,35)
    else p.icon('check',cx,Y,30,mint)
    if(hp>now){
      p.text('−'+(hp-now),cx,Y-24-16*q,19,gold,'center',65,900,ink)
      if(q<1)stream(p,x,y+364,cx,Y,q,32,gold,4)
    }
    for(let n=0;n<hp;n++)p.box(cx+(n-(hp-1)/2)*10-4,Y+31,8,9,3,n<now?gold:ink,paper)
    if(j===pearlAt(s)&&picked!==j){glow(p,cx+15,Y-20,19,'#f38bff',.74);p.circle(cx+15,Y-20,10,'#e578db',paper,2);p.circle(cx+12,Y-23,3,white)}
  }
  artPart(p,'boat',x,mid,83)
  const info=practice?!a?'用锤敲珍珠，弹回去挡浪！':requests[a]:distress(m,i)
  p.text(info,x,y+337,16,paper,'center',b)
  p.heading+='。'+info
  if(practice){
    relic(p,a+1,x-65,y+386,41)
    p.text([picked>=0&&picked!==opening?'敲开一根绳':'珍珠弹回去','反射到旁边','三处一起烧','撒网挡浪'][a],x+24,y+386,18,gold)
    if(picked<0)finger(p,l+b*(opening+.5)/3+10,y+242,t)
    p.pill(picked<0?'castDemo-'+opening+'-primary':'clearDemo',picked<0?'试一招':'再试一次',l,y+437,b*.51,50,true)
    p.pill('closeDemo','收好',l+b*.51+8,y+437,b*.49-8,50)
  }else{
    const rule=pearlAt(s)>=0?'对准珍珠出手，才捞得到。':'对准浪头解绳，船就不会挨浪。'
    p.text(rule,x,y+387,17,gold,'center',b)
    p.pill('closeDemo','回到船上',l,y+437,b,50,true)
  }
}
