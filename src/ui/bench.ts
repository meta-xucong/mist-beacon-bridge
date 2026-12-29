import {trackingDuo} from './sealLesson.ts'
import {nextPartner,pairName} from '../domain/tandem.ts'
import {type Paint,ink,mint,paper,gold} from './paint.ts'
import {artPart,tablet} from './atelier.ts'
import {pilotAllowed,affinity,codeOf,familyId,talents,type SeaBoard} from '../domain/homeward.ts'
import {forecast,recentMate,relayOptions} from './portGuide.ts'
import {balance,crystal,pearl} from './tideFeedback.ts'
import type {Frame} from './model.ts'

export function bench(p:Paint,u:Frame,b:SeaBoard,log:string,f:number,tool:number,l:number,Y:number,w:number,rail=false,solo=false){
  const roster=u.model.roster,owned=roster.map(v=>codeOf(v.id)).filter(id=>pilotAllowed(b,u.model.homeward.ports[b.i]?.run,id))
  const pet=(k:number)=>roster.find(v=>v.id===familyId(k))!
  const next=nextPartner(b)
  const mate=b.pair&&next!==undefined&&owned.length===roster.length&&!solo?
    (f!==next?next:f===b.pair.lead?b.pair.mate:b.pair.lead):recentMate(log,f,owned)
  const hint=u.waveHint
  const echo=hint&&!tool&&!u.challenge&&!u.tideTeam&&hint.i===b.i&&hint.log===log&&b.left[hint.j]&&owned.includes(hint.f)
  const opts=echo?[{f:hint.f,j:hint.j,id:'continueWave-'+b.step+'-'+hint.f+'-'+hint.j,hit:forecast(b,hint.f,hint.j,0)}]:solo||trackingDuo(u,b,tool)?[]:relayOptions(b,f,tool,owned,!!u.challenge)
  const count=opts.length
  const top=Y+(rail?431:u.tideTeam?397:386),base=Y+445,side=Math.max(56,w*.2),width=(w-side-12)/2
  for(let k=0;k<count;k++){
    const {j,f:id,hit,id:cmd}=opts[k],hero=pet(id)
    const bw=count===1?w:(w-6)/2,x=l+k*(bw+6),c=x+bw/2
    const y=top+p.button(cmd,hero.name+'接力出击，'+hit.label,x,top,bw,52)
    tablet(p,x,y,bw,52,'#186b70','#102c4c',echo?gold:mint,false)
    const q=Math.min(1,(bw-10)/148)
    p.sprite(hero.index,c-51*q,y+46,42)
    const a=c-22*q
    p.line([a-6,y+26,a+5,y+26],paper,2.6)
    p.line([a,y+21,a+6,y+26,a,y+31],paper,2.6)
    const g=c+6*q
    crystal(p,g,y+26,17,affinity(b,j))
    if(hit.pearl)pearl(p,g+10,y+13,7)
    else if(hit.release)artPart(p,'boat',g+10,y+10,19)
    const x2=c+47*q
    balance(p,hit,x2,y+15,.94)
    p.icon('sword',x2-9,y+36,14,gold)
    p.text(String(hit.total),x2+9,y+36,16,paper)
    if(count===1&&w>=300){
      p.icon('swap',x+24,y+26,22,mint)
      p.text(echo?'接棒':hit.trick||'接力',x+bw-29,y+26,15,mint)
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
