import {type Paint,gold,paper} from './paint.ts'
import {cabinetWidth} from './sheets.ts'
import {glow,flare} from './shine.ts'

// Padded bounds in the original 1254px PNGs, including the full pendant hooks.
export const stillLife={
  darkHome:['homepier',29,9,589,656],litHome:['homepier',636,9,594,656],
  landing:['homepier',0,878,699,257],trestle:['homepier',701,697,513,520],
  album:['keepsake',32,4,574,599],shell:['keepsake',655,25,573,533],
  chest:['keepsake',24,622,575,592],whale:['keepsake',650,617,577,589],
  sun:['brightpins',10,11,605,595],moon:['brightpins',633,11,606,595],
  fire:['brightpins',10,635,605,600],starry:['brightpins',633,635,606,600],
  acorn:['pendants',69,48,551,524],drop:['pendants',709,26,466,592],
  ruby:['pendants',60,640,512,574],comet:['pendants',606,646,634,515],
  star:['shipmounts',26,5,591,596],pearl:['shipmounts',662,34,549,544],
  lamp:['shipmounts',124,612,390,631],compass:['shipmounts',659,607,525,609]
} as const
export type Still=keyof typeof stillLife
export const emblems=['sun','moon','fire','starry'] as const
export function objectArt(p:Paint,id:Still,x:number,y:number,edge:number,h?:number){
  const [key,l,t,w,d]=stillLife[id],s=cabinetWidth/1254
  const width=h?edge:edge*w/Math.max(w,d),height=h??edge*d/Math.max(w,d)
  p.crop(p.images[key],l*s,t*s,w*s,d*s,x-width/2,y-height/2,width,height)
}

// Send the glint round the edge instead of illuminating the content underneath.
export function rim(p:Paint,x:number,y:number,w:number,h:number,t:number){
  if(!t)return
  const u=(t*.235)%1
  const r=Math.max(3,Math.min(9,w*.06)),cx=x+r+(w-2*r)*(1-Math.cos(u*Math.PI*2))*.5
  const cy=u<.5?y:y+h
  const g=p.c.createLinearGradient(cx-26,cy,cx+26,cy)
  g.addColorStop(0,'#fff5bd00');g.addColorStop(.5,'#fffdea');g.addColorStop(1,'#fff5bd00')
  p.c.fillStyle=g;p.c.fillRect(Math.max(x+r,cx-26),cy-1,Math.min(x+w-r,cx+26)-Math.max(x+r,cx-26),2)
  flare(p,cx,cy,Math.sin(u*Math.PI*2)**2*4,gold)
}

// The painted horizon is at 31.5%. Keep water beneath the hull even when
// the action column takes the right half of the screen in landscape.
export function haven(p:Paint,w:number,h:number,stage:number,t:number,full:number){
  const height=Math.max(h,w/1.5),width=1.5*height
  const top=(h-height)*.28
  const dx=Math.min(0,Math.max(w-width,stage*.82-width*.63))
  p.c.drawImage(p.images.haven,dx,top,width,height)
  const x=dx+width*.63,y=top+height*.177
  glow(p,x,y,height*.059,'#ffb833',.84)
  flare(p,x,y,height*(.009+.002*Math.sin(t*3)),paper)
  // In tall windows the painting may end under the panel. Fade into the
  // same deep sea as the panel surround. Keep the tint behind both margins.
  const end=top+height
  if(end<full){
    const band=Math.min(height*.19,104)
    p.box(0,end-band,w,full-end+band,0,p.grad(end-band,band,'#07365500','#073655'))
  }
  p.box(0,0,w,full,0,p.grad(0,h,'#071e428a','#10305a0d','#06386732','#03264c73'))
}

export function sunrise(p:Paint,w:number,h:number,t:number){
  const c=p.c,wide=w/h>1.19
  const H=wide?Math.max(h,w*.49):Math.max(h*.86,w/1.5)
  const W=H*1.5,x=wide?Math.min(w*.321,W*.49):w/2
  const top=wide?(h-H)*.25:0,y=top+H*337/1024
  p.box(0,0,w,h,0,'#053752')
  c.drawImage(p.images.firstlight,x-W/2,top,W,H)
  if(!wide)p.box(0,H*.8,w,h-H*.8,0,p.grad(H*.8,h-H*.8,'#042f5100','#043451','#021f37'))
  if(wide){
    const g=c.createLinearGradient(w*.415,0,Math.min(w,x+W/2),0)
    g.addColorStop(0,'#05264700');g.addColorStop(.64,'#032e50ce');g.addColorStop(1,'#053752')
    c.fillStyle=g;c.fillRect(w*.415,0,w*.585,h)
  }
  const reach=Math.min(w*.72,H*.9)
  c.save();c.translate(x,y)
  for(const d of [-1,1]){
    c.save();c.scale(d,1);c.rotate(.11+d*Math.sin(t*.85)*.17)
    const g=c.createLinearGradient(0,0,reach,0)
    g.addColorStop(0,'#fffbdade');g.addColorStop(.35,'#ffe79560');g.addColorStop(1,'#ffedaf00')
    c.fillStyle=g
    for(let l=1;l<=8;l++){
      const span=reach*(.028+l*.016)
      c.globalAlpha=.135
      c.beginPath();c.moveTo(0,-2);c.lineTo(reach,-span);c.lineTo(reach,span);c.lineTo(0,2);c.fill()
    }
    c.restore()
  }
  c.restore()
  glow(p,x,y,H*.079,'#ffaf27',.85);flare(p,x,y,H*.018,paper)
  for(let j=0;j<4;j++){
    const k=Math.max(4,Math.min(w,h)*.018)*(1+j*.1),wing=k*(.42+.31*Math.sin(t*3+j))
    const X=x+(j%2?1:-1)*Math.min(w*.34,H*.32)*(.54+j*.12+.05*Math.sin(t*.51+j))
    const Y=y+H*(.11+.034*Math.cos(j*2+t*.72))
    p.line([X-k,Y-wing,X-k*.55,Y-wing*.9,X,Y,X+k*.55,Y-wing*.9,X+k,Y-wing],paper,1.7)
  }
  return {x,y,wide}
}
