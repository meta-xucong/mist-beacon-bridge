import {starCourse} from './beacons.ts'
import {workSteps} from './errands.ts'
import {plans} from '../domain/rescue.ts'
import {raceBand} from './flagDeck.ts'
import {courseRibbon} from './courseRibbon.ts'
import {emblem} from './emblem.ts'
import {Paint,white,ink,mint,paper,gold} from './paint.ts'
import {root} from './keepsakes.ts'
import {finger} from './pictures.ts'
import {mark} from './locks.ts'
import type {Frame} from './model.ts'

type View=Frame['model']
export const ribbon=(m:View)=>m.phase==='choose'&&!m.task&&!m.lighting&&!!(m.sea||m.area&&m.boss&&m.artReady||m.job)
export const petPlans:Record<string,string>=Object.fromEntries(Object.entries(plans).map(([id,path])=>[id,path.toLowerCase()]))
const kind=(skill:string)=>['light','guard','burst'].indexOf(skill)

export function tower(p:Paint,u:Frame,c:number,y:number){
  const m=u.model,partner=m.partner,area=m.area
  const t=u.reduced?0:(Date.now()-u.since)/1000
  const link=(x:number)=>p.icon('go',x,y,21,'#79bec7')
  const skill=(k:number,x:number,lit:boolean)=>{
    p.circle(x,y,21,lit?'#216657':'#14344b',lit?mint:'#46718c',1.8)
    emblem(p,m.player.id,k,x,y+17,35)
    if(lit){p.circle(x+14,y+13,8,ink);p.icon('check',x+14,y+13,15,mint)}
  }
  p.box(c-146,y-27,292,54,18,'#081f36','#375d76')
  if(m.work)return workSteps(p,m.job!.id,c,y,290,m.work.at,m.moves)
  if(m.race&&m.round<=2)return raceBand(p,m,c,y)
  if(m.route)return courseRibbon(p,u,c,y)
  if(m.sea){
    const b=m.sea,dim='#638397',lit=b.boats>1
    const ship=(i:number,on:boolean)=>{
      const x=c+87+i*32
      p.icon('ship',x,y+Math.sin(t*3+i)*2,27,on?gold:dim)
      if(!on)p.icon('ship',x,y,20,ink)
      p.line([x-12,y+16,x-6,y+13,x,y+16,x+7,y+13,x+12,y+16],on?mint:dim,2)
    }
    const x=c-116
    if(b.available||b.used){
      const top=y+(b.available?p.button('signal',['',m.index?'拨镜接船':'榕根托船','映月留火','引火点灯'][area],x-25,y-25,50,50):0)
      p.circle(x,top,22,b.used?'#0c554e':'#225577',b.used?mint:gold,2)
      if(area===1&&!m.index)root(p,x,top,16)
      else if(area===1)p.icon('swap',x,top,27,white)
      else mark(p,area===2?'月':'火',x,top,15,area===2?paper:'#ffa445')
      if(b.used)p.icon('check',x+17,top+13,19,mint)
      else if(!u.gated&&!partner&&(!m.index||b.coast))finger(p,x+12,top+4,t)
    }
    if(area===1||partner){
      const prev=m.lastMoves.at(-1)
      if(!b.available&&!b.used)mark(p,area===1?'月':area===2?'火':'星',x,y,15,paper)
      const next=partner??(!m.swapped&&prev?m.party.find(q=>q.id!==m.player.id):undefined)
      if(next){
        p.sprite(m.player.index,c-64,y+20,43)
        p.icon('swap',c-24,y,22,mint)
        const top=y+p.button('swap-'+next.id,'换上'+next.name,c-6,y-25,50,50)
        p.circle(c+19,top,22,'#1a6272',gold,2)
        p.sprite(next.index,c+19,top+20,42)
        if(!u.gated&&partner)finger(p,c+31,top+4,t)
      }else{
        p.sprite(m.player.index,c-55,y+20,43)
        p.line([c-27,y-15,c-33,y+15],mint,2)
        p.sprite(m.player.index,c-3,y+17,36,false,true)
        if(m.swapped)p.icon('check',c+23,y,22,mint)
        else mark(p,'月',c+26,y,11)
      }
    }else if(area===2){
      const heat=1-m.fog/m.stage.initialFog,hot=heat>=.5
      const start=c-78
      if(!b.available&&!b.used)mark(p,'火',x,y,13,dim)
      p.box(start,y-6,87,15,7,ink,dim)
      p.box(start+2,y-4,83*heat,11,5,hot?'#ff8739':gold)
      p.line([start+43,y-13,start+43,y+16],paper,2)
      for(let i=0;i<2;i++)mark(p,'火',start+18+i*49,y-12,10,i===0||hot?'#ff9f42':dim)
      p.circle(start+2+83*heat,y+2,5,white)
      if(hot&&m.energy===2)p.circle(c+32,y,22,'#d65022',gold,2)
      emblem(p,m.player.id,2,c+32,y+19,38)
      if(b.fired&&!lit&&!b.used)p.icon('lock',c+119,y-12,14,paper)
    }else if(b.coast){
      link(c-77)
      skill(0,c-39,lit)
      for(let j=0;j<3;j++)mark(p,'星',c-2+j*18,y+Math.sin(t*3+j)*4,8,lit||b.used&&j===0?gold:dim)
    }else{
      const {steps,done}=starCourse(m),pitch=steps.length===4?51:72
      steps.forEach((step,j)=>{
        const xx=x+j*pitch
        if(j)p.icon('go',xx-pitch/2,y,pitch-41,'#79bec7')
        skill(kind(step),xx,j<done)
        if(j===done)p.circle(xx,y,22,'transparent',gold,2)
      })
    }
    if(b.beacon){p.star(c+61,y,10,gold);p.star(c+61,y,5,white)}
    else if(b.relay){p.star(c+61,y,9,gold);p.star(c+61,y,6,ink)}
    else link(c+61)
    ship(0,b.fired||lit||m.round>1);ship(1,lit)
    return
  }
  if(m.job&&!area&&!m.job.pet){
    const count=m.job.elite?2:1
    for(let j=0;j<count;j++){
      const x=c+(j-(count-1)/2)*138
      p.line([x-55,y+12,x-35,y-13,x-18,y-11,x-27,y-4,x-18,y+12],m.revenge>=8?'#ef8555':'#4a93bf',1,true)
      link(x)
      skill(1,x+34,m.achieved||m.blocks>j)
    }
  }else if(m.job?.pet){
    const plan=petPlans[m.job.id]
    const moves=m.moves
    let done=m.achieved?plan.length:0
    if(!done)for(let i=1;i<plan.length;i++)if(moves.endsWith(plan.slice(0,i)))done=i
    ;[...plan].forEach((k,i)=>{
      const x=c+(i-(plan.length-1)/2)*65
      if(i)link(x-32)
      if(m.work&&i===done)p.circle(x,y,24,'#184855',gold,3)
      skill('lgb'.indexOf(k),x,i<done)
    })
  }else if(area===1){
    const last=m.lastMoves.at(-1)
    const other=partner??(last&&m.player.id!==last.active?m.player:m.party.find(a=>a.id!==m.player.id))
    if(!other){
      skill(0,c-71,false);link(c-36);skill(1,c,false);link(c+36);skill(2,c+71,false)
    }else{
      const before=m.party.find(a=>a.id===last?.active)??m.player
      const swapped=!!last&&last.active!==m.player.id
      p.sprite(before.index,c-99,y+21,44)
      p.icon('swap',c-60,y,24,mint)
      const x=c-18
      const top=partner?p.button('swap-'+partner.id,'换上'+partner.name,x-26,y-25,52,50):0
      p.circle(x,y+top,23,partner?'#286b77':'#16334c',partner?gold:swapped?mint:'#416782',2)
      p.sprite(other.index,x,y+20+top,42)
      if(!u.gated&&partner)finger(p,x+12,y-1,t)
      else if(swapped)p.icon('check',x+19,y+12,20,mint)
      link(c+34)
      p.icon('fog',c+73,y,27,'#b9c8ff');p.text('−5',c+111,y,19,paper)
    }
  }else if(area===2){
    const ratio=m.fog/m.stage.initialFog,lit=ratio<=.5
    p.icon('fog',c-120,y,24,'#d4ceff')
    p.box(c-103,y-8,104,16,8,'#031325','#526d92')
    p.box(c-102,y-7,102*ratio,14,7,lit?mint:'#aca5ef')
    p.line([c-51,y-14,c-51,y+14],gold,3)
    mark(p,'火',c-51,y,12,lit?'#ff8138':'#617a97')
    link(c+18)
    const ready=lit&&m.energy===2
    if(ready)p.circle(c+55,y,23+1.6*Math.sin(t*4),'#ffb65555',gold,2)
    emblem(p,m.player.id,2,c+55,y+21,42)
    p.icon('heart',c+92,y,19,ready?'#ff8e8d':'#8b7689')
    p.text('+3',c+119,y,18,lit?paper:'#96a6b6')
  }else{
    const moves=m.lastMoves.map(a=>kind(a.skill)),last=moves.at(-1)
    const pair=moves.length===2&&moves.includes(0)&&moves.includes(1)
    const first=pair?moves[0]:last===1?1:0
    skill(first,c-103,pair||last===first);link(c-68)
    skill(1-first,c-34,pair);link(c)
    for(let j=0;j<2;j++)p.circle(c+25+16*j,y,6,m.energy>j?gold:ink,paper,1.5)
    link(c+68)
    const lit=pair&&m.energy===2
    p.circle(c+104,y,22,lit?'#a5592c':'#122c43',lit?gold:'#496483',2)
    emblem(p,m.player.id,2,c+104,y+18,38)
    if(lit)mark(p,'星',c+119,y-12,10)
  }
  if(m.job?.elite||m.achieved){
    const count=m.achieved?2:Math.min(2,m.independent)
    for(let j=0;j<2;j++)mark(p,'星',c-141+j*14,y-22,7,j<count?gold:'#527491')
  }
}
