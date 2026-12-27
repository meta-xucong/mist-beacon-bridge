import {nonce} from './depot.js'
import {ladderRule,training,tryCard,ranks,qualified,tier,assess,rankFloor,nextRank,compareFinish} from '../domain/ladder.ts'
import {trace,preview} from '../domain/regatta.ts'
import {drawArena} from './raceArt.js'

const quarter=t=>{
  const d=new Date(t+28800000)
  return d.getUTCFullYear()+' · 第 '+(1+Math.floor(d.getUTCMonth()/3))+' 季'
}
const gear=['金锤','双雷'],half=['前半程','后半程'],col=['左','中','右']
const signed=n=>n>0?'+'+n:String(n)
const text={IN_PLAY:'已有比赛',CLOSED:'现在不能开新局',STEP:'这一步已更新',TARGET:'晶石已碎',PERIOD:'赛期已更新',NO_RUN:'没有这场比赛',RACE_OFF:'比赛已关闭',NO_PRIZE:'船徽已更新',CLOCK:'正在校准赛钟',RATE:'稍后再试'}
export function ladderHall({root,images,show,post,session,alive,busy,ui}){
  const {title,btn,link,small,icon,plain}=ui
  const rail=s=>`<span class="rail">${s}</span>`
  const pair=s=>`<div class="pair">${s}</div>`
  const nav=s=>`<div class="raceNav">${s}</div>`
  const row=s=>`<div class="row">${s}</div>`
  const pane=(name,body)=>show('duel'+name,body)
  const badge=(i,n=36)=>icon('raceBadge_'+i,n)
  const gearIcon=w=>icon('raceGear_'+w,32)+gear[w]
  const lights=(n,k=2)=>Array.from({length:k},(_,i)=>icon('raceLamp_'+Number(i<n),23)).join('')
  const sea=(i=0)=>`<div class="raceSea"><canvas data-art="raceSea_${i}_-1_-1"></canvas></div>`
  const timer=()=>'<b class="duClock" aria-live="off"></b>'
  const chart=(h,phase,w,label)=>`<div class="duChart" role="img" aria-label="${label}，灯在${col[h.lamp]}"><canvas data-art="raceHalf_${h.chart}_${h.lamp}_${phase}_${w}"></canvas></div>`
  let d,stamp,version=0,reconnecting=false,view,aim,hit,match,book,boards,boardIndex,chosen,reportPage,stampPage=0,probe
  const call=async(op,args={})=>{
    const tag=session().tag
    const r=await post(op,tag,{rule:ladderRule,...args},'race')
    if(!alive()||tag!==session().tag)throw Error('STALE')
    return r
  }
  function take(data){d=data;stamp=performance.now()}
  async function load(){take(await call('desk'))}
  async function send(op,args={}){take(await call(op,{rid:nonce(),...args}))}
  const clock=()=>d.now+performance.now()-stamp
  const countdown=()=>{
    const el=root.querySelector('.duClock')
    if(!el||!d?.live)return
    const secs=Math.max(0,Math.ceil((d.live.deadline-clock())/1000))
    el.textContent=Math.floor(secs/60)+':'+String(secs%60).padStart(2,'0')
    el.classList.toggle('due',secs<=5)
  }
  const progress=c=>{
    if(!qualified(c.games,c.peers)){
      const trail=Array.from({length:5},(_,i)=>icon('raceStar_'+Number(i<c.games),23)).join('')
      const peers=Array.from({length:3},(_,i)=>`<span class="${i>=c.peers?'duMissing':''}">${icon('pet'+i,26)}</span>`).join('')
      return `<div class="duTrack">${rail('定级 '+trail)}${rail('对手 '+peers)}</div>`
    }
    const k=tier(c.points),next=nextRank(c.points)
    return `<div class="duTrack">${badge(k,58)}<div><b>${ranks[k]} · ${c.points} 分</b><small>${next?'距'+next.name+'还有 '+next.left+' 分':'最高段位'}</small></div></div>`
  }
  function hall(){
    if(!d.allowed)return pane('Hall',title('双人天梯','home')+sea()+btn('duPractice',icon('raceLamp_1')+'试试点灯','go')+link('login','家长开通比赛'))
    const c=d.card
    const main=d.live?btn('duResume',icon('play',23)+'回到比赛','go'):
      d.solo?btn(d.solo===1?'rcHall':'xpSea-0','接着打完上一局','go'):
      !d.trained?btn('duPractice',icon('raceLamp_1')+'试灯入场','go'):
      d.stop||!d.left||d.cool>clock()?btn('duPractice','自己练一场','go'):
      btn('duJoin',icon('raceArms',32)+'找真人对手','go')
    const note=c.state==='review'?'成绩复核中':d.stop?'开赛时间不足':!d.left?'今天打满了':d.cool>clock()?'稍后再来':d.live?'比赛计时中':d.trained?'今天还可打 '+d.left+' 场':'打赢并点亮一盏灯'
    pane('Hall',title('双人天梯','home')+
      row(rail((d.worn?badge(d.worn.level,29):'')+quarter(c.start)+(c.trial?' · 试航':''))+
        (d.trained?link('duPractice','练习'):''))+
      sea(c.games%2)+progress(c)+main+small(note)+
      nav(btn('duBoard','天梯榜','shortcut')+btn('duHistory','战报','shortcut')+btn('duAwards','船徽','shortcut'))+
      (d.last?btn('duLast',d.last.void?'上局已退回次数':lights(d.last.mine?.lights||0)+' 上一局 '+signed(d.last.delta)+' 分 '+icon('arrow',17)):'')+
      link('rcHall','双潮周赛'))
  }
  function waiting(){
    const r=d.live
    if(r.state==='queue')pane('Wait',title('寻找对手','duLeave')+
      `<div class="duScout">${sea()}${icon('raceCup',62)}</div>`+
      rail(icon('pet'+session().ship.icon,50)+timer()+' ··· '+icon('raceGuest',50))+btn('duLeave','先离开'))
    else if(r.state==='ready')pane('Wait',title('找到对手了','duLeave')+sea()+
      rail(gearIcon(r.weapon)+' · 同一张图')+
      rail(icon('pet'+session().ship.icon,48)+icon('raceArms',38)+icon('raceGuest',47))+
      (r.ready?small('等对方准备'):btn('duReady','准备好了','go'))+
      row(timer()+small('两人都准备就开局 · 最多 6 分钟')))
    else if(r.done)pane('Wait',title('等对方靠岸','duHome')+sea(r.boss)+
      (r.map&&trace(r.map,r.weapon,r.line).b.end?stats(assess(r.map,r.weapon,r.line),'我'):'')+
      rail(timer())+btn('duHome','回港等战报'))
    else{
      const tag='我选'+half[r.side]
      const locked=r.choice!=null
      const options=r.cards.map((h,i)=>btn('duCard-'+i,chart(h,r.side,r.weapon,tag)+
        rail((locked?r.choice===i:chosen===i)?icon('check',24)+' 已选':i===r.fallback?'默认':'备选'),
        'duPick'+((locked?r.choice:chosen)===i?' duGold':''),locked?'disabled':'')).join('')
      const test=!locked&&chosen!=null
      const hand=test?nav(col.map((side,lane)=>{
        const v=tryCard(r.cards[chosen],r.side,r.weapon,lane)
        return btn('duTest-'+lane,side+(v.shield?icon('raceShield',20):icon('heart',16)+'−1')+
          (v.take?icon('racePearl',20):'')+(v.lamp?icon('raceLamp_'+v.lamp,19):''),'shortcut'+(probe===lane?' duGold':''))
      }).join('')):''
      const sample=test&&probe!=null?tryCard(r.cards[chosen],r.side,r.weapon,probe):null
      const trial=sample?rail(icon('raceGear_'+r.weapon,25)+['左边','中间','右边'][probe]+' · '+
        (sample.shield?'护心':'掉一心')+(sample.take?' · 捞珠':'')+(sample.lamp>0?' · 亮灯':sample.lamp<0?' · 碎灯':'')):
        test?rail('试一手 '+icon('raceShield',24)+'护心 '+icon('racePearl',24)+'珠'):rail(icon('raceWave',27)+'浪 '+icon('racePearl',26)+'珠 '+icon('raceLamp_1',26)+'灯')
      pane('Pick',title(tag,'duQuit')+row(rail(gearIcon(r.weapon))+timer())+
        rail(icon('pet'+session().ship.icon,31)+'二选一 '+icon('arrow',17)+half[r.side])+
        pair(options)+trial+hand+
        (locked?rail(icon('raceGuest',26)+'等对方选'+half[1-r.side]):btn('duPick','选定'+half[r.side],'go',chosen==null?'disabled':''))+
        small('对方选'+half[1-r.side]+'，两人都打全程'))
    }
    countdown()
  }
  function together(){
    const r=d.live,m=r.map
    pane('Route',title('两段拼好了','duQuit')+sea(r.boss)+
      `<div class="duJoin pair">${[m.chart,m.second].map((chartId,i)=>`<div>${rail(icon(r.side===i?'pet'+session().ship.icon:'raceGuest',29)+(r.side===i?'我':'对方')+' · '+half[i])}${chart({chart:chartId,lamp:m.lanterns[i]},i,r.weapon,half[i])}</div>`).join('')}</div>`+
      rail(icon('raceStar_1',23)+'星 '+icon('arrow',17)+icon('raceLamp_1',25)+'灯 '+icon('arrow',17)+'少出手')+
      btn('duStart',gearIcon(r.weapon)+' · 出发','go')+rail(timer()))
    countdown()
  }
  function resume(route=true){
    const r=d.live
    probe=chosen=null;aim=null;hit=null
    if(!r)return hall()
    if(r.state!=='play'||r.done)return waiting()
    if(route&&!r.line)return together()
    view={...r,mode:'live'};arena()
  }
  function practice(r,tryLane){
    aim=tryLane??null;hit=null
    view=r?{...r,mode:'fork',line:r.line.slice(0,r.pivot?.at??0)}:{mode:'train',map:training,weapon:0,line:''}
    arena()
  }
  function arena(){
    const r=view,live=r.mode==='live',learn=r.mode==='train'
    const t=trace(r.map,r.weapon,r.line),b=t.b
    const chosen=aim==null?null:preview(b,r.map,aim)
    let cells=''
    for(let j=0;j<3;j++){
      const u=preview(b,r.map,j)
      if(u)cells+=`<button type="button" class="hit" data-act="duAim-${j}" aria-label="${col[j]}晶 ${b.left[j]} 格 ${u.lamp>0?'亮灯':u.lamp<0?'碎灯':''}" aria-pressed="${aim===j}" style="left:${j*100/3}%"></button>`
    }
    const msg=chosen?rail(icon(chosen.shield?'raceShield':'heart',23)+(chosen.shield?'挡浪':'−1')+
      (chosen.take?icon('racePearl',26):'')+(chosen.lamp?icon('raceLamp_'+chosen.lamp,25)+(chosen.lamp>0?'点亮':'会碎灯'):'')):
      hit?.lamp?rail(icon('raceLamp_'+hit.lamp,28)+(hit.lamp>0?'灯亮了！':'波及碎灯')):
      rail(lights(t.lights)+(learn&&!t.lights?'直接打碎带灯的晶石':half[b.phase]))
    const head=live?'对战 · '+gear[r.weapon]:learn?'试灯':'换招练习'
    pane('Arena',title(head,live?'duQuit':learn?'duHome':'duResult')+
      `<div class="raceArena"><canvas id="duOcean" aria-hidden="true"></canvas>${cells}</div>`+
      `<div class="raceVerdict">${msg}</div>`+
      (chosen?btn('duFire',icon('raceGear_'+r.weapon,31)+['左边','中间','右边'][aim]+'出手','go'):
        btn('duFlash','选一颗晶石','pickTarget'))+
      (live?row(link('duQuit','认输')+timer()):link(learn?'duHome':'duResult',learn?'回天梯':'回看战果')))
    drawArena(root.querySelector('#duOcean'),images,r,aim,hit,learn&&!t.lights)
    countdown()
  }
  async function fire(){
    if(aim==null)return
    const r=view,b=trace(r.map,r.weapon,r.line).b
    hit={...preview(b,r.map,aim),phase:b.phase}
    if(r.mode==='live'){
      await send('move',{run:r.id,step:r.line.length,aim})
      aim=null
      if(!d.live)return result(d.last)
      if(d.live.done)return waiting()
      view={...d.live,mode:'live'}
      return arena()
    }
    r.line+=aim;aim=null
    const t=trace(r.map,r.weapon,r.line)
    if(!t.b.end)return arena()
    const learn=r.mode==='train',ok=t.b.won&&t.lights>0
    if(learn&&ok&&d.allowed&&!d.trained)await send('train',{line:r.line})
    pane('Practice',title(!learn?'练习战果':ok?'试灯成功':t.b.won?'还差一盏灯':'再试一次',learn?'duHome':'duResult')+
      sea(r.map.chart)+stats(assess(r.map,r.weapon,r.line),'我')+
      (learn&&ok&&d.allowed?btn('duHome','回天梯','go'):btn(learn?'duPractice':'duFork','再练一局','go')))
  }
  function stats(s,label,why=-1){
    if(!s)return row(label+small('未完成'))
    const cell=(key,html)=>`<span class="${why===key?'duKey':''}">${html}</span>`
    return `<div class="duStats"><span>${label}</span>${cell(0,s.won?'✓':'×')}${cell(1,icon('raceStar_1',23)+s.stars)}${cell(2,icon('raceLamp_1',22)+s.lights)}${cell(3,s.steps+' 手')}</div>`
  }
  const ahead=r=>compareFinish(r.mine,r.rival).ahead
  const outcome=r=>r.void?'已退回次数':r.review==='reverse'?'对局已撤销':r.reason===5?'双方没过关':
    r.reason===4?(r.mine?'对方未完成':'我未完成'):r.reason===-1?'平局':ahead(r)?'我赢了！':'对方获胜'
  function result(r){
    if(!r)return hall()
    match=r
    const home=btn('duHome','回天梯','go')
    if(r.void)return pane('Result',title('比赛中断','duHome')+small('本场不计分，次数已退回')+home)
    const change=r.delta,tip=['通关','星星','亮灯','少出手','这场不定级','这场不定级']
    const why=r.reason<=3&&r.reason>=0?(ahead(r)?'赢在':'对方赢在')+tip[r.reason]:tip[r.reason]
    const p=r.pivot
    const turn=(v,label)=>btn('duTry-'+v.lane,label+' · '+col[v.lane]+icon(v.lamp?'raceLamp_'+v.lamp:v.take?'racePearl':v.shield?'raceShield':'heart',24),'shortcut')
    pane('Result',title(outcome(r),'duHome')+
      `<div class="duFace">${d.card.mask?badge(tier(r.before+change),46):icon("raceArms",35)}<b>${r.before} → ${r.before+change}</b> ${signed(change)}</div>`+
      stats(r.mine,'我',r.reason)+stats(r.rival,'对方',r.reason)+
      (r.reason>=0?rail(why):'')+
      (p?`<div class="duFork">${small('第 '+(p.at+1)+' 手 · 点一下试打')}${pair(turn(p.mine,'我')+turn(p.theirs,'对方'))}</div>`:'')+
      (r.start===d.card.start?progress(d.card):small(quarter(r.start)))+
      (d.card.mask&&!d.worn?btn('duAwards',icon('mark0',33)+'打开船徽','go'):home)+
      pair(btn('duFork','换招试试')+btn('duHistory','看战报'))+
      (r.canAppeal?link('duAppeal','申请复核'):r.appealed?small(r.review==='hold'?'复核中':r.review==='reverse'?'已修正':'复算一致'):''))
  }
  function trophy(){
    const slots=d.trophies
    stampPage=Math.min(stampPage,Math.max(0,slots.length-1))
    const s=slots[stampPage],f=d.worn
    const marks=ranks.map((name,i)=>{
      const has=s?.mask&(1<<i),using=f&&s?.start===f.start&&f.level===i
      return btn('duWear-'+i,badge(i,48)+`<b>${name}</b><small>${using?'已佩戴':has?'戴上':i?rankFloor(i)+' 分':'定级'}</small>`,'duMedal'+(using?' duGold':''),has?'':'disabled')
    })
    pane('Awards',title('段位船徽','duHome')+
      (s?row(btn('duOlder','‹','shortcut',slots[stampPage+1]?'':'disabled')+
        rail(quarter(s.start)+(s.final?' · 第 '+s.final+' 名':''))+btn('duNewer','›','shortcut',stampPage?'':'disabled')):
        progress(d.card)+small('定级后获得第一枚船徽'))+
      nav(marks.slice(0,3).join(''))+nav(marks.slice(3).join(''))+
      (s?rail((s.final<=10&&s.final?icon('raceCup',36):'')+'最高 '+s.peak+' 分')+btn('duSeason','这一季的天梯榜'):'')+link('duHome','回天梯'))
  }
  async function board(season,page=-1,tag=''){
    const v=version
    const r=await call('board',{season,page,version:tag})
    if(v!==version||!alive())return
    boards=r
    boardIndex=season
    const c=r.season
    const lines=r.rows.map(s=>`<div class="duEntry ${s.me?'duGold':''}"><b>${s.rank}</b>${badge(tier(s.points),32)}<span>${plain(s.alias)}${s.me?' · 我':''}${s.tied>1?'<small>'+s.tied+' 人并列</small>':''}</span><b>${s.points}</b></div>`).join('')
    const desc=c.state==='review'?'成绩复核中':c.trial?'试航季 · 只记个人成绩':'满 10 艘公开定级船开榜'
    pane('Board',title('天梯榜','duHome')+rail(quarter(c.start))+
      (lines?pair(btn('duTop','前列',r.page>=0?'duGold':'')+btn('duAround','附近',r.page<0?'duGold':'',r.rank?'':'disabled'))+
        (r.rank?rail('第 '+r.rank+' 名'+(r.gap?' · 追平还差 '+r.gap+' 分':'')):'')+
        (r.reset?small('榜单已刷新'):'')+lines+
        (r.pages>1&&r.page>=0?pair(btn('duPrev','上一页','',r.page?'':'disabled')+btn('duNext','下一页','',r.page+1<r.pages?'':'disabled')):''):
        sea()+progress(c)+small(desc))+
      (c.start===d.card.start&&d.visible?link('duHide','隐藏我的成绩'):''))
  }
  async function history(page){
    book=await call('history',{page})
    reportPage=page
    pane('History',title('战报','duHome')+(book.list.length?book.list.map((r,i)=>
      btn('duLog-'+i,icon('raceGear_'+r.weapon,30)+outcome(r)+' '+signed(r.delta)+icon('arrow',17),'shortcut')).join(''):
      sea()+small('完成第一场双人挑战后，再来回看'))+
      (page||book.next?pair(btn('duBack','上一页','',page?'':'disabled')+btn('duMore','下一页','',book.next?'':'disabled')):''))
  }
  function ended(prev){
    if(d.last?.id===prev.id)return result(d.last)
    const msg=prev.state==='queue'?'还没找到对手':'这次没能出发'
    pane('Idle',title(msg,'duHome')+sea()+btn('duHome','回天梯','go')+pair(btn('duPractice','单人练习')+btn('rcHall','去周赛')))
  }
  function trouble(e){
    if(['STALE','ADMIN','OFFLINE','SERVICE','UPGRADE'].includes(e.message))throw e
    pane('Error',title(text[e.message]||'比赛有更新')+btn('duHall','回到天梯','go')+link('home','回港'))
  }
  async function act(k,i){
    const r=d?.live,run=r?.id
    switch(k){
      case 'duHall': await load();return resume()
      case 'duHome': await load();return hall()
      case 'duResume': await load();return resume()
      case 'duJoin': await send('join',{season:d.card.start});return resume()
      case 'duPractice':return practice()
      case 'duLeave': await send('leave',{run});return hall()
      case 'duReady': await send('ready',{run});return resume()
      case 'duCard': probe=null;chosen=i;return waiting()
      case 'duTest':probe=i;return waiting()
      case 'duPick': await send('pick',{run,choice:chosen});return resume()
      case 'duStart':return resume(false)
      case 'duAim':if(aim===i)return fire();aim=i;hit=null;return arena()
      case 'duFlash':return root.querySelector('#duOcean')?.animate([{filter:'brightness(1.4)'},{filter:'none'}],350)
      case 'duFire':return fire()
      case 'duQuit':return pane('Quit',title('要认输吗？','duResume')+small('会扣分，这场不定级')+btn('duResume','继续挑战','go')+btn('duForfeit','确认认输','warn'))
      case 'duForfeit': await send('quit',{run,step:r.line?.length||0});return d.live?waiting():result(d.last)
      case 'duLast':return result(d.last)
      case 'duResult':return result(match)
      case 'duFork':return practice(match)
      case 'duTry':return practice(match,i)
      case 'duAwards':stampPage=0;return trophy()
      case 'duOlder':stampPage++;return trophy()
      case 'duNewer':stampPage=Math.max(0,stampPage-1);return trophy()
      case 'duWear':await send('wear',{season:d.trophies[stampPage].start,level:i});return trophy()
      case 'duBoard':return board(d.card.start)
      case 'duSeason':return board(d.trophies[stampPage].start)
      case 'duAround':return board(boardIndex)
      case 'duTop':return board(boardIndex,0)
      case 'duPrev':case 'duNext':return board(boardIndex,boards.page+(k==='duNext'?1:-1),boards.version)
      case 'duHide':return pane('Hide',title('隐藏天梯成绩？','duBoard')+small('战报和船徽都保留')+btn('duPrivate','只给我看','go'))
      case 'duPrivate':await send('hide');return board(d.card.start)
      case 'duHistory':return history(0)
      case 'duMore':return history(reportPage+1)
      case 'duBack':return history(reportPage-1)
      case 'duLog':return result(book.list[i])
      case 'duAppeal':return pane('Appeal',title('复核哪一项？','duResult')+
        ['胜负','加减分','断线'].map((name,i)=>btn('duReason-'+i,name)).join(''))
      case 'duReason':await send('appeal',{run:match.id,reason:i});return result(await call('report',{run:match.id}))
    }
  }
  async function run(k,v){
    version++
    try{await act(k,Number(v))}catch(e){trouble(e)}
  }
  let lastCheck=0
  setInterval(async()=>{
    if(!alive()||busy()||document.hidden||!d?.live||!['duelWait','duelArena','duelRoute','duelPick'].includes(root.dataset.screen))return
    if(root.dataset.screen==='duelArena'&&view.mode!=='live')return
    countdown()
    if(reconnecting||performance.now()-lastCheck<1200)return
    reconnecting=true
    lastCheck=performance.now()
    const mark=version,r=d.live,el=root.firstElementChild
    try{
      const data=await call('desk')
      if(busy()||version!==mark||!el.isConnected)return
      take(data)
      if(!d.allowed)return hall()
      if(!d.live)return ended(r)
      if(JSON.stringify(r)!==JSON.stringify(d.live))resume()
    }catch{
      if(!busy()&&version===mark&&el.isConnected)pane('Offline',title('暂时断线')+btn('duHall','重新接上','go')+link('home','回港'))
    }finally{reconnecting=false}
  },320)
  async function refresh(){
    const old=boards,mark=version
    const next=await call('board',{season:boardIndex,page:boards.page,version:boards.version})
    if(mark===version&&!busy()&&old===boards&&root.dataset.screen==='duelBoard'&&next.version!==old.version)
      pane('Updated',title('名次有变化','duHome')+btn('duBoard','刷新天梯榜','go'))
  }
  return {run,refresh}
}
