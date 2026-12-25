import {corona,glow} from './shine.ts'
import {crest} from './keepsakes.ts'
import {course} from '../domain/crossing.ts'
import {mark} from './locks.ts'
import {Paint,ink,white,paper,gold,mint} from './paint.ts'
import type {Frame} from './model.ts'

type Model=Frame['model']

function slots(m:Model,pattern:string,route:string){
  const rows=Object.values(m.results).filter(r=>r.edition===13&&r.pattern===pattern&&r.route===route)
  return {best:rows.find(r=>!r.aid),help:rows.find(r=>r.aid)}
}
function waves(p:Paint,x:number,y:number,b:boolean,size:number){
  for(let i=0;i<3;i++){
    const high=i===(b?1:2),X=x+(i-1)*size*2,H=y-(high?1.9:.72)*size
    p.line([X-size,y,X,H,X+size,H+1,X+size*.6,H+3,X+size,y],high?'#ff9a64':'#47bddc',0,true)
    p.line([X-size,y,X,H,X+size,H+1],white,1.6)
  }
}
function lamp(p:Paint,x:number,y:number,on:boolean,star:boolean){
  const col=on?gold:'#68869b'
  if(star){p.star(x,y,13,col);return}
  p.line([x-7,y+10,x-4,y-7,x+4,y-7,x+7,y+10],col,0,true)
  p.box(x-6,y-7,12,7,2,on?paper:ink,col,2)
  p.line([x-7,y-9,x,y-14,x+7,y-9],col,0,true)
}
export function bridgeBadge(p:Paint,m:Model,x:number,y:number,t:number){
  const dy=p.button('go-regatta','吊桥重战与救援',x-40,y-24,80,48)
  y+=dy
  p.box(x-40,y-24,80,48,13,'#082e4c',gold,2)
  for(let j=0;j<2;j++){
    const yy=y-6+j*20
    waves(p,x-21,yy+4,!!j,4.2)
    const lit=(route:string)=>slots(m,j?'B':'A',route).best?.stable
    for(let i=0;i<3;i++)p.icon('ship',x+2+i*14,yy-2+Math.sin(t*2+i),13,lit(i?'escort':'fast')?gold:'#94bace')
  }
  if(m.lights===4){
    p.circle(x+27,y-14,13,ink,gold,1.5)
    mark(p,'月',x+27,y-14,10)
  }else p.icon('reset',x+35,y-19,16,white)
  for(const [j,id] of ['R1','T1'].entries())if(m.earned.includes(id))lamp(p,x-34+18*j,y+21,true,!!j)
}
export function raceAgain(p:Paint,x:number,y:number,w:number,h:number){
  const Y=y+p.button('raceAgain','再战吊桥',x,y,w,h)
  p.box(x,Y,w,h,13,p.grad(Y,h,'#207772','#0b495b'),mint,2)
  p.icon('ship',x+w*.26-8,Y+h/2+2,17,gold)
  p.icon('ship',x+w*.26+9,Y+h/2-3,21,paper)
  p.text('再战',x+w*.68,Y+h/2,17,white)
}
function race(p:Paint,u:Frame,w:number,h:number){
  const m=u.model,W=Math.min(440,w-20),x=w/2,l=x-W/2,y=(h-488)/2,B=(W-36)/2
  const full=m.lights===4,n=m.night?.count??0,C=full?100:130
  p.heading='吊桥重战'
  p.box(l,y,W,488,23,p.grad(y,488,'#165274','#09243e'),gold,2)
  p.text(p.heading,x-32,y+31,22,white)
  for(let i=0;i<4;i++)p.star(x+34+i*20,y+30,9,i<m.lights?gold:'#55788c')
  for(let j=0;j<4;j++){
    const escort=j%2,b=j>=2,pattern=b?'B':'A',route=escort?'escort':'fast'
    const {best,help}=slots(m,pattern,route),done=best?.stable
    const left=l+13+escort*(B+10),cx=left+B/2,top=y+60+Number(b)*(C+10)
    const title=escort?'护送':'抢渡'
    const yy=top+p.button('race-'+pattern+'-'+route,pattern+title+(done?' 已平稳到港':''),left,top,B,C,!m.eligible)
    p.box(left,yy+4,B,C,15,ink)
    p.box(left,yy,B,C,15,p.grad(yy,C,done?'#197b76':'#205879','#102f4c'),done?gold:'#81c4db',done?2.5:1.4)
    if(done)glow(p,left+B-17,yy+20,26,gold,.59)
    p.text(pattern,left+17,yy+21,18,mint)
    waves(p,cx-6,yy+28,b,8)
    p.icon(done?'check':'play',left+B-17,yy+20,18,done?gold:paper)
    for(let k=0;k<=escort;k++){
      const X=cx+(k-escort/2)*37
      p.icon('ship',X+(full?22:0),yy+52,full?26:32,done?gold:'#7397ae')
      if(!done)p.icon('ship',X,yy+52,24,'#154162')
    }
    p.text(title,full?cx-35:cx,yy+(full?51:82),17,paper)
    p.text(best?(best.stable?'':'救回 ')+best.moves+'招  ♥ '+best.hp+'/'+best.limit:'—',cx,yy+(full?74:101),13,gold,'center',B-6)
    if(help)p.text('援助 '+(help.stable?'★ ':'')+help.moves+'招  ♥ '+help.hp+'/'+help.limit,cx,yy+(full?90:118),12,mint,'center',B-4)
  }
  if(full){
    const k=course(n),target=k.target==='fast'?'抢渡':'护送'
    const yy=y+276+p.button('night','第'+(n+1)+'夜 '+target,l+13,y+276,W-26,60,!m.eligible)
    p.box(l+13,yy,W-26,60,15,p.grad(yy,60,'#604e9c','#282553'),gold,2)
    glow(p,l+39,yy+29,39,'#a1aeff',.83)
    mark(p,'月',l+39,yy+29,17)
    crest(p,l+51,yy+41,11,'lamp')
    if(n>=6)p.icon('check',l+57,yy+36,16,mint)
    p.text('夜航 '+(n+1),l+63,yy+19,17,paper,'left',81)
    const best=m.night?.best[k.slot]
    p.text(best?best.moves+'招  ♥ '+best.hp:target,l+63,yy+41,14,mint,'left',77)
    for(let i=0;i<6;i++){
      const X=x+11+i*(W*.42-26)/5,Y=yy+33+9*Math.cos(1.25*i)
      if(i===n%6)corona(p,X,Y,14,p.time,gold)
      if(i&&i<=n%6)p.line([X-(W*.42-26)/5,yy+33+9*Math.cos(1.25*(i-1)),X,Y],'#ffe28986',1.6)
      if(i===n%6)p.circle(X,Y,11,ink,gold,1.5)
      lamp(p,X,Y,i<Math.min(6,n),n>=6)
    }
    p.icon('play',l+W-29,yy+29,19,gold)
  }
  for(const [j,id] of ['R1','T1'].entries()){
    const q=m.quests.find(r=>r.id===id)!,left=l+13+j*(B+10)
    const yy=y+347+p.button('inspect-'+id,j?'星章挑战':'救援灯',left,y+347,B,57)
    p.box(left,yy,B,57,14,'#0d4054',q.done?gold:mint,1.5)
    lamp(p,left+21,yy+29,q.done,!!j)
    p.text(j?'星章':'救援',left+B/2,yy+29,17,paper)
    p.icon(q.lock?'lock':'go',left+B-19,yy+29,18,mint)
  }
  p.pill('back','回海图',l+13,y+421,B,50)
  p.pill(m.eligible?'records':'go-permit',m.eligible?'战绩':'练习范围',x+5,y+421,B,50)
}
function lineup(p:Paint,u:Frame,w:number,h:number){
  const m=u.model,incoming=m.roster.find(v=>v.id===u.focus)!
  const W=Math.min(438,w-18),x=w/2,l=x-W/2,y=(h-388)/2,B=(W-28)/3
  const atPort=!m.squad.some(v=>v.id===u.focus)
  p.heading=atPort?'谁回港？':'换位置'
  p.box(l,y,W,388,24,p.grad(y,388,'#1b5770','#0c2843'),gold,2)
  p.text(p.heading,x,y+30,23,white)
  p.circle(x,y+94,41,'#236068',gold,2)
  corona(p,x,y+90,47,p.time,gold)
  p.sprite(incoming.index,x,y+132,82)
  p.icon('swap',x,y+161,30,gold)
  m.squad.forEach((v,j)=>{
    const cx=x+(j-1)*B,same=v.id===u.focus
    const yy=y+189+p.button('replace-'+v.id,(atPort?'回港 ':'交换 ')+v.name,cx-B/2+3,y+189,B-6,115,same)
    p.box(cx-B/2+3,yy,B-6,115,15,same?'#1a364b':'#146766',same?'#557d93':mint,2)
    p.sprite(v.index,cx,yy+74,Math.min(B-9,76))
    if(!j)p.star(cx-B/2+18,yy+14,10,gold)
    if(!same)p.icon(atPort?'house':'swap',cx,yy+94,24,gold)
    else p.icon('check',cx,yy+94,19,mint)
  })
  p.pill('back','取消',l+20,y+322,W-40,49)
}
export function racingPanel(p:Paint,u:Frame,w:number,h:number){
  if(u.panel==='regatta')race(p,u,w,h)
  else if(u.panel==='lineup')lineup(p,u,w,h)
  else return false
  return true
}
