import {nonce} from './depot.js'
import {rule,course,preview,difference,scoreKey,total,nextGoal,seasonName} from '../domain/regatta.ts'
import {traceOf,drawArena} from './raceArt.js'

const gears=['金锤','双雷'],sides=['左','中','右']
const names=['周旗','双灯纹']
const month=w=>seasonName(w).slice(5).replace('-','/')
const tint=w=>w==null?-1:Math.abs(Math.floor(w/604800000))%5
const itemName=p=>(p.trial?'试航':'')+names[p.kind]
const prizeIcon=p=>(p.kind?'raceMark_':'raceFlag_')+tint(p.week)
const errorWords={PERIOD:'这局已结束',IN_PLAY:'上次还没打完',STEP:'另一台已经出手',RACE_OFF:'参赛已关闭',CLOCK:'赛钟校准中',TARGET:'晶石已碎',NO_PRIZE:'奖品已更新',NO_RUN:'请重新选一局',REUSED:'已收到这一步',RATE:'稍后再试'}
export function league({root,images,show,post,alive,session,ui}){
  const {title,plain,btn,link,small,icon}=ui
  let d,battle,aim,hitAt=0,fx,current,video,turn=0,prize,closetPage=0,standing,place,provider,back,stamp,rival,branch
  const call=async(op,args={})=>{
    const tag=session().tag
    const response=await post(op,tag,{rule,...args},'race')
    if(!alive()||session().tag!==tag)throw Error('STALE')
    return response
  }
  const act=async(op,args)=>{
    d=await call(op,{...args,rid:nonce()})
    stamp=performance.now()
    return d
  }
  const load=async()=>{d=await call('desk');stamp=performance.now()}
  function render(screen,body){
    show('race'+screen,body)
  }
  const stack=content=>`<div class="pair">${content}</div>`
  const strip=content=>`<div class="rail">${content}</div>`
  const sign=(key,s,ico)=>btn(key,icon(ico,30)+s,'shortcut')
  const stars=(n=0,max=3)=>Array.from({length:max},(_,i)=>icon('raceStar_'+Number(i<n),20)).join('')
  const lights=(n=0,max=2)=>Array.from({length:max},(_,i)=>icon('raceLamp_'+Number(i<n),22)).join('')
  const flagKey=kind=>d.fitted?.find(p=>p.kind===kind)?.week
  const ocean=(map,solo=false,item)=>{
    const gear=kind=>tint(item?.kind===kind?item.week:flagKey(kind))
    const k=(solo?'raceFit':'raceSea')+'_'+map.chart+'_'+gear(0)+'_'+gear(1)
    return `<div class="raceSea"><canvas data-art="${k}" aria-hidden="true"></canvas></div>`
  }
  const metrics=s=>`<span class="raceNumbers">${icon('raceStar_1',21)}${s.stars} ${icon('raceArms',25)}${s.count} ${icon('raceLamp_1',21)}${s.lights} <span>${s.steps} 手</span></span>`
  const progress=(s,w)=>`<span class="rail">${icon('raceGear_'+w,29)}<b>${gears[w]}</b>${stars(s?.stars)}${lights(s?.lights)}<small>${s?s.steps+' 手':'等你来'}</small></span>`
  const items=()=>d.unseen?.length
  const learned=()=>{
    try{return localStorage.getItem('race-light-'+session().ship.id)==='1'}catch{return false}
  }
  const route=()=>d.map.phase==='review'?'rcFree':d.active?'rcLive':!learned()&&!d.latest?'rcLesson':d.allowed&&d.canStart?'rcPlay':'rcFree'
  function goalRibbon(){
    if(!d.allowed||d.active||items()||!d.latest)return ''
    const s=d.score,done=s.stars===6&&s.lights===4,flag=s.count===2
    return btn('rcPrizes',flag?stars(s.stars,6)+lights(s.lights,4)+icon('arrow',16)+icon('raceMark_'+tint(d.map.week),32):
      [0,1].map(i=>`<span class="${d.best[i]?'earned':'hollow'}">${icon('raceGear_'+i,25)}</span>`).join('')+icon('arrow',18)+icon('raceFlag_'+tint(d.map.week),30),'prizePath'+(done?' earned':''))
  }
  function cover(){
    const map=d.map,p=session().ship
    const pair=d.best||[null,null],goal=nextGoal(pair)
    const cmd=route(),w=d.active?.weapon??goal.weapon
    const top=cmd==='rcLive'?'接着打':cmd==='rcLesson'?'试着点灯':cmd==='rcFree'?'练一局':goal.key==='full'?'再挑战':goal.key==='star'?'摘星':goal.key==='light'?'点亮空灯':'挑战'
    const status=(!d.allowed?'借队练习':map.phase==='review'?'周赛复核中':!d.canStart?'周赛即将换图':map.trial?'试航周':'本周')+' · '+(map.chart%2?'风眼':'吞潮鳐')
    const option=(s,k)=>btn('rcGear-'+k,icon('raceGear_'+k,38)+`<span>${gears[k]}</span><span class="rail">${stars(s?.stars)}${lights(s?.lights)}</span>`+
      `<small>${d.active?.weapon===k&&map.phase!=='review'?'接着打':s?s.steps+' 手 · 回看':!d.allowed||!d.canStart?'练习':k===w?'出发':'还没挑战'}</small>`,'loadout'+(k===w?' pick':''))
    render('Hall',title('双潮周赛','home')+
      strip(link('xpSea-0','四港月赛')+link('xpSea-1','星野伙伴')+link('duHall','双人天梯'))+
      `<div class="raceHead">${icon('pet'+p.icon,32)}<b>${plain(p.name)}</b><small>${status}</small></div>`+
      ocean(map)+stack(pair.map(option).join(''))+goalRibbon()+
      (items()?btn('rcChest',icon('mark0',42)+'打开宝箱 · '+items(),'go'):'')+
      btn(cmd+'-'+w,icon(cmd==='rcLesson'?'raceLamp_1':'raceGear_'+w,32)+top+(cmd==='rcLesson'?'':' · '+gears[w]),items()?'':'go')+
      (d.allowed?`<div class="raceNav">${sign('rcBoard','周榜','raceCup')}${sign('rcAlbum','战绩','mark1')}${sign('rcCloset','衣柜','raceFlag_0')}</div>`+
        `<div class="row">${cmd==='rcLesson'||cmd==='rcFree'?link('rcRulesHall','看图例'):link('rcLesson','试灯')}${d.latest?link('rcLast','上一局'):''}${cmd==='rcFree'?link('rcLesson','试灯'):link('rcFree-'+w,'练习')}</div>`:
        stack(link('rcLesson','试灯')+link('login','家长开通周赛'))))
  }
  async function hall(){
    await load()
    return cover()
  }
  const open=()=>hall()
  function enter(map,r,mode,from='rcHall'){
    battle={map,...r,mode,from}
    aim=fx=undefined
    hitAt=0
    arena()
  }
  function previewText(b,r,a){
    if(a.lamp>0)return icon('raceLamp_1',26)+'亮灯'
    if(a.lamp<0)return icon('raceLamp_-1',26)+'会碎灯'
    if(a.col===a.aim&&a.left[a.col])return icon('raceLamp_0',24)+'还差 '+a.left[a.col]
    if(a.take)return icon('mark1',25)+'拿珍珠'
    return a.shield?'挡浪':'掉一颗心'
  }
  function arena(){
    const r=battle,{b}=traceOf(r)
    const demo=r.mode==='lesson',live=r.mode==='live',watch=r.mode==='watch',versus=watch&&r.compare
    const curr=aim==null?undefined:preview(b,r.map,aim)
    let cells=''
    for(let j=0;j<3;j++){
      const p=preview(b,r.map,j)
      if(!p||watch)continue
      const desc=sides[j]+'晶 '+b.left[j]+' 格'+(p.lamp>0?' 亮灯':p.lamp<0?' 波及碎灯':'')+(p.shield?' 挡浪':' 掉一心')+(p.take?' 得珍珠':'')
      cells+=`<button class="hit" data-act="rcAim-${j}" aria-label="${desc}" aria-pressed="${aim===j}" style="left:${j/3*100}%"></button>`
    }
    const head=demo?'点亮右灯':watch?'第 '+(turn+1)+(versus?' 手分岔':' 手'):(live?(r.map.trial?'试航':'周赛'):'练习')+' · '+gears[b.weapon]
    const reason=curr?previewText(b,r,curr):''
    const active=curr?btn('rcShoot',reason+' · 出手','go'):btn('rcFlash',icon('raceGear_'+b.weapon,27)+(demo?'点右边的晶石':'选一颗晶石'),'pickTarget')
    const info=`<div class="raceVerdict">${curr?strip((curr.shield?icon('shield',26)+'挡浪':icon('heart',22)+'−1')+(curr.take?' ＋ 珍珠':'')+(curr.lamp<0?' · 波及':curr.lamp>0?' · 直击':'')):
      fx?strip(fx.lamp>0?icon('raceLamp_1',24)+'灯亮了！':fx.lamp<0?icon('raceLamp_-1',24)+'波及碎灯':fx.take?'珍珠到手':fx.shield?'挡住海浪':'失去一颗心'):strip(demo?'直接打碎带灯的晶石':icon('shield',22)+'挡浪 · 拿双珠')}</div>`
    const option=(run,i,label)=>btn('rcBranch-'+i,label+' · '+sides[+run.line[turn]]+
      strip(stars(run.stars)+lights(run.lights)),i===branch?'choice light':'choice')
    const footer=versus?stack(option(video,0,'这局')+option(rival,1,video.gain?'之前':'最佳'))+
      btn('rcFork','从这里重练','go'):
      watch?stack(btn('rcPrev','上一手','',turn?'':'disabled')+btn('rcNext',turn+1<video.line.length?'下一手':'看结果'))+
        btn('rcFork',reason+' · 换招试试','go'):
      active+`<div class="row">${live?link('rcQuit','放弃本局'):link('rcHall','回联赛')}${live?'<small id="raceClock"></small>':''}${demo?link('rcSkip','已学会'):link('rcRules','看图例')}</div>`
    render('Fight',title(head,watch?back:'rcHall')+`<div class="raceArena"><canvas id="raceWater" aria-hidden="true"></canvas>${cells}</div>`+info+footer)
    drawArena(root.querySelector('#raceWater'),images,r,aim,fx,demo)
    updateClock()
  }
  function updateClock(){
    const clock=root.querySelector('#raceClock')
    if(!clock||!battle?.deadline)return
    const left=Math.ceil((battle.deadline-d.now-(performance.now()-stamp))/1000)
    clock.textContent=left<=0?'已到时':Math.floor(left/60)+':'+String(left%60).padStart(2,'0')
    if(left<=0&&alive())render('Time',title('这局时间到了')+btn('rcHall','回联赛','go'))
  }
  setInterval(updateClock,1000)
  function remember(){
    try{localStorage.setItem('race-light-'+session().ship.id,'1')}catch{}
  }
  async function begin(w,official){
    if(!official||!d.allowed)return enter(d.map,{weapon:w,line:''},'free')
    if(d.map.phase==='review')return render('Time',title('周赛复核中','rcHall')+btn('rcFree-'+w,'先练一局','go'))
    if(d.active){
      if(w!==d.active.weapon)return render('Switch',title(gears[d.active.weapon]+'还没打完','rcHall')+
        strip(icon('raceGear_'+d.active.weapon,65))+
        btn('rcLive-'+d.active.weapon,'接着打'+gears[d.active.weapon],'go')+
        btn('rcFree-'+w,'用'+gears[w]+'练习')+(d.canStart?link('rcSwitch-'+w,'放弃本局，换'+gears[w]):''))
      return enter(d.map,d.active,'live')
    }
    if(!d.canStart)return render('Time',title('周赛即将换图','rcHall')+btn('rcFree-'+w,'先练一局','go'))
    await act('start',{week:d.map.week,weapon:w})
    enter(d.map,d.active,'live')
  }
  async function fire(){
    const r=battle,t=traceOf(r),hit=preview(t.b,r.map,aim)
    if(!hit||r.mode==='watch')return
    const j=aim
    if(r.mode==='lesson'){
      if(hit.lamp>0)remember()
      return render('Lesson',title(hit.lamp>0?'灯亮了！':'碰碎了','rcHall')+
        strip(icon('raceGear_0',50)+icon('arrow',26)+icon('raceLamp_'+hit.lamp,76))+
        small(hit.lamp>0?'直接打碎，灯就亮。':'试试直接打右边。')+
        (hit.lamp>0?btn(d.allowed&&d.canStart?'rcPlay-0':'rcFree-0',d.allowed&&d.canStart?'挑战金锤':'金锤练习','go'):btn('rcLesson','换一手','go'))+link('rcHall','回联赛'))
    }
    fx={...hit,phase:t.b.phase}
    aim=undefined
    if(r.mode==='live'){
      await act('shoot',{run:r.id,step:r.line.length,aim:j})
      if(d.active&&d.active.id===r.id)battle={...d.active,map:d.map,mode:'live'}
      else if(d.latest?.id===r.id)return result(d.latest,d)
      else return cover()
    }else{
      r.line+=j
      const after=traceOf(r)
      if(after.b.end)return result({...r,...after,status:after.b.won?'won':'lost'},null)
    }
    arena()
  }
  function rules(out=false){
    const rows=[['raceWave','打中海浪，护住心'],['racePearl','点珍珠所在的晶石'],['raceLamp_1','直接击碎亮灯'],['raceLamp_-1','波及击碎灭灯']]
    const exit=out?'rcHall':'rcReturn'
    render('Guide',title('看图出招',exit)+rows.map(([pic,word])=>strip(icon(pic,36)+word)).join('')+
      strip(stars(3)+' 通关 · 满心 · 双珠六手')+btn(exit,'继续','go'))
  }
  function routeBar(r,map){
    const events=traceOf({...r,map}).events
    return `<div class="track">${events.map((e,i)=>btn('rcStep-'+i,(e?icon('raceLamp_'+e,25):'')+sides[+r.line[i]],e<0?'miss':'')).join('')}</div>`
  }
  function result(r,parent){
    const official=!!parent,w=r.weapon,win=r.status==='won',map=parent?.map||r.map
    const active=official&&parent.map.week===d.map.week
    current=parent
    video={...r,map}
    back='rcResult'
    const last=parent?.latest?.id===r.id
    const opp=last&&r.gain?parent.previous:parent?.best[w]
    const diff=opp&&difference(scoreKey(r),scoreKey(opp))
    rival=opp&&opp.line!==r.line?opp:null
    const after=traceOf(video)
    const missed=after.events.indexOf(-1)
    const goal=nextGoal(parent?.best||[null,null])
    const titleText=official?(win?(last?(r.gain?'新纪录！':'成功靠岸'):'个人最佳'):'再试一招'):(win?'练习通关':'练习结束')
    const feature=missed>=0?missed:0
    const note=official&&diff&&win?['星','灯','手'][diff.at]+' · 差 '+diff.by:''
    const next=win&&goal.key!=='full'?goal.weapon:w
    const award=active&&items()
    render('Result',title(titleText,official&&!active?'rcPastBack':'rcHall')+ocean(map,win)+
      strip((official?'':'练习 · ')+progress(r,w))+
      (opp&&diff&&win?small((r.gain?'之前':'最佳')+' '+opp.stars+' 星 · '+opp.lights+' 灯 · '+opp.steps+' 手　'+note):'')+
      routeBar(r,map)+
      (award?btn('rcChest',icon('mark0',40)+'打开宝箱','go'):'')+
      (rival?btn('rcBranch-0',icon('raceArms',31)+'两种走法','routes'):'')+
      stack(btn('rcReplay-'+feature,missed>=0?'看碎灯那手':'逐手回看')+
        (official&&active?btn('rcPlay-'+next,win&&w!==next?'换'+gears[next]:'再挑战',award?'':'go'):btn('rcRepeat','重新练习','go')))+
      (official&&active&&w!==next?link('rcPlay-'+w,'再打'+gears[w]):'')+
      `<div class="row">${official?link('rcAlbum','战绩'):''}${official&&last&&parent.reviewable?link('rcCheck',r.verdict?'复核结果':'申请复核'):''}${official?link('rcBoard','周榜'):''}</div>`)
  }
  function compareRun(which){
    branch=which
    turn=[...video.line].findIndex((digit,i)=>rival.line[i]!==digit)
    if(turn<0)return result(video,current)
    battle={...video,line:video.line.slice(0,turn),mode:'watch',compare:true}
    aim=+(which?rival:video).line[turn]
    fx=undefined
    arena()
  }
  function replay(at){
    turn=at
    battle={...video,line:video.line.slice(0,at),mode:'watch'}
    aim=+video.line[at];fx=undefined
    arena()
  }
  const info=(page=0)=>({page})
  const nav=(key,page,more)=>page||more?stack(btn(key+'-'+(page-1),'上一页','',page?'':'disabled')+btn(key+'-'+(page+1),'下一页','',more?'':'disabled')):''
  function listRow(s){
    return `<div class="raceRank ${s.me?'mine':''}"><b>${s.tied>1?'并列 ':''}${s.rank}</b><span>${plain(s.alias)}${s.me?' · 我':''}</span>${metrics(s)}${s.tied>1?'<small>'+s.tied+' 艘同名次</small>':''}</div>`
  }
  async function board(page=-1,week=d.map.week,version=''){
    const r=await call('board',{week,page,version})
    standing=r;place=week
    const live=week===d.map.week
    const s=live?d:await call('past',{week})
    const label=s.map.trial?'试航周':live?'本周':month(week)
    const head=title(label+' · 周榜',live?'rcHall':'rcPastBack')
    const self=strip(metrics(s.score))
    const hidden=live&&d.visible?link('rcHide','隐藏我的成绩'):''
    if(r.hidden)return render('Board',head+strip(icon('raceCup',56))+
      small(r.review?'本周正在复核':r.trial?'试航周 · 只记个人成绩':'满 10 艘公开完赛船开榜')+
      strip('我的成绩')+self+goalButton(s.best,live)+(!d.visible?small('仅自己可见'):'')+hidden)
    const keys=['星','把武器','灯','手']
    const gap=r.gap?(r.gap.at===3?'少用 ':'再拿 ')+r.gap.by+' '+keys[r.gap.at]:''
    const mine=r.me?`<b>第 ${r.me.rank} 名　${gap}</b>`:!live&&s.score.count?'这周仅自己可见':!d.visible?'仅自己可见':'先用一把武器通关'
    render('Board',head+stack(btn('rcTop','前列',r.page>=0?'go':'')+btn('rcNear','我的附近',r.page===-1?'go':'',r.me?'':'disabled'))+
      (r.reset?small('榜单有变化，已刷新'):'')+
      (r.rows.some(x=>x.me)?'':self)+btn(live?'rcMine':'rcPastBack',mine,'mineLink')+
      `<div class="rankList">${r.rows.map(x=>x.me?btn(live?'rcMine':'rcPastBack',listRow(x),'mineLink'):listRow(x)).join('')}</div>`+
      (r.page>=0?nav('rcPage',r.page,r.page+1<r.pages):'')+
      (live?hidden:link('rcPastBack','回到纪念册')))
  }
  function goalButton(pair,live=true){
    if(!live)return btn('rcPastBack','回纪念册','go')
    if(!d.canStart)return btn('rcFree-'+(d.active?.weapon??nextGoal(pair).weapon),'练一局','go')
    const g=nextGoal(pair)
    return btn('rcPlay-'+g.weapon,icon('raceGear_'+g.weapon,32)+gears[g.weapon]+' · '+({win:'通关',light:'点灯',star:'摘星',full:'再挑战'})[g.key],'go')
  }
  const honor=s=>s.final?' · '+(s.final<=10?'荣耀 ':'')+'第 '+s.final+' 名':''
  async function album(page=0){
    const h=await call('album',info(page))
    const row=r=>btn('rcPast-'+r.week,`<span class="grow">${month(r.week)} ${r.map.trial?'试航':r.map.phase==='closed'?'周赛':'进行中'}${honor(r)}${metrics(r)}</span>`+icon('arrow',20),'ship')
    render('Album',title('我的战绩','rcHall')+strip(icon('raceCup',33)+'本周最佳')+
      [0,1].map(w=>btn('rcGear-'+w,progress(d.best[w],w),'stat')).join('')+
      goalButton(d.best)+
      (h.peak?btn('rcPeak-'+h.peak.week,icon('raceCup',27)+'历周最佳 · '+seasonName(h.peak.week),'stat'):'')+
      (d.previousWeek?btn('rcPast-'+d.previousWeek,'上周走法'):'')+
      (h.items.length?small('纪念册')+h.items.map(row).join('')+nav('rcAlbum',page,h.more):''))
  }
  async function past(week){
    const r=await call('past',{week})
    provider=r
    const map=r.map
    render('Past',title(month(week)+' · 纪念册','rcAlbum')+ocean(map)+
      strip((map.trial?'试航':map.phase==='review'?'复核中':'双潮赛')+honor(r))+
      r.best.map((b,w)=>b?btn('rcRecord-'+w,progress(b,w),'stat'):'').join('')+
      (r.prizes.length?strip(r.prizes.map(p=>icon(prizeIcon(p),40)).join('')):'')+
      (r.examples?small('官方走法')+stack(r.examples.map((_,i)=>btn('rcExample-'+i,icon('raceGear_'+i,30)+gears[i])).join('')):'')+
      (r.latest?link('rcRecent','最近一局'):'')+btn('rcHistoryBoard','周榜'))
  }
  async function wardrobe(page=0){
    closetPage=page
    const box=await call('closet',info(page))
    const shelves=box.items.map((p,i)=>btn('rcTry-'+i,icon(prizeIcon(p),45)+
      `<span class="grow"><b>${itemName(p)}</b><small>${month(p.week)} · ${!p.seen?'新奖品':p.worn?'已装上':'试一试'}</small></span>`+icon('arrow',18),'ship')).join('')
    prize=box.items
    render('Wardrobe',title('我的衣柜','rcHall')+ocean(d.map,true)+
      strip(icon('raceFlag_'+tint(d.map.week),37)+'双武器通关')+
      strip(icon('raceMark_'+tint(d.map.week),37)+'六星四灯')+
      (items()?btn('rcChest',icon('mark0',39)+'打开宝箱','go'):'')+
      (shelves||goalButton(d.best))+nav('rcCloset',page,box.more))
  }
  let fit
  function fitting(p,fresh=false){
    fit=p
    render('Fit',title(fresh?'新奖品！':'试穿','rcCloset')+ocean(d.map,true,p)+
      strip(icon(prizeIcon(p),60)+month(p.week)+' · '+itemName(p))+
      btn('rcEquip',p.worn?'取下':'装上船','go')+
      (items()?btn('rcChest',icon('mark0',35)+'下一个宝箱'):'')+
      stack(link('rcCloset','回衣柜')+link('rcHall','回联赛')))
  }
  function checkResult(){
    const r=video
    const verdict={ok:'复核一致',fixed:'已更正',pending:'等待复核'}[r.verdict]
    render('Review',title('本局复核','rcResult')+strip(progress(r,r.weapon))+
      (verdict?strip(icon('raceCup',35)+verdict):['点灯','星数','奖励'].map((s,i)=>btn('rcReason-'+i,'复查'+s)).join('')))
  }
  async function dispatch(k,index){
    switch(k){
      case 'rcHall':return hall()
      case 'rcLesson':return enter(course(0),{weapon:0,line:'12'},'lesson')
      case 'rcSkip':remember();return cover()
      case 'rcSwitch':await act('quit',{run:d.active.id,step:d.active.line.length});return begin(index,true)
      case 'rcGear':return d.active?.weapon===index?begin(index,true):d.best?.[index]?result(d.best[index],d):begin(index,true)
      case 'rcLive':await load();return d.active?begin(d.active.weapon,true):cover()
      case 'rcPlay':return begin(index,true)
      case 'rcFree':return begin(index,false)
      case 'rcAim':
        if(aim===index){
          if(performance.now()-hitAt>210)return fire()
          return
        }
        aim=index;fx=undefined;hitAt=performance.now();return arena()
      case 'rcFlash':{
        const b=traceOf(battle).b,col=battle.map.lanterns[b.phase]
        aim=b.left[col]?col:b.left.findIndex(n=>n>0)
        hitAt=performance.now()
        return arena()
      }
      case 'rcShoot':return fire()
      case 'rcRulesHall':return rules(true)
      case 'rcBranch':return compareRun(index)
      case 'rcPeak':return past(index)
      case 'rcRules':return rules()
      case 'rcReturn':return arena()
      case 'rcQuit':return render('Quit',title('放弃这一局？','rcReturn')+btn('rcReturn','接着打','go')+link('rcEnd','确认放弃'))
      case 'rcEnd':await act('quit',{run:battle.id,step:battle.line.length});return cover()
      case 'rcLast':return result(d.latest,d)
      case 'rcResult':return result(video,current)
      case 'rcStep':
      case 'rcReplay':return replay(index)
      case 'rcPrev':return replay(turn-1)
      case 'rcNext':return turn+1<video.line.length?replay(turn+1):back==='rcResult'?result(video,current):past(provider.map.week)
      case 'rcFork':return enter(video.map,{weapon:battle.weapon,line:video.line.slice(0,turn)},'free')
      case 'rcRepeat':return enter(video.map,{weapon:video.weapon,line:''},'free')
      case 'rcCheck':return checkResult()
      case 'rcReason':{
        await act('review',{run:video.id,reason:index})
        current=await call('past',{week:video.map.week})
        video={...d.ack.review,map:current.map}
        return checkResult()
      }
      case 'rcAlbum':await load();return album(index||0)
      case 'rcPast':return past(index)
      case 'rcPastBack':return past(provider.map.week)
      case 'rcRecent':return result(provider.latest,provider)
      case 'rcRecord':return result(provider.best[index],provider)
      case 'rcExample':{
        const line=provider.examples[index]
        video={map:provider.map,weapon:index,line}
        back='rcPastBack'
        return replay(0)
      }
      case 'rcBoard':await load();return board()
      case 'rcHistoryBoard':return board(-1,provider.map.week)
      case 'rcPage':return board(index,place,standing.version)
      case 'rcTop':return board(0,place)
      case 'rcNear':return board(-1,place)
      case 'rcMine':return album()
      case 'rcHide':return render('Hide',title('隐藏我的成绩？','rcBoard')+small('保留自己的成绩和奖品。')+btn('rcPrivate','只给我看','go')+link('rcBoard','取消'))
      case 'rcPrivate':await act('hide',{});return board()
      case 'rcPrizes':
      case 'rcCloset':await load();return wardrobe(index||0)
      case 'rcTry':return fitting(prize[index])
      case 'rcChest':{
        const p=d.unseen[0]
        await act('reveal',{week:p.week,kind:p.kind})
        return fitting(p,true)
      }
      case 'rcEquip':await act('equip',{week:fit.week,kind:fit.kind,wear:!fit.worn});return wardrobe(closetPage)
    }
  }
  async function run(k,index){
    try{await dispatch(k,index)}catch(e){
      if(!errorWords[e.message])throw e
      render('Stale',title(errorWords[e.message])+btn('rcHall','刷新联赛','go')+(e.message==='IN_PLAY'?btn('xpSea-0','接着打四港与星野'):'')+link('home','回到我的船'))
    }
  }
  async function validate(stillHere){
    const initial=standing
    const updated=await call('board',{week:place,page:initial.page??-1,version:initial.version||''})
    if(stillHere()&&initial===standing&&(updated.version!==initial.version||updated.hidden!==initial.hidden))
      render('Stale',title('榜单有变化')+btn('rcBoard','刷新周榜','go')+link('rcHall','回联赛'))
  }
  return {open,run,validate}
}
