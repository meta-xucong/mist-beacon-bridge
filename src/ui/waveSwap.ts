import {meeting,guides} from '../domain/guides.ts'
import {weaveGoal,woven,affinity,board,codeOf,previewRun,familyId,fire,goal,isBossPort,pearlAt,pearlGoal,stars,surge,pilotAllowed,changeWatch,type Crossing,type SeaBoard} from '../domain/homeward.ts'
import {artPart,panel} from './atelier.ts'
import {person,type Frame} from './model.ts'
import {type Paint,gold,mint,paper} from './paint.ts'
import {crystal,pearl} from './tideFeedback.ts'
import {relic} from './tideArt.ts'
import {crestWave} from './rigging.ts'
import {forecast,relayOptions,example} from './portGuide.ts'

export type TestCast={f:number;j:number;tool:number}
export type Comparison={selected:0|1;hands:number[];helm?:Crossing['helm'];rev:number;log:string;before:SeaBoard;choices:TestCast[];next:(number|undefined)[];review:boolean}

// The two branches share an immutable prefix. Normal attacks only for the
// hypothetical follow-up. No saved moves or achievements in either branch.
export function branch(a:Comparison,index:number){
  const {before:b,choices}=a,{f,j,tool}=choices[index]
  const first=fire(b,f,j,tool),k=a.next[index],other=choices[1-index].f
  // Replay only the past of this branch. A review can compare two
  // different strikes by one captain, who may now have to give up the helm.
  const prefix=a.log.slice(0,3*b.step)
  const run={aid:0,helm:a.helm,log:prefix+f+j+'0'}
  const guest=meeting(first)&&first.charter==='local'
  const candidates=guest?guides(b.i):a.hands
  const allowed=(n:number)=>candidates.includes(n)&&pilotAllowed(first,run,n)&&
    !(changeWatch(first,run)&&n===first.previous)
  const mate=first.end?undefined:allowed(other)?other:candidates.find(allowed)
  const follow=mate!==undefined&&k!==undefined&&!!first.left[k]?k:undefined
  const after=mate===undefined||follow===undefined?first:fire(first,mate,follow,0)
  return {f,j,tool,first,mate,follow,after}
}
export function compareWave(u:Frame,rev:number,id:string):Comparison|undefined{
  const m=u.model,i=Number(u.focus),lead=Math.floor(u.tab/10),tool=u.tab%10
  if(u.challenge||isBossPort(i)||u.duo||u.tideReview||u.sealLesson)return
  const crew=m.roster.map(p=>codeOf(p.id))
  const run=previewRun(m.homeward,i,crew),b=board(i,run)
  if(!b||b.edition!==33||crew.length<2||!crew.includes(lead))return
  if(id==='compareTurn'&&b.won&&stars(b)<3){
    const r=example(i,run,m.total,b.hearts<3?1:2,crew)
    if(!r?.alternative)return
    const to=(x:typeof r.actual)=>({f:x.f,j:x.target,tool:x.tool})
    return {rev,selected:0,helm:run.helm,hands:crew,log:run.log,before:r.before,choices:[to(r.actual),to(r.alternative)],next:[],review:true}
  }
  if(b.end||tool>4||tool&&b.spent)return
  const alt=relayOptions(b,lead,tool,crew.filter(n=>pilotAllowed(b,run,n))).find(r=>'weigh-'+r.id===id)
  if(!alt)return
  return {rev,selected:1,helm:run.helm??(crew.length>=3?3:2),hands:crew,log:run.log,before:b,choices:[{f:lead,j:alt.j,tool},{f:alt.f,j:alt.j,tool}],next:[],review:false}
}
// Both first moves stay visible. Only the chosen branch owns the rehearsal
// board and the real launch button. The second move is never auto-played.
export function waveTable(p:Paint,u:Frame,w:number,h:number){
  const r=u.waveSwap!,b=r.before,wide=w>=580&&h<555
  const W=Math.min(w-12,wide?832:448),H=Math.min(h-10,wide?364:510),L=(w-W)/2,T=(h-H)/2
  const pet=(f:number)=>u.model.roster.find(q=>q.id===familyId(f))??person(familyId(f))
  const title=r.review?'回看 · 第 '+(b.step+1)+' 招':'选第一招'
  const index=r.selected,active=branch(r,index)
  const {first,mate,follow,after,f}=active
  p.heading=title
  panel(p,L,T,W,H)
  const mark=(x:number,y:number,n:number)=>{
    p.circle(x,y,11,n===1?gold:'#102d42',n===1?gold:mint,1.6)
    p.text(String(n),x,y,15,n===1?'#3b2a1c':mint)
  }
  if(!r.review)mark(L+24,T+27,1)
  p.text(title,L+42,T+27,18,gold,'left',W-140)
  p.pill('foldWave',r.review?'回战果':'返回',L+W-92,T+6,81,44,false,15)
  const gap=8,top=T+58,left=L+12,bottom=T+H-12
  const width=wide?Math.round((W-30)*.405):(W-24-gap)/2
  const height=wide?(bottom-top-gap)/2:Math.min(121,(H-216)*.45)
  for(const k of [0,1]){
    const move=k===index?active:branch(r,k),a=pet(move.f),same=index===k
    const aim=forecast(b,move.f,move.j,move.tool),end=move.first
    const x=left+(wide?0:k*(width+gap)),y=top+(wide?k*(height+gap):0)
    const remain=end.left[move.j],col=same?mint:'#9bb7c5'
    const name=(r.review?(k?'换招 · ':'原来 · '):'')+a.name
    const id='wavePick-'+k
    const Y=y+p.button(id,name+'，'+aim.label+(end.end?'，看战果':'，试下一招'),x,y,width,height,same)
    p.box(x,Y,width,height,14,same?'#10565c':'#102e46',col,same?2.5:1.3)
    if(same&&!r.review)p.box(x+9,Y+3,width-18,4,2,gold)
    const X=x+width*.5,cy=Y+height*.39
    const size=Math.min(67,height*.62,width*.38)
    p.sprite(a.index,x+size*.59+4,cy+size*.42,size)
    const dx=x+size+10
    p.text(name,dx,cy-14,15,same?gold:paper,'left',width-size-20)
    crystal(p,dx+10,cy+12,10,affinity(b,move.j))
    p.text(b.left[move.j]+'→'+remain,dx+26,cy+12,15,paper,'left',width-size-40)
    if(move.tool)relic(p,move.tool,x+size-3,cy+size*.28,19)
    const by=Y+height-18
    p.circle(x+17,by,10,'#072136',col,1.6)
    if(same)mark(x+17,by,1)
    if(end.hearts<b.hearts||end.ward||end.pearls>b.pearls){
      const harm=b.hearts-end.hearts
      if(harm>0){p.icon('heart',X-12,by,17,'#ff8095');p.text('−'+harm,X+7,by,14,paper)}
      if(end.ward)artPart(p,'shield',X+(harm>0?29:-9),by,20)
      if(end.pearls>b.pearls)pearl(p,x+width-21,by,10)
    }
    if(same){
      const tx=wide?x+width:X,ty=wide?Y+height/2:Y+height
      p.line(wide?[tx-2,ty-7,tx+7,ty,tx-2,ty+7]:[tx-7,ty-2,tx,ty+7,tx+7,ty-2],mint,1,true)
    }
  }
  const X=wide?left+width+14:left,Y=wide?top:top+height+14
  const span=L+W-12-X,mid=X+span/2,foot=bottom-51
  const end=after.won?'预计 '+stars(after)+'★':after.end?'退回':after.step+' / '+goal(b.i)+' 招'
  p.box(X,Y,span,foot-Y-7,14,'#082539','#437287',1.3)
  const next=mate===undefined?undefined:pet(mate),combo=follow!==undefined&&woven(b,first,after)
  if(next){
    // Paint dotted rails without requiring Canvas.setLineDash on mini apps.
    for(let k=0;k<span-20;k+=13)p.line([X+10+k,Y+1,X+Math.min(span-9,k+16),Y+1],mint,1.8)
    mark(X+18,Y+24,2)
    p.c.save();p.c.globalAlpha*=.73
    p.sprite(next.index,X+49,Y+43,39)
    p.c.restore()
    p.text('试接 · '+next.name,X+73,Y+24,15,mint,'left',span-166)
    if(follow!==undefined)p.pill('undoWave-'+index,'撤回',X+span-85,Y+2,79,44,false,14)
    else p.text(weaveGoal(b.i),X+span-16,Y+22,14,paper,'right',80)
  }else p.text(pet(f).name,mid,Y+22,16,gold)
  const cw=(span-12)/3,rh=foot-Y-99,ry=Y+51
  for(let k=0;k<3;k++){
    const cx=X+6+(k+.5)*cw,on=follow===k,alive=!!next&&first.left[k]>0
    const hot=alive&&surge(first)===k
    const dy=alive&&next&&mate!==undefined?p.button('testWave-'+index+'-'+k,next.name+'试'+['左','中','右'][k]+'，'+forecast(first,mate,k,0).label,cx-cw*.5+3,ry,cw-6,rh):0
    const cy=ry+rh*.5+dy
    p.box(cx-cw*.5+3,ry+dy,cw-6,rh,12,on?'#115866':'#0e324b',on?mint:alive?'#77abbc':'#315671',on?2.6:1.3)
    const before=first.left[k],remain=after.left[k]
    if(!before)p.line([cx-10,cy,cx+10,cy],'#67829c',3)
    else{
      const size=Math.min(21,(rh-22)*.39)
      crystal(p,cx,cy-10,size,affinity(first,k))
      if(alive&&first.pearls<pearlGoal(first)&&pearlAt(first)===k)pearl(p,cx+size,cy-19,8)
      if(hot)crestWave(p,cx-size,cy-7,28,p.time)
      p.text(before===remain?String(remain):before+' → '+remain,cx,cy+rh*.29,15,on?mint:paper)
      if(on)for(let dy=3;dy<rh-3;dy+=9){
        for(const d of [-1,1]){
          const xx=cx+d*(cw/2-7)
          p.line([xx,ry+dy,xx,ry+dy+4],mint,1.7)
        }
      }
    }
  }
  const by=foot-28
  // Solid resources reflect the committed board only. A hollow echo belongs
  // to the rehearsal, including a possible second shot that is not submitted.
  for(let k=0;k<3;k++){
    const x0=X+15+k*16
    p.icon('heart',x0,by,15,b.hearts>k?'#fa7093':'#456585')
    if(b.hearts>k&&after.hearts<=k)p.line([x0-7,by+7,x0+7,by-7],paper,1.7)
    if(after.hearts>k&&b.hearts<=k)p.text('+',x0,by,14,mint)
  }
  if(b.ward||after.ward){
    p.c.save();if(!b.ward)p.c.globalAlpha*=.52
    artPart(p,'shield',X+66,by,18);p.c.restore()
    if(!after.ward)p.line([X+58,by+9,X+74,by-9],paper,1.8)
  }
  if(pearlGoal(b)>0){
    const gem=mid-26,gain=after.pearls-b.pearls
    pearl(p,gem,by,10,b.pearls>0)
    p.text(b.pearls+'/'+pearlGoal(b),gem+14,by,14,paper,'left',27)
    if(gain){
      p.circle(gem+53,by,11,'#133347',mint,1.3)
      p.text('+'+gain,gem+53,by,13,mint)
    }
  }
  p.text(end,X+span-10,by,14,after.won?gold:paper,'right',Math.min(span*.27,span/2-51))
  p.heading+='。'+pet(f).name+'先手，试算'+end
  if(!r.review){
    const id='takeWave-'+index+'-'+b.step
    const label=pet(f).name+(follow===undefined?'出击':' · 只出首招')
    p.pill(id,label,X,foot,span,50,true,17)
    const iconX=mid-label.length*8.5-24
    p.sprite(pet(f).index,iconX,foot+43,38)
    p.circle(iconX-15,foot+14,10,'#5d3b10')
    p.text('1',iconX-15,foot+14,14,gold)
  }else p.text(combo?'接力 · '+weaveGoal(b.i):'回看',mid,foot+25,16,mint)
}
