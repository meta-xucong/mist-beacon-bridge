import {starPicker,reefRock,waterMap} from './starPicker.ts'
import {halo,groupPhoto,album,nightResult} from './ringNight.ts'
import type {Frame} from './model.ts'
import {type Paint,clamp,gold,ink,mint,paper,white} from './paint.ts'
import {panel,tablet} from './atelier.ts'
import {familiar} from './starPets.ts'
import {backdrop} from './harbor.ts'
import {flagship} from './shipDress.ts'
import {vessel} from './tale.ts'
import {flare,glow} from './shine.ts'
import {quay,bay,festivalMark,riverLamp} from './lampArt.ts'
import {cast,destinations,trailSheet,describe,score,coasts,lampNames as names,medal} from './lightTrail.ts'
import {nextQuay} from '../domain/lanternTargets.ts'
import {mastered,drift,drifts,keepsake,sixCrowns,litQuay,reach,shores,shortestCatch,type Water,type Outing} from '../domain/lanterns.ts'

type Mate=Frame['model']['roster'][number]
const color=(m:Mate)=>m.element==='潮'?'#74ddff':m.element==='芽'?mint:'#ff9975'
const dx=(i:number)=>i%4,dy=(i:number)=>Math.floor(i/4)
export function dockPreview(run:Outing,n:number){
  if(!shores.includes(n))return
  const v=drift({...run,path:run.path+n.toString(12)})
  if(!v||v.end<0)return
  return {full:v.course?v.completed:v.total===3,count:v.caught.length,assisted:v.assist}
}
function lampRack(p:Paint,x:number,y:number,n:number,s:number,assist=false){
  const c=p.c
  c.save();c.translate(x,y);c.scale(s,s)
  p.box(-34,-13,68,26,12,'#082338ef','#a88b62',1.3)
  for(let j=0;j<3;j++){
    const xx=(j-1)*21
    if(j<n)riverLamp(p,xx,0,8.7)
    else if(j===2&&assist)p.star(xx,0,8,gold)
    else {
      p.box(xx-6,-7,12,14,4,'#041b32','#b6d4e7',1.6)
      p.line([xx-4,-9,xx+4,-9],paper,2)
    }
  }
  c.restore()
}
function net(p:Paint,m:Mate,x:number,y:number,r:number){
  const col=color(m)
  for(const n of [0,1,2,4,5,6,8,9,10]){
    const on=reach(m.element,5,n),X=x+(dx(n)-1)*r,Y=y+(dy(n)-1)*r
    if(on&&n!==5)p.line([x,y,X,Y],col,2)
    p.circle(X,Y,r*(n===5?.5:on?.43:.27),n===5?white:on?col:'#426078')
  }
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
  const {roster,lanterns:book}=u.model
  const gap=6,slot=(w+gap)/3,Y=y+h-51
  if(!u.lampEdit){
    const span=(w-gap)/2,H=Math.min(206,h-111),top=y+46+(h-106-H)/2
    const cx=x+span/2,rx=x+span+gap
    p.text(mate.name,x+4,y+18,18,paper,'left',w-122)
    if(book?.last)p.pill('readLights','上次捞灯',x+w-100,y-3,100,44,false,14)
    const V=top+p.button('editOar','换伙伴，当前'+mate.name,x,top,span,H)
    const size=Math.min(span*.78,H*.64,118),cy=V+(H-38)*.5
    tablet(p,x,V,span,H,'#194764','#092341','#608ca7')
    glow(p,cx,cy,size*.68,color(mate),.46)
    p.sprite(mate.index,cx,cy+size*.49,size)
    net(p,mate,x+span-22,V+22,9)
    p.text('换伙伴  ›',cx,V+H-22,16,paper)
    const P=top+p.button('editPool','换水面，当前水面 '+(u.tab+1),rx,top,span,H)
    tablet(p,rx,P,span,H,'#194764','#092341','#608ca7')
    cast(p,u,mate,rx+span*.5,P+(H-37)*.5,Math.min(span-14,160),Math.min(H-59,114))
    p.text('水面 '+(u.tab+1)+'  ›',rx+span*.5,P+H-22,16,paper)
    p.pill('lightLaunch',u.lampTarget===undefined?'出船捞灯  ›':'去'+coasts[u.lampTarget]+'送灯  ›',x,Y,w,51,!sixCrowns(book)||u.lampTarget!==undefined,18)
    return
  }
  const crew=u.lampEdit==='oar'
  p.text(crew?'换伙伴':'换水面',x+w/2,y+20,19,paper)
  p.pill('foldLight','返回',x+w*.2,Y,w*.6,49,false,16)
  if(crew){
    const rows=Math.ceil(roster.length/5),cols=Math.min(5,roster.length)
    const rowH=Math.min(105,(h-106)/rows),dx=Math.min((w+gap)/cols,96)
    const start=y+(h-9-rowH*rows)/2
    roster.forEach((m,i)=>{
      const n=Math.min(5,roster.length-Math.floor(i/5)*5)
      card(p,u,m,x+(w-n*dx+gap)/2+i%5*dx,start+Math.floor(i/5)*rowH,dx-gap,rowH-gap)
    })
    return
  }
  const land=Math.min(164,h-106)
  for(let k=0;k<3;k++){
    const on=k===u.tab,X=x+k*slot,b=slot-gap
    const pair=coasts.map((_,j)=>book?.best?.[2*k+j]).map(t=>t&&drift(t))
    const title=pair.map((r,j)=>coasts[j]+(r?(shortestCatch(k,r)?'最短，':'')+describe(r):'未送到')).join('，')
    const top=y+(h-land-9)/2,V=top+p.button('pool-'+k,'水面 '+(k+1)+(on?'，已选':'')+'，'+title,X,top,b,land)
    tablet(p,X,V,b,land,on?'#395485':'#102b52','#061731',on?gold:'#476f91',on)
    const chart=land*.44,d=Math.min(chart/3.4,(b-16)/4.5),cy=V+chart*.5,cx=X+b/2
    for(let n=0;n<12;n++){
      const ax=cx+(n%4-1.5)*d,ay=cy+(dy(n)-1)*d
      if(drifts[k].includes(n))p.star(ax,ay,d*.46,gold)
      else p.circle(ax,ay,d*.155,'#81a5c2')
    }
    p.line([X+7,V+chart,X+b-7,V+chart],'#58869b',1)
    pair.forEach((r,j)=>{
      const ay=V+chart+(land-chart-3)*(j+.5)/2,R=Math.min(7,b*.056,land*.072)
      festivalMark(p,X+b*.155,ay,R*1.68,j===0)
      score(p,X+b*.48,ay,r,R)
      const won=r&&shortestCatch(k,r)
      if(won)medal(p,X+b*.728,ay,R)
      p.text(r?r.steps+'步':'–',X+b*(won?.878:.84),ay,Math.min(14,b*.133),won?gold:r?paper:'#88b0c2')
    })
  }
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
  const ghost=!!u.lampGhost
  const label=ghost?'回航迹':turn?'撤一步':b.course?'换图':'换伙伴'
  const wish=b.course?.side??u.lampTarget,miss=wish!==undefined&&!b.open.some(n=>b.through[n]&(1<<wish))
  p.pill('moorBack-'+run.path,label,x+w-76,y,76,44,miss,15)
  if(turn)p.pill('newCrew',ghost?'撤一步':b.course?'换图':'换伙伴',x+w-151,y,70,44,false,14)
  // The three lamp slots on the boat already show the catch. Keep the chart for movement.
  p.text(turn+' 步',x+36,y+21,16,paper)
  const command=(n:number)=>(ghost?'ghost-':b.course?'gate-'+run.card+'-':'paddle-')+run.water+'-'+run.path+'-'+n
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
    if(b.course?.rock===n){reefRock(p,x0,y0,r*1.2);continue}
    const count=dest>=0?0:spots.filter(v=>reach(mate.element,n,v)).length
    const active=aim===n
    const from=b.trail.includes(n)
    const mask=b.banks[n],towards=wish!==undefined&&!miss&&open&&(b.through[n]&(1<<wish))!==0
    const port=open&&dest>=0?dockPreview(run,n):undefined
    const tint=port?port.full?gold:'#92b7d5':active?white:b.course?.buoy===n?gold:towards?mint:wish!==undefined&&!miss?'#6d9ba8':mint
    const angle=t*2.9+n
    if(open){
      const label=dest>=0?'送灯到'+names[dest]+'，'+(port?.full?'达成目标':'尚未集齐目标'):['上','中','下'][dy(n)]+'排第'+(dx(n)+1)+'格'+(count?'，捞'+count+'盏':'，划过去')
      const way=coasts.filter((_,i)=>mask&(1<<i)).join('或')
      p.button(command(n),dest>=0?label:(b.course?.buoy===n?'过金环，':'')+label+'，通往'+way,x0-W/2+2,y0-H/2+2,W-4,H-4)
      if(!port||port.full)glow(p,x0,y0,r*(1.7+.1*Math.sin(angle)),tint,active?.9:.45)
      p.circle(x0,y0,r+3+Math.sin(angle)*1.1,'#123753',tint,2.4)
    }else if(dest>=0&&!b.course&&!ghost){
      const checked=wish===dest
      p.button('bank-'+dest,'看去向，'+coasts[dest],x0-W/2+2,y0-H/2+2,W-4,H-4)
      p.circle(x0,y0,r,'#081e3cd9',checked?gold:'#b5906c',checked?2.8:1.4)
      // A lens inspects a distant bank. Only the mooring with a
      // landing plank below can actually end a trip.
      const xl=x0-r*.74,yl=y0-r*.7
      p.circle(xl,yl,10,ink,checked?gold:paper,1.3)
      if(checked)p.icon(miss?'back':'check',xl,yl,14,miss?'#ffab9f':mint)
      else{
        p.circle(xl-1,yl-1,4,ink,paper,1.7)
        p.line([xl+2,yl+2,xl+5,yl+5],paper,2)
      }
    }else if(!from||dest>=0)p.circle(x0,y0,dest>=0?r:lamp?r*.81:6,'#081e3cd9',dest>=0?'#b5906c':'#527c99',1.4)
    if(dest>=0){
      festivalMark(p,x0,y0-3,r*.81,dest===0,!!port?.full)
      if(open){
        const wood=port?.full?gold:'#96bacd'
        p.line([x0-24,y0+r*.55,x0-24,y0+r*.91,x0+24,y0+r*.91,x0+24,y0+r*.55],wood,4)
        p.box(x0-22,y0+r*.6,44,18,8,wood)
        if(port?.full)flare(p,x0+r*.75,y0-r*.71,8,gold)
        else if(port&&port.assisted) p.star(x0+r*.73,y0-r*.61,6,mint)
      }else p.box(x0-22,y0+r*.6,44,18,8,ink,'#597394')
      p.text(dest?'纸船':'榕树',x0,y0+r*.6+9,13,open?ink:paper)
    }else if(lamp){
      if(!returning||!inFlight.includes(n))riverLamp(p,x0,y0+Math.sin(angle)*1.25,r*.71)
    }
    else if(open&&!count){
      p.c.save();p.c.translate(x0,y0);p.c.rotate(Math.atan2(y0-Y(b.at),x0-X(b.at)))
      p.icon('go',0,0,r*.91,mint);p.c.restore()
    }
    if(b.course?.buoy===n){
      halo(p,x0,y0,r*1.15,b.hoop)
      if(b.course.mate&&!b.hoop){
        const next=u.model.roster.find(q=>q.id===b.course!.mate)!
        p.sprite(next.index,x0,y0+r*.8,r*1.63)
      }
    }
    if(open&&count){
      // A net belongs to a landing. Never duplicate a lamp on a remote catch.
      const radius=r*.83
      if(!lamp){
        const a=radius*.87
        p.line([x0+a*.48,y0-a*.5,x0+a*.96,y0-a*1.03],gold,3.4)
        p.line([x0-a*.61,y0-a*.11,x0-a*.34,y0+a*.74,x0,y0+a*.95,x0+a*.34,y0+a*.74,x0+a*.61,y0-a*.11],col,2.3)
        for(const d of [-1,1]){
          p.line([x0+a*.5*d,y0+a*.16,x0-a*.24*d,y0+a*.79],gold,1.5)
          p.line([x0+a*.18*d,y0+a*.17,x0-a*.42*d,y0+a*.57],col,1.4)
        }
        p.c.save();p.c.translate(x0,y0-a*.19);p.c.scale(1,.56)
        p.circle(0,0,a*.65,'#183f5f',gold,3.6)
        p.c.restore()
        flare(p,x0-a*.5,y0-a*.35,4,paper)
      }
      else p.line([x0-radius,y0,x0-radius*.6,y0+radius,x0+radius*.6,y0+radius,x0+radius,y0],gold,2)
      if(count>1){
        p.circle(x0+r*.8,y0-r*.67,11,ink,gold,1.5)
        p.text(String(count),x0+r*.8,y0-r*.67,13,gold)
      }
    }
    if(open&&dest<0&&mask!==3){
      const ax=x0-r*.64,ay=y0+r*.63
      p.circle(ax,ay,12,ink,tint,1.5)
      festivalMark(p,ax,ay,10,mask===1)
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
  const status=u.lampStatus
  const ribbon=status==='first'?'首次送达':status==='better'?'新纪录':status==='tie'?'追平最佳':status==='behind'?'这一次':'上次灯会'
  const c=x+w/2,d=h-58,top=y+d*.12
  festivalMark(p,c-80,top,21,b.end===0)
  p.text(names[b.end],c,top,21,gold)
  festivalMark(p,c+80,top,21,b.end===0)
  function line(t:Outing,k:Water,cy:number,title:string,current:boolean){
    const a=u.model.roster.find(m=>m.id===t.pilot)!
    const high=current&&(status==='better'||status==='first')
    const r=Math.min(15,w*.04,d*.059)
    const col=high?gold:current?mint:paper
    const H=d*.255
    p.box(x,cy-H/2,w,H,12,high?'#453833':current?'#134059':'#102b44',high?gold:'#49778a',1.5)
    p.text(title,x+w*.139,cy,16,col,'center',w*.24)
    const size=Math.min(w*.176,H*.73)
    p.sprite(a.index,x+w*.358,cy+size*.5,size)
    score(p,x+w*.599,cy,k,r)
    if(k.assist)familiar(p,x+w*.599+3.65*r,cy-r*.68,Math.min(r*.87,12),t.star)
    p.text(k.steps+' 步',x+w*.89,cy,17,col)
  }
  line(run,b,y+d*.388,ribbon,true)
  if(status==='first'||status==='tie'||!status&&run.path===best.path&&run.pilot===best.pilot){
    // End the path with the actual destination, not a second copy of the score.
    const cy=y+d*.70,spacing=Math.min(37,(w-42)/(b.steps+1))
    const left=c-spacing*(b.steps+1)/2
    p.line([left,cy,left+spacing*(b.steps+1),cy],'#37687c',1.8)
    p.sprite(u.model.roster.find(m=>m.id===run.pilot)!.index,left,cy+14,33)
    for(let j=1;j<=b.steps;j++){
      const k=b.trail[j],o=b.trail[j-1],X=left+j*spacing
      p.circle(X,cy,spacing*.39,ink,b.gains[j-1].length?gold:'#5995a9',1.5)
      p.c.save();p.c.translate(X,cy);p.c.rotate(Math.atan2(dy(k)-dy(o),dx(k)-dx(o)))
      p.icon('go',0,0,spacing*.59,b.gains[j-1].length?gold:paper);p.c.restore()
    }
    festivalMark(p,left+(b.steps+1)*spacing,cy,18,b.end===0)
  }else if(u.lampPrevious)line(u.lampPrevious,keepsake(u.lampPrevious),y+d*.70,'原最佳',false)
  else line(best,record,y+d*.70,'最佳',false)
  // Compare the first differing criterion. An assist never cancels a delivery.
  const why=b.total!==record.total?'捞灯数':b.caught.length!==record.caught.length?'亲手捞':
    b.steps!==record.steps?'少划步':undefined
  const shortest=shortestCatch(run.water,b)
  if(shortest)medal(p,c-80,y+d*.918,10)
  const remark=shortest?'亲手三灯 · 最短 '+b.steps+' 步':why==='亲手捞'?'亲手 '+b.caught.length+' 盏  ＜  '+record.caught.length+' 盏':
    why==='捞灯数'?'带回 '+b.total+' 盏  ＜  '+record.total+' 盏':why==='少划步'?'多划了 '+(b.steps-record.steps)+' 步':
    b.assist?'亲手 2 盏  ＋  星伴 1 盏':'亲手捞到 '+b.caught.length+' 盏'
  p.text(remark,c,y+d*.918,15,mint)
  p.pill('lightAgain','再试这片',x,y+h-50,w*.49-4,50,false,16)
  const book=u.model.lanterns!,target=nextQuay(book,u.model.roster)
  const label=sixCrowns(book)?mastered(book)?'星潮接力':'金环夜航':target?'去'+coasts[target.side]:'换片水面'
  const X=x+w*.49+4,W=w*.51-4,other=target&&u.model.roster.find(q=>q.id===target.pilot&&q.id!==run.pilot)
  const press=p.button('nextLight',label+(other?'，换'+other.name:''),X,y+h-50,W,50)
  const cy=y+h-25+press
  tablet(p,X,cy-25,W,50,'#ffd783','#c98532',gold,true)
  if(other)p.sprite(other.index,X+W*.17,cy+18,38)
  p.text(label,X+W*(other?.563:.45),cy,16,ink,'center',W*.59)
  p.icon('go',X+W-16,cy,15,ink)
}

export function lampNight(p:Paint,u:Frame,w:number,h:number,now:number){
  const m=u.model,book=m.lanterns,run=u.lampGhost??book?.live??(u.ringFinish?((u.ringCard??0)>=6?book?.relay?.last:book?.night?.last):u.lampResult?book?.last:undefined)
  const inAlbum=u.ringCard!==undefined&&!run
  const b=run&&drift(run),arrived=b&&b.end>=0
  const mate=m.roster.find(a=>a.id===(b?.hoop&&b.course?.mate?b.course.mate:run?.pilot??u.focus))??m.squad[0]
  const from=run?.bay??m.docking?.route??'old',escort=from==='escort',old=from==='old'
  const star=run?.star??m.pets.nest?.active??0
  const [tree,boats]=litQuay(book)
  const side=w>=800||w>h*1.38
  const floor=side?278:526
  if(h<floor)return p.pane(0,0,h/floor,w*floor/h,floor,()=>lampNight(p,u,w*floor/h,floor,now))
  const W=Math.min(side?1096:504,w-8),H=Math.min(side?620:848,h-8)
  const B=side?W*.5:W,T=side?H:clamp(H*.48,308,411),F=side?H:H-T
  const L=(w-W)/2,Y=(h-H)/2,C=L+B/2,t=p.time,c=p.c
  const X=side?L+B:L,A=side?Y:Y+F
  const label=u.lampGhost?'试划 · 不记成绩':b?.course?(arrived?(b.course.mate?'星潮接力':'金环夜航'):b.hoop?'送三灯到'+coasts[b.course.side]:'穿金环，去'+coasts[b.course.side]):u.lampReset?'本趟回到起点，岸灯还在。':u.lampPeek!==undefined?'这趟送去'+coasts[u.lampPeek]+'？':arrived?b.total<3?'还有灯在水上':b.end?'纸船把灯送到下游啦！':'老榕树开出一树花灯！':run?u.lampTarget===undefined?'沿箭头划船，靠岸送灯':b?.open.some(n=>b.banks[n]&(1<<u.lampTarget!))?'去'+coasts[u.lampTarget]+'送灯':'撤一步，换条路':
    old?'一起把河灯捞回来吧！':escort?'油送到了，桥灯亮啦！':'油艇在左岸，塔用存油点亮了。'
  p.heading='苔桥灯会 · '+mate.name+'，'+label+(arrived?'，'+describe(b):'')
  c.save();c.translate(L,Y);c.beginPath();c.rect(0,0,B,F);c.clip()
  backdrop(p,10,B,F,.52)
  if(inAlbum||arrived&&b.course&&!b.completed){
    p.box(0,0,B,F,0,p.grad(0,F,'#08173464','#092345c9','#05213dee'))
  }else bay(p,B,F,escort,run?!!arrived&&b!.end===0&&b!.total===3:tree,run?!!arrived&&b!.end===1&&b!.total===3:boats,t)
  const map=quay(B,F)
  const size=Math.min(B*.217,F*.245,101)
  const at=b?.at??4,prev=u.lampUndo??b?.trail.at(-2)??at
  const q=!run||u.reduced||!u.demoAt?1:1-(1-clamp((now-u.demoAt)/310,0,1))**3
  const base=map.Y(prev)*(1-q)+map.Y(at)*q,mid=map.X(prev)*(1-q)+map.X(at)*q
  if(b&&!arrived){
    // Only the lower chart accepts moves. Never light a destination from a
    // previous voyage or mirror its path over the player's current cargo.
    const z=Math.min(B*.41,(F-64)*.514,168)
    const x=B*.5+(map.X(prev)-map.X(at))*(1-q)*.16
    const y=F*.643+Math.sin(t*2)*Math.min(2,F*.007)
    glow(p,x,y-z*.37,z*.79,'#65d9fb',.33)
    flagship(p,u,x,y,z)
    p.circle(x-z*.33,y-z*.40,z*.207,ink,color(mate),2.2)
    p.sprite(mate.index,x-z*.33,y-z*.20,z*.42)
    if(star)familiar(p,x+z*.42,y-z*.45+Math.sin(t*3)*2,z*.158,star)
    const rack=Math.min(1.84,(F-72)/102)
    lampRack(p,x,Math.min(F-48-14*rack,y+z*.19+8),b.caught.length,rack)
  }else if(!inAlbum&&!(arrived&&b.course&&!b.completed)){
    const target=b?.end!==undefined&&b.end>=0?b.end:b?.course?.side??u.lampTarget
    if(run&&target!==undefined){
      const Y=target?map.boatY:map.treeY
      const ok=arrived&&b.end===target&&(b.course?b.completed:b.total===3)
      const y=Y+(target?-1:1)*map.S*.55
      if(ok)glow(p,map.x,y,19,gold,.69)
      if(ok)p.icon('check',map.x,y,23,mint)
      else{
        const d=target?1:-1
        p.line([map.x-7,y-5*d,map.x,y+2*d,map.x+7,y-5*d],gold,3)
      }
    }
    if(!run&&!old){
      // The supply craft stays tied to the tower. Only the player sails.
      const x=B*.065,y=map.water+map.S*.19
      vessel(p,x,y,0,true,t,Math.min(.43,map.S*.007))
    }
    flagship(p,u,mid,base,size)
    p.circle(mid-size*.28,base-size*.43,size*.22,ink,color(mate),2)
    p.sprite(mate.index,mid-size*.28,base-size*.22,size*.44)
    if(star)familiar(p,mid+size*.56,base-size*.51+Math.sin(t*3)*2,size*.215,star)
  }
  if(arrived&&(u.ringFinish==='first'||u.ringFinish==='better'||u.lampStatus==='first'||u.lampStatus==='better')&&!u.reduced&&u.demoAt&&now-u.demoAt<2000){
    for(let i=0;i<25;i++){
      const f=(i*.13+t*.28)%1
      flare(p,(i*31.7%100)*B*.01,F*(.82-f*.59),Math.sin(f*Math.PI)*5,i%2?gold:mint)
    }
  }
  c.restore()
  if(inAlbum){
    if(u.ringCard!>=6)return starPicker(p,u,L,Y,B,F,X,A,T,net)
    groupPhoto(p,u,L,Y,B,F)
    p.pill('back','‹',L+8,Y+6,46,44,false,23)
    panel(p,X,A,B,T)
    return album(p,u,mate,X+13,A+11,B-26,T-23)
  }
  p.pill('back','‹',L+8,Y+6,46,44,false,23)
  p.text(u.lampGhost?'试划 · 不记成绩':b?.course?.mate?'星潮接力':b?.course?'金环夜航':'苔桥灯会',C,Y+27,21,gold,'center',B-154,800,ink)
  if(!run||arrived)for(let i=0;i<2;i++){
    const x=L+B-54+i*30,done=i?boats:tree
    p.circle(x,Y+26,14,ink,done?gold:'#7c91a9')
    c.save()
    if(!done)c.globalAlpha=.38
    festivalMark(p,x,Y+27,11,!i)
    c.restore()
  }
  if(arrived&&b.course&&run&&!b.completed){
    waterMap(p,b.course,C,Y+F*.51,Math.min(84,(B-36)/4.4,(F-104)/3.4),run)
  }else if(!arrived&&!run)destinations(p,u,L,Y,B,F)
  const speech=Y+F-23
  if(!run&&!u.lampEdit&&!u.lampReset&&u.lampPeek===undefined&&sixCrowns(book)){
    p.pill('ringBook','金环夜航  ›',L+10,speech-23,B-20,45,u.lampTarget===undefined,17)
    halo(p,L+36,speech,11)
  }else{
  p.box(L+10,speech-20,B-20,38,17,'#071831df','#618498')
  if(run&&!arrived){
    net(p,mate,L+34,speech,9)
    p.text(mate.name,L+53,speech,15,color(mate),'left',B*.21)
    const wish=b?.course?.side??u.lampTarget
    if(b&&wish!==undefined){
      const y=speech,end=L+B-39,miss=!b.open.some(n=>b.through[n]&(1<<wish))
      if(b.course)halo(p,end-60,y,12,b.hoop)
      p.icon(miss?'back':'go',end-29,y,19,miss?'#ffa797':mint)
      festivalMark(p,end,y,14,wish===0,false)
    }else{
      riverLamp(p,L+B-128,speech,10)
      p.icon('go',L+B-104,speech,15,paper)
      festivalMark(p,L+B-77,speech,13,true)
      festivalMark(p,L+B-39,speech,13,false)
    }
  }else{
    if(arrived&&b.course){
      const crew=b.course.mate?[run!.pilot,b.course.mate]:[run!.pilot]
      crew.forEach((id,i)=>{
        const q=m.roster.find(q=>q.id===id)!
        p.sprite(q.index,L+36+i*55,speech+16,34)
        if(i===1)halo(p,L+63,speech,8,b.hoop)
      })
      p.text(b.caught.length+' / 3',C+5,speech,16,gold)
      festivalMark(p,L+B-88,speech,12,b.course.side===0)
      p.text(coasts[b.course.side],L+B-23,speech,15,paper,'right',51)
    }else{
      p.text('禾禾',L+39,speech,15,gold)
      p.text(label,L+68,speech,15,paper,'left',B-92)
    }
  }
  }
  panel(p,X,A,B,T)
  const x=X+13,y=A+11,d=B-26,height=T-23
  if(u.lampGhost&&b&&run&&arrived){
    score(p,x+d*.5,y+height*.3,b,17)
    p.text('试划  ·  '+coasts[b.end]+'   '+b.steps+' 步',x+d*.5,y+height*.5,20,paper)
    p.pill('newCrew','撤一步',x,y+height-51,d*.45-4,49,false,16)
    p.pill('closeGhost','回航迹',x+d*.45+4,y+height-51,d*.55-4,49,true,16)
  }else if(u.lampReset||u.lampPeek!==undefined&&!u.lampGhost)trailSheet(p,u,mate,x,y,d,height,run)
  else if(run&&b){
    if(arrived&&b.course)nightResult(p,u,run,b,mate,x,y,d,height)
    else if(arrived)result(p,u,run,b,x,y,d,height)
    else tow(p,u,mate,run,b,x,y,d,height,now)
  }else pick(p,u,mate,x,y,d,height)
}
