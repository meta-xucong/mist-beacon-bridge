import {choices} from '../domain/voyageReplay.ts'
import {type Frame} from './model.ts'
import {type Paint,gold,paper,mint,ink,white} from './paint.ts'
import {flare,glow} from './shine.ts'
import {artPart,tablet} from './atelier.ts'
import {dyes,glyphs} from './tideFeedback.ts'
import {breaker} from './weather.ts'
import {havens,familyId,essence} from '../domain/homeward.ts'
import {type Pattern,type Light,starNames,tasks,tideNames,course,tide,pace} from '../domain/tides.ts'
import {ray,windEye} from './seaFoes.ts'

const blue='#8feeff',dim='#87a8bf'
// Connected outlines on a 100 × 64 sky. Three large jewels are coloured by
// the three sailors who actually made the qualifying shots.
const outlines=[
  [-46,-21,-25,1,6,-19,44,-3,8,19,-25,1,-45,24,-46,-21],
  [-48,-25,-21,-18,0,3,39,-30,23,-1,3,13,17,29,-7,15,-36,1,-48,-25],
  [13,-30,-19,-22,-36,2,-22,23,10,30,37,13,5,16,-12,-3,13,-30],
  [-42,10,41,10,23,27,-27,27,-42,10,0,-31,0,10,33,3,0,-31],
  [-37,27,-17,26,-11,-9,13,-9,19,26,-17,26,-11,-9,-18,-12,0,-30,18,-12,13,-9],
  [-46,1,-32,-21,-3,-20,18,4,44,-21,39,7,18,18,-7,27,-39,17,-46,1],
  [-49,-27,-16,-12,0,11,18,-14,49,-27,34,6,11,16,0,28,-12,16,-34,6,-49,-27],
  [0,-31,12,-9,44,-8,20,8,26,30,0,16,-26,30,-20,8,-44,-8,-12,-9,0,-31]
]
function tint(u:Frame,a:Light){
  const f=u.model.roster.find(v=>v.id===familyId(a.pilot))!
  return dyes[essence.indexOf(f.element)]
}
export function constellation(p:Paint,u:Frame,id:number,x:number,y:number,w:number,a?:Pattern,lit=false){
  const shape=outlines[id],t=p.time,scale=w/100
  const pts=shape.map((v,n)=>v*scale+(n%2?y:x))
  const col=a?blue:lit?'#fae69e':'#698aab'
  if(a||lit)glow(p,x,y,w*.67,a?'#5d76ff':'#51cbdc',.43)
  p.line(pts,'#031635ba',Math.max(2,w*.064))
  p.line(pts,col,Math.max(1.2,w*.026))
  const count=pts.length/2-1
  for(let j=0;j<count;j++){
    const k=[[0,3,6],[0,3,7],[0,3,5],[0,1,5],[0,4,8],[0,4,7],[0,4,7],[0,4,6]][id].indexOf(j)
    const xx=pts[2*j],yy=pts[2*j+1],v=a?.lights[k]
    if(!v){p.circle(xx,yy,Math.max(1,w*.028),a?paper:col);continue}
    const dye=tint(u,v),r=Math.max(1.9,w*.073)
    glow(p,xx,yy,r*2.3,dye,.9)
    if(v.gold)p.circle(xx,yy,r*1.25,'#502e4c',gold,Math.max(1,w*.019))
    p.star(xx,yy,r,dye)
    flare(p,xx,yy,r*(.48+Math.sin(t*3+j)*.19),white)
  }
}
export function taskGem(p:Paint,x:number,y:number,r:number,active:boolean){
  if(active)glow(p,x,y,r*2.4,mint,.79)
  p.line([x-r,y,x,y-r,x+r,y,x,y+r],active?mint:'#779bb1',2,true)
  p.circle(x,y,r*.67,'#082343')
  if(active)p.star(x,y,r*.62,mint)
}
// One shared symbol from route card to hit area, then back to the ship.
export function taskBar(p:Paint,x:number,y:number,goal:number,done:boolean,first:boolean,closer?:number){
  p.box(x-71,y-13,142,27,13,'#031931ef',done?mint:blue)
  if(done&&closer!==undefined){
    p.sprite(closer,x-46,y+12,27)
    p.text('收尾',x-10,y,15,paper)
    p.icon('go',x+16,y,14,mint)
    flare(p,x+45,y,10,gold)
    return
  }
  taskGem(p,x-54,y,10,done)
  p.text(first&&goal===2?'出招':tasks[goal],x-26,y,15,paper)
  if(done)p.icon('check',x-4,y,14,mint)
  p.icon('go',x+10,y,14,blue)
  if(done)p.icon('cup',x+39,y,20,gold)
  else p.text(first&&goal===2?'接力':'点亮',x+38,y,14,paper)
}
export function lights(p:Paint,u:Frame,pat:Pattern,x:number,y:number,w:number){
  const span=Math.min(82,w*.29)
  p.box(x-span-32,y-20,span*2+64,40,18,'#04182eed','#416785')
  p.line([x-span,y,x+span,y],dim,2)
  for(let k=0;k<3;k++){
    const cx=x+(k-1)*span,v=pat.lights[k],col=v?tint(u,v):dim
    p.circle(cx,y,16,ink,v?.gold?gold:k===pat.lights.length?paper:col,1.7)
    const chase=u.model.collection.stars?.chase
    if(chase){
      const target=chase[k],face=u.model.roster.find(m=>m.id===familyId(target))!
      p.sprite(face.index,cx,y+13,29)
      if(v?.finisher===target)flare(p,cx+12,y-8,9,gold)
      else if(v)p.icon('check',cx+14,y+5,15,mint)
      else if(k===pat.lights.length)p.circle(cx,y,18,'transparent',gold,2)
    }else if(v){
      glow(p,cx,y,21,col,.64)
      p.star(cx,y,13,v.gold?gold:col)
      flare(p,cx+4,y-5,4,white)
    }else if(k===pat.lights.length)taskGem(p,cx,y,10,true)
    else p.star(cx,y,9,'#426382')
  }
}
export function nightChart(p:Paint,u:Frame,x:number,y:number,w:number,h:number){
  const m=u.model,s=m.collection.stars!,n=s.route.lights.length
  const W=(w-8)/2,H=Math.min(187,h*.45),c=x+w/2
  p.text(['近海','外海','首领'][n]+'   '+(n+1)+'/3',x+3,y+11,16,paper,'left')
  if(s.chase){
    p.text('伙伴收尾',x+w-32,y+11,15,gold,'right')
    flare(p,x+w-15,y+11,9,gold)
  }else p.text('选一港  ›',x+w-2,y+11,15,mint,'right')
  for(const [d,g] of s.gates.entries()){
    const i=g.i,l=x+d*(W+8),mid=l+W/2,row=m.collection.rows[i]
    const run=course(i,m.tides?.ports?.[i]),b=tide(i,run)!
    const done=b.pilots[g.goal]>=0&&!b.end
    const yy=y+28+p.button('ride-'+i,havens[i]+'，'+tasks[g.goal]+'点亮，'+tideNames[row.kind]+(row.live?'，继续':''),l,y+28,W,H)
    const col=d?'#eed1ff':blue,Y=yy+H*.43
    tablet(p,l,yy,W,H,d?'#59498c':'#1b6886',d?'#161c4e':'#092444',col,true)
    p.text(havens[i],mid,yy+18,17,white)
    if(n===2){
      if(i===4)ray(p,mid-W*.2,Y,Math.min(W*.21,H*.21),false)
      else windEye(p,mid-W*.2,Y,Math.min(W*.21,H*.21),0,false)
      constellation(p,u,g.shape,mid+W*.19,Y,Math.min(57,W*.37),s.best[g.shape],true)
    }else{
      // Preview the remaining possible silhouettes on each fork.
      const count=1<<(2-n),wid=Math.min(56,(W-11)/count)
      for(let k=0;k<count;k++){
        const key=g.shape+(k<<(n+1))
        constellation(p,u,key,mid+(k-(count-1)/2)*wid,Y,wid*.81,s.best[key],true)
      }
    }
    const py=yy+H-47
    p.box(mid-55,py-13,110,26,12,'#051a36db')
    if(g.goal===0)breaker(p,mid-38,py,12,p.time)
    if(g.goal===1){
      for(let k=0;k<3;k++)artPart(p,glyphs[k],mid-46+k*9,py+(k%2?4:-2),12)
    }
    if(g.goal===2)p.icon('swap',mid-36,py,21,mint)
    p.text(tasks[g.goal],mid-2,py,15,paper)
    taskGem(p,mid+33,py,10,true)
    const prev=n===2?s.best[g.shape]:undefined
    p.text(b.end?'重来 ›':row.live?'继续 ›':s.race?.kind===0?pace[i]+' 招内 ›':prev?prev.golds+'金 · '+prev.steps+'招 ›':tideNames[b.kind]+' ›',mid,yy+H-16,15,done?mint:gold)
  }
  const shelf=y+H+28,amount=s.best.filter(Boolean).length
  const step=(h-H-74)/2,dx=(w+6)/4
  if(s.recent&&choices(u.model.tides!).length)p.pill('tripGallery','星图 '+amount+'/8',x,shelf+1,78,42,false,14)
  else p.text('星座  '+amount+'/8',x+2,shelf+22,15,paper,'left')
  if(s.recent){
    const r=s.worn
    const id=s.wear===8?9:8
    const dy=p.button('pattern-'+id,id===9?'收起星座':'佩戴最新的星座',x+w-81,shelf+2,81,42)
    tablet(p,x+w-81,shelf+5+dy,81,33,'#205579','#092040',blue)
    p.text(id===9?'收起':'戴最新',x+w-40,shelf+22+dy,14,mint)
    if(choices(u.model.tides!).length)p.pill('tripShelf','航程重赛 ›',x+83,shelf+1,w-168,42,false,14)
    else if(r)p.text(starNames[r.id]+' · '+r.steps+'招',c,shelf+22,14,gold,'center',w-166)
  }else p.text('三颗星  ›  新船饰',x+w-2,shelf+22,14,gold,'right')
  for(const [k,r] of s.best.entries()){
    const l=x+k%4*dx,top=shelf+46+Math.floor(k/4)*step,W=dx-6,mid=l+W/2,on=s.wear===k
    const yy=top+p.button('pattern-'+k,starNames[k]+(r?'，最佳 '+r.golds+' 金 '+r.steps+' 招':'，未发现'),l,top,W,step-4,!r)
    tablet(p,l,yy,W,step-4,on?'#307588':r?'#214c73':'#122b49','#071731',on?gold:r?blue:'#264669',on)
    const width=Math.min(W*.67,(step-23)*1.15,65)
    constellation(p,u,k,mid,yy+(step-19)*.49,width,r)
    if(on)p.icon('check',l+W-11,yy+10,13,gold)
    p.text(starNames[k],mid,yy+step-15,13,r?paper:dim)
  }
}
