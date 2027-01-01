import {starFace} from './skyArt.ts'
import {gift,loom,sailBadge,sailPrize,shapes} from './starSail.ts'
import type {Sail} from '../domain/starSail.ts'
import type {Frame} from './model.ts'
import {type Paint,ink,gold,mint,paper,white} from './paint.ts'
import {glow} from './shine.ts'
import {emblem} from './emblem.ts'
import {shell} from './seaLights.ts'

type Model=Frame['model']
const blue='#72daff'
export function pennant(p:Paint,x:number,y:number,r:number,tier:number,sail?:Sail){
  if(sail?.laps)return sailBadge(p,x,y,r,sail)
  const edge=[blue,mint,gold,'#ffbaff'][tier],cloth=['#10508a','#097564','#b25912','#8c39af'][tier]
  p.circle(x,y,r+1,ink,edge,1.4)
  const l=x-r*.46,t=y-r*.52
  p.line([l,t,l,y+r*.58],paper,1.9)
  p.line([l,t,x+r*.71,t+r*.10,x+r*.44,y-r*.09,x+r*.7,y+r*.25,l,y+r*.16],cloth,1,true)
  p.line([l,t,x+r*.71,t+r*.10,x+r*.44,y-r*.09,x+r*.7,y+r*.25,l,y+r*.16],edge,1)
  if(tier>=1)p.line([x-r*.24,y+r*.18,x-r*.24,y+r*.54],edge,1.8)
  if(tier>=2)p.line([x+r*.04,y+r*.18,x+r*.04,y+r*.49],edge,1.8)
  p.star(x,y-r*.17,r*.38,white)
  if(tier===3)p.star(x+r*.64,y-r*.67,r*.31,gold)
}
export function doubleArrow(p:Paint,x:number,y:number){
  for(const side of [-4,4]){
    const k=x+side
    p.line([k,y+5,k,y-5],blue,2)
    p.line([k-3,y-1,k,y-5,k+3,y-1],blue,2)
  }
}
export function lineup(p:Paint,m:Model,x:number,y:number,f:NonNullable<Model['formation']>){
  const full=!!m.flags[m.stage.node]
  const ids=full?[f.gold===f.light?f.guard:f.light,f.gold,f.back]:[f.light,f.guard,f.back]
  for(const [i,id] of ids.entries()){
    const v=m.party.find(a=>a.id===id)!,k=x+(i-1)*83
    const col=i===2?blue:full?i?gold:blue:id===f.guard?mint:gold
    p.circle(k,y,20,ink,col,1.6)
    p.sprite(v.index,k,y+18,38)
    p.circle(k+16,y+7,12,ink,col)
    if(i===2)doubleArrow(p,k+16,y+7)
    else {
      emblem(p,id,id===f.guard?1:0,k+16,y+18,22)
      if(full)prize(p,k-14,y-10,id===f.gold)
    }
  }
  p.icon('swap',x-38,y,16,mint)
  p.icon('go',x+45,y,17,gold)
}
export function flagGoal(p:Paint,m:Model,x:number,y:number){
  const s=m.race!,goal=[3,6,12,s.best+1][s.tier],up=s.tier>s.prior.tier
  if(s.weave)return sailPrize(p,m,x,y)
  if(up){
    pennant(p,x-70,y,17,s.prior.tier)
    p.icon('go',x-38,y,18,mint)
    pennant(p,x-5,y,20,s.tier)
    p.text('升旗！',x+60,y,21,gold)
  }else{
    pennant(p,x-103,y,17,s.tier)
    p.box(x-74,y-5,90,10,5,ink,'#46718f')
    if(s.current)p.box(x-74,y-5,90*s.current/goal,10,5,gold)
    p.text(s.current+' / '+goal,x+57,y,16,paper,'center',76)
    if(s.tier<3)pennant(p,x+111,y,17,s.tier+1)
    else p.star(x+111,y,14,gold)
  }
}
export function prize(p:Paint,x:number,y:number,two:boolean){
  p.circle(x,y,11,ink,two?gold:blue,1.5)
  if(two)for(const d of [-1,1])p.star(x+d*4.3,y-d*2,5.7,gold)
  else{
    p.star(x,y-1,7,blue)
    p.line([x-6,y+4,x,y+8,x+6,y+4],blue,1.7)
  }
}
export function waiting(m:Model,id:string){
  return m.onTrack&&m.round<3&&id!==m.formation?.back&&id!==m.firstHand
}
export function flagCrew(p:Paint,m:Model,left:number,cy:number,step:number,reef=false){
  const f=m.formation!
  m.party.forEach((v,i)=>{
    const guard=v.id===f.guard,back=v.id===f.back,active=v.id===m.player.id,used=(!m.rival?.tactics||m.onTrack)&&v.id===m.firstHand
    const x=left+step*(i+.5),can=waiting(m,v.id),next=m.round===2&&can
    const two=(m.firstHand??v.id)===f.gold
    const text=(active?'出战中':'换上')+v.name+(back?'，收弓':guard?'，守击':'，轻击')+
      (used?'，已出手':can&&m.race?(two?'，冲双星':'，可追回一星'):'')
    const id=reef?'swap-'+v.id:active?'switch':'quickCrew-'+v.id
    const y=cy+p.button(id,text,x-step*.5+1,cy-22,step-2,44,!m.canSwap||active&&reef)
    const edge=active?gold:next?mint:used?'#5e7d92':'#7fb8d3'
    if(next||active)glow(p,x,y,26,edge,.57)
    p.circle(x,y,20,active?'#82552d':next?'#12736a':'#102f4a',edge,active||next?2.4:1.4)
    p.sprite(v.index,x,y+17,36)
    if(active)p.line([x-6,y-25,x+6,y-25,x,y-18],gold,1,true)
    if(used){
      p.circle(x+11,y+11,10,ink,mint)
      p.icon('check',x+11,y+11,15,mint)
    }else{
      const k=x+11,b=y+11
      p.circle(k,b,11,ink,back?blue:guard?mint:gold,1.5)
      if(back&&m.rival?.tactics&&!m.onTrack)p.icon('sword',k,b,15,mint)
      else if(back)doubleArrow(p,k,b)
      else emblem(p,v.id,guard?1:0,k,b+10,20)
    }
    if(reef&&can&&!m.openings[0]?.route&&m.race?.weave)gift(p,x-11,y+11,10,m.race.weave,two)
    if(can&&m.race){if(!m.openings[0]?.route)prize(p,x-11,y-12,two)}
    else if(can&&!m.scales.taken){
      p.circle(x-11,y-12,9,ink,gold)
      shell(p,x-11,y-12,8)
    }else if(!active&&!used)p.icon('swap',x-12,y-12,15,paper)
  })
}
export function watchMove(m:Model,skill:string){
  if(m.rival?.shore)return false
  return !!m.formation&&waiting(m,m.player.id)&&(skill==='light'||skill==='guard')&&m.formation[skill]===m.player.id
}
export function actionMark(p:Paint,m:Model,skill:string,x:number,y:number){
  const f=m.formation
  if(!f||m.openings[0]?.route||!watchMove(m,skill))return false
  if(m.race)prize(p,x,y,(m.firstHand??m.player.id)===f.gold)
  else if(!m.scales.taken){
    p.circle(x,y,12,ink,gold,1.6)
    shell(p,x,y,10)
  }else return false
  return true
}
export function raceBand(p:Paint,m:Model,c:number,y:number){
  const s=m.race!,f=m.formation!
  if(s.weave){
    pennant(p,c-127,y,13,s.tier,s.weave.start)
    loom(p,c-72,y-9,24,s.weave.board.filled)
    if(s.weave.sky){
      const sky=s.weave.sky
      for(let i=0;i<3;i++){
        const v=m.roster.find(pet=>pet.id===sky.stars[i]),x=c-72+(i-1)*24
        if(v)starFace(p,x,y+13,v.index,8,true)
        else p.star(x,y+13,7,'#6d91b0')
      }
    }else p.text('★ '+s.current,c-72,y+13,14,gold,'center',72)
  }else{
    pennant(p,c-126,y,13,s.tier)
    p.text('连星 '+s.current,c-104,y-10,15,gold,'left',78)
    p.text('最佳 '+s.best,c-104,y+10,14,paper,'left',78)
  }
  const active=[f.gold===f.light?f.guard:f.light,f.gold].filter(id=>id!==m.firstHand)
  if(!m.onTrack){
    p.icon('ship',c+30,y,31,mint)
    p.text('护航',c+83,y,17,paper)
    return
  }
  active.forEach(id=>{
    const two=(m.firstHand??id)===f.gold,col=two?gold:blue
    const x=c+(two?99:13),v=m.party.find(q=>q.id===id)!
    const chosen=id===m.player.id,off=!m.canSwap||chosen
    const name=(chosen?'出战中':'换上')+v.name+(id===f.guard?'守击':'轻击')+(two?'，冲两星':'，可追回一星')
    const title=s.weave?name+'，'+shapes[two?s.weave.board.gold:s.weave.board.blue]+'帆纹':name
    const Y=y+p.button('entry74-'+id,title,x-39,y-22,78,44,off)
    p.box(x-39,Y-20,78,40,15,two?'#573c25':'#0f4565',chosen?white:col,chosen?2.4:1.2)
    p.sprite(v.index,x-19,Y+17,35)
    if(chosen)p.line([x-24,Y-23,x-14,Y-23,x-19,Y-16],gold,1,true)
    prize(p,x+4,Y+2,two)
    if(s.weave)gift(p,x+26,Y,10.5,s.weave,two)
    else p.text(two?'2':'1',x+26,Y,18,col)
    if(m.firstHand)p.icon('go',x+(two?-57:57),y,19,mint)
  })
}
export function flagResult(p:Paint,m:Model,c:number,y:number){
  const s=m.race!
  if(s.protected){
    if(s.best>s.current)p.text('最佳 '+s.best,c,y,15,paper)
    return
  }
  pennant(p,c-127,y,13,s.tier,s.weave?.now)
  p.text('连星 '+s.current,c-110,y,15,gold,'left',67)
  for(let i=0;i<6;i++){
    const mark=s.tail[i],x=c-32+i*17
    p.circle(x,y,7.7,mark==='2'?'#925025':mark==='1'?'#185574':ink,mark==='2'?gold:mark==='1'?blue:'#526477')
    if(mark==='0')p.line([x-3,y,x+3,y],'#ff9273',2)
    if(mark==='1')p.star(x,y,5.6,blue)
    if(mark==='2')for(const d of [-1,1])p.star(x+d*3,y-d*1.4,4.4,gold)
  }
  p.text('最佳 '+s.best,c+70,y,15,s.best>s.prior.best?mint:paper,'left',72)
}
