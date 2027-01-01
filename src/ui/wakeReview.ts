import type {Frame} from './model.ts'
import {type Paint,gold,ink,paper,mint} from './paint.ts'
import {emblem} from './emblem.ts'
import {tablet} from './atelier.ts'
import {glow} from './shine.ts'

// Occupy the scenery while the receipt is open. The actor belongs to this
// stroke, not to the final arrow or to the currently selected party.
export function wakeReview(p:Paint,m:Frame['model'],w:number,h:number,hud:number,compact=false){
  const {hands,focus,tryHand,clean}=m.wake!
  const top=Math.max(67,55*hud),c=w/2
  const r=Math.min(31,(w-31)/(hands.length*2.7+2.9),(h-top-(compact?60:15))*.21)
  const pad=top+(compact?Math.max(0,(h-top-60-r*4.75)/2):0)
  if(r<10)return
  const y=pad+r*1.32,span=r*(hands.length*2.7+2.9),x=c-span*.5
  const face=(hand:typeof hands[number],cx:number,cy:number,r:number,lit:boolean)=>{
    const member=m.party.find(a=>a.id===hand.active)??m.roster.find(a=>a.id===hand.active)
    const col=lit?gold:'#79c5dd'
    p.circle(cx,cy,r,ink,col,lit?2.5:1.3)
    if(member)p.sprite(member.index,cx,cy+r*.83,1.82*r)
    const X=cx+r*.65,Y=cy+r*.57
    p.circle(X,Y,r*.62,ink,col,1.4)
    emblem(p,hand.active,['light','guard','burst'].indexOf(hand.skill),X,Y+r*.51,r*1.11)
  }
  tablet(p,x,pad,span,r*4.75,'#194661','#071d36','#8fc7d0',false)
  const step=(i:number)=>x+r*(1.45+i*2.7)
  for(const [i,v] of hands.entries()){
    const X=step(i)
    if(focus===i)glow(p,X,y,r*1.6,gold,.52)
    face(v,X,y,r,i===focus)
    p.icon('go',X+r*1.47,y-r*.14,r*.57,paper)
  }
  const end=step(hands.length)-r*.16
  if(m.sea){
    for(const d of [-1,1]){
      const cy=y+r*.47*d
      p.icon('ship',end,cy,r*1.05,d<0||m.sea.boats===2?mint:'#65849d')
      if(d>0&&m.sea.boats===1)p.line([end-r*.4,cy+r*.32,end+r*.4,cy-r*.32],'#ff9885',2)
    }
  }else p.icon('check',end,y,1.35*r,mint)
  const cy=y+r*2.32,size=Math.min(17,r*.83)
  p.line([x+12,y+r*1.38,x+span-12,y+r*1.38],'#416984',1.3)
  if(tryHand){
    p.text('第 '+(focus+1)+' 招',c-r*3.5,cy,size,paper)
    face(hands[focus],c-r*1.2,cy,r*.74,false)
    p.icon('swap',c+r*.11,cy,r*.85,mint)
    face(tryHand,c+r*1.5,cy,r*.74,true)
    p.text('试试',c+r*3.65,cy,size,mint)
  }else{
    p.icon('check',c-r*2.1,cy,1.05*r,mint)
    p.text(clean?'三人接力！':'接上了！',c+r*.56,cy,size,gold)
  }
}
