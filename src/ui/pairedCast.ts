import {losesFireBoat} from './actionGuide.ts'
import type {Preview} from '../domain/actionPreview.ts'
import type {Frame} from './model.ts'
import {emblem} from './emblem.ts'
import {paddle} from './pictures.ts'
import {tablet} from './atelier.ts'
import {type Paint,gold,mint,ink,paper} from './paint.ts'

const moves=['light','guard','burst']
const names=['轻击','守击','大招']
export function pendingCast(u:Frame){
  const m=u.model
  return !!(m.sea&&m.paired&&m.task?.skill&&!m.job)
}
export function afterCast(a?:Preview){
  return !a?'':!a.fog?'雾散':!a.health?'没体力':a.locks?'机关':'再1招'
}
// A second stroke is usable only while the battle is live. The puzzle
// temporarily takes priority. This also applies during a locked correction.
export function casting(p:Paint,u:Frame,x:number,y:number,space:number){
  const m=u.model,index=moves.indexOf(m.task!.skill!),editable=!!m.queued.length
  const w=Math.min(space,196),big=w>=153,cy=y+23
  const next=afterCast(m.castOutcome),cost=next==='没体力'||m.castOutcome&&losesFireBoat(m,m.castOutcome)
  const label=cost&&next!=='没体力'?'艇掉队':next
  const yy=y+(editable?p.button('changeCast',names[index]+'，'+label+'，换招',x,y,w,46):0)
  p.box(x,yy,w,46,13,editable?'#144563':'#0b344c',cost?'#ff997c':editable?gold:'#578691',1.6)
  emblem(p,m.player.id,index,x+19,yy+39,32)
  if(big)p.text(names[index],x+39,cy,15,gold,'left')
  const at=x+(big?77:43)
  if(w>=102){
    p.icon('go',at,cy,13,mint)
    p.text(label,at+10,cy,14,cost?'#ffbaa3':mint,'left',Math.min(44,x+w-at-39))
  }else if(w>=74){
    if(next==='再1招'&&!cost)paddle(p,x+45,cy,true,.78)
    else p.text(label,x+45,cy,12,cost?'#ffbaa3':mint,'center',w-55)
  }
  p.icon(editable?'swap':'lock',x+w-15,cy,18,editable?mint:paper)
  if(w>=190&&editable)p.text('换招',x+w-45,cy,13,mint)
}
export function changeCast(p:Paint,u:Frame,w:number,h:number){
  const m=u.model,b=Math.min(428,w-22),l=(w-b)/2,y=(h-223)/2,span=(b-32)/3
  p.buttons=[]
  p.heading='换招'
  p.box(0,0,w,h,0,'#031528bc')
  tablet(p,l,y,b,223,'#1d5167',ink,gold,true)
  p.icon('book',w/2-44,y+25,22,gold)
  p.text('换招',w/2,y+25,19,paper)
  p.icon('swap',w/2+43,y+25,20,mint)
  for(const [k,id] of moves.entries()){
    const x=l+10+k*(span+6),cx=x+span/2,a=m.queued.find(o=>o.skill===id)
    const on=m.task!.skill===id
    const loss=a?m.hp-a.health:0,dmg=a?m.fog-a.fog:0
    const next=a&&losesFireBoat(m,a)?'艇掉队':afterCast(a)
    const top=y+47+p.button('cast-'+id,names[k]+(a?' 消雾'+dmg+' 体力'+a.health+'，'+next:' 蓄力不足'),x,y+47,span,112,!a)
    tablet(p,x,top,span,112,on?'#247b75':'#154065',ink,on?gold:'#629eb3',on,!a)
    emblem(p,m.player.id,k,cx,top+39,36)
    if(on)p.icon('check',x+span-15,top+15,17,gold)
    p.text(names[k],cx,top+50,16,a?paper:'#acc3d5')
    if(!a){
      p.icon('lock',cx-19,top+72,18,paper)
      p.text(m.energy+'/2',cx+10,top+72,16,gold)
    }else{
      p.icon('fog',cx-33,top+72,15,'#dacbff')
      p.text(String(dmg),cx-15,top+72,15,paper)
      p.icon('heart',cx+6,top+72,15,loss>0?'#ff9293':mint)
      if(loss)p.text((loss>0?'−':'+')+Math.abs(loss),cx+26,top+72,14,loss>0?'#ffbba0':mint)
      else p.icon('check',cx+25,top+72,17,mint)
      p.text(next,cx,top+95,14,next==='没体力'||next==='艇掉队'?'#ffad93':mint)
    }
  }
  p.pill('cancelCast','返回',l+10,y+167,b-20,45)
}
