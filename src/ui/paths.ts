import {nativePath,opening} from '../domain/relay.ts'
import {available} from './bond.ts'
import {affinity,aim,codeOf,power,rebounds,source,surge} from '../domain/homeward.ts'
import {type Path} from '../domain/footprints.ts'
import {type Frame,person} from './model.ts'
import {artPart,panel,tablet} from './atelier.ts'
import {clamp,gold,ink,mint,paper,white,type Paint} from './paint.ts'
import {crystal} from './tideFeedback.ts'
import {breaker} from './weather.ts'
import {finger} from './pictures.ts'
import {flare,stream,elementLight,glow,ring} from './shine.ts'
import {starPrint} from './field.ts'

export const chosenPath=(u:Frame)=>u.branch??u.model.field.find(a=>a.id===u.focus)?.path??nativePath(u.focus)
export function sigil(p:Paint,path:Path,x:number,y:number,r:number,form:number){
  if(path==='guard'){
    artPart(p,'shield',x,y,r*.84,r)
    if(form===3)p.icon('heart',x+r*.26,y+r*.18,r*.54,'#ff91ae')
  }else{
    p.line([x-r*.41,y+r*.28,x,y-r*.22,x+r*.38,y+r*.21],gold,2.3)
    for(const i of [-1,0,1]){
      if(i===1&&form<3)continue
      p.star(x+i*r*.37,y+(i?.23:-.22)*r,r*.26,i?mint:gold)
    }
  }
}
// Keep the same starting crystal when comparing forms. A third-form
// chase remembers which of the two legal bounces the player picked.
export function practiceAim(path:Path,form:number,j:number,far=false){
  const base=power(path,form)
  return {j,tool:base===8&&far?9:base,far}
}
export function pathKeys(p:Paint,u:Frame,l:number,y:number,b:number,form:number){
  const width=(b-8)/2
  for(const [i,path] of (['guard','chase'] as const).entries()){
    const name=i?'追浪':'护航',active=chosenPath(u)===path,x=l+i*(width+8)
    const early=u.model.total<24,preview=opening(path,3)
    const yy=y+p.button('path-'+path,name+(early?(i?'，首浪蓄满':'，首浪挡浪并蓄一格'):''),x,y,width,51)
    tablet(p,x,yy,width,51,active?'#237e81':'#13415e',ink,active?gold:'#5a879d',active)
    sigil(p,path,x+25,yy+25,30,form)
    const test=u.panel==='trial'&&form>=2?u.practiceShot:undefined
    p.text(name,x+width*.55,yy+(test||early?14:25),17,active?gold:paper)
    if(early){
      const mid=x+width*.57
      if(preview.shield)p.icon('shield',mid-13,yy+36,18,mint)
      for(let k=0;k<preview.energy;k++)p.icon('bolt',mid+8-19*k,yy+36,18,gold)
    }else if(test){
      const board=trainingSea()
      const result=aim(board,codeOf(u.focus),test.j,practiceAim(path,form,test.j,test.far).tool)
      const hits=result.damage.reduce((s,v)=>s+v,0)
      p.icon('sword',x+width*.36,yy+37,14,gold)
      p.text(String(hits),x+width*.36+14,yy+37,14,paper)
      const hearts=2+Number(result.heal)-Number(result.hurt)
      for(let j=0;j<3;j++)p.icon('heart',x+width*.63+j*12,yy+37,12,j<hearts?'#ff9aa8':'#091f36')
    }
    if(active)p.icon('check',x+width-17,yy+25,16,gold)
  }
}
// Use the actual evolved sprite and element. Branch previews do not change
// its species talent, consume resources or queue an attack.
export function pathPose(p:Paint,u:Frame,id:string,form:number,x:number,y:number,size:number){
  const pet=person(id,form),shield=chosenPath(u)==='guard',c=p.c
  const t=u.reduced?.25:p.time*.65%1,hit=Math.sin(Math.PI*t)**4
  const tint=elementLight(pet.element),r=size*.5
  const offset=shield?0:-hit*r*.18,lift=shield?0:hit*r*.12
  c.save();c.translate(x,y)
  p.circle(0,0,r,shield?'#16556a':'#4f3453',shield?mint:gold,2)
  glow(p,0,2,r,tint,.43)
  if(!shield){
    for(let j=0;j<3;j++){
      const h=(j-1)*r*.43
      p.line([r*1.05,h-9,-r*.44+offset,h+6],j===1?gold:tint,2.6)
      flare(p,r*(.8-t)+offset,h,4,tint)
    }
  }
  p.sprite(pet.index,offset,r*.93-lift,size)
  if(shield){
    ring(p,0,0,r*(.88+.1*hit),mint,2.5,1,Math.PI*.62,2.48)
    artPart(p,'shield',-.59*r,.42*r,size*.37,size*.45)
    flare(p,-.81*r,.28*r,4+4*hit,mint)
  }else{
    for(const d of [-1,1])p.star(-r*.72+offset*.5,d*r*.17,size*.09,d<0?gold:tint)
  }
  c.restore()
}
export function pathPreview(p:Paint,u:Frame,c:number,y:number,form:number){
  const path=chosenPath(u),yy=y+p.button('previewSkill','试试进化后的招式',c-116,y-25,232,50)
  tablet(p,c-116,yy-25,232,50,'#15455a',ink,mint,false)
  const pulse=u.reduced?1:(p.time*.85)%1
  breaker(p,c-97+17*pulse,yy-3,13,p.time)
  artPart(p,'boat',c-53,yy+3,38)
  if(u.model.total<24){
    const first=opening(path,3)
    if(first.shield)artPart(p,'shield',c-72,yy,23)
    for(let i=0;i<first.energy;i++)p.icon('bolt',c-8-i*16,yy,19,gold)
  }else if(path==='guard'){
    sigil(p,path,c-71,yy,28,form)
  }else{
    crystal(p,c-12,yy,12,2)
    const X=c-28
    p.line([X-9,yy-9,X,yy-17,X+8,yy-17],mint,2)
    if(form===3)crystal(p,X+4,yy+10,8,1)
  }
  p.icon('play',c+18,yy,15,gold)
  p.text('试一招',c+64,yy,17,paper)
}
export const trainingSea=()=>({...source(3,0,33),hearts:2})
export function schoolAtSea(p:Paint,u:Frame,w:number,h:number,now:number){
  const id=u.focus,f=codeOf(id),form=u.tab,pet=person(id,form),way=chosenPath(u)
  const v=u.model.field.find(k=>k.id===id)!,real=u.model.roster.find(a=>a.id===id)!
  const side=h<530,b=Math.min(side?(w-60)/2:w-46,426)
  let x=side?(w-b-18)/2:w/2,y=(h-(side?246:514))/2,l=x-b/2
  const btl=trainingSea(),hot=surge(btl),tool=power(way,form),shot=u.practiceShot,start=u.bouncing
  const choices=start===undefined?[]:rebounds(btl,start,tool)
  const a=shot&&aim(btl,f,shot.j,shot.tool)
  const q=u.reduced?1:clamp((now-(u.demoAt??0))/540,0,1)
  const early=u.model.total<24,route=form===1?nativePath(id):way
  p.heading=pet.name+(early?' · 左护航右追浪，同一股浪，当前首浪轻击，'+(route==='guard'?'挡浪，蓄力 1':'蓄满，可开大招'):' · 海上试招')
  panel(p,l-15,side?(h-278)/2:y,side?2*b+48:b+30,side?278:514)
  p.text(early?pet.name+' · 首浪轻击':p.heading,x,y+27,19,gold)
  p.box(l,y+50,b,184,14,p.grad(y+50,184,'#245c8e','#1e8593','#082541'),'#629bad')
  if(early){
    // The trial uses ONE wave, one charge baseline and the same pet in
    // both panes. The real battle reads its own tide, passives and caps.
    const water=3
    for(const [i,path] of (['guard','chase'] as const).entries()){
      const move=opening(path,water),on=route===path,safe=!!move.shield
      const cx=x+(i?1:-1)*b*.245,half=b*.238,actor=cx-half*.43
      const tint=safe?mint:gold
      p.box(cx-half,y+54,half*2,176,13,p.grad(y+54,176,on?'#215c7e':'#143552','#071f36'),on?tint:'#447990',on?2:1)
      const ty=y+73
      p.icon('heart',cx-half+14,ty,15,'#ff948a')
      p.text(String(30-(water-move.shield)),cx-half+37,ty,15,paper)
      for(const j of [0,1]){
        const X=cx+half-14-j*21
        p.circle(X,ty,9,j<move.energy?'#94601f':ink,gold)
        if(j<move.energy)p.icon('bolt',X,ty,14,gold)
      }
      const z=y+148,wind=cx+half*(.72-.4*q)
      p.sprite(pet.index,actor+Math.sin(q*Math.PI)*6,z+23,Math.min(77,half*1.04))
      breaker(p,wind,z+4,Math.min(30,half*.38),p.time)
      p.text('3',wind,y+107,15,white)
      stream(p,actor+5,z-3,wind,z,q,-21,gold,3)
      if(safe)artPart(p,'shield',cx,z-4,33)
      else for(const d of [-1,1])p.icon('bolt',cx+d*7,z-6,21,gold)
      if(on)p.icon('check',cx-half+15,y+102,16,mint)
      p.box(cx-half+5,y+185,half*2-10,38,11,ink)
      p.icon(safe?'shield':'heart',cx-27,y+204,19,safe?mint:'#ff988d')
      p.text(safe?'挡 3':'−3',cx+10,y+204,17,safe?mint:'#ffb18b')
    }
  }else{
  const xs=[0,1,2].map(j=>l+(j+.5)*b/3)
  p.sprite(pet.index,x,y+130,81)
  if(v.found.length===3)starPrint(p,x+31,y+73,11)
  for(let i=0;i<3;i++){
    const n=2+Number(!!a?.heal)-Number(!!a?.hurt)
    p.icon('heart',l+19+i*20,y+71,18,i<n?'#ff97aa':'#082339')
  }
  sigil(p,way,l+b-32,y+77,34,form)
  for(const [j,xx] of xs.entries()){
    const pick=choices.includes(j),lit=start===j||pick
    const dy=p.button('spark-'+j,'试击'+['左','中','右'][j]+'晶',xx-b/6+2,y+135,b/3-4,95,start!==undefined&&!pick)
    const yy=y+179+dy
    if(hot===j){
      breaker(p,xx-19,yy-34,14,p.time)
      if(way==='guard')artPart(p,'shield',xx+12,yy-31,24)
    }
    if(lit||shot?.j===j)p.circle(xx,yy,29,ink,pick?gold:mint,2)
    crystal(p,xx,yy,22,affinity(btl,j))
    const n=a?.damage[j]??0
    if(n&&shot){
      const primary=shot.j===j
      const r=clamp(primary?q*2:q*2-1,0,1)
      if(r>0)stream(p,primary?x:xs[shot.j],primary?y+118:yy,xx,yy,r,-29,primary?gold:mint,4)
      if(r>.6)flare(p,xx,yy,9+10*(1-r),mint)
    }
    if(n)p.text('−'+n,xx,yy+36,18,gold)
    else if(!a){
      if(pick&&j===(choices.includes(hot)?hot:choices[0])||start===undefined&&j===1)finger(p,xx+15,yy+8,p.time)
      if(pick)p.icon('go',xx,yy+37,16,gold)
    }
  }
  }
  if(side){l+=b+18;x+=b+18;y=(h-250)/2-243}
  if(early&&form===1)p.text(route==='guard'?'天生护航':'天生追浪',x,y+268,18,mint)
  else pathKeys(p,u,l,y+243,b,form)
  for(let j=1;j<=3;j++){
    const k=(b-12)/3,X=l+(j-1)*(k+6),on=form===j
    const yy=y+301+p.button('compare-'+j,'试用'+person(id,j).name,X,y+301,k,69)
    tablet(p,X,yy,k,69,on?'#206a78':'#10344e',ink,on?gold:'#355871',on)
    p.sprite(person(id,j).index,X+k/2,yy+51,49)
    for(let i=0;i<j;i++)p.star(X+k/2+(i-(j-1)/2)*16,yy+58,6,on?gold:mint)
  }
  const can=form>=2&&real.form>=2&&u.model.screen==='crew'&&u.stack.at(-1)?.panel!=='transform',half=(b-8)/2
  p.pill('trialCast',early?'再试一次':start!==undefined?'重选起点':shot?'再试一次':'看演示',l,y+380,can?half:b,50,true,16)
  if(can){
    const name=way==='guard'?'护航':'追浪'
    if(v.path===way){
      p.icon('check',x+23,y+405,18,mint)
      p.text('已学'+name,x+half*.6,y+405,16,mint)
    }else p.pill('choosePath','学'+name,x+4,y+380,half,50,false,16)
  }
  const pair=can&&available(u)
  p.pill('back','返回',l,y+442,pair?half:b,51)
  if(pair)p.pill('pairTry','搭档试招',x+4,y+442,half,51)
}
