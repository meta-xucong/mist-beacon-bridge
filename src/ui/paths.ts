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
import {flare,stream} from './shine.ts'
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
    const yy=y+p.button('path-'+path,name,x,y,width,51)
    tablet(p,x,yy,width,51,active?'#237e81':'#13415e',ink,active?gold:'#5a879d',active)
    sigil(p,path,x+25,yy+25,30,form)
    const test=u.panel==='trial'&&form>=2?u.practiceShot:undefined
    p.text(name,x+width*.55,yy+(test?15:25),17,active?gold:paper)
    if(test){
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
export function pathPreview(p:Paint,u:Frame,c:number,y:number,form:number){
  const path=chosenPath(u),yy=y+p.button('previewSkill','试试进化后的招式',c-116,y-25,232,50)
  tablet(p,c-116,yy-25,232,50,'#15455a',ink,mint,false)
  if(u.model.total<24){
    p.sprite(person(u.focus,form).index,c-89,yy+20,39)
    p.icon('go',c-61,yy,15,paper)
    if(path==='guard')artPart(p,'shield',c-30,yy,29)
    else for(const d of [-1,1])p.icon('bolt',c-30+d*9,yy,24,gold)
  }else if(path==='guard'){
    breaker(p,c-87,yy-3,15,p.time)
    p.icon('go',c-59,yy,17,mint)
    sigil(p,path,c-27,yy,32,form)
  }else{
    crystal(p,c-92,yy,15,2)
    p.line([c-75,yy,c-57,yy-10,c-38,yy],mint,2)
    crystal(p,c-28,yy,14,0)
    if(form===3)crystal(p,c-53,yy+8,10,1)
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
  p.heading=pet.name+(early?' · 首浪轻击，'+(route==='guard'?'挡浪，蓄力 1':'蓄满，可开大招'):' · 海上试招')
  panel(p,l-15,side?(h-278)/2:y,side?2*b+48:b+30,side?278:514)
  p.text(early?pet.name+' · 首浪轻击':p.heading,x,y+27,19,gold)
  p.box(l,y+50,b,184,14,p.grad(y+50,184,'#245c8e','#1e8593','#082541'),'#629bad')
  if(early){
    const water=3,move=opening(route,water),safe=!!move.shield
    const actor=x-b*.25,wind=x+b*.24,z=y+145
    p.box(l+12,y+62,b-24,25,12,ink)
    p.icon('heart',l+27,y+75,18,'#ff9587')
    p.text(safe?'30 / 30':'27 / 30',l+67,y+75,14,paper)
    for(const s of [0,1]){
      const cx=l+b-28-s*23
      p.circle(cx,y+74,10,s<move.energy?'#a55b22':ink,gold)
      if(s<move.energy)p.icon('bolt',cx,y+74,15,gold)
    }
    p.sprite(pet.index,actor+Math.sin(q*Math.PI)*14,z+36,81)
    breaker(p,wind+22-q*22,z+9,37,p.time)
    p.text('3',wind+24,y+108,17,white)
    stream(p,actor+17,z-2,wind,z,q,-24,gold,4)
    if(safe)artPart(p,'shield',x,z,48)
    else for(const d of [-1,1])p.icon('bolt',x+d*10,z,29,gold)
    p.box(l+8,y+191,b-16,35,12,ink)
    p.text(safe?'挡住 3':'体力 −3',x-b*.255,y+209,15,safe?mint:'#ffad93')
    p.icon('go',x,y+209,18,paper)
    p.text(safe?'蓄力 1':'大招就绪',x+b*.24,y+209,15,gold)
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
