import {rematch} from './rematch.ts'
import {previewRun,pilotAllowed} from '../domain/homeward.ts'
import {watchScreen,guidingLights} from './changeWatch.ts'
import {waveTable} from './waveSwap.ts'
import {pin,flagship} from './shipDress.ts'
import {sail,sailBook,sailCards,sailWin,courseButton,showSails,tourButton,flotilla} from './sailAlbum.ts'
import {familiar as wingPet} from './starPets.ts'
import {medal as wingMark} from './fieldArt.ts'
import {trackingDuo,practicePanel} from './sealLesson.ts'
import {train as wakeLights} from './seaLights.ts'
import {nextPartner,pairName,atSeaPath} from '../domain/tandem.ts'
import {duoMark} from './bond.ts'
import {gameIcon} from './arcade.ts'
import {gem,portrait} from './wildArt.ts'
import {visitors} from '../domain/wild.ts'
import {partners,duetFlash,duoButton,duoScreen,spoils,rescueBanner} from './duo.ts'
import {flagChart,laboratory,pennant} from './challenge.ts'
import {pennants,pennantCount,qualifies,weaveAt,weaveGoal} from '../domain/homeward.ts'
import {skyScreen} from './starSea.ts'
import {netView} from '../domain/shoals.ts'
import {starRay} from './wakePrize.ts'
import {adrift} from './shoal.ts'
import {stagePlan,horizon,cables,onDeck,navigation} from './oceanStage.ts'
import {person,type Frame} from './model.ts'
import {type Paint,gold,ink,mint,paper,white} from './paint.ts'
import {panel,medallion,tablet,artPart} from './atelier.ts'
import {age,celebration,corona,flare,glow,unit} from './shine.ts'
import {backdrop} from './harbor.ts'
import {relic} from './tideArt.ts'
import {windEye,phaseCue,ray} from './seaFoes.ts'
import {goals,shelter} from './tideLesson.ts'
import {salvage} from './salvage.ts'
import {bench} from './bench.ts'
import {earned,forecast,lastCast,nextPort,spentTool,relayOptions,sailingChoices,counterLane} from './portGuide.ts'
import {weasel} from './leafFriend.ts'
import {crestWave} from './rigging.ts'
import {breaker} from './weather.ts'
import {tideCrown} from './keepsakes.ts'
import {finger} from './pictures.ts'
import {family,lands} from '../domain/content.ts'
import {starPrint} from './field.ts'
import {canTrain,power as learnedPower,rebounds,pearlGoal,trialBest,aim,affinity,board,codeOf,emptyRun,essence,familyId,gearFor,goal,havens,helpers,isBossPort,pearlAt,openPort,stars,surge,talents,tools} from '../domain/homeward.ts'
import {raceTurn,balance,compareTurn,branches,focusCrystal,crystal,cells,depart,dyes,glyphs,glints,reflection,impact,pearl,reprise,resultStars} from './tideFeedback.ts'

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
  const col=primary?'#452805':white,c=x+w/2,a=x+22
  p.circle(a,yy+27,17,ink,paper,1.5)
  artPart(p,'beacon',a,yy+27,23,29)
  if(w<160){
    p.text(lands[area].name,c+18,yy+17,14,col,'center',w-46)
    p.text(node,c+18,yy+37,17,col,'center',w-46,900)
  }else p.text(lands[area].name+'  '+node,c+18,yy+27,17,col,'center',w-46,900)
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

// A view is replaced after every transaction. Keep search out of the
// animation loop and never put the suggested line into the save.
const linesByView=new WeakMap<Frame['model'],WeakMap<object,ReturnType<typeof rematch>>>()
function nextLine(u:Frame,i:number){
  const m=u.model,pick=u.tideReview?.alternative
  if(!pick||u.challenge||pick.after.i!==i)return
  let lines=linesByView.get(m)
  if(!lines){lines=new WeakMap();linesByView.set(m,lines)}
  if(!lines.has(pick))lines.set(pick,rematch(i,m.homeward,m.roster.map(x=>codeOf(x.id)),m.total,pick))
  return lines.get(pick)
}
export function homeward(p:Paint,u:Frame,w:number,h:number){
  if(u.panel==='sky'||u.panel==='wings'||u.panel==='twins'||u.panel==='twinBook'||u.panel==='ledger'){skyScreen(p,u,w,h);return true}
  if(u.panel==='sandbox'){laboratory(p,u,w,h);return true}
  if(u.panel==='pennants'){flagChart(p,u,w,h);return true}
  if(!['homeward','breakers','salvage','bannerBook'].includes(u.panel))return false
  if(h<282){
    p.pane(0,0,h/282,w*282/h,282,()=>homeward(p,u,w*282/h,282))
    return true
  }
  // Choose a captain in screen space, before the narrow battle board is scaled.
  if(u.panel==='breakers'&&!u.duo&&!u.waveSwap&&!u.sealLesson&&u.retryLog===undefined&&!u.tideReview&&!u.gated&&!u.challenge){
    const port=Number(u.focus),active=u.model.homeward.ports[port]?.run
    if(active?.helm&&active.log){
      const b=board(port,active)
      if(b&&!b.end&&watchScreen(p,u,w,h,b))return true
    }
  }
  if(h<530&&w<590){
    p.pane(0,0,h/530,w*530/h,530,()=>homeward(p,u,w*530/h,530))
    return true
  }
  if(u.panel==='breakers'&&u.waveSwap){waveTable(p,u,w,h);return true}
  if(u.panel==='bannerBook')return sailBook(p,u,w,h)
  const side=h<530,W=Math.min(side?(w-14)/2:w-12,496),dx=side?W+4:0
  const m=u.model,v=m.homeward,t=p.time,ctx=p.c,l=(w-W-dx)/2+16,b=W-32,c=(w-dx)/2,Y=(h-(side?259:516))/2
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
  if(net&&side){
    // Keep the ray, controls and trace in one coordinate system.
    const {n,round}=netView(v,k,m.lap),got=n===3
    const left=l+dx,centre=c+dx,water=(h-347)/2
    panel(p,l-16,Y,W,259)
    p.heading=k?'转灯接应':'乘叶接应'
    p.text(got?helpers[k]:p.heading,c,Y+33,22,gold)
    vista(p,i,left,water,b,347)
    if(!got){
      if(round)artPart(p,'boat',c,Y+112,90)
      else{
        artPart(p,'boat',c-59,Y+112,72)
        p.icon('go',c,Y+112,22,mint)
        artPart(p,k?'shield':'leaf',c+59,Y+112,54)
      }
      p.pill('back','返回',l+14,Y+191,b-28,52,false)
      salvage(p,u,k,n,left,water-65,b,buddy)
    }else{
      const lake=water+188+Math.sin(t*2)*4
      crestWave(p,centre,lake+48,106,t)
      buddy(p,k,centre,lake-84,139)
      glow(p,centre,lake,93,gold,.66)
      artPart(p,'boat',centre,lake+10,119)
      artPart(p,k?'shield':'leaf',c,Y+99,85)
      if(round)for(let j=-1;j<=1;j++)p.star(c+j*37,Y+156,j?12:17,gold)
      else caption(k?'下场开船，自带护盾':'下场开船，首击 +1',156)
      p.pill('againNet','再一网',l,Y+191,b*.43,52,round>0,16)
      p.pill('back',round?'返回':'一起出发',l+b*.43+7,Y+191,b*.57-7,52,!round,17)
      if(!u.reduced)celebration(p,w,h,timer,gold,true)
    }
    return true
  }
  if(u.panel==='breakers'&&u.retryLog!==undefined&&pending){
    const saved=board(i,pending)!,x=w/2,B=Math.min(388,w-36),L=x-B/2,top=(h-202)/2,half=(B-10)/2
    p.heading='重开这场？'
    panel(p,L-10,top,B+20,202)
    p.text(p.heading,x,top+31,20,gold)
    p.text(havens[i]+'   ·   '+saved.step+' 招',x,top+66,17,paper)
    for(let j=0;j<3;j++)p.icon('heart',x-74+j*20,top+104,18,saved.hearts>j?rose:'#43647a')
    pearl(p,x+3,top+104,10);p.text(String(saved.pearls),x+24,top+104,16,paper)
    p.text('绳 '+saved.left.filter(n=>!n).length+'/3',x+66,top+104,16,mint)
    p.pill('keepCrossing','接着玩',L,top+135,half,49,true,17)
    p.pill('resetCrossing','从头打',L+half+10,top+135,half,49,false,17)
    return true
  }
  if(u.panel==='breakers'&&u.sealLesson){practicePanel(p,u,w,h);return true}
  if(playing&&u.duo)return duoScreen(p,u,board(i,pending!)!,w,h)
  if(playing){
    battlefield(p,u,w,h,spread)
    return true
  }
  if(!side&&u.panel==='breakers'&&pending&&timer*850<270&&u.gated&&!u.tideReview){
    const hit=lastCast(i,pending)
    if(hit){
      const s=stagePlan(w,h,false)
      horizon(p,s,hit.before,h)
      depart(p,hit,s.l,s.crystalY-219,s.b,timer*850/270,!!board(i,pending)?.won)
      duetFlash(p,u,hit.before,hit.f,hit.j,hit.tool,s.l,s.b,s.crystalY,timer*850/270)
      return true
    }
  }
  panel(p,l-16,Y-(side?7:0),W+dx,side?273:516)
  const title=map?(tide?'六重潮汐':'逆潮归航'):net?k?'转灯接应':'乘叶接应':havens[i]
  p.heading=map&&!tide?m.total<24?'外海救援':'第二章 · '+title:title
  if(!u.tideReview&&!map&&!net&&u.newCoat!==undefined&&u.panel==='breakers'&&pending&&board(i,pending)?.won){
    const width=Math.min(b-124,162),X=c-width/2+6
    const y=Y+10+p.button('coatRoom','获得船徽，查看我的船',X,Y+10,width,48)
    tablet(p,X,y,width,48,'#804928','#402759',gold,true)
    pin(p,i,X+23,y+24,15,m.collection.badges[i].level)
    p.text(m.collection.badges[i].level>1?'金船徽！':'新船徽！',X+width*.62,y+24,16,gold,'center',width-57)
    p.icon('go',X+width-10,y+24,14,paper)
  }else if(map&&m.collection.next){
    const size=Math.min(b-124,153)
    const left=c-size/2+9
    const y=Y+10+p.button('portReplay',title+' · 重赛与金章',left,Y+10,size,48)
    tablet(p,left,y,size,48,'#215779','#0a2545','#7dd5db')
    p.icon('reset',left+20,y+24,24,mint)
    p.text(title,left+size*.58,y+14,14,paper,'center',size-47)
    p.text('重赛  ›',left+size*.58,y+33,15,mint)
  }else{
    const final=pending&&!map&&!net&&isBossPort(i)?board(i,pending):undefined
    const saved=final?.won&&final.rescue&&!u.tideReview
    const name=u.tideReview?.routes?'上局  ·  第 '+u.tideReview.actual.after.step+' 招':title
    // If a faster finish needs an earlier handoff, compare that handoff
    // first, without changing the lane cards' actual historical turn.
    const line=u.tideReview?.routes&&pending?nextLine(u,i):undefined
    if(line&&line.first<u.tideReview!.before.step){
      const from=+pending!.log[line.first*3],to=+line.log[line.first*3]
      const mate=(f:number)=>(m.roster.find(a=>a.id===familyId(f))??person(familyId(f))).index
      const x=c-Math.min(77,(b-112)/2)
      p.text('第 '+(line.first+1)+' 招',x+24,Y+30,15,gold,'center',55)
      p.sprite(mate(from),x+73,Y+46,34)
      p.icon('go',x+99,Y+30,16,mint)
      p.sprite(mate(to),x+126,Y+46,34)
    }else p.text(name,c,Y+(saved?21:33),22,gold,'center',b-116,800,ink)
    if(saved)rescueBanner(p,u,final,c,Y+53,b-111)
  }
  if(map&&!m.collection.next){
    const rescue=[0,1,2,3].filter(n=>v.ports[n]?.best).length
    const text=tide?m.tideCrown?'王冠航线':'追着潮水找珍珠':v.ports[4]?.best?'外海获救，潮汐初现':rescue===4?'吞潮鳐追来了！':(m.total<24?'外海求救 ':'第二章 · 外海求救 ')+rescue+'/4'
    p.text(text,c,Y+54,13,mint,'center',b-108)
  }
  const report=u.fold==='port'&&u.panel==='breakers'&&!u.tideReview&&!!pending&&board(i,pending)?.won
  if(!u.tideReview?.routes&&(report||u.panel!=='breakers'||!pending||!board(i,pending)?.won||u.tideReview)){
    const bx=report?l+25:l+b-19,by=Y+33+p.button(report?'foldBack':'close',report?'收起战报':map?'回港':'返回',bx-24,Y+9,48,48)
    medallion(p,bx,by,18,false);p.icon(map?'exit':'back',bx,by,20)
  }
  if(map){
    const next=nextPort(v,m.total,m.goldFleet)
    const count=tide?totalStars(5,11):totalStars(0,5)
    const statY=Y+9+p.button('ledger','本地战绩，旧版与本版',l-5,Y+9,70,48)
    tablet(p,l-5,statY,70,47,'#1c526f','#10304a','#558292')
    p.star(l+9,statY+14,9,gold);p.text(String(count),l+26,statY+14,14,paper,'left')
    p.text('战绩',l+30,statY+34,13,mint)
    for(let j=0;j<(tide?6:5);j++){
      const id=tide?j+5:j,wide=!tide&&j===4,port=v.ports[id],locked=!open(id),boss=isBossPort(id)
      const rightHand=side&&j>=4
      const x=l+(rightHand?dx:0)+(wide||j%2===0?0:(b+8)/2),bw=wide?b:(b-8)/2,top=Y+(rightHand?9:68+Math.floor(j/2)*97)
      const best=port?.best&&board(id,port.best),sailing=port?.run&&!board(id,port.run)!.end
      const reward=locked||sailing?'':id===0&&(!best||!best.pearls)?'回弹捞珠':tide&&(!best||stars(best)<3)?'追星':id===4&&!best?'潮汐':''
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
        if(wide)for(let n=0;n<4;n++){
          const xx=mid+(n<2?-1:1)*bw*(n%2?.394:.285),yy=y+51+Math.sin(t*2+n)*2
          if(v.ports[n]?.best)artPart(p,'boat',xx,yy,bw*.105)
          else p.icon('ship',xx,yy,bw*.091,'#afc5db')
        }
      }
      else if(locked)p.icon('lock',mid,y+28,27,paper)
      else if(id===next&&!best){
        const lift=Math.sin(t*3)*2
        artPart(p,'boat',mid,y+25+lift,53)
        for(const d of [-1,1]){
          p.line([mid+d*14,y+35+lift,mid+d*35,y+43],ink,5)
          p.line([mid+d*14,y+35+lift,mid+d*35,y+43],'#ff9669',2.6)
          p.line([mid+d*22,y+19,mid+d*30,y+12,mid+d*37,y+14],'#ffc992',2.7)
        }
      }else relic(p,gearFor(id)[0],mid,y+27,38)
      if(!locked&&m.roster.length>1)for(const k of [0,1]){
        const earned=!!v.banners?.ports[id*2+k]
        sail(p,x+13+k*17,y+35,8,k,earned,earned&&!sailing)
      }
      if(best)medal(p,x+26,y+14,earned(best),6.7)
      if(port?.weave){
        p.circle(x+bw-16,y+39,11,ink,mint)
        p.icon('swap',x+bw-16,y+39,17,mint)
      }
      if(boss&&best&&!sailing)for(const [n,key] of (['rush','rescue'] as const).entries()){
        const xx=mid+(n?1:-1)*(wide?bw*.21:46)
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
      const hint=locked?(id<4?(id+1)+'-6':id===4?'救齐四船':'先过'+havens[id-1]):sailing?'继续':best?(best.edition!==33?'旧 · ':'')+best.step+' 招':''
      p.text(havens[id],mid,y+57,16,locked?'#bdd3e2':white,'center',bw-6,800,ink)
      if(reward){
        if(tide)p.star(mid-25,y+75,9,gold)
        else pearl(p,mid-32,y+75,7)
        p.text(reward,mid+10,y+76,13,mint,'center',bw-36,800,ink)
      }else if(hint)p.text(hint,mid,y+76,13,locked?paper:gold,'center',bw-6,700,ink)
      else if(!locked)p.icon('go',mid,y+76,18,mint)
    }
    // Optional activities have one door. The route never changes into a race
    // or into a collectible after the last boss or the twelfth flag.
    const here=next!==undefined&&tide===(next>=5)
    const done=havens.slice(0,4).filter((_,j)=>v.ports[j]?.best).length
    const y=Y+(side?141:394),left=l+dx
    p.box(left,y-31,b,62,15,'#0b2f48','#3d7289')
    courseButton(p,u,left+3,y,b)
    const run=next===undefined?undefined:v.ports[next]?.run
    const resume=next!==undefined&&run&&!board(next,run)?.end
    const label=next===undefined?(tide?m.tideCrown?'已获王冠':'继续摘星':done<4?'继续点灯':'已击退吞潮鳐'):
      here?(resume?'继续 · ':v.ports[next]?.best?'摘星 · ':m.total<24?'':'下一站 · ')+havens[next]:next>=5?'去六重潮汐':'回外海'
    const pinned=left+Math.min(146,b*.43)+10
    if(resume||!tourButton(p,u,pinned,y,left+b-pinned-3)){
      if(!tide&&m.total<24)relic(p,1,left+b-Math.min(106,b*.33),y,30)
      p.text(tide?'潮汐 '+count+'/18':'救船 '+done+'/4',left+b-14,y-10,14,tide?gold:mint,'right',b*.49)
      p.text(label,left+b-14,y+11,16,paper,'right',b*.49)
    }
    const width=Math.min(132,b*.38),right=left+width+8,rest=b-width-8
    const gy=y+47+p.button('arcade','小游戏',left,y+47,width,54)
    tablet(p,left,gy,width,54,'#474c79','#11324a','#81b4cb',false)
    gameIcon(p,left+width*.21,gy+27,23)
    p.text('小游戏',left+width*.62,gy+27,16,paper,'center',width*.65)
    if(!tide&&!open(5)&&m.total<24)mainCourse(p,m.total,right,y+47,rest,next===undefined)
    else if(tide||open(5))p.pill(tide?'rescueMap':'tideMap',tide?'回外海救援':'六重潮汐   ›',right,y+47,rest,54,next!==undefined&&!here,16)
    else p.pill('back','回到海图',right,y+47,rest,54,false,16)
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
    const sprite=(id:number)=>(m.roster.find(a=>a.id===familyId(id))??person(familyId(id))).index
    if(u.tideReview.routes)p.heading='第 '+(u.tideReview.before.step+1)+' 招，'+'原招，'+u.tideReview.actual.hit.label+(u.tideReview.alternative?'，试招，'+u.tideReview.alternative.hit.label:'')
    if(u.tideReview.routes){
      const plan=nextLine(u,i)
      raceTurn(p,u.tideReview,l,Y,b,dx,sprite,age(u,'recast',620,Date.now()),plan)
    }
    else reprise(p,u.tideReview,l,Y,b,sprite)
    return true
  }
  if(state.end){
    const winLine=(label:string,y:number,col:string,size=18)=>p.text(label,c+dx,Y+y-(side?246:0),size,col,'center',b-8,800,ink)
    const won=state.won,canHaul=won&&[1,3].includes(i)&&v.nets[k].length!==3
    const summary=won&&!report
    const left=l+dx,top=Y-(side?246:0)
    vista(p,i,l,Y+66,b,side?184:346)
    const allGold=i>=5&&totalStars(5,11)===18
    const attempt=allGold?u.challenge:undefined
    const gotFlag=attempt&&qualifies(attempt,run,state)
    const flagBest=attempt&&row?.[attempt]
    glow(p,c,Y+189,side?85:131,won?gold:mint,.6)
    if(won){
      const tip=summary?undefined:u.tideTip
      if(tip?.alternative)compareTurn(p,tip,l,Y+122,b,id=>m.roster.find(a=>a.id===familyId(id))?.index)
      else{
        if(!summary&&canHaul){
          buddy(p,k,c-b*.32,Y+185,59)
          gameIcon(p,c-b*.32,Y+216,24)
        }
        crestWave(p,c,Y+256,136,t)
        if(!summary&&!attempt&&v.banners?.convoy)flotilla(p,v,c,Y+146,b*.79)
        else if(boss)for(const d of [-2,-1,1,2])artPart(p,'boat',c+d*b*.19,Y+145+Math.abs(d)*12,43)
        if(m.collection.badge>=0||m.equipment.length)flagship(p,u,c,Y+244,side?94:108)
        else{
          wakeLights(p,v.festival?.wear,c-25,Y+248,104,t,m.cups)
          artPart(p,'boat',c,Y+206,130)
        }
        showSails(p,u,c,Y+217,94)

        if(state.pair&&state.paired){
          for(const [k,n] of [state.pair.lead,state.pair.mate].entries())p.sprite(m.roster.find(a=>a.id===familyId(n))!.index,c+(k?28:-28),Y+224,63)
        }else{
          const last=m.roster.find(q=>q.id===familyId(Number(run.log.at(-3))))
          p.sprite((last??chosen).index,c,Y+230,87)
        }
        if(!summary&&run.aid&1)buddy(p,0,c-88,Y+233,77)
        if(!summary&&run.aid&2)buddy(p,1,c+88,Y+233,77)
        if(allGold&&!summary){
          const cy=Y+154-39*(1-timer)**2
          const trophyX=c+(v.banners?.convoy&&!attempt?b*.36:0)
          glow(p,trophyX,cy,39,gold,.64)
          tideCrown(p,trophyX,cy,47)
          flare(p,trophyX+18,cy-8,7,gold)
        }
      }
      p.heading+='，救船成功，'+state.hearts+' 心，'+state.step+' 招，目标 '+goal(i)+' 招'+
        (pearlGoal(state)?'，珠 '+state.pearls+' 颗，目标 '+pearlGoal(state)+' 颗':'')
      if(summary){
        const yy=Y+33+p.button('showPort','查看战报与最佳打法',l-4,Y+9,58,48)
        p.box(l-3,yy-21,56,42,14,'#163f53',mint,1.6)
        p.text('战报',l+25,yy,15,paper)
        const title=gotFlag?(attempt==='solo'?'单宠夺旗！':'无工具夺旗！'):allGold&&i===10&&stars(state)===3?'潮汐之冠！':
          i===4?'四船归港！':i===10?'风眼平静了！':canHaul?'小船脱困了！':i===2?'冰路通了！':'平安到港！'
        winLine(title,282,gold,23)
        p.heading+='，'+title
      }else{
        const same=trialBest(row,attempt)
        const best=same&&board(i,same)
        if(!attempt&&sailWin(p,u,state,run.log,c,Y+97,b,timer)){
          p.heading+='，接棒伙伴挂帆'
        }else if(state.friend&&state.helped){
          const id=state.friend,name=visitors[id-1]
          p.box(c-97,Y+76,194,40,19,'#06203cef',gold,1.5)
          portrait(p,id,c-75,Y+96,38,t)
          p.text(name+' · 助战',c+8,Y+96,16,gold)
        }else if(best){
          p.box(c-83,Y+83,166,32,15,'#05213bdb')
          if(flagBest&&attempt)pennant(p,c-52,Y+99,attempt,true,.75)
          else medal(p,c-48,Y+99,earned(best),8)
          const higher=!attempt&&stars(best)>stars(state)
          const comparable=best.edition===state.edition&&stars(best)===stars(state)
          const steps=state.step-best.step
          const caption=higher?'历史最高星':!comparable?'旧 · '+best.step+' 招':
            steps===0?'最佳 '+best.step+' 招':steps>0?'还差 '+steps+' 招':'本场 '+state.step+' 招'
          p.text(caption,c+28,Y+99,15,paper)
          p.heading+='，'+caption
        }
        if(allGold&&pennantCount(v)===12)starRay(p,c+b*.316,Y+181,50,v.sky?.skin)
        const chain=!boss&&!attempt&&weaveAt(i,run)
        if(boss)spoils(p,u,state,left,top+260,b)
        else if(chain){
          const label='接力'+weaveGoal(i)
          p.heading+='，'+label
          const trio=run.helm===3&&run.log.length>=9
          const pilots=trio?[+run.log[0],+run.log[3],+run.log[6]]:[chain.from,chain.to]
          for(const [idx,id] of pilots.entries()){
            const q=m.roster.find(a=>a.id===familyId(id))
            if(q)p.sprite(q.index,c+dx+(trio?-114+idx*44:-98+idx*62),top+302,trio?36:42)
          }
          for(const x of trio?[-92,-48]:[-67])p.icon('go',c+dx+x,top+282,trio?11:16,mint)
          p.text(label,c+dx+48,top+282,21,gold,'center',106,800,ink)
        }
        else winLine(gotFlag?(pennantCount(v)===12?'星鳐随航！':attempt==='solo'?'单宠夺旗！':'无工具夺旗！'):attempt?'小船平安归来':allGold&&stars(state)===3?'潮汐之冠！':i===4?'四船归港，珍珠随潮漂来！':i===10?'风眼平静了！':i<4?['救艇脱困！','渡船脱困，水下有动静！','冰路通了！','回港了，水下有灯光！'][i]:'船穿过了浪头！',282,gold,22)
      }
      const saved=earned(state)
      if(!saved[2])p.heading+='，第三星'+(state.step>goal(i)?'还要少用'+(state.step-goal(i))+'招':'')+
        (state.pearls<pearlGoal(state)?'还差'+(pearlGoal(state)-state.pearls)+'珠':'')+'，点空星看回放'
      resultStars(p,state,left,top+315,b,timer)
    }else{
      p.sprite(chosen.index,c,Y+244,139)
      crestWave(p,c,Y+235,106,t)
      winLine('再来一次？',288,gold,23)
    }
    if(!won){
      for(let n=0;n<3;n++)p.icon('heart',c+dx+(n-1)*24,top+337,22,'#62718b')
      winLine('迎着浪花打',382,mint)
    }
    // The stored best can be tried without sacrificing an ongoing or finished run.
    if(row?.best&&!summary){
      const x=report?l+b-54:l-4
      const yy=Y+33+p.button('testBest','最佳战报，试另一招',x,Y+9,58,48)
      p.box(x+1,yy-21,56,42,14,'#163f53',mint,1.6)
      p.text('试招',x+29,yy,15,paper)
    }
    if(won&&!summary&&allGold){
      for(const [n,key] of pennants.entries()){
        const xx=c+(n?1:-1)*(b*.5-24)
        const flagY=Y+(!attempt&&/[op]/.test(run.log)?v.banners?.convoy?201:145:102)
        const same=!!row?.[key]&&qualifies(key,run,state)
        if(same)glow(p,xx,flagY,40,gold,.8)
        pennant(p,xx,flagY,key,same,1)
      }
    }
    if(!won)p.pill('retryPort','再试一次',left,top+441,b,54,true)
    else{
      const flagRun=u.stack.at(-1)?.panel==='pennants',early=m.total<24&&!flagRun
      const variant=!early&&!flagRun&&!attempt&&(!summary||m.collection.rows[i].live)
      const span=early||variant?(b-12)/3:b*.38
      p.pill('retryPort','再挑战',left,top+441,span,54,false,16)
      if(early){
        p.pill('back','航图',left+span+6,top+441,span,54,false,16)
        mainCourse(p,m.total,left+2*span+12,top+441,span,true)
      }else if(variant&&allGold&&i===10){
        // The last harbour has a quiet ending. Keep both optional
        // challenges, but let the player close the voyage in one tap.
        p.pill('ride-'+i,m.collection.rows[i].live?'续变潮':'变潮',left+span+6,top+441,span,54,false,16)
        p.pill('back','收队',left+2*span+12,top+441,span,54,true,17)
      }else if(variant){
        p.pill('ride-'+i,m.collection.rows[i].live?'续变潮':'变潮',left+span+6,top+441,span,54,false,16)
        p.pill('back','回航图',left+2*span+12,top+441,span,54,true,16)
      }else p.pill('back',flagRun?'回夺旗':i===10&&allGold?'收队':'回航图',left+span+8,top+441,b-span-8,54,true)
      confetti()
    }
    return true
  }
  return true
}

function battlefield(p:Paint,u:Frame,w:number,h:number,spread:boolean){
  const i=Number(u.focus),m=u.model,run=previewRun(m.homeward,i,m.roster.map(x=>codeOf(x.id)),!!u.challenge)
  const state=board(i,run)!,boss=isBossPort(i),f=Math.floor(u.tab/10),tool=u.relicDrag?.tool??u.tab%10
  const tracking=m.tideCrown&&i>=5&&state.edition!==22&&u.challenge
  const good=!state.pair&&!state.friend&&!/[mnop]/.test(run.log)&&Array.from({length:state.step},(_,n)=>n*3).every(n=>tracking==='solo'?run.log[n]===run.log[0]:run.log[n+2]==='0')
  const solo=tracking==='solo'&&good,bare=tracking==='bare'&&good
  const late=i>=5,locked=solo&&state.step>0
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
    if(!tracking){
      showSails(p,u,c,sail+7*r,Math.min(72*r,b*.181))
      if(plan.sail>146)flotilla(p,m.homeward,c,sail+35*r,Math.min(b*.46,183))
    }
    if(!lesson&&!state.charter&&!state.step&&sail-43*r>108){
      const captionY=sail-54*r
      p.box(c-68,captionY-11,136,23,10,'#021a38db')
      p.text(tool>=7?'追浪':tool>=5?'护航':lesson?tool?'敲珠挡浪':'先拿榕根锤':i<5?'点晶石解绳':'解绳   ·   捞珍珠',c,captionY,14,white)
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
  const markY=plan.sail-55*size
  const compact=!!state.charter&&!state.step&&(markY<102||markY<121&&b<380||boss&&b<370&&plan.sail<188)
  goals(p,state,l,b,!!tracking||compact)
  guidingLights(p,u,state,c,compact?72:markY,f,compact)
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
  const team=m.roster.map(a=>codeOf(a.id)),available=team.filter(n=>pilotAllowed(state,run,n))
  const pinned=trackingDuo(u,state,tool)
  const fork=pinned||tool||u.challenge||u.tideTeam?[]:sailingChoices(state,f,available,m.homeward,u.sailWish)
  const relays=fork.length||pinned||solo||u.tideTeam&&!spread&&!plan.wide?[]:relayOptions(state,f,tool,available,!!u.challenge)
  const joinTrial=!!((late?state.edition===33&&relays.length>0:state.precision&&relays.length===1)&&!u.waveHint&&!u.challenge&&!boss&&!u.tideTeam&&!locked&&plan.dockW>=270)
  const relay=fork.find(a=>a.id===pointed)??relays.find(a=>a.id===pointed||'shadow-'+a.id===pointed||'weigh-'+a.id===pointed)
  const candidate=pointed.startsWith('bring-')?Number(pointed.slice(6)):f
  const active=relay?.f??(available.includes(candidate)?candidate:f)
  const safePearl=pearlLane>=0&&forecast(state,active,pearlLane,tool).hearts>=0
  const counter=!tool?counterLane(state):-1
  const autoAim=counter>=0?counter:safePearl&&(tool||active!==f||state.previous>=0&&state.previous!==active)?pearlLane:danger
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
  // A shared shield is already beside the captain. Never hide individual costs.
  const quiet=late&&hovered<0&&!relay&&!tool&&!u.tideTeam&&!u.relicDrag&&!settling&&active===f
  const sharedWard=!relay&&active===f&&tool<7&&preview.shields>0&&
    state.left.every((hp,k)=>!hp||forecast(state,f,k,tool).shields===preview.shields)
  for(let j=0;j<3;j++){
    const xx=xs[j],power=state.left[j],hot=danger===j&&!settling
    if(!power){
      if(quiet){p.icon('check',xx,Y+217,18,'#6a91ac');continue}
      if(!settling||!cast?.damage[j]){
        glow(p,xx,Y+219,30,mint,.42)
        p.icon('check',xx,Y+217,25,mint)
        crestWave(p,xx,Y+234,42,t)
      }
      continue
    }
    // A neighbour's shortcut can light up its trajectory, but must never
    // change the preview or accessible cost of tapping this crystal.
    const mark=affinity(state,j),a=forecast(state,f,j,tool),catchable=a.pearl
    const focus=relay&&fork.some(m=>m.id===relay.id)
    if(!quiet&&!wind&&catchable&&!settling&&a.hearts>=0)glints(p,xx+14*size,Y+219-30*size,l+b-13-state.pearls*20,l+b-5)
    const link=links.includes(j)
    const bounce=link?forecast(state,f,target,tool+links.indexOf(j)):undefined
    const hint=bounce?'接力 '+bounce.label:first===j?'重选':a.label
    const own=bounce??a
    const selecting=first===undefined&&tool>=7&&rebounds(state,j,tool).length>0
    const cancel=first===j&&!link,blocked=first!==undefined&&!link&&!cancel
    const effect=cancel?'取消选择':blocked?'不可接力':selecting?'选择下一颗晶石':
      (own.damage[j]>=power?'解开绳子':'还剩 '+(power-own.damage[j])+' 格')+(own.hearts<0?'，失去一颗心':own.hearts>0?'，回复一颗心':'，心数不变')
    const down=p.button('crystal-'+state.step+'-'+j,hint+'，'+essence[mark]+'晶，'+effect,xx-b/6+2,Y+219-56*size,b/3-4,121*size,blocked)
    const yy=Y+219+down
    ctx.save();ctx.translate(xx,yy);ctx.scale(size,size);ctx.translate(-xx,-yy)
    if(lesson&&!state.step&&!tool&&!hot&&hovered!==j)ctx.globalAlpha=.71
    // At rest, keep costs and outcomes on every rope. Secondary effects
    // come back while comparing partners, tools, or a particular crystal.
    const details=!quiet||hot||j===target
    const dangerHit=hot&&!settling&&!selecting&&!cancel&&!blocked&&!focus&&own.spill&&own.hurt
    if(hot){
      breaker(p,xx-24,yy-42+2*Math.sin(3*t),18,t)
      crestWave(p,xx,yy+27,54,t)
      p.circle(xx,yy,36,'#0e47677f',dangerHit?rose:demo?mint:gold,2.5)
      if(dangerHit){
        // The single cost lives in the crystal footer. The broken crest
        // signals risk without charging the same heart a second time.
        for(const d of [-1,1]){
          p.line([xx+d*29,yy-18,xx+d*40,yy-24],rose,2.5)
          p.line([xx+d*32,yy-9,xx+d*42,yy-11],rose,2.5)
        }
      }else if(!demo&&!focusHammer)corona(p,xx,yy,38,t,gold)
      if(!dangerHit&&!demo&&!focusHammer)p.line([xx-8,yy-50,xx,yy-40,xx+8,yy-50],gold,4)
    }
    const n=settling?0:preview.damage[j],echo=n>0&&j!==target
    if(!quiet&&!settling&&j===target&&!hot)p.circle(xx,yy,32,'#194b6855',white,2)
    if(echo)p.circle(xx,yy,31,'#0c345980',mint,2)
    if(wind&&n>0)focusCrystal(p,xx,yy,echo)
    crystal(p,xx,yy,hot?30:26,settling&&u.gated?affinity(cast.before,j):mark)
    if(details&&own.brace&&!settling&&!state.ward){
      p.circle(xx+25,yy-22,12,ink,mint,1.6)
      artPart(p,'shield',xx+25,yy-22,20)
    }
    if(details&&a.trick==='反击'&&!settling&&!hot){
      const dx=xx-23
      p.circle(dx,yy-18,13,ink,'#75ebff',1.5)
      p.icon('bolt',dx,yy-18,18,gold)
    }
    if(a.sheltered&&!settling){
      p.circle(xx,yy,32,'#73ffe927',mint,2.5)
      shelter(p,xx-21,yy-25,14)
    }
    if(catchable&&!settling&&!focus){
      pearl(p,xx+14,yy-22+2*Math.sin(3*t),11)
      if(details&&a.hearts>=0&&!a.sheltered){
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
    if(details&&!a.sheltered&&!sharedWard&&a.trick&&!echo&&!settling&&a.trick!=='反击'&&a.trick!=='回弹'){
      const tx=xx-22
      p.circle(tx,yy-13,12,ink,mint,1.5)
      if(tool>=7)p.icon('bolt',tx,yy-13,16,gold)
      else if(a.trick==='破冰')p.icon('sword',tx,yy-13,16,gold)
      else artPart(p,'shield',tx,yy-13,16)
    }
    if(details&&a.wind&&!echo&&!settling){
      for(let k=0;k<2;k++){
        const q=xx-26+k*9
        p.line([q-5,yy+12,q+2,yy+17,q-5,yy+22],gold,3)
      }
    }
    if(details&&!settling&&own.help&&!blocked&&!selecting&&!cancel)gem(p,own.help,xx+24,yy+13,13,true)
    cells(p,xx,yy+33,power,n,echo,b/(3*size))
    if(settling){ctx.restore();continue}
    const yy2=yy+52
    if(focus){
      if(preview.damage[j]){
        if(preview.pearl&&target===j)pearl(p,xx+12,yy-22,11)
        const right=power-preview.damage[j]
        p.box(xx-42,yy2-12,84,24,11,ink,preview.hearts<0?rose:mint)
        p.text('−'+preview.damage[j],xx-23,yy2,15,gold)
        p.icon('go',xx,yy2,13,mint)
        p.text(right?'剩'+right:'解开',xx+21,yy2,14,paper,'center',34)
      }
      ctx.restore();continue
    }
    const hit=own.damage[j],loss=own.hearts<0,open=hit>=power
    if(cancel||blocked||selecting){
      p.box(xx-40,yy2-11,80,23,11,ink,blocked?'#446e88':gold)
      p.text(cancel?'重选':blocked?'—':'选起点',xx,yy2,14,blocked?paper:gold)
    }else if(!own.hearts&&(!own.shields||sharedWard)){
      p.box(xx-25,yy2-12,50,24,11,ink,open?mint:'#567895')
      p.text(open?'解开':'剩'+(power-hit),xx,yy2,15,open?mint:paper,'center',44)
    }else{
      p.box(xx-43,yy2-12,86,24,11,ink,loss?rose:open?mint:'#567895')
      balance(p,own,xx-22,yy2,own.hearts&&own.shields?.82:1)
      p.line([xx,yy2-7,xx,yy2+7],'#678899',1)
      p.text(open?'解开':'剩'+(power-hit),xx+21,yy2,14,open?mint:paper,'center',35)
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
  const row=!!(!late&&relays.length&&!joinTrial||fork.length)
  onDeck(p,u,plan,actor,state,xs,settling?cast:undefined,beat,row)
  if(state.wing){
    // The upper corners belong to the crew actions. Fly beside the
    // caster on deck, and use the side portrait in short landscape.
    const wing=state.wing,space=plan.below-(row?46:0),small=space<60
    const side=small&&plan.split,used=state.flew!==undefined
    const flash=state.flew===state.step&&timer<.76
    const radius=plan.wide?31:small?16:Math.min(24,(space-9)*.34)
    const x=side?plan.dock+plan.dockW*.27:c+(small?-1:1)*(plan.wide?126:Math.min(b*.212,84))
    const y=side?plan.top*.48:small?Math.max(95,sail-49):plan.end-8-Math.min(plan.wide?86:70,space*.51)
    if(flash)glow(p,x,y,radius*2.7,gold,.77)
    ctx.save();ctx.globalAlpha=used&&!flash?.62:1
    wingPet(p,x,y,radius*(flash?1.18:1),wing.id)
    wingMark(p,used?'check':wing.art==='ward'?'shield':'bolt',x+radius*.79,y+radius*.58,10)
    ctx.restore()
  }
  if(state.ward&&(!(run.aid&2)||boss))artPart(p,'shield',c+39,sail-3,27)
  if(counter>=0&&!settling&&!u.challenge&&!fork.some(x=>x.j===counter)){
    const x=xs[counter],y=plan.crystalY-size*47
    p.box(x-31,y-12,62,23,11,ink,'#7ceaff',1.5)
    p.icon('bolt',x-19,y,15,gold);p.text('反击',x+8,y,14,mint)
  }
  if(state.friend){
    const id=state.friend,lit=!!(cast?.help||preview.help)
    const room=plan.below-(row?46:0),small=room<55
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
  const intro=lesson&&!state.step&&!tool
  if(intro)ctx.save()
  if(intro)ctx.globalAlpha=.69
  if(!settling&&fork.length){
    sailCards(p,u,state,fork,xs,plan.crystalY,size,c,b)
  }else if(!late&&!joinTrial&&(!settling||!u.gated))for(const move of relays){
    const xx=xs[move.j],mate=m.roster[team.indexOf(move.f)]
    const y=plan.crystalY+size*66+25
    const compare=!boss&&!u.challenge&&state.edition===33
    const risk=move.j===danger&&forecast(state,f,danger,tool)
    const rescue=!!(risk&&risk.spill&&risk.hurt&&!move.hit.hurt)
    const dy=p.button((compare?'weigh-':'shadow-')+move.id,mate.name+(rescue?'接住回浪，':'')+(compare?'试接，':'接力，')+move.hit.label,xx-43,y-22,86,44)
    if(compare){
      const yy=y+dy
      p.box(xx-43,yy-21,86,42,15,'#0a374f',mint,1.6)
      p.sprite(mate.index,xx-20,yy+18,39)
      p.icon(rescue?'shield':'play',xx+3,yy,16,mint)
      p.text('试',xx+24,yy,16,mint)
    }else if(rescue){
      const cy=y+dy
      p.box(xx-41,cy-20,82,40,17,'#0b4250',mint,1.8)
      p.sprite(mate.index,xx-20,cy+17,37)
      p.icon('go',xx+1,cy,14,paper)
      artPart(p,'shield',xx+21,cy,23)
    }else reflection(p,xx,y+dy,mate.index,state.left[move.j],move.hit.damage[move.j],relay===move)
  }
  if(intro)ctx.restore()
  // A star companion can answer the first call, including across a boss transition.
  const mate=(a:typeof chosen)=>{
    const page=m.field.find(v=>v.id===a.id)
    const special=learnedPower(atSeaPath(state.pair,codeOf(a.id),page?.path),a.form),stamped=page?.found.length===3
    return {a,special,stamped,ok:canTrain(state,codeOf(a.id),special,stamped)}
  }
  const own=mate(chosen),assist=state.trained&&!own.ok&&!solo?m.roster.filter(q=>available.includes(codeOf(q.id))).map(mate).find(a=>a.ok):undefined
  const {a,special,stamped,ok}=assist??own
  const kitOpen=late&&boss&&!!u.tideKit&&!bare&&!state.spent
  const powerHere=!!(special&&state.edition===33&&!bare&&(!late||ok)&&!kitOpen)
  const duoHere=!settling&&!u.tideTeam&&!kitOpen&&(!late||!state.link&&!u.challenge&&state.edition===33&&
    (state.step?!!partners(u,state).length:boss&&m.roster.length>1))
  const dockEnd=plan.dock+plan.dockW
  if(special&&powerHere){
    const x=late?dockEnd-(duoHere?165:80):l+3,top=late?plan.top:Math.max(80,Math.min(sail-27,plan.crystalY-58*size-63)),on=tool>=5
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
  if(duoHere){
    const top=late?plan.top+4:Math.max(i===0?105:79,Math.min(sail-24,plan.crystalY-58*size-56))
    const edge=late?dockEnd:l+b
    duoButton(p,u,state,edge-80,top)
    if(pinned)finger(p,edge-12,top+45,t)
  }
  if(settling)impact(p,cast,xs,Y,beat,false,true)
  if(settling)duetFlash(p,u,cast.before,cast.f,cast.j,cast.tool,l,b,Y+219,beat)
  {
  const l=plan.dock,b=plan.dockW,c=l+b/2
  let Y=plan.top-294
  const crewOpen=u.tideTeam&&!plan.wide&&!locked
  if(plan.split){
    const cy=plan.top/2
    const avatar=Math.min(plan.top-29,135)
    glow(p,c,cy,avatar*.7,preview.hearts<0?rose:mint,.5)
    p.sprite(actor.index,c,cy+avatar*.5,avatar)
    for(let j=0;j<3;j++)p.icon('heart',l+32,cy-25+25*j,22,j<state.hearts?rose:'#315571')
    crystal(p,l+b-39,cy-9,22,affinity(state,target))
    p.text('×'+preview.total,l+b-39,cy+24,19,preview.hearts<0?rose:mint)
    if(state.ward)artPart(p,'shield',c+avatar*.42,cy+avatar*.27,34)
    p.line([l,plan.top-10,l+b,plan.top-10],'#528293',1.4)
  }
  if(plan.wide&&late&&!u.tideTeam){
    const y=plan.top*.47,r=Math.min(149,plan.top*.4)
    glow(p,c,y,r,'#49c8c5',.32)
    p.circle(c,y,r*.56,'#144257','#508aa1',1.5)
    p.sprite(chosen.index,c,y+r*.46,r)
    for(let n=0;n<chosen.form;n++)p.star(c+(n-(chosen.form-1)/2)*20,y-r*.59,8,gold)
    if(!locked&&m.roster.length>1){
      const top=y+r*.6,v=top+p.button('teamTide','出战 '+chosen.name+'，换伙伴',l+12,top,b-24,56)
      tablet(p,l+12,v,b-24,56,'#1c5473',ink,'#5593ae')
      p.icon('swap',l+42,v+28,23,mint)
      p.text(chosen.name,l+64,v+28,17,paper,'left',b-195)
      const others=m.roster.filter(z=>z.id!==chosen.id&&available.includes(codeOf(z.id)))
      others.slice(0,3).forEach((z,j)=>p.sprite(z.index,l+b-99+28*j,v+46,37))
    }
  }else if(plan.wide){
    const by=plan.top-18,cols=m.roster.length===1?1:2
    const rows=Math.ceil(m.roster.length/cols),rw=(b-(cols-1)*7)/cols
    const rh=Math.min(81,(by-112)/Math.max(rows,4))
    if(late)p.pill('foldTide','收起',c-55,17,110,45,false,17)
    else p.text('出战伙伴',c,48,20,gold)
    for(let n=0;n<chosen.form;n++)p.star(c+(n-(chosen.form-1)/2)*20,73,7,gold)
    const top=88+(by-96-rows*rh)*.5
    m.roster.forEach((pet,j)=>{
      const id=codeOf(pet.id),on=f===id,x=l+j%cols*(rw+7),yy=top+Math.floor(j/cols)*rh
      const hit=forecast(state,id,target,id!==f&&tool>=5?0:tool)
      const y=yy+p.button('bring-'+id,pet.name+'，'+talents[id]+'，'+hit.label,x,yy,rw,rh-6,locked||!available.includes(id))
      ctx.save()
      if(locked&&!on||!available.includes(id))ctx.globalAlpha=.42
      tablet(p,x,y,rw,rh-6,on?'#2e836f':'#193c60',sea,on||id===nextPartner(state)?gold:'#44748a',on||id===nextPartner(state))
      const cy=y+(rh-6)/2
      p.sprite(pet.index,x+27,cy+22,Math.min(49,rh-11))
      if(on){p.circle(x+12,cy-12,9,ink,gold);p.icon('check',x+12,cy-12,11,gold)}
      else if(id===nextPartner(state))p.icon('go',x+11+2*Math.sin(t*5),cy-13,16,gold)
      p.text(pet.name,x+54,cy-10,14,on?gold:white,'left',rw-60)
      balance(p,hit,x+69,cy+11,.88)
      p.icon('sword',x+96,cy+11,14,gold)
      p.text(String(hit.total),x+106,cy+11,15,hit.total>preview.total?mint:paper,'left')
      if(locked&&!on)p.icon('lock',x+rw-18,cy+9,15,paper)
      else if(!on&&available.includes(id)&&rw>=144){
        const x2=x+rw-16
        if(hit.hearts>preview.hearts)p.icon(hit.hearts>0?'heart':'shield',x2,cy+10,16,hit.hearts>0?rose:mint)
        else if(hit.hearts>=0&&hit.release&&!preview.release)p.icon('check',x2,cy+10,16,mint)
        else if(hit.hearts>=0&&hit.shields>preview.shields)p.icon('shield',x2,cy+10,16,mint)
      }
      ctx.restore()
    })
    p.line([l+10,by,c,by+4,l+b-10,by],'#87bacc',1)
    p.star(c,by+4,8,gold)
  }
  const spent=spentTool(state,run.log)
  const list=gearFor(i)
  const room=late?b-85*Number(duoHere)-86*Number(powerHere):b
  const inset=kitOpen?51:0
  const bw=(room-inset-6*(list.length-1))/list.length
  if(kitOpen){
    const y=plan.top+p.button('foldKit','收起工具',l,plan.top,45,56)
    tablet(p,l,y,45,56,'#1b4568',sea,mint)
    p.icon('back',l+22,y+28,22,mint)
  }
  if(late&&boss&&!kitOpen){
    const off=!!(bare||state.spent||m.total<6),sel=tool>0&&tool<5?tool:0
    const label=sel?tools[sel-1]:'工具'
    const y=plan.top+p.button('tideKit',label+(off?' 不可用':'，选工具'),l,plan.top,room,56,off)
    tablet(p,l,y,room,56,sel?'#24796e':'#183b5b',sea,sel?gold:'#52839a',!!sel)
    if(sel)relic(p,sel,l+24,y+28,33)
    else artPart(p,'chest',l+24,y+28,35)
    p.text(label,l+45,y+28,16,off?'#9caebd':sel?gold:paper,'left',room-76)
    p.icon(off?(state.spent?'check':'lock'):'go',l+room-17,y+28,16,off?'#9caebd':mint)
  }else for(const [j,a] of list.entries()){
    const lock=!!bare||state.spent||m.total<6*a,x=l+inset+j*(bw+6),on=a===tool
    const y=Y+294+p.button('relic-'+a,tools[a-1]+(lesson?'，敲珠回弹挡浪':'')+(on?' 收起':spent===a?' 已使用':lock?' 不可用':' 装备'),x,Y+294,bw,56,lock)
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
    }else{
      relic(p,a,x+25,y+28,34)
      p.text(tools[a-1],x+47,y+28,17,on?gold:paper,'left',bw<204?bw-72:bw-137)
      if(bw>=204)p.text(['','重击 +2','双击','全体 +1','挡浪'][a],x+bw-42,y+28,15,gold,'right')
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
  const badge=preview.brace?'留盾':preview.spill&&preview.hurt?'回浪':preview.pearl?'捞珠':target===danger?'拦浪':preview.release?'拉绳':'出击'
  const equation=split?[preview.damage[target],...preview.damage.filter((n,k)=>n&&k!==target)].join('+')+'='+result:'×'+result
  const warn=!(preview.spill&&preview.hurt)&&(preview.hurt||preview.heal||preview.shields)
  const reserve=warn?preview.hearts&&preview.shields?56:40:4
  if(warn)balance(p,preview,l+b-reserve/2,Y+370)
  p.text(badge+'  '+equation,l+b-reserve,Y+370,16,preview.hurt?rose:mint,'right',b*.49-reserve)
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
  }else if((!crewOpen||spread)&&m.roster.length>1)bench(p,u,state,run.log,f,tool,l,Y,b,plan.wide,!!solo,joinTrial,late&&!!fork.length)
  if(!locked&&!plan.wide&&(crewOpen||m.roster.length===1)){
    const count=Math.min(5,m.roster.length),ww=Math.min((b-(count-1)*6)/count,75)
    m.roster.forEach((pet,j)=>{
      const id=codeOf(pet.id),on=f===id,many=m.roster.length>5
      const len=Math.min(count,m.roster.length-5*Math.floor(j/5)),h=many?48:99
      const x=c+(j%5-len*.5)*(ww+6)+3,top=Y+(spread?455:397)+Math.floor(j/5)*51
      const y=top+p.button('bring-'+id,pet.name+' '+talents[id],x,top,ww,h,!available.includes(id))
      ctx.save();if(!available.includes(id))ctx.globalAlpha=.4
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
      if(preview.spill&&preview.hurt&&available.includes(id)&&!test.hurt){
        p.circle(x+ww-9,y+h-10,10,ink,mint,1.4)
        p.icon('shield',x+ww-9,y+h-10,14,mint)
      }else if(d>result&&!test.hurt){p.circle(x+ww-8,y+h-9,9,mint);p.text('↑',x+ww-8,y+h-9,15,ink)}
      ctx.restore()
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
