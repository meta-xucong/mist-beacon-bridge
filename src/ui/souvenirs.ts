import {type Paint,ink,paper,gold,mint} from './paint.ts'
import type {Frame} from './model.ts'
import {panel} from './atelier.ts'
import {objectArt,rim} from './harborArt.ts'
import {glow,stream,spray,islandLight} from './shine.ts'
import {mark,marks,emptyMark} from './locks.ts'
import {crown} from './keepsakes.ts'
import {adorn} from './discovery.ts'
import {harborBadge,helped} from './harborLife.ts'

// Reserve the sky for the four islands. Each row is centred on its own,
// including the incomplete row of a collection that is still growing.
export function seating(n:number,w:number,h:number){
  const rows=n>4?2:1,cols=Math.max(1,Math.ceil(n/rows))
  const size=Math.min(w*.96/cols,h*(rows>1?.31:.53))
  return Array.from({length:n},(_,i)=>{
    const row=Math.floor(i/cols),count=Math.min(cols,n-row*cols)
    const stride=Math.min(size*1.08,w/count)
    const back=h*.602,front=back+Math.max(size*1.03,Math.min(h*.31,size*1.14))
    return {x:w*.5+(i%cols-(count-1)/2)*stride,y:rows===1?h*.824:row?front:back,size}
  })
}

function exposure(p:Paint,u:Frame,x:number,y:number,w:number,h:number){
  const m=u.model,ctx=p.c
  ctx.save()
  ctx.translate(x,y)
  ctx.beginPath();ctx.rect(0,0,w,h);ctx.clip()
  const k=Math.max(w/1.5,h)
  ctx.drawImage(p.images.afterglow,(w-k*1.5)*.5,(h-k)*.47,k*1.5,k)
  const n=Math.floor(m.total/6),elapsed=!u.woven||u.reduced?5:Math.max(0,(Date.now()-(u.demoAt??0))/420)
  const at=(j:number)=>w*(.5+.22*(j-(n-1)*.5)),cy=Math.min(40,h*.15)
  const weave=u.woven&&m.allCleared
  for(let j=0;j<n;j++){
    const X=at(j),q=elapsed-j
    if(weave&&j<n-1){
      const travel=Math.max(0,Math.min(1,q))
      const dest=X+(at(j+1)-X)*travel
      p.line([X,cy,dest,cy],'#603b3ebf',6)
      p.line([X,cy,dest,cy],'#ffe4a6',2.6)
      // Four islands of six stops each. The reduced-motion still is identical to the final frame.
      if(travel>.5)p.star((X+at(j+1))*.5,cy,6,'#fffaac')
      if(q>=0&&q<1)stream(p,X,cy,at(j+1),cy,q,0,gold,3)
    }
    if(u.woven&&q>=0&&q<1) spray(p,X,cy,29,q,islandLight[j],9)
    if(weave&&q>=0){
      glow(p,X,cy,29,gold,.64)
      p.circle(X,cy,18,'#79512b',gold,1.6)
    }
    p.circle(X,cy,15,'#12354d',gold,1.6)
    mark(p,marks[j],X,cy,10,gold)
    if(u.woven&&q>=0&&q<1)glow(p,X,cy,19,gold,.53)
  }
  seating(m.roster.length,w,h).forEach(({x,y,size},i)=>{
    const a=m.roster[i]
    ctx.save();ctx.translate(x,y-2);ctx.scale(1,.139)
    p.circle(0,0,size*.42,'#34192666');ctx.restore()
    p.sprite(a.index===1?4:a.index,x,y,size)
    adorn(p,u,a.id,x,y,size)
    if((a.id==='F05'||a.id==='F08')&&helped(m,a.id))harborBadge(p,a.id,x+size*.3,y-12)
    if(a.id==='F04'&&m.pets.crown==='worn')crown(p,x,y,size)
  })
  ctx.restore()
  p.box(x,y,w,h,3,'transparent','#fac87e',2)
  if(!u.reduced&&u.photoAt!==undefined)rim(p,x,y,w,h,Math.max(0,(Date.now()-u.photoAt)/1000))
}

export function souvenirs(p:Paint,u:Frame,w:number,h:number){
  const m=u.model,photo=u.panel==='photo',side=w>h*1.38||h<530
  const W=Math.min(w-12,side?1050:516),H=Math.min(h-12,side?508:604)
  const L=(w-W)/2,T=(h-H)/2,d=side?W*.535:0
  const x=L+18+d,B=W-d-36,c=x+B/2,last=T+H-67
  panel(p,L,T,W,H)
  const title=photo?(m.roster.length===10?'十家族归港合影':'港口留影'):'我的收藏'
  p.heading=title
  p.text(title,c,T+34,22,paper,'center',B-32)
  if(photo){
    const total=Object.values(m.fleet).reduce((n,v)=>n+v,0)
    const forms=m.roster.reduce((n,a)=>n+a.form,0)
    const shotH=side?H-36:H-(m.allCleared?244:191)
    exposure(p,u,L+18,T+(side?18:65),side?d-18:W-36,shotH)
    const stats=side?T+H*(m.allCleared?.398:.5):T+shotH+96
    const counts=[['family',m.roster.length+'/10'],['star',forms+'/30']]
    if(total)counts.push(['ship','× '+total])
    for(const [i,[icon,txt]] of counts.entries()){
      const X=c+(i-(counts.length-1)*.5)*Math.min(126,B*.34)
      if(i===1)p.star(X-25,stats,10,gold)
      else p.icon(icon,X-25,stats,21,mint)
      p.text(txt,X+11,stats,15,paper)
    }
    p.heading+='，伙伴 '+m.roster.length+'，形态 '+forms+'，归航小船 '+total
    if(m.allCleared)p.pill('weave',u.woven?(u.reduced?'收起星路':'再织一次'):'织星路',x,last-56,B,48,false,16)
    const gap=m.canReplay?Math.floor(B*.42)+6:0
    p.pill('closePhoto','收好合影',x,last,B-gap,50,true,17)
    if(m.canReplay)p.pill('newLap',u.trial||u.cloud?'从头开始':m.lap<(u.furthest??1)?'继续下一轮':'再玩一遍',x+B-gap+6,last,gap-6,50,false,15)
    return
  }

  // One shelf per save. An empty socket shows where the next island medal goes.
  const cy=side?T+H*.42:T+(H-300)*.53+15,C=side?L+d*.5:c
  const r=side?Math.min(142,H*.31):Math.min(102,(H-260)*.38)
  objectArt(p,'album',C,cy,r)
  const n=Math.floor(m.total/6),width=side?d-46:B
  const medal=Math.min(side?104:78,width*.225,r*.8),row=cy+r*.53+medal*.51
  for(let i=0;i<4;i++){
    const X=C+(i-1.5)*Math.min(side?115:89,width*.25)
    if(i<n)p.sprite(i?39+i:15,X,row+medal*.5,medal)
    else{
      p.circle(X,row,medal*.36,'#082439','#547887',1.4)
      emptyMark(p,i,X,row,medal*.214)
    }
  }
  p.heading+='，已获 '+n+' 枚通关勋章，灯贝 '+m.shells+'，信物 '+m.earned.length
  const stats=side?T+(H-144)*.5:last-165
  objectArt(p,'shell',c-85,stats,23)
  p.text(String(m.shells),c-52,stats,17,gold)
  p.text('信物  '+m.earned.length,c+51,stats,16,mint)
  const wardrobe=(u.trial||u.cloud)&&m.total>=6&&m.screen==='map'&&!m.suspended
  const photoW=wardrobe?Math.floor((B-6)*.57):B
  p.pill('go-photo','合影   '+m.roster.length+'/10',x,last-117,photoW,50,true,18)
  if(wardrobe)p.pill('shop','船饰',x+photoW+6,last-117,B-photoW-6,50,false,17)
  const span=(B-12)/3
  p.pill('records','战绩',x,last-59,span,48,false,16)
  p.pill('journal','手帐',x+span+6,last-59,span,48,false,16)
  p.pill('ending','回看点灯',x+2*span+12,last-59,span,48,false,15,!m.all||!!m.locked||!!m.suspended||m.screen!=='map')
  p.pill('back','返回',x,last,B,48,false,16)
}
