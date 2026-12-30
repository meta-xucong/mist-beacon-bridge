import {lands} from '../domain/content.ts'
import {codeOf} from '../domain/homeward.ts'
import {person,type Frame} from './model.ts'
import {ink,mint,gold,paper,white,type Paint} from './paint.ts'
import {panel,tablet,artPart} from './atelier.ts'
import {glow,flare,corona,islandLight,spray} from './shine.ts'
import {finger} from './pictures.ts'
import {crestWave} from './rigging.ts'

export function paw(p:Paint,x:number,y:number,r:number,color=gold){
  p.circle(x,y+r*.34,r*.54,color)
  for(const i of [-1,0,1])p.circle(x+i*r*.67,y-r*(i?.31:.71),r*.28,color)
}
// Each family leaves a distinct silhouette. Do not rely on hue or reading a name.
function mark(p:Paint,n:number,x:number,y:number,r:number,col:string){
  const c=p.c
  c.save();c.translate(x,y);c.scale(r/16,r/16)
  if(n===0)paw(p,0,0,15,col)
  if(n===1){
    p.line([-15,0,-9,-6,0,-9,8,-6,15,-13,13,0,15,13,8,6,0,9,-9,6],col,1,true)
    p.circle(-7,-2,2,ink)
  }
  if(n===2)for(const k of [-1,0,1])p.line([0,11,0,2,k*11,k?-9:-14],col,5)
  if(n===3)for(const i of [-1,1]){
    p.circle(i*8,1,7,col)
    p.line([i*4,1,i*3,-12,i*10,-4,i*15,-11,i*14,2],col,1,true)
    p.line([i*9,3,i*4,12],col,5)
  }
  if(n===4){p.circle(0,0,15,col);p.circle(6,-4,13,ink)}
  if(n===5){p.line([-13,-12,0,-4,13,-12,9,-2,0,14,-9,-2],col,1,true);p.line([0,-4,0,10],ink,2)}
  if(n===6)p.icon('post',0,0,33,col)
  if(n===7)artPart(p,'flame',0,0,30)
  if(n===8){p.circle(0,0,12,ink,col,5);p.circle(0,0,4,col)}
  if(n===9)p.star(0,0,17,col)
  c.restore()
}

export function starPrint(p:Paint,x:number,y:number,r:number){
  glow(p,x,y,r*1.55,'#ffe885',.68)
  p.star(x,y,r*1.33,gold)
  p.circle(x,y,r*.78,ink,paper,1.2)
  paw(p,x,y,r*.55,gold)
}
type View=Frame['model']
export const stampCount=(m:View)=>m.field.filter(v=>v.found.length===3).length+'/'+m.field.length
export function nextPrint(m:View){
  const open=m.field.filter(v=>(v.open||v.owned)&&v.found.length<3)
  return open.find(v=>v.ready&&v.owned&&v.found.length===2)??
    open.find(v=>v.found.length===1)??open.find(v=>!v.owned)??open.find(v=>v.ready)??open[0]??m.field[0]
}

export function field(p:Paint,u:Frame,w:number,h:number){
  const m=u.model,v=m.field.find(a=>a.id===u.focus)!,f=codeOf(v.id),n=v.found.length
  if(h<316)return p.pane(0,0,h/316,w*316/h,316,()=>field(p,u,w*316/h,316))
  const side=h<530,width=Math.min(455,side?(w-14)/2:w-16),H=side?Math.min(354,h-8):526
  const dx=side?width+4:0,x=(w+dx)/2,y=(h-H)/2,l=x-width/2+16,b=width-32
  const hero=m.roster.find(a=>a.id===v.id)??person(v.id)
  const t=p.time,col=islandLight[v.island],cx=x-b*.28,Y=y+(side?(H-294)/2+6:170)
  const locked=!v.open&&!v.owned,home=(v.island+1)+'-6',total=stampCount(m)
  p.heading='伙伴寻访 · '+hero.name+'，伙伴 '+m.roster.length+'，星印 '+total+(locked?'，通过前一站后到 '+v.site:'')
  panel(p,l-dx-16,y,width+dx,H)
  const center=x-dx,topY=y+(side?(H-232)/2:0)
  p.icon('heart',center-103,topY+30,21,'#ff9c9a')
  p.text('伙伴 '+m.roster.length+'/'+m.field.length,center-53,topY+31,16,paper)
  starPrint(p,center+21,topY+30,12)
  p.text('星印 '+total,center+76,topY+31,16,gold)
  const q=b/5
  m.field.forEach((a,i)=>{
    const r=Math.min(23,q*.405),xx=l-dx+(i%5+.5)*q,on=a.id===v.id
    const pet=m.roster.find(k=>k.id===a.id)??person(a.id)
    const top=topY+51+Math.floor(i/5)*54
    const yy=top+26+p.button('seek-'+a.id,pet.name+' · '+lands[a.island].name+' '+a.site+(a.found.length===3?' 已有星印':a.owned?' 已结伴':a.open?' 可寻访':' 未到达'),xx-q/2+1,top,q-2,52)
    if(on)glow(p,xx,yy,r*1.55,col,.91)
    p.circle(xx,yy,r,on?'#297d7d':ink,on?gold:a.owned?mint:'#577186',on?3:1.4)
    p.c.save()
    if(!a.owned&&!on)p.c.globalAlpha=a.open?.8:.48
    p.sprite(pet.index,xx,yy+r-1,r*1.98)
    p.c.restore()
    if(a.found.length===3)starPrint(p,xx+r*.76,yy+14,10)
    else if(a.owned)p.icon('heart',xx+r*.72,yy+13,14,'#ff9c9a')
    else if(a.open)paw(p,xx+r*.76,yy+13,8)
    else p.icon('lock',xx+r*.76,yy+13,13,paper)
    if(a.found.length&&a.found.length<3)p.star(xx-r*.78,yy-13,6,gold)
  })
  // The scene is clipped independently of the buttons and changes with the habitat.
  p.box(l,Y,b,232,15,ink,col,1.5)
  const c=p.c
  c.save();c.clip()
  p.crop(p.images.scenes,2+768*(v.island%2),2+512*Math.floor(v.island/2),764,508,l,Y,b,232)
  p.box(l,Y,b,232,0,p.grad(Y,232,'#001b38fc','#061c3544','#17345a27','#041b38f5'))
  const bob=3*Math.sin(t*3)
  p.text(hero.name,l+13,Y+20,18,paper,'left',b*.46)
  p.text(lands[v.island].name+(n>=2?'':'  '+v.site),l+b-12,Y+20,16,col,'right',b*.46)
  const stone=(xx:number,yy:number,r:number,kind:number,bright=false)=>{
    p.circle(xx,yy+4,r,'#062440')
    p.circle(xx,yy,r,ink,bright?gold:mint,2)
    mark(p,kind,xx,yy,r*.59,bright?gold:mint)
  }
  if(locked){
    p.c.save();p.c.globalAlpha=.53;p.sprite(hero.index,x,Y+162+bob,115);p.c.restore()
    p.circle(x,Y+119,24,ink,col,2)
    p.icon('lock',x,Y+119,26,paper)
    p.text('到达 '+v.site+' 后寻访',x,Y+197,18,white,'center',b-6,700,ink)
  }else if(n<2){
    p.sprite(hero.index,cx,Y+118+bob,74)
    stone(x,Y+81,30,f,true)
    p.line([x-5,Y+121,x,Y+126,x+5,Y+121],gold,3)
    for(let k=0;k<2;k++){
      const xx=x+b*(.21+.112*k)
      p.circle(xx,Y+80,10,k<n?gold:ink,gold,1.5)
      if(k<n)p.icon('check',xx,Y+80,14,ink)
      else paw(p,xx,Y+80,6,mint)
    }
    for(let i=0;i<3;i++){
      const j=(i+3-Number(v.route[n]))%3
      const kind=j?(f+(j===1?3:6)+n)%10:f
      const id='print-'+v.id+'-'+n+'-'+i,miss=u.missed===id
      const xx=l+(i+.5)*b/3,elapsed=Date.now()-(u.lastMiss??0)
      const yy=Y+181+p.button(id,'足迹 '+(i+1),xx-b/6+3,Y+136,b/3-6,87)
      const sx=xx+(miss&&!u.reduced&&elapsed<330?5*Math.sin(elapsed/22):0)
      crestWave(p,sx,yy+31,Math.min(45,b/8),t)
      if(!n)stone(sx,yy,Math.min(31,b/10),kind)
      else{
        const r=Math.min(20,b/14),d=(i+f)%2?1:-1
        const other=(f+1+i)%10,extra=other===f?(f+2)%10:other
        p.box(sx-b/6+5,yy-42,b/3-10,82,20,'#0c304fbc',miss?'#ff897a':'#668a9d',1.6)
        stone(sx-d*r*.66,yy-17,r,extra)
        stone(sx+d*r*.66,yy+14,r,kind)
      }
      if(miss)p.icon('exit',sx+20,yy-20,20,'#ff897a')
    }
  }else if(v.next&&u.destination===v.id){
    const next=v.next,at=Number(next.split('-')[1]),last=Number((v.owned?home:v.site).split('-')[1])
    const count=Math.max(1,last-at+1),span=(b-64)/Math.max(1,count-1)
    const pos=(j:number)=>count===1?x:l+32+span*j
    const line=Y+141
    for(let j=0;j<count;j++){
      const sx=pos(j),end=j===count-1
      if(j)for(let i=1;i<5;i++)p.circle(sx-span*i/5,line,2.1,paper)
      p.circle(sx,line,j?12:22,ink,!j?gold:mint,2)
      if(end&&j)artPart(p,v.owned?'beacon':'boat',sx,line,22)
      if(j)p.text(String(at+j),sx,line+27,14,paper)
    }
    p.button('findFirst','启程去'+next,pos(0)-25,line-25,50,50)
    artPart(p,'boat',pos(0),line,35)
    p.icon('go',pos(0),line-34,19,gold)
    p.sprite(hero.index,pos(count-1),line-32,52)
    p.text(next,pos(0),line+40,19,gold,'center',65,800,ink)
  }else{
    const yy=Y+181+bob
    glow(p,x,yy-64,110,col,.75)
    p.sprite(hero.index,x,yy,138)
    if(n===3){
      corona(p,x,yy-65,74,t,gold)
      starPrint(p,x+52,yy-94,24)
      if(u.demoAt&&!u.reduced&&Date.now()-u.demoAt<900)spray(p,x,yy-57,115,(Date.now()-u.demoAt)/900,gold)
    }else if(v.ready&&v.owned){
      const xx=x+55,cy=yy-33+p.button('touch-'+v.id,'和'+hero.name+'碰爪',xx-33,Y+112,66,67)
      p.circle(xx,cy,26,ink,gold,2)
      paw(p,xx,cy,17)
      finger(p,xx+14,cy+6,t)
    }
    if(n===3){
      const mem=m.pets.memories[v.id]
      const first=v.first?v.first+' 相遇':v.starter?'一起出发':'已结伴'
      const deed=mem?.kind==='fight'?mem.node+' '+mem.act:mem?.kind==='harbor'?'港口练成':'星印接力'
      p.box(l+6,Y+185,b-12,37,13,'#031d34eb')
      p.text(first+'  ·  '+deed,x,Y+204,15,paper,'center',b-21)
    }else{
      // A heart is recruitment. The lantern belongs to this family's island.
      const row=Y+206
      p.box(l+6,row-19,b-12,38,13,'#031d34eb')
      const span=(b-12)/3
      for(let j=0;j<3;j++){
        const done=[v.owned,v.ready,n===3][j],at=l+6+span*(j+.5)
        const colour=done?mint:!j||v.owned&&(j===1||v.ready)?gold:'#7995ac'
        if(j===0)p.icon('heart',at-20,row,18,done?'#ff9c9a':colour)
        if(j===1)artPart(p,'beacon',at-20,row,19)
        if(j===2)starPrint(p,at-20,row,10)
        p.text([v.owned?'结伴':v.site,home,'碰爪'][j],at+6,row,13,colour,'center',31)
        if(done)p.icon('check',at+span*.36,row,13,mint)
        if(j<2)p.icon('go',at+span*.5,row,12,paper)
      }
    }
  }
  c.restore()
  const dy=Y+243
  if(locked){
    const target=nextPrint(m)
    p.pill('seekReady','去找'+(m.roster.find(a=>a.id===target.id)??person(target.id)).name,l,dy,b,47,true)
  }else if(v.next){
    if(u.destination===v.id)p.pill('findSail','出发   '+v.next,l,dy,b,47,true)
    else p.pill('findRoute','看航线',l,dy,b,47,false)
  }else if(n===3){
    p.pill('sample-'+v.id,'试一招',l,dy,b,47,true)
    artPart(p,'shield',x-91,dy+24,24)
    p.icon('swap',x-66,dy+24,17,ink)
    starPrint(p,x+76,dy+24,13)
  }else if(n===2){
    p.pill('pawMeet','碰爪',l,dy,b,47,true)
  }else{
    const yy=dy+23
    mark(p,f,x-61,yy,15,gold)
    p.icon('go',x-30,yy,17,paper)
    p.text('找相同的',x+25,yy,16,mint)
    flare(p,x+76,yy,6,gold)
  }
  p.pill('back','返回小游戏',l-dx,side?topY+175:y+465,b,46,!!v.next&&u.destination!==v.id)
}
