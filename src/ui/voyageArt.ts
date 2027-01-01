import {type Paint,ink,gold,mint,paper,white} from './paint.ts'
import {voyageWidth} from './sheets.ts'
import {glow,flare,ease,unit} from './shine.ts'
import {hull} from './rescueArt.ts'
import {shipWake} from './coast.ts'

// Boxes are in original pixels. Keep a clear gutter even with linear sampling.
export const voyageParts={
  windPost:['navigators',22,12,547,608],smith:['navigators',647,18,603,603],
  scout:['navigators',11,641,556,607],mother:['navigators',636,645,613,607],
  postBoat:['couriers',25,168,609,319],letter:['couriers',701,130,496,434],
  reflector:['couriers',53,660,514,536],satchel:['couriers',637,641,596,569],
  coalBoat:['kindlers',34,61,578,434],ice:['kindlers',653,68,570,456],
  kiln:['kindlers',62,636,514,580],brazier:['kindlers',684,665,497,545],
  sailBoat:['starcraft',23,19,581,563],map:['starcraft',641,87,601,412],
  rose:['starcraft',37,644,555,561],kite:['starcraft',671,641,542,579],
  runner:['landfall',72,55,436,557],kneel:['landfall',578,0,616,614],
  embrace:['landfall',293,620,669,634],
  helm:['helmwork',22,15,581,589],skiff:['helmwork',640,197,610,234],
  wave:['helmwork',29,695,581,489],shield:['helmwork',692,644,496,589]
} as const
export type Piece=keyof typeof voyageParts
export function piece(p:Paint,id:Piece,x:number,y:number,w:number,h?:number){
  const [sheet,a,b,c,d]=voyageParts[id],s=voyageWidth/1254,H=h??w*d/c
  p.crop(p.images[sheet],a*s,b*s,c*s,d*s,x-w*.5,y-H*.5,w,H)
}

const people:Partial<Record<string,Piece>>={'风岚':'windPost','陶伯':'smith','澄澄':'scout','妈妈':'mother'}
export function speakerBadge(p:Paint,name:string,x:number,y:number,r:number){
  const id=people[name]
  if(!id)return false
  const c=p.c
  p.circle(x,y,r+1,ink,gold,1.5)
  c.save()
  p.circle(x,y,r,p.grad(y-r,2*r,id==='smith'||id==='mother'?'#ffd187':'#87ede7','#21415c'))
  c.clip()
  piece(p,id,x,y+r*.28,r*2.29)
  c.restore()
  return true
}

export const cargoArt=(area:number):Piece=>area===1?'letter':area===2?'brazier':'map'
export const shipArt=(area:number):Piece=>area===1?'postBoat':area===2?'coalBoat':'sailBoat'

// A shared waterline for arrival, battle, narrative and port. A stranded boat
// can pitch in a swell. It has no wake until the committed action picks it up.
export function carrier(p:Paint,area:number,x:number,water:number,width:number,t:number,moving:boolean,roll=0){
  const id=shipArt(area),box=voyageParts[id],h=width*box[4]/box[3],c=p.c
  const y=water+Math.sin(2.35*t+.65)*Math.min(1.55,width*.02)
  if(moving)shipWake(p,x,y,width*.9,t,.66)
  c.save();c.translate(x,y);c.rotate(roll+.014*Math.sin(t*2))
  c.save();c.globalAlpha*=.24;c.scale(1,-.28);piece(p,id,0,-h*.47,width);c.restore()
  piece(p,id,0,-h*.47,width)
  if(area===2){
    glow(p,-width*.06,-h*.42,width*.21,'#ff942b',.43+.11*Math.sin(t*6))
    if(t&&width>45)for(let j=0;j<3;j++){
      const z=(j/3+t*.67)%1
      p.circle(-width*.06+5*Math.sin(j*7+z*4),-h*(.48+z*.4),1.6*(1-z),paper)
    }
  }
  if(area===3&&moving){
    const phase=t?(t*.61)%1:.62
    flare(p,(-.12+.31*phase)*width,(-.44+.11*phase)*h,Math.max(2,width*.047),paper)
  }
  c.restore()
  p.line([x-.41*width,y+1,x-.18*width,y+2,x+.31*width,y],'#a5ffefce',1.6)
}
export function convoy(p:Paint,area:number,x:number,y:number,w:number,t:number,small:boolean,moored=false){
  if(!small||!area)hull(p,x,y,w,small,t,!moored)
  else carrier(p,area,x,y,w,t,!moored)
}

export function glintPath(p:Paint,x:number,y:number,X:number,Y:number,t:number,delay=0,color=mint){
  const f=t?((t*.82+delay)%1):.55
  const dx=X-x,dy=Y-y,q=x+f*dx,r=y+f*dy
  p.line([x,y,X,Y],'#051b3999',4)
  p.line([x,y,X,Y],color,1.8)
  p.line([q-Math.min(.1,f)*dx,r-Math.min(.1,f)*dy,q,r],white,2.6)
  flare(p,q,r,3.9,white)
}

// A cold slab stays solid. Heating adds a glowing crack, not a checkmark.
// Only the rescue changes the ice into an open lane.
export function glacier(p:Paint,x:number,y:number,w:number,warm:boolean,t:number,tilt=0){
  const c=p.c
  c.save();c.translate(x,y);c.scale(w/50,w/50);c.rotate(tilt)
  piece(p,'ice',0,-18,50)
  if(warm){
    glow(p,0,-16,24,'#ff4a17',.92)
    const path=[-2,-35,5,-25,-4,-20,4,-14,-3,-4]
    p.line(path,'#9d3426',7);p.line(path,'#ff9625',5);p.line(path,'#fff8b1',2.3)
    flare(p,-3,-19,4+Math.sin(t*5),gold)
    p.line([-13,-3,0,0,15,-3],gold,2.3)
  }
  c.restore()
}
export function furnace(p:Paint,x:number,y:number,w:number,heat:number,t:number){
  piece(p,'kiln',x,y,w)
  if(heat<=0)return
  const size=w*(.18+.22*unit(heat)),q=y+w*(.39-.1*heat)
  glow(p,x,q,w*.48,'#ff7722',.72)
  piece(p,'brazier',x,q,size)
  flare(p,x,q-size*.22,Math.max(2,w*.055)*(1+.18*Math.sin(t*4)),gold)
}

// Direction is the next legal stroke, not the direction the hull must sail.
// Anchor the base at the mast and change the bulge with the committed gust.
export function cloth(p:Paint,x:number,y:number,k:number,d:number,filled:boolean,t:number){
  const c=p.c
  c.save();c.translate(x,y);c.scale(k*d,k)
  const swell=filled?1:.65,tail=3*Math.sin(t*3.4)
  p.line([0,1,0,-46],'#59341b',4);p.line([1,0,1,-46],gold,1.8)
  const s=26*swell
  c.beginPath();c.moveTo(1,-45);c.quadraticCurveTo(s+tail,-31,s,-10)
  c.quadraticCurveTo(s*.54,-16,1,-8);c.quadraticCurveTo(7,-27,1,-45)
  c.fillStyle=p.grad(-44,36,filled?'#fbe6a0':'#a196ec','#7852dc','#382789');c.fill()
  c.strokeStyle=filled?gold:'#eadcff';c.lineWidth=1.8;c.stroke()
  p.star(s*.49+2,-23,filled?5:3.7,filled?paper:'#d5d2ff')
  p.circle(0,-46,2.3,gold)
  c.restore()
}

export function trialSea(p:Paint,x:number,top:number,width:number,progress:number,actor:number,result:{damage:number;heal:number;shield:number},t:number){
  const c=p.c,k=Math.min(1.15,width/318),v=ease(progress),go=Math.sin(progress*Math.PI)
  const heart=result.heal>0,block=result.shield>0,shown=progress>=.48
  c.save();c.translate(x,top+82);c.scale(k,Math.min(k,1))
  const surf=90+(shown?17:0)-8*go
  const wave=shown&&!block&&!heart?31:72
  const boatX=-40
  glow(p,boatX,-7,68,'#62ffe4',.26)
  piece(p,'wave',surf,34-wave*.415,wave)
  if(shown&&!block&&!heart){
    for(let j=0;j<6;j++)p.line([60+j*8,5-j%3*6,58+j*8,12-j%3*6],mint,2)
  }
  const jump=go*10
  p.sprite(actor,boatX+jump,26-jump,80)
  piece(p,'skiff',boatX,27,138,39)
  p.line([-112,46,-48,47,27,46],'#80efeb',2.2)
  // A single split heart is a pictogram of injury, not an invented HP count.
  const hx=-111,hy=-25
  p.circle(hx,hy,19,ink,'#8ccee8',1.3)
  p.icon('heart',hx,hy,28,heart&&shown?'#ff768f':'#e98b94')
  if(!shown||!heart)p.line([hx+1,hy-11,hx-3,hy-3,hx+3,hy,hx-3,hy+11],ink,4)
  else{
    glow(p,hx,hy,32,'#ff9497',.5)
    p.line([hx+10,hy+9,hx+22,hy+9],mint,3);p.line([hx+16,hy+3,hx+16,hy+15],mint,3)
  }
  if(progress&&progress<.7){
    const d=unit(progress/.7),dest=heart?hx:block?27:90
    flare(p,boatX+(dest-boatX)*d,-23-19*Math.sin(d*Math.PI),10,heart?'#ffacb1':gold)
  }
  if(shown){
    if(block)piece(p,'shield',28,4,54)
    flare(p,block?52:heart?hx-13:92,heart?-33:0,4+12*go,paper)
    p.text('−'+result.damage,98,-49,20,gold,'center',80,800,ink)
  }
  c.restore()
}
