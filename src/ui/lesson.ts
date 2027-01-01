import type {Frame} from './model.ts'
import {type Paint,gold,mint,ink,paper} from './paint.ts'
import {emblem} from './emblem.ts'
import {flameSlot} from './rigging.ts'
import {breaker} from './weather.ts'
import {paddle} from './pictures.ts'
import {evidence,ropeEnd} from './storyArt.ts'

type View=Frame['model']
const light='light',guard='guard',burst='burst'
const harbour=[[light],[guard],[light,light],[light,light,guard],[light,guard,burst]]
// A legal opening, not a mandatory combo. The sea crossing can still be
// completed by swapping a partner, storing a spark, or taking another route.
export function openingMoves(m:Pick<View,'index'|'route'|'area'>){
  const r=m.route
  if(!m.area)return harbour[m.index]??[]
  if(!r)return [light]
  if(m.area===1)return [r.lane,r.lane===light?guard:light]
  if(m.area===2)return r.armored&&!r.stored?[light,light,burst]:[light,guard]
  return r.wind??[]
}

function move(p:Paint,id:string,skill:string,x:number,y:number,d:number){
  emblem(p,id,[light,guard,burst].indexOf(skill),x,y+d*.5,d)
}

// Each stroke appears just once. The book sits between choosing the
// opening skill and the free follow-up. A third skill needs another book.
export function seaLesson(p:Paint,m:View,x:number,y:number){
  const path=openingMoves(m)
  const draw=(i:number,dx:number)=>{
    move(p,m.player.id,path[i]??light,x+dx,y,38)
    p.circle(x+dx+14,y+9,11,ink,gold,1)
    paddle(p,x+dx+14,y+9,true,.64)
  }
  draw(0,-105)
  p.icon('go',x-71,y,14,mint)
  p.icon('book',x-46,y,29,paper)
  p.icon('go',x-21,y,14,mint)
  draw(1,10)
  p.icon('go',x+50,y,16,mint)
  if(path[2]&&m.rival?.wins){
    // The third action depends on the monster's actual reply in a rematch.
    p.sprite(m.enemy,x+91,y+21,43)
    p.icon('shield',x+107,y+11,20,mint)
  }else if(path[2]){
    move(p,m.player.id,path[2],x+91,y,37)
    p.circle(x+107,y+11,11,ink,gold,1)
    p.icon('book',x+107,y+11,15,paper)
  }else p.icon('ship',x+95,y,33,gold)
}

export function portLesson(p:Paint,m:View,x:number,y:number,t:number){
  if(m.guest?.claw){
    for(const dx of [-103,-66])move(p,m.player.id,light,x+dx,y,35)
    p.icon('go',x-36,y,16,mint)
    evidence(p,0,2,x,y,.5,t)
    p.icon('back',x+37,y,16,mint)
    p.sprite(m.guest.actor.index,x+77,y+23,49)
    return
  }
  if(!m.index){
    p.icon('book',x-95,y,29,paper)
    p.icon('go',x-69,y,16,mint)
    for(const dx of [-41,-11])flameSlot(p,x+dx,y,true,1)
    p.icon('go',x+15,y,16,mint)
    move(p,m.player.id,light,x+43,y,37)
    p.icon('go',x+68,y,16,mint)
    p.icon('fog',x+89,y,25,'#cbc7ff');p.text('↓',x+109,y,19,mint)
    return
  }
  const path=openingMoves(m)
  const gap=path.length===1?0:path.length===2?73:62
  const at=(i:number)=>x+gap*(i-path.length/2)
  path.forEach((v,i)=>{
    const xx=at(i)
    if(m.index===4&&v===burst){
      for(const d of [-1,1])p.circle(xx+7*d,y+17,5,gold,paper,1)
    }
    move(p,m.player.id,v,xx,y,v===burst?34:39)
    p.icon('go',xx+(gap?gap*.5:34),y,15,mint)
  })
  if(m.index===1){
    breaker(p,x-72,y,20,t)
    p.icon('go',x-34,y,14,mint)
    ropeEnd(p,x+71,y,.77,t)
  }else evidence(p,0,m.index,at(path.length),y,.51,t)
}
