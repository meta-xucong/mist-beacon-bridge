import type {Frame} from './model.ts'
import {type Paint,ink,white,paper,mint,gold} from './paint.ts'
import {tablet} from './atelier.ts'
import {emblem} from './emblem.ts'
import {describeMove,losesFireBoat} from './actionGuide.ts'
import {openingTile} from './firstWatch.ts'
import {cloud} from './weather.ts'
import {pearlMark} from './relay.ts'
import {actionMark,doubleArrow,raceBand} from './flagDeck.ts'
import {tower} from './tower.ts'
import {glow,flare} from './shine.ts'
import {relic} from './tideArt.ts'
import {routeMark} from './harborLife.ts'
import {finger} from './pictures.ts'

type Model=Frame['model']
const palette={
  light:['轻击','#1b6eaa','#112f60','#8ddfff'],
  guard:['守击','#168778','#093f4a',mint],
  burst:['大招','#bc582e','#652338','#ffbd70']
}
const index={light:0,guard:1,burst:2}
export const choosingDuel=(m:Model)=>m.phase==='choose'&&!m.task&&!m.reply&&!m.lighting&&m.duel&&
  !m.boss&&!m.job&&!!(m.sea||m.reef?.left&&!m.reef.ready)&&m.options.some(o=>o.skill==='light')

// Both the field and the deck preview the same legal hand, without changing the turn.
export function duelPreview(u:Frame){
  const m=u.model
  if(u.panel!=='play'||!m.canSwap||u.fold==='routes')return -1
  if(m.reply)return m.party.findIndex(q=>q.id!==m.player.id&&(u.pressed||u.hover)==='swap-'+q.id)
  if(!choosingDuel(m))return -1
  const quick=m.sea&&m.crew?'quickCrew-':'swap-',key=u.standIn?quick+u.standIn:u.pressed||u.hover
  const i=m.party.findIndex(a=>a.id!==m.player.id&&key===quick+a.id)
  return i>=0&&m.swaps[i]?.length&&m.options.every(o=>m.swaps[i].some(q=>q.skill===o.skill))?i:-1
}

// Show the immediate effect of the active hand. A held portrait rehearses the
// other hand with the same frozen previews used by the full comparison page.
export function duelMoves(p:Paint,u:Frame,w:number,y:number,h:number){
  const m=u.model,sea=m.sea,gap=7,W=Math.min(w-18,672),l=(w-W)/2,right=l+W
  const time=u.reduced?0:p.time
  const signal=!!sea?.available||!!m.reef
  const plans=m.openings.length>0
  const routes=plans&&u.fold==='routes'
  const team=m.party,swappable=m.canSwap&&team.length>1
  const quick=m.sea&&m.crew?'quickCrew-':'swap-'
  const hand=duelPreview(u),moves=m.options,peek=hand>=0
  const hero=peek?team[hand]:m.player
  const route=routeMark(u)
  const pending=peek&&!!u.standIn
  const slot=Math.min(62,(W-(pending?145:Number(plans)*78+Number(signal)*54))/team.length)
  const cy=y+33
  const free=!moves.some(o=>o.card)
  const roles=(m.onTrack||m.rival?.tactics)&&m.round<=2?m.formation:undefined
  p.heading=routes?'接力选路':hero.name+(free?'连招':m.pending?'，接上题':'，出招点灯')
  for(const [i,a] of team.entries()){
    const active=a.id===m.player.id,lit=a.id===hero.id,x=l+slot*(i+.5)
    const X=i===hand&&peek?2:0
    // Once the first stroke lands, portraits identify hands, not the answer
    // to the second stroke. Read the mirror, ice or wind on the channel.
    const handoff=!!(m.rival?.shore&&m.firstHand)
    const used=(m.onTrack||handoff)&&a.id===m.firstHand
    const role=!roles?'':used?'，已出手':a.id===roles.back?'，收弓':handoff?'，接手':a.id===roles.guard?'，守击':'，轻击'
    const off=swappable&&!active&&!routes?p.button(quick+a.id,'换上'+a.name+role,l+i*slot+1,y+6,slot-2,53):0
    const Y=cy+off+(lit?-1:2)
    if(pending&&active)p.button('cancelMate','换回'+a.name,l+i*slot+1,y+6,slot-2,53)
    if(lit){
      glow(p,x,Y,30,gold,.42)
      p.line([x-21,Y+14,x-12,Y+23,x+12,Y+23,x+21,Y+14],gold,4)
    }
    p.circle(x,Y,22,lit?'#694326':ink,lit?gold:swappable?'#78c2db':'#51677d',lit?2.5:1.4)
    p.sprite(a.index,x,Y+(lit?20:17)-X,lit?45:38)
    if(roles&&(swappable||active)){
      const bx=x+13,by=Y+12,back=a.id===roles.back
      p.circle(bx,by,11,ink,back?'#92dfff':lit?gold:mint,1.4)
      if(used)p.icon('check',bx,by,14,mint)
      else if(back&&!m.onTrack)p.icon('sword',bx,by,15,mint)
      else if(back)doubleArrow(p,bx,by)
      else if(handoff)p.icon('swap',bx,by,15,mint)
      else emblem(p,a.id,a.id===roles.guard?1:0,bx,by+10,20)
      if(active)p.line([x-7,Y-24,x+7,Y-24,x,Y-16],gold,1,true)
    }else if(active||swappable&&!routes){
      p.circle(x+15,Y+14,9,lit?gold:mint,ink,1.4)
      p.icon(lit?'check':'swap',x+15,Y+14,13,ink)
    }
  }
  if(pending){
    const x=right-139
    p.pill('cancelMateBack','返回',x,cy-23,54,47,false,14)
    const dy=p.button('takeMate-'+hero.id+'-'+m.round,'换上'+hero.name,x+59,cy-23,80,47)
    tablet(p,x+59,cy-23+dy,80,47,'#22706b','#113444',gold,true)
    p.icon('swap',x+78,cy+dy,19,gold)
    p.text('换上',x+111,cy+dy,16,white)
  }else if(plans){
    const X=right-74,dy=p.button(routes?'foldBack':'showRoutes',routes?'返回招式':'接力与配合',X,y+8,74,50)
    tablet(p,X,y+10+dy,74,46,'#194968','#092943',routes?mint:'#78c2db',false)
    p.icon(routes?'back':'swap',X+16,cy+dy,17,mint)
    p.text(routes?'招式':'接力',X+46,cy+dy,16,paper)
  }
  if(routes){
    if(m.sea)tower(p,u,w/2,y+93)
    else if(m.race)raceBand(p,m,w/2,y+93)
    else{
      const one=m.round===1
      p.icon(one?'swap':'go',w/2-31,y+93,17,mint)
      p.text(one?'起手':'接力',w/2+8,y+93,17,paper)
    }
    const n=m.openings.length,top=y+126,space=h-136
    const width=(W-gap*(n-1))/n
    m.openings.forEach((_,i)=>openingTile(p,u,i,l+i*(width+gap),top,width,space))
    return
  }
  const end=right-(pending?145:plans?78:0)
  if(!pending&&m.reef){
    const X=end-26,v=cy+p.button('compass','看一招',X-24,cy-24,48,48)
    p.circle(X,v,21,u.compass?'#488c81':'#17405c',u.compass?gold:'#7fbcd6',2)
    p.text('?',X,v,23,gold)
  }else if(signal&&!pending){
    const X=end-26,caption=['',m.index?'拨镜接船':'榕根托船','映月留火','引火点灯'][m.area]
    const v=cy+p.button('signal',caption+'，护送小艇',X-25,cy-25,50,50)
    p.circle(X,v,23,'#114061',gold,1.8)
    relic(p,m.area+1,X,v,30)
    p.circle(X-16,v+13,11,ink,mint,1.5)
    p.icon('ship',X-16,v+13,16,mint)
    if(route==='signal'&&!u.gated)finger(p,X+10,v+7,time)
  }
  const mx=l+slot*team.length,space=end-mx-(signal?52:0)
  // One cost for the entire turn. The individual cards are alternatives.
  const bar=y+75
  p.line([l+5,bar,right-5,bar],'#51889f',1)
  p.box(w/2-64,bar-12,128,24,12,ink)
  p.icon(free?'bolt':'book',w/2-49,bar,16,free?gold:mint)
  p.text(free?'连招':m.pending?'接题':'答题',w/2-21,bar,14,paper)
  for(let i=0;i<2;i++){
    const x=w/2+20+i*21
    p.circle(x,bar,8,i<m.energy?'#af5a1e':'#16344b',i<m.energy?gold:'#719bb6',1.3)
    if(i<m.energy)p.icon('bolt',x,bar,13,white)
  }
  if(space>85){
    p.text(hero.name,mx+space/2,cy,16,peek?mint:gold,'center',space-13)
  }
  const forecast=peek?m.swaps[hand]:moves
  const helps=(o:typeof moves[number])=>o.partner||o.duet?.escorted&&!m.duet?.escorted
  const shared=forecast.length>1&&forecast.every(o=>o.health&&helps(o)&&!losesFireBoat(m,o))
  if(shared){
    p.box(w/2+63,bar-11,40,22,11,ink)
    p.icon('ship',w/2+76,bar,19,mint)
    p.icon('check',w/2+91,bar,14,mint)
  }
  const identity=peek?{...m,player:hero}:m
  const width=(W-(moves.length-1)*gap)/moves.length
  const top=y+92,H=h-103
  for(const [i,actual] of moves.entries()){
    const o=peek?m.swaps[hand].find(o=>o.skill===actual.skill)!:actual
    const id=actual.skill,x=l+i*(width+gap),mid=x+width/2
    const [label,from,to,edge]=palette[id]
    const sy=top+(pending?0:p.button(id,describeMove(m,actual)+(actual.cover?'，合挡并破雾':'')+(actual.bonus?'，可合击带贝':''),x,top,width,H))
    const hp=o.health-m.hp,loss=losesFireBoat(m,o)
    const trick=m.tricks[hero.id],tag=trick?.relay&&trick.skill===id
    const helper=!shared&&helps(o)
    const risk=loss||!o.health,hit=(u.pressed||u.hover)===id
    const thaw=id==='light'&&m.route?.armored&&!m.route.saved&&!m.route.stored&&m.moves==='l'
    if(pending){
      if(!i)p.box(l,sy,W,H,13,'#092e48','#496f83',1.4)
      else p.line([x-gap/2,sy+9,x-gap/2,sy+H-9],'#57899e',1.5)
    }else tablet(p,x,sy,width,H,from,to,risk?'#ff997f':hit||thaw?gold:edge,!!hit||!!thaw)
    const size=Math.min(H*.5,width*.53,69),cy=sy+H*.32
    const wide=width>154,fx=wide?mid-width*.19:mid
    if(thaw&&!pending&&!risk){
      const R=size*.49
      p.circle(fx,cy,R,ink,gold,2)
      for(const d of [-1,1]){
        const X=fx+d*R
        p.line([X-d*3,cy+R*.44,X+d*R*.35,cy+R*.19,X+d*R*.17,cy-R*.26,X,cy-R*.32],'#81d7ff',1,true)
        p.line([X,cy+R*.27,X+d*R*.13,cy,X,cy-R*.24],white,1.6)
      }
    }
    glow(p,fx,cy,size*.68,edge,.33)
    emblem(p,hero.id,index[id],fx,cy+size*.46,size)
    if(m.route?.armored&&!m.route.saved&&!m.route.stored&&(id==='light'||id==='burst')){
      const x=fx+size*.34,y=cy-size*.28,r=Math.max(9,size*.19)
      if(id==='light'){
        p.circle(x,y,r,ink,'#80ebff',1.8)
        p.line([x-r*.6,y+r*.32,x+r*.54,y-r*.42],white,3)
        if(thaw)p.line([x-r*.48,y+r*.69,x+r*.69,y-r*.08],gold,2)
      }else{
        p.star(x,y,1.27*r,gold)
        p.circle(x,y,r*.62,'#cc4717')
        p.icon('bolt',x,y,1.19*r,white)
      }
    }
    if(hit&&!risk&&!u.reduced)flare(p,fx-size*.35,cy-size*.27,5+2*Math.sin(time*3),gold)
    const word=id==='guard'&&!m.guard.shield?'守击无盾':id==='burst'&&wide?hero.burst:label
    p.text(word,wide?mid+width*.13:mid,wide?sy+H*.36:sy+H*.636,wide?21:17,white,'center',wide?width*.37:width-10,800,ink)
    const Y=sy+H*.84
    const span=Math.min(width-9,142),k=Math.min(span*.23,34)
    p.box(mid-span/2,Y-12,span,24,12,'#031627a8')
    cloud(p,mid-k-10,Y,Math.min(11,span*.106))
    p.text(o.fog===m.fog?'0':(o.fog>m.fog?'+':'−')+Math.abs(m.fog-o.fog),mid-k+9,Y,14,white,'center',29)
    if(loss||helper&&!hp){
      p.icon('ship',mid+k-5,Y,18,loss?'#ff9d91':mint)
      if(loss)p.line([mid+k-13,Y+7,mid+k+3,Y-8],'#ff857e',3)
      else p.icon('check',mid+k+10,Y,12,mint)
    }else if(hp||peek&&o.health!==actual.health){
      p.icon('heart',mid+k-7,Y,13,'#ff8995')
      p.text(hp?(hp>0?'+':'−')+Math.abs(hp):'0',mid+k+10,Y,13,hp>0?mint:paper,'center',26)
    }else if(o.energy!==m.energy){
      const gain=o.energy>m.energy
      p.icon('bolt',mid+k-7,Y,15,gold)
      p.text((gain?'+':'−')+Math.abs(o.energy-m.energy),mid+k+10,Y,14,gain?gold:'#ffb896')
    }else p.icon('check',mid+k+4,Y,18,mint)
    if(peek){
      // Compare the very same move before committing the swap. No extra
      // prompt or number. The two markers share the existing outcome row.
      for(const [side,diff] of [[-1,actual.fog-o.fog],[1,o.health-actual.health]]){
        if(!diff)continue
        const X=mid+side*k,d=diff>0?1:-1
        p.line([X-10,Y+12+d*2,X,Y+12-d*2,X+10,Y+12+d*2],d>0?mint:'#ff967e',2.6)
      }
    }
    if(peek&&o.health&&(o.energy>=2)!==(actual.energy>=2)){
      const x=mid,cy=sy+13,full=o.energy>=2
      p.box(x-16,cy-9,32,18,9,ink,full?gold:'#56778a',1.5)
      for(let k=0;k<2;k++)p.icon('bolt',x-7+k*14,cy,14,k<o.energy?gold:'#496988')
    }
    if(hp&&helper&&!loss){
      p.circle(x+width-16,sy+15,11,ink,mint,1.5)
      p.icon('ship',x+width-16,sy+15,16,mint)
    }else if(o.object){
      p.circle(x+width-16,sy+15,11,ink,gold,1.5)
      p.icon('go',x+width-16,sy+15,14,gold)
    }
    if((hp||loss||helper)&&!o.object&&o.energy!==m.energy&&(!helper||loss)&&(!peek||(o.energy>=2)===(actual.energy>=2))){
      const xx=x+width-20,yy=sy+15
      p.box(xx-18,yy-10,36,20,10,ink)
      p.icon('bolt',xx-10,yy,13,gold)
      p.text((o.energy>m.energy?'+':'−')+Math.abs(o.energy-m.energy),xx+6,yy,13,o.energy<m.energy?'#ffb896':gold)
    }
    if(!peek&&!u.gated&&(m.reef?.hint===id&&u.compass||route===id))finger(p,fx+16,cy+7,time)
    if(o.cover&&o.bonus){
      pearlMark(p,x+16,sy+15,12)
      continue
    }
    if(o.cover){
      p.circle(x+16,sy+16,13,ink,mint,1.6)
      p.icon('shield',x+16,sy+15,18,mint)
      p.icon('check',x+24,sy+22,12,gold)
      continue
    }
    const reward=actionMark(p,identity,id,x+16,sy+15)
    if(!reward&&o.bonus)pearlMark(p,x+16,sy+15,11)
    else if(!reward&&(tag||o.duet?.combo)){
      p.circle(x+16,sy+15,11,ink,gold,1.5)
      p.icon('swap',x+16,sy+15,16,gold)
    }
  }
}
