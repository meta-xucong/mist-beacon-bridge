import {readTool,method} from '../domain/sigils.ts'
import {person,type Frame} from './model.ts'
import {spread,type Paint,gold,ink,mint,paper,white} from './paint.ts'
import {panel,tablet,artPart} from './atelier.ts'
import {flare,glow} from './shine.ts'
import {tideCrown} from './keepsakes.ts'
import {familyId,canLink,board,trialBest,fire,surge,affinity,codeOf,gearFor,goal,havens,pearlAt,pennants,pennantCount,tools,type Crossing,type Pennant} from '../domain/homeward.ts'
import {earned,forecast} from './portGuide.ts'
import {cells,crystal,pearl} from './tideFeedback.ts'
import {relic} from './tideArt.ts'

export function pennant(p:Paint,x:number,y:number,type:Pennant,on:boolean,r=1){
  const col=on?(type==='solo'?gold:mint):'#6887a2'
  const ctx=p.c;ctx.save();ctx.translate(x,y);ctx.scale(r,r)
  const path=[-16,-16,16,-16,16,9,0,18,-16,9,-16,-16]
  p.line(path,on?(type==='solo'?'#8e4716':'#116471'):'#143456',1,true)
  p.line(path,col,2)
  if(type==='solo'){
    p.circle(0,-5,5,col)
    p.line([-9,6,-5,0,5,0,9,6],col,1,true)
    p.star(0,10,3,paper)
  }else{
    p.icon('sword',0,-2,19,col)
    p.line([-10,-10,10,8],ink,5);p.line([-10,-10,10,8],paper,2.5)
  }
  if(on)flare(p,14,-13,5,paper)
  ctx.restore()
}
export function flagChart(p:Paint,u:Frame,w:number,h:number){
  const m=u.model,v=m.homeward,{width:W,gap,side}=spread(w,h,536)
  const c=w/2,l=c-(W+gap)/2+16,b=W-32,Y=(h-(side?344:516))/2
  panel(p,l-16,Y,W+gap,side?344:516)
  p.heading='王冠航线'
  tideCrown(p,l+24,Y+31,37)
  p.text(p.heading,c-18,Y+32,21,gold)
  p.text(pennantCount(v)+' / 12',l+gap+b-31,Y+32,16,paper)
  const margin=b*.34,tile=(b-margin-7)/2
  for(const d of side?[0,gap]:[0])for(const [j,kind] of pennants.entries()){
    const x=l+d+margin+j*(tile+7)+tile/2
    pennant(p,x,Y+75,kind,true,.78)
    if(!j){
      p.text('单宠',x-20,Y+105,14,paper)
      for(let a=0;a<3;a++)p.star(x+4+a*13,Y+105,6,gold)
    }else{
      p.text('禁工具',x-17,Y+105,13,paper)
      p.icon('heart',x+14,Y+105,13,'#ff8f94')
      pearl(p,x+30,Y+105,7)
    }
  }
  let marked=false
  for(let i=5;i<11;i++){
    const row=v.ports[i],y=Y+125+((i-5)%(side?3:6))*52,l=c-(W+gap)/2+16+(i>=8?gap:0)
    const current=row.run&&!board(i,row.run)!.end
    p.text(havens[i],l+margin*.47,y+18,15,white,'center',margin-8)
    p.text(current?'继续':'★ ≤ '+goal(i),l+margin*.47,y+35,12,current?gold:mint)
    for(const [j,kind] of pennants.entries()){
      const rec=row[kind],x=l+margin+j*(tile+7),on=!!rec
      const key='flag-'+i+'-'+kind
      const label=havens[i]+(j?'，不用工具，满心捞齐珠':'，一只伙伴三星')+(current?'，续战':'，出发')
      const yy=y+p.button(key,label,x,y,tile,47)
      const first:boolean=!on&&!marked
      marked||=first
      tablet(p,x,yy,tile,47,on?'#246362':first?'#22648e':'#154065','#09263f',first?gold:on?mint:'#638fb1',first)
      pennant(p,x+tile*.265,yy+24,kind,on,.8)
      if(rec)p.text(rec.log.length/3+' 招',x+tile*.68,yy+24,15,gold)
      else p.icon('play',x+tile*.68,yy+24,19,paper)
    }
  }
  const full=pennantCount(v)===12
  const by=Y+(side?282:445),from=c-b/2
  p.pill('back','返回',from,by,full?b*.32:b,51,false,17)
  if(full)p.pill('sky','星鳐远航   ›',from+b*.32+6,by,b*.68-6,51,true,17)
}

// A practice frame is reconstructed every time from a stored best prefix.
// Only the cursor and draft choice live in Frame. There is no commit path.
export function rehearsal(i:number,run:Crossing,turn?:number){
  const len=run.log.length/3
  if(turn===undefined){
    turn=0
    for(let n=0;n<len;n++){
      const b=board(i,{...run,log:run.log.slice(0,n*3)})!
      if(b.wave&&!b.turn){turn=n;break}
      if(pearlAt(b)>=0&&+run.log[n*3+1]!==pearlAt(b))turn=n
    }
  }
  const index=(turn+len)%len
  const tool=readTool(run.log[3*index+2])
  return {turn:index,f:+run.log[3*index],tool:tool>=22?0:tool}
}
export function labView(i:number,run:Crossing,lab:NonNullable<Frame['lab']>){
  const step=lab.turn*3
  const prev=board(i,{...run,log:run.log.slice(0,step)})!
  const shot=(f:number,j:number,tool:number)=>({f,j,tool,...forecast(prev,f,j,tool),after:fire(prev,f,j,tool)})
  const original=shot(+run.log[step],+run.log[step+1],readTool(run.log[step+2]))
  const trial=lab.j===undefined?undefined:shot(lab.f,lab.j,lab.tool)
  return {prev,original,trial,shot}
}
export function laboratory(p:Paint,u:Frame,w:number,h:number){
  const m=u.model,i=Number(u.focus),slot=m.homeward.ports[i],lab=u.lab!
  const run=lab.seal?slot[lab.seal]!:lab.current?slot.run!:trialBest(slot,u.challenge)!
  const kind=u.challenge&&(lab.current||slot[u.challenge]===run)?u.challenge:undefined
  const {prev:b,original,trial,shot}=labView(i,run,lab)
  const W=Math.min(w-12,476),c=w/2,l=c-W/2+15,width=W-30,Y=(h-516)/2
  p.heading=havens[i]+(kind==='solo'?' 单宠':kind?' 禁工具':'')+(lab.seal?' 战利品，试第 ':lab.current?' 本局试招，第 ':' 最佳战报，试第 ')+(lab.turn+1)+' 招，共 '+run.log.length/3+' 招'
  panel(p,l-15,Y,W,516)
  function arrow(id:string,left:boolean,label:string,y:number){
    const x=left?l:l+width-47
    const z=Y+y+p.button(id,label,x,Y+y,47,47)
    p.circle(x+23,z+23,19,ink,mint,1.5);p.icon(left?'back':'go',x+23,z+23,20,paper)
  }
  for(const d of [-1,1]){
    arrow('step-'+(d<0?'prev':'next'),d<0,d<0?'上一招':'下一招',11)
    if(m.roster.length>1&&!(lab.current&&kind==='solo'))arrow('partner-'+(d<0?'prev':'next'),d<0,d<0?'上一只':'下一只',278)
  }
  if(kind)pennant(p,c-74,Y+33,kind,true,.72)
  p.text((b.edition===22?'旧 · ':'')+'试招    '+(lab.turn+1)+' / '+run.log.length/3,c,Y+33,20,gold)
  const avatar=(f:number)=>m.roster.find(a=>codeOf(a.id)===f)??person(familyId(f))
  for(const [r,s] of [original,trial].entries()){
    const y=Y+64+r*48
    p.box(l,y,width,44,10,r?'#0d474e':'#142f4e',r?mint:'#677f99')
    p.text(r?'试':'原',l+17,y+21,16,r?mint:paper)
    if(!s){p.icon('sword',c,y+22,21,paper);p.icon('go',c+32,y+22,19,mint);continue}
    p.sprite(avatar(s.f).index,l+47,y+40,37)
    if(s.tool)relic(p,s.tool,l+79,y+22,25)
    crystal(p,l+106,y+22,14,affinity(b,s.j))
    p.text('×'+s.total,l+141,y+22,16,gold)
    for(let j=0;j<3;j++)p.icon('heart',l+width-93+j*16,y+23,15,j<s.after.hearts?'#ff8686':'#496077')
    for(let j=0;j<(i===10?2:i>=5?1:0);j++)pearl(p,l+width-35+j*18,y+22,7,j<s.after.pearls)
  }
  for(let j=0;j<3;j++){
    const x=l+(j+.5)*width/3
    if(!b.left[j]){p.icon('check',x,Y+214,23,mint);continue}
    const a=shot(lab.f,j,lab.tool),hot=j===surge(b),on=lab.j===j
    const dy=p.button('probe-'+j,'试打'+a.label,x-width/6+2,Y+163,width/3-4,111)
    const y=Y+211+dy
    p.circle(x,y,33,ink,on?mint:hot?gold:'#527495',on?4:2)
    if(hot)p.line([x-7,y-42,x,y-35,x+7,y-42],gold,3)
    crystal(p,x,y,25,affinity(b,j))
    if(a.pearl)pearl(p,x+17,y-21,9)
    cells(p,x,y+33,b.left[j],(trial??original).damage[j],false,width/3)
    if(a.hearts<0)p.icon('heart',x-14,y+52,15,'#ff8f8f')
    else artPart(p,'shield',x-14,y+52,14)
    p.text(a.hearts<0?'−1':'×'+a.total,x+10,y+52,14,paper)
  }
  const hero=avatar(lab.f)
  p.sprite(hero.index,c-48,Y+324,47)
  p.text(hero.name,c+21,Y+301,16,paper,'center',width-160)
  const possible=canLink(b,lab.f)&&!kind
  const gear=gearFor(i),len=gear.length+Number(possible),span=Math.min(96,(width-5*(len-1))/len)
  if(possible){
    const x=c+(gear.length-len/2)*(span+5)+2.5,on=lab.tool>=10
    const y=Y+337+p.button('cycleLink',on?method(lab.tool)+'，换一种合击':'试合击',x,Y+337,span,58)
    tablet(p,x,y,span,58,on?'#623c72':'#263459',ink,on?gold:'#c8b2ff',on)
    if(on)relic(p,lab.tool,x+span/2,y+19,30)
    else p.icon('swap',x+span/2,y+18,23,mint)
    p.text(on?method(lab.tool):'合击',x+span/2,y+44,13,on?gold:mint,'center',span-3)
  }
  for(const [index,k] of gear.entries()){
    const x=c+(index-len/2)*(span+5)+2.5,on=k===lab.tool
    const locked=b.spent||m.total<6*k||!!lab.current&&kind==='bare'
    const y=Y+337+p.button('probeTool-'+k,tools[k-1],x,Y+337,span,58,locked)
    tablet(p,x,y,span,58,on?'#358788':'#13395d',ink,on?gold:'#5595b1',on,locked)
    relic(p,k,x+span/2,y+29,36)
    if(locked||on)p.icon(locked?'lock':'check',x+span-12,y+13,16,paper)
  }
  if(trial){
    const delta=trial.total-original.total
    if(trial.after.won&&lab.current){
      p.icon('check',c-68,Y+417,20,mint)
      p.text(trial.after.step+' 招',c-32,Y+417,17,mint)
      for(const [j,lit] of earned(trial.after).entries())p.star(c+10+j*24,Y+417,10,lit?gold:'#547494')
    }else p.text('消晶  '+(delta>0?'+':'')+delta,c,Y+417,17,delta<0?'#ffb08e':mint)
  }else p.text('点晶石试一招',c,Y+417,15,mint)
  p.pill('back','返回',l,Y+444,(width-8)/2,51,false,17)
  p.pill('resetProbe','原招',c+4,Y+444,(width-8)/2,51,true,17)
}
