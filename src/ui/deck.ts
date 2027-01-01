import {piece} from './voyageArt.ts'
import {cloud} from './weather.ts'
import {choosingDuel,duelMoves} from './duelMoves.ts'
import {shell} from './seaLights.ts'
import {pearlValue} from '../domain/prism.ts'
import {pupil,starShield} from './signalArt.ts'
import {rewardName} from './starSail.ts'
import {crewBoat} from './crewBoat.ts'
import {actionMark,flagResult,flagGoal,watchMove} from './flagDeck.ts'
import {counterDeck} from './counterDeck.ts'
import {openingTile} from './firstWatch.ts'
import {crewRow,mark as relayMark} from './relay.ts'
import {paw as starPaw} from './starBow.ts'
import {pearlMark} from './relay.ts'
import {rainbowGem,scaleGem,spoils} from './whaleScale.ts'
import {medal} from './fieldArt.ts'
import {lifeline} from './fogling.ts'
import {breaker} from './weather.ts'
import {method} from '../domain/sigils.ts'
import {strain,losesFireBoat,costName,describeMove,eventName,shift} from './actionGuide.ts'
import {verbs} from './errands.ts'
import {routeMark} from './harborLife.ts'
import {arrival,cargo,shipment} from './tale.ts'
import {objectArt} from './harborArt.ts'
import {treasure} from './prizes.ts'
import {deckSkin,tablet,artPart} from './atelier.ts'
import {requestCount} from '../domain/crossing.ts'
import {emblem} from './emblem.ts'
import {casting,pendingCast} from './pairedCast.ts'
import {cabin} from './rigging.ts'
import {glow as shine,corona,flare,islandLight} from './shine.ts'
import {crest} from './keepsakes.ts'
import {helm} from './waterfront.ts'
import {ribbon,tower} from './tower.ts'
import {puzzle,collectible} from './locks.ts'
import {better,describe,recordKey} from '../domain/crossing.ts'
import {demonstrating} from './courseRibbon.ts'
import {paddle,finger,token} from './pictures.ts'
import {battleQuiz,quizHeight} from './quiz.ts'
import {Paint,white,paper,mint,gold,ink,clamp} from './paint.ts'
import type {Frame} from './model.ts'

const styles=[
 ['#1973ae','#17538b','#46c3ef','#79dfff'],
 ['#197f78','#10545e','#38d8b3','#67f4d4'],
 ['#ae5532','#803530','#ffb64a','#ffdd85'],
 ['#ac4260','#7f304d','#ff8e9c','#ffbfbe']
]
export function deckHeight(ui:Frame,w:number,h:number,mob:boolean){
  if(choosingDuel(ui.model))return mob?clamp(h*.29,224,246):225
  if(ui.model.reef&&!ui.model.task&&ui.model.phase==='choose')return clamp(h*.25,185,214)
  if(ui.model.lighting)return mob?238:213
  const t=ui.model.task
  if(t?.ref)return quizHeight(ui,w,h)
  if(t){
    const demo=t.hintLevel>0&&t.id==='M01'
    return (mob?226:226)+(demo?(mob?91:94):t.hintLevel?42:0)
  }
  if(['won','lost'].includes(ui.model.phase))return mob?248:224
  return (mob?clamp(h*.33,232,273):clamp(h*.259,185,236))+(ribbon(ui.model)?57:0)
}
function deck(p:Paint,x:number,y:number,w:number,h:number) {
  deckSkin(p,x,y,w,h)
}
function energy(p:Paint,x:number,y:number,val:number,small:boolean){
  const d=small?18:23
  p.text('蓄力',x-2.35*d,y,small?14:17,paper,'right')
  for(let j=0;j<2;j++){
    const mid=x-(1-j)*(d+4)-d/2
    p.line([mid-d*.5,y,mid,y-d*.6,mid+d*.5,y,mid,y+d*.6],val>j?'#ffdc70':'#618598',0,true)
    p.line([mid-d*.38,y,mid,y-d*.44,mid+d*.38,y,mid,y+d*.44],val>j?'#eb9028':'#061f33',0,true)
    if(val>j)p.star(mid,y,6,'#fffae8')
  }
}
function choose(p:Paint,ui:Frame,w:number,y:number,h:number,mob:boolean) {
  const m=ui.model
  const x=mob?12:26,gap=mob?10:16
  const single=w<357
  const strip=ribbon(m)?57:0
  const header=(mob?61:70)+strip
  const cy=y+(header-strip)*.55
  if(strip)tower(p,ui,w/2,y+header-32)
  const f=mob?(single?14:16):20
  if(m.crew&&m.party.length>1)crewRow(p,m,w,cy,mob)
  else{
  if(!mob||m.party.length===1)p.text(costName(m),x+2,cy,f,m.echo?mint:gold,'left',mob?69:115)
  else{
    p.icon(m.echo?'bolt':'book',x+(single?75:85),cy,21,m.echo?mint:gold)
    p.text(costName(m),x+(single?89:101),cy,14,m.echo?mint:gold,'left',54)
  }
  const a=x+(mob?m.party.length>1?(single?150:166):80:133)
  p.line([a-5,cy-8,a-5,cy+8],'#427185',1.2)
  p.icon(m.work?'heart':'sword',a+(mob?11:22),cy,mob?18:24,'#ff9376')
  p.text((m.work?m.revenge>=8?'大浪 ':'风浪 ':m.revenge>=8?'重击 ':'反击 ')+m.revenge,a+(mob?24:43),cy,f,'#ffc6a7','left')
  if(!mob&&m.job&&!strip)p.text(m.guide,w*.5,cy,19,m.revenge>=8?gold:white,'center',w*.34)
  if(mob&&m.party.length>1){
    for(const j of [0,1]){
      const ix=w-x-10-(1-j)*22
      p.circle(ix,cy,9,m.energy>j?'#aa611d':ink,m.energy>j?gold:'#719bb6',1.4)
      if(m.energy>j)p.star(ix,cy,7,gold)
    }
  }else energy(p,w-x,cy,m.energy,mob)
  if(m.party.length>1){
    const xx=mob?x:w-x-200
    const yy=cy-24
    const k=mob?(single?56:66):80
    const offer=m.sea&&m.canSwap&&m.round>1&&(m.pose?!m.tagged:!m.sea.relay&&m.party.some(a=>a.form>1))
    const down=p.button('switch',m.swapped?'已换':'换宠',xx,yy,k,48,!m.canSwap)
    const Y=yy+down
    p.box(xx,Y,k,48,12,m.canSwap?'#15596e':'#263d55',m.canSwap?'#81dce3':'#507089',1.7)
    p.icon(m.swapped?'check':'swap',xx+k*.5,Y+13,22,m.canSwap?mint:'#9ab5ce')
    p.text(m.swapped?'已换':'换宠',xx+k*.5,Y+34,14,m.canSwap?white:'#9ab5ce')
    if(!m.duel&&offer&&m.bow&&!m.scales.rainbow.includes(m.stage.node)){
      rainbowGem(p,xx+k-7,Y+8,10)
    }else if(offer){
      p.circle(xx+k-7,Y+6,10,ink)
      p.star(xx+k-7,Y+6,8,gold)
    }
  }
  }
  const canBurst=m.energy===2
  const goal=m.achieved?'继续清雾':m.job?.elite?(m.independent<2?'首答 '+m.independent+'/2':m.tactic):
    ({R1:'大浪时守击',R2:'换宠出手',R3:'半雾后开大',R4:'轻守接大招'} as Record<string,string>)[m.job?.id??'']??'查看条件'
  const actions=m.work&&verbs[m.job!.id]
  const list:ReadonlyArray<readonly [string,string,string,boolean]>=actions?[
    ['light',actions[0],'',true],
    ['guard',actions[1],'先换一招',!m.work?.tired],
    ['burst',actions[2]??'大招','蓄力 '+m.energy+'/2',canBurst],
    ['go-briefing','目标',m.job!.prize,true]
  ]:[
    ['light','轻击','',true],
    ['guard',m.guard.shield?'守击':'连守无盾','',true],
    ['burst','大招','蓄力 '+m.energy+'/2',canBurst],
    m.job?['go-briefing','目标',goal,true] as const:['invite','结伴','邀请上船',m.canInvite]
  ] as const
  // Keep the fixed slots only where a course or special job needs them.
  const fixed=!!m.job||m.openings.length>0
  const visible=list.map((a,j)=>({a,j})).filter(({a})=>fixed||a[3])
  const cols=mob?2:visible.length,rows=Math.ceil(visible.length/cols)
  const steph=mob?(h-header-gap*(rows-1)-16)/rows:h-header-23
  visible.forEach(({a:[id,title,desc,enabled],j},pos)=>{
    // The spare action and the unique second runner keep separate seats.
    const solo=m.openings.length===1&&m.openings[0].route
    const index=solo==='blue'&&j>=2?5-j:pos
    const last=mob&&index===2&&visible.length===3
    const stepw=last?w-2*x:(w-x*2-gap*(cols-1))/cols
    const left=x+index%cols*(stepw+gap)
    const top=y+header+Math.floor(index/cols)*(steph+gap)
    if(!enabled&&j>=2&&(!solo||j===3)&&openingTile(p,ui,solo||j===2||canBurst?0:1,left,top,stepw,steph))return
    if(!enabled&&id==='invite')return
    const pick=m.options.find(o=>o.skill===id)
    const down=p.button(id,pick?describeMove(m,pick)+(pick.bonus?'，可合击带贝':''):title+'，'+desc,left,top,stepw,steph,!enabled)
    const ty=top+down
    const [from,to,trim,light]=enabled?styles[j]:['#364963','#26374e','#526984','#899aae']
    const drops=!!pick&&losesFireBoat(m,pick)
    const combo=!!pick?.duet?.combo
    const guiding=!!m.formation&&m.onTrack&&m.round<=2
    const match=guiding&&watchMove(m,id)
    const trick=guiding?undefined:m.tricks[m.player.id]
    const focus=trick&&trick.skill===id&&enabled
    const active=enabled&&p.hover===id
    const r=mob?14:19
    const center=ty+steph*.5
    const link=m.link?.skill===id&&enabled?m.link:undefined
    const rescue=m.route&&!m.route.saved&&m.escorts[j]
    const demo=m.route&&!m.route.saved&&demonstrating(ui)
    const coached=routeMark(ui)
    const glow=guiding?match:trick?.relay?!!focus:combo||(!drops&&(coached?coached===id&&!ui.gated:!ui.gated&&(demo?m.routeMove:m.suggestion)===id&&enabled&&!m.partner&&
      (m.route?demo||m.hp<=m.revenge:!(m.sea?.available&&(!m.index||m.sea.coast)))))
    tablet(p,left,ty,stepw,steph,from,to,active?white:drops?"#ff967f":combo&&(!trick?.relay||focus)?gold:link&&!trick?.relay?mint:glow?gold:trim,active||glow||!!link&&!trick?.relay,!enabled)
    p.box(left+9,ty+5,stepw-18,steph*.39,r-5,p.grad(ty,steph*.47,active?'#ffffff33':'#ffffff18','#ffffff00'))
    const width=Math.min(stepw*.37,steph*.80)
    const ix=left+width*.5+stepw*.055
    p.c.globalAlpha=enabled?1:.61
    if(!guiding&&!drops&&(!trick?.relay||focus)&&(enabled&&j===2||combo))corona(p,ix,center,width*.53,p.time,gold)
    else if(glow)shine(p,ix,center,width*.75,trim,.67)
    if(m.job&&j===3)crest(p,ix,center,width*.43,'lamp')
    else emblem(p,m.player.id,j,ix,center+width*.48,width)
    p.c.globalAlpha=1
    if(j<3&&enabled&&m.sea){
      const hurt=pick?m.fog-pick.fog:0
      const bar=stepw*.78,ax=left+stepw*.11,ay=ty+steph-9
      p.box(ax,ay,bar,4,2,'#0b233d')
      p.box(ax,ay,bar*hurt/m.fog,4,2,drops?'#f58a78':hurt===m.fog?gold:'#bc9dfd')
      if(hurt===m.fog&&!drops)p.icon('check',ax+bar,ay,17,gold)
    }
    const tx=left+stepw*.455
    p.text(focus&&trick.relay?trick.name:title,tx,center-steph*.132,mob?(single?18:21):26,enabled?white:'#c3d3dd','left',stepw*.47,800,enabled?'#0a344a':'')
    if(link&&!trick?.relay&&!pick?.bonus){p.circle(left+stepw-12,ty+10,10,ink,mint);p.icon('swap',left+stepw-12,ty+10,15,mint)}
    const dy=center+steph*.175,fs=mob?(single?13:w>=400?16:14):17
    if(focus&&trick.relay){
      const hot=trick.name==='加火'
      p.icon(hot?'bolt':'sword',tx+7,dy,16,gold)
      p.text(hot&&!m.rival?'接大招':m.duel?'接棒':'双箭',tx+18,dy,fs,gold,'left',stepw*.5-17,800)
    }else if(combo){
      scaleGem(p,tx+7,dy,10,true,true)
      p.text(eventName(m,pick!),tx+19,dy,fs,gold,'left',stepw*.51-18,800)
    }else if(drops){
      p.icon('ship',tx+7,dy,17,'#ffb99a')
      p.line([tx,dy+7,tx+14,dy-7],'#ff7857',2.5)
      p.text('艇掉队',tx+19,dy,fs,'#ffe0b7','left',stepw*.49-18,800)
    }else if(pick&&!m.work&&!pick.missed&&pick.health&&!(pick.locks||pick.partner)){
      const hp=pick.health-m.hp
      const space=stepw*.51
      cloud(p,tx+5,dy,fs*.59)
      p.text(shift(pick.fog-m.fog),tx+14,dy,fs,white,'left',space*.3)
      const xx=tx+space*.52
      if(hp){
        p.icon('heart',xx+6,dy,fs,hp<0?'#ff8d8d':mint)
        p.text(shift(hp),xx+14,dy,fs,hp<0?'#ffd0bb':mint,'left',space*.31)
      }else{
        p.icon('check',xx+6,dy,fs,mint)
        p.text('安全',xx+13,dy,fs,mint,'left',space*.31)
      }
    }else{
      const label=pick?eventName(m,pick):desc
      const bad=pick&&(pick.missed||!pick.health||label==='重接步骤')
      p.text(label,tx,dy,fs,bad?'#ffb6a6':pick?mint:enabled?'#d2f6ff':'#b7cbdb','left',stepw*.505,700)
    }
    if(pick&&!pick.bonus&&pick.energy>m.energy&&!m.work&&!link&&!m.route){
      p.box(left+stepw-38,ty+3,35,18,9,ink,gold)
      p.icon('bolt',left+stepw-30,ty+12,13,gold)
      p.text('+'+(pick.energy-m.energy),left+stepw-14,ty+12,12,gold)
    }
    if(enabled&&actionMark(p,m,id,left+15,ty+14)){/* paired with the portrait */}
    else if(enabled&&pick?.bonus&&m.echo){
      pearlMark(p,left+15,ty+14,12)
    }else if(m.paired&&enabled&&j<3){
      const xx=left+14,yy=ty+14
      p.circle(xx,yy,11,ink,m.echo?gold:'#66c3ed',1.5)
      if(m.echo)paddle(p,xx,yy,true,.67)
      else p.icon('book',xx,yy,16,paper)
    }
    if(focus){
      const xx=left+14,yy=ty+steph-18
      if(!m.duel&&trick.relay&&trick.name!=='加火'&&!m.scales.rainbow.includes(m.stage.node))rainbowGem(p,xx,yy,11)
      else relayMark(p,xx,yy,trick.path==='guard',11)
    }else if(!guiding&&enabled&&!drops&&!m.duet?.broken&&m.pose?.counter===id&&(!m.route||m.route.saved||m.route.guide===id))medal(p,id,left+14,ty+steph-18,11)
    if(m.route&&enabled&&j<3){
      const q=left+stepw-15,y0=ty+14
      const smash=m.area===2&&m.route.heat===2&&j===2
      if(!guiding&&(!trick?.relay||focus)&&!drops&&(rescue||smash||!m.route.saved&&m.route.guide===id)){
        p.circle(q,y0,13,ink,rescue?mint:gold,1.4)
        if(rescue)p.icon('ship',q,y0,19,mint)
        else if(smash){p.icon('sword',q,y0,19,gold);p.line([q-8,y0+9,q+8,y0-8],white,1.5)}
        else if(m.area===2)artPart(p,'flame',q,y0,18,20)
        else p.star(q,y0,10,gold)
      }
      if(!guiding&&glow&&(demo||coached))finger(p,ix+width*.3,center+width*.13,p.time)
    }else if(glow&&!link&&!m.route){
      if(!pick||pick.energy<=m.energy||m.work)p.star(left+stepw-13,ty+11,10,'#fff7c2')
      if(m.isVoyage){
        const t=ui.reduced?0:(Date.now()-ui.since)/1000
        if(!(m.sea?.available&&(!m.index||m.sea.coast))&&(m.area||!m.total||m.phase==='choose'&&m.round<=2||id!=='light'))finger(p,ix+width*.29,center+width*.12,t)
      }
    }
    if(id==='guard'&&!m.guard.shield)p.line([ix-width*.34,center-width*.31,ix+width*.34,center+width*.31],'#ff805c',4)
    if(id==='burst'&&!canBurst)for(let i=0;i<2;i++)p.circle(ix-7+i*14,center+width*.35,5,m.energy>i?gold:ink,white)
    if(!enabled){
      const xx=left+stepw-(mob?19:24),yy=ty+steph*.30
      p.box(xx-4,yy-5,8,9,4,'#00000000','#8ba7b9',2);p.box(xx-7,yy,14,10,3,'#a0b9cd')
      p.circle(xx,yy+4,1.6,ink)
    }
  })
}

function teach(p:Paint,ui:Frame,w:number,y:number,mob:boolean){
  const n=ui.moved
  const sz=Math.min((w-145)/10,mob?24:28),r=sz*.34
  const left=(w-(10*sz+112))/2
  for(let j=0;j<10;j++){
    const x=left+sz*(j+.5)
    p.box(x-sz*.46,y-sz*.46,sz*.92,sz*.92,4,'#071f32','#80b7ba',1)
    if(j<8+n){
      p.circle(x,y,r,j<8?mint:gold);p.circle(x-2,y-2,r*.32,white)
    }
  }
  for(let j=n;j<5;j++)p.circle(left+(j+.5)*sz,y+sz+2,r,gold,white,1)
  if(n<2)p.pill('pearl','移一颗',left+10*sz+12,y-12,100,48,false,16)
  else p.text('10 + 3 = 13',left+10*sz+60,y+8,17,gold)
}
function answer(p:Paint,ui:Frame,w:number,y:number,h:number,mob:boolean) {
  const m=ui.model,t=m.task!,i=t.skill==='light'?0:t.skill==='guard'?1:t.skill==='burst'?2:3
  const title=t.purpose==='mail'?'来信 · ':t.purpose==='diagnostic'?'摸底 · ':t.purpose==='transfer'?'挑战 · ':t.purpose==='tower'?(m.review?'守塔小结 · ':'守塔练习 · '):''
  const info=m.reef&&t.skill?'点灯 ×2':t.first==='wrong'?'再试一次':t.hintLevel?'一起想想':t.skill?'答对后出招':'答对就结伴'
  const width=Math.min(w-24,810),x=(w-width)/2
  if(pendingCast(ui))casting(p,ui,x,y+13,width-evtWidth(mob)-8)
  else{
    if(m.reef&&t.skill)cabin(p,x+17,y+36,.79,false,0,true)
    else emblem(p,m.player.id,i,x+17,y+52,34)
    p.text(!t.skill&&mob?'结伴':m.reef&&t.skill?title+info:title+['轻击','守击','大招','结伴'][i]+'  ·  '+info,x+41,y+35,mob?15:18,gold,'left',width-evtWidth(mob)-48)
  }
  if(!t.skill){
    p.pill('cancel','暂不邀请',x+width-evtWidth(mob),y+13,evtWidth(mob),48,false,mob?14:16)
    if(t.hintLevel<2)p.pill('hint',t.hintLevel?'讲解':'求助',x+width-evtWidth(mob)-76,y+13,66,48,false,15)
  }
  else if(t.hintLevel<2)p.pill('hint',t.hintLevel?'看讲解':'陪我想想',x+width-evtWidth(mob),y+13,evtWidth(mob),48,false,mob?14:16)
  else p.text('已展开讲解',x+width-5,y+35,14,mint,'right')
  if(!t.skill){
    if(!mob)p.text('熟题邀请，不会反击',w/2,y+35,16,mint)
    else p.text('不会反击',x+42,y+57,12,mint,'left')
  }else if(!mob&&(!pendingCast(ui)||width>650)){
    p.text('反击 '+m.revenge+'    ·    能量 '+m.energy+' / 2',w/2,y+35,16,'#d7e8ee')
  }else if(!pendingCast(ui)){
    p.text('反击 '+m.revenge+'    ·    能量 '+m.energy+' / 2',x+42,y+57,12,'#bad5df','left')
  }
  p.text(t.prompt,w/2,y+(mob?96:91),mob?(m.subject==='M'?30:24):35,white,'center',width-12)
  if(t.hintLevel){
    const line=t.hintLevel===2?t.explanation:t.hint
    p.text(line,w/2,y+129,mob?16:19,mint,'center',width-6)
    if(t.id==='M01')teach(p,ui,w,y+(mob?168:164),mob)
  }
  const gap=mob?10:16,aw=(width-2*gap)/3,ah=mob?60:65
  const ty=y+h-ah-(mob?18:20)
  t.choices.forEach(({key,label,removed},j)=>{
    const xx=x+j*(aw+gap)
    const yy=ty+p.button('option-'+key,label,xx,ty,aw,ah,removed)
    const hv=p.hover==='option-'+key
    p.box(xx,ty+4,aw,ah,14,removed?'#071c2c':'#a87c42')
    p.box(xx,yy,aw,ah,14,removed?'#213d53':p.grad(yy,ah,hv?'#fffef8':'#fffbed',hv?'#ffe18b':'#ffe9bb'),removed?'#496d7b':hv?gold:'#fff1cb',2)
    if(!mob){
      p.circle(xx+27,yy+ah/2,14,removed?ink:'#ebd1a0')
      p.text(key,xx+27,yy+ah/2,15,removed?'#8295a3':'#866131')
    }
    p.text(removed?'× '+label:label,xx+aw/2,yy+ah/2,mob?22:26,removed?'#9fb1bf':ink,'center',aw-(mob?14:84))
  })
  if(!t.skill&&t.hintLevel===0)p.text('答对或订正，就能邀请它上船',w/2,y+121,14,mint)
}
const evtWidth=(mob:boolean)=>mob?99:133

export function sailingTeams(m:Frame['model']){
  const pet=m.roster.find(a=>a.id===m.stage.family)!
  const first=[pet,...m.squad.filter(a=>a.id!==pet.id)]
  return [{crew:first.slice(0,3),home:first[3]}, {crew:m.squad,home:m.atPort?pet:undefined}]
}
// Open the receipt from the result itself. The sailing buttons never move.
function receipt(p:Paint,u:Frame,c:number,y:number,width:number,height:number){
  const open=u.fold==='loot'
  const replay=!!u.model.wake
  const off=p.button(open?'foldBack':'showLoot',open?'收起本场收获':replay?'回看出招与本场收获':'查看本场收获',c-width/2,y+5,width,height-6)
  if(open){
    p.circle(c-width/2+15,y+26+off,13,ink,mint,1.4)
    p.icon('back',c-width/2+15,y+26+off,16,mint)
    return true
  }
  const Y=y+height-22+off
  const r=replay?69:48
  p.box(c-r,Y-16,2*r,32,16,'#092540','#72b9cc',1.3)
  if(replay)p.icon('play',c-r+19,Y,16,gold)
  else objectArt(p,u.model.reward?'chest':'album',c-r+19,Y,23)
  p.text(replay?'回看 · 收获':'收获',c+1,Y,15,paper)
  p.icon('go',c+r-16,Y,14,mint)
  if(u.model.scales.treasure){
    shell(p,c+r+16,Y,11)
    p.text('+'+pearlValue,c+r+38,Y,15,gold)
  }
  return false
}
function recruitment(p:Paint,u:Frame,w:number,y:number,h:number){
  const m=u.model
  const pet=m.roster.find(a=>a.id===m.stage.family)!
  const width=Math.min(w-26,578),span=(width-10)/2,c=w/2
  p.heading=pet.name+'成了伙伴！'
  if(!receipt(p,u,c,y,width,105)){
    const left=c-Math.min(99,width*.32)
    shine(p,left,y+36,31,gold,.61)
    p.sprite(pet.index,left,y+60,53)
    p.text(p.heading,c+31,y+35,21,gold,'center',width-77)
  }else{
  p.text(p.heading,c,y+29,21,gold,'center',width-64)
    const pay=m.reward?'已得  航程 +'+m.stage.xp+'   灯贝 +'+m.stage.shells:'伙伴已登记 · 首奖已领'
    if(m.scales.treasure){
      p.text((m.reward?'灯贝 +'+m.stage.shells+'   ':'')+(m.scales.painted?'合击 +2  捞贝 +3':'捞贝 +3'),c,y+64,17,gold)
    }else if(m.duet&&m.scales.painted){
      const span=Math.min(338,w-16)
      rainbowGem(p,c-span*.446,y+64,12)
      p.text(m.reward?'接力  灯贝 +'+m.stage.shells+' +2':'接力 +2 贝',c-span*.22,y+64,15,gold,'center',span*.36)
      const g=m.scales.gain
      if(g)scaleGem(p,c+span*.035,y+64,12,true,true)
      p.text(g?'×'+g+'  '+(m.scales.owned?'返':'抵')+2*g+' 贝':'伙伴已登记',c+span*.264,y+64,15,mint,'center',span*.36)
    }else if(m.duet&&m.scales.gain){
      const size=Math.min(w-22,338),x=c-size/2,g=m.scales.gain
      const base=m.reward?'已得  航程 +'+m.stage.xp+'  灯贝 +'+m.stage.shells:'已得  补领奖励'
      p.text(base,x+size*.267,y+64,15,mint,'center',size*.52)
      scaleGem(p,x+size*.59,y+64,12,true,true)
      p.text('×'+g,x+size*.675,y+64,16,gold,'center',size*.10)
      p.text(m.scales.owned?'返 '+2*g+' 贝':'抵 '+2*g+' 贝',x+size*.86,y+64,15,mint,'center',size*.25)
    }else{
      p.icon('cup',c-107,y+64,21,gold)
      p.text(pay,c+11,y+64,17,mint,'center',Math.min(w-64,215))
    }
    const item=['灯镜碎片','信件','火种','星光'][m.area]
    const note=m.sea?m.sea.boats===2?shipment(m.area,m.index)+'已送到':'小艇在避风湾':(m.leveled?'升级到 ':'队伍 ')+'Lv.'+m.rank
    const up=m.roster.filter(v=>v.growth.earned&&v.growth.level>v.growth.before)
    const earned=up.map(v=>v.name+'升到 Lv.'+v.growth.level).join(' · ')
    const detail=m.reef?.hunt&&m.cleared===1?'下一站  ·  小蟹夹绳挡浪':
      [m.sea||!earned?note:'',earned||(m.reward&&!m.sea?item+' '+m.cleared+'/5':'')].filter(Boolean).join('  ·  ')
    const arrow=m.bow
    const reward=arrow?.raised||arrow?.paw
    const left=c-Math.min(w-16,360)/2
    if(arrow?.paw)starPaw(p,left+13,y+92,11,mint)
    if(arrow?.raised)for(let i=0;i<3;i++)p.star(left+34+i*13,y+92,8,i<m.glints[m.area+1].level?gold:'#6a8096')
    const result=m.roster.filter(a=>a.growth.earned)
    if(arrow?.shot&&result.length){
      const width=Math.min(w-16,360)-(reward?74:0),gap=width/result.length
      p.heading=pet.name+'已上船，'+result.map(a=>a.name+(a.growth.before!==a.growth.level?'升到 '+a.growth.level+' 级':a.growth.goal?'历练加一':'已满级')).join('，')
      for(const [i,q] of result.entries()){
        const X=left+(reward?74:0)+i*gap+gap/2,g=q.growth
        p.sprite(q.index===1?4:q.index,X-21,y+104,26)
        p.text(g.before!==g.level?'Lv.'+g.level:g.goal?g.wins+'/'+g.goal:'满级',X+10,y+92,15,g.before!==g.level?gold:mint,'center',gap-28)
      }
    }else p.text(detail,c+(reward?31:0),y+92,15,paper,'center',reward?Math.min(w-90,282):w-18)
  }
  const teams=sailingTeams(m)
  if(m.stage.node==='1-1'&&teams.every(v=>v.crew.length===2)){
    // The seats never exchange places. One wheel moves between them.
    const ht=Math.min(108,h-126),top=y+111,gap=6,b=(width-gap)/2
    const key=u.pressed||u.hover,hand=key==='firstMate'?-1:key==='claim'?1:0
    const mid=top+ht*.52,half=Math.min(106,width*.228)
    const time=u.reduced?0:p.time
    p.box(c-width/2,top,width,ht,16,p.grad(top,ht,'#1c5265','#0b3147','#102940'),'#6ca7b6',1.5)
    for(const [i,{crew}] of teams.entries()){
      const a=crew[0],x=c+(i?gap/2:-gap/2-b),d=i?1:-1
      const dy=p.button(i?'claim':'firstMate',a.name+'带队，和'+crew[1].name+'一起出发',x,top,b,ht)
      const z=mid+dy,Y=top+dy,xx=c+d*half
      if(hand===d)shine(p,xx,z-7,ht*.62,mint,.56)
      const ww=Math.min(b-10,128)
      p.box(xx-ww/2,top+ht*.74,ww,ht*.23,ht*.1,hand===d?'#7a511f':'#0b1e34',hand===d?gold:'#4d8fa4',1)
      const r=Math.min(ht*.55,b*.48)
      p.sprite(a.index,xx,z+r*.14,r)
      if(a.id==='F04'&&m.cleared===1)piece(p,'shield',xx-r*.55,z-r*.35,r*.41)
      p.text(a.name+'掌舵',xx,Y+ht*.854,15,hand===d?gold:paper,'center',b-9)
    }
    const bob=Math.sin(time*2)*1.2
    piece(p,'skiff',c,mid+ht*.10+bob,half*3.36,ht*.295)
    const wheel=c+hand*half*.56
    p.c.save();p.c.translate(wheel,mid-ht*.065+bob)
    p.c.rotate(.15*Math.sin(time*2)+hand*.48)
    shine(p,0,0,ht*.32,gold,.36)
    piece(p,'helm',0,0,ht*.48)
    p.c.restore()
    if(!hand)for(const d of [-1,1])p.icon(d<0?'back':'go',c+d*half*.48,mid-ht*.17,15,gold)
    return
  }
  for(const [i,{crew,home}] of teams.entries()){
    const x=c+(i?5:-span-5),cx=x+span/2,ht=Math.min(108,h-126)
    const brief=crew[0].name+'带队'
    const label=brief+'，回港。出航 '+crew.map(a=>a.name).join('、')+(home?'。留港 '+home.name:'')
    const yy=y+111+p.button(i?'claim':'firstMate',label,x,y+111,span,ht)
    tablet(p,x,yy,span,ht,i?'#19476a':'#1e756d','#092945',i?'#87bfde':gold,!i)
    const Y=yy+ht*.34
    if(home){
      // Fixed destinations. Crew who stay aboard do not move between previews.
      const gap=Math.min(span*.30,55),size=Math.min(41,gap*.86,ht*.49)
      const left=cx-gap,right=cx+gap
      p.circle(left,Y,size*.52,ink,gold,2)
      p.sprite(crew[0].index,left,Y+size*.45,size)
      piece(p,'helm',left-size*.4,Y+size*.21,20)
      p.icon('go',cx-10,Y,17,mint)
      p.line([cx+7,Y-size*.45,cx+7,Y+size*.45],'#83a8b8',1.5)
      p.sprite(home.index,right,Y+size*.46,size*.86)
      artPart(p,'house',right-size*.36,Y-size*.31,size*.48)
    }else crewBoat(p,crew,cx,Y,span-15,Math.min(61,ht*.54))
    p.text(brief,cx,yy+ht*.78,17,i?paper:gold,'center',span-8)
  }
}
// Same hero portraits and gold milestone segment as the bow. Each panel
// represents one real victory stamp, including when the result is restored.
function training(p:Paint,crew:Frame['model']['roster'],cx:number,cy:number,span:number,f:number,student?:string){
  const n=crew.length,w=Math.min(span,n*166),gap=w/n
  for(const [i,q] of crew.entries()){
    const g=q.growth,up=g.before!==g.level,col=up?gold:mint
    const x=cx-w/2+i*gap,y=cy-25,r=Math.min(22,gap*.19),left=x+2*r+7
    const len=gap-2*r-13,Y=cy+11
    p.box(x+1,y,gap-3,51,12,p.grad(y,51,i?'#133959':'#215567','#071c33'),i?'#57849a':col,1.5)
    const px=x+4+r
    shine(p,px,cy,r*1.5,col,.46)
    if(q.id===student)pupil(p,px,cy,r*.94,q.index,g.wins-1,up?g.wins:g.goal??10,true)
    else p.sprite(q.index===1?4:q.index,px,cy+r,2*r)
    const badge=up?'Lv.'+g.level:g.goal?g.wins+'/'+g.goal:'满级'
    if(len>72&&up){
      p.text('Lv.'+g.before,left,cy-6,14,paper,'left',len*.36)
      p.icon('go',left+len*.45,cy-6,15,mint)
      p.text(badge,left+len,cy-6,17,col,'right',len*.46)
    }else p.text(badge,left+len*.5,cy-6,16,col,'center',len)
    const goal=up?g.wins:g.goal
    p.box(left,Y,len,7,3,ink)
    if(goal){
      const next=len*(g.wins-1+f)/goal
      if(next>0)p.box(left,Y,next,7,3,gold)
      if(g.wins>1)p.box(left,Y,len*(g.wins-1)/goal,7,3,mint)
      if(f<1)flare(p,left+next,Y+3,6,gold)
    }else p.box(left,Y,len,7,3,mint)
  }
}
function wildResult(p:Paint,u:Frame,w:number,y:number,h:number){
  const m=u.model,span=Math.min(w-26,550),c=w/2,l=c-span/2,t=p.time
  const progress=m.roster.filter(a=>a.growth.earned&&(a.growth.goal||a.growth.before!==a.growth.level))
  progress.sort((a,b)=>Number(b.growth.before!==b.growth.level)-Number(a.growth.before!==a.growth.level)||
    Number(b.id===m.player.id)-Number(a.id===m.player.id))
  const learner=progress.find(q=>q.id===(m.bow?.shot?.support??m.bow?.result?.mate))
  const helper=m.helper&&progress.find(a=>a.id===m.helper!.pet&&a.growth.before!==a.growth.level)
  const hero=learner??helper??progress.find(q=>q.id===m.bow?.shot?.family)??progress[0]??m.player
  const g=hero.growth,up=g.before!==g.level
  const label=up?hero.name+'升级！':m.duet&&m.sea?m.duet.escorted?shipment(m.area,m.index)+'送达！':'主船到港！':m.reward?m.story.repair+'！':progress.length?'伙伴历练！':'重访成功！'
  const group=!!m.bow?.shot&&progress.length>1
  const changes=[hero,...progress.filter(q=>q!==hero)]
  if(m.bow?.shot){
    p.heading=progress.map(({name,growth:a})=>name+(a.before!==a.level?'升到 '+a.level+' 级':a.goal?'历练加一，'+a.wins+'/'+a.goal:'已满级')).join('，')
    if(m.bow.paw)p.heading+='，爪印加一'
    if(m.bow.raised)p.heading+='，第'+(m.area+1)+'岛星光加一'
  }
  const f=u.reduced||!u.fx?.win?1:clamp((Date.now()-u.fx.start-180)/630,0,1)
  const supported=m.bow?.shot?.support
  if(!receipt(p,u,c,y,span,147)){
    const Y=y+61
    if(m.race?.protected){
      starShield(p,c-84,Y,32,m.race.current)
      p.text('连星守住了！',c+32,Y,22,gold)
      p.heading='连星守住了，'+m.race.current+' 星'
    }else if(m.race){
      flagGoal(p,m,c,Y)
      p.heading=rewardName(m.race)+'，连星 '+m.race.current
    }else if(m.bow?.shot&&!supported&&!m.bow.shot.net&&(m.bow.star||m.bow.paw)){
      // Follow the arrow first. Training stays attached to the actual earners.
      const b=m.bow,both=b.paw&&b.star,cy=y+(progress.length?32:56)
      const x=c-(both?87:54),r=15+4*f
      const title=both?'双箭齐发':b.paw?'收爪印':b.raised?'点亮星光':'收星印'
      if(b.paw){
        p.circle(x,cy,22,ink,mint,2)
        starPaw(p,x,cy,r*.76,mint)
      }
      if(b.star){
        const sx=x+(both?49:0)
        shine(p,sx,cy,29,gold,.68)
        p.star(sx,cy,r,gold)
        if(f<1)flare(p,sx+14,cy-15,8*f,white)
      }
      p.text(title,c+(both?34:25),cy,20,gold,'center',span-115)
      p.heading=title+(p.heading?'，'+p.heading:'')
      if(progress.length)training(p,changes,c,y+81,span,f)
    }else if(progress.length){
      const X=c-Math.min(97,span*.32),tint=up?gold:mint
      shine(p,X,Y,51,tint,.53)
      if(hero.id===supported)pupil(p,X,Y,35,hero.index,g.wins-1,up?g.wins:g.goal??10,true)
      else{
        p.circle(X,Y,34,ink,tint,2)
        p.sprite(hero.index,X,Y+31,68)
      }
      p.text(hero.name+(up?'升级！':' · 历练 +1'),c+37,Y-14,20,tint,'center',span-104)
      if(up){
        p.text('Lv.'+g.before,c-13,Y+19,17,paper)
        p.icon('go',c+31,Y+19,21,mint)
        p.text('Lv.'+g.level,c+78,Y+19,23,gold)
        if(f<1)flare(p,X+27,Y-21,10+f*6,gold)
      }else{
        const fill=Math.min(1,g.wins/(g.goal||1))
        p.box(c-38,Y+15,95,9,5,ink,'#428a94')
        if(fill)p.box(c-38,Y+15,95*fill*(1-(1-f)**3),9,5,mint)
        p.text(g.wins+'/'+g.goal,c+88,Y+19,16,paper)
      }
    }else{
      p.icon(m.sea?'ship':'cup',c,Y-19,35,gold)
      p.text(m.canInvite?m.stage.enemy+'想上船！':label,c,Y+22,21,gold,'center',span)
    }
  }else{
    if(supported&&learner)p.text(learner.name+(up?'升级！':' · 历练 +1'),c,y+26,22,gold,'center',span)
    else if(m.race?.protected){
      starShield(p,c-78,y+25,21,m.race.current)
      p.text('连星守住了！',c+12,y+26,21,gold)
    }else if(m.race&&(!up||m.race.weave))flagGoal(p,m,c,y+26)
    else p.text(group&&!up&&learner?learner.name+' · 历练 +1':label,c,y+26,22,gold,'center',span)
    const W=Math.min(330,span),x=c-W/2,cy=y+69,face=x+31
    if(group)training(p,changes,c,cy,span,f,supported)
    else{
    shine(p,face,cy,39,up?gold:mint,.58)
    p.circle(face,cy,27,ink,up?gold:mint,2)
    if(supported===hero.id)pupil(p,face,cy,25,hero.index,g.wins-1,up?g.wins:g.goal??10,true)
    else p.sprite(hero.index===1?4:hero.index,face,cy+23,52)
    if(up){
      for(let i=0;i<6;i++)p.star(face+31*Math.sin(i*1.047+t),cy+30*Math.cos(i*1.047+t),2+i%3,gold)
      p.text('Lv.'+g.before,x+91,cy-6,16,paper)
      p.icon('go',x+128,cy-6,17,mint)
      p.text('Lv.'+g.level,x+169,cy-6,23,gold)
      p.icon('bolt',x+W-69,cy-7,17,gold)
      p.text('大招 +'+(g.level-1),x+W-31,cy-6,15,mint,'center',60)
    }else{
      p.text(hero.name+'  Lv.'+g.level,x+68,cy-5,16,paper,'left',W*.46)
      p.text(!g.goal?'满级':g.wins+' / '+g.goal+' 站',x+W-5,cy-5,15,mint,'right',W*.29)
    }
    const width=W-75
    p.box(x+68,cy+12,width,8,4,ink,'#428a94')
    const end=up||!g.goal?1:g.wins/g.goal,fill=end*(g.earned?1-(1-f)**3:1)
    if(fill>0)p.box(x+68,cy+12,width*fill,8,4,up?gold:mint)
    if(f<1)flare(p,x+68+width*fill,cy+16,8,gold)
    }
    const pay=m.race?.protected?'本场 '+m.moves.length+' 招':m.race?rewardName(m.race):m.reward?'航程经验 +'+m.stage.xp+'   灯贝 +'+m.stage.shells:
      '本场 '+m.moves.length+' 招   ·   最佳 '+m.best[m.stage.node]+' 招'
    const item=['灯镜','信件','火种','星光'][m.area]
    const note=m.reward?item+' '+m.cleared+'/5':'最佳 '+m.best[m.stage.node]+' 招'
    const b=m.bow,stars=m.glints[m.area+1]
    // The escort row already itemizes this shell when it is present.
    const inlineShell=m.scales.treasure&&(!m.duet||m.race)
    if(m.scales.treasure)p.heading+='，灯贝加'+pearlValue
    if(inlineShell||b?.shot&&(b.paw||b.raised)){
      const v=(b?.paw?49:0)+(b?.raised?56:0)+(inlineShell?52:0),a=c+span*.5-v
      p.text(pay,c-v*.5,y+113,15,paper,'center',span-v-9)
      p.box(a,y+100,v,26,13,'#061933',b?.paw?mint:gold,1.3)
      if(inlineShell){
        const mid=a+(b?.paw?49:0)+25
        shell(p,mid-10,y+113,10)
        p.text('+'+pearlValue,mid+10,y+113,15,gold)
      }
      if(b?.paw){
        starPaw(p,a+14,y+113,9,mint)
        p.text('+1',a+33,y+113,15,mint)
      }
      if(b?.raised)for(let i=0;i<3;i++){
        const X=a+v-44+16*i
        if(b.raised&&i===stars.level-1)shine(p,X,y+113,18,gold,.9)
        p.star(X,y+113,8,i<stars.level?gold:'#6a8096')
      }
      if(!u.reduced&&f<1){
        const X=a+v/2+(c-a-v/2)*(1-f),Y=y+113-70*(1-f)
        if(b?.paw)starPaw(p,X-(b.raised?14:0),Y,10,mint)
        if(b?.raised)p.star(X+(b.paw?14:0),Y,12,gold)
      }
    }else p.text(m.duet||!m.reward?pay:pay+'   ·   '+note,c,y+113,15,paper,'center',span)
    const more=progress.filter(v=>v!==hero)
    const ship=m.sea?m.sea.boats===2?shipment(m.area,m.index)+'已送到':'小艇在避风湾':''
    const next=more.map(({name,growth:g})=>name+(g.level>g.before?'升到 Lv.'+g.level:g.goal?' '+g.wins+'/'+g.goal+' 站':' 已满级')).join('  ')
    const info=[ship,next||(!ship?(m.canInvite?m.stage.enemy+'想上船！':m.reef?.hunt&&m.owned?'码头安全了':m.story.repair):'')].filter(Boolean).join(' · ')
    if(m.race){
      flagResult(p,m,c,y+138)
      p.heading+='，'+pay+'，连星 '+m.race.current+'，最佳 '+m.race.best
    }else if(m.duet)spoils(p,m,c,y+138,span)
    else p.text(info,c,y+138,14,mint,'center',span)
  }
  const by=y+h-70,bw=(span-10)*.5
  if(m.canInvite){
    const v=by+p.button('invite','捕捉'+m.stage.enemy+'，邀请上船',l,by,bw,54)
    tablet(p,l,v,bw,54,'#258077','#074459',gold,true)
    const fx=l+27,mid=v+27
    lifeline(p,fx,mid,20,t)
    p.sprite(m.enemy===1?4:m.enemy,fx,mid+18,38)
    p.text('捕捉',l+bw*.65,mid,19,gold)
  }else if(m.again74)p.pill('raceAgain',m.race?'再战':'接力赛',l,by,bw,54,false)
  const alone=!m.canInvite&&!m.again74
  p.pill('claim',m.canInvite?'先回港':'回港',alone?l:l+bw+10,by,alone?2*bw+10:bw,54,!m.canInvite)
}
function result(p:Paint,ui:Frame,w:number,y:number,h:number,mob:boolean) {
  const m=ui.model,lost=m.phase==='lost'
  if(m.job&&!lost){
    const q=m.job
    if(m.achieved){
      const px=w/2-101
      p.circle(px,y+36,25,'#13577c',gold,2)
      if(q.elite)p.star(px,y+36,18,gold)
      else if(q.pet)p.sprite(m.player.index,px,y+56,46)
      else crest(p,px,y+36,19,'lamp')
      for(let j=0;j<3;j++)p.star(px-22+j*20,y+12+(j===1?-2:4),4,paper)
    }
    p.text(m.achieved?'救援成功！':'雾散了，再试一次吧',w/2,y+36,23,gold)
    p.text(m.achieved?q.end:m.job.elite&&m.independent<2?'独立首答 '+m.independent+'/2 · 少了 '+(2-m.independent)+' 次':q.goal,w/2,y+75,17,paper,'center',w-32)
    p.text(m.keepsake?'新信物  ·  '+q.prize:m.achieved?'信物已收藏，不会重复发放':'下次先完成条件，再清完雾',w/2,y+110,17,mint)
    p.text(m.keepsake&&m.starSail&&q.elite?'四枚星章齐了，星帆已升起！':q.elite?m.answerGoal+'  ·  '+(m.tactic||'战术已达标'):q.pet&&m.achieved?'回港可以选择伙伴本领':'记录已保存',w/2,y+143,15,paper)
    const B=Math.min(w-32,510)
    p.pill('claim',m.keepsake?'收下信物，返回救援站':'回到救援站',(w-B)/2,y+h-72,B,51,true)
    return
  }
  if(m.isVoyage&&!lost){
    if(m.joined)return recruitment(p,ui,w,y,h)
    if(m.wild||m.duet)return wildResult(p,ui,w,y,h)
    const night=m.reef?.night,log=night===undefined?undefined:m.night
    const rescue=log?.last??(m.reef?.pattern?m.docking:undefined)
    const lit=log&&night!==undefined&&log.count>night
    const passenger=!!(lit&&night!==undefined&&log?.sky?.[night%12]&&m.reef?.visitor?.saved===requestCount(night))
    const title=passenger?'星灯护航！':m.sea?.beacon?'双船接力 · 点亮港湾！':log?(lit?'夜灯亮了！':rescue?.aid?'援助到港':rescue?.route!==m.reef?.target?'试试另一条路':'把小船救回来了！'):rescue?(rescue.route==='fast'?'客船抢先到港！':'两艘船都到啦！'):m.boss?'灯塔亮起来了！':m.story.repair+'！'
    const wide=Math.min(w-26,570)
    if(!receipt(p,ui,w/2,y,wide,147)){
      p.heading=title
      if(m.boss&&m.reward)treasure(p,ui,w,y,title,'')
      else{
        p.text(title,w/2,y+37,mob?22:26,gold,'center',wide)
        if(m.reward){
          for(let j=0;j<5;j++){
            const X=w/2+(j-2)*40
            if(j===m.cleared-1)shine(p,X,y+79,27,islandLight[m.area],.81)
            if(m.area)collectible(p,m.area,X,y+79,15,j<m.cleared)
            else p.star(X,y+79,14,j<m.cleared?gold:'#51718a')
          }
        }else p.text(log?'第 '+(night!+1)+' 夜':rescue?describe(rescue):arrival(m),w/2,y+78,18,mint,'center',wide)
      }
    }else if(m.boss&&m.reward){
      const outcome=arrival(m)
      treasure(p,ui,w,y,title,outcome)
    }else{
      p.text(title,w/2,y+30,mob?22:27,gold,'center',wide-66)
      if(m.reward&&!m.boss){
        for(let j=0;j<5;j++){
          const xx=w/2+(j-2)*37,yy=y+74
          if(j===m.cleared-1){
            shine(p,xx,yy,32,islandLight[m.area],.91)
            flare(p,xx+11,yy-9,5+2*Math.cos(p.time*4),gold)
          }
          if(m.area){collectible(p,m.area,xx,yy,14,j<m.cleared);continue}
          p.line([xx,yy-14,xx+11,yy,xx,yy+14,xx-11,yy],j<m.cleared?mint:'#3f6476',1,true)
          if(j<m.cleared)p.star(xx,yy,9,white)
        }
       }else p.text(log?'第 '+(night!+1)+' 夜   '+(rescue!.route==='fast'?'抢渡':'护送')+'   '+rescue!.moves+' 招':rescue?describe(rescue):arrival(m),w/2,y+74,mob?16:19,white,'center',w-23)
      const was=log?log.previous:m.beforeDock
      const gain=rescue&&was&&better(rescue,was)?
        !was.stable&&rescue.stable?'救回 → 平稳':rescue.moves<was.moves?was.moves+' → '+rescue.moves+' 招':
        '♥ '+was.hp+(was.limit===rescue.limit?'':'/'+was.limit)+' → '+rescue.hp+(was.limit===rescue.limit?'':'/'+rescue.limit):''
      const ship=rescue?.edition===13&&!rescue.aid&&rescue.stable&&!was?.stable
      const score=log?(lit?log.count===6?'✦  夜航灯挂上船了！':log.count===12?'✦  星光绕灯！':'✦  '+(gain||'平稳到港'):'再试第 '+(log.count+1)+' 夜'):m.reward?'首通   +'+m.stage.xp+' 经验     +'+m.stage.shells+' 灯贝':rescue?ship?m.lights===4?'四星到齐   ✦   夜航开放':'★  点亮船影    '+m.lights+' / 4':gain?'同路新高   '+gain:!was?rescue.aid?'援助到港':'小船救回来啦！':'同路最佳   '+m.results[recordKey(rescue)].moves+'招   ♥ '+m.results[recordKey(rescue)].hp+'/'+m.results[recordKey(rescue)].limit:'重访完成   ·   本机最佳 '+m.best[m.stage.node]+' 回合'
      const improved=m.skills.includes(14+m.area)
      const trial=m.boss&&!m.reward&&night===undefined?
        improved?'合击「'+method(14+m.area)+'」已强化':m.area?'强化合击  ·  双船接力':'强化合击  ·  抢渡和护送都平稳到港':''
      p.text(score,w/2,y+109,mob?17:19,mint,'center',w-25)
      const extra=m.leveled?'升级到 Lv.'+m.rank+'    ·    ':m.reward?'队伍 Lv.'+m.rank+'    ·    ':''
      const item=m.reward?(m.boss?'获得'+m.land.medal:['灯镜碎片 ','信件 ','火种 ','星光 '][m.area]+m.cleared+' / 5'):'首通奖励已领过'
      if(m.sea){
        if(m.sea.beacon)p.star(w/2-132,y+137,8,gold)
        cargo(p,m.area,w/2-112,y+139,22)
        const dock=m.sea.boats===2?shipment(m.area,m.index)+'已送到':'小艇在避风湾'
        p.text(dock+(m.reward?'  ·  '+item:trial?'  ·  '+trial:''),w/2+15,y+140,16,gold,'center',w-110)
      }else if(trial&&!log)p.text(trial,w/2,y+140,mob?16:17,gold,'center',w-20)
      else p.text(rescue&&!m.reward?(rescue.edition?'接力 '+rescue.relays+' 次':'旧航程规则')+(gain.startsWith('♥')?'   ★   '+m.lights+' / 4':'     ♥ '+rescue.hp+'/'+rescue.limit):extra+item,w/2,y+140,mob?16:17,gold,'center',w-20)
    }
    const bw=Math.min(w-36,594),L=(w-bw)/2,ty=y+h-(mob?76:68),B=(bw-12)/2
    const single=!m.canInvite
    if(m.canInvite)p.pill('invite','结伴',L,ty,B,51,true)
    p.pill('claim',m.reward?m.boss?'领取勋章':'领奖':'回港',single?L:L+B+12,ty,single?bw:B,51,!m.canInvite)
    return
  }
  if(lost&&m.missedCrest){
    const B=Math.min(w-32,450),x=w/2,a=ui.waveDrill,safe=a==='guard',cy=y+81
    p.heading='试挡大浪，不花回合，'+(safe?'挡住了':a?strain(m.crestObject):'选择一招')
    p.text(safe?'挡住了！':a?strain(m.crestObject):'试挡大浪',x,y+25,20,safe?mint:gold)
    breaker(p,x-97,cy+8,31,p.time)
    for(const [j,id] of (['light','guard'] as const).entries()){
      const xx=x-35+69*j,yy=cy+p.button('drill-'+id,j?'试挡浪':'试轻击',xx-30,cy-30,60,60)
      p.circle(xx,yy,28,'#124461',id===a?safe?mint:'#ff9473':gold,2)
      emblem(p,m.player.id,j,xx,yy+20,43)
      if(a===id)p.icon(safe?'check':'exit',xx+22,yy-20,21,safe?mint:'#ff9473')
    }
    if(safe)artPart(p,'shield',x+82,cy,32)
    artPart(p,m.crestObject==='bridge'?'wheel':m.crestObject==='anchor'?'anchor':'boat',x+104,cy+(a&&!safe?16:0),44)
    p.icon('heart',x-45,y+135,21,'#ff8c89')
    p.text('再来  +'+m.aid,x+12,y+135,16,paper)
    p.pill('harbor','回港',x-B/2,y+h-69,(B-10)/2,50)
    p.pill('again','再来',x+5,y+h-69,(B-10)/2,50,true)
    return
  }
  if(lost&&m.isVoyage){
    const last=m.lastMoves
    const alt=last.at(-1)?.skill==='guard'?'light':'guard'
    p.text('再试一次',w/2,y+32,23,gold)
    const idx=(key:string)=>['light','guard','burst'].indexOf(key)
    last.forEach((a,i)=>{
      const x=w/2-99+58*i
      p.c.globalAlpha=i===1?.55:1
      emblem(p,a.active,idx(a.skill),x,y+105,47);p.c.globalAlpha=1
      if(i&&a.skill==='guard'&&last[0].skill==='guard')p.icon('exit',x,y+79,36,'#ff987b')
    })
    p.icon('go',w/2+12,y+81,30,gold)
    const r=w/2+90
    p.circle(r,y+80,32,'#206775',gold,2)
    emblem(p,m.player.id,idx(alt),r,y+104,51)
    if(!m.reef)p.button('practice-'+alt,'用'+(alt==='light'?'浪花':'护盾')+'重试',r-32,y+48,64,64)
    p.icon('heart',w/2-44,y+135,21,'#ff8c89')
    p.text(m.job?'重新救援':'再来  +'+m.aid,w/2+12,y+134,16,paper)
    const B=Math.min(w-32,500)
    p.pill('harbor','回港',(w-B)/2,y+h-69,(B-10)/2,50)
    p.pill('again','再来',(w+10)/2,y+h-69,(B-10)/2,50,true)
    return
  }
  const title=lost?'先歇一会儿':m.atPort?'队伍已满，苔帽蟹先回港啦！':m.joined?'苔帽蟹加入了队伍！':'桥洞的雾散了！'
  const message=lost&&m.job?'暂回港口或换一种策略重新挑战。':lost?'下次出发，体力上限增加 '+m.aid+' 点。':m.joined?'它松开了绳结，送给你一颗种子。':m.owned?'老朋友在桥头向你挥了挥钳子。':m.canInvite?'趁它还在桥头，可以邀请它一起上船。':'木板接好了。下次还能回来邀请它。'
  p.text(title,w/2,y+39,mob?24:30,gold,'center',w-24)
  p.text(message,w/2,y+79,mob?16:19,white,'center',w-25)
  p.text(lost?'试试守击，挡住这次反击。':m.reward?'首通奖励    经验 +10    灯贝 +6':'重访完成，保留这次的学习记录。',w/2,y+113,mob?16:19,mint)
  const bw=Math.min(w-28,660),left=(w-bw)/2,ah=51,gap=12
  if(!lost)p.text('本档首答 '+(m.stats.independent?m.stats.right+' / '+m.stats.independent:'暂无')+'     订正 '+m.stats.corrected+'     求助 '+m.stats.help,w/2,y+143,15,'#b6d1dc','center',w-20)
  const ty=y+h-ah-(mob?21:14)
  p.pill(m.canInvite?'again':'summary',m.canInvite?'再玩一场':'看手帐',left,ty,(bw-gap)/2,ah,false)
  p.pill(m.canInvite?'invite':'again',m.canInvite?'邀请结伴':lost?'满血重试':'再玩一场',left+(bw+gap)/2,ty,(bw-gap)/2,ah,true)
}
function tie(p:Paint,ui:Frame,w:number,y:number,h:number,mob:boolean){
  const step=ui.model.knots,land=ui.model.land,knots=land.order,area=ui.model.area
  const c=w/2,B=Math.min(w-28,485),base=(w-B)/2
  if(!area){
    p.text(land.crisis,c,y+29,18,paper)
    const size=(B-24)/3,mid=y+86
    p.line([base+14,mid,base+B-14,mid],'#9c693e',10)
    p.line([base+14,mid-2,base+B-14,mid-2],'#e2ae65',3)
    knots.forEach((key,i)=>{
      const x=base+size/2+(size+12)*i,done=i<step,now=i===step
      const bg=done?'#22796b':'#092036'
      p.circle(x,mid,27,bg,done?mint:now?gold:'#45768e',now?4:2)
      token(p,key,x,mid,18,done?paper:now?'#adc6d7':'#35566d',bg)
      if(done)p.icon('check',x+19,mid-20,17,mint)
      if(now)p.line([x-7,mid+31,x+7,mid+31,x,mid+39],gold,1,true)
    })
    ;['月','日','星'].forEach((key,j)=>{
      const done=knots.indexOf(key)<step,bx=base+(size+12)*j,hh=mob?73:58
      const miss=ui.missed===key
      const dy=y+133+p.button('knot-'+key,key+'形绳扣',bx,y+133,size,hh,done)
      const offset=miss&&!ui.reduced?Math.sin((Date.now()-ui.lastMiss!)/24)*Math.max(0,6-(Date.now()-ui.lastMiss!)/65):0
      const bg=done?'#102e42':'#24677b'
      p.box(bx+offset,dy,size,hh,15,bg,miss?'#ff936f':done?'#264660':'#6ecaca',2)
      if(done)p.icon('check',bx+size/2,dy+hh/2,24,mint)
      else token(p,key,bx+offset+size/2,dy+hh/2,21,paper,bg)
      if(miss)p.icon('exit',bx+size-13,dy+14,20,'#ff9174')
    })
    return
  }
  puzzle(p,ui,w,y,h)
}
export function controls(p:Paint,ui:Frame,w:number,y:number,h:number,mobile:boolean,quay=0){
  deck(p,0,y,w,h)
  if(ui.model.lighting)tie(p,ui,w,y,h,mobile)
  else if(ui.model.task?.ref)battleQuiz(p,ui,w,y,h)
  else if(ui.model.task)answer(p,ui,w,y,h,mobile)
  else if(ui.model.phase==='won'||ui.model.phase==='lost')result(p,ui,w,y,h,mobile)
  else if(ui.model.reply)counterDeck(p,ui,w,y,h)
  else if(choosingDuel(ui.model))duelMoves(p,ui,w,y,h)
  else if(ui.model.reef)helm(p,ui,w,y,h,quay)
  else choose(p,ui,w,y,h,mobile)
}
