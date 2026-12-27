import {nonce} from './depot.js'
import {showcase,paintTrip,centers,habitatScene} from './portArt.js'
import {fleetRule,flags,courseFor,replayTrip,siteProof,forecast,merit,rehearsal,demonstrates} from '../domain/starfleet.ts'
import {havens,goal,pearlGoal} from '../domain/homeward.ts'
import {visitors,deeds,places} from '../domain/wild.ts'
import {weekMs} from '../domain/regatta.ts'

const periodName=p=>{
  const d=new Date(p.start+28800000)
  return d.getUTCFullYear()+'年'+(p.group?'第'+(1+Math.floor(d.getUTCMonth()/3))+'季':(d.getUTCMonth()+1)+'月')
}
const crew=['芽绒鼠','泡盔獭','炉铃雀'],sides=['左','中','右']
const stepNames=['补好踏石','接通月光','解开绳网']
const errorText={PERIOD:'已换赛期',CLOCK:'赛钟校准中',FLEET_OFF:'比赛已关闭',IN_PLAY:'还有一局没打完',STEP:'另一台已出手',NO_RUN:'这局已结束',NO_PRIZE:'奖品已更新',SITE:'足迹有变化',TARGET:'目标已改变',RATE:'稍等一下',REUSED:'已收到这一步'}
const tripName=(k,i)=>k===0?flags[i]:visitors[i]+(k===1?' · 足迹':' · 留影')
const witness=r=>replayTrip(r.kind,r.slot,r.v,r.line)
const dateCode=(kind,slot)=>kind*10+slot
const achievement=['独航','开局拿珠','接力破晶','全员出手']
const unit=[['星','面旗','面三星旗','手'],['种伙伴','张留影','星','手'],['星','手']]
export function ports({root,images,show,post,session,alive,ui}){
  const {title,plain,icon,btn,link,small}=ui
  let d,loaded,group=0,to=0,ship,hero,lane,impact,aimAt=0,film,cursor,video,summary,history,entry,leader,tab,view,rival,choice
  const pair=s=>`<div class="pair">${s}</div>`
  const rail=s=>`<div class="rail">${s}</div>`
  const selected=(a,v)=>a===v?' xpSelected':''
  const mark=(ok=true)=>icon(ok?'check':'raceStar_0',21)
  const star=(n=0)=>[1,2,3].map(i=>icon('raceStar_'+Number(i<=n),20)).join('')
  const paw=(i,n=25)=>icon('xpPaw_'+i,n)
  const pet=(i,n=36)=>icon('xpPet_'+i,n)
  const sailor=(i,n=30)=>icon('xpCrew_'+i,n)
  const badge=(i,n=33)=>icon('xpFlag_'+i,n)
  const photo=(n=24)=>icon('xpLens',n)
  const home=()=>group?'xpSea-1':'xpSea-0'
  const panel='<div class="xpScene"><canvas aria-hidden="true"></canvas></div>'
  const trophy=(x,i)=>x?star(x.stars)+' <small>'+x.steps+' 手</small>':i==null?star(0):badge(i,24)+star(0)
  const page=(key,body,picture)=>{
    show('xp'+key,body)
    if(picture)showcase(root.querySelector('.xpScene canvas'),images,picture)
  }
  const ask=async(op,args={})=>{
    const tag=session().tag
    const answer=await post(op,tag,{rule:fleetRule,...args},'race')
    if(!alive()||tag!==session().tag)throw Error('STALE')
    return answer
  }
  async function load(op='desk',args){
    d=await ask(op,op==='desk'?{}:{...args,rid:nonce()})
    loaded=performance.now()
    return d.ack?.run
  }
  const current=()=>d.periods[group]
  const fitted=group=>d.fitted?.find(r=>r.group===group)
  const decoration=()=>({mount:true,mask:fitted(0)?.mask||0,buddy:fitted(1)?.slot??-1,
    complete:fitted(0)?.complete,v:fitted(0)?new Date(fitted(0).start+28800000).getUTCMonth()%4:0})
  function task(kind,i,v,n=30){
    if(kind===1)return pet(i,n+4)+icon('arrow',18)+paw(i,n)
    if(kind===2)return pet(i,n+4)+icon(['shield','racePearl','raceWave'][i],n)+icon('arrow',18)+photo(n)
    const {pair}=courseFor(0,i,v)
    if(!i)return sailor(0,n+5)
    if(i===1)return icon('racePearl',n)+icon('arrow',18)+badge(i,n)
    if(i===2)return sailor(pair.lead,n)+icon('arrow',17)+sailor(pair.mate,n)
    return [0,1,2].map(k=>sailor(k,n)).join('')
  }
  function next(i){
    return !d.sites?.[i]?'找足迹':!d.sites[i].caught?'修家园':!d.periods[1].best[i]?'去留影':'看留影'
  }
  function entrance(){
    if(d.active&&d.active.kind!==1&&d.periods[+!!d.active.kind].phase==='review')return btn('xpFree-'+dateCode(d.active.kind,d.active.slot),'复核中 · 先练一局')
    if(d.active)return btn('xpLive',icon('play',25)+'接着打 · '+tripName(d.active.kind,d.active.slot),'go')
    if(d.weekly)return btn('rcHall',icon('raceArms',30)+'周赛还没打完','go')
    return ''
  }
  function lobby(){
    const p=current(),n=p.best.filter(Boolean).length
    const top=d.allowed?periodName(p)+(p.phase==='review'?' · 复核中':!p.canStart?' · 即将换图':p.trial?' · 试航':''):'借队练习'
    const pick=group?[0,1,2].map(i=>btn('xpPet-'+i,pet(i,49)+
      `<span class="grow"><b>${visitors[i]}</b>${rail(d.sites?.[i]?.caught?paw(i)+trophy(p.best[i]):task(1,i,0,22))}</span>`+
      (d.allowed?next(i):'试招')+icon('arrow',16),'ship xpRow')).join(''):
      pair(p.best.map((r,i)=>btn('xpFlag-'+i,rail(badge(i,26)+flags[i])+rail(task(0,i,p.v,26))+
        rail(star(r?.stars)),'xpSlot'+(r?' stamped':''))).join(''))
    const tabs=pair(btn('xpSea-0',badge(0,27)+'四港月赛','shortcut'+selected(group,0))+
      btn('xpSea-1',paw(1,27)+'星野伙伴','shortcut'+selected(group,1)))
    const collection=group?photo(24)+'留影 '+n+'/3':icon('raceStar_1',21)+merit(0,p.best,0)[0]+'/12'
    const nav=d.allowed?`<div class="raceNav">${btn('xpBoard-'+group,icon('raceCup',23)+(group?'总榜':'月榜'),'shortcut')}${btn('xpAlbum-0','纪念册','shortcut')}${btn('xpRewards',group?'合影':'船饰','shortcut')}</div>`:
      link('login','家长开通挑战')
    page('Home',title('远洋联赛','home')+tabs+entrance()+
      '<div class="row"><small>'+top+'</small>'+rail(collection)+'</div>'+
      (!d.active&&d.allowed&&(!group||n)?panel:'')+pick+nav+link('rcHall','双潮周赛'),
      group?{photos:p.award?.mask||0,v:p.v}:decoration())
  }
  async function sea(g){
    group=g
    await load()
    history=null
    lobby()
  }
  function actions(k,i){
    const id=dateCode(k,i),p=d.periods[+!!k]
    const can=d.allowed&&(k===1||p.canStart)
    const action=k===1?'出发':k===2?'拍下立功一刻':'夺旗'
    return entrance()+(d.active||d.weekly?'':can?btn('xpPlay-'+id,icon('play',23)+action,'go'):'')+
      (k===1?btn('xpFree-'+id,'借队练习',can?'':'go'):
        pair(btn('xpDemo-'+id,'试一招',can?'':'go')+btn('xpFree-'+id,'练一局')))
  }
  function flag(i){
    const p=d.periods[0],s=courseFor(0,i,p.v),r=p.best[i]
    const text=['只带芽绒鼠','第一手拿珍珠','接棒打出破晶','三个伙伴都出手'][i]
    page('Flag',title(flags[i]+' · '+havens[s.port],home())+panel+
      rail(task(0,i,p.v,45))+rail(text+icon('arrow',24)+badge(i))+
      (r?btn('xpBest-'+i,'最好 '+trophy(r)):'')+actions(0,i),
      {mask:p.award?.mask||0,complete:p.award?.complete,v:p.v})
  }
  function companion(i){
    const s=d.sites?.[i],p=d.periods[1],r=p.best[i],caught=!!s?.caught
    const body=rail(icon('mark2',32)+(s?mark():icon('arrow',20))+paw(i,35)+(caught?mark():icon('arrow',20))+photo(32)+(r?mark():''))+
      (caught?rail(task(2,i,p.v,38))+small(havens[courseFor(2,i,p.v).port]+' · '+deeds[i]):
        small(s?places[i]+' · '+stepNames[i]:havens[courseFor(1,i,0).port]+' → '+places[i]))
    page('Pet',title(visitors[i],home())+panel+body+
      (!s?actions(1,i):!caught?btn('xpHabitat-'+i,stepNames[i],'go'):
        (r?btn('xpBest-'+i,photo(30)+trophy(r)):'')+actions(2,i))+
      (d.allowed?btn('xpBoard-'+(i+2),pet(i,30)+visitors[i]+'榜'):''),
      {site:i,v:i})
  }
  function habitat(i){
    const s=d.sites[i],h=siteProof(i,s.path)
    if(h.caught)return page('Caught',title('碰爪成功！',home())+panel+rail(paw(i,45)+visitors[i]+mark())+
      btn('xpPet-'+i,photo(29)+'一起去留影','go')+link(home(),'回图鉴'),{site:i,v:i})
    const keys=h.ready?`<button class="xpHand" data-act="xpRepair-3" aria-label="与${visitors[i]}碰爪"></button>`:
      centers(i).map(([x,y],k)=>h.options.includes(k)?
      `<button class="xpTouch" data-act="xpRepair-${k}" style="left:${x/3.6}%;top:${y/2.92}%" aria-label="${stepNames[i]} ${k+1}"></button>`:'').join('')
    to=i
    page('Site',title(places[i],'xpPet-'+i)+`<div class="xpField"><canvas></canvas>${keys}</div>`+
      rail(h.ready?paw(i,33)+'碰个爪吧':stepNames[i]+' '+h.steps.length+'/'+(i===1?6:3))+
      (h.ready?'':rail((i===1?icon('mark4',29):pet(i))+icon('arrow',22)+
      [0,1,2].map(k=>k<h.steps.length&&i!==1||i===1&&!h.turns[k]?mark():icon('raceStar_0',21)).join(''))))
    habitatScene(root.querySelector('.xpField canvas'),images,i,h)
  }
  function begin(r,practice=false){
    group=+!!r.kind
    ship={...r,practice}
    film=false
    choice=null
    lane=undefined
    hero=r.demo?r.first:courseFor(r.kind,r.slot,r.v).pair?.lead||0
    aimAt=0
    impact=null
    fight()
  }
  const stat=(r,q)=>{
    if(r.kind===1)return pet(r.slot,30)+icon('arrow',19)+paw(r.slot)
    if(r.kind===2)return pet(r.slot,29)+(q.b.helped?mark()+photo():deeds[r.slot])
    if(r.slot===3)return [0,1,2].map(i=>sailor(i,26)+(q.mask&1<<i?mark():icon('raceStar_0',15))).join('')
    if(r.slot===1&&r.line&&!q.done)return icon('racePearl',26)+'错过首珠'
    return task(0,r.slot,r.v,27)+(q.done?mark():achievement[r.slot])
  }
  function clock(){
    const el=root.querySelector('#xpClock')
    if(!el||!ship?.deadline||ship.practice||film)return
    const left=Math.ceil((ship.deadline-d.now-performance.now()+loaded)/1000)
    el.textContent=Math.max(0,Math.floor(left/60))+':'+String(Math.max(0,left%60)).padStart(2,'0')
    if(left<=0&&alive()&&!root.classList.contains('busy'))page('End',title('这局时间到了',home())+btn(home(),'回港','go'))
  }
  setInterval(clock,1000)
  function forecastText(r,q,a){
    if(a.help)return pet(r.slot,28)+deeds[r.slot]
    if(a.tandem)return task(0,2,r.v,25)+'破晶'
    const hp=a.hearts-q.b.hearts
    const heart=hp===0?icon('shield',22):icon('heart',20)+(hp>0?'+1':'−1')
    return (a.take?icon('racePearl',23):'')+heart+(a.trick||(!hp?'挡浪':''))
  }
  function fight(){
    const r=ship,q=witness(r),{b,spec}=q,a=forecast(b,hero,lane),i=r.slot
    const note=film&&choice!=null?'第 '+(cursor+1)+' 手分岔':film?'第 '+(cursor+1)+' 手':r.practice?'练习':r.kind===1?'足迹':r.kind===2?'留影':'夺旗'
    const head=title(r.demo?'试一招 · '+(r.kind?visitors[i]:flags[i]):film?note:note+' · '+havens[b.i],
      film?'xpResult':r.demo?(r.kind?'xpPet-':'xpFlag-')+i:home())
    let cells=''
    for(let j=0;j<3&&!film;j++){
      const p=forecast(b,hero,j)
      if(!p)continue
      cells+=`<button class="xpHit" data-act="xpLane-${j}" style="left:${j*100/3}%" aria-pressed="${lane===j}" aria-label="${sides[j]}晶 ${b.left[j]}格 ${p.take?'拿珠 ':''}${p.help?deeds[i]:p.tandem?'破晶':p.hearts<b.hearts?'掉心':'护心'}"></button>`
    }
    const field=`<div class="xpField"><canvas aria-hidden="true"></canvas>${cells}</div>`
    const heroes=`<div class="xpTeam">${spec.team.map(f=>{
      const c=lane==null?undefined:forecast(b,f,lane)
      const first=spec.pair&&!b.paired&&(b.previous===b.pair.lead?spec.pair.mate:spec.pair.lead)===f
      return btn('xpHero-'+f,sailor(f,34)+(c?.tandem||c?.help?icon('raceStar_1',20):c?(icon('sword',17)+c.damage[lane]):
        first?icon('play',18):f===hero?'✓':''),'xpMate'+selected(hero,f),
        `aria-label="${crew[f]}" aria-pressed="${hero===f}"`)
    }).join('')}</div>`
    const missed=!r.kind&&i===1&&r.line&&!q.done
    const cue=r.miss?'再试一个落点':r.demo?'试试发光的晶石':impact?.help?pet(i,26)+deeds[i]+'！':impact?.tandem?'接力破晶！':
      impact?.take?icon('racePearl',24)+'拿到珍珠！':'选一颗晶石'
    const live=(a?btn('xpFire',forecastText(r,q,a)+' · 出手','go'):
      btn('xpHint',cue,'pickTarget'))+
      `<div class="row">${r.practice?link(home(),'回港'):link('xpQuit','放弃')}<small id="xpClock"></small>${missed?link('xpRestart','重来'):link('xpLegend','看图例')}</div>`
    const branch=(run,n,name)=>btn('xpDiff-'+n,
      rail(name+sailor(Math.floor(+run.line[cursor]/3),26)+sides[run.line[cursor]%3])+rail(trophy(run)),
      'xpWay'+selected(choice,n))
    const watch=film&&choice!=null?
      pair(branch(video,0,'这局')+branch(rival,1,video.gain?'之前':'最佳'))+
        btn('xpFork','从这里重练','go'):
      film?rail(sailor(hero)+icon('arrow',19)+sides[lane]+'晶 '+forecastText(r,q,a))+
      pair(btn('xpPrev','上一手','',cursor?'':'disabled')+btn('xpNext',cursor+1<video.line.length?'下一手':'战报'))+btn('xpFork','换一招试试','go'):''
    page('Fight',head+rail(stat(r,q))+field+(film?watch:heroes+live))
    paintTrip(root.querySelector('.xpField canvas'),images,r,q,hero,lane,impact)
    clock()
  }
  function hint(){
    const r=ship,{spec,b,mask}=witness(r)
    let high=-Infinity
    for(const f of (r.practice&&!r.demo?spec.team:[hero]))for(let j=0;j<3;j++){
      const a=forecast(b,f,j)
      if(!a)continue
      const duty=!r.kind&&r.slot===1&&!r.line&&a.take||a.tandem||a.help
      const score=Number(!!r.demo&&demonstrates(r.kind,r.slot,witness(r),f,j))*80+Number(!!duty)*30+(a.hearts-b.hearts)*7+Number(a.take)*4+a.damage.reduce((n,x)=>n+x,0)+
        Number(!!spec.pair&&!b.paired&&f===spec.pair.lead)*3+Number(!r.kind&&r.slot===3&&!(mask&1<<f))*2
      if(score>high){hero=f;lane=j;high=score}
    }
    aimAt=performance.now()
    fight()
  }
  async function fire(){
    if(film||lane==null)return
    const r=ship,a=forecast(witness(r).b,hero,lane)
    if(!a)return
    impact={...a,lane}
    const code=hero*3+lane
    lane=undefined
    if(r.demo){
      const id=dateCode(r.kind,r.slot)
      if(!demonstrates(r.kind,r.slot,witness(r),hero,code%3)){
        r.miss=true;hero=r.first;impact=null;return fight()
      }
      const text=r.kind?deeds[r.slot]:['挡住海浪','首手捞珠','接力破晶','全员出手'][r.slot]
      const ready=d.allowed&&!d.active&&!d.weekly&&current().canStart
      return page('Demo',title(text+'！',home())+panel+rail(task(r.kind,r.slot,r.v,48)+mark())+
        btn((ready?'xpPlay-':'xpFree-')+id,ready?'开始挑战':'练一局','go')+link('xpDemo-'+id,'再试一招'),
        r.kind?{site:r.slot,v:r.slot}:{mask:1<<r.slot,v:r.v})
    }
    if(r.practice){
      ship={...r,line:r.line+code}
      const t=witness(ship)
      if(t.b.end)return result({...ship,stars:t.stars,steps:t.steps,moment:t.moment},null)
    }else{
      const next=await load('move',{run:r.id,step:r.line.length,hero,lane:code%3})
      if(next.status!=='live')return result(next,current())
      ship=next
    }
    fight()
  }
  function guide(){
    const q=witness(ship),n=pearlGoal(q.b)
    page('Guide',title('出手前看一眼','xpReturn')+rail(sailor(hero,46)+icon('arrow',23)+icon('raceWave',44)+icon('arrow',23)+icon('shield',36))+
      rail(icon('raceWave',29)+'打中海浪，护住心')+rail(icon('raceStar_1',22)+'击碎全部晶石')+
      rail(icon('raceStar_1',22)+icon('heart',22)+'满心靠岸')+
      rail(icon('raceStar_1',22)+goal(q.b.i)+' 手内'+(n?'拿 '+n+icon('racePearl',25):'通关'))+
      btn('xpReturn','继续','go'))
  }
  function contrast(n){
    const at=[...video.line].findIndex((d,j)=>d!==rival.line[j])
    if(at<0)return result(video,summary)
    choice=n
    cursor=at
    ship={...video,line:video.line.slice(0,at)}
    const digit=+(n?rival:video).line[at]
    hero=Math.floor(digit/3);lane=digit%3
    film=true;impact=null;fight()
  }
  function replay(n){
    choice=null
    cursor=n
    ship={...video,line:video.line.slice(0,n)}
    hero=Math.floor(+video.line[n]/3);lane=+video.line[n]%3
    film=true;impact=null;fight()
  }
  function result(r,p){
    video=r;summary=p;film=false
    const q=witness(r),i=r.slot,k=r.kind,won=q.b.won,ok=q.qualified,practice=!p
    const old=p&&k!==1&&p.start!==current().start
    const back=old?'xpHistory':home()
    const remark=!won?'再试一招':!ok?'通关 · 未达标':practice?'练习成功':k===1?'抵达了！':
      r.gain?(k?'留影成功！':'拿到港旗！'):'成功靠岸'
    const label=ok?(k===1?places[i]:k?deeds[i]+' · 第 '+q.moment+' 手':flags[i]+'旗'):
      !won?'试试先挡浪':k?'伙伴还没出手':i===1?'第一手要捞珠':i===2?'接棒要打出破晶':'三个伙伴都要出手'
    const earned=k===1?paw(i,37):k?photo(30):badge(i,33)
    const path=`<div class="xpPath">${[...r.line].map((d,n)=>btn('xpStep-'+n,
      sailor(Math.floor(+d/3),23)+sides[d%3],n+1===q.moment&&ok?'xpSelected':'')).join('')}</div>`
    const target=p?.best[i]
    rival=!p||k===1?null:target?.id!==r.id?target:p?.latest?.id===r.id?p.previous:null
    const record=rival&&rival.line!==r.line?
      btn('xpDiff-0',icon('raceArms',24)+'两种走法 · '+(r.gain?'之前':'最佳')+' '+rival.stars+'星 '+rival.steps+'手','routes'):''
    const main=old?'':!practice&&ok&&k===1?btn('xpHabitat-'+i,stepNames[i],'go'):
      !practice&&ok?btn('xpRewards',k?photo(30)+'看纪念画':icon('mark2',30)+'试装船饰','go'):''
    const again=btn(old||practice?'xpRepeat':'xpPlay-'+dateCode(k,i),practice||old?'再练一次':'再挑战',main?'':'go')
    const verified={ok:'复核一致',fixed:'已更正',pending:'复核中'}[r.verdict]
    const review=!practice&&d.now-r.ended<weekMs?(verified?small(verified):link('xpReview','申请复核')):''
    const pic=k?{site:i,v:i}:{mask:p?.award?.mask||0,complete:p?.award?.complete,v:r.v}
    page('Result',title(remark,back)+panel+rail((ok?earned:'')+label)+rail(trophy(r))+record+path+
      (main||'')+pair(btn('xpMoment',k===2&&ok?'看它立功':'逐手回放')+(k===1&&ok&&!practice?btn('xpPet-'+i,'看伙伴'):again))+
      '<div class="row">'+link(back,old?'回纪念册':'回港')+review+'</div>',pic)
  }
  function rewards(p,slot=-1){
    entry=p
    const g=p.group,a=p.award,own=fitted(g),look=decoration()
    to=slot
    const back=history?'xpHistory':home()
    const worn=own?.start===p.start&&(!g||slot===own?.slot)
    const can=g?slot>=0:a.mask
    const gallery={photos:a.mask,v:p.v}
    if(g&&slot>=0)look.buddy=slot
    if(!g)Object.assign(look,{mask:a.mask,complete:a.complete,v:new Date(p.start+28800000).getUTCMonth()%4})
    const jump=g?'xpPet-':'xpFlag-'
    const choices=p.best.map((r,i)=>{
      const k=g?pet(i,38):icon('xpPart_'+i,33)
      if(history&&!r)return ''
      const body=k+(g?visitors[i]:flags[i])+(r?mark():'')
      return btn(r?(g?'xpModel-':'xpPhoto-')+i:jump+i,body,'shortcut'+(r?selected(i,slot):' xpDim'))
    }).join('')
    const caption=g?(slot>=0?visitors[slot]+' · '+deeds[slot]:a.complete?'星野纪念画':'伙伴留影'):
      (a.complete?'十二星 · 星海帆':'四港船饰')
    const equip=can?btn('xpWear',worn?'取下':g?'一起上船':'装上船','go'):''
    page('Collection',title(caption,back)+panel+small(periodName(p)+(p.trial?' · 试航':''))+
      `<div class="${g?'xpTri':'pair'}">${choices}</div>`+equip+
      (g&&slot>=0?pair(btn('xpRewards','回合影')+btn('xpPhoto-'+slot,'看立功')):'')+
      (!history?link('xpAlbum-0','往期纪念册'):''),
      g&&slot<0?gallery:look)
  }
  const scoreStrip=(n,k)=>rail((n===0?icon('raceStar_1',20)+k[0]+'　'+badge(0,20)+k[1]+'　'+k[2]+' 面三星旗':
    n===1?paw(0,21)+k[0]+photo(20)+k[1]+icon('raceStar_1',18)+k[2]:icon('raceStar_1',20)+k[0])+
    '　'+Math.abs(k.at(-1))+' 手')
  const pages=(key,n,more)=>n||more?pair(btn(key+'-'+(n-1),'上一页','',n?'':'disabled')+
    btn(key+'-'+(n+1),'下一页','',more?'':'disabled')):''
  const titleRank=n=>n>1?visitors[n-2]+'榜':n?'伙伴总榜':'四港月榜'
  function podium(r,p,n){
    tab=n;leader=r;view=p
    const live=p.start===current().start,go=live?home():'xpHistory'
    const mine=merit(n,p.best,p.cert)
    const head=title(titleRank(n),go)+small(periodName(p)+(live?'':' · 当前展示名单'))
    const nav=group?`<div class="xpTabs">${[1,2,3,4].map(k=>btn('xpTab-'+k,
      k===1?'总榜':pet(k-2,35),selected(k,n),`aria-label="${titleRank(k)}"`)).join('')}</div>`:''
    const hide=live&&(n?d.wild:d.month)?link('xpHide','隐藏我的'+(group?'伙伴榜':'月榜')+'成绩'):''
    const mineOnly=scoreStrip(n,mine)+(!p.public?small('仅自己可见'):'')
    if(r.hidden){
      const why=r.review?'成绩复核中':r.trial?'试航 · 只记个人成绩':'满 10 艘公开达标船开榜'
      return page('Board',head+nav+rail(icon('raceCup',55))+small(why)+rail('我的成绩')+mineOnly+
        btn(live&&n>1?'xpPet-'+(n-2):go,live?'继续挑战':'回纪念册','go')+hide)
    }
    const gap=r.gap,labels=unit[Math.min(n,2)]
    const goal=gap?(gap.at===labels.length-1?'少用 ':'再拿 ')+gap.by+' '+labels[gap.at]:''
    const row=x=>`<div class="xpStanding ${x.me?'xpMine':''}"><div class="row"><b>${x.tied>1?'并列 ':''}${x.rank}</b>${plain(x.alias)}${x.me?' · 我':''}</div>${scoreStrip(n,x.key)}${x.tied>1?small(x.tied+' 艘同名次'):''}</div>`
    page('Board',head+nav+pair(btn('xpTop','前列',r.page>=0?'go':'')+btn('xpNear','附近',r.page<0?'go':'',r.me?'':'disabled'))+
      (r.reset?small('榜单已刷新'):'')+
      (r.me?rail('第 '+r.me.rank+' 名　'+goal)+(r.rows.some(x=>x.me)?'':row(r.me)):mineOnly)+
      r.rows.map(row).join('')+(r.page>=0?pages('xpPage',r.page,r.page+1<r.pages):'')+hide)
  }
  async function board(n,p=current(),num=-1,version=''){
    const r=await ask('board',{start:p.start,tab:n,page:num,version})
    podium(r,p,n)
  }
  async function validate(still){
    const old=leader
    const r=await ask('board',{start:view.start,tab,page:old.page??-1,version:old.version||''})
    if(still()&&leader===old&&(old.version!==r.version||old.hidden!==r.hidden||old.review!==r.review))
      page('Update',title('成绩有变化',home())+btn('xpBoard-'+tab,'刷新榜单','go'))
  }
  async function album(n){
    history=null
    const h=await ask('album',{group,page:n}),p=current()
    const heading=title(group?'星野纪念册':'四港纪念册',home())
    const list=h.items.map(x=>btn('xpPast-'+x.start,'<span>'+periodName(x)+(x.trial?' · 试航':'')+
      scoreStrip(group,merit(group,x.best,x.cert))+'</span>'+icon('arrow',19))).join('')
    page('Album',heading+(p.latest?btn('xpLast','上一局 · '+tripName(p.latest.kind,p.latest.slot),'go'):'')+
      (group&&d.arrival?btn('xpArrival','最近足迹 · '+visitors[d.arrival.slot]):'')+
      (list||small('等你来点亮'))+pages('xpAlbum',n,h.more))
  }
  function record(p){
    history=p
    const ranks=Object.entries(p.final).map(([k,n])=>rail((n<=10?icon('raceCup',22):'')+titleRank(+k)+' 第 '+n+' 名')).join('')
    page('History',title(periodName(p),'xpAlbum-0')+ranks+
      p.best.map((r,i)=>r?btn('xpRecord-'+i,(group?pet(i):badge(i))+trophy(r)):'').join('')+
      (p.award.mask?btn('xpMuseum',group?'纪念画':'试穿船饰','go'):'')+
      (p.latest?link('xpRecent','最近战报'):'')+btn('xpHistoric',titleRank(group)))
  }
  async function start(id,practice){
    const k=Math.floor(id/10),i=id%10,p=d.periods[+!!k]
    if(practice)return begin({kind:k,slot:i,v:k===1?0:p.v,line:''},true)
    const r=await load('start',{kind:k,slot:i,start:k===1?0:p.start})
    begin(r)
  }
  function confirmQuit(restart){
    page('Quit',title(restart?'重新挑战？':'放弃这局？','xpReturn')+
      btn('xpReturn','接着打','go')+link(restart?'xpAgain':'xpEnd',restart?'从头再来':'确认放弃'))
  }
  async function dispatch(k,i){
    switch(k){
      case 'xpSea':return sea(i)
      case 'xpFlag':return flag(i)
      case 'xpPet':return companion(i)
      case 'xpPlay':return start(i,false)
      case 'xpFree':return start(i,true)
      case 'xpDemo':{
        const kind=Math.floor(i/10),slot=i%10,v=current().v
        const demo=rehearsal(kind,slot,v)
        return begin({kind,slot,v,line:demo.line,demo:true,first:demo.hero},true)
      }
      case 'xpLive':
        await load()
        if(!d.active)return lobby()
        if(d.active.kind!==1&&d.periods[+!!d.active.kind].phase==='review')
          return page('Hold',title('复核中',home())+btn('xpFree-'+dateCode(d.active.kind,d.active.slot),'先练一局','go'))
        return begin(d.active)
      case 'xpHero':hero=i;impact=null;return fight()
      case 'xpLane':
        if(lane===i)return performance.now()-aimAt>200?fire():undefined
        lane=i;impact=null;aimAt=performance.now();return fight()
      case 'xpFire':return fire()
      case 'xpHint':return hint()
      case 'xpLegend':return guide()
      case 'xpReturn':return fight()
      case 'xpQuit':return confirmQuit(false)
      case 'xpRestart':return ship.practice?start(dateCode(ship.kind,ship.slot),true):confirmQuit(true)
      case 'xpEnd':
      case 'xpAgain':
        await load('quit',{run:ship.id,step:ship.line.length})
        return k==='xpAgain'?start(dateCode(ship.kind,ship.slot),false):lobby()
      case 'xpHabitat':return habitat(i)
      case 'xpRepair':{
        const s=d.sites[to]
        await load('repair',{run:s.run,step:s.path.length,part:i})
        return habitat(to)
      }
      case 'xpRewards':return rewards(history||current())
      case 'xpModel':return rewards(entry,i)
      case 'xpPhoto':return result(entry.best[i],entry)
      case 'xpWear':{
        const own=fitted(group)
        const off=own?.start===entry.start&&(!group||own.slot===to)
        await load('wear',{group,start:off?0:entry.start,slot:group?to:0})
        return page('Worn',title(off?'已取下':'已装上船',home())+panel+btn(home(),'回港','go')+link('xpAlbum-0','纪念册'),decoration())
      }
      case 'xpMoment':return replay(video.kind===2&&video.moment?video.moment-1:0)
      case 'xpStep':return replay(i)
      case 'xpPrev':return replay(cursor-1)
      case 'xpNext':return cursor+1<video.line.length?replay(cursor+1):result(video,summary)
      case 'xpFork':return begin({kind:video.kind,slot:video.slot,v:video.v,line:video.line.slice(0,cursor)},true)
      case 'xpRepeat':return begin({kind:video.kind,slot:video.slot,v:video.v,line:''},true)
      case 'xpResult':return result(video,summary)
      case 'xpDiff':return contrast(i)
      case 'xpBest':return result(current().best[i],current())
      case 'xpLast':return result(current().latest,current())
      case 'xpArrival':return result(d.arrival,current())
      case 'xpReview':return page('Check',title('复核本局','xpResult')+['任务','星数','奖品'].map((x,n)=>btn('xpReason-'+n,'复查'+x)).join(''))
      case 'xpReason':{
        const r=await load('review',{run:video.id,reason:i})
        const p=video.kind===1?current():await ask('past',{group,start:summary.start})
        return result(r,p)
      }
      case 'xpBoard':await load();return board(i)
      case 'xpNear':return board(tab,view)
      case 'xpTop':return board(tab,view,0)
      case 'xpPage':return board(tab,view,i,leader.version)
      case 'xpTab':return board(i,view)
      case 'xpHide':return page('Hide',title('隐藏'+(group?'伙伴榜':'月榜')+'成绩？','xpBack')+
        small(group?'伙伴总榜和三个单宠榜一起隐藏。':'保留自己的战绩和船饰。')+btn('xpPrivate','只给我看','go'))
      case 'xpBack':return board(tab,view)
      case 'xpPrivate':await load('hide',{group});return board(tab)
      case 'xpAlbum':await load();return album(i)
      case 'xpPast':return record(await ask('past',{group,start:i}))
      case 'xpHistory':return record(history)
      case 'xpRecord':return result(history.best[i],history)
      case 'xpRecent':return result(history.latest,history)
      case 'xpMuseum':return rewards(history)
      case 'xpHistoric':return board(group,history)
    }
  }
  async function run(k,i){
    try{await dispatch(k,i)}catch(e){
      if(!errorText[e.message])throw e
      page('Stale',title(errorText[e.message])+btn(home(),'刷新航程','go')+link('home','回到我的船'))
    }
  }
  return {run,validate}
}
