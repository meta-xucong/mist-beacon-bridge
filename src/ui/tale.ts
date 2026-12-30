import {type Paint,spread,gold,ink,mint,paper,white} from './paint.ts'
import {artPart,panel,medallion} from './atelier.ts'
import {glow,flare} from './shine.ts'
import {braid,crestWave} from './rigging.ts'
import {shipWake} from './coast.ts'
import {evidence} from './storyArt.ts'
import {fogling} from './fogling.ts'
import {bridgeLoad,clasp,arch,hanger} from './transfer.ts'
import {breaker} from './weather.ts'
import type {Frame} from './model.ts'

type Model=Frame['model']
export function shipment(a:number,i:number){
  return ['灯油',i===5?'家书':'邮件','火种',i===5?'星图':'航图'][a]
}
const light=['#ffca5b','#60edff','#ff8c46','#cda4ff']
export const rescues=['点灯救小蟹','挡浪拉绳','取回铜扣','捞起绳头','敲钟报信','帮巨蟹撑桥']
export function objective(m:Model){
  if(m.reef?.hunt&&m.owned)return '守住码头'
  return !m.area?rescues[m.index]:m.boss?['','扶正航标','点燃窑炉','接起星光'][m.area]:m.story.repair
}
export function arrival(m:Model){
  if(m.reef?.current?.route)return m.reef.current.route==='fast'?'客船先过，油艇在左岸避风。塔里还有油！':'两艘船都过桥了，送来的油点亮了岸灯！'
  if(m.sea&&m.boss){
    const both=m.sea.boats===2
    if(m.area===1)return both?'航标扶正，邮船带着家书出发了！':sentHome(m)?'航标扶正，妈妈已经收到家书。':'航标扶正。邮船避风，小星带着信。'
    if(m.area===2)return both?'窑火融冰，小艇还点亮了岸灯！':'窑火化开了冰。小艇在湾里避风。'
    return (both?'两船进港！':'小艇避风。')+(sentHome(m)?'妈妈拿着家书接到了小星！':'小星把信亲手交给了妈妈！')
  }
  if(m.sea)return m.sea.boats===2?'两船到港，'+shipment(m.area,m.index)+'送到了！':'客船到港，小艇留在避风湾。'
  return m.story.end
}
export const sentHome=(m:Model)=>m.fleet['2-6']===2
export function ending(m:Model){
  if(m.area===1)return sentHome(m)?'妈妈收到小星的信了。北边的炉火却灭了。':'邮船避风，小星把信带在身边。'
  if(m.area===2)return sentHome(m)?'妈妈捧着家书，点亮了窗灯。':'妈妈在窗前点灯，等小星回家。'
  if(m.area===3){
    if(m.homeward.ports[10]?.best)return '风眼平静了。今夜，四座灯塔为你点亮。'
    if(m.homeward.ports[4]?.best)return '外海的船都回来了，潮水带来了珍珠。'
    if([0,1,2,3].every(i=>m.homeward.ports[i]?.best))return '四艘船脱困了。吞潮鳐正在逼近！'
    if([0,1,2,3].some(i=>m.homeward.ports[i]?.best))return '小星到家了，去接剩下的外海船吧！'
    return '小星和妈妈团聚了！外海又传来求救。'
  }
  if(!m.docking)return m.land.done
  return m.docking.route==='fast'?'油艇在左岸避风，存油点亮了灯塔。':'灯油送到了，岸灯和灯塔一起亮了！'
}

// Both the silhouette and the pennant distinguish the workboat in silent play.
export function pennant(p:Paint,x:number,y:number,s:number,tender:boolean,t:number){
  const c=p.c;c.save();c.translate(x,y);c.scale(s,s)
  const flap=Math.sin(t*4)*1.8
  p.line([0,16,0,-4],ink,3.8);p.line([0,16,0,-4],gold,1.6)
  const flag=tender?[0,-2,26,-2+flap,19,6+flap,26,13+flap,0,13]:[0,-2,25,5+flap,0,14]
  p.line([...flag,0,-2],ink,3.4);p.line([...flag,0,-2],white,2.1)
  p.line(flag,tender?'#008479':'#e3372b',0,true)
  if(tender)p.star(9,5.5,5.6,white)
  c.restore()
}
export function cargo(p:Paint,a:number,x:number,y:number,size:number){
  const c=p.c;c.save();c.translate(x,y);c.scale(size/40,size/40)
  glow(p,0,0,30,light[a],.63)
  if(a===1){
    c.rotate(-.16)
    p.box(-20,-14,40,28,3,'#ffe5ac','#734321',2)
    p.line([-19,13,-1,-2,19,13],'#b67c48',1.7)
    p.line([-19,-13,0,2,19,-13],'#fffceb',1,true)
    p.line([-19,-13,0,2,19,-13],'#92531c',1.7)
    p.circle(0,3,5,'#d32936',gold,1.6);p.star(0,2,3)
  }else if(a===3){
    c.rotate(.2)
    p.box(-18,-17,36,34,4,'#43366f',gold,2)
    p.line([-12,4,-4,-8,2,8,12,-5],paper,1)
    for(const [x,y] of [[-12,4],[-4,-8],[2,8],[12,-5]])p.star(x,y,5)
  }else if(a)artPart(p,'flame',0,0,29,44)
  else{
    p.box(-14,-17,28,35,6,p.grad(-17,35,'#ffdb77','#aa5525','#793514'),ink,2)
    for(const i of [-8,0,8])p.line([i,-15,i,16],'#6b371b',1.2)
    for(const y of [-14,11])p.box(-16,y,32,4,1,gold,ink,1)
    p.circle(0,1,10,'#004c52',paper,1.4)
    p.line([0,-7,5,1,4,5,0,7,-4,5,-5,1],gold,0,true)
    p.circle(-2,2,1.4,white)
  }
  c.restore()
}
export function vessel(p:Paint,x:number,y:number,a:number,small:boolean,t:number,scale:number,ashore=false,moored=false){
  const c=p.c;c.save();c.translate(x,y+Math.sin(t*2+(small?1:0))*1.6);c.scale(scale,scale)
  if(!moored)shipWake(p,0,0,86,t,.46)
  c.save();c.scale(1,-.29);c.globalAlpha*=.28;artPart(p,'boat',0,-41,100);c.restore()
  c.rotate(Math.sin(t*2)*.024)
  artPart(p,'boat',0,-41,100)
  pennant(p,5,-86,1.36,small,t)
  if(small)cargo(p,a,-15,-26,37)
  else for(const d of ashore?[1]:[-1,1]){
    c.save();c.translate(12*d,-22)
    p.box(-8,-1,17,11,5,d<0?'#c03927':'#176495',ink,1.6)
    p.line([-6,0,0,4,6,0],paper,2.4)
    p.circle(0,-8,11,'#622c27',ink,1.4)
    p.circle(1,-7,8.8,'#ffcd92','#743825',1)
    for(const j of [-1,1]){
      p.circle(2+j*3,-8,1.45,ink);p.circle(2+j*5,-5,1.6,'#fa8558')
    }
    p.line([1,-5,2,-4,4,-5],'#962e27',1.4)
    p.box(-10,-22,20,9,4,d<0?'#cc4935':'#276781',ink,1.3)
    p.box(-11,-16,25,4,2,d<0?gold:paper,ink,1)
    if(d<0){p.star(1,-18,4.3,gold);p.star(1,3,3,gold)}else p.circle(1,-18,2,white)
    c.restore()
  }
  c.restore()
}
export function plate(p:Paint,x:number,y:number,label:string,teal:boolean){
  const w=label.length*15+26
  p.box(x-w/2,y-12,w,24,11,teal?'#004b49':'#772e29',teal?mint:'#ffba78',1.5)
  p.text(label,x,y,14,white)
}

// Stage coordinates are shared by the story, the battle recap and reduced motion.
// The upper road, moving leaves and lower shipping lane never swap depth.
export function tendril(p:Paint,x:number,y:number,dx:number,dy:number,t:number){
  const c=p.c;c.save();c.translate(x,y);c.rotate(Math.atan2(dy,dx))
  const n=Math.hypot(dx,dy)
  for(let j=0;j<18;j++){
    const u=j/18,v=(j+1)/18,r=10-6*u
    const z=(k:number)=>Math.sin(k*6)*4+Math.sin(k*Math.PI)*(Math.sin(t*2)*2+5)
    const limb=[u*n,z(u),v*n,z(v)]
    p.line(limb,'#522a1b',r+2);p.line(limb,'#a35822',r)
    p.line([u*n,z(u)-r*.22,v*n,z(v)-r*.22],'#ffbd57',r*.24)
    if(j===6||j===13)artPart(p,'leaf',u*n,z(u)-8,17)
  }
  c.restore()
}
function span(p:Paint,cut:boolean,down:boolean,t:number,waiting=false){
  const c=p.c
  for(const d of [-1,1]){
    c.save();c.scale(d,1)
    artPart(p,'tower',102,106,31)
    artPart(p,'board',144,121,81,9)
    const angle=down?0:cut?1.01+.025*Math.sin(t*2):.84
    c.save();c.translate(102,119);c.rotate(angle)
    artPart(p,'board',-51,0,103,11)
    p.line([-100,-3,-4,-3],gold,1.4)
    c.restore()
    glow(p,102,65,22,'#ff992b',.85);flare(p,102,65,5,paper)
    artPart(p,'wheel',102,117,20)
    c.restore()
  }
  if(cut){
    const n=2*Math.sin(t*3)
    for(const d of [-1,1]){
      const ax=d*(13+n),ay=62+d*6
      braid(p,d*102,69,ax,ay,13,true,t)
      for(let i=-1;i<=1;i++){
        p.line([ax,ay,ax-7*d,ay+i*7],'#6e3021',3.6)
        p.line([ax,ay,ax-7*d,ay+i*7],gold,1.6)
      }
    }
    glow(p,0,60,26,'#ff611b',.8)
    for(const d of [-1,1])p.line([d*14,38,d*8,46],'#ffffb5',3)
    p.line([2,40,-6,61,3,60,-2,79,10,55,2,57,8,40],'#fffbd4',0,true)
  }else if(!down){
    for(const d of [-1,1])braid(p,d*99,68,0,97,9,true,t)
    if(waiting){
      c.save();c.globalAlpha=.33;artPart(p,'anchor',0,102,30);c.restore()
      p.circle(0,95,11,'#091e39',gold,2)
    }else artPart(p,'anchor',0,102,25)
  }
}
// The same hinge points stay on screen from the introduction to the
// saved fork. The anchor joins the cables above the navigable channel.
function loadSpan(p:Paint,enemy:number,t:number,fixed:boolean,progress:number){
  const c=p.c
  const b=bridgeLoad(fixed,progress),pegY=26
  hanger(p,0,8,pegY,1)
  arch(p,0,8,114,44,1)
  const cx=b.crab,cy=139-19*b.release
  const tipX=57,tipY=50
  if(b.roots>0){
    for(const d of [-1,1]){
      const start=31*d+cx,rootY=cy-33
      c.save()
      c.globalAlpha*=b.roots
      tendril(p,start,rootY,(d*tipX-start)*b.roots,(tipY-rootY+1)*b.roots,t)
      for(const dy of [68,83]){
        const xx=d*(tipX-(dy-tipY)*.48)
        p.line([xx-6,dy+5,xx,dy-1,xx+6,dy+5],ink,5)
        p.line([xx-6,dy+5,xx,dy-1,xx+6,dy+5],paper,2)
      }
      c.restore()
    }
  }
  for(const d of [-1,1]){
    const xx=d*114,end=d*tipX
    artPart(p,'tower',xx,80,33)
    artPart(p,'board',d*145,117,69,11)
    c.save();c.translate(xx,116);c.rotate(Math.atan2(tipY-116,end-xx))
    const l=Math.hypot(114-tipX,116-tipY)
    artPart(p,'board',l/2,0,l+3,12)
    p.line([0,0,l,0],fixed?mint:gold,2)
    c.restore()
    braid(p,xx,44,end,tipY,4*(1-b.tight),b.tight>.9,t)
    braid(p,end,tipY,0,pegY,b.slack,b.tight>.85,t)
    artPart(p,'wheel',xx,116,23)
    artPart(p,'wheel',end,tipY,17)
    if(!fixed)flare(p,end,tipY,7+Math.sin(t*3),gold)
    else if(b.tight>0)flare(p,b.tight*end,pegY+(tipY-pegY)*b.tight,6,mint)
  }
  const r=1-.34*b.release
  glow(p,cx,cy-36*r,58*r,'#ffbb42',.43)
  p.sprite(enemy,cx,cy,85*r)
  if(b.release>.9)p.icon('heart',cx,cy-65,17,'#ff9396')
  clasp(p,0,pegY,1,b.hook>.98)
  if(b.hook<=.98){
    const xx=-79*(1-b.hook)
    glow(p,xx,28,35,gold,.69)
    artPart(p,'anchor',xx,37+5*b.hook,35)
    for(const i of [-48,-29])if(i>xx+16)p.icon('go',i,34,15,paper)
  }
  if(fixed&&b.hook>.98&&b.release<.6)flare(p,0,pegY,14*(1-b.release),paper)
}

export function tableau(p:Paint,m:Model,x:number,y:number,w:number,h:number,t:number,mode='stage',bleed?:{w:number;h:number},progress=1){
  const c=p.c,a=m.area,n=m.index
  const view=mode==='stage',broken=!a&&(mode==='storm'||view&&n<4),road=mode==='road'
  const selected=m.reef?.current?.route
  const crossing=(mode==='sail'||road)&&!!selected,solo=selected==='fast'
  const showEnemy=view||mode==='anchor'
  const z=Math.min((w-8)/342,(h-2)/248,2.15)
  if(z<=0)return
  const base=y+h*.5+124*z
  const water=base-121*z
  // Shared world coordinates for the hulls, flag plates and story hit areas.
  const fork=mode==='fork'&&!!m.reef?.current&&m.reef.done===1
  const queue=!a&&!crossing&&mode!=='fleet'
  const left=queue?-130:crossing&&!solo?54:!a?-130:-87
  const right=queue?-53:crossing?124:84
  if(bleed){
    const full=bleed.w,bottom=bleed.h
    p.box(0,water-43*z,full,bottom,0,p.grad(water-43*z,176*z,'#0c416100','#147784e6','#083854','#03273d'))
    for(let i=0;i<50;i++){
      const dx=((i*.79+t*.014)%1)*full,dy=water+(bottom-water)*(i*.126%1)
      p.line([dx-12,dy,dx+16,dy],i%2?'#a5f7ff35':'#aaa8ee26',1.5)
    }
    // The two hulls are targets, even in the shortest view. They open the same
    // spread in the ship's log and can never launch a voyage or spend a move.
    for(const d of [-1,1]){
      const gap=Math.max(46,(right-left)*z),W=Math.max(44,Math.min(gap-2,(queue?76:110)*z)),H=Math.max(46,100*z)
      const X=x+(left+right)*z*.5+d*gap/2,Y=base-59*z
      p.button(d<0?'seeTender':'seeFerry',d<0?(a?'绿旗小艇送'+shipment(a,m.index):'绿星油艇送灯油'):'红旗客船载人',X-W/2,Y-H/2,W,H)
    }
    if(!a)p.button('seeRope','桥绳为什么断了',x-67*z,base-214*z,134*z,Math.max(49,84*z))
  }
  c.save();c.beginPath();c.rect(x-w/2,y,w,h);c.clip()
  if(!bleed)p.box(x-w/2,water-14*z,w,h,0,p.grad(water-14*z,142*z,'#0c416100','#147784da','#083854f5','#03273df2'))
  c.translate(x,base-248*z);c.scale(z,z)
  for(let i=0;i<27;i++){
    const dx=(((i*89+t*8)%370)+370)%370-185,dy=133+i*19%93
    p.line([dx-9,dy,dx+6,dy],i%2?'#fff2ca77':'#a0ffff66',1.3)
  }
  if(mode==='fleet'){
    const cx=80
    for(const d of [-1,1]){
      const active=d===-1,xx=d*cx
      glow(p,xx,113,82,active?mint:gold,.56)
      crestWave(p,xx,175,69,t)
      vessel(p,xx,178,a,active,t,active?1.21:1.49)
      plate(p,xx,213,active?(a?'补给艇 · '+shipment(a,m.index):'油艇 · 灯油'):'客船 · 乘客',active)
    }
    c.restore()
    return
  }
  if(!a&&n===5&&(showEnemy||fork)){
    loadSpan(p,m.enemy,t,fork,progress)
  }else if(!a){
    const storm=mode==='storm'
    if(storm){
      for(let i=0;i<28;i++){
        const x0=i*73%346-173,y0=(i*71+t*128)%121
        p.line([x0,y0,x0-5,y0+13],'#c0edff99',1.5)
      }
    }
    if(showEnemy&&!broken){
      glow(p,0,54,76,'#ffb455',.75)
      p.sprite(m.enemy,0,92+Math.sin(t*2)*2,101)
    }
    if(broken&&storm){
      // The claw and its roots touch the two raised leaves. Only the bridge cable is broken.
      for(const d of [-1,1]){
        tendril(p,d*25,109,d*30,-59,t)
        p.line([d*53,37,d*52,22,d*43,15],'#ff934b',4)
      }
      glow(p,0,110,63,'#ffb849',.66)
      p.sprite(12,0,143,93)
    }
    span(p,broken,road,t,showEnemy&&n>=4)
    artPart(p,'house',137,98,49)
    // Only the pet at the loose end of the rope is holding it.
    const atRope=showEnemy&&m.wild&&(n>0&&n<4||!broken)&&m.player.id===m.stage.family
    if(!atRope)p.sprite(m.player.index,road?120:-134,116,46)
    if(road)p.icon('heart',106,72,18,'#ff8884')
    if(broken)artPart(p,'veil',-112+Math.sin(t)*17,135,134,41)
    if(showEnemy){
      if(n===0){
        if(m.reef?.hunt){
          c.save()
          c.translate(m.owned?0:20,m.owned?121:88)
          fogling(p,{model:m,reduced:!t,motion:null},m.owned?104:78,t,1)
          c.restore()
        }
        if(!m.reef?.hunt||!m.owned)evidence(p,0,0,m.reef?.hunt?-17:0,m.reef?.hunt?107:94,m.reef?.hunt?.84:1.03,t)
      }else if(n<4){
        p.sprite(atRope?m.player.index:m.enemy,-40,139+Math.sin(t*2)*2,72,false,m.enemy===0)
        evidence(p,0,n,38,103,.9,t)
      }else if(n===4){
        evidence(p,0,4,0,105,.84,t)
      }
    }
    if(storm){
      for(const d of [-1,1]){
        const xx=d*48
        p.line([xx,59,xx,75,xx-d*10,84],'#ffbd6a',3)
        p.line([xx-8-d*10,78,xx-d*10,86,xx+8-d*10,78],paper,3)
      }
    }
  }else{
    glow(p,0,73,98,light[a],.65)
    if(showEnemy)p.sprite(m.enemy,0,128+Math.sin(2*t)*4,m.boss?142:124)
    if(a===1&&n===1){
      evidence(p,1,0,-112,59,.92,t)
      braid(p,-154,100,-77,96,7,true,t)
    }else evidence(p,a,n,-112,69+3*Math.sin(t),.99,t)
    if(a===1){
      p.line([-158,116,-66,116],mint,1.6)
      p.line([-85,121,-46,99,32,140,109,90],'#d4ffff',2)
    }else if(a===2){
      for(let j=0;j<5;j++){
        const X=-27+15*j
        p.line([X-9,143,X-4,107+13*Math.sin(j*2),X+12,135,X+9,143],'#78d2ff',0,true)
        p.line([X-9,143,X-4,107+13*Math.sin(j*2),X+7,132],white,2)
      }
    }else for(let j=0;j<4;j++){
      const q=j*12+Math.sin(t*4+j)*5
      p.line([-45+q,124+j*6,35+q,121+j*6,47+q,114+j*6],paper,2)
    }
    artPart(p,'beacon',117,92,43)
    if(a===3){
      // This is a departure, before the last link is made.
      p.circle(117,64,10,ink,'#9fb6d5',2)
    }else if(view&&a===1&&n===0&&m.docking){
      if(m.docking.route==='escort'){
        glow(p,117,60,46,gold,.95)
        cargo(p,0,117,62,35)
        for(let j=0;j<5;j++){
          const xx=111-j*9,yy=117+j*9
          p.star(xx,yy,4+Math.sin(t*3+j),gold)
        }
      }else p.circle(117,64,7,ink,'#688ea2',2)
    }else flare(p,117,65,10,light[a])
  }
  if(crossing&&!solo)braid(p,left+20,198,right-23,198,6,true,t)
  if(solo&&crossing){
    p.line([left-40,182,left-40,213],gold,6);braid(p,left-40,184,left-23,196,4,true,t)
  }
  vessel(p,left,207,a,true,t,queue?.59:.72)
  vessel(p,right,207,a,false,t,queue?.72:.92)
  if(queue){
    // Both flags wait upstream. The red bar blocks the channel, never the companion boat.
    const rim=fork?mint:gold,clear=fork||view&&n===4
    if(n===5&&!fork)artPart(p,'house',138,111,49)
    p.line([3,195,144,195],'#052848bb',9)
    for(let j=0;j<5;j++){
      const mark=3+29*j
      p.icon('go',mark,195,15,t&&j===Math.floor(t*3)%5?white:rim)
    }
    if(!clear){
      p.line([14,139,45,139,62,212,1,212],'#ff593922',0,true)
      p.circle(30,187,21,'#a3312a',paper,2)
      p.box(16,183,28,8,3,white)
      braid(p,13,152,46,152,3,false,t)
    }else if(fork){
      breaker(p,65,157,28,t)
      artPart(p,'shield',100,155,36)
      for(let d=0;d<3;d++)p.circle(left+20+d*12,199-d,2.5,mint)
    }else p.icon('bolt',41,163,23,gold)
    plate(p,left,228,'灯油',true)
    plate(p,right,228,'载客',false)
    if(fork)plate(p,86,228,'挡浪护艇',true)
    c.restore()
    return
  }
  if(!crossing)for(let j=0;j<3;j++)p.icon('go',-13+j*14,184,13,j===Math.floor(t*3)%3?white:mint)
  plate(p,left,228,crossing?(solo?'留湾':'到港'):'送'+shipment(a,m.index),true)
  plate(p,right,228,crossing?'到港':'载客',false)
  c.restore()
}

// Re-entry uses the current route, never a previous best.
export function frames(m:Model){
  const a=m.area
  const pair=['两艘船分工',a?'红旗客船送小星回家。每站换一艘小艇。':'红旗客船坐满了，绿星油艇另运灯油。',a?'这里的绿星小艇送'+shipment(a,m.index)+'，错过可回来接。':'灯塔有存油。油艇给岸灯送油。','fleet']
  const now=[m.story.title,...m.story.lines,'stage']
  const lamp=['灯光穿过雾','雾把伙伴困住了，紫条是雾的厚度。','答题点灯，一盏灯能照亮两次行动。','stage']
  if(a){
    const task=m.boss?['守塔的朋友',['','大浪推倒航标，飞鳐在替船队举灯。','冰堵住航道，灯塔螺守着一点炭火。','星图断开，长须鲸在等灯塔的回应。'][a],
      ['','把光送回镜里，照亮回港的路。','接力把火送进炉子，让冰化开。','把四座岛的灯连在一起。'][a],'stage']:
      ['接回小艇',['','照亮两个扣，或让伙伴接棒。','冰把小艇冻住了。先轻击攒火。','跟着两道风向，连出两招。'][a],
      ['','拨一下镜子，光就会换边。',m.route?.armored?'留火后守击，或攒两团火放大招。':'趁热守击，或留火后攒两团放大招。',
        m.sea?.coast?'沿岸点灯再轻击，也能接回小艇。':'沿岸还可以点灯，再用轻击接船。'][a],'stage']
    return [pair,now,task]
  }
  const storm=['断桥那夜','风暴扯断了桥绳，吊桥悬在半空。','人过不去，船也不敢从桥下钻。','storm']
  if(!m.boss)return [storm,pair,m.index?now:lamp]
  const z=m.reef?.current
  return [storm,pair,['巨蟹在帮忙','巨蟹一直用树根托着桥。','我们扣紧锚，接手撑住桥。','anchor'],
    ['船走桥下', z?.route==='fast'?'客船先过，绿星油艇系在左岸。':z?.route==='escort'?'系上拖绳，两艘船一起过！':'护送就用绳子牵两艘船。',z?.route?'船过了，桥下才安全。':'抢渡让客船先过，油艇留在左岸。','sail'],
    ['人走桥上',m.phase==='won'?'航道空了，吊桥已经落稳。':'等航道空了，再把吊桥放下来。',m.phase==='won'?'桥两边的人终于能见面啦！':'岸上的人和伙伴就能回家了。','road']]
}
export function recap(p:Paint,u:Frame,w:number,h:number){
  const m=u.model,pages=frames(m),i=u.tab,[title,a,b,scene]=pages[i]
  const {side,width,gap}=spread(w,h,466)
  const W=side?width:Math.min(508,w-12),H=side?314:Math.min(575,h-12),x=(w+gap)/2,l=x-W/2,y=(h-H)/2
  panel(p,l,y,W,H)
  p.heading=title+'。'+a+b
  const cy=y+38
  p.text(title,x,cy,23,gold,'center',W-134)
  const button=(id:string,name:string,ic:string,q:number)=>{
    const dy=p.button(id,name,q-24,cy-24,48,48)
    medallion(p,q,cy+dy,20);p.icon(ic,q,cy+dy,22)
  }
  button('close','合上故事','exit',l+W-37)
  if(u.voice)button('sayTale','读给我听','sound',l+37)
  const top=side?y+12:cy+32,bottom=y+H-(side?212:180)
  const left=l-gap,end=side?y+H-12:bottom
  p.box(left+14,top,W-28,end-top,16,p.grad(top,end-top,'#051a39','#336793','#33b1bb','#072d42'),gold,1.5)
  for(let j=0;j<26;j++)p.star(x-gap+(W-55)*(((.71*j)%1)-.5),top+9+((.39*j)%1)*66,j%3+1)
  tableau(p,m,x-gap,top+3,W-32,end-top-7,p.time,scene)
  for(const [j,line] of [a,b].entries())p.text(line,x,bottom+23+29*j,17,j?paper:white,'center',W-32)
  pages.forEach((_,j)=>p.circle(x-45+19*(j-(pages.length-1)/2),bottom+80,i===j?6:3,i===j?gold:'#5e899b'))
  const dy=p.button('mainReel','回看主线剧情',x+14,bottom+56,117,48)
  p.box(x+18,bottom+64+dy,109,32,15,'#0b415d',mint)
  p.icon('play',x+36,bottom+80+dy,16,mint)
  p.text('回看主线',x+82,bottom+80+dy,15,paper)
  const B=(W-45)/2,by=y+H-72
  if(i)p.pill('talePrev','‹  上一页',l+18,by,B,49,false,17)
  p.pill(i===pages.length-1?'finishTale':'taleNext',i===pages.length-1?'继续救援':'下一页  ›',i?x+5:l+18,by,i?B:W-36,49,true,17)
}
