import {starFace} from './skyArt.ts'
import {prize} from './flagDeck.ts'
import {gift,shapes} from './starSail.ts'
import {shell} from './seaLights.ts'
import type {Frame} from './model.ts'
import type {Paint} from './paint.ts'
import {gold,white,mint,ink} from './paint.ts'
import {tablet} from './atelier.ts'
import {emblem} from './emblem.ts'
import {flare} from './shine.ts'

export function openingTile(p:Paint,u:Frame,n:number,x:number,top:number,w:number,h:number){
  const m=u.model,plan=m.openings[n]
  if(!plan)return false
  const {second,skill,reply,lead,mate,move}=plan
  const a=m.party.find(v=>v.id===lead)!,b=m.party.find(v=>v.id===mate)!
  const word={guard:'守击',burst:'大招',light:'轻击'}
  const hit=second?reply:skill
  const two=plan.route==='gold',weave=m.race?.weave
  const col=plan.route?two?gold:'#72daff':hit==='guard'?mint:gold
  const text=second?b.name+'接棒，'+word[reply]+(plan.route?'':'，'+plan.name):a.name+word[skill]+'起手，可接'+b.name+word[reply]
  const icon=weave?'，'+shapes[two?weave.board.gold:weave.board.blue]:''
  const lift=two?weave?.sky?.gold:weave?.sky?.blue
  const fresh=weave&&!weave.board.filled.includes(two?weave.board.gold:weave.board.blue)
  const holder=lift&&fresh&&m.roster.find(q=>q.id===lift.hero)
  const effect=holder?'，'+holder.name+(lift&&lift.via>1?'代接':'点星'):lift?fresh?'，只织帆':'，已有':''
  const y=top+p.button(plan.id,text+(plan.route?(two?'，双星':'，一星')+icon+effect:''),x,top,w,h)
  const shade=plan.route?two?'#89511f':'#105693':hit==='guard'?'#165a65':'#543f67'
  tablet(p,x,y,w,h,shade,plan.route&&two?'#351f34':'#041e39',col,second)
  if(plan.route){
    p.box(x+9,y+2,w-18,3,2,col)
    if(w>=172&&h>=66)prize(p,x+17,y+17,two)
  }
  const tight=h<68
  const cy=y+(h-(plan.route?24:tight?14:19))*.5,mid=x+w/2,gap=Math.min(w*.26,49)
  const d=Math.min(w*.26,h*.47,plan.route?Math.max(13,(h-28)/1.18):54,54)
  const one=(id:string,index:number,action:typeof skill,xx:number,active:boolean)=>{
    const r=d*(active?.59:.49)
    p.circle(xx,cy,r,active?'#156173':'#0c273e',active?col:'#81aabf',active?2:1)
    p.sprite(index,xx,cy+r*.93,2*r)
    const k=xx+r*.72,dy=cy+r*.48
    p.circle(k,dy,Math.min(12,d*.4),ink,col)
    emblem(p,id,action==='burst'?2:action==='guard'?1:0,k,dy+Math.min(12,d*.4),Math.min(24,d*.8))
  }
  one(a.id,a.index,skill,mid-gap,!second)
  one(b.id,b.index,reply,mid+gap,second)
  const size=Math.min(17,w*.14)
  p.icon('go',mid,cy-3,size,col)
  if(!u.reduced)flare(p,mid+size*((p.time*.85)%1-.5),cy-3,4,white)
  const f=m.formation
  if(m.crossed&&m.party.length===3&&!m.scales.taken&&skill!==reply&&lead!==mate&&
     (!f||skill!=='burst'&&reply!=='burst'&&f[skill]===lead&&f[reply]===mate)){
    p.circle(x+w-14,y+13,11,ink,gold)
    shell(p,x+w-14,y+14,9)
  }
  const tag=second?plan.name:word[skill]+'起手'
  const Y=y+h-(tight?9:14)
  if(plan.route){
    const edge=Math.min(w*.38,Math.max(15,w*.5-16))
    const row=y+h-14
    if(w<172||h<66)prize(p,mid-edge,row,two)
    else if(!fresh&&weave)p.icon('check',mid-edge,row,16,mint)
    if(weave)gift(p,mid+edge,row,10,weave,two)
    if(holder){
      const full=w>=135
      if(full)p.text(word[hit],mid-18,row,14,col,'center',36,800)
      starFace(p,mid+(full?17:0),row-1,holder.index,10,true)
    }else if(w>=100)p.text(word[hit],mid,row,15,col,'center',w-66,800)
    return true
  }
  if(w>=128&&!tight){
    p.text(tag,mid-23,Y,15,white,'center',w*.49,800)
    const key=move.energy===2&&!second&&skill==='guard'
    p.icon(key?'bolt':'fog',mid+19,Y,16,key?gold:'#cdbaff')
    p.text(key?'满':'−'+(m.fog-move.fog),mid+40,Y,14,col)
  }else p.text(tag,mid,Y,tight?13:15,col,'center',w-8,800)
  return true
}
