import {compass,longRing,nextSpot,ringView,type Landing} from '../domain/starRing.ts'
import type {Frame} from './model.ts'
import {type Paint,gold,mint,paper,white,ink,tau} from './paint.ts'
import {glow,flare,ring,age,spray} from './shine.ts'
import {artPart,tablet} from './atelier.ts'

type Board=ReturnType<typeof ringView>
const sides=['#6ce6ff','#ffcc6c']
const lilac='#d6a6ff'
const frost='#68f5ff'
// The same wing silhouette marks the live target, each feather and the album.
export function wings(p:Paint,x:number,y:number,r:number,count:number,col=frost){
  const c=p.c
  c.save();c.translate(x,y);c.scale(r,r)
  for(const side of [-1,1]){
    c.save();c.scale(side,1)
    for(let i=2;i>=0;i--){
      const on=count>i*2+Number(side>0),k=1-i*.16
      const h=i*.19-.1
      c.beginPath()
      c.moveTo(.08,h+.13)
      c.quadraticCurveTo(.22,h-.16,k,h-.48+i*.14)
      c.quadraticCurveTo(k-.08,h+.08,.2,h+.29)
      c.closePath()
      c.fillStyle=on?p.grad(h-.39,.65,white,col,'#3673ab'):'#1b3554'
      c.fill()
      c.lineWidth=.044;c.strokeStyle=on?paper:'#587493';c.stroke()
    }
    c.restore()
  }
  c.restore()
  p.circle(x,y+r*.05,r*.32,ink,count===6?gold:col,Math.max(1,r*.07))
  p.star(x,y+r*.05,r*.31,count===6?gold:col)
  p.star(x,y+r*.05,r*.15,white)
}
export function featherMark(p:Paint,x:number,y:number,r:number,t=0){
  glow(p,x,y,r*1.75,frost,.76)
  p.circle(x,y,r*.82,'#074974','#b5fcff',Math.max(1,r*.098))
  p.star(x,y,r*.63,frost)
  p.star(x,y,r*.34,white)
  for(const d of [-1,1]){
    const lift=Math.cos(t*6)*.11
    for(let k=0;k<2;k++){
      const py=y+r*(k*.33-.17)
      p.line([x+d*r*.5,py,x+d*r*(1.33-.22*k),py-r*(.42+lift),x+d*r*(.99-.18*k),py+r*.09,x+d*r*.5,py+r*.19],k?frost:white,1,true)
    }
  }
}
function bead(p:Paint,x:number,y:number,k:Landing|undefined,r:number,current=false){
  if(k==='star'){p.star(x,y,r,gold);p.star(x,y,r*.52,white)}
  else if(k==='feather')featherMark(p,x,y,r*.84)
  else if(k==='miss'){
    p.circle(x,y,r*.69,'#442542','#f4a890',1.6)
    p.line([x-r*.35,y+r*.35,x+r*.35,y-r*.35],'#ffccb2',2)
  }else p.circle(x,y,r*.65,'#0b203a',current?white:'#698cb7',current?2.4:1.4)
}
export function aurora(p:Paint,x:number,y:number,r:number,t:number,crown=true){
  glow(p,x,y,r*1.7,lilac,.45)
  for(let i=0;i<6;i++){
    const a=t*.28+i*tau/6
    ring(p,x,y,r, [mint,lilac,gold][i%3],Math.max(1.5,r*.077),1,a,.88)
    p.star(x+Math.cos(a)*r,y+Math.sin(a)*r,r*.145,white)
  }
  if(!crown){p.star(x,y,r*.72,gold);p.star(x,y,r*.39,white);return}
  const rim=[x-r*.75,y-r*.35,x-r*.31,y-r*.06,x,y-r*.65,x+r*.31,y-r*.06,x+r*.75,y-r*.35,x+r*.54,y+r*.39,x-r*.54,y+r*.39,x-r*.75,y-r*.35]
  p.line(rim,'#bb632c',1,true);p.line(rim,gold,Math.max(1.7,r*.077))
  p.line([x-r*.42,y+r*.55,x+r*.42,y+r*.55],gold,Math.max(1.7,r*.12))
  p.star(x,y+r*.085,r*.34,white)
  for(let i=-1;i<2;i++)p.circle(x+i*r*.75,y-(i?.35:.65)*r,r*.108,gold)
}
function arcArrow(p:Paint,x:number,y:number,r:number,a:number,dir:number,color:string,size:number){
  const c=p.c;c.save()
  c.translate(x+r*Math.sin(a),y-r*Math.cos(a));c.rotate(a)
  p.line([-size*dir,-size,dir*size*.22,0,-size*dir,size],ink,size*.99)
  p.line([-size*dir,-size,dir*size*.22,0,-size*dir,size],color,size*.55)
  c.restore()
}
export function compassFace(p:Paint,v:Board,x:number,y:number,r:number,t:number,seat?:number,fire?:{d:number;f:number}){
  const {track,path,pos,line,lit}=v
  const point=(slot:number,rad=r)=>[x+Math.sin((slot-pos)*tau/12)*rad,y-Math.cos((slot-pos)*tau/12)*rad]
  const size=r*.122,step=seat===undefined?0:track.racks[Math.floor(line.length/3)][seat]
  glow(p,x,y,r*1.35,'#5f7cfc',.49)
  p.circle(x,y,r*1.12,p.grad(y-r,r*2,'#173b62','#101e44','#281d4a'),'#729ecc',1.2)
  ring(p,x,y,r*1.08,'#97ecff55',1)
  ring(p,x,y,r*.84,'#89acde55',1)
  for(let i=0;i<60;i++){
    const a=point(i/5,r*1.08),b=point(i/5,r*(i%5?1.056:1.03))
    p.line([...a,...b],'#b5e7ff55',1)
  }
  ring(p,x,y,r,'#071b36',r*.09)
  ring(p,x,y,r,'#638abb',2)
  if(path.length>1){
    for(let j=1;j<path.length;j++){
      const a=point(path[j-1]),b=point(path[j])
      const route=v.landings[j-1]
      p.line([...a,...b],route==='feather'?'#72faffc9':route==='miss'?'#fc967d86':'#7de3ec69',2)
    }
  }
  for(let i=0;i<2&&step;i++){
    if(fire&&fire.d!==i)continue
    const dir=i?1:-1,span=step*tau/12,col=sides[i]
    ring(p,x,y,r,col+'52',r*.115,1,(i?0:-span)-tau/4,span)
    ring(p,x,y,r,col,r*.042,1,(i?0:-span)-tau/4,span)
    for(let j=0;j<step;j++)arcArrow(p,x,y,r,(j+.57)*dir*tau/12,dir,white,r*.056)
    if(t&&!fire){
      const pt=point(pos+dir*step*(t*.65%1))
      flare(p,pt[0],pt[1],size*.37,col)
    }
  }
  for(let j=0;j<12;j++){
    const [a,b]=point(j),aim=step&&(j===compass(pos-step)?1:j===compass(pos+step)?2:0)
    const target=v.bird===undefined&&!v.landings.includes('feather')&&track.marks.includes(j),hit=lit.includes(j)
    if(aim){
      const col=sides[aim-1]
      glow(p,a,b,size*2.1,col,.65)
      p.circle(a,b,size*1.23,ink,col,2.7)
      ring(p,a,b,size*1.48,col,1.8,1,t*1.9,.98)
    }
    if(j===v.bird){
      featherMark(p,a,b,size*1.03,t)
    }else if(v.landings.some((k,n)=>k==='feather'&&path[n+1]===j)){
      p.circle(a,b,size*.76,'#105084',frost,1.4)
      p.icon('check',a,b,size*1.08,frost)
    }else if(hit){
      p.circle(a,b,size*.79,'#185261',mint,1.4)
      p.icon('check',a,b,size*1.16,mint)
    }else if(target){
      glow(p,a,b,size*1.6,gold,.68)
      p.star(a,b,size*(1+.09*Math.cos(t*4)),gold)
      p.star(a,b,size*.51,white)
    }else p.circle(a,b,size*.38,ink,'#8eb7d1',1.6)
  }
  if(seat!==undefined){
    const dir=fire?.d?1:-1
    const [a,b]=point(pos+(fire?dir*step*Math.min(1,fire.f*1.82):0))
    artPart(p,'boat',a,b,size*2.42)
    if(fire){
      const to=compass(pos+dir*step)
      const good=v.bird!==undefined?to===v.bird:track.marks.includes(to)&&!lit.includes(to)
      const col=good?(v.bird===undefined?gold:frost):'#ffa98c'
      flare(p,a,b,size*1.12,col)
      if(fire.f>.5)spray(p,a,b,size*3,(fire.f-.5)*2,col,13)
    }
  }else {
    const [sx,sy]=point(track.start)
    p.circle(sx,sy,size*.51,ink,white,1.4)
    p.circle(x,y-r,size*1.19,'#091f39a8',paper,1.2)
    artPart(p,'boat',x,y-r,size*2.28)
  }
}
export function ringSeat(u:Frame,v:Board){
  const i=u.model.party.findIndex(p=>p.id===(u.archer??u.model.player.id))
  return i<0||v.used.includes(i)?[0,1,2].find(k=>!v.used.includes(k))!:i
}
export function ringField(p:Paint,u:Frame,w:number,h:number,now:number){
  const m=u.model,s=m.ringOffer??m.race!.weave!.start
  const shot=m.bow?.shot,deep=longRing(s),draft=shot?.flight??m.bow?.draft??''
  const f=age(u,'shoot',shot?474:352,now)
  const moving=!!draft&&f<1&&u.fx?.type==='shoot'
  const off=!!shot||moving
  const view=ringView(m.stage.node,s,false,deep?(off?draft.slice(0,-1):draft):undefined)
  const {line,track,lit,used,bird}=view
  const fired=off&&draft?Number(draft.at(-1)):undefined
  const seat=fired!==undefined?fired>>1:shot?m.party.findIndex(a=>a.id===shot.family):ringSeat(u,view)
  const wide=w/h>1.32,W=wide?674:360,H=wide?336:578,scale=Math.min(1.9,w/W,h/H)
  const rack=track.racks[Math.floor(line.length/3)]
  const t=u.reduced?0:p.time,name=bird!==undefined?'追羽星':deep?'极光连射':'星弓逐星',k=m.party[seat]
  const fire=off?{d:fired!==undefined?fired%2:Number(shot?.key==='star'),f}:undefined
  p.heading=name+'，第'+(line.length+1)+'箭，'+k.name+'飞'+rack[seat]+'格，已接住'+view.score+'颗，共'+track.size+'颗'
  p.pane((w-W*scale)/2,(h-H*scale)/2,scale,W,H,()=>{
    const x=wide?164:180,y=wide?168:204,r=wide?125:124
    const cx=wide?495:180,cy=wide?151:421
    p.box(3,2,W-6,H-4,23,p.grad(0,H,'#091c3ee8','#172d56ee','#0b1b3cf7'),'#929bc6',1.6)
    for(let i=0;i<41;i++){
      const angle=t*.21+i*11
      const a=13+i*157%(W-26),b=11+(i*103)%(H-22)
      p.star(a,b,1.5+.64*Math.cos(angle),i%4?'#b2faff8c':'#ffc6a788')
    }
    for(let i=0;i<3;i++){
      const v=Array.from({length:33},(_,n)=>[n*W/32,H*(.26+i*.13+.13*Math.sin(t*.3+n*.166+i*.68))]).flat()
      p.line(v,['#50ddeb10','#7186ff13','#ac6bff14'][i],34)
    }
    p.c.save()
    if(fire&&deep){
      const turn=Math.max(0,(fire.f-.55)/.45)
      const angle=(fire.d?-1:1)*rack[seat]*tau/12*(turn*turn*(3-2*turn))
      p.c.translate(x,y);p.c.rotate(angle);p.c.translate(-x,-y)
    }
    compassFace(p,view,x,y,r,t,seat,fire)
    p.c.restore()
    const burst=fire?Math.max(0,(fire.f-.55)/.45):0
    glow(p,x,y,r*.65,'#838bff',.47)
    if(deep){
      if(bird!==undefined)wings(p,x,y-5,81,view.score)
      p.sprite(k.index,x,y+21,82)
      p.box(x-75,y+27,150,32,16,'#071631eb','#729bc8',1.2)
      p.line([x,y+34,x,y+52],'#6e97b9',1.5)
      for(let i=0;i<6;i++){
        const xx=x+(i-2.5)*21+(i<3?-7:7)
        bead(p,xx,y+43,view.landings[i],9,i===line.length)
      }
      p.text('第 '+(line.length+1)+' 箭',x,y-75,15,white)
    }else{
      p.sprite(k.index,x,y+24,90)
      for(let i=0;i<track.size;i++)p.star(x+(i-1)*18,y+45,8,i<lit.length?gold:'#536e9a')
    }
    if(burst)spray(p,x,y,104,burst,bird===undefined?gold:frost,20)
    const titleY=wide?34:29
    p.text(name,cx,titleY,20,bird===undefined?gold:frost,'center',135)
    if(!off){
      p.pill(draft?'dock78-'+line.length:'plain77',draft?'收帆':'清雾',wide?324:12,9,69,43,false,16)
      p.pill('pause','暂停',W-80,9,67,43,false,15)
    }
    const mid=wide?84:366
    const next=track.size===6&&line.length<3
    if(next){
      p.text('下组',cx-70,mid,15,paper)
      for(const [i,num] of track.racks[1].entries()){
        const a=cx-13+i*38
        p.circle(a,mid,13,ink,lilac,1.5)
        p.text(String(num),a,mid,16,white)
      }
    }else{
      if(deep){
        const max=view.score+6-line.length
        const goal=max===6?6:max>=5?5:max>=3&&view.score<3?3:0
        const col=goal===6?gold:goal===3?'#ffbd92':frost
        if(goal===6)aurora(p,cx-52,mid,14,t)
        else if(goal)wings(p,cx-52,mid,18,goal,col)
        else featherMark(p,cx-52,mid,13,t)
        const title=goal===6?'极光冠':goal===5?'银翼':goal===3?'铜翼':'星羽'
        p.text(title,cx-5,mid,16,col)
        p.text(goal?view.score+' / '+goal:'+'+view.score,cx+49,mid,16,white)
      }else p.text((line.length+1)+' / '+track.size+'  箭',cx,mid,17,paper)
    }
    const distance=rack[seat]
    for(const d of [0,1]){
      const to=nextSpot(track,view.pos,line.length,seat*2+d)
      const good=bird!==undefined?to===bird:track.marks.includes(to)&&!lit.includes(to)
      const col=sides[d],a=cx+(d?82:-82),title=(d?'右':'左')+'飞'+distance+'格'
      const tag=(deep?'wind78-'+line.length+'-':'wind77-')+k.id+'-'+d
      const b=cy+(off?0:p.button(tag,title+(good?bird!==undefined?'，有羽星':'，有星星':'，空位'),a-76,cy-31,152,62))
      tablet(p,a-76,b-31,152,62,d?'#94502d':'#116799',d?'#3f2439':'#0e3057',col,true)
      const dx=d?1:-1
      for(let j=0;j<2;j++)p.line([a+dx*(33+j*9),b-10,a+dx*(44+j*9),b,a+dx*(33+j*9),b+10],col,3)
      if(good&&bird!==undefined)featherMark(p,a-46*dx,b,12,t)
      else if(good){p.star(a-46*dx,b,14,gold);p.star(a-46*dx,b,8,white)}
      else p.circle(a-46*dx,b,7,ink,'#98bce1',1.4)
      const space=Math.min(13,53/distance)
      for(let j=0;j<distance;j++){
        const X=a+dx*(j-(distance-1)/2)*space
        p.circle(X,b,Math.min(4.8,space*.41),j===distance-1?white:col,ink,1.2)
      }
    }
    for(const [i,q] of m.party.entries()){
      const a=cx+109*(i-1),selected=i===seat,spent=used.includes(i)
      const b=(wide?259:514)+(off?0:p.button('archer-'+q.id,q.name+'，'+(spent?'本轮已飞':rack[i]+'格'),a-50,(wide?259:514)-51,100,102,spent))
      if(selected)glow(p,a,b,70,gold,.6)
      p.box(a-50,b-51,100,102,18,p.grad(b-50,100,selected?'#246089':'#213558','#07152c'),selected?gold:spent?'#2f4960':'#74abc9',selected?2.7:1.5)
      p.c.save()
      if(spent)p.c.globalAlpha=.37
      p.sprite(q.index,a,b+20,66)
      p.c.restore()
      if(selected)p.line([a-9,b-58,a+9,b-58,a,b-48],gold,1,true)
      if(spent)p.icon('check',a,b+25,25,mint)
      else {
        if(bird!==undefined&&[0,1].some(n=>nextSpot(track,view.pos,line.length,i*2+n)===bird))
          featherMark(p,a+30,b-32,12+Math.sin(t*4),t)
        p.circle(a-31,b-32,15,ink,selected?gold:paper,1.5)
        p.text(String(rack[i]),a-31,b-32,19,selected?gold:white)
        for(let n=0;n<rack[i];n++)p.circle(a+11*(n-(rack[i]-1)*.5),b+34,3.8,selected?gold:'#93cfff')
      }
    }
  })
}
