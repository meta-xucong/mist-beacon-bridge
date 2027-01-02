import {litQuay} from '../domain/lanterns.ts'
import {paperBoat,festivalMark} from './lampArt.ts'
import {twinRun} from '../domain/twins.ts'
import type {Frame} from './model.ts'
import {person} from './model.ts'
import {Paint,gold,paper,white,mint} from './paint.ts'
import {artPart,medallion,panel,tablet} from './atelier.ts'
import {crown,root,tideCrown} from './keepsakes.ts'
import {weasel} from './leafFriend.ts'
import {trails} from '../domain/trails.ts'
import {paw,stampCount,starPrint} from './field.ts'
import {portrait} from './wildArt.ts'
import {starRay} from './wakePrize.ts'
import {bonded,nextSite,species} from '../domain/wild.ts'
import {board,stars,pennantCount,havens} from '../domain/homeward.ts'
import {netView} from '../domain/shoals.ts'
import {festivalOpen} from '../domain/festival.ts'
import {groves} from '../domain/companions.ts'

export const shelves=['解谜','找伙伴','比本领'] as const
type GameCard={id:string;name:string;note:string;lock?:string;pet?:string}
export function games(u:Frame,tab:number):GameCard[]{
  const m=u.model,v=m.homeward,n=m.total,flags=pennantCount(v)
  const crew=(id:string)=>m.roster.find(a=>a.id===id)
  const missing=trails.find(a=>!m.rare.includes(a.family))
  const island=missing?trails.indexOf(missing)+2:0
  const need=missing?(crew(missing.family)?'第'+island+'岛双船':'结伴'+person(missing.family).name):''
  const shore=(pet:string,name:string):GameCard=>({
    id:'shore-'+pet,name,pet,note:m.pets.memories[pet]?'再玩一次':'留下回忆',
    lock:crew(pet)?'':'结伴'+person(pet).name
  })
  const twins=v.sky?.twins
  if(tab===0)return [
    {id:'earlyCharts',name:'双航线星图',note:twins?.line&&!twinRun(twins.at,twins.line)?.end?'继续航行':'走格集航印',lock:n?'':'通过 1-1'},
    {id:'go-cove',name:'叶船奇遇',note:m.cove.stories[0]==='123'?'赛船赢挂饰':'寻找折叶鼬',lock:n>=6?'':'通过 1-6'},
    {id:'roots',name:'榕根托船',note:'拉回小船',lock:n>=6?'':'通过 1-6'},
    shore('F05','水下捞信'),shore('F08','点亮岸灯'),
    {id:'sky',name:'星鳐远航',note:'集星换翼色',lock:flags===12?'':'王冠夺旗 '+flags+'/12'}
  ]
  if(tab===1){
    const net=(k:number):GameCard=>{
      const i=1+2*k,step=netView(v,k,m.lap).n
      return {id:'net-'+i,name:k?'打捞背灯兽':'打捞折叶鼬',note:step===3?k?'护盾 · 再玩':'首击+1 · 再玩':'接应 '+step+'/3',lock:v.ports[i]?.best?'':havens[i]+'后'}
    }
    return [
      {id:'findMoreCrew',name:'寻找足迹',note:'星印 '+stampCount(m)},
      {id:'flowers',name:'花丛小蟹',note:m.pets.crown?'花冠已收集':'找花冠',lock:m.blossom?'':'通过 '+groves[m.pets.at-1]},
      {id:'visitTrail',name:'稀有花纹',note:m.rare.length+'/3'+(m.habitats.length===m.rare.length?'  '+need:''),lock:m.habitats.length?'':need},
      {id:'wildDoor',name:'星野寻访',note:'结伴 '+species.filter(i=>bonded(v,i)).length+'/3',lock:n>=19?'':'通过 4-1'},
      net(0),net(1)
    ]
  }
  const tideStars=havens.slice(5).reduce((n,_,i)=>{
    const best=v.ports[i+5]?.best
    return n+(best?stars(board(i+5,best)!):0)
  },0)
  const list:GameCard[]=[
    {id:'go-dispatch',name:'救援委托',note:'完成 '+m.quests.filter(a=>a.done).length+'/'+m.quests.length,lock:m.quests.some(q=>!q.lock)?'':'先闯关结伴'},
    {id:'go-regatta',name:'吊桥再战',note:m.lights===4?'夜航':'点亮 '+m.lights+'/4',lock:n>=6?'':'通过 1-6'},
    {id:'raceDoor',name:'双潮赛',note:'赢灯贝换船迹',lock:festivalOpen(v)?'':!v.ports[4]?.best?'击退吞潮鳐':'通过风眼之巅'},
    {id:'pennants',name:'王冠夺旗',note:'旗帜 '+flags+'/12',lock:m.tideCrown?'':'潮汐 '+tideStars+'/18星'}
  ]
  if(u.online)list.push({id:'go-weekInfo',name:'每周守塔',note:u.localWeek?'本机周榜':'周排行榜'})
  if(u.cloud&&m.total>=6)list.push({id:'practiceRoom',name:'双潮练习',note:'试航线'})
  if(u.cupMode&&!u.shipAccount)list.push({id:'cupDoor',name:'双潮联赛',note:'比一比成绩'})
  return list
}

export function gameIcon(p:Paint,x:number,y:number,size:number){
  artPart(p,'leaf',x,y+size*.23,size*1.24)
  p.star(x,y-size*.17,size*.39,gold)
}

function picture(p:Paint,u:Frame,a:GameCard,x:number,y:number,s:number){
  const m=u.model
  const pet=(k:number)=>p.sprite(k,x,y+s*.48,s)
  switch(a.id){
    case 'earlyCharts':artPart(p,'boat',x,y+3,s*.92);p.star(x+s*.29,y-s*.23,s*.22,gold);break
    case 'go-cove':weasel(p,x,y-s*.11,s*.91,0,true);artPart(p,'leaf',x,y+s*.24,s);break
    case 'roots':
      p.line([x-s*.26,y,x+s*.27,y+s*.1],gold,2)
      root(p,x-s*.29,y,s*.23);artPart(p,'boat',x+s*.25,y,s*.7);break
    case 'shore-F05':p.icon('book',x,y,s*.68,paper);p.line([x-s*.37,y+s*.24,x+s*.35,y+s*.24],mint,3);break
    case 'shore-F08':artPart(p,'lamp',x,y,s*.6,s*.9);break
    case 'sky':starRay(p,x,y,s*1.16,m.homeward.sky?.skin);p.star(x+s*.38,y-s*.24,s*.21,gold);break
    case 'findMoreCrew':pet(m.squad[0].index);starPrint(p,x+s*.35,y+s*.2,s*.19);break
    case 'flowers':pet(4);crown(p,x,y+s*.48,s);break
    case 'visitTrail':pet(person(m.habitats.find(v=>v.path!==v.found)?.family??trails.find(v=>!m.rare.includes(v.family))?.family??'F05').index);artPart(p,'moon',x+s*.31,y-s*.2,s*.36);break
    case 'wildDoor':portrait(p,nextSite(m.homeward,m.total),x,y,s);break
    case 'net-1':weasel(p,x,y,s,0,true);break
    case 'net-3':pet(31);artPart(p,'lamp',x+s*.3,y-s*.14,s*.36);break
    case 'go-dispatch':artPart(p,'beacon',x,y,s*.62);break
    case 'go-regatta':pet(12);break
    case 'pennants':tideCrown(p,x,y,s*.9);break
    case 'raceDoor':artPart(p,'boat',x,y,s);break
    case 'practiceRoom':case 'go-weekInfo':case 'cupDoor':p.icon('cup',x,y,s*.73,gold);break
    default:if(a.pet)pet(person(a.pet).index)
  }
}

// The catalogue also drives dispatch. Folding never changes eligibility.
export function shelf(cards:GameCard[],tab:number,expanded:boolean){
  const opened=cards.filter(a=>!a.lock),closed=cards.filter(a=>a.lock)
  if(!closed.length)return opened
  if(expanded)return closed
  const first=closed[0]
  return [...opened,{id:'unlockList-'+tab,name:opened.length?'未开启':first.name,
    note:opened.length?'查看条件':first.lock!,remaining:closed.length}]
}

export function arcade(p:Paint,u:Frame,w:number,h:number){
  const tab=u.tab,wide=h<530,cols=wide?3:2
  const cards=games(u,tab),expanded=u.lockedShelf===tab&&cards.some(a=>a.lock)
  const list=shelf(cards,tab,expanded)
  // Keep the three tabs still when switching between sparse and busy shelves.
  const single=!expanded&&shelves.every((_,i)=>shelf(i===tab?cards:games(u,i),i,false).length<=cols)
  const W=Math.min(w-16,wide?810:474),H=Math.min(h-12,wide?single?320:412:single?394:568)
  const x=(w-W)/2,top=(h-H)/2,l=x+13,b=W-26,c=w/2
  const compact=H<315,head=compact?47:58,row=compact?44:51
  const topRow=top+head+row+(compact?4:7),space=top+H-topRow-(compact?2:5)
  const rows=Math.ceil(list.length/cols),dy=Math.min(wide?138:212,space/rows)
  const y=topRow+(space-dy*rows)*.5
  const colors=['#9deaff','#8ef3c9','#ffda8d'],col=colors[tab]
  const source=u.stack.at(-1)?.panel
  const exit=source==='hub'?'回到更多活动':source==='homeward'?u.model.total<24?'回外海':'回第二章':source==='detail'?'回到图鉴':u.focus==='crew'?'回到伙伴':'回海图 · '+u.model.land.name
  p.heading='小游戏 · '+shelves[tab]
  panel(p,x,top,W,H)
  if(u.model.total>=6&&tab===0&&!expanded){
    const book=u.model.lanterns,lit=litQuay(book)
    const bw=Math.min(200,b-126),bx=x+W-bw-63,bh=head-3
    const by=top+2+p.button('lampNight',book?.live?'继续苔桥灯会':'苔桥灯会，'+lit.filter(Boolean).length+'处亮灯',bx,top+2,bw,bh,u.model.locked)
    const yy=by+bh*.5
    p.text('小游戏',l+6,yy,compact?18:20,paper,'left',bx-l-12)
    tablet(p,bx,by+3,bw,bh-6,'#763859','#321b49',gold,true)
    if(!book?.last){
      paperBoat(p,bx+23,yy+Math.sin(p.time*2)*1.5,15)
      p.icon('go',bx+bw-20,yy,19,gold)
    }else{
      artPart(p,'lamp',bx+17,yy,16,28)
      lit.forEach((on,i)=>{
        const tx=bx+bw-41+i*24
        if(on)festivalMark(p,tx,yy,11,i===0)
        else p.circle(tx,yy,7,'#241b3b','#c6a6c8',1.5)
      })
    }
    p.text(book?.live?'接着捞灯':'苔桥灯会',bx+bw*.5-(book?.last?10:0),yy,16,gold,'center',bw-(book?.last?86:72))
  }else{
    p.text('小游戏',c,top+head*.51,compact?19:23,paper)
    gameIcon(p,c-58,top+head*.51,25)
  }
  const X=x+W-32,Y=top+head*.5+p.button('close',exit,X-23,top+2,46,head-3)
  medallion(p,X,Y,17,p.hover==='close');p.icon('back',X,Y,20)
  const span=(b+6)/3
  if(expanded)p.pill('foldShelf-'+tab,'‹  返回'+shelves[tab],l,top+head,b,row,true,17)
  else shelves.forEach((name,i)=>{
    const xx=l+i*span,key='games-'+i,active=i===tab
    const yy=top+head+p.button(key,(active?'当前 · ':'')+name,xx,top+head,span-6,row)
    const tint=colors[i],mid=xx+(span-6)*.5
    tablet(p,xx,yy+1,span-6,row-2,active?'#287782':'#173c55','#0b263f',active?tint:'#3b6579',active)
    const ax=mid-(name.length===2?22:27),ay=yy+row/2
    if(!i)p.star(ax,ay,10,gold)
    else if(i===1)paw(p,ax,ay,8,tint)
    else p.icon('cup',ax,ay,19,tint)
    p.text(name,mid+11,ay,16,active?white:'#c7dfe9','center',span-35)
    if(active)p.box(mid-19,yy+row-5,38,3,2,tint)
  })
  list.forEach((a,i)=>{
    const start=Math.floor(i/cols)*cols,span=(b+8)/Math.min(cols,list.length-start)
    const left=l+(i%cols)*span,by=y+Math.floor(i/cols)*dy,B=span-8,D=dy-(compact?5:7)
    if('remaining' in a){
      const all=a.remaining===cards.length,small=D<106
      const text=a.name+' · '+a.note+'，未开启 '+a.remaining+' 项'
      const py=by+p.button(a.id,text,left,by,B,D)
      const mid=left+B/2,cy=py+D/2,tx=mid+(small?19:0)
      p.box(left,py,B,D,14,p.grad(py,D,'#1c4058','#10283c'),p.hover===a.id?col:'#5a8195',1.5)
      const teaser=all&&!small&&D>155
      if(teaser){
        p.c.save();p.c.globalAlpha=.75
        picture(p,u,cards[0],mid,cy-45,68)
        p.c.restore()
      }
      const lockX=small?left+B*.18:mid-12,lockY=small?cy-7:cy+(teaser?6:-26)
      p.icon('lock',lockX,lockY,small?23:28,'#aec8d7')
      p.text(String(a.remaining),lockX+(small?0:27),lockY+(small?21:1),16,white)
      const width=B-(small?58:15)
      p.text(a.name,tx,cy+(small?-11:teaser?39:10),16,all?paper:'#d4e3eb','center',width)
      p.text(a.note,tx,cy+(small?10:teaser?62:33),14,all?gold:col,'center',width)
      return
    }
    const off=!!a.lock
    const py=by+p.button(a.id,a.name+' · '+(off?'未解锁，'+a.lock:a.note),left,by,B,D,off)
    const center=left+B/2,small=wide||D<93
    const bg=['#226485','#166f70','#675175'][tab]
    p.box(left,py,B,D,14,p.grad(py,D,off?'#1b384e':bg,off?'#112d43':'#0b3048'),off?'#39586c':p.hover===a.id?gold:col,off?1:1.6)
    const r=Math.min(77,small?Math.min(D*.83,B*.31):D-53)
    const xx=small?left+Math.max(r*.56+6,B*.2):center,yy=small?py+D*.5:py+(D-46)/2
    p.c.save()
    if(off)p.c.globalAlpha=.56
    picture(p,u,a,xx,yy,r)
    p.c.restore()
    const tx=small?left+B*.65:center,tw=small?Math.min(B*.56,B-r-17):B-14
    if(!small){
      p.icon(off?'lock':'go',left+B-17,py+17,16,off?'#a1bbc9':col)
    }
    const ty=small?py+D*.5-10:py+D-36
    p.text(a.name,tx,ty,small?15:17,off?'#d0dfe7':white,'center',tw)
    if(small&&off)p.icon('lock',tx-Math.min(tw*.43,44),ty+20,13,'#b6c9d5')
    p.text(a.lock||a.note,tx+(small&&off?7:0),ty+20,13,off?'#aec8d7':col,'center',tw-(small&&off?15:0))
  })
}
