import type {Paint} from './paint.ts'

// Atlas coordinates are in the original pixels. Keep the deck strip and hollow ring
// separate so a moving joint never carries water, sky or another piece with it.
const objects={
  tower:['foundry',209,6,210,612],lamp:['foundry',764,22,352,575],
  ring:['foundry',62,673,496,545],boat:['foundry',632,643,614,565],
  board:['dockyard',5,80,1244,111],cord:['dockyard',16,273,1222,88],
  wheel:['dockyard',32,465,295,296],house:['dockyard',379,365,472,440],
  bell:['dockyard',901,413,300,381],anchor:['dockyard',23,826,337,415],
  shield:['dockyard',432,818,337,420],fire:['dockyard',828,831,396,370],
  beacon:['charms',102,0,241,425],leaf:['charms',421,84,412,306],bubble:['charms',872,55,327,331],
  moon:['charms',41,436,350,368],sun:['charms',418,412,412,399],star:['charms',836,411,400,393],
  bridge:['charms',8,897,423,267],flame:['charms',470,812,289,436],chest:['charms',823,854,423,327],
  veil:['vapour',2,70,1250,493],bank:['vapour',2,694,1250,512]
} as const
export function artPart(p:Paint,id:keyof typeof objects,x:number,y:number,w:number,h?:number){
  const [map,sx,sy,sw,sh]=objects[id],height=h??w*sh/sw
  p.c.drawImage(p.images[map],sx,sy,sw,sh,x-w/2,y-height/2,w,height)
}

// Preserve the four fan shells, compass rose and bottom scallop. Stretch only
// the straight runs of the bezel. Draw a small overlap inside, never outside.
function slices(p:Paint,sx:number[],sy:number[],dx:number[],dy:number[]){
  for(let r=1;r<sy.length;r++)for(let i=1;i<sx.length;i++){
    const w=dx[i]-dx[i-1],h=dy[r]-dy[r-1]
    if(w>0&&h>0)p.c.drawImage(p.images.enamel,sx[i-1],sy[r-1],sx[i]-sx[i-1],sy[r]-sy[r-1],
      dx[i-1],dy[r-1],w+(i<sx.length-1?.45:0),h+(r<sy.length-1?.45:0))
  }
}
export function panel(p:Paint,x:number,y:number,w:number,h:number){
  const z=Math.min(.206,w/1950,h<311?.127:h/1120),a=231*z,b=201*z,d=203*z,m=x+w/2
  p.box(x+2,y+9,w-4,h-5,Math.min(25,a*.62),'#00101e8c')
  slices(p,[14,245,312,714,779,1010],[15,218,873,1025],
    [x,x+a,m-b,m+b,x+w-a,x+w],[y,y+d,y+h-z*152,y+h])
}
export function deckSkin(p:Paint,x:number,y:number,w:number,h:number){
  const c=p.c,m=x+w/2,b=Math.min(69,w*.165)
  c.drawImage(p.images.enamel,150,218,720,651,x,y,w,h)
  p.box(x,y,w,h,0,p.grad(y,h,'#2272836b','#112a4300','#000f2080'))
  slices(p,[248,311,713,779],[15,122],[x,m-b,m+b,x+w],[y-7,y+12])
}
// Smaller plates share the marine lacquer, leaving more room for the label.
export function tablet(p:Paint,x:number,y:number,w:number,h:number,from:string,to:string,edge:string,active=false,off=false){
  const c=p.c,r=Math.min(w*.11,h*.19,13)
  p.box(x,y+3,w,h,r,'#000f21cc')
  p.box(x,y,w,h,r,p.grad(y,h,from,to),edge,active?2.3:1.35)
  c.save();c.clip()
  c.globalAlpha*=off?.62:.31
  c.drawImage(p.images.enamel,88,230,840,605,x,y,w,h)
  c.restore()
  p.box(x+3,y+3,w-6,h-6,r-2,'transparent',off?'#55839540':active?'#ffe1879c':'#b8f4ec46',1)
  if(!off){
    p.line([x+r,y+1.1,x+w-r,y+1.1],active?'#fff4b6':'#d1ffff8c',1.15)
    if(h>=72&&w>=86)for(const dx of [x+9,x+w-9]){
      p.star(dx,y+9,3.2,active?'#fffbc1':edge)
      p.star(dx,y+h-9,3.2,active?'#fffbc1':edge)
    }
  }
}
export function keySkin(p:Paint,x:number,y:number,w:number,h:number,primary:boolean,hover=false,disabled=false){
  if(disabled||!primary&&w<200){
    tablet(p,x,y,w,h,disabled?'#29445a':hover?'#22767a':'#196275','#09283d',disabled?'#466176':hover?'#fcd884':'#72b8bb',hover&&!disabled,disabled)
    return
  }
  const a=Math.min(w*.128,h*.72,51),s=primary?1087:1315
  const cap=Math.min(h*.43,a*.51)
  const c=p.c
  c.save()
  if(!primary)c.globalAlpha*=.87
  p.box(x+4,y+4,w-8,h-1,Math.min(18,a*.67),'#001126d9')
  slices(p,[17,158,866,1007],[s,s+65,s+104,s+170],[x,x+a,x+w-a,x+w],[y,y+cap,y+h-cap,y+h])
  c.restore()
  if(hover)p.box(x+6,y+4,w-12,h-8,Math.min(14,h/4),'#fff3b828','#ffe5a0',1.7)
  if(primary&&p.time&&w>=132){
    const t=(p.time*.55)%1
    p.star(x+16+(w-32)*t,y+2,6*Math.sin(t*Math.PI),'#fffadd')
  }
}
export function medallion(p:Paint,x:number,y:number,r:number,active=false){
  p.circle(x,y+2,r+1,'#03152998')
  p.circle(x,y,r+1,p.grad(y-r,r*2,'#fff8c7','#d09c4f','#74502e','#f2bf69'))
  p.circle(x,y,r-1,p.grad(y-r,r*2,active?'#2f8299':'#16495c','#061d37'))
  p.circle(x,y,r-3,'transparent','#beece957',1)
}
