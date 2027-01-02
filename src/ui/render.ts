import {menu} from './menu.ts'
import {mark as relayMark,outcome as relayLabel} from './relay.ts'
import {albumPanel} from './moments.ts'
import {bowField} from './starBow.ts'
import {lampNight} from './lampNight.ts'
import {arcade} from './arcade.ts'
import {fairScreen} from './fair.ts'
import {cupScreen} from './cup.ts'
import {partnersView} from './bond.ts'
import {refuge} from './refuge.ts'
import {compareMoves} from './actionGuide.ts'
import {shoreScene,manifest,toolScene} from './harborLife.ts'
import {field} from './field.ts'
import {recap} from './tale.ts'
import {panel as framePanel,medallion,artPart} from './atelier.ts'
import {homeward} from './homeward.ts'
import {cove} from './cove.ts'
import {crossingChart} from './crossingView.ts'
import {discovery} from './discovery.ts'
import {trial} from './escort.ts'
import {flare} from './shine.ts'
import {encounter} from './encounters.ts'
import {racingPanel} from './regatta.ts'
import {describe} from '../domain/crossing.ts'
import {bankSize,waterfront} from './waterfront.ts'
import {bookSample} from './model.ts'
import {displaySource} from '../domain/content.ts'
import {spread,Paint,ink,white,paper,gold,mint} from './paint.ts'
import {modes,type Frame} from './model.ts'
import {extra} from './extra.ts'
import {story} from './story.ts'
import {rescueCoast,harbor,backdrop} from './harbor.ts'
import {scene} from './scene.ts'
import {chronicle} from './chronicle.ts'
import {currentPage} from './plot.ts'
import {controls,deckHeight} from './deck.ts'
import {sideQuiz} from './quiz.ts'

function panel(p:Paint,u:Frame,w:number,h:number,now:number) {
  if(u.panel==='coatRoom'||u.panel==='tideRoom'||u.panel==='voyageReplay')return tideRoom(p,u,w,h)
  if(u.panel==='lampNight')return lampNight(p,u,w,h,now)
  if(u.panel==='arcade')return arcade(p,u,w,h)
  if(u.panel==='cup')return cupScreen(p,u,w,h)
  if(u.panel==='fair'||u.panel==='arena'||u.panel==='paints')return fairScreen(p,u,w,h)
  if(u.panel==='compare')return compareMoves(p,u,w,h)
  if(u.panel==='wild')return refuge(p,u,w,h)
  if(u.panel==='field')return field(p,u,w,h)
  if(u.panel==='discovery')return discovery(p,u,w,h)
  if(u.panel==='partners')return partnersView(p,u,w,h)
  if(u.panel==='crewStories')return albumPanel(p,u,w,h,Date.now())
  if(u.panel==='trial')return trial(p,u,w,h,Date.now())
  if(u.panel==='shore')return shoreScene(p,u,w,h)
  if(u.panel==='toolTest')return toolScene(p,u,w,h)
  if(u.panel==='freight')return manifest(p,u,w,h)
  if(u.panel==='recap')return recap(p,u,w,h)
  if(homeward(p,u,w,h)||cove(p,u,w,h)||racingPanel(p,u,w,h)||extra(p,u,w,h))return
  const m=u.model
  const x=(w-Math.min(430,w-22))/2,W=w-2*x,L=x+19,R=w-L,B=R-L
  const header=(title:string,height:number,closable=true)=>{
    p.heading=title
    const top=(h-height)/2
    framePanel(p,x,top,W,height)
    p.text(title,w/2,top+38,23,paper,'center',W-110)
    p.line([L,top+68,R,top+68],'#417281',1)
    if(closable){
      const r=x+W-34,y=top+35+p.button('close','关闭',r-24,top+11,48,48)
      medallion(p,r,y,17,p.hover==='close');p.icon('exit',r,y,18)
    }
    return top+84
  }
  const words=(s:string,y:number,color=white,sz=17)=>p.text(s,w/2,y,sz,color,'center',B)
  const all=(id:string,s:string,y:number,primary=false)=>p.pill(id,s,L,y,B,49,primary)
  const pair=(id:string,label:string,id2:string,label2:string,y:number,primary=true)=>{
    p.pill(id,label,L,y,(B-12)/2,49)
    p.pill(id2,label2,L+(B+12)/2,y,(B-12)/2,49,primary)
  }
  switch(u.panel){
    case 'pause':{
      const fighting=m.screen==='fight'
      const y=header(m.lap>1?'第 '+m.lap+' 轮':'航行暂停',m.isVoyage?487:450)
      if(u.shipAccount)p.pill('account',u.cloud?'云档':'换船',L-7,y-73,66,48,false,15)
      words((m.hasLibrary?m.library?.title??(m.isVoyage?'内部样题':'桥洞演练'):modes.find(o=>o.mode===m.mode)!.title)+'  ·  '+(u.temporary?'临时试玩，不保存':'进度已在本机保存'),y+6,mint,15)
      all('back','继续游戏',y+31,true)
      p.sprite(m.player.index,L+67,y+75,43)
      pair('profiles',u.cloud?'我的航程':'切换试玩档','help','怎么玩',y+94,false)
      pair('sound',u.muted?'声音  关':'声音  开','motion',u.reduced?'动效  弱':'动效  开',y+157,false)
      if(m.isVoyage){
        if(fighting&&!m.afterWin){
          if(m.bow?.draft)all('harbor','先回港',y+220)
          else pair('harbor','先回港',m.phase==='lost'?'again':'restart',m.phase==='lost'?'再试一次':'重开本场',y+220,false)
        }else words(m.land.number+'  ·  '+m.land.name,y+242,gold)
        if(m.hasLibrary&&(fighting||m.screen==='story'||m.screen==='map'))all('books','家长与教材',y+283)
        else all('go-permit','家长设置',y+283)
        if(m.lap>(u.minLap??1)||m.canReplay||m.lap<(u.furthest??1)){
          const next=m.lap<(u.furthest??1)
          const id=next?'nextLap':'newLap',title=next?'下一轮 ›':'再玩一遍'
          if(m.lap>(u.minLap??1)&&(next||m.canReplay))pair('prevLap','‹ 上一轮',id,title,y+344)
          else if(m.lap>(u.minLap??1))all('prevLap','‹ 回到第 '+(m.lap-1)+' 轮',y+344)
          else all(id,title,y+344,true)
        }else if(m.scheduled)words('下场  ·  '+m.scheduled.title,y+365,mint,15)
        break
      }
      pair(m.afterWin||m.phase==='lost'?'again':'restart',m.afterWin||m.phase==='lost'?'再玩一场':'重开本场','reset','重置此档',y+220,false)
      words('雾海灯塔队    ·    1-2 桥洞救援',y+307,gold,16)
      words('内部试玩  /  仅使用自编练习题',y+332,'#9abacf',13)
      break
    }
    case 'help':{
      if(m.screen==='fight'&&m.phase==='choose'&&m.reef?.current){
        const y=header('吊桥救援',453)
        crossingChart(p,u,L,y,B)
        all('guideMove','看下一步',y+291,true)
        break
      }
      const y=header(m.isVoyage?'冒险指南':'怎么救出苔帽蟹？',453)
      const lights=m.screen==='map'&&!m.suspended?m.isVoyage&&m.area===0:!!m.reef
      const rows=m.duel&&m.screen==='fight'?[['接力','答对一题，伙伴就能连招。'],['拆招','盾挡火，剑截击，闪电破甲。'],['双箭','换上双剑标记的伙伴拆招。'],['救援','点发光的机关，最后拉弓。']]:lights?[['点灯','答对一题，点灯出两招。'],['挡浪','有大浪时用盾，连用要歇一下。'],['满环开大','轻击和挡大浪都能蓄力。'],['救援','点发光的物件，收尾时可以结伴。']]:[['轻击蓄能','消雾并积攒 1 格能量。'],['守击防护',m.isVoyage?'通常挡 8，连续守击失去防护。':'少消 3 点雾，抵挡 8 点反击。'],['两格开大','大招更强，泡盔獭还能回 4 体力。'],['邀请结伴',m.isVoyage?'野外雾剩三成或清零可邀请。':'剩雾不超过 7 时，答熟题邀请。']]
      rows.forEach(([s,t],i)=>{
        p.sprite(i,L+23,y+i*59+47,46,true)
        p.text(s,L+57,y+i*59+11,17,gold,'left')
        p.text(t,L+57,y+i*59+35,15,white,'left',B-57)
      })
      words(m.duel&&m.screen==='fight'?'漏接了也能追击。':lights?'点问号，看一招。':'答错可以订正，选对才出招。',y+254,mint,15)
      all('back','明白了',y+291,true)
      break
    }
    case 'profiles':{
      const y=header('选择试玩档',503)
      modes.slice(0,m.hasLibrary?2:undefined).forEach(({title,mode,subtitle,image},j)=>{
        const top=y+63*j
        const active=mode===m.mode
        const ty=top+p.button('mode-'+mode,title,L,top,B,55)
        p.box(L,ty,B,55,12,active?'#20605f':'#0c3047',active?mint:'#426a84')
        p.sprite(image,L+30,ty+53,46)
        p.text(m.hasLibrary&&j<2?(j?'星光号':'蓝帆号')+' · 教材冒险':title,L+63,ty+18,17,white,'left')
        p.text(j>=2?'演练场  ·  固定样题':m.hasLibrary?'四岛航行，可选 48 册教材':subtitle,L+63,ty+42,14,'#c7e5e7','left',B-116)
        p.text(active?'当前':'›',R-13,ty+30,active?14:26,gold,'right')
      })
      if(!m.hasLibrary)words('演练场只用固定样题',y+391,mint,14)
      break
    }
    case 'journal':{
      const party=m.squad.length?m.squad:m.party
      if(h<530){
        const {left,center,width,gap}=spread(w,h,402),top=(h-240)/2
        framePanel(p,left,top,width+gap,240)
        p.heading='航行手帐'
        p.text(p.heading,center,top+34,22,gold)
        party.forEach((a,i)=>p.sprite(a.index,left+(i+.5)*width/party.length,top+171,105))
        p.text('伙伴 '+m.roster.length+'      灯贝 '+m.shells,center,top+202,18,mint)
        p.icon(m.details.some(a=>a.tasks.includes('mail'))?'post':'ship',center+gap,top+62,54,mint)
        p.text('★   '+m.stars.reduce((n,a)=>n+a.count,0),center+gap,top+125,28,gold)
        const s=left+gap+10
        p.pill('back','返回',s,top+166,m.isVoyage?width*.4:width-20,51)
        if(m.isVoyage)p.pill('records','本机战绩',s+width*.4+7,top+166,width*.6-27,51,true)
        break
      }
      const y=header('航行手帐',470)
      party.forEach((a,i)=>p.sprite(a.index,L+B*(i+.5)/party.length,y+112,Math.min(B/party.length,112)))
      words('伙伴 '+m.roster.length+'      灯贝 '+m.shells,y+142,mint,18)
      const count=m.stars.reduce((n,a)=>n+a.count,0)
      words('★   '+count,y+193,gold,28)
      if(m.details.some(a=>a.tasks.includes('mail')))p.icon('post',w/2,y+254,43,gold)
      else p.icon('ship',w/2,y+254,43,mint)
      if(m.isVoyage)pair('back','返回','records','本机战绩',y+311)
      else all('back','返回',y+311,true)
      break
    }
    case 'records':{
      const y=header('本机战绩',492)
      if(u.tab&&m.docking){
        const allRows=Object.values(m.results)
        const both=allRows.some(r=>r.edition)&&allRows.some(r=>!r.edition)
        const old=u.tab===2||!allRows.some(r=>r.edition)
        words(old?'旧航程规则':'吊桥 · 本轮各路线最佳',y+1,mint,17)
        const records=allRows.filter(r=>old?!r.edition:r.edition).sort((a,b)=>Number(a.aid)-Number(b.aid)||a.pattern.localeCompare(b.pattern)||a.route.localeCompare(b.route))
        records.forEach((r,i)=>{
          p.text(describe(r),L,y+36+i*32,15,r.stable?gold:paper,'left',B-57)
          p.text(r.hp+'/'+r.limit,R,y+36+i*32,14,mint,'right',54)
        })
        if(m.oldBridgeBest)words('旧航程规则 · 巨蟹   '+m.oldBridgeBest+' 回合',y+299,paper,15)
        if(both)pair('page-0','返回战绩',old?'page-1':'page-2',old?'新战绩':'旧航程规则',y+331)
        else all('page-0','返回战绩',y+331,true)
        break
      }
      words('本档战绩 · 仅保存在本机',y+2,mint,15)
      m.island.forEach((d,i)=>{
        const cy=y+41+i*39,best=m.best[d.node]
        p.line([L,cy+19,R,cy+19],'#30596f',1)
        p.text(d.node+'  '+story[i+m.area*6].title,L,cy,16,paper,'left')
        p.text(d.node==='1-6'&&m.docking?'分航道记录':best?(d.node==='1-6'?'旧航程规则 ':'')+best+' 回合':'未完成',R,cy,16,best?gold:'#a8b4be','right')
      })
      words(m.last?.stageId==='1-6'&&!m.last.mission&&m.last.outcome==='clear'&&m.docking?describe(m.docking):m.last?(m.last.mission?'救援  ':'上次  ')+m.last.stageId+'   ·   '+m.last.turns.length+' 回合   ·   '+
        (m.last.outcome==='lost'?'再接再厉':m.last.outcome==='invite'?'结伴成功':'消雾成功'):'出发后，战绩会记录在这里。',y+290,mint,16)
      if(!m.area&&m.docking)pair('back','返回','page-1','吊桥战绩',y+331)
      else all('back','返回',y+331,true)
      break
    }
    case 'switch':{
      const short=h<530
      if(short){
        p.heading='换宠试招'
        p.text(p.heading,w*.16,32,20,paper)
        const d=p.button('close','关闭',w*.32-27,6,48,48)
        medallion(p,w*.32-3,30+d,20);p.icon('exit',w*.32-3,30+d,21)
      }
      const y=short?(h-218)/2+7:header('换宠试招',412)
      const L=short?w*.37:x+19,R=short?w-9:w-L,B=R-L
      const picked=m.options[u.tab]??m.options[0]
      const width=short?w*.32-6:(B-12)/Math.max(1,m.options.length)
      m.options.forEach((o,k)=>{
        const x=short?14:L+(width+6)*k,selected=o===picked,label=o.skill==='light'?'轻击':o.skill==='guard'?'守击':'大招'
        const row=short?58+k*51:y
        const yy=row+p.button('swapTry-'+k,'比较'+label,x,row,width,46)
        p.box(x,yy,width,46,12,selected?'#237d77':'#123650',selected?gold:'#4a7596',1.6)
        if(o.skill==='guard')artPart(p,'shield',x+width*.25,yy+23,20)
        else if(o.skill==='burst')p.star(x+width*.25,yy+23,11,gold)
        else p.icon('sword',x+width*.25,yy+23,20,paper)
        p.text(label,x+width*.64,yy+23,16,selected?gold:paper)
      })
      const charge=picked&&m.swaps.some(moves=>moves.some(o=>o.skill===picked.skill&&o.health>0&&(o.energy>=2)!==(picked.energy>=2)))
      m.party.forEach((a,j)=>{
        const top=short?y+j*70:y+57+j*81,active=a.id===m.player.id
        const q=m.swaps[j]?.find(o=>o.skill===picked?.skill)
        const tip=m.tricks[a.id]
        const ty=top+p.button('swap-'+a.id,(active?'当前':'换成')+a.name+(tip?'，'+relayLabel(m,a.id):'')+(q?'，雾剩'+q.fog+'，体力剩'+q.health+(charge?'，能量'+q.energy+'格':''):''),L,top,B,short?67:74,active)
        p.box(L,ty,B,short?67:74,14,active?'#143548':'#20516b',active?'#486980':'#82c9ca',1.5)
        p.sprite(a.index,L+31,ty+(short?61:64),56)
        const duo=m.pose&&!m.tagged&&m.round>1&&!active?bonds[pairing(m.player.id,a.id)]:null
        p.text(a.name,L+62,ty+19,17,white,'left',B-(duo&&(q?.partner||q?.rescue?.relay)?172:148))
        if(tip)relayMark(p,L+47,ty+16,tip.path==='guard',11)
        else if(duo)sigil(p,duo.icon,R-74,ty+19,17,gold)
        p.text(tip?tip.relay?tip.name+' '+(tip.skill==='guard'?'盾':tip.skill==='burst'?'大招':'剑'):tip.skill==='guard'?tip.name:tip.path==='guard'?'首浪盾':'蓄满':active?'出场中':duo?duo.name+'  ›':'换上  ›',R-12,ty+19,15,active?mint:gold,'right')
        if(!q){p.text(a.burst+' · '+a.role,L+62,ty+49,15,mint,'left',B-85);return}
        if(charge&&q.health){
          const full=q.energy>=2,cy=ty+(short?52:56)
          p.box(L+13,cy-9,36,19,9,ink,full?gold:'#678495',1.4)
          for(let k=0;k<2;k++)p.icon('bolt',L+23+k*16,cy,15,k<q.energy?gold:'#466580')
        }
        const gain=picked.fog-q.fog,life=q.health-picked.health
        const slot=(B-66)/2
        for(let k=0;k<2;k++){
          const left=L+59+slot*k,delta=k?life:gain
          const hue=delta>0?mint:delta<0?'#ffad91':paper
          const value=k?q.health:Math.max(0,m.fog-q.fog),base=k?picked.health:Math.max(0,m.fog-picked.fog)
          const scale=(slot-20)/Math.max(1,k?m.hp:m.fog,value,base),Y=ty+(short?59:61)
          p.box(left,ty+34,slot-3,short?29:32,9,delta>0?'#115756':delta<0?'#512f37':'#102f49')
          p.icon(k?'heart':'sword',left+14,ty+46,16,k?'#ff999e':gold)
          p.text(String(value),left+28,ty+46,16,hue,'left',slot-57)
          p.box(left+8,Y,slot-20,3,1.5,'#071b31')
          if(value)p.box(left+8,Y,value*scale,3,1.5,hue)
          if(delta){
            const at=left+8+base*scale
            p.line([at,Y-3,at,Y+3],white,1.7)
            p.text((delta>0?'+':'')+delta,left+slot-9,ty+46,13,hue,'right',25)
          }
        }
        if(!tip&&(q.partner||q.rescue?.relay))p.icon('ship',R-(duo?95:80),ty+19,20,gold)
      })
      if(!short&&!m.options.length)words('这一步先换伙伴',y+21,mint,15)
      break
    }
    case 'blocked':{
      const y=header('进度已暂停',348,false)
      p.sprite(m.player.index,w/2-29,y+57,65)
      p.icon('book',w/2+30,y+25,32,mint)
      words('这个档案正在另一页使用',y+82,mint,15)
      p.pill('reopen','关闭另一页后继续',L,y+110,B,50,true)
      pair('profiles','换档','take','家长接管',y+173,false)
      break
    }
    case 'reset':
    case 'restart':{
      const reset=u.panel==='reset'
      const y=header(reset?'重置这个试玩档？':'重打本关？',256)
      words(reset?'本档的答题、伙伴和奖励将被清空。':'体力、能量和雾量回到初始值。',y+10)
      words(reset?'其他试玩档会保留。此操作不可撤销。':'未完成的攻击题和提示仍会保留。',y+45,mint,15)
      pair('back','取消',reset?'doReset':'doRestart',reset?'确认重置':'重打本关',y+94,false)
      break
    }
    case 'error':
    case 'unavailable':{
      const write=u.panel==='error'
      const recover=!write&&u.recovery
      const y=header(write?'还没保存好':'无法读取本机进度',recover?318:252,false)
      words(write?'这次操作没有结算。':u.damaged?'存档不完整，原记录已保留。':'请检查存储权限和可用空间。',y+11)
      words(write?'请腾出一点空间后重试。':u.cloud?'原进度仍在，回首页可重试。':'临时试玩不会覆盖旧档，也不保存。',y+50,mint,15)
      const failed=u.lapFailed&&!write
      if(recover)all('restoreCopies','从备份恢复',y+90,true)
      pair(write?'back':failed?'backToLap':u.cloud?'account':'memory',write?'暂不提交':failed?'回到原轮':u.cloud?'回首页':'临时玩','retry','再试一次',y+(recover?151:95),!recover)
      break
    }
    case 'rest':{
      const y=header('小船靠岸了',236,false)
      words('让眼睛也休息一会儿吧。',y+18)
      words(Math.floor(u.rest/60)+' 分 '+String(u.rest%60).padStart(2,'0')+' 秒',y+73,gold,24)
      break
    }
  }
}
// Each pane uses the same local space for painting, hit testing and animated answer tiles.
function landscapeQuiz(p:Paint,u:Frame,w:number,h:number,now:number){
  const divide=Math.floor(w*.43)
  const scale=Math.min(h/494,(w-divide)/400)
  const width=(w-divide)/scale,height=h/scale
  const size=deckHeight(u,width,height+174,true),top=(height-size)/2
  const left=divide/Math.min(scale,divide/348),c=p.c
  const pane=(x:number,f:number,draw:()=>void)=>{
    const first=p.buttons.length
    c.save();c.translate(x,0);c.scale(f,f);draw();c.restore()
    for(const b of p.buttons.slice(first)){
      b.x=x+b.x*f;b.y*=f;b.w*=f;b.h*=f
    }
  }
  pane(0,divide/left,()=>scene(p,u,left,h*left/divide,true,now))
  p.box(divide,0,w-divide,h,0,p.grad(0,h,'#174563','#0b263f','#041a32'))
  pane(divide,scale,()=>{
    const slide=u.slide
    const drag=u.blockDrag
    const frame=slide||drag?{...u,
      slide:slide&&{...slide,x:(slide.x-divide)/scale,y:slide.y/scale},
      blockDrag:drag&&{...drag,x:(drag.x-divide)/scale,y:drag.y/scale}
    }:u
    controls(p,frame,width,top,size,true)
  })
  p.line([divide,0,divide,h],gold,2)
  if(u.gated&&u.panel==='play'&&!u.reduced)p.box(divide,0,w-divide,h,0,'#06182e78')
}
function quickPanel(p:Paint,u:Frame,w:number,h:number){
  const m=u.model
  backdrop(p,rescueCoast(m),w,h)
  p.box(0,0,w,h,0,p.grad(0,h,'#032b4790','#071e36e8'))
  if(u.panel==='enroll'){
    const cut=w*.46,b=m.boardingBook,d=w-cut-34,top=(h-200)/2
    p.heading=m.player.name+'准备好了'
    framePanel(p,cut,top-9,w-cut-6,218)
    const left=cut+14
    p.text(p.heading,cut/2,top+35,23,paper,'center',cut-156,800,ink)
    if(u.trial||u.cloud)p.pill('pause','菜单',9,top+6,64,48,false,16)
    else p.pill('profiles','换档',9,top+6,64,48,false,16)
    p.crop(p.images.night,0,528,759,430,12,top+65,cut-22,140)
    p.sprite(m.player.index,cut*.28,top+193,121)
    p.icon('go',cut/2,top+131,30,gold)
    p.sprite(14,cut*.72,top+190,113)
    p.icon('book',left+30,top+46,33,mint)
    p.text(b?.title??'未选教材',left+61,top+30,21,paper,'left',d-72)
    p.text(bookSample(b),left+61,top+58,16,mint,'left',d-72)
    p.pill('keep-book','用这本出发',left,top+82,d,53,true,19)
    p.pill('books','家长换教材',left,top+144,d,48,false,16)
    return
  }
  const W=Math.min(w-14,860),x=(w-W)/2,y=(h-210)/2,left=x+15,right=x+W-15
  framePanel(p,x,y-5,W,220)
  p.heading=m.lap>1?'第 '+m.lap+' 轮':'航行暂停'
  p.text(p.heading,left+7,y+30,21,paper,'left',143)
  p.text(u.temporary?'不保存':m.scheduled?'下场 · '+m.scheduled.title:m.library?.title??m.land.name,
    left+159,y+31,16,mint,'left',W-400)
  if(u.shipAccount)p.pill('account',u.cloud?'云档':'换船',right-159,y+7,89,46,false,16)
  const dy=p.button('close','关闭',right-50,y+6,48,48)
  medallion(p,right-26,y+30+dy,19);p.icon('exit',right-26,y+30+dy,20)
  const cells=[['back','继续游戏'],['profiles',u.cloud?'我的航程':'切换试玩档'],['help','怎么玩'],['sound',u.muted?'声音  关':'声音  开'],
    ['motion',u.reduced?'动效  弱':'动效  开']]
  if(m.isVoyage){
    cells.push(m.hasLibrary&&['story','map','fight'].includes(m.screen)?['books','家长与教材']:['go-permit','家长设置'])
    if(m.screen==='fight'&&m.bow?.draft)cells.push(['harbor','先回港'])
    else if(m.screen==='fight'&&!m.afterWin)cells.push(['harbor','先回港'],m.phase==='lost'?['again','再试一次']:['restart','重开本场'])
    if(m.lap>(u.minLap??1))cells.push(['prevLap','上一轮'])
    if(m.lap<(u.furthest??1))cells.push(['nextLap','下一轮'])
    else if(m.canReplay)cells.push(['newLap','再玩一遍'])
  }else cells.push(m.afterWin||m.phase==='lost'?['again','再玩一场']:['restart','重开本场'],['reset','重置此档'])
  const n=cells.length<=9?3:4,pitch=(right-left+6)/n
  cells.forEach(([id,label],i)=>p.pill(id,label,left+i%n*pitch,y+57+Math.floor(i/n)*50,pitch-6,47,i===0,16))
}
function broadside(p:Paint,u:Frame,w:number,h:number,now:number){
  const m=u.model
  if(m.task?.ref)return sideQuiz(p,u,w,h)
  const cut=Math.floor(w*.48),right=w-cut
  const fieldH=m.reef&&!m.task?320:m.route?320:250
  const z=Math.min(1.27,h/fieldH,cut/325)
  const sw=cut/z,sh=h/z,quay=bankSize(u,sh)
  p.pane(0,0,z,sw,sh,()=>{
    scene(p,u,sw,sh-quay,true,now,z)
    if(quay)waterfront(p,u,sw,sh-quay,quay,now)
    offerStar(p,u,sw,sh-quay)
  })
  const base=deckHeight(u,right,650,true)-(m.phase==='choose'&&!m.reef&&!m.lighting&&!m.task?Math.max(0,Math.min(29,260-h)):0)
  const k=Math.min(1.26,h/base,right/324)
  const dw=right/k,dh=h/k,top=(dh-base)/2
  p.box(cut,0,right,h,0,p.grad(0,h,'#184965','#062034','#04172c'))
  p.pane(cut,0,k,dw,dh,()=>controls(p,u,dw,top,base,true))
  p.line([cut,0,cut,h],gold,2)
  if(u.gated&&!u.reduced&&m.phase!=='won')p.box(cut,0,right,h,0,'#06182e78')
}
import {tideRoom} from './tideRoom.ts'
import {sigil} from './fieldArt.ts'
import {starsPanel,offerStar} from './starPets.ts'
import {pairing,bonds} from '../domain/encounter.ts'
import {changeCast} from './pairedCast.ts'
export function render(p:Paint,ui:Frame,w:number,h:number,now:number) {
  // Downsample detail from the full atlases before blending fine ropes and bezels.
  if('imageSmoothingQuality' in p.c)p.c.imageSmoothingQuality='medium'
  p.heading='';p.buttons=[];p.pressed=ui.pressed;p.hover=ui.hover
  p.time=ui.reduced||!['lampNight','voyageReplay','crewStories','starBench','starNest','starEgg','cup','fair','arena','paints','partners','compare','field','recap','shore','toolTest','freight','play','discovery','trial','flowers','rehearsal','roots','reunion','week','weekly','regatta','lineup','trail','photo','postcard','river','races','charms','courses','cove','homeward','bannerBook','tideRoom','coatRoom','breakers','salvage','sky','wings','twinBook','twins','ledger','pennants','sandbox'].includes(ui.panel)?0:now*.001
  const mobile=w<835,dh=deckHeight(ui,w,h,mobile),field=h-dh
  const page=currentPage(ui)
  const menuOpen=(ui.trial||ui.cloud)&&['pause','hub','settingsMenu','leaveTrial','lapCheck'].includes(ui.panel)
  const quick=menuOpen||h<530&&(ui.panel==='pause'||ui.panel==='enroll')
  if(menuOpen){
    backdrop(p,rescueCoast(ui.model),w,h)
    p.box(0,0,w,h,0,'#021a33ae')
    menu(p,ui,w,h)
  }else if(quick)quickPanel(p,ui,w,h)
  else if(page)chronicle(p,ui,page,w,h,now)
  else if(ui.model.screen==='fight'&&(ui.model.bow?.held||ui.gated&&ui.fx?.type==='shoot'&&ui.model.bow?.shot&&!ui.reduced&&now-ui.fx.start<490))bowField(p,ui,w,h,now)
  else if(ui.model.meeting&&ui.model.screen==='fight')encounter(p,ui,w,h,now)
  else if(h<530&&ui.model.screen==='fight')broadside(p,ui,w,h,now)
  else if(ui.model.screen==='fight'&&ui.model.task&&w>=960&&w/h>=1.42)landscapeQuiz(p,ui,w,h,now)
  else if(ui.model.screen==='fight'){
    const quay=bankSize(ui,field)
    scene(p,ui,w,field-quay,mobile,now)
    if(quay)waterfront(p,ui,w,field-quay,quay,now)
    offerStar(p,ui,w,field-quay)
    if(ui.gated&&ui.model.lighting&&ui.motion&&!ui.reduced&&now-ui.motion.start<520){
      // Keep the impact on the boss until the next target can actually be hit.
      p.box(0,field,w,dh,0,p.grad(field,dh,'#163d58','#071c30'))
      const k=Math.min(1,(now-ui.motion.start)/510)
      const x=w*(.73-.23*k),r=9+5*k
      p.line([w*.73,field,x,field+k*dh*.37],gold,2)
      p.star(x,field+k*dh*.37,r,gold)
    }else controls(p,ui,w,field,dh,mobile,quay)
    if(ui.gated&&ui.panel==='play'&&!ui.reduced&&ui.model.phase!=='won'){
      p.box(0,field,w,dh,0,'#06182e78')
    }
  }else harbor(p,ui,w,h,now)
  if(!quick&&!page&&ui.panel!=='play'){
    p.buttons=[]
    p.box(0,0,w,h,0,'rgba(1,17,35,.66)')
    if(ui.panel==='starBench'||ui.panel==='starNest'||ui.panel==='starEgg')starsPanel(p,ui,w,h,now)
    else if(['flowers','rehearsal','roots','reunion'].includes(ui.panel))encounter(p,ui,w,h,now)
    else if(h>=530&&w>=960&&w/h>=1.42&&['shelves','contents','placement','family','trends','report','trail','permit','study','lesson','challenge','scope','copies'].includes(ui.panel)){
      const height=ui.panel==='shelves'||ui.panel==='lesson'&&ui.model.lesson?.kit?400:530
      const k=h/height,d=ui.blockDrag,s=ui.slide
      const frame={...ui,blockDrag:d&&{...d,x:d.x/k,y:d.y/k},slide:s&&{...s,x:s.x/k,y:s.y/k}}
      p.c.save();p.c.scale(k,k)
      panel(p,frame,w/k,height,now)
      p.c.restore()
      for(const b of p.buttons){b.x*=k;b.y*=k;b.w*=k;b.h*=k}
    }else panel(p,ui,w,h,now)
  }
  if(ui.choosingSkill&&ui.model.queued.length&&ui.panel==='play'&&!page)changeCast(p,ui,w,h)
  if(p.time&&ui.pressed&&!ui.busy&&!ui.model.task&&!ui.model.lesson&&!page){
    const b=p.buttons.find(a=>a.id===ui.pressed&&!a.disabled)
    if(b&&b.w>=48&&b.h>=38&&!ui.tension){
      for(const dir of [-1,1])flare(p,b.x+b.w*.5+dir*(b.w/2-6),b.y+6,6,'#ffce49')
    }
  }
  if(ui.toast || ui.busy){
    const s=ui.busy?(ui.panel==='cup'||ui.panel.startsWith('week')?'正在连接…':ui.trial?'出发中…':'正在保存…'):ui.toast
    const width=Math.min(w-30,Math.max(150,s.length*18+52))
    const line=h>=530&&ui.panel==='play'&&ui.model.screen==='fight'?field:h-20
    p.box((w-width)/2,line-53,width,42,20,'#091f35f5','#ebbd74')
    p.text(s,w/2,line-32,16,paper,'center',width-14)
  }
  if(ui.temporary&&ui.model.screen!=='title'&&ui.panel==='play'){
    p.box(w/2-43,0,86,18,6,'#853d35')
    p.line([w/2-37,4,w/2-27,14,w/2-37,14,w/2-27,4],'#ffe496',1.6)
    p.text('不保存',w/2+6,8,12,paper)
  }
}
