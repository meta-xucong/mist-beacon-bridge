import type {Frame} from './model.ts'
import {type Paint,clamp,gold,ink,mint,paper,white} from './paint.ts'
import {panel,tablet} from './atelier.ts'
import {familiar} from './starPets.ts'
import {backdrop} from './harbor.ts'
import {flagship} from './shipDress.ts'
import {vessel} from './tale.ts'
import {flare,glow} from './shine.ts'
import {bay,festivalMark,riverLamp} from './lampArt.ts'
import {drift,drifts,keepsake,litQuay,reach,shores,type Water,type Outing} from '../domain/lanterns.ts'

type Mate=Frame['model']['roster'][number]
const names=['榕树花灯','纸船巡游']
const color=(m:Mate)=>m.element==='潮'?'#74ddff':m.element==='芽'?mint:'#ff9975'
const dx=(i:number)=>i%4,dy=(i:number)=>Math.floor(i/4)
function net(p:Paint,m:Mate,x:number,y:number,r:number){
  const col=color(m)
  for(const n of [0,1,2,4,5,6,8,9,10]){
    const on=reach(m.element,5,n),X=x+(dx(n)-1)*r,Y=y+(dy(n)-1)*r
    if(on&&n!==5)p.line([x,y,X,Y],col,2)
    p.circle(X,Y,r*(n===5?.5:on?.43:.27),n===5?white:on?col:'#426078')
  }
}
function badge(p:Paint,x:number,y:number,b:Water,r:number){
  for(let i=0;i<3;i++)riverLamp(p,x+(i-1)*r*2.4,y,r,i<b.total,b.assist&&i===2)
}
function card(p:Paint,u:Frame,m:Mate,x:number,y:number,w:number,h:number){
  const on=m.id===u.focus,V=y+p.button('oar-'+m.id,m.name+'，'+m.element+'系'+(on?'，已选':''),x,y,w,h)
  const r=Math.min(h-4,w-3),col=color(m)
  tablet(p,x,V,w,h,on?'#326780':'#183c60','#081a37',on?gold:'#487995',on)
  p.sprite(m.index,x+w*.5,V+h*.5+r*.47,r)
  p.circle(x+w-10,V+h-10,8.2,ink,col)
  net(p,m,x+w-10,V+h-10,3.5)
  if(on)p.icon('check',x+10,V+10,14,gold)
}
function pick(p:Paint,u:Frame,mate:Mate,x:number,y:number,w:number,h:number){
  const {roster,lanterns:book}=u.model,cols=Math.min(5,roster.length),rows=Math.ceil(roster.length/5)
  const gap=5,slot=(w+gap)/3,land=clamp(h*.225,58,86),Y=y+h-51
  const rowH=Math.min(86,(h-101-land)/rows),dx=Math.min((w+gap)/cols,100)
  const start=y+39+(Y-7-land-y-39-rowH*rows)*.5
  net(p,mate,x+23,y+18,9)
  p.text(mate.name,x+42,y+18,17,paper,'left',w-150)
  if(book?.last)p.pill('readLights','上次灯会',x+w-100,y-3,100,44,false,14)
  else p.text('选伙伴',x+w-19,y+18,16,mint,'right')
  roster.forEach((m,i)=>{
    const n=Math.min(5,roster.length-Math.floor(i/5)*5)
    card(p,u,m,x+(w-n*dx+gap)/2+i%5*dx,start+Math.floor(i/5)*rowH,dx-gap,rowH-gap)
  })
  for(let k=0;k<3;k++){
    const on=k===u.tab,X=x+k*slot,b=slot-gap
    const V=Y-7-land+p.button('pool-'+k,'水面 '+(k+1)+(on?'，已选':''),X,Y-7-land,b,land)
    tablet(p,X,V,b,land,on?'#395485':'#102b52','#061731',on?gold:'#476f91',on)
    const d=Math.min((land-19)/3.4,(b-16)/4.5),cy=V+land*.375,cx=X+b/2
    for(let n=0;n<12;n++){
      const ax=cx+(n%4-1.5)*d,ay=cy+(dy(n)-1)*d
      if(drifts[k].includes(n))p.star(ax,ay,d*.46,gold)
      else p.circle(ax,ay,d*.155,'#81a5c2')
    }
    for(const j of [0,1]){
      const got=book?.best?.[2*k+j]
      const tx=cx+(j?1:-1)*b*.195
      const score=got&&keepsake(got)
      if(score)for(let n=0;n<3;n++)p.star(tx+(n-1)*9,V+land-11,4.6,n<score.total?gold:'#58758d')
      else p.circle(tx,V+land-11,2.6,'#65849c')
    }
  }
  p.pill('lightLaunch','出船捞灯  ›',x,Y,w,51,true,18)
}

function tow(p:Paint,u:Frame,mate:Mate,run:Outing,b:Water,x:number,y:number,w:number,h:number,now:number){
  const head=50,W=w/4,H=(h-head)/3,d=Math.min(W,H),r=clamp(d*.291,14,30),t=p.time
  const X=(n:number)=>x+W*(dx(n)+.5),Y=(n:number)=>y+head+H*(dy(n)+.5)
  const spots=b.lights.filter(v=>!b.caught.includes(v)),last=u.lampUndo??b.trail.at(-2)??b.at
  const turn=run.path.length
  const progress=u.reduced||!u.demoAt?1:clamp((now-u.demoAt)/310,0,1)
  const returning=u.lampUndo!==undefined&&progress<1
  const inFlight=returning?spots.filter(v=>reach(mate.element,last,v)):b.gains.at(-1)??[]
  const q=1-(1-progress)**3
  const cx=X(last)+(X(b.at)-X(last))*q,cy=Y(last)+(Y(b.at)-Y(last))*q
  const label=turn?'撤一步':'换伙伴'
  p.pill('moorBack-'+run.path,label,x+w-85,y,85,44,false,15)
  badge(p,x+44,y+21,b,12)
  p.text(turn+' 步',x+w*.5,y+21,17,paper)
  const command=(n:number)=>'paddle-'+run.water+'-'+run.path+'-'+n
  const aim=b.open.find(n=>command(n)===u.pressed||command(n)===u.hover)
  for(let i=0;i<12;i++){
    for(const k of [i+1,i+4]){
      if(k>=12||k===i+1&&dx(i)===3)continue
      p.line([X(i),Y(i),X(k),Y(k)],'#174664',5)
      p.line([X(i),Y(i),X(k),Y(k)],'#5388a2',1.3)
    }
  }
  for(let i=1;i<b.trail.length;i++){
    const n=b.trail[i],a=b.trail[i-1],path=[X(a),Y(a),i===turn&&!returning?cx:X(n),i===turn&&!returning?cy:Y(n)]
    p.line(path,ink,8);p.line(path,'#7fd7ef',3)
    p.circle(X(a),Y(a),4,'#68acbf')
  }
  const col=color(mate)
  for(const n of b.open){
    const ax=X(n),ay=Y(n),mx=(X(b.at)+ax)/2,my=(Y(b.at)+ay)/2
    const move=Math.atan2(ay-Y(b.at),ax-X(b.at))
    p.line([X(b.at),Y(b.at),ax,ay],mint,2.3)
    p.c.save();p.c.translate(mx,my);p.c.rotate(move)
    p.line([-4,-4,1,0,-4,4],white,2.8);p.c.restore()
    if(!shores.includes(n)&&(aim===undefined||aim===n)){
      for(const v of spots)if(reach(mate.element,n,v)){
        if(aim===n)glow(p,X(v),Y(v),r*1.7,gold,.77)
        if(v===n)continue
        const dx=ax-X(v),dy=ay-Y(v),q=Math.hypot(dx,dy)
        const arc=Math.min(16,q*.15),m=Math.max(3,Math.floor(q/10))
        // Show the reach of the net before a touch. The dotted arc bends
        // away from the solid lines used for a move.
        for(let k=0;k<m;k++){
          const f=.20+.56*(k+(t?t*2%1:.5))/m,bend=Math.sin(Math.PI*f)*arc
          p.circle(X(v)+dx*f+dy/q*bend,Y(v)+dy*f-dx/q*bend,aim===n?2.95:2.25,gold,ink,.75)
        }
      }
    }
  }
  for(let n=0;n<12;n++){
    const x0=X(n),y0=Y(n),dest=shores.indexOf(n),open=b.open.includes(n),lamp=spots.includes(n)
    const count=dest>=0?0:spots.filter(v=>reach(mate.element,n,v)).length
    const active=aim===n
    const from=b.trail.includes(n)
    const tint=dest>=0?gold:active?white:mint
    const angle=t*2.9+n
    if(open){
      const label=dest>=0?'送灯到'+names[dest]:['上','中','下'][dy(n)]+'排第'+(dx(n)+1)+'格'+(count?'，捞'+count+'盏':'，划过去')
      p.button(command(n),label,x0-W/2+2,y0-H/2+2,W-4,H-4)
      glow(p,x0,y0,r*(1.7+.1*Math.sin(angle)),tint,active?.9:.45)
      p.circle(x0,y0,r+3+Math.sin(angle)*1.1,'#123753',tint,2.4)
    }else if(!from||dest>=0)p.circle(x0,y0,dest>=0?r:lamp?r*.81:6,'#081e3cd9',dest>=0?'#b5906c':'#527c99',1.4)
    if(dest>=0){
      festivalMark(p,x0,y0-3,r*.81,dest===0)
      p.box(x0-22,y0+r*.6,44,18,8,ink,open?gold:'#597394')
      p.text(dest?'纸船':'榕树',x0,y0+r*.6+9,13,open?gold:paper)
    }else if(lamp){
      if(!returning||!inFlight.includes(n))riverLamp(p,x0,y0+Math.sin(angle)*1.25,r*.71)
    }
    else if(open){
      p.c.save();p.c.translate(x0,y0);p.c.rotate(Math.atan2(y0-Y(b.at),x0-X(b.at)))
      p.icon('go',0,0,r*.91,mint);p.c.restore()
    }
    if(open&&count){
      const a=x0+r*.8,d=y0-r*.67
      p.circle(a,d,11,'#193445',gold,1.5)
      p.text('+'+count,a,d,13,gold)
    }
  }
  if(progress<1)for(const n of inFlight){
    const z=returning?(1-progress)**2:progress**2
    const X0=X(n)+(cx-X(n))*z,Y0=Y(n)+(cy-Y(n))*z-Math.sin(z*Math.PI)*r
    p.line([cx,cy,X0,Y0],col,1.8)
    riverLamp(p,X0,Y0,r*.58*(1-z))
  }
  glow(p,cx,cy,r*1.56,col,.52)
  p.circle(cx,cy,r*.98,'#123958',col,2)
  p.sprite(mate.index,cx,cy+r*.83,r*1.93)
  p.icon('ship',cx,cy+r*.85,16,paper)
}

function result(p:Paint,u:Frame,run:Outing,b:Water,x:number,y:number,w:number,h:number){
  const best=u.model.lanterns!.best![2*run.water+b.end],record=keepsake(best)
  const here=best.path===run.path&&run.pilot===best.pilot&&run.star===best.star
  const c=x+w/2,a=u.model.roster.find(m=>m.id===best.pilot)!
  const A=y+(h-61)*.15,V=y+(h-61)*.44,B=y+(h-61)*.8
  festivalMark(p,c-83,A,23,b.end===0)
  p.text(names[b.end],c,A,22,gold)
  festivalMark(p,c+83,A,23,b.end===0)
  badge(p,c-34,V,b,21)
  p.text(b.steps+' 步',c+71,V,18,paper)
  if(b.assist)familiar(p,c+21,V-19,15,run.star)
  p.box(x+3,B-23,w-6,46,14,'#18334f','#457997')
  p.text(here?'本岸最佳':'我的最佳',x+w*.18,B,15,here?gold:paper)
  p.sprite(a.index,x+w*.388,B+17,35)
  badge(p,x+w*.61,B,record,10.5)
  p.text(record.steps+' 步',x+w*.865,B,15,mint)
  p.pill('lightAgain','换搭档',x,y+h-50,w*.4-4,50,false,16)
  p.pill('nextLight','换片水面  ›',x+w*.4+4,y+h-50,w*.6-4,50,true,16)
}

export function lampNight(p:Paint,u:Frame,w:number,h:number,now:number){
  const m=u.model,book=m.lanterns,run=book?.live??(u.lampResult?book?.last:undefined)
  const b=run&&drift(run),arrived=b&&b.end>=0
  const mate=m.roster.find(a=>a.id===(run?.pilot??u.focus))??m.squad[0]
  const from=run?.bay??m.docking?.route??'old',escort=from==='escort',old=from==='old'
  const star=run?.star??m.pets.nest?.active??0
  const [tree,boats]=litQuay(book)
  const side=w>=800||w>h*1.38
  const W=Math.min(side?1096:504,w-8),H=Math.min(side?620:848,h-8)
  const B=side?W*.5:W,T=side?H:clamp(H*.48,308,411),F=side?H:H-T
  const L=(w-W)/2,Y=(h-H)/2,C=L+B/2,t=p.time,c=p.c
  const X=side?L+B:L,A=side?Y:Y+F
  const label=arrived?b.end?'纸船把灯送到下游啦！':'老榕树开出一树花灯！':run?'沿箭头划船，靠岸送灯':
    old?'一起把河灯捞回来吧！':escort?'你护送小艇到岸，两岸都亮啦！':'抢渡成功！小艇在左岸，存油点亮了塔。'
  p.heading='苔桥灯会 · '+mate.name+'，'+label
  c.save();c.translate(L,Y);c.beginPath();c.rect(0,0,B,F);c.clip()
  backdrop(p,10,B,F,.52)
  bay(p,B,F,escort,tree,boats,t)
  const size=Math.min(118,B*.246,F*.295),base=F*.713,mid=B*.5
  if(!old){
    const x=B*(escort?.805:.18),y=base+3
    if(!escort){
      p.line([x-26,y-29,x-26,y+6],ink,6)
      p.line([x-26,y-24,x,y-8],gold,2)
    }
    vessel(p,x,y,0,true,t,Math.min(.72,size*.73/100))
  }
  flagship(p,u,mid,base+7,size)
  p.circle(mid-size*.28,base-size*.43,size*.22,ink,color(mate),2)
  p.sprite(mate.index,mid-size*.28,base-size*.22,size*.44)
  if(star)familiar(p,mid+size*.56,base-size*.51+Math.sin(t*3)*2,size*.215,star)
  if(arrived){
    for(let i=0;i<25;i++){
      const f=(i*.13+t*.28)%1
      flare(p,(i*31.7%100)*B*.01,F*(.82-f*.59),Math.sin(f*Math.PI)*5,i%2?gold:mint)
    }
  }
  c.restore()
  p.pill('back','‹',L+8,Y+6,46,44,false,23)
  p.text('苔桥灯会',C,Y+27,21,gold,'center',B-154,850,ink)
  for(let i=0;i<2;i++){
    const x=L+B-54+i*30,done=i?boats:tree
    p.circle(x,Y+26,14,ink,done?gold:'#7c91a9')
    c.save()
    if(!done)c.globalAlpha=.38
    festivalMark(p,x,Y+27,11,!i)
    c.restore()
  }
  const speech=Y+F-23
  p.box(L+10,speech-20,B-20,38,17,'#071831df','#618498')
  if(run&&!arrived){
    net(p,mate,L+34,speech,9)
    p.text(mate.name,L+53,speech,15,color(mate),'left',B*.26)
    p.text(label,L+B-21,speech,15,paper,'right',B*.5)
  }else{
    p.text('禾禾',L+39,speech,15,gold)
    p.text(label,L+68,speech,15,paper,'left',B-92)
  }
  panel(p,X,A,B,T)
  const x=X+13,y=A+11,d=B-26,height=T-23
  if(run&&b){
    if(arrived)result(p,u,run,b,x,y,d,height)
    else tow(p,u,mate,run,b,x,y,d,height,now)
  }else pick(p,u,mate,x,y,d,height)
}
