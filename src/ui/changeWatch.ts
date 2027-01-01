import {glintPath,piece} from './voyageArt.ts'
import {adrift} from './shoal.ts'
import {windEye,ray} from './seaFoes.ts'
import {horizon,stagePlan,cables} from './oceanStage.ts'
import {meeting,guides,waters,navigator} from '../domain/guides.ts'
import {surge,isBossPort,pearlAt,pilotAllowed,pilotTurn,current,changeWatch,familyId,codeOf,affinity,canLink,type Crossing,type SeaBoard} from '../domain/homeward.ts'
import {person,type Frame} from './model.ts'
import {type Paint,gold,mint,white,paper,ink} from './paint.ts'
import {panel,tablet,artPart} from './atelier.ts'
import {forecast,sailingChoices} from './portGuide.ts'
import {crystal,pearl} from './tideFeedback.ts'
import {glow,flare} from './shine.ts'
import {shelter} from './tideLesson.ts'
import {lifeRing} from './signalArt.ts'

// A continuation follows its target, even though it is first in the action
// list. Pin single-lane cards before fan attacks. The IDs and focus order of
// the rules stay independent from the presentation.
export function laneSlots(cards:readonly {j:number;hit:{damage:readonly number[]}}[]){
  const out=cards.map(()=>-1),free=[0,1,2]
  const items=cards.map(({j,hit},i)=>{
    const lanes=hit.damage.flatMap((n,k)=>n?[k]:[])
    return {i,j,focus:lanes.length===1?lanes[0]:j,lanes}
  })
  for(const item of items)if(item.lanes.length<=1&&free.includes(item.focus)){
    out[item.i]=item.focus;free.splice(free.indexOf(item.focus),1)
  }
  for(const {i,focus,lanes} of items)if(out[i]===-1){
    const at=free.includes(focus)?focus:free.find(k=>lanes.includes(k))??free[0]
    out[i]=at;free.splice(free.indexOf(at),1)
  }
  return out
}

export function wheelOptions(u:Frame,b:SeaBoard,r:Crossing){
  const line=current(b),h=u.waveHint,team=u.model.roster.map(q=>codeOf(q.id))
  const guest=r.charter==='local'&&meeting(b)
  if(guest||pilotTurn(b,r)){
    const resting=guest?guides(b.i):team.filter(f=>pilotAllowed(b,r,f)),used=new Set<number>()
    return b.left.flatMap((hp,j)=>{
      if(!hp||!resting.length)return []
      const [pick]=resting.map(f=>{
        const hit=forecast(b,f,j,0)
        const drafted=h?.i===b.i&&h.log===r.log&&h.j===j&&h.f===f
        const value=hit.hearts*30+hit.total*2+Number(hit.match)+Number(hit.release)*3-Number(used.has(f))*.5
        return {f,hit,value,drafted}
      }).sort((a,b)=>Number(b.drafted)-Number(a.drafted)||b.value-a.value)
      const {f,hit}=pick
      used.add(f)
      const name=hit.pearl?'捞珠':hit.release?'救船':hit.hearts>0?'回心':['打左边','打中间','打右边'][j]
      return [{id:[guest?'guest':'pilot',b.i,b.step,r.log,f,j].join('-'),f,j,tool:0,name,hit}]
    })
  }
  if(!line||!changeWatch(b,r))return []
  if(r.helm===1)return [line.hot,line.side].flatMap((j,k)=>j<0?[]:[{
    id:'skipper-'+b.step+'-'+k+'-'+j,f:b.previous,name:k?'侧击':'护船',j,tool:22+k,hit:forecast(b,b.previous,j,22+k)
  }])
  const cards=sailingChoices(b,b.previous,team,u.model.homeward,u.sailWish)
  if(h&&h.i===b.i&&h.log===r.log&&b.left[h.j]&&h.f!==b.previous&&team.includes(h.f)&&pilotAllowed(b,r,h.f)){
    const {f,j}=h
    return [{id:'continueWave-'+b.step+'-'+f+'-'+j,f,j,tool:0,name:'接棒',hit:forecast(b,f,j,0)},...cards]
  }
  return cards
}
export function guidingLights(p:Paint,u:Frame,b:SeaBoard,x:number,y:number,chosen:number,small:boolean){
  if(!b.charter||b.step)return
  const water=waters[b.i-5],local=b.charter==='local'
  const find=(f:number)=>u.model.roster.find(q=>q.id===familyId(f))
  const all=guides(b.i)
  const list=small&&all.length>2?[...all].sort((a,b)=>Number(chosen===b)-Number(chosen===a)||Number(!!find(b))-Number(!!find(a))).slice(0,2):all
  const size=small?32:37,pitch=small?46:48,L=(small?3:36)+pitch*list.length*.5
  const ready=navigator(b.i,chosen)
  p.box(x-L,y-size*.60,2*L,size*1.2,size*.54,'#041a37ed',ready?gold:'#69cde3',1.4)
  if(!small)artPart(p,water.icon,x-L+17,y,24)
  for(const [n,f] of list.entries()){
    const a=find(f),cx=x+pitch*(n-(list.length-1)*.5)
    if(a&&!local){
      const active=chosen===f
      const cy=y+p.button('helmFirst-'+b.i+'-'+f,water.name+'，'+a.name+'先手留盾',cx-pitch/2+1,y-22,pitch-2,44,active)
      if(active)glow(p,cx,cy,size*.83,gold,.55)
      p.circle(cx,cy,size*.49,'#163a56',active?gold:mint,active?2.5:1)
      p.sprite(a.index,cx,cy+size*.47,size)
      if(active)artPart(p,'shield',cx+size*.37,cy+size*.24,19)
    }else if(local){
      p.sprite(person(familyId(f)).index,cx,y+size*.26,size*.87)
      artPart(p,'boat',cx,y+size*.24,22)
    }else p.icon('lock',cx,y,17,'#98b0c2')
  }
  if(!small)artPart(p,local?'boat':ready?'shield':'wheel',x+L-17,y,23)
}
// Use the same lane order, cables, surge and hit forecast as the open sea.
// This layer is deliberately paint-only. Release still targets the original card.
function watchField(p:Paint,b:SeaBoard,w:number,h:number,a?:{hit:ReturnType<typeof forecast>,j:number}){
  const short=h<220,c=w/2,size=Math.min(1.46,w/313,h/244)
  const sail=h*.33,crystalY=h-(short?37:Math.min(84,h*.235))
  const plan={...stagePlan(w,h,false),width:w,end:h,c,side:0,sail,crystalY,size}
  const span=Math.min(w-14,543),xs=b.left.map((_,j)=>c+(j-1)*span/3)
  const hot=surge(b),q=a?.hit,gem=pearlAt(b)
  horizon(p,plan,b,h)
  cables(p,plan,b,xs,hot)
  if(!isBossPort(b.i))adrift(p,c,sail,86*size,b.left.filter(Boolean).length,b.i===2||b.i===7)
  else if(b.i===10&&b.edition!==22)windEye(p,c,sail,65*size,b.turn,!!b.wave)
  else ray(p,c,sail,72*size,!!b.wave,0,0)
  const hearts=b.hearts+(q?.hearts??0)
  p.box(c-45,5,90,27,13,'#051d39e8')
  for(let j=0;j<3;j++){
    const x=c+24*(j-1)
    p.icon('heart',x,19,19,j<hearts?j>=b.hearts?mint:'#ff7997':'#355471')
    if(j>=hearts&&j<b.hearts)p.line([x-8,26,x+8,11],'#ffad87',2.5)
  }
  if(q?.shields||b.ward)artPart(p,'shield',c+59,19,22)
  if(q?.shields&&q.shields<0)p.line([c+50,27,c+68,11],'#ffad87',2.6)
  for(const [j,n] of b.left.entries()){
    if(!n)continue
    const x=xs[j],y=crystalY,d=q?.damage[j]??0,left=Math.max(0,n-d)
    const r=Math.min(span*.086,32*size),focus=d||a?.j===j,col=a?.j===j?gold:mint
    p.c.save()
    if(a&&!focus)p.c.globalAlpha*=.36
    if(focus){
      const sx=c+(j-1)*23*size,sy=sail+21*size
      p.line([sx,sy,x,y-r],col,2.6)
      const beat=p.time?(p.time*1.28)%1:.72
      flare(p,sx+(x-sx)*beat,sy+(y-r-sy)*beat,4.6,paper)
      glow(p,x,y,r*1.84,col,.54)
    }
    p.circle(x,y,r+3,ink,focus?col:j===hot?'#ff9776':'#5e95b1',focus?2.8:1.6)
    crystal(p,x,y,r,affinity(b,j))
    if(j===gem)pearl(p,x+r*.72,y-r*.65,r*.54)
    if(q?.pearl&&a?.j===j)p.circle(x+r*.72,y-r*.65,r*.68,'transparent',mint,1.5)
    const width=Math.min(68,span*.26),gap=3,dx=(width+gap)/n
    const cy=y+r+11
    p.box(x-width/2-4,cy-7,width+8,14,6,ink)
    for(let k=0;k<n;k++)p.box(x-width/2+k*dx,cy-4,Math.max(2,dx-gap),8,2,k<left?paper:'#4d7088')
    if(d>0){
      // Read the forecast on the original cable, even before moving the hand.
      const Y=y-r-18
      p.box(x-30,Y-11,60,22,10,ink,col,1.3)
      p.text(String(n),x-18,Y,14,paper)
      p.icon('go',x,Y,13,col)
      p.text(String(left),x+18,Y,15,mint)
    }
    if(!left){
      p.circle(x,y,r*.84,'#062b3677',mint,1.4)
      p.line([x-r*.5,y+r*.5,x+r*.5,y-r*.5],paper,2.5)
    }
    p.c.restore()
  }
}

// The chart stays in the background. Paint only the active layer so the
// underlying skills never receive focus or dispatch a second cast.
export function watchScreen(p:Paint,u:Frame,w:number,h:number,b:SeaBoard){
  const m=u.model,i=b.i,run=m.homeward.ports[i]?.run
  if(!run?.helm||u.gated||u.tideReview||u.challenge||u.waveSwap||u.duo||u.sealLesson)return
  const pilot=pilotTurn(b,run),selected=Math.floor(u.tab/10)
  if(pilot?pilotAllowed(b,run,selected):!changeWatch(b,run)||b.previous!==selected)return
  const cards=wheelOptions(u,b,run)
  if(!cards.length)return
  const short=h<500,need=meeting(b),guest=need&&run.charter==='local',solo=run.helm===1&&!guest
  const crew=solo||guest?[]:m.roster.filter(x=>codeOf(x.id)!==b.previous&&pilotAllowed(b,run,codeOf(x.id)))
  const duo=!b.link&&!!m.skills.length&&crew.some(q=>canLink(b,codeOf(q.id)))
  const seats=[...crew,...duo?[undefined]:[]]
  const manual=seats.length>0&&u.helmRoster?.i===i&&u.helmRoster.log===run.log
  const split=w>=520&&h<520
  const W=split?Math.min(w-192,Math.max(318,w*.54),586):Math.min(w-14,480)
  const H=Math.min(h-12,manual&&!split?Math.max(180,Math.min(258,h-143)):(short?224:266)+(seats.length?62:0))
  const x=split?w-W-5:(w-W)/2,y=split?(h-H)/2:h-H-7,c=x+W/2
  const water=waters[i-5]
  const title=manual?'选伙伴':need?water.name+(guest?' · 借向导':' · 领航'):pilot?'谁接着开船':b.wave?'第二浪 · 换人':solo?'小星开船':'换谁开船'
  p.heading=title+'，剩'+b.hearts+'颗心'
  const over=u.pressed||u.hover
  const held=manual&&crew.find(q=>over==='bring-'+codeOf(q.id))
  const hot=surge(b),j=b.left[hot]?hot:b.left.findIndex(n=>n>0)
  const preview=held&&j>=0?{j,hit:forecast(b,codeOf(held.id),j,0)}:cards.find(a=>a.id===over)
  const fieldH=split?h:y-3
  if(fieldH>=129)watchField(p,b,split?x:w,fieldH,preview)
  else horizon(p,{...stagePlan(w,h,false),side:0,width:w,end:h,c:w/2,sail:h*.27},b,h)
  panel(p,x,y,W,H)
  const previous=m.roster.find(q=>q.id===familyId(b.previous))??person(familyId(b.previous))
  if(pilot){
    const first=m.roster.find(q=>q.id===familyId(+run.log[0]))!
    p.sprite(first.index,x+24,y+43,32)
    p.sprite(previous.index,x+48,y+46,33)
  }else p.sprite(previous.index,x+35,y+48,42)
  p.icon('go',x+(pilot?71:64),y+28,16,mint)
  artPart(p,need?water.icon:'wheel',x+90,y+28,30)
  const showLife=fieldH<129
  if(held&&j>=0){
    p.sprite(held.index,x+130,y+48,40)
    p.icon('go',x+161,y+29,16,mint)
    crystal(p,x+190,y+29,14,affinity(b,j))
  }else p.text(title,x+111,y+29,17,gold,'left',W-(showLife?221:177))
  if(showLife){
    p.icon('heart',x+W-97,y+29,19,'#ff759c')
    p.text(String(b.hearts),x+W-78,y+29,17,paper)
  }
  p.pill('back','‹',x+W-58,y+6,47,44,false,20)
  const top=y+58
  if(manual){
    const cols=5,rows=Math.ceil(seats.length/cols),cell=Math.min(96,(W-24)/Math.min(cols,seats.length))
    const pitch=Math.min(107,(H-72)/rows),cy=top+(H-70)/2
    for(const [idx,q] of seats.entries()){
      const row=Math.floor(idx/cols),count=Math.min(cols,seats.length-row*cols)
      const X=c+(idx%cols-(count-1)/2)*cell,line=cy+(row-rows/2)*pitch
      const Y=line+p.button(q?'bring-'+codeOf(q.id):'duo',q?q.name+'掌舵':'合击',X-cell/2+2,line+2,cell-4,pitch-4)
      const size=Math.min(cell-8,pitch-28,66)
      tablet(p,X-cell/2+2,Y+2,cell-4,pitch-4,q===held?'#246e79':q?'#19536a':'#765439',ink,q&&q!==held?'#72b1c3':gold)
      if(q)p.sprite(q.index,X,Y+pitch*.5-10+size*.5,size)
      else {
        for(const d of [-1,1])p.icon('sword',X+d*size*.16,Y+pitch*.5-10,size*.49,gold)
      }
      p.text(q?.name??'合击',X,Y+pitch-18,15,q?paper:gold,'center',cell-11)
    }
    return true
  }
  const slots=laneSlots(cards)
  const gap=7,B=(W-24+gap)/3-gap,D=H-70-(seats.length?60:0)
  for(const [idx,a] of cards.entries()){
    const mate=m.roster.find(q=>q.id===familyId(a.f))??person(familyId(a.f)),q=a.hit
    const l=x+12+(B+gap)*slots[idx],mid=l+B/2
    const tag=q.hearts<0?'#ffaca2':q.pearl?'#ffcdff':pilot?mint:a.tool===0?gold:idx===cards.length-1?'#ffd588':mint
    const title=a.id.startsWith('continueWave-')?['接左','接中','接右'][a.j]:a.name==='钩珠'?'捞珠':a.name
    const Y=top+p.button(a.id,(solo?'小星':mate.name)+title+'，'+['左','中','右'][a.j]+'路，'+q.label,l,top,B,D)
    const focus=(u.pressed||u.hover)===a.id
    tablet(p,l,Y,B,D,q.hearts<0?'#783a50':q.pearl?'#593f71':'#155c70','#071e38',focus?gold:tag,focus||a.tool===0)
    const r=Math.min(38,B*.231,(D-77)*.39),ax=mid-Math.min(B*.228,48)
    const cy=Y+(D-34)/2,bx=2*mid-ax
    if(a.id.startsWith('continueWave-')){
      p.circle(l+15,Y+17,10,ink,mint,1.6)
      p.text('2',l+15,Y+17,14,mint)
    }
    // The spoken target and the visible title share the same active lane.
    p.text(title,mid,Y+19,17,tag,'center',B-25)
    glow(p,ax,cy,r*1.34,tag,.35)
    if(solo)piece(p,'helm',ax,cy,r*1.72)
    else p.sprite(mate.index,ax,cy+r*.94,r*1.99)
    p.icon('go',mid,cy,Math.min(18,B*.13),white)
    if(focus&&!u.reduced)flare(p,mid+18*((p.time*1.3)%1-.5),cy,6,gold)
    const safe=a.tool===22||a.tool===24||q.shields>0
    if(q.sheltered)shelter(p,bx,cy,r*.74)
    else if(q.release){
      lifeRing(p,bx,cy,r*.72)
      p.line([bx+r*.12,cy+r*.76,bx+r*.74,cy+r*.1],ink,7)
      p.line([bx+r*.12,cy+r*.76,bx+r*.74,cy+r*.1],gold,3)
    }else if(q.pearl)pearl(p,bx,cy,r*.66)
    else if(safe)artPart(p,'shield',bx,cy,r*1.51)
    else crystal(p,bx,cy,r*.74,affinity(b,a.j))
    if(q.pearl&&(q.sheltered||q.release))pearl(p,bx+r*.58,cy-r*.48,r*.32)
    if(q.shields<0||q.hearts){
      const X=bx,T=cy+r*.76
      p.box(X-22,T-11,44,22,10,ink,q.hearts<0?'#ffaca2':mint,1)
      if(q.hearts)p.icon('heart',X-11,T,15,'#ff759c')
      else artPart(p,'shield',X-11,T,16)
      const change=q.hearts||q.shields
      p.text((change>0?'+':'−')+Math.abs(change),X+9,T,14,paper)
    }
    // Keep the real three positions. A lit crystal and number are one unit;
    // the other lanes are empty sockets. The ring marks the direct target.
    const step=Math.min(50,(B-3)/3),size=Math.min(14,step*.37),at=Y+D-41
    const aims=q.damage.flatMap((v,j)=>v>0&&b.left[j]>0?[j]:[])
    if(aims.length>1){
      const from=mid+((aims[0]??1)-1)*step,to=mid+((aims.at(-1)??1)-1)*step
      p.line([from,at,from,at-size-3,to,at-size-3,to,at],focus?gold:tag,1.8)
      if(focus)glintPath(p,from,at-size-3,to,at-size-3,p.time,0,gold)
    }
    for(let j=0;j<3;j++){
      const X=mid+(j-1)*step,hit=q.damage[j]
      if(!hit&&j!==a.j){p.circle(X,at,size*.69,'#102342','#5c768b',1.4);continue}
      if(j===a.j)p.circle(X,at,size+2,ink,tag,1.4)
      crystal(p,X,at,size,affinity(b,j))
      if(focus&&hit)flare(p,X,at-size*1.55,4,tag)
      if(hit&&b.left[j])p.text('−'+Math.min(hit,b.left[j]),X,Y+D-16,17,white,'center',step,800,ink)
    }
  }
  if(seats.length){
    const T=y+H-61,L=Math.min(W-34,286)
    const off=p.button('helmTeam',duo?'自己选伙伴或合击':'自己选伙伴',c-L/2,T,L,50)
    const cy=T+25+off
    p.box(c-L/2,cy-24,L,48,16,p.grad(cy-24,48,'#204663','#0a253b'),'#6293af',1.3)
    for(const [j,a] of crew.slice(0,3).entries())p.sprite(a.index,c-90+21*j,cy+17,35)
    p.text(duo?'自己选 · 合击':'自己选',c+24,cy,16,paper)
    p.icon('go',c+L/2-23,cy,16,mint)
  }
  return true
}
