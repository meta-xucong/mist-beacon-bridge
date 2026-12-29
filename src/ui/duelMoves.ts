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

// Show the immediate effect of the active hand. A held portrait rehearses the
// other hand with the same frozen previews used by the full comparison page.
export function duelMoves(p:Paint,u:Frame,w:number,y:number,h:number){
  const m=u.model,sea=m.sea,gap=7,W=Math.min(w-18,672),l=(w-W)/2,right=l+W
  const time=u.reduced?0:p.time
  const signal=!!sea?.available||!!m.reef
  const plans=m.openings.length>0||!!(m.race&&m.formation&&m.onTrack)||!!(m.partner&&m.canSwap)
  const routes=plans&&u.fold==='routes'
  const team=m.party,swappable=m.canSwap&&team.length>1
  const quick=m.sea&&m.crew?'quickCrew-':'swap-'
  const hand=swappable&&!routes?team.findIndex(a=>(u.pressed||u.hover)===quick+a.id):-1
  const moves=m.options
  const peek=hand>=0&&!!m.swaps[hand]?.length&&moves.every(o=>m.swaps[hand].some(q=>q.skill===o.skill))
  const hero=peek?team[hand]:m.player
  const route=routeMark(u)
  const slot=Math.min(62,(W-Number(plans)*78-Number(signal)*54)/team.length)
  const cy=y+33
  const free=!moves.some(o=>o.card)
  const roles=m.onTrack&&m.round<=2?m.formation:undefined
  p.heading=routes?'接力选路':hero.name+(free?'连招':m.pending?'，接上题':'，出招点灯')
  for(const [i,a] of team.entries()){
    const active=a.id===m.player.id,lit=a.id===hero.id,x=l+slot*(i+.5)
    const X=i===hand&&peek?2:0
    const role=!roles?'':a.id===m.firstHand?'，已出手':a.id===roles.back?'，收弓':a.id===roles.guard?'，守击':'，轻击'
    const off=swappable?p.button(active?'switch':quick+a.id,(active?'换宠试招，':'换上')+a.name+role,l+i*slot+1,y+6,slot-2,53):0
    const Y=cy+off
    if(lit)glow(p,x,Y,30,gold,.42)
    p.circle(x,Y,22,lit?'#694326':ink,lit?gold:swappable?'#78c2db':'#51677d',lit?2.5:1.4)
    p.sprite(a.index,x,Y+19-X,42)
    if(roles&&(swappable||active)){
      const bx=x+13,by=Y+12,back=a.id===roles.back
      p.circle(bx,by,11,ink,back?'#92dfff':lit?gold:mint,1.4)
      if(a.id===m.firstHand)p.icon('check',bx,by,14,mint)
      else if(back)doubleArrow(p,bx,by)
      else emblem(p,a.id,a.id===roles.guard?1:0,bx,by+10,20)
      if(active)p.line([x-7,Y-24,x+7,Y-24,x,Y-16],gold,1,true)
    }else if(active||swappable){
      p.circle(x+15,Y+14,9,active?gold:mint,ink,1.4)
      p.icon(active?'check':'swap',x+15,Y+14,13,ink)
    }
  }
  if(plans){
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
      p.text(one?'起手':'接棒',w/2+8,y+93,17,paper)
    }
    const n=m.openings.length,top=y+126,space=h-136
    const width=(W-gap*(n-1))/Math.max(1,n)
    if(n)m.openings.forEach((_,i)=>openingTile(p,u,i,l+i*(width+gap),top,width,space))
    else{
      const target=m.partner??m.player
      p.sprite(target.index,w/2,top+space*.8,space*.75)
    }
    return
  }
  const end=right-(plans?78:0)
  if(m.reef){
    const X=end-26,v=cy+p.button('compass','看一招',X-24,cy-24,48,48)
    p.circle(X,v,21,u.compass?'#488c81':'#17405c',u.compass?gold:'#7fbcd6',2)
    p.text('?',X,v,23,gold)
  }else if(signal){
    const X=end-26,caption=['',m.index?'拨镜接船':'榕根托船','映月留火','引火点灯'][m.area]
    const v=cy+p.button('signal',caption+'，护送小艇',X-25,cy-25,50,50)
    p.circle(X,v,23,'#114061',gold,1.8)
    relic(p,m.area+1,X,v,30)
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
  const width=(W-(moves.length-1)*gap)/moves.length
  const top=y+92,H=h-103
  for(const [i,actual] of moves.entries()){
    const o=peek?m.swaps[hand].find(o=>o.skill===actual.skill)!:actual
    const id=actual.skill,x=l+i*(width+gap),mid=x+width/2
    const [label,from,to,edge]=palette[id]
    const sy=top+p.button(id,describeMove(m,actual)+(actual.bonus?'，可合击带贝':''),x,top,width,H)
    const hp=o.health-m.hp,loss=losesFireBoat(m,o)
    const trick=m.tricks[hero.id],tag=trick?.relay&&trick.skill===id
    const helper=o.partner||o.duet?.escorted&&!m.duet?.escorted
    const risk=loss||!o.health,hit=tag||o.duet?.combo||helper||o.bonus||route===id
    tablet(p,x,sy,width,H,from,to,risk?'#ff997f':hit?gold:edge,!!hit)
    const size=Math.min(H*.5,width*.53,69),cy=sy+H*.32
    const wide=width>154,fx=wide?mid-width*.19:mid
    glow(p,fx,cy,size*.68,edge,.33)
    emblem(p,hero.id,index[id],fx,cy+size*.46,size)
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
    }else if(hp){
      p.icon('heart',mid+k-7,Y,13,'#ff8995')
      p.text((hp>0?'+':'−')+Math.abs(hp),mid+k+10,Y,13,hp>0?mint:paper,'center',26)
    }else if(o.energy>m.energy){
      p.icon('bolt',mid+k-7,Y,15,gold)
      p.text('+'+(o.energy-m.energy),mid+k+10,Y,14,gold)
    }else p.icon('check',mid+k+4,Y,18,mint)
    if(hp&&helper&&!loss){
      p.circle(x+width-16,sy+15,11,ink,mint,1.5)
      p.icon('ship',x+width-16,sy+15,16,mint)
    }else if(o.object){
      p.circle(x+width-16,sy+15,11,ink,gold,1.5)
      p.icon('go',x+width-16,sy+15,14,gold)
    }
    if(!peek&&!u.gated&&(m.reef?.hint===id&&u.compass||route===id))finger(p,fx+16,cy+7,time)
    const reward=!peek&&actionMark(p,m,id,x+16,sy+15)
    if(!reward&&o.bonus)pearlMark(p,x+16,sy+15,11)
    else if(!reward&&(tag||o.duet?.combo)){
      p.circle(x+16,sy+15,11,ink,gold,1.5)
      p.icon('swap',x+16,sy+15,16,gold)
    }
  }
}
