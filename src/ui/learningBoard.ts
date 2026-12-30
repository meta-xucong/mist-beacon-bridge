import {blankSlate,cuboid,perGroup,type Kit,type Sketch} from '../domain/manipulatives.ts'
import type {Frame} from './model.ts'
import {type Paint,white,paper,gold,mint} from './paint.ts'
import {tablet} from './atelier.ts'

function block(p:Paint,cx:number,cy:number,size:number){
  const n=size*.78,x=cx-size/2,y=cy+size/2-n,d=size-n
  p.line([x,y,x+d,y-d,x+size,y-d,x+n,y],paper,1,true)
  p.line([x+n,y,x+size,y-d,x+size,y+n-d,x+n,y+n],'#b95526',1,true)
  p.box(x,y,n,n,n*.12,p.grad(y,n,'#ffe490','#f18b35'),'#ffedaf',1)
  if(size>19){
    p.box(x+n*.15,y+n*.15,n*.7,n*.7,n*.08,'#ffa33e','#ffe0a1')
    p.star(x+n*.5,y+n*.5,n*.24,paper)
  }
}
function cubes(p:Paint,u:Frame,s:Sketch,x:number,y:number,w:number,h:number){
  const step=Math.min(57,Math.floor(h/4),Math.floor((w-88)/4)),size=4*step
  const side=Math.min(134,w-size-9),left=x+(w-side-size-9)/2,top=y+(h-size)/2,right=left+size+9
  const shape=cuboid(s.cells),drag=u.blockDrag
  const xs=s.cells.map(i=>i%4),ys=s.cells.map(i=>Math.floor(i/4))
  const between=(n:number,v:number[])=>Math.min(...v)<=n&&n<=Math.max(...v)
  p.box(left-2,top-2,size+4,size+4,12,'#071d31',shape?mint:'#347996',2)
  for(let i=0;i<16;i++){
    const col=i%4,row=Math.floor(i/4),bx=left+col*step,by=top+row*step
    const full=s.cells.includes(i),id='pad-cell-'+i
    const light=id===p.hover||p.pressed===id,place=full?'收回':s.cells.length===4?'移动最后一块':'放一块'
    const dy=p.button(id,place+'，第'+(row+1)+'行第'+(col+1)+'格',bx,by,step,step)
    p.box(bx+2,by+2,step-4,step-4,7,light?'#206779':'#10314a',light?mint:'#27516a')
    if(full&&drag?.from!==i)block(p,bx+step/2,by+step/2+dy,step*.89)
    else if(!drag&&!shape&&s.cells.length===4&&between(col,xs)&&between(row,ys)){
      const d=step*.21
      p.box(bx+d,by+d,step-2*d,step-2*d,4,'#512f32','#ffae80',1.4)
      p.text('＋',bx+step/2,by+step/2,17,'#ffcf99')
    }
    else if(light||!s.cells.length&&i===0)p.text('＋',bx+step/2,by+step/2,19,mint)
    else p.circle(bx+step/2,by+step/2,2,'#518296')
  }
  const n=4-s.cells.length,th=Math.max(46,Math.min(74,size*.35))
  const dy=p.button(n?'pad-tray':'pad-turn',n?'放一块，还剩'+n+'块':'转动积木',right,top,side,th)
  tablet(p,right,top+dy,side,th,n?'#176580':'#134357','#0a2c42',n?mint:'#417a89')
  const c=right+side/2
  if(n){
    const b=Math.min(22,(side-9)/4)
    for(let j=0;j<n;j++)block(p,c+(j-(n-1)/2)*b,top+th*.31+dy,b*.91)
    p.text('← 拖一块',c,top+th*.73+dy,15,paper)
  }else{
    p.icon('reset',c-26,top+th*.5+dy,23,mint)
    p.text(s.again?'一样':'转转',c+12,top+th*.5+dy,15,s.again?gold:paper)
  }
  const base=top+size-46,mid=(top+th+base)/2
  if(!s.album.length){
    p.box(right+4,mid-14,side-8,28,7,'#0d2b43','#416078')
    p.text('我的拼图',c,mid,14,'#abe0e5')
  }
  else for(const [i,name] of s.album.entries()){
    const b=Math.min(15,(side-12)/6,(base-top-th-8)/2)
    const bar=name==='bar'
    const cx=c+(s.album.length===1?0:(i===0?-1:1)*(bar?1.3:2.15)*b)
    for(let k=0;k<4;k++)block(p,cx+(bar?k-1.5:k%2-.5)*b,mid+(bar?0:Math.floor(k/2)-.5)*b,b*.92)
    if(s.again&&name===shape)p.line([cx-(bar?2:1)*b,mid+b+3,cx+(bar?2:1)*b,mid+b+3],gold)
  }
  p.pill('pad-clear','重新摆',right,base,side,46,false,15,!s.cells.length)
  if(drag)block(p,drag.x,drag.y-step*.45,step*.86)
}

// Bundles of ten and single counters show exactly the objects the player moved.
// The board never reads the answer or fills a response for the player.
function share(p:Paint,u:Frame,s:Sketch,kit:Extract<Kit,{type:'share'}>,x:number,y:number,w:number,h:number){
  const big=kit.total>99,count=perGroup(s),left=kit.total-count*kit.groups
  w=Math.min(w,445)
  const unit=(w+4)/kit.groups,bottom=y+h-48,shelf=bottom-y-6
  const band=Math.min(61,shelf*.41)
  p.box(x,y,w,band,11,'#0a2439','#4c8498')
  p.text('还剩',x+24,y+band/2,15,paper)
  const ten=(cx:number,cy:number,size:number)=>{
    p.box(cx-size/2,cy-size*.46,size,size*.92,3,p.grad(cy-size/2,size,'#ffea95','#ef9d47'),'#ffefc0')
    p.text('10',cx,cy-1,Math.min(13,size*.78),'#5d310d')
  }
  const counter=(cx:number,cy:number,size:number)=>{
    p.circle(cx,cy,size*.39,big?'#fc7356':'#ffd473',big?'#ffbb79':paper)
    p.circle(cx-size*.11,cy-size*.13,size*.1,white)
    if(big)p.line([cx-size*.2,cy-size*.56,cx,cy-size*.33,cx+size*.26,cy-size*.56,cx,cy-size*.48],mint,1.3)
    else if(size>=10){
      for(const i of [-1,1])p.circle(cx+i*size*.14,cy,size*.06,'#835129')
      p.line([cx-1,cy+2,cx+1,cy+2],'#ab5624',1)
    }
  }
  const counters=(amount:number,cx:number,cy:number,width:number,height:number,stock=false)=>{
    const tens=big?Math.floor(amount/10):0,ones=amount-tens*10
    const cols=stock?(big?8:12):big&&ones>4?3:2
    const rows=stock?2:big?3:2
    const rack=stock?Math.min(18,width*.56/7,height/2):Math.min(width/2,height*.35,21)
    if(tens){
      const across=stock?7:2
      for(let j=0;j<tens;j++){
        const dx=(j%across-(Math.min(tens,across)-1)/2)*rack
        const dy=stock?(Math.floor(j/across)-(Math.ceil(tens/across)-1)/2)*rack:-height*.34
        ten(cx+(stock?-width*.22:0)+dx,cy+dy,rack*.86)
      }
    }
    const size=Math.min(15,width*(stock&&tens?.39:1)/cols,height*(tens&&!stock?.64:1)/rows)
    const ox=cx-(Math.min(cols,ones)-1)*size*.5
    for(let j=0;j<ones;j++){
      const a=ox+j%cols*size+(stock&&tens?width*.29:0)
      const b=cy+(Math.floor(j/cols)-(Math.ceil(ones/cols)-1)/2)*size
      counter(a,b+(tens&&!stock?height*.17:0),size)
    }
  }
  counters(left,x+44+(w-50)/2,y+band/2,w-53,band-7,true)
  const top=y+band+7,bh=shelf-band-7
  const flight=u.slide?.id.startsWith('pad-')&&!u.reduced?Math.max(0,Math.min(1,(Date.now()-u.slide.start)/170)):1
  for(let j=0;j<kit.groups;j++){
    const l=x+j*unit
    p.box(l,top,unit-4,bh,9,p.grad(top,bh,'#0c2e46','#195874'),count?mint:'#558b9d')
    p.line([l+4,top+4,l+unit-8,top+4],mint,3)
    const dst=l+unit/2-2
    const settled=count-(flight<1?s.bundles.at(-1)??0:0)
    if(settled)counters(settled,dst,top+bh*.52,unit-10,bh*.9)
    else if(!count)p.text('↓',dst,top+bh/2,20,mint)
    if(flight<1){
      const k=1-(1-flight)**2,origin=x+w/2
      const cx=origin+(dst-origin)*k,cy=y+band*.75+(band*.25+bh*.53)*k
      if(u.slide?.id==='pad-ten')ten(cx,cy,17)
      else counter(cx,cy,16)
    }
  }
  const actions=big?3:2,t=(w+6)/actions
  p.pill('pad-undo','↶ 撤回',x,bottom,t-6,48,false,15,!count)
  if(big)p.pill('pad-ten','每份 +10',x+t,bottom,t-6,48,false,15,left<10*kit.groups)
  p.pill('pad-unit','每份 +1',x+(actions-1)*t,bottom,t-6,48,false,16,left<kit.groups)
}
export function learningBoard(p:Paint,u:Frame,kit:Kit,title:string,help:string,x:number,y:number,w:number,h:number,paragraph:typeof import('./quiz.ts').paragraph){
  const s=u.sketch??blankSlate(),c=x+w/2
  const band=help?Math.min(82,h-148):Math.min(55,h-162)
  const head=help?Math.min(39,band*.54):band
  if(kit.type==='blocks'){
    p.text('4 块能拼几种长方体？',c,y+head*.26,Math.min(20,head*.49),white)
    p.text('转个方向，算同一种',c,y+head*.76,Math.min(16,head*.45),paper)
  }else paragraph(p,title,c,y+head/2,w,head,white,18)
  if(help)paragraph(p,help,c,y+(band+head)/2,w,band-head,gold,15)
  if(kit.type==='blocks')cubes(p,u,s,x,y+band+3,w,h-band-5)
  else share(p,u,s,kit,x+Math.max(0,w-445)/2,y+band+3,w,h-band-5)
}
