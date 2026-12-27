import {raceDoor,train as wakeLights} from './seaLights.ts'
import {festivalOpen} from '../domain/festival.ts'
import {nextPartner,pairName,atSeaPath} from '../domain/tandem.ts'
import {duoMark} from './bond.ts'
import {wildDoor} from './refuge.ts'
import {gem,portrait} from './wildArt.ts'
import {visitors} from '../domain/wild.ts'
import {duetFlash,duoButton,duoScreen,spoils} from './duo.ts'
import {flagChart,laboratory,pennant} from './challenge.ts'
import {pennants,pennantCount,qualifies} from '../domain/homeward.ts'
import {skyScreen} from './starSea.ts'
import {netView} from '../domain/shoals.ts'
import {starRay} from './wakePrize.ts'
import {adrift} from './shoal.ts'
import {stagePlan,horizon,cables,onDeck,navigation} from './oceanStage.ts'
import type {Frame} from './model.ts'
import {type Paint,gold,ink,mint,paper,white} from './paint.ts'
import {panel,medallion,tablet,artPart} from './atelier.ts'
import {age,celebration,corona,flare,glow,unit} from './shine.ts'
import {backdrop} from './harbor.ts'
import {relic} from './tideArt.ts'
import {windEye,phaseCue,ray} from './seaFoes.ts'
import {goals,shelter} from './tideLesson.ts'
import {salvage} from './salvage.ts'
import {bench} from './bench.ts'
import {earned,forecast,lastCast,nextPort,spentTool,relayOptions} from './portGuide.ts'
import {weasel} from './leafFriend.ts'
import {crestWave} from './rigging.ts'
import {breaker} from './weather.ts'
import {tideCrown} from './keepsakes.ts'
import {finger} from './pictures.ts'
import {family,lands} from '../domain/content.ts'
import {starPrint} from './field.ts'
import {canTrain,power as learnedPower,rebounds,pearlGoal,trialBest,aim,affinity,board,codeOf,emptyRun,essence,familyId,gearFor,goal,havens,helpers,isBossPort,pearlAt,openPort,stars,surge,talents,tools} from '../domain/homeward.ts'
import {compareTurn,branches,focusCrystal,crystal,cells,depart,dyes,glyphs,glints,reflection,impact,pearl,reprise,resultStars} from './tideFeedback.ts'

const sea='#0c2747',rose='#ff8d83'


function vista(p:Paint,i:number,x:number,y:number,w:number,h:number){
  const c=p.c
  p.box(x,y,w,h,14,sea)
  c.save();c.clip();c.translate(x,y)
  backdrop(p,isBossPort(i)?11:i<4?[4,5,7,10][i]:8+i%4,w,h,.45)
  p.box(0,0,w,h,0,p.grad(0,h,'#00163866','#132d5822','#04294ac9','#031930'))
  c.restore()
}

// Keep the lighthouse and node aligned with the same main voyage selected by travel.
function mainCourse(p:Paint,total:number,x:number,y:number,w:number,primary:boolean){
  const area=Math.floor(total/6),node=(area+1)+'-'+(total%6+1)
  const yy=y+p.button('mainCourse','回主线，'+lands[area].name+' '+node,x,y,w,54)
  tablet(p,x,yy,w,54,primary?'#ffe897':'#25687d',primary?'#dd993d':'#103555',primary?gold:'#7fc7d7',primary)
  const col=primary?'#452805':white,c=x+w/2,a=w>=170?c-64:c-20
  p.circle(a,yy+27,17,ink,paper,1.5)
  p.icon('play',a+1,yy+27,21,gold)
  p.text((w>=170?lands[area].name+'   ':'')+node,c+17,yy+27,17,col,'center',w-41,900)
}

// A ray swims by rippling the leading and trailing edges in opposite phase.
// Its four eyes and centre gem change colour when the second swell arrives.
function buddy(p:Paint,k:number,x:number,y:number,r:number){
  if(!k)weasel(p,x,y,r,p.time,true)
  else{
    p.sprite(31,x,y+r*.48,r)
    glow(p,x+r*.28,y-r*.18,r*.39,gold,.7)
    artPart(p,'lamp',x+r*.28,y-r*.18,r*.27)
  }
}
function medal(p:Paint,x:number,y:number,lit:boolean[],r=9){
  lit.forEach((on,j)=>p.star(x+(j-1)*r*2.35,y+(j===1?-r*.28:0),r,on?gold:'#567188'))
}

export function homeward(p:Paint,u:Frame,w:number,h:number){
  if(u.panel==='sky'||u.panel==='wings'||u.panel==='twins'||u.panel==='twinBook'||u.panel==='ledger'){skyScreen(p,u,w,h);return true}
  if(u.panel==='sandbox'){laboratory(p,u,w,h);return true}
  if(u.panel==='pennants'){flagChart(p,u,w,h);return true}
  if(!['homeward','breakers','salvage'].includes(u.panel))return false
  const m=u.model,v=m.homeward,t=p.time,ctx=p.c,W=Math.min(w-12,496),l=(w-W)/2+16,b=W-32,c=w/2,Y=(h-516)/2
  const i=Number(u.focus),k=i===1?0:1,map=u.panel==='homeward',net=u.panel==='salvage'
  const timer=age(u,'expedition',850,Date.now()),tide=map&&u.tab===1
  const totalStars=(from:number,to:number)=>havens.slice(from,to).reduce((n,_,j)=>{
    const r=v.ports[j+from]?.best
    return n+(r?stars(board(j+from,r)!):0)
  },0)
  const open=(j:number)=>openPort(v,m.total,m.goldFleet,j)
  const caption=(s:string,y:number,col=paper,size=18)=>p.text(s,c,Y+y,size,col,'center',b-8,800,ink)
  const confetti=()=>{
    ctx.save();ctx.translate(l,Y+60);celebration(p,b,348,timer,gold,true);ctx.restore()
  }
  const pending=v.ports[i]?.run
  const spread=w<835&&!!u.tideTeam&&h>=650&&u.panel==='breakers'&&!u.tideReview&&(!pending||!board(i,pending)?.end)
  const playing=u.panel==='breakers'&&!u.tideReview&&(!pending||!board(i,pending)?.end)
  if(playing&&u.duo)return duoScreen(p,u,board(i,pending!)!,w,h)
  if(playing)return battlefield(p,u,w,h,spread)
  if(u.panel==='breakers'&&pending&&timer*850<270&&u.gated&&!u.tideReview){
    const hit=lastCast(i,pending)
    if(hit){
      const s=stagePlan(w,h,false)
      horizon(p,s,hit.before,h)
      depart(p,hit,s.l,s.crystalY-219,s.b,timer*850/270,!!board(i,pending)?.won)
      duetFlash(p,u,hit.before,hit.f,hit.j,hit.tool,s.l,s.b,s.crystalY,timer*850/270)
      return true
    }
  }
  panel(p,l-16,Y,W,516)
  const title=map?(tide?'六重潮汐':'逆潮归航'):net?k?'转灯接应':'乘叶接应':havens[i]
  p.heading=map&&!tide?'第二章 · '+title:title
  p.text(title,c,Y+33,22,gold,'center',b-94,800,ink)
  if(map){
    const rescue=[0,1,2,3].filter(n=>v.ports[n]?.best).length
    const text=tide?m.tideCrown?'王冠航线':'追着潮水找珍珠':v.ports[4]?.best?'外海获救，潮汐初现':rescue===4?'吞潮鳐追来了！':'第二章 · 外海求救 '+rescue+'/4'
    p.text(text,c,Y+54,13,mint,'center',b-108)
  }
  const bx=l+b-19,by=Y+33+p.button('close',map?'回港':'返回',bx-24,Y+9,48,48)
  medallion(p,bx,by,18,false);p.icon(map?'exit':'back',bx,by,20)
  if(map){
    const next=nextPort(v,m.total,m.goldFleet)
    const count=tide?totalStars(5,11):totalStars(0,5)
    const statY=Y+9+p.button('ledger','本地战绩，旧版与本版',l-5,Y+9,70,48)
    tablet(p,l-5,statY,70,47,'#1c526f','#10304a','#558292')
    p.star(l+9,statY+14,9,gold);p.text(String(count),l+26,statY+14,14,paper,'left')
    p.text('战绩',l+30,statY+34,13,mint)
    for(let j=0;j<(tide?6:5);j++){
      const id=tide?j+5:j,wide=!tide&&j===4,port=v.ports[id],locked=!open(id),boss=isBossPort(id)
      const split=wide&&festivalOpen(v)
      const x=l+(wide||j%2===0?0:(b+8)/2),bw=wide&&!split?b:(b-8)/2,top=Y+68+Math.floor(j/2)*97
      const best=port?.best&&board(id,port.best),sailing=port?.run&&!board(id,port.run)!.end
      if(split)raceDoor(p,u,x+bw+8,top,bw,89)
      const reward=locked||sailing?'':id===1&&!v.nets[0].endsWith('3')?'折叶鼬':id===3&&!v.nets[1].endsWith('3')?'背灯兽':
        id===0&&(!best||!best.pearls)?'回弹捞珠':tide&&(!best||stars(best)<3)?'追星':id===4&&!best?'潮汐':''
      const y=top+p.button('port-'+id,havens[id]+(sailing?' 继续':reward?' · '+reward:''),x,top,bw,89,locked)
      const rim=locked?'#44627b':id===next?gold:best?'#60baac':'#7cabc4'
      vista(p,id,x,y,bw,89)
      p.box(x,y,bw,89,14,locked?'#071d37bc':'#03133153',rim,id===next?3:1.4)
      const mid=x+bw*.5
      if(boss){
        if(id===10)windEye(p,mid,y+29,45,0,true)
        else ray(p,mid,y+30,64)
        if(locked){
          p.circle(x+bw-18,y+18,14,ink,'#94adbd')
          p.icon('lock',x+bw-18,y+18,19,paper)
        }
        if(wide&&!split)for(let n=0;n<4;n++){
          const xx=mid+(n<2?-1:1)*bw*(n%2?.394:.285),yy=y+51+Math.sin(t*2+n)*2
          if(v.ports[n]?.best)artPart(p,'boat',xx,yy,bw*.105)
          else p.icon('ship',xx,yy,bw*.091,'#afc5db')
        }
      }
      else if(locked)p.icon('lock',mid,y+28,27,paper)
      else relic(p,gearFor(id)[0],mid,y+27,38)
      if(best)medal(p,x+26,y+14,earned(best),6.7)
      if(boss&&best&&!sailing)for(const [n,key] of (['rush','rescue'] as const).entries()){
        const xx=mid+(n?1:-1)*(wide&&!split?bw*.21:46)
        p.circle(xx,y+32,10,ink,port?.[key]?gold:'#8d89be')
        if(port?.[key])p.star(xx,y+32,8,gold)
        else p.icon('lock',xx,y+32,12,paper)
      }
      if(tide&&m.tideCrown&&!sailing)for(const [a,key] of pennants.entries()){
        if(port?.[key])pennant(p,x+bw-14-20*a,y+17,key,true,.52)
      }
      if(id===next){
        const tx=x+bw-21,ty=y+22
        p.circle(tx,ty,14,gold,ink,2)
        p.icon('play',tx+1,ty,17,ink)
        flare(p,tx-10,ty-9,6+2*Math.sin(t*3),paper)
      }
      if(sailing&&id!==next)p.icon('play',x+bw-15,y+16,17,gold)
      if(id===next&&!best&&!sailing)flare(p,mid+18,y+13,7+Math.sin(3*t),gold)
      const hint=locked?(id<4?(id+1)+'-6':id===4?'救齐四船':''):sailing?'继续':best?(best.edition!==33?'旧 · ':'')+best.step+' 招':''
      p.text(havens[id],mid,y+57,16,locked?'#bdd3e2':white,'center',bw-6,800,ink)
      if(reward){
        if(id===1||id===3)buddy(p,id===1?0:1,mid-29,y+72,24)
        else if(tide)p.star(mid-25,y+75,9,gold)
        else pearl(p,mid-32,y+75,7)
        p.text(reward,mid+10,y+76,13,mint,'center',bw-36,800,ink)
      }else if(hint)p.text(hint,mid,y+76,13,locked?paper:gold,'center',bw-6,700,ink)
      else if(!locked)p.icon('go',mid,y+76,18,mint)
    }
    if(!tide){
      for(let n=0;n<2;n++){
        const id=1+n*2,got=v.nets[n].length===3,active=!!v.ports[id]?.best
        const x=l+n*(b+8)/2,bw=(b-8)/2,y=Y+362+p.button('net-'+id,helpers[n]+' 打捞',x,Y+362,bw,61,!active)
        tablet(p,x,y,bw,61,active?'#1d7381':'#244059',sea,active&&!got?gold:'#638da0',active&&!got)
        ctx.globalAlpha=active?1:.55;buddy(p,n,x+30,y+30,53);ctx.globalAlpha=1
        const xx=x+56+(bw-59)*.5
        p.text(active?helpers[n]:havens[id],xx,y+21,14,active?gold:paper,'center',bw-61)
        if(!active)p.icon('lock',xx,y+43,16,paper)
        else if(got){
          const busy=netView(v,n,m.lap).n<3
          p.icon(busy?'play':'reset',xx-24,y+43,15,mint)
          p.text(busy?'继续':n?'护盾':'首击 +1',xx+8,y+43,13,mint)
        }
        else p.text(n?'转灯接应':'乘叶接应',xx,y+43,14,white,'center',bw-57)
      }
    }else{
      const unlocked=count===18
      glow(p,c,Y+395,59,unlocked?gold:mint,.38)
      if(festivalOpen(v)){
        const flags=pennantCount(v),full=flags===12,part=full?(b-14)/3:(b-7)/2
        if(unlocked){
          const dy=Y+362+p.button('pennants','王冠航线，挑战旗 '+flags+' / 12',l,Y+362,part,62)
          tablet(p,l,dy,part,62,'#28626f',ink,gold,true)
          tideCrown(p,l+part/2,dy+19,29)
          p.text('夺旗 '+flags+'/12',l+part/2,dy+46,14,paper,'center',part-6)
        }else{
          p.star(l+part*.25,Y+394,13,gold)
          p.text(count+' / 18',l+part*.61,Y+394,18,paper)
        }
        if(full){
          const xx=l+part+7,dy=Y+362+p.button('sky','星鳐远航',xx,Y+362,part,62)
          tablet(p,xx,dy,part,62,'#67408a',ink,mint)
          starRay(p,xx+part/2,dy+18,32,v.sky?.skin)
          p.text('远航',xx+part/2,dy+45,15,gold)
        }
        raceDoor(p,u,l+b-part,Y+362,part,62)
      }else if(unlocked){
        const flags=pennantCount(v),full=flags===12,bw=full?b*.41:b
        const by=Y+362+p.button('pennants','王冠航线，挑战旗 '+flags+' / 12',l,Y+362,bw,62)
        tablet(p,l,by,bw,62,'#28626f','#142d4d',gold,true)
        tideCrown(p,l+30,by+31,36)
        if(full){
          p.text('12 / 12',l+bw*.68,by+32,14,paper)
          const x=l+bw+7,w=b-bw-7
          const yy=Y+362+p.button('sky','星鳐远航',x,Y+362,w,62)
          tablet(p,x,yy,w,62,'#67408a','#152d61',gold,true)
          starRay(p,x+36,yy+31,50,v.sky?.skin)
          p.text('星鳐远航',x+w*.67,yy+31,17,gold)
        }else{
          p.text('王冠航线',c-21,by+31,18,gold)
          p.text(flags+' / 12',l+b-58,by+31,16,white)
          p.icon('go',l+b-17,by+31,17,paper)
        }
      }else{
        p.star(c-86,Y+394,15,gold)
        p.text(count+' / 18',c-28,Y+394,21,gold)
        p.icon('go',c+27,Y+394,21,mint);tideCrown(p,c+75,Y+394,46)
      }
    }
    const hasWild=m.total>=19&&!m.locked,span=hasWild?(b-8)/2:b
    if(m.total<24&&!tide){
      const route=![0,1,2,3].some(j=>open(j)&&!v.ports[j]?.best)
      const width=hasWild||open(5)?(b-8)/2:b
      mainCourse(p,m.total,l,Y+441,width,route)
      if(open(5))p.pill('tideMap','六重潮汐   ›',l+b-width,Y+441,width,54,false,16)
      else if(hasWild)wildDoor(p,u,l+b-span,Y+441,span,54)
    }else{
      if(tide||open(5)){
        p.pill(tide?'rescueMap':'tideMap',tide?'回四岛救援':'六重潮汐   ›',l,Y+441,span,54,tide?next!==undefined&&next<5:next!==undefined&&next>=5,16)
      }else{
        const n=[0,1,2,3].filter(a=>v.ports[a]?.best).length
        p.box(l,Y+440,span,55,13,sea,'#497a94')
        if(n===4)breaker(p,l+25,Y+468,20,t)
        else artPart(p,'boat',l+25,Y+468+Math.sin(t*2)*2,40)
        p.text(n===4?'吞潮鳐！':'归港 '+n+'/4',l+span/2+18,Y+468,16,paper,'center',span-46)
      }
      if(hasWild)wildDoor(p,u,l+b-span,Y+441,span,54)
    }
    return true
  }
  if(net){
    const {n,round}=netView(v,k,m.lap),got=n===3,x=c+(k?1:-1)*b*.21,other=2*c-x
    vista(p,i,l,Y+65,b,347)
    const lake=Y+277+Math.sin(t*2)*4
    if(!got){
      salvage(p,u,k,n,l,Y,b,buddy)
      p.pill('back','返回',l,Y+441,b,54,false)
    }else{
      crestWave(p,x,lake+46,91,t)
      buddy(p,k,other,lake-83,Math.min(142,b*.39))
      glow(p,x,lake,93,gold,.66)
      artPart(p,k?'shield':'leaf',x,lake,91)
      artPart(p,'boat',c,lake+10,93)
      p.line([other,lake-32,other,lake-12,c,lake+17],mint,2)
      caption(round?helpers[k]+'  ·  '+(round+1)+' 网':helpers[k]+' · 海上支援',340,gold,22)
      if(round)for(let j=-1;j<=1;j++)p.star(c+j*37,Y+379,j?12:17,gold)
      else caption(k?'下场开船，自带护盾':'下场开船，首击 +1',379)
      p.pill('againNet','再一网',l,Y+441,b*.43,54,round>0,16)
      p.pill('back',round?'返回':'一起出发',l+b*.43+7,Y+441,b*.57-7,54,!round,17)
      confetti()
    }
    return true
  }
  const row=v.ports[i],run=row?.run??emptyRun(v,!!u.challenge),state=board(i,run)!
  const boss=isBossPort(i),f=Math.floor(u.tab/10)
  const chosen=m.roster.find(a=>a.id===familyId(f))!
  if(u.tideReview){
    p.heading='第 '+(u.tideReview.before.step+1)+' 招，'+u.tideReview.actual.hit.label+
      (u.tideReview.alternative?'，换一招，'+u.tideReview.alternative.hit.label:'')+
      (u.tideReview.extra?'，第 '+u.tideReview.extra.actual.after.step+' 招，'+u.tideReview.extra.actual.hit.label:'')
    reprise(p,u.tideReview,l,Y,b,id=>m.roster.find(a=>a.id===familyId(id))?.index)
    return true
  }
  if(state.end){
    const won=state.won,canHaul=won&&[1,3].includes(i)&&v.nets[k].length!==3
    vista(p,i,l,Y+66,b,346)
    const allGold=i>=5&&totalStars(5,11)===18
    const attempt=allGold?u.challenge:undefined
    const gotFlag=attempt&&qualifies(attempt,run,state)
    const flagBest=attempt&&row?.[attempt]
    glow(p,c,Y+189,131,won?gold:mint,.6)
    if(won){
      const tip=u.tideTip
      if(tip?.alternative)compareTurn(p,tip,l,Y+122,b,id=>m.roster.find(a=>a.id===familyId(id))?.index)
      else{
        if(canHaul){
          buddy(p,k,c-b*.31,Y+185,59)
          p.icon('go',c-b*.18,Y+191,18,mint)
        }
        crestWave(p,c,Y+256,136,t)
        if(boss)for(const d of [-2,-1,1,2])artPart(p,'boat',c+d*b*.19,Y+145+Math.abs(d)*12,43)
        wakeLights(p,v.festival?.wear,c-25,Y+248,104,t,m.cups)
        artPart(p,'boat',c,Y+206,130)
        if(state.pair&&state.paired){
          for(const [k,n] of [state.pair.lead,state.pair.mate].entries())p.sprite(m.roster.find(a=>a.id===familyId(n))!.index,c+(k?28:-28),Y+224,63)
        }else p.sprite(chosen.index,c,Y+230,87)
        if(run.aid&1)buddy(p,0,c-88,Y+233,77)
        if(run.aid&2)buddy(p,1,c+88,Y+233,77)
        if(allGold){
          const cy=Y+154-39*(1-timer)**2
          glow(p,c,cy,39,gold,.64)
          tideCrown(p,c,cy,47)
          flare(p,c+18,cy-8,7,gold)
        }
      }
      p.heading+='，救船成功，'+state.hearts+' 心，'+state.step+' 招，目标 '+goal(i)+' 招'+
        (pearlGoal(state)?'，珠 '+state.pearls+' 颗，目标 '+pearlGoal(state)+' 颗':'')
      const same=trialBest(row,attempt)
      const best=same&&board(i,same)
      if(state.friend&&state.helped){
        const id=state.friend,name=visitors[id-1]
        const y=Y+96+p.button('wildMemory',name+'助战，查看首次立功',c-98,Y+73,196,46)
        p.box(c-97,y-20,194,40,19,'#06203cef',gold,1.5)
        portrait(p,id,c-75,y,38,t)
        p.text(name+' · 留影',c+5,y,16,gold)
        p.icon('go',c+77,y,16,paper)
      }else if(best){
        p.box(c-83,Y+83,166,32,15,'#05213bdb')
        if(flagBest&&attempt)pennant(p,c-52,Y+99,attempt,true,.75)
        else medal(p,c-48,Y+99,earned(best),8)
        const higher=!attempt&&stars(best)>stars(state)
        p.text(higher?'历史最高星':(best.edition!==33?'旧 · ':'最佳 ')+best.step+' 招',c+28,Y+99,15,paper)
      }
      if(allGold&&pennantCount(v)===12)starRay(p,c+b*.316,Y+181,50,v.sky?.skin)
      if(boss)spoils(p,u,state,l,Y+260,b)
      else caption(gotFlag?(pennantCount(v)===12?'星鳐随航！':attempt==='solo'?'单宠夺旗！':'无工具夺旗！'):attempt?'小船平安归来':allGold&&stars(state)===3?'潮汐之冠！':i===4?'四船归港，珍珠随潮漂来！':i===10?'风眼平静了！':i<4?['救艇脱困！','渡船脱困，水下有动静！','冰路通了！','回港了，水下有灯光！'][i]:'船穿过了浪头！',282,gold,22)
      resultStars(p,state,l,Y+315,b,timer)
    }else{
      p.sprite(chosen.index,c,Y+244,139)
      crestWave(p,c,Y+235,106,t)
      caption('再来一次？',288,gold,23)
    }
    if(!won){
      for(let n=0;n<3;n++)p.icon('heart',c+(n-1)*24,Y+337,22,'#62718b')
      caption('迎着浪花打',382,mint)
    }
    // The stored best can be tried without sacrificing an ongoing or finished run.
    if(row?.best){
      const yy=Y+33+p.button('testBest','最佳战报，试另一招',l-4,Y+9,58,48)
      p.box(l-3,yy-21,56,42,14,'#163f53',mint,1.6)
      p.text('试招',l+25,yy,15,paper)
    }
    if(won&&allGold){
      for(const [n,key] of pennants.entries()){
        const xx=c+(n?1:-1)*(b*.5-24)
        const same=!!row?.[key]&&qualifies(key,run,state)
        if(same)glow(p,xx,Y+102,40,gold,.8)
        pennant(p,xx,Y+102,key,same,1)
      }
    }
    if(!won)p.pill('retryPort','再试一次',l,Y+441,b,54,true)
    else if(allGold){
      const part=(b-12)/3
      p.pill('retryPort','再挑战',l,Y+441,part,54,false,15)
      p.pill('back',u.stack.at(-1)?.panel==='pennants'?'返回':'航图',l+part+6,Y+441,part,54,false,15)
      if(pennantCount(v)===12)p.pill('sky','远航   ›',l+2*part+12,Y+441,part,54,true,16)
      else p.pill('pennants','夺旗',l+2*part+12,Y+441,part,54,true,16)
    }
    else{
      const early=m.total<24,span=early?(b-12)/3:b*.38
      p.pill('retryPort','再挑战',l,Y+441,span,54,false,16)
      if(early){
        p.pill(canHaul?'net-'+i:'back',canHaul?'接同伴':'航图',l+span+6,Y+441,span,54,canHaul,16)
        mainCourse(p,m.total,l+2*span+12,Y+441,span,!canHaul)
      }else p.pill(canHaul?'net-'+i:'back',canHaul?'接'+helpers[k]+'  ›':'回航图',l+span+8,Y+441,b-span-8,54,true)
      confetti()
    }
    return true
  }
  return true
}

function battlefield(p:Paint,u:Frame,w:number,h:number,spread:boolean){
  const i=Number(u.focus),m=u.model,run=m.homeward.ports[i]?.run??emptyRun(m.homeward,!!u.challenge)
  const state=board(i,run)!,boss=isBossPort(i),f=Math.floor(u.tab/10),tool=u.relicDrag?.tool??u.tab%10
  const tracking=m.tideCrown&&i>=5&&state.edition!==22&&u.challenge
  const good=!state.pair&&!state.friend&&Array.from({length:state.step},(_,n)=>n*3).every(n=>tracking==='solo'?run.log[n]===run.log[0]:run.log[n+2]==='0')
  const solo=tracking==='solo'&&good,bare=tracking==='bare'&&good
  const locked=solo&&state.step>0
  if(locked)spread=false
  const chosen=m.roster.find(a=>a.id===familyId(f))!
  const plan=stagePlan(w,h,spread),{l,b,c,size}=plan,t=p.time,ctx=p.c
  const timer=age(u,'expedition',850,Date.now())
  const wind=state.i===10&&state.wave===1
  const last=run.log&&timer<.62&&!p.pressed&&!u.relicDrag?lastCast(i,run):undefined
  // Once the board accepts a new decision the old impact can no longer
  // cover a badge or read like a prediction. Do not extend the input gate.
  const cast=u.gated?last:undefined
  const settling=!!cast&&!!state.turn
  const Y=plan.crystalY-219,sail=plan.sail+Math.sin(t*2)*2
  horizon(p,plan,state,h)
  if(cast&&state.turn===0&&timer*850<270&&u.gated){
    depart(p,cast,l,Y,b,timer*850/270,false)
    duetFlash(p,u,cast.before,cast.f,cast.j,cast.tool,l,b,Y+219,timer*850/270)
    return true
  }
  const pearlLane=pearlAt(state),lesson=i===0&&!bare&&m.total>=6&&state.edition===33&&pearlLane>=0&&!state.spent
  const danger=surge(state),xs=[0,1,2].map(n=>l+b*(n+.5)/3)
  if(boss){
    ctx.save()
    ctx.beginPath();ctx.rect(0,0,plan.width,plan.end);ctx.clip()
    p.box(0,0,plan.width,plan.end,0,p.grad(0,plan.end,state.wave?'#5f143cd9':'#172468bb','#192a5ca8','#0021408a'))
    for(const dir of [-1,1]){
      const xx=c+b*.36*dir,yy=sail+8*Math.sin(t*2+dir)
      if(state.wave){
        glow(p,xx,yy,65,'#a38aff',.67)
        p.line([xx,45,xx-dir*14,yy-28,xx,yy-34,xx-dir*23,yy+4],paper,1.7)
      }
      ctx.save();ctx.translate(xx,yy);ctx.scale(dir,1);ctx.globalAlpha=.63
      breaker(p,0,0,29,t);ctx.restore()
    }
    ctx.restore()
  }
  cables(p,plan,state,xs,settling?-1:danger)
  if(boss){
    if(i===10&&state.edition!==22)windEye(p,c,sail-1,Math.min(165,b*.263),state.turn,!!state.wave)
    else{
      const recoil=last?Math.sin(Math.PI*Math.min(1,Math.max(0,(timer-.13)/.48))):0
      ray(p,c,sail-1,Math.min(178,b*.26),!!state.wave,recoil,last?1-last.j:0)
    }
    if(!settling)phaseCue(p,state,xs,Y,tool,sail)
  }else{
    const r=plan.size
    adrift(p,c,sail,86*r,state.left.filter(n=>n>0).length,i===2||i===7)
    if(!state.step&&sail-43*r>108){
      const captionY=sail-54*r
      p.box(c-68,captionY-11,136,23,10,'#021a38db')
      p.text(tool>=7?'追浪':tool>=5?'护航':lesson?'敲珠能挡浪':i<5?'点晶石解绳':'解绳   ·   捞珍珠',c,captionY,14,white)
    }
    if(run.aid&1){
      buddy(p,0,c-51*r,sail+12,42*r)
      if(!state.step)p.text('+1',c-69*r,sail-7*r,16,gold,'center',33,900,ink)
    }
    if(run.aid&2){
      buddy(p,1,c+51*r,sail+12,42*r)
      if(state.ward)artPart(p,'shield',c+68*r,sail-4*r,20)
    }
  }
  navigation(p,state,plan.width,plan.wide)
  goals(p,state,l,b,!!tracking)
  if(tracking){
    p.box(c-50,46,100,30,13,ink,good?gold:'#df8880')
    pennant(p,c-35,61,tracking,good,.6)
    if(tracking==='solo'){
      p.text('单宠',c-5,61,13,paper)
      for(let j=0;j<3;j++)p.star(c+16+j*10,61,5,gold)
    }else{
      p.text('禁工具',c,61,13,paper)
      p.icon('heart',c+26,61,12,rose);pearl(p,c+39,61,6)
    }
    if(!good)p.icon('exit',c-34,61,16,'#ff9b86')
  }
  const pointed=u.relicDrag?(p.hover?.startsWith('crystal-')?p.hover:''):(p.pressed||p.hover||'')
  const hovered=pointed.startsWith('crystal-'+state.step+'-')?Number(pointed.at(-1)):-1
  const team=m.roster.map(a=>codeOf(a.id))
  const relays=solo||u.tideTeam&&!spread&&!plan.wide?[]:relayOptions(state,f,tool,team)
  const relay=relays.find(a=>a.id===pointed||'shadow-'+a.id===pointed)
  const candidate=pointed.startsWith('bring-')?Number(pointed.slice(6)):f
  const active=relay?.f??(team.includes(candidate)?candidate:f)
  const safePearl=pearlLane>=0&&forecast(state,active,pearlLane,tool).hearts>=0
  const autoAim=safePearl&&(tool||active!==f||state.previous>=0&&state.previous!==active)?pearlLane:danger
  const first=tool>=7?u.bouncing:undefined
  const links=first===undefined?[]:rebounds(state,first,tool)
  const target=first??relay?.j??(state.left[hovered]?hovered:autoAim)
  const side=links.indexOf(hovered)
  const showing=tool+(side===1?1:0)
  const actor=m.roster[team.indexOf(active)]??chosen
  const preview=relay?.hit??forecast(state,active,target,active!==f&&tool>=5?0:showing)
  const split=preview.damage.filter(Boolean).length>1
  const demo=lesson&&!settling&&!relay&&tool===1&&target===pearlLane&&pearlLane!==danger&&preview.damage[danger]>0
  const focusHammer=lesson&&!tool&&hovered<0&&!relay&&active===f
  if(!demo&&!wind&&!settling)branches(p,xs,Y+219,target,preview.damage)
  for(let j=0;j<3;j++){
    const xx=xs[j],power=state.left[j],hot=danger===j&&!settling
    if(!power){
      if(!settling||!cast?.damage[j]){
        glow(p,xx,Y+219,30,mint,.42)
        p.icon('check',xx,Y+217,25,mint)
        crestWave(p,xx,Y+234,42,t)
      }
      continue
    }
    const mark=affinity(state,j),a=target===j?preview:forecast(state,f,j,tool),catchable=a.pearl
    if(!wind&&catchable&&!settling&&a.hearts>=0)glints(p,xx+14*size,Y+219-30*size,l+b-13-state.pearls*20,l+b-5)
    const link=links.includes(j)
    const bounce=link?forecast(state,f,target,tool+links.indexOf(j)):undefined
    const hint=bounce?'接力 '+bounce.label:first===j?'重选':a.label
    const own=bounce??a
    const selecting=first===undefined&&tool>=7&&rebounds(state,j,tool).length>0
    const cancel=first===j&&!link,blocked=first!==undefined&&!link&&!cancel
    const effect=cancel?'取消选择':blocked?'不可接力':selecting?'选择下一颗晶石':
      (own.damage[j]>=power?'解开绳子':'还剩 '+(power-own.damage[j])+' 格')+(own.hearts<0?'，失去一颗心':'')
    const down=p.button('crystal-'+state.step+'-'+j,hint+'，'+essence[mark]+'晶，'+effect,xx-b/6+2,Y+219-56*size,b/3-4,121*size,blocked)
    const yy=Y+219+down
    ctx.save();ctx.translate(xx,yy);ctx.scale(size,size);ctx.translate(-xx,-yy)
    if(hot){
      breaker(p,xx-24,yy-42+2*Math.sin(3*t),18,t)
      crestWave(p,xx,yy+27,54,t)
      p.circle(xx,yy,36,'#0e47677f',demo?mint:gold,2.5)
      if(!demo&&!focusHammer)corona(p,xx,yy,38,t,gold)
      if(!demo&&!focusHammer)p.line([xx-8,yy-50,xx,yy-40,xx+8,yy-50],gold,4)
    }
    const n=settling?0:preview.damage[j],echo=n>0&&j!==target
    if(!settling&&j===target&&!hot)p.circle(xx,yy,32,'#194b6855',white,2)
    if(echo)p.circle(xx,yy,31,'#0c345980',mint,2)
    if(wind&&n>0)focusCrystal(p,xx,yy,echo)
    crystal(p,xx,yy,hot?30:26,settling&&u.gated?affinity(cast.before,j):mark)
    if(a.sheltered&&!settling){
      p.circle(xx,yy,32,'#73ffe927',mint,2.5)
      shelter(p,xx-21,yy-25,14)
    }
    if(catchable&&!settling){
      pearl(p,xx+14,yy-22+2*Math.sin(3*t),11)
      if(a.hearts>=0&&!a.sheltered){
        if(!a.ward){
          p.line([xx+17,yy-33,xx+26,yy-40,xx+31,yy-30],mint,2)
          glow(p,xx+24,yy-12,26,mint,.5)
        }
        p.circle(xx+25,yy-9,9,ink,mint,1)
        artPart(p,'shield',xx+25,yy-9,13)
        if(a.ward)p.line([xx+19,yy-3,xx+30,yy-15],gold,2)
      }else if(a.hearts<0){
        p.circle(xx+26,yy-7,11,ink,rose,1.6)
        p.icon('heart',xx+26,yy-7,16,rose)
        p.line([xx+27,yy-15,xx+24,yy-8,xx+28,yy-8,xx+25,yy-1],ink,1.8)
      }
    }
    if(!a.sheltered&&a.trick&&!echo&&!settling&&a.trick!=='回弹'){
      const tx=xx-22
      p.circle(tx,yy-13,12,ink,mint,1.5)
      if(tool>=7)p.icon('bolt',tx,yy-13,16,gold)
      else if(a.trick==='破冰')p.icon('sword',tx,yy-13,16,gold)
      else artPart(p,'shield',tx,yy-13,16)
    }
    if(a.wind&&!echo&&!settling){
      for(let k=0;k<2;k++){
        const q=xx-26+k*9
        p.line([q-5,yy+12,q+2,yy+17,q-5,yy+22],gold,3)
      }
    }
    if(!settling&&own.help&&!blocked&&!selecting&&!cancel)gem(p,own.help,xx+24,yy+13,13,true)
    cells(p,xx,yy+33,power,n,echo,b/(3*size))
    if(settling){ctx.restore();continue}
    const yy2=yy+52
    // Echoes in the eye of the storm are part of the same equation as
    // the focused crystal. A press changes the focus before committing.
    // Keep independent choices for the second step of a rebound.
    const splash=wind&&echo&&!bounce&&first===undefined&&!selecting
    const hit=splash?n:own.damage[j]
    const loss=!splash&&own.hearts<0,open=hit>=power
    const tint=loss?rose:open||splash?mint:paper
    if(cancel||blocked||selecting){
      p.box(xx-40,yy2-11,80,23,11,ink,blocked?'#446e88':gold)
      p.text(cancel?'重选':blocked?'—':'选起点',xx,yy2,14,blocked?paper:gold)
    }else{
      p.box(xx-40,yy2-11,80,23,11,splash?'#063936':ink,loss?rose:open||splash?mint:'#446e88')
      if(splash){
        for(const dx of [-3,3])p.line([xx-31+dx,yy2+4,xx-27+dx,yy2-4],mint,2)
      }else if(loss)p.icon('heart',xx-29,yy2,14,rose)
      else if(own.ward||hot||own.release||own.sheltered)artPart(p,'shield',xx-29,yy2,14,16)
      else p.icon('sword',xx-29,yy2,14,paper)
      p.text(loss?'−1':open?'✓':'−'+hit,xx-13,yy2,13,tint,'center',18)
      p.line([xx-1,yy2-6,xx-1,yy2+6],'#678899',1)
      p.text(open?'解开':'剩'+(power-hit),xx+18,yy2,14,open?mint:paper,'center',32)
    }
    const badgeX=xx+(wind?-17:21),badgeY=yy-(wind?0:35)
    if(link){
      p.circle(xx,yy,35,'#56ffe016',mint,2.5)
      p.circle(badgeX,badgeY,12,ink,gold,1.5)
      p.text('2',badgeX,badgeY,15,gold)
      if(!wind&&j===(links.includes(danger)?danger:links[0]))finger(p,xx+15,yy+6,t)
    }else if(first===j){
      p.circle(badgeX,badgeY,12,ink,mint)
      p.text('1',badgeX,badgeY,15,mint)
    }else if(demo&&catchable&&!u.relicDrag){
      relic(p,1,xx-20,yy-40+Math.sin(t*4)*4,33)
      finger(p,xx+16,yy+4,t)
    }
    else if(hot&&!state.step&&i===0&&!lesson&&first===undefined)finger(p,xx+21,yy+2,t)
    ctx.restore()
  }
  if(demo){
    const a=xs[pearlLane],b=xs[danger],sgn=Math.sign(b-a),y=Y+172
    const from=a+sgn*18,to=b-sgn*14,via=(from+to)/2
    const path=[from,y-1,via,y-16,to,y-1]
    p.line(path,ink,7);p.line(path,mint,3)
    p.line([to-8*sgn,y-9,to,y-1,to-10*sgn,y+3],mint,3)
    const q=u.reduced?.5:t*1.3%1
    flare(p,from+(to-from)*q,y-1-15*(1-Math.abs(q*2-1)),6,white)
    artPart(p,'shield',b,y+3,25)
  }
  const beat=Math.min(1,timer*850/(cast&&cast.tool>=10?270:115))
  onDeck(p,u,plan,actor,state,xs,settling?cast:undefined,beat,!!relays.length)
  if(state.friend){
    const id=state.friend,lit=!!(cast?.help||preview.help)
    const room=plan.below-(relays.length?46:0),small=room<55
    const X=small?c-Math.min(plan.width-120,220)/2+18:c-Math.min(b*.204,plan.wide?117:79)
    const r=small?14:Math.min(32,room*.28),y=small?29:plan.end-r-12
    gem(p,id,X,y,r,lit)
    if(state.helped&&!cast?.help)p.icon('check',X+r*.67,y+r*.57,r*.86,gold)
    if(cast?.help){
      const xx=xs[cast.j]
      glow(p,xx,Y+219,60,gold,.75)
      portrait(p,id,xx,Y+219-22*beat,48,t)
    }
  }
  if(!settling||!u.gated)for(const move of relays){
    const xx=xs[move.j],mate=m.roster[team.indexOf(move.f)]
    const y=plan.crystalY+size*66+25
    const dy=p.button('shadow-'+move.id,mate.name+'接力，'+move.hit.label,xx-43,y-22,86,44)
    reflection(p,xx,y+dy,mate.index,state.left[move.j],move.hit.damage[move.j],relay===move)
  }
  // A star companion can answer the first call, including across a boss transition.
  const mate=(a:typeof chosen)=>{
    const page=m.field.find(v=>v.id===a.id)
    const special=learnedPower(atSeaPath(state.pair,codeOf(a.id),page?.path),a.form),stamped=page?.found.length===3
    return {a,special,stamped,ok:canTrain(state,codeOf(a.id),special,stamped)}
  }
  const own=mate(chosen),assist=state.trained&&!own.ok&&!solo?m.roster.map(mate).find(a=>a.ok):undefined
  const {a,special,stamped,ok}=assist??own
  if(special&&state.edition===33&&!bare){
    const x=l+3,top=Math.max(80,Math.min(sail-27,plan.crystalY-58*size-63)),on=tool>=5
    const name=special<7?'护航':'追浪',call=!!(state.trained&&ok)
    const y=top+p.button('petPower-'+a.id,a.name+' '+name+(!ok?' 已使用':on?' 收起':call?' 接力':' 一次'),x,top,80,56,!ok)
    ctx.save()
    if(!ok)ctx.globalAlpha=.65
    tablet(p,x,y,80,56,on?'#24837d':call?'#695085':'#113d61',ink,on||call?gold:mint,on||call)
    if(call)p.sprite(a.index,x+21,y+36,34)
    relic(p,special,x+(call?54:39),y+18,26)
    p.text(call&&!on?'接力':name,x+40,y+43,14,on||call?gold:paper)
    if(stamped)starPrint(p,x+5,y+5,10)
    if(!ok)p.icon('check',x+65,y+12,16,mint)
    else if(on)p.icon('exit',x+69,y+10,13,gold)
    else if(!call)p.text('1',x+66,y+13,14,gold)
    ctx.restore()
  }
  if(!settling&&!u.tideTeam)duoButton(p,u,state,l+b-80,Math.max(i>=5||i===0?105:79,Math.min(sail-24,plan.crystalY-58*size-56)))
  if(settling)impact(p,cast,xs,Y,beat,false,true)
  if(settling)duetFlash(p,u,cast.before,cast.f,cast.j,cast.tool,l,b,Y+219,beat)
  {
  const l=plan.dock,b=plan.dockW,c=l+b/2
  let Y=plan.top-294
  const crewOpen=u.tideTeam&&!plan.wide&&!locked
  if(plan.wide){
    const by=plan.top-18,cols=m.roster.length===1?1:2
    const rows=Math.ceil(m.roster.length/cols),rw=(b-(cols-1)*7)/cols
    const rh=Math.min(81,(by-112)/Math.max(rows,4))
    p.text('出战伙伴',c,48,20,gold)
    for(let n=0;n<chosen.form;n++)p.star(c+(n-(chosen.form-1)/2)*20,73,7,gold)
    const top=88+(by-96-rows*rh)*.5
    m.roster.forEach((pet,j)=>{
      const id=codeOf(pet.id),on=f===id,x=l+j%cols*(rw+7),yy=top+Math.floor(j/cols)*rh
      const hit=forecast(state,id,target,id!==f&&tool>=5?0:tool)
      const y=yy+p.button('bring-'+id,pet.name+'，'+talents[id]+'，'+hit.label,x,yy,rw,rh-6,locked)
      ctx.save()
      if(locked&&!on)ctx.globalAlpha=.42
      tablet(p,x,y,rw,rh-6,on?'#2e836f':'#193c60',sea,on||id===nextPartner(state)?gold:'#44748a',on||id===nextPartner(state))
      const cy=y+(rh-6)/2
      p.sprite(pet.index,x+27,cy+22,Math.min(49,rh-11))
      if(on){p.circle(x+12,cy-12,9,ink,gold);p.icon('check',x+12,cy-12,11,gold)}
      else if(id===nextPartner(state))p.icon('go',x+11+2*Math.sin(t*5),cy-13,16,gold)
      p.text(pet.name,x+54,cy-10,14,on?gold:white,'left',rw-60)
      if(hit.hearts<0)p.icon('heart',x+62,cy+11,15,rose)
      else artPart(p,'shield',x+62,cy+11,13,16)
      p.text(hit.hearts<0?'−1':'×'+hit.total,x+75,cy+11,15,hit.total>preview.total?mint:paper,'left')
      if(locked&&!on)p.icon('lock',x+rw-18,cy+9,15,paper)
      else if(hit.total>preview.total&&hit.hearts>=0)p.text('↑',x+rw-19,cy+10,18,mint)
      ctx.restore()
    })
    p.line([l+10,by,c,by+4,l+b-10,by],'#87bacc',1)
    p.star(c,by+4,8,gold)
  }
  const spent=spentTool(state,run.log)
  const list=gearFor(i),bw=(b-6*(list.length-1))/list.length
  for(const [j,a] of list.entries()){
    const lock=!!bare||state.spent||m.total<6*a,x=l+j*(bw+6),on=a===tool
    const y=Y+294+p.button('relic-'+a,tools[a-1]+(lesson?'，敲珠回弹挡浪':'')+(on?' 收起':spent===a?' 已使用':lock?' 不可用':' 使用'),x,Y+294,bw,56,lock)
    tablet(p,x,y,bw,56,on?'#298f82':lock?'#22394c':'#245979',sea,on?gold:lock?'#41536a':'#80c9d3',on)
    ctx.globalAlpha=lock?.46:1
    if(boss){
      relic(p,a,x+bw/2,y+20,29)
      p.text(tools[a-1],x+bw/2,y+43,13,on?gold:paper,'center',bw-5)
    }else if(lesson&&tool<5){
      const col=on?gold:mint
      p.box(x+1,y+1,bw-2,54,13,'#07877733',col,2.2)
      relic(p,a,x+31,y+28,41)
      p.text(tools[0],x+57,y+28,17,paper,'left',63)
      const px=x+bw-113
      pearl(p,px,y+28,12);p.icon('go',px+26,y+28,18,col)
      breaker(p,px+53,y+25,14,t)
      artPart(p,'shield',px+71,y+29,19)
      if(!on)finger(p,x+36,y+35,t)
    }else{
      relic(p,a,x+31,y+28,38)
      p.text(tools[a-1],x+61,y+28,18,on?gold:paper,'left')
      p.text(['','重击 +2','双击','全体 +1','挡浪'][a],x+bw-42,y+28,15,gold,'right')
    }
    ctx.globalAlpha=1
    if(!state.spent&&lock||on||spent===a)p.icon(lock&&!state.spent?'lock':'check',x+bw-14,y+(boss?14:28),17,lock?paper:gold)
  }
  if(plan.wide)Y+=14
  const name=crewOpen?'‹   收起':actor.name+'   ·   '+(preview.trick||talents[active])
  if(crewOpen){
    p.button('foldTide','收起全队',l,Y+351,b*.49,45)
    p.box(l,Y+354,b*.44,34,11,'#215870','#6fd3dc')
  }
  if(!crewOpen&&state.pair&&(!state.paired||cast?.tandem)){
    const a=state.pair,ready=state.previous===a.lead
    const width=Math.min(b*.27,119)
    duoMark(p,u,a,l+width/2,Y+370,width,!!(cast?.tandem||preview.tandem))
    p.text(cast?.tandem||preview.tandem?pairName(a):ready?'接力':'先手',l+width+2,Y+370,15,gold,'left',b*.48-width)
  }else p.text(name,l+4,Y+370,16,preview.gift?gold:paper,'left',b*.49)
  const result=preview.total
  const badge=preview.pearl?'捞珠':target===danger?'拦浪':preview.release?'断缆':'出击'
  const equation=split?[preview.damage[target],...preview.damage.filter((n,k)=>n&&k!==target)].join('+')+'='+result:'×'+result
  const warn=preview.hurt||preview.heal||preview.ward
  const room=b*.49-(warn?36:4)
  if(warn){
    const x=l+b-21
    if(preview.ward){
      artPart(p,'shield',x,Y+370,19);p.line([x-8,Y+378,x+8,Y+362],gold,2)
    }else{
      p.icon('heart',x-7,Y+370,16,rose)
      p.text(preview.hearts<0?'−1':preview.hearts?'+1':'=',x+11,Y+370,13,preview.hearts<0?rose:mint)
    }
  }
  p.text(badge+'  '+equation,l+b-(warn?37:4),Y+370,16,mint,'right',room)
  if(locked){
    // A single runner stays on the deck. Track all three parts of a perfect rescue.
    const yy=plan.top+(plan.wide?172:148)
    const best=m.homeward.ports[i]?.solo
    p.box(l,yy-33,b,68,16,'#0c3650',gold,1.6)
    p.sprite(chosen.index,l+37,yy+28,58)
    for(let j=0;j<3;j++)p.icon('heart',l+78+20*j,yy,18,j<state.hearts?rose:'#677790')
    for(let j=0;j<pearlGoal(state);j++)pearl(p,l+153+j*24,yy,10,j<state.pearls)
    p.icon('sword',l+b-83,yy,18,paper)
    p.text(state.step+' / '+goal(i),l+b-40,yy,16,gold)
    if(!plan.wide&&best)p.text('最佳  '+best.log.length/3+' 招',c,yy+50,15,mint)
  }else if((!crewOpen||spread)&&m.roster.length>1)bench(p,u,state,run.log,f,tool,l,Y,b,plan.wide,!!solo)
  if(!locked&&!plan.wide&&(crewOpen||m.roster.length===1)){
    const count=Math.min(5,m.roster.length),ww=Math.min((b-(count-1)*6)/count,75)
    m.roster.forEach((pet,j)=>{
      const id=codeOf(pet.id),on=f===id,many=m.roster.length>5
      const len=Math.min(count,m.roster.length-5*Math.floor(j/5)),h=many?48:99
      const x=c+(j%5-len*.5)*(ww+6)+3,top=Y+(spread?455:397)+Math.floor(j/5)*51
      const y=top+p.button('bring-'+id,pet.name+' '+talents[id],x,top,ww,h)
      const color=essence.indexOf(family(pet.id).element),xx=x+ww*.5
      const test=aim(state,id,target,id!==f&&tool>=5?0:tool)
      tablet(p,x,y,ww,h,on?'#2d8f9b':'#163e55',sea,on||id===nextPartner(state)?gold:'#32647c',on||id===nextPartner(state))
      p.sprite(pet.index,xx,y+(many?44:68),Math.min(ww,many?45:64))
      p.circle(x+10,y+10,9,ink,dyes[color])
      artPart(p,glyphs[color],x+10,y+10,13,14)
      if(on){p.circle(x+ww-8,y+8,8,gold);p.icon('check',x+ww-8,y+8,13,ink)}
      else if(id===nextPartner(state))p.icon('go',x+ww-9,y+11,16,gold)
      if(!many)p.text(pet.name,xx,y+82,14,on?gold:paper,'center',ww-3)
      const d=test.damage.reduce((sum,a)=>sum+a,0)
      if(d>result){p.circle(x+ww-8,y+h-9,9,mint);p.text('↑',x+ww-8,y+h-9,15,ink)}
    })
  }
  }
  if(u.relicDrag?.moving){
    const {x,y,tool}=u.relicDrag
    const xx=Math.max(22,Math.min(w-22,x)),yy=Math.max(22,y-40)
    glow(p,xx,yy,31,hovered>=0?mint:gold,.75)
    relic(p,tool,xx,yy,42)
  }
  return true
}
