import {trackingDuo} from './sealLesson.ts'
import {nextPartner,pairName} from '../domain/tandem.ts'
import {type Paint,ink,mint,paper,gold} from './paint.ts'
import {artPart,tablet} from './atelier.ts'
import {pilotAllowed,affinity,codeOf,familyId,talents,type SeaBoard} from '../domain/homeward.ts'
import {forecast,recentMate,relayOptions} from './portGuide.ts'
import {balance,crystal,pearl} from './tideFeedback.ts'
import type {Frame} from './model.ts'

export function bench(p:Paint,u:Frame,b:SeaBoard,log:string,f:number,tool:number,l:number,Y:number,w:number,rail=false,solo=false,joinTrial=false,hasFork=false){
  const roster=u.model.roster,owned=roster.map(v=>codeOf(v.id)).filter(id=>pilotAllowed(b,u.model.homeward.ports[b.i]?.run,id))
  const pet=(k:number)=>roster.find(v=>v.id===familyId(k))!
  const next=nextPartner(b)
  const mate=b.pair&&next!==undefined&&owned.length===roster.length&&!solo?
    (f!==next?next:f===b.pair.lead?b.pair.mate:b.pair.lead):recentMate(log,f,owned)
  const hint=u.waveHint
  const echo=hint&&!tool&&!u.challenge&&!u.tideTeam&&hint.i===b.i&&hint.log===log&&b.left[hint.j]&&owned.includes(hint.f)
  const opts=echo?[{f:hint.f,j:hint.j,id:'continueWave-'+b.step+'-'+hint.f+'-'+hint.j,hit:forecast(b,hint.f,hint.j,0)}]:solo||trackingDuo(u,b,tool)?[]:relayOptions(b,f,tool,owned,!!u.challenge)
  // Sailing choices already give the two targets and actors on the water.
  // In a later port the dock never repeats the same handoff.
  const count=hasFork||b.i>=5&&u.tideTeam?0:opts.length
  const top=Y+(rail?431:u.tideTeam?397:386),base=Y+445,side=Math.max(56,w*.2),width=(w-side-12)/2
  for(let k=0;k<count;k++){
    const {j,f:id,hit,id:cmd}=opts[k],hero=pet(id)
    // For a single suggestion the rehearsal and real action share the
    // same row, with separate targets and the same teammate on both.
    const trial=joinTrial&&!echo?(count===1?Math.min(96,Math.floor(w*.25)):44):0
    const cell=count===1?w:(w-6)/2,origin=l+k*(cell+6),space=trial?trial+(count===1?7:3):0
    const bw=cell-space,x=origin+space,c=x+bw/2
    if(trial){
      const y=top+p.button('weigh-'+cmd,hero.name+'试接，'+hit.label,origin,top,trial,52)
      p.box(origin,y,trial,52,12,'#0b3047','#6197ab',1.2)
      for(let d=7;d<trial-8;d+=11)p.line([origin+d,y+4,origin+d+5,y+4],mint,1.8)
      p.c.save();p.c.globalAlpha*=.78
      if(count===1)p.sprite(hero.index,origin+trial*.31,y+45,37)
      p.c.restore()
      p.text('试',origin+trial*(count===1?.75:.5),y+27,17,mint)
    }
    const y=top+p.button(cmd,hero.name+'接力出击，'+hit.label,x,top,bw,52)
    tablet(p,x,y,bw,52,'#186b70','#102c4c',echo?gold:mint,false)
    const q=Math.min(1,(bw-9)/143)
    p.sprite(hero.index,c-51*q,y+44,Math.min(42,bw*.29))
    const a=c-22*q
    p.line([a-6,y+26,a+5,y+26],paper,2.6)
    p.line([a,y+21,a+6,y+26,a,y+31],paper,2.6)
    const g=c+6*q
    crystal(p,g,y+26,17,affinity(b,j))
    if(hit.pearl)pearl(p,g+10,y+13,7)
    else if(hit.release)artPart(p,'boat',g+10,y+10,19)
    const x2=c+47*q
    balance(p,hit,x2,y+15,Math.min(.94,q))
    p.icon('sword',x2-9,y+36,14,gold)
    p.text(String(hit.total),x2+9,y+36,16,paper)
    if(count===1&&bw>=232){
      if(echo){p.circle(x+24,y+26,11,ink,mint,1.6);p.text('2',x+24,y+26,15,mint)}
      else p.icon('sword',x+24,y+26,23,gold)
      p.text(echo?'接棒':'出击',x+bw-29,y+26,16,gold)
    }
  }
  if(rail){
    if(!count){
      p.icon('sword',l+w*.5-37,top+23,21,gold)
      p.text(pet(f).name,l+w*.5+15,top+23,16,paper,'center',w-95)
    }
    return
  }
  if(u.tideTeam){
    if(!count){
      p.sprite(pet(f).index,l+w*.5-55,top+46,43)
      p.text(pet(f).name,l+w*.5+28,top+25,16,paper,'center',96)
    }
    return
  }
  const topY=count?base:top,h=count?51:110
  if(b.i>=5&&!solo){
    const y=topY+p.button('teamTide','出战 '+pet(f).name+'，换伙伴',l,topY,w,h)
    tablet(p,l,y,w,h,'#154665','#0c2747','#5895ae')
    const mid=y+h/2
    p.sprite(pet(f).index,l+34,mid+22,47)
    p.text(pet(f).name,l+67,mid,16,paper,'left',w*.33)
    const choices=[mate,...owned].filter((id,k,pool):id is number=>id!==undefined&&id!==f&&pool.indexOf(id)===k)
    choices.slice(0,3).forEach((id,j)=>{
      const x=l+w-68-(2-j)*25
      p.circle(x,mid,16,ink,id===next?gold:'#6a9aba')
      p.sprite(pet(id).index,x,mid+14,30)
    })
    p.icon('swap',l+w-25,mid,24,mint)
    return
  }
  for(const [i,id] of [f,mate].entries()){
    if(id===undefined)continue
    const hero=pet(id),on=!i,x=l+i*(width+6)
    const y=topY+(on?0:p.button('bring-'+id,'换上'+hero.name,x,topY,width,h))
    tablet(p,x,y,width,h,on?'#297c81':'#234760','#0c2747',on||id===next?gold:'#73bad9',on||id===next)
    p.sprite(hero.index,x+width*.36,y+(count?46:69),count?42:Math.min(width*.78,64))
    const q=x+width*.78
    if(on)p.icon('check',q,y+(count?25:32),20,gold)
    else if(next===id)p.icon('go',q+Math.sin(p.time*6)*2,y+(count?25:32),24,gold)
    else p.icon('swap',q,y+(count?25:32),21,mint)
    if(!count)p.text(id===next?(id===b.pair!.mate?pairName(b.pair!):'先手'):talents[id],x+width*.5,y+89,15,id===next?gold:paper)
  }
  const x=l+w-side,y=topY+p.button('teamTide','所有伙伴，选择出战',x,topY,side,h)
  tablet(p,x,y,side,h,'#254e70',ink,'#82bde0')
  for(const d of [-1,1])for(const q of [-1,1])p.box(x+side*.5+6*d-4,y+h*.5-4+q*6,9,9,3,q*d>0?gold:mint)
}
