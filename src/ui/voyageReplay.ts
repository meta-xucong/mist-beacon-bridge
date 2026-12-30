import {type Frame} from './model.ts'
import {type Paint,clamp,ink,paper,gold,mint,white} from './paint.ts'
import {tablet,panel,artPart} from './atelier.ts'
import {backdrop} from './harbor.ts'
import {flare,glow} from './shine.ts'
import {balance,crystal,dyes,glyphs} from './tideFeedback.ts'
import {whale,whaleGoal,whaleRule,tiara} from './whales.ts'
import {constellation,taskBar,taskGem} from './skyTrail.ts'
import {havens,familyId,affinity} from '../domain/homeward.ts'
import {trick,stroke,starNames,whaleNames,sailors,type TideBoard,type Tides,type Hunt} from '../domain/tides.ts'
import {duetGuide,duetLine,handoff} from '../domain/duet.ts'
import {memento,representatives,swapPreview,canRace,chart,choices,compare,courseMap,goalTitles,liveMarks,position,replayLeg,savedTint,scoreLine,topLine,usedPair,type Chart,type Heat} from '../domain/voyageReplay.ts'
import {missingGold} from './tideRead.ts'

export type Echo={guide?:ReturnType<typeof duetGuide>;goal:number;team:string;closer?:number;whale?:Hunt;log:string;next?:string;used?:number[]}
type Duel=(p:Paint,u:Frame,b:TideBoard,x:number,y:number,w:number,h:number,echo:Echo)=>void
type Meter=(p:Paint,b:TideBoard,x:number,y:number,w:number)=>void
const lavender='#dfc9ff',blue='#8deaff',dim='#91adc9',rose='#ff9b91'
const face=(u:Frame,f:number)=>u.model.roster.find(m=>m.id===familyId(f))!.index
function gem(p:Paint,x:number,y:number,n:number,r=9){
  if(n===2)glow(p,x,y,r*1.9,gold,.65)
  p.circle(x,y,r,n===2?'#ffb94d':n?'#9defff':'#102841',n?paper:dim,1.3)
  if(n===2)p.star(x,y,r*.78,'#99481b')
  else if(n)p.circle(x-r*.24,y-r*.24,r*.3,white)
  else p.line([x-r*.42,y,x+r*.42,y],dim,2)
}
function trio(p:Paint,x:number,y:number,xs:number[],r=8){
  xs.forEach((n,i)=>gem(p,x+(i-1)*r*2.65,y,n,r))
}
function pet(p:Paint,u:Frame,f:number,x:number,y:number,r:number,col:string){
  p.circle(x,y,r,'#082747e8',col,1.8)
  if(f<0)p.text('?',x,y,18,col)
  else p.sprite(face(u,f),x,y+r*.9,r*2.02)
}
function pair(p:Paint,u:Frame,first:number,last:number,x:number,y:number,r=13,col=paper){
  pet(p,u,first,x-r-8,y,r,col)
  p.icon('go',x,y,13,col)
  pet(p,u,last,x+r+8,y,r,col)
}
function badge(p:Paint,x:number,y:number,r:number,active=true){
  const a=active?mint:dim,b=active?gold:dim
  if(active)glow(p,x,y,r*1.64,'#4fdace',.44)
  p.circle(x-r*.43,y+r*.18,r*.58,ink,a,r*.23)
  p.circle(x+r*.43,y-r*.18,r*.58,ink,b,r*.23)
  p.line([x-r*.33,y+r*.13,x+r*.33,y-r*.13],active?paper:dim,r*.18)
  if(active)flare(p,x+r*.76,y-r*.69,r*.34,white)
}
const gradeRow=(q:ReturnType<typeof scoreLine>,k:number)=>q.rows.map(v=>v.pass?2:k===0?v.pearl:0)

// The frame is re-painted during the animations. Replay evidence only when a
// committed move, a route tab or an objective actually changes.
function derive(book:Tides,page:Chart,k:number,history:boolean,run?:Heat){
  const a=book.atlas!,heat=run?.lap===page.lap?run:undefined,place=heat&&position(page,heat)
  const goals=goalTitles(a,page),{route,whale:animal,finish}=courseMap(a,page)
  if(canRace(page,3,a))goals.push('搭档')
  const best=goals.map((_,n)=>scoreLine(a,page,n,topLine(page,n)))
  const recent=place?.done&&heat?scoreLine(a,page,heat.goal,heat.logs):undefined
  const prior=heat?.previous??topLine(page,heat?.goal??k)
  const other=heat?.previous?scoreLine(a,page,heat.goal,prior):best[heat?.goal??k]
  const marks=heat&&place?liveMarks(page,heat,{route,finish,whale:animal},place.board):[]
  const guide=k===3&&place&&!place.done?duetGuide(place.board.q,place.gate.goal,page.teams[place.leg],place.log):undefined
  const examples=k===3&&!history&&route.lights.map((v,i)=>handoff(v.q,duetLine(v.q,v.goal,page.teams[i])||page.path[i].log))
  return {goals,route,animal,finish,heat,place,best,recent,prior,other,marks,guide,examples}
}
let cache:{book:Tides;lap:number;k:number;history:boolean;value:ReturnType<typeof derive>}|undefined
function readRoute(book:Tides,page:Chart,k:number,history:boolean){
  if(!cache||cache.book!==book||cache.lap!==page.lap||cache.k!==k||cache.history!==history){
    const memory=history?{lap:page.lap,goal:k,logs:topLine(page,k),previous:page.path.map(r=>r.log)}:book.journal?.run
    cache={book,lap:page.lap,k,history,value:derive(book,page,k,history,memory)}
  }
  return cache.value
}

// Archive validation walks every leg. Keep that work off the animation clock.
let shelf:{book:Tides;rows:ReturnType<typeof representatives>}
function album(book:Tides){
  if(shelf?.book!==book)shelf={book,rows:representatives(book)}
  return shelf.rows
}
function triptych(p:Paint,u:Frame,row:ReturnType<typeof memento>,cx:number,y:number,w:number,h:number){
  const {page,route,crown}=row,ico=clamp((h-44)*.25,11,22)
  const col=crown?gold:mint
  p.box(cx-w/2,y,w,h-4,16,'#082345dc',crown?gold:'#497da0')
  constellation(p,u,route.id,cx-w*.41,y+h*.2,Math.min(32,h*.28),route)
  p.text(starNames[route.id]+' · 第 '+(page.lap+1)+' 趟',cx-w*.32,y+h*.2,16,col,'left',w*.44)
  if(crown)tiara(p,cx+w*.17,y+h*.19,12)
  if(row.linked)badge(p,cx+w*.25,y+h*.2,9)
  p.text(route.steps+' 招',cx+w*.45,y+h*.2,15,paper,'right',w*.18)
  p.line([cx-w*.32,y+h*.54,cx+w*.32,y+h*.54],'#4a83ad',2)
  route.lights.forEach((q,i)=>{
    const x=cx+(i-1)*w*.32
    pet(p,u,+page.path[i].log[0],x,y+h*.54,ico,col)
    p.text(havens[q.i],x,y+h*.82,14,paper,'center',w*.31)
  })
}
let swap:{book:Tides;to?:number;where:string;cards:ReturnType<typeof memento>[]}
function replacement(book:Tides,lap?:number){
  if(swap?.book!==book||swap.to!==lap){
    const actual=book.journal!.pin!
    swap={book,to:lap,where:swapPreview(book,lap),cards:(lap===undefined?[actual]:[actual,lap]).map(n=>memento(book.atlas!,chart(book,n)!))}
  }
  return swap
}

export function replayRoom(p:Paint,u:Frame,w:number,h:number,duel:Duel,standing:Meter){
  const book=u.model.tides!,j=book.journal,a=book.atlas!,side=w>=800||w>h*1.42
  const W=Math.min(side?1110:510,w-8),H=Math.min(side?589:830,h-8)
  const L=(w-W)/2,Y=(h-H)/2,B=side?W/2:W,top=side?Y:Y+H-clamp(H*.46,337,420)
  const left=side?L+B:L,F=side?H:top-Y,C=L+B/2
  const x=left+14,y=top+15,D=B-28,T=Y+H-top-30,c=x+D/2,end=y+T
  const ask=u.voyageAsk,view=u.voyageView,t=p.time
  const ctx=p.c
  ctx.save();ctx.translate(L,Y);ctx.beginPath();ctx.rect(0,0,B,F);ctx.clip()
  backdrop(p,10,B,F,.55)
  p.box(0,0,B,F,0,p.grad(0,F,'#06132cf7','#271854a4','#12365bb8','#031833f6'))
  for(let n=0;n<34;n++){
    const X=(n*77.3+5)%B,Z=(n*33.1+4)%F
    p.star(X,Z,1.7+Math.sin(t*1.7+n*7),n%3?paper:blue)
  }
  ctx.restore()
  panel(p,left,top,B,Y+H-top)
  if(ask){
    const action={tripRestart:'重开三港？',tripUnpin:'取消收藏？',tripRepin:'换掉收藏？',tripRetint:'换掉彩泉？',tripReset:'重打这一港？'}[ask]
    const old=ask==='tripRetint'?j!.tint!.lap:ask==='tripRestart'?j!.run!.lap:ask==='tripReset'?u.voyagePage!:j!.pin!
    const to=ask==='tripRetint'?a.sprays![u.tab].lap:u.voyagePage
    p.heading=action
    if(ask==='tripUnpin'||ask==='tripRepin'){
      const {cards,where}=replacement(book,ask==='tripRepin'?to:undefined)
      const tall=F>=282
      const hh=clamp(((tall?F:T)- (tall?62:122))/cards.length,90,158)
      if(tall){
        p.text(action,C,Y+30,22,gold)
        cards.forEach((card,i)=>triptych(p,u,card,C,Y+56+hh*i,B-28,hh))
        constellation(p,u,cards[0].route.id,c,y+T*.22,Math.min(98,T*.31),cards[0].route)
      }else{
        p.text(action,C,Y+F*.33,20,gold)
        cards.forEach((card,i)=>triptych(p,u,card,c,y+hh*i,D,hh))
      }
      const old=cards[0].page.lap
      p.text('第 '+(old+1)+' 趟 · '+where,tall?c:C,tall?y+T*.5:Y+F*.68,17,where==='移出航程簿'?rose:mint)
      p.pill('tripConfirm',action.slice(0,-1),x,end-110,D,49,false,16)
      p.pill('tripCancel','保留原样',x,end-53,D,51,true,17)
      return
    }
    p.text(action,C,Y+F*.28,25,gold)
    const change=ask==='tripRetint'
    if(ask==='tripRetint'){
      const before=savedTint(j)!,after=savedTint({tint:a.sprays![u.tab]})!
      whale(p,before.kind,C-B*.27,Y+F*.57,78,2,before.colors)
      whale(p,after.kind,C+B*.27,Y+F*.57,78,2,after.colors)
    }else{
      const draw=(lap:number,X:number)=>{
        const r=courseMap(a,chart(book,lap)!).route
        constellation(p,u,r.id,X,Y+F*.57,Math.min(110,F*.38),r)
      }
      draw(old,change?C-B*.27:C)
      if(change)draw(to!,C+B*.27)
    }
    if(change)p.icon('go',C,Y+F*.57,27,gold)
    p.text('第 '+(old+1)+' 趟'+(change?'   ›   第 '+(to!+1)+' 趟':''),C,Y+F*.85,18,paper)
    p.text(ask==='tripReset'?'只重打本港':ask==='tripRestart'?'放下未走完的重赛':'原配色将被替换',c,y+T*.31,17,paper,'center',D-10)
    p.pill('tripConfirm',action.slice(0,-1),x,y+T*.54,D,49,false,16)
    p.pill('tripCancel','保留原样',x,end-53,D,51,true,17)
    return
  }
  p.pill('back','‹',L+7,Y+6,46,44,false)
  if(view==='gallery'){
    const rows=album(book),all=rows.filter(Boolean).length,crowns=rows.filter(r=>r?.crown).length
    const focus=rows.find(r=>r?.crown)??rows.find(r=>r?.page.lap===u.voyagePage)??rows.find(Boolean)
    p.heading='星冠航迹'
    p.text('星冠航迹',C,Y+28,21,gold)
    if(focus){
      if(F>=228)triptych(p,u,focus,C,Y+58,B-24,Math.min(F-114,204))
      else constellation(p,u,focus.route.id,C,Y+F*.51,Math.min(75,F*.36),focus.route)
      if(F>343){
        const V=Y+(F+204)/2
        const names=goalTitles(a,focus.page).concat('搭档')
        names.forEach((str,i)=>{
          const X=C+(i-1.5)*(B-28)/4,on=i===3?focus.linked:focus.stamps[i]
          const col=on?gold:dim
          if(i===3)badge(p,X,V-9,13,on)
          else if(i===2)p.icon('swap',X,V-9,22,on?mint:dim)
          else if(i===1)p.star(X,V-9,12,col)
          else gem(p,X,V-9,on?2:0,11)
          p.text(str,X,V+15,15,col)
        })
      }
      const A=Y+F-26
      tiara(p,C-99,A,16);p.text(crowns+' / 8',C-49,A,17,gold)
      badge(p,C+28,A,14)
      p.text(rows.filter(r=>r?.linked).length+' / 8',C+78,A,17,mint)
    }
    p.text('点星座看航程',x+5,y+15,17,paper,'left')
    p.text(all+' / 8',x+D-5,y+15,17,blue,'right')
    const dx=(D+6)/4,dy=(T-34)/2
    rows.forEach((row,n)=>{
      const l=x+n%4*dx,X=l+(dx-6)/2,h=dy-6,yy=y+36+Math.floor(n/4)*dy
      const Y=yy+p.button('tripStar-'+n,starNames[n]+(row?'，第 '+(row.page.lap+1)+' 趟'+(row.crown?'，星冠':'')+(row.linked?'，搭档':''):'，未收录'),l,yy,dx-6,h,!row)
      tablet(p,l,Y,dx-6,h,row?'#224d7b':'#122d4e','#071633',row?.crown?gold:row?blue:'#2e5071',!!row?.crown)
      constellation(p,u,n,X,Y+h*.4,Math.min(dx*.76,h*.49),row?.route)
      if(row?.crown)tiara(p,X,Y+h*.13,12)
      if(row?.linked)badge(p,l+dx-20,Y+16,9)
      p.text(starNames[n],X,Y+h*.72,16,row?paper:dim,'center',dx-9)
      if(row)p.text('第 '+(row.page.lap+1)+' 趟',X,Y+h*.88,14,row.crown?gold:mint,'center',dx-8)
    })
    return
  }
  if(view==='tints'){
    const k=u.tab,tint=savedTint({tint:a.sprays![k]})!,fav=savedTint(j)
    const same=tint.lap===fav?.lap
    p.heading='彩泉收藏，'+whaleNames[k]+'，第 '+(tint.lap+1)+' 趟'
    p.text('彩泉 · '+whaleNames[k],C,Y+29,19,gold)
    whale(p,k,C,Y+F*.55,Math.min(B*.63,F*.63,229),2,tint.colors)
    const swatch=(colors:number[],X:number,V:number,r:number)=>colors.forEach((v,i)=>{
      const l=X+(i-1)*r*2.6
      p.circle(l,V,r,ink,dyes[v],2);artPart(p,glyphs[v],l,V,r*1.65)
    })
    swatch(tint.colors,C,Y+F-25,14)
    const list=Object.values(a.sprays!),dx=(D+6)/list.length
    const dy=Math.min(T*.32,148)
    p.text('最近获得',x+4,y+15,16,paper,'left')
    for(const [n,trip] of list.entries()){
      const z=savedTint({tint:trip})!,l=x+n*dx,mid=l+(dx-6)*.5
      const v=y+33+p.button('spray-'+z.kind,whaleNames[z.kind]+'彩泉',l,y+33,dx-6,dy)
      tablet(p,l,v,dx-6,dy,'#214576','#061935',k===z.kind?gold:blue,k===z.kind)
      whale(p,z.kind,mid,v+dy*.34,Math.min(85,dx*.74,dy*.7),2,z.colors)
      swatch(z.colors,mid,v+dy*.76,10)
    }
    const base=(y+33+dy+end-64)/2
    if(fav){
      whale(p,fav.kind,x+D*.13,base,Math.min(70,D*.24),2,fav.colors)
      p.text('收藏 · 第 '+(fav.lap+1)+' 趟',x+D*.54,base-17,15,gold)
      swatch(fav.colors,x+D*.54,base+15,12)
      if(j?.useTint&&a.escort===fav.kind)p.icon('check',x+D*.88,base,22,mint)
    }else p.text('留住这道彩泉',c,base,18,gold)
    const wearing=fav&&j?.useTint&&a.escort===fav.kind
    const different=fav&&k===fav.kind&&fav.colors.some((v,n)=>v!==tint.colors[n])
    if(fav&&wearing&&!different){
      p.pill('tripWhales','回鲸群',x,end-51,same?D:D*.43,50,same,16)
    }else if(fav){
      p.pill(wearing?'tripLatest':'tripWear',wearing?'用最新':'用收藏',x,end-51,same?D:D*.43,50,same,16)
    }
    const gap=fav?D*.43+7:0
    if(!same)p.pill('tripSaveTint',fav?'替换并穿上':'收藏并穿上',x+gap,end-51,D-gap,50,true,16)
    return
  }
  const lap=u.voyagePage!,page=chart(book,lap)!,k=u.voyageGoal!
  const history=!!u.voyageHistory,oldName=history?'原局':'原最佳',newName=history?'最佳':'本次'
  const {goals,route,animal,finish,heat,place,best,recent,prior,other,marks,guide,examples}=readRoute(book,page,k,history)
  const mastered=best.slice(0,3).map((v,n)=>canRace(page,n,a)&&v.count===3)
  const seal=(X:number,V:number,s:number)=>{
    p.box(X-3.5*s,V-s*1.15,7*s,s*2.3,s,'#071b39e6',mastered.every(Boolean)?gold:'#567592')
    for(const [n,on] of mastered.entries()){
      const l=X+(n-1)*s*2.17
      if(on){glow(p,l,V,s*1.45,gold,.57);flare(p,l,V,s*.83,gold)}
      else p.star(l,V,s*.66,'#5b7896')
    }
    if(mastered.every(Boolean))tiara(p,X,V-1.27*s,s*1.34)
  }
  const pinned=j?.pin===lap,track=best[k],heading='第 '+(lap+1)+' 趟 · '+goals[k]
  const title=(label:string,save=false)=>{
    p.heading=label
    p.text(label,C-(save?14:0),Y+28,18,gold,'center',B-(save?155:118))
    if(save){
      const X=L+B-82,V=Y+6+p.button('tripSave',pinned?'取消收藏':'收藏航程',X,Y+6,75,44)
      tablet(p,X,V,75,44,'#284b71','#071a3c',pinned?gold:blue)
      p.icon('heart',X+16,V+22,16,pinned?'#ff9086':dim)
      p.text(pinned?'已存':'收藏',X+48,V+22,15,pinned?gold:paper)
    }
  }
  if(view==='choose'||!place||!heat){
    title('第 '+(lap+1)+' 趟 · '+starNames[route.id],true)
    const ids=choices(book),dx=(B-18)/(ids.length+1)
    ids.forEach((n,i)=>{
      const label=n===j?.pin?'收藏':n===a.lap-1?'最近':'重赛'
      p.pill('tripPage-'+n,label+' '+(n+1),L+11+dx*i,Y+55,dx-4,43,n===lap,15)
    })
    p.pill('tripGallery','星图 ›',L+11+dx*ids.length,Y+55,dx-4,43,!ids.includes(lap),15)
    const from=Y+100,dy=Y+F-from
    const r=clamp((dy-50)*.2,11,25),dxn=B*.319
    const mid=from+dy*.49
    if(dy>=250){
      const res=from+dy*.145
      if(k===3)badge(p,C-88,res,17)
      else if(k===2)p.icon('swap',C-88,res,31,mint)
      else if(k===1)flare(p,C-88,res,17,gold)
      else if(animal)whale(p,animal.kind,C-88,res,Math.min(66,dy*.24),2)
      else tiara(p,C-88,res,16)
      const kind=k===3?'搭档接力':k===2?'换首发':k===1&&finish?'指定收尾':animal?.kind===1&&k===0?'首发  ›  收尾':'我的最佳'
      p.text(kind,C+12,res,17,paper,'center',116,850,ink)
      constellation(p,u,route.id,C+102,res,48,route)
      seal(C,from+dy*.83,13)
    }
    p.line([C-dxn,mid,C,mid-9,C+dxn,mid],'#568dc0',4)
    p.line([C-dxn,mid,C,mid-9,C+dxn,mid],blue,1.6)
    for(const [i,row] of track.rows.entries()){
      const l=C+dxn*(i-1),V=mid-(i===1?9:0)
      glow(p,l,V,r*2.4,row.pass?gold:blue,.43)
      p.text(havens[row.i],l,V-r-12,15,paper,'center',dxn-2,800,ink)
      if(k===3){
        const qr=Math.min(r,dxn*.17),team=row.pair||(examples&&examples[i])
        if(team){
          if(row.pass)pair(p,u,team.from,team.to,l,V,qr,gold)
          else{
            pet(p,u,team.from,l-qr-8,V,qr,dim)
            pet(p,u,team.to,l+qr+8,V,qr,dim)
            p.circle(l,V,8,ink)
            p.text('+',l,V,15,mint)
          }
        }
      }
      else if(k===0&&animal?.kind===1)pair(p,u,row.head,row.finisher,l,V,Math.min(r,dxn*.17),row.pass?gold:blue)
      else if(k===1&&finish)pet(p,u,finish[i],l,V,r,gold)
      else if(k===2)pair(p,u,+page.path[i].log[0],row.changed?row.head:-1,l,V,Math.min(r,dxn*.17),blue)
      else pet(p,u,row.finisher,l,V,r,row.pass?gold:blue)
      const R=V+r+17
      p.box(l-36,R-13,72,26,13,ink)
      gem(p,l-20,R,row.pass?2:k===0?row.pearl:0,8)
      p.text(row.step+' 招',l+10,R,14,row.pass?gold:paper)
    }
    const rowH=clamp(T*.27,80,138),header=y+44
    p.text(u.changeGoal?'选个目标':'这趟挑战',x+8,y+18,16,paper,'left')
    const caption='最佳  '+track.count+'/3   '+track.steps+' 招'
    if(page.records?.[k])p.pill('tripHistory',caption+' ›',x+D-143,y-2,143,42,false,14)
    else p.text(caption,x+D-8,y+18,15,gold,'right')
    if(!u.changeGoal){
      const by=header+p.button('otherGoals','换目标，当前'+goals[k],x,header,D,rowH)
      tablet(p,x,by,D,rowH,'#1a5875','#102342',mint)
      const ty=by+rowH/2
      if(k===0)tiara(p,x+34,ty,15)
      else if(k===1)flare(p,x+34,ty,17,gold)
      else if(k===3)badge(p,x+34,ty,16)
      else p.icon('swap',x+34,ty,27,mint)
      p.text(goals[k],x+65,ty,19,gold,'left',D-219)
      trio(p,x+D-110,ty,gradeRow(track,k),8)
      p.icon('swap',x+D-49,ty,21,mint)
      p.text('换',x+D-21,ty,15,paper)
    }
    const span=(D+6)/goals.length
    if(u.changeGoal)goals.forEach((name,n)=>{
      const good=canRace(page,n,a),l=x+n*span,V=header+p.button('tripGoal-'+n,name+'，最佳 '+best[n].count+'/3',l,header,span-6,rowH,!good)
      const X=l+(span-6)/2
      tablet(p,l,V,span-6,rowH,n===k?'#306e80':'#1a3a64','#09203e',n===k?gold:dim,n===k)
      if(!good)p.icon('lock',X,V+rowH*.24,18,dim)
      else if(!n&&animal)whale(p,animal.kind,X,V+rowH*.23,43,2)
      else if(!n)tiara(p,X,V+rowH*.23,13)
      else if(n===1)flare(p,X,V+rowH*.23,12,gold)
      else if(n===3)badge(p,X,V+rowH*.23,12)
      else p.icon('swap',X,V+rowH*.23,23,mint)
      p.text(name,X,V+rowH*.55,17,n===k?gold:paper)
      trio(p,X,V+rowH*.81,gradeRow(best[n],n),7)
      if(mastered[n]||n===3&&best[n].count===3)flare(p,l+span-16,V+12,7,gold)
    })
    const midY=header+rowH+(end-113-header-rowH)*.49
    if(!k){
      if(animal){
        whale(p,animal.kind,c-101,midY,47,2)
        p.text(whaleRule(animal.kind),c-39,midY,15,paper)
        p.text('+',c+6,midY,16,mint);tiara(p,c+33,midY,13)
        p.icon('go',c+62,midY,16,mint);gem(p,c+94,midY,2,12)
      }else p.text('满心  ·  两星  ·  接力  ·  护冠',c,midY,16,gold)
    }else if(k===3){
      artPart(p,'shield',c-116,midY,18,22)
      p.text('攒盾 › 借盾',c-62,midY,15,mint)
      tiara(p,c+16,midY,11)
      p.text('留一格 › 收冠',c+82,midY,15,gold)
    }else if(k===1)p.text(finish?'让上面三只收尾':'每港换一只收尾',c,midY,16,mint)
    else{
      p.icon('swap',c-101,midY,20,mint)
      p.text(page.teams[2].length>2?'换首发  ·  每港换一对':'换首发  ·  只用两只',c+14,midY,16,mint)
    }
    if(dy<250)seal(x+104,y+20,6.8)
    const resume=heat&&heat.goal===k
    if(resume)p.pill('tripContinue',place?.done?'看上次对照 ›':'接着玩  '+heat.logs.length+'/3 ›',x,end-106,D,48,true,17)
    else p.pill('tripStart','挑战'+goals[k]+' ›',x,end-106,D,48,true,17)
    if(resume)p.pill('tripStart','从头重赛',x,end-51,D*.48,49,false,16)
    const gap=resume?D*.48+7:0
    p.pill('tripNew','新航线 ›',x+gap,end-51,D-gap,49,false,16)
    return
  }
  if(recent){
    const delta=compare(recent,other)
    if(view==='detail'){
      const i=u.voyageLeg!,n=u.voyageFrame!,previous=prior[i],fresh=heat.logs[i]
      const len=Math.max(previous.length,fresh.length)/2
      title(havens[recent.rows[i].i]+' · 逐招')
      const different=previous.slice(2*n,2*n+2)!==fresh.slice(2*n,2*n+2)
      const width=D/3
      for(const [j,log] of [previous,fresh].entries()){
        const col=j?mint:lavender,X=C+(j-.5)*B*.47,V=Y+52+(F-52)*.53
        const here=recent.rows[i],q=j?here:other.rows[i]
        const l=log.slice(n*2,n*2+2)
        p.text(j?newName:oldName,X,Y+F*.12+42,16,col)
        if(l){
          const b=replayLeg(page,i,log.slice(0,n*2))
          const r=clamp((F-112)*.19,18,41)
          const link=q.pair
          if(link&&n+1===link.step){
            pair(p,u,link.from,link.to,X,V-r*.52,Math.min(21,r*.86),gold)
            if(link.kind==='crown')tiara(p,X,V-r*1.15,11)
            else artPart(p,'shield',X,V-r*1.15,16,18)
          }else pet(p,u,+l[0],X,V-r*.52,r,col)
          for(let lane=0;lane<3;lane++){
            const mid=X+(lane-1)*Math.min(B*.127,56),on=+l[1]===lane
            p.circle(mid,V+r+6,on?18:14,on?'#433d63':ink,on?gold:dim,on?2.6:1)
            if(b.left[lane])crystal(p,mid,V+r+6,on?13:10,affinity(b,lane))
            if(on)p.icon('go',mid,V+r-17,12,gold)
          }
        }else p.text('已靠港',X,V,20,dim)
        gem(p,X-25,Y+F-21,q.pass?2:k===0?q.pearl:0)
        p.text(q.step+' 招',X+10,Y+F-21,16,paper)
      }
      p.text('第 '+(n+1)+' / '+len+' 招',x+7,y+21,18,gold,'left')
      p.text(different?'打法不同':'同一招',x+D-6,y+21,15,different?mint:dim,'right')
      const H=(T-110)/2
      for(const [i,log] of [previous,fresh].entries()){
        const V=y+45+H*i,X=x+D*.5,col=i?mint:lavender
        const step=log.slice(n*2,n*2+2)
        tablet(p,x,V,D,H-6,'#143956','#051e39',col)
        p.text(i?newName:oldName,x+36,V+H*.47,15,col)
        if(step){
          const before=replayLeg(page,u.voyageLeg!,log.slice(0,n*2))
          const hit=stroke(before,+step[0],+step[1])
          const left=x+61,span=(D-129)/3
          for(let lane=0;lane<3;lane++){
            const px=left+span*(lane+.5),py=V+H*.42,on=+step[1]===lane
            const d=hit.damage[lane],size=Math.min(span*.24,H*.16)
            p.box(px-span*.46,py-H*.29,span*.92,H*.68,10,on?'#246483':'#081931',on?gold:'#2f597f')
            if(before.left[lane]){
              crystal(p,px,py-H*.11,size,affinity(before,lane))
              if(before.crown===lane&&!before.broken)tiara(p,px+size*.8,py-H*.2,9,hit.early)
              p.text(d?'−'+d:'·',px,py+H*.18,18,on?gold:d?mint:dim)
            }else p.icon('check',px,py,17,dim)
          }
          const px=x+D-35
          balance(p,{hearts:hit.hearts,shields:hit.shield},px,V+H*.32)
          if(hit.got)flare(p,px,V+H*.63,10,gold)
          else if(hit.next.relay&&!before.relay)p.icon('swap',px,V+H*.63,18,mint)
          else if(hit.next.pilots[route.lights[u.voyageLeg!].goal]>=0&&before.pilots[route.lights[u.voyageLeg!].goal]<0)taskGem(p,px,V+H*.63,9,true)
        }else p.icon('check',X,V+H*.47,27,mint)
      }
      p.pill('tripStep-'+(n-1),'‹ 上一招',x,end-52,width*1.5-4,50,false,15,n===0)
      p.pill('tripStep-'+(n+1),'下一招 ›',c+4,end-52,width*1.5-4,50,true,15,n+1>=len)
      return
    }
    title(history?goals[k]+' · 最佳对照':delta>0?'新最佳 · '+goals[k]:delta===0?'追平 · '+goals[k]:'重赛 · '+goals[k],!history)
    for(const [n,line] of [other,recent].entries()){
      const X=C+(n-.5)*B*.47,V=Y+58+(F-58)*.47,col=n?mint:lavender
      if(delta>0&&n||delta<0&&!n)glow(p,X,V,Math.min(83,F*.39),gold,.35)
      p.text(n?newName:oldName,X,Y+56+(F-58)*.08,17,col)
      trio(p,X,V-(F-58)*.1,gradeRow(line,k),Math.min(15,B*.042))
      p.text(line.count+'/3',X,V+(F-58)*.11,25,gold)
      p.text(line.steps+' 招',X,Y+F-Math.min(40,F*.11),18,paper)
    }
    p.icon('go',C,Y+F*.55,20,gold)
    if(F>282){
      if(k===3)badge(p,C,Y+F*.31,22)
      else if(k===2)p.icon('swap',C,Y+F*.31,32,mint)
      else if(k===1)flare(p,C,Y+F*.31,20,gold)
      else if(animal)whale(p,animal.kind,C,Y+F*.31,Math.min(92,B*.2),recent.count||1)
      else constellation(p,u,route.id,C,Y+F*.31,51,route)
      seal(C,Y+F*.814,12)
      if(delta>0)for(let n=0;n<9;n++){
        const j=(n*.33+t*.36)%1
        flare(p,C+B*.235+Math.sin(n*4+t*.5)*B*.19,Y+F*(.76-j*.55),5*Math.sin(j*Math.PI),gold)
      }
    }
    p.heading+='，'+oldName+' '+other.count+'/3，'+other.steps+' 招，'+newName+' '+recent.count+'/3，'+recent.steps+' 招'
    const row=(T-93)/3
    p.text('逐港对照',x+3,y+13,15,gold,'left')
    p.text(oldName,x+D*.44,y+13,14,lavender);p.text(newName,x+D*.79,y+13,14,mint)
    for(const [n,q] of recent.rows.entries()){
      const l=y+32+row*n,v=l+p.button('tripInspect-'+n,havens[q.i]+'，逐招对照',x,l,D,row-5)
      const V=v+(row-5)/2
      tablet(p,x,v,D,row-5,q.pass?'#214b5f':'#1b3957','#071830',q.pass?'#549ca6':'#456881')
      p.text(havens[q.i],x+D*.136,V,14,paper,'center',D*.235)
      for(const [i,value] of [other.rows[n],q].entries()){
        const X=x+D*(i?.79:.44),r=clamp((row-38)*.33,10,17)
        if(k===2){
          const step=Math.min(r,13)
          pet(p,u,value.head,X-step-1,V-r*.64,step,i?mint:lavender)
          if(value.team.length===2)pet(p,u,value.team[1],X+step+1,V-r*.64,step,i?mint:lavender)
          else p.text(value.team.length+'只',X+step+3,V-r*.64,13,dim)
        }
        else if(k===3){
          if(value.pair)pair(p,u,value.pair.from,value.pair.to,X,V-r*.68,Math.min(r,15),i?mint:lavender)
          else badge(p,X,V-r*.68,Math.min(r,15),false)
        }
        else pair(p,u,value.head,value.finisher,X,V-r*.68,r,i?mint:lavender)
        gem(p,X-21,V+r+.5,value.pass?2:k===0?value.pearl:0,7)
        p.text(value.step+'招',X+10,V+r+.5,14,paper)
      }
      const priorRow=other.rows[n]
      const changed=q.step!==priorRow.step||q.pass!==priorRow.pass||q.head!==priorRow.head||q.finisher!==priorRow.finisher
      const X=x+D*.61
      if(changed){
        const col=q.pass&&!priorRow.pass||q.pass===priorRow.pass&&q.step<priorRow.step?gold:mint
        p.circle(X,V,12,ink,col,1.5);p.icon('go',X,V,17,col)
      }else p.text('＝',X,V,16,dim)
      p.icon('go',x+D-11,V,13,mint)
    }
    p.pill('tripNew','新航线 ›',x,end-51,D*.41,49,false,15)
    p.pill(history?'tripLeave':'tripStart',history?'回航程':'再比一次 ›',x+D*.41+7,end-51,D*.59-7,49,true,16)
    return
  }
  const {leg,board:b,gate,log,clear,lit}=place
  const older=prior[leg],trace=!!u.voyageTrace,same=older.startsWith(log),next=same?older.slice(log.length,log.length+2):''
  const first=+page.path[leg].log[0],team=sailors(log),closer=finish?.[leg]
  const repeat=k===2&&usedPair(page,heat.logs,leg,team)
  const used=k!==2?undefined:team.length===0?[first]:team.length===1?
    [...page.teams[leg]].map(Number).filter(id=>id!==team[0]&&usedPair(page,heat.logs,leg,[team[0],id])):
    [...page.teams[leg]].map(Number).filter(id=>!team.includes(id))
  title(havens[b.i]+'   '+(leg+1)+'/3')
  p.heading+='，'+heading+'，'+b.step+' 招'
  const boxX=L+B-78
  if(!b.end&&log)p.pill('tripReset','重打',boxX,Y+6,71,44,false,14)
  taskBar(p,C-73,Y+70,gate.goal,lit,!b.step,k===1&&closer!==undefined?face(u,closer):undefined)
  if(!k&&animal)whaleGoal(p,u,b,log,C+73,Y+70,animal.kind,log?undefined:u.tab)
  else{
    const X=C+73,V=Y+70
    p.box(X-71,V-14,142,28,12,ink,blue)
    if(guide){
      const {pair:link,offer,ready,lead}=guide
      const hand=link?.kind??(lead&&ready[lead.f]?.[lead.lane])
      const to=link?.to??(hand?lead?.f:undefined)
      const from=link?.from??(hand?offer?.from:lead?.f)
      pair(p,u,from??-1,to??-1,X-26,V,11,link?gold:mint)
      const saving=lead&&stroke(b,lead.f,lead.lane)
      const crown=hand==='crown'||!hand&&saving?.lit
      if(crown)tiara(p,X+24,V,10)
      else artPart(p,'shield',X+24,V,15,18)
      const label=link?'✓':hand?crown?'收冠':'借盾':saving?.lit?'留冠':saving?.shield===1?'攒盾':'接力'
      p.text(label,X+50,V,14,link?gold:mint)
    }else if(k===2){
      pet(p,u,first,X-54,V,11,rose);p.icon('go',X-33,V,13,paper)
      pet(p,u,team[0]??-1,X-14,V,11,team[0]===first?rose:mint)
      pet(p,u,team[1]??-1,X+11,V,11,team.length>2?rose:mint)
      p.text(repeat?'用过':team.length>2?'× 3':'两只',X+45,V,14,repeat||team.length>2?rose:paper)
    }else if(k===1){
      if(closer!==undefined){
        pet(p,u,closer,X-38,V,12,gold)
        p.text('收尾',X,V,15,paper);flare(p,X+38,V,9,gold)
      }else{
        const used=heat.logs.slice(0,leg)
        used.forEach((s,i)=>pet(p,u,+s.at(-2)!,X-50+i*27,V,11,dim))
        p.text('换收尾',X+28,V,14,paper)
      }
    }else p.text('满心 · 两星 · 接力',X,V,14,gold)
  }
  const span=F-135,A=Y+85+span*.45,r=clamp(span*.31,16,59)
  const star=other.rows[leg],ey=Y+F-76
  const shift=log&&!u.reduced?Math.max(0,1-(Date.now()-(u.demoAt??0))/365):0
  const ring=shift?Math.sin(shift*Math.PI):0
  const tx=C-B*.292,rx=C+B*.317
  if(!b.end){
    const dy=p.button('tripTrace',trace?'收起最佳':'看最佳',L+9,ey-22,B*.32,44)
    tablet(p,L+9,ey-21+dy,B*.32,42,trace?'#654d9a':'#214069','#0a1c41',lavender,trace)
    p.text(trace?same?'收起最佳':'已分岔':'看最佳',L+9+B*.16,ey+dy,15,lavender)
  }
  if(span>173){
    if(k===3){
      const link=guide?.pair
      if(link?.kind==='crown')tiara(p,tx,A-11,Math.min(23,r))
      else if(link)artPart(p,'shield',tx,A-11,Math.min(40,r),Math.min(47,r*1.16))
      else badge(p,tx,A-11,Math.min(24,r))
    }else if(k===2)p.icon('swap',tx,A-11,Math.min(46,r),mint)
    else if(k===1)flare(p,tx,A-11,Math.min(28,r),gold)
    else if(animal)whale(p,animal.kind,tx,A-11,Math.min(r*1.63,104),2)
    else constellation(p,u,route.id,tx,A-13,r*1.35,route)
  }
  const R=span<116?Math.min(26,r):r
  const yy=Math.min(A,ey-1)
  glow(p,C,yy,R*2.3,mint,.47)
  if(ring)glow(p,C,yy,R*(1+ring),gold,ring*.85)
  pet(p,u,u.tab,C,yy-ring*6,R,mint)
  tiara(p,C+R*.74,yy-R*.6,12,!!b.broken)
  if(span>214){
    const y0=Y+F-79
    p.box(C-44,y0-17,88,34,16,ink,'#446685')
    trio(p,C,y0,marks,9)
    p.text(goals[k],rx,y0,15,gold,'center',B*.24,800,ink)
  }
  if(trace&&next){
    pet(p,u,+next[0],rx,yy-R*.38,R*.62,lavender)
    for(let i=0;i<3;i++)p.circle(rx+(i-1)*18,yy+R*.68,7,+next[1]===i?lavender:ink,lavender)
  }else{
    const V=yy-(span<116?4:0)
    p.text('最佳 '+star.step+' 招',rx,V-12,14,lavender)
    p.text('本次 '+b.step+' 招',rx,V+11,15,paper)
  }
  standing(p,b,L+13,Y+F-25,B-26)
  if(!b.end){
    duel(p,u,b,x,y,D,T,{guide,goal:gate.goal,team:page.teams[leg],log,whale:!k?animal:undefined,closer:k===1?closer:undefined,next:trace?next:undefined,used})
    return
  }
  const ok=marks[leg]===2
  const msg=!b.won?'再试一次':!lit?'还没点亮':ok?goals[k]+' ✓':'已靠港'
  p.text(msg,c,y+T*.13,22,ok&&clear?gold:paper)
  if(!lit)taskBar(p,c,y+T*.31,gate.goal,false,false)
  else{
    if(k===3){
      if(guide?.pair)pair(p,u,guide.pair.from,guide.pair.to,c,y+T*.31,21)
      else badge(p,c,y+T*.31,19,false)
    }
    else pair(p,u,+log[0],k===2?team[1]??-1:b.previous,c,y+T*.31,21)
    gem(p,c+87,y+T*.31,marks[leg],11)
  }
  const lost=[...missingGold(b),...b.broken?[b.skipped?'王冠留一格':'王冠最后打']:[]].join(' · ')
  const reason=k===3?'换一只借盾或收冠':k===2?+log[0]===first?'换首发':repeat?'这对用过了':'只用两只':k===1?'换收尾':animal&&!trick(animal.kind,b.i,log)?whaleRule(animal.kind,b.i):lost
  const joined=guide?.pair
  p.text(clear&&!ok?reason:joined?'第 '+joined.step+' 招 · '+(joined.kind==='shield'?'借盾':'收冠'):b.step+' 招',c,y+T*.5,16,clear&&!ok?rose:paper)
  p.pill('tripReset','重打这港',x,end-108,D,48,!clear,16)
  p.pill(clear?'tripNext':'tripLeave',clear?'下一港 ›':'回航程',x,end-53,D,51,clear,17)
}
