import {glacier,piece,cargoArt,convoy} from './voyageArt.ts'
import {type Paint,spread,gold,ink,mint,paper,white} from './paint.ts'
import {artPart,panel,medallion} from './atelier.ts'
import {glow,flare} from './shine.ts'
import {braid,crestWave} from './rigging.ts'
import {shipWake} from './coast.ts'
import {evidence} from './storyArt.ts'
import {fogling} from './fogling.ts'
import {bridgeScene} from './keeper.ts'
import {hull,shortSpan} from './rescueArt.ts'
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
  if(a)piece(p,cargoArt(a),0,0,a===2?36:46)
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
  convoy(p,a,x,y,scale*100,t,small,moored)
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
  const fork=!a&&mode==='fork'
  const drawbridge=!a&&(mode==='storm'||mode==='anchor'||mode==='mast'||fork||crossing||view&&n===5)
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
  if(!bleed&&drawbridge){
    // Let the bay painting show through right up to the edge of the story slot.
    // The gradient fades fully within both axes, even in short landscape views.
    c.save();c.translate(x,water+36*z);c.scale(w/2,Math.min(h/2-39*z,100*z))
    const pool=c.createRadialGradient(0,0,0,0,0,1)
    pool.addColorStop(0,'#167983d9');pool.addColorStop(.54,'#11627d98')
    pool.addColorStop(1,'#0e536b00')
    c.fillStyle=pool;c.fillRect(-1,-1,2,2);c.restore()
  }else if(!bleed)p.box(x-w/2,water-14*z,w,h,0,p.grad(water-14*z,142*z,'#0c416100','#147784da','#083854f5','#03273df2'))
  c.translate(x,base-248*z);c.scale(z,z)
  for(let i=0;i<27;i++){
    const dx=(((i*89+t*8)%370)+370)%370-185,dy=133+i*19%93
    p.line([dx-9,dy,dx+6,dy],i%2?'#fff2ca77':'#a0ffff66',1.3)
  }
  if(drawbridge){
    bridgeScene(p,mode==='storm'?'storm':mode==='mast'?'mast':fork?'lift':crossing?road?'home':'sailing':'repair',t,progress,solo)
    if(!crossing){
      plate(p,-133,224,'灯油',true)
      plate(p,-61,224,'载客',false)
    }
    c.restore()
    return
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
  if(!a){
    if(showEnemy&&!broken){
      glow(p,0,54,76,'#ffb455',.75)
      p.sprite(m.enemy,0,92+Math.sin(t*2)*2,101)
    }
    if(n===1)shortSpan(p,0,98,96,t,0,true)
    else span(p,broken,road,t,showEnemy&&n>=4)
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
      if(!m.boss){
        const thick=m.route?.armored??(n%2===1)
        if(n===1){
          p.line([-55,129,-23,118,33,117,51,131,33,143,-32,144],'#5293c7',1,true)
          p.line([-55,129,-23,118,33,117,51,131,18,138,-27,137],'#c2f8ff',1,true)
          p.line([-40,130,-18,127,4,132,30,124],white,2.1)
        }else if(thick)for(const d of [-1,1])glacier(p,d*21,147,45,false,t,d*.13)
        else glacier(p,0,146,46,false,t)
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
    plate(p,left,228,'灯油',true)
    plate(p,right,228,'载客',false)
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
