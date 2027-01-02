import {acknowledge,allSlots,cacheShell,decode,editSlot,ensure,forgetPass,journal,nonce,needsAttention,offlinePass,oldShips,readSlot,rememberPass,stamp} from './depot.js'
import {devices} from '../domain/identity.mjs'

export const messages={
  HELD:'另一台还在玩，请先接船。',CHANGED:'进度刚更新，请重新打开航程。',GONE:'这段云档已移除。',CAPACITY:'五个位置已满。本机进度还在，可先导出。',
  BAD_SAVE:'备份已损坏或不兼容，原件还在。',FORMAT:'请选择全册版的冒险备份。',SIZE:'备份不能超过 12 MB。',
  STORAGE:'本机保存失败，请检查可用空间。',UPGRADE:'请重新打开新版游戏。',DISABLED:'家长已关闭云存档。',BAD_MOVE:'进度要核对，先保留两份。'
}
const looks={F01:5,F02:3,F03:6,F04:4}
export function fleet({show,session,alive,tools,embark,lock,restart,post,paint,ui}){
  const {recovery,title,btn,link,hero,icon,small,plain,list,time,submit,form,password,row,deviceType,practice}=ui
  const id=()=>session().ship.id
  let rows=[],drafts=[],locals=[],book=[],pending,choice,source,plan,journey,permit,who,proof,lease,selected
  let shell,ended=false,lastBeat=0,disconnected=false,verifying=false
  const available=()=>alive()&&!ended
  const api=async(op,data={})=>{
    ensure(available()&&!session().cold,'OFFLINE')
    const tag=session().tag
    const r=await post(op,tag,{catalog:tools.catalog(),...data},true)
    ensure(available()&&tag===session().tag,'STALE')
    return r
  }
  const passage=(s,short=false)=>{
    const next=s.phase==='question'?'等你答题':s.screen==='finish'?'已通关':s.screen==='fight'?
      ({invite:'邀请伙伴',won:'领奖',lost:'再挑战'}[s.phase]||'继续战斗'):
      ({starter:'选伙伴',map:'选关',story:'听故事',crew:'看伙伴',shop:'逛商店',evolved:'看进化'}[s.screen]||'出发')
    return plain((short?'':'已过 '+s.done+' 关 · ')+s.node+'  '+next)
  }
  const card=(s,label,key,note='',device)=>{
    const pic=device!=null?icon('device'+device,46):!s.lead?icon('mark2',46):icon('pet'+(looks[s.lead]??(session().ship?.icon||0)),46)
    const html=pic+`<span class="grow"><b>${plain(label)}${s.pet?' · '+plain(s.pet):''}</b><small>${passage(s)}</small>${note?'<small>'+plain(note)+'</small>':''}</span>`
    return key?btn(key,html+icon('arrow',22),'ship'):`<div class="desc">${html}</div>`
  }
  const detail=r=>devices[r.device]+' · '+time(r.at)
  const route=s=>`<div class="route" aria-label="四岛已过 ${s.done} 站">${[0,1,2,3].map(i=>{
    const n=Math.max(0,Math.min(6,s.done-i*6))
    return `<span class="${n===6?'lit':''}">${icon(n===6?'mark1':'mark5',31)}<i><em style="width:${n/6*100}%"></em></i></span>`
  }).join('')}</div>`
  const download=(body,name)=>tools.files.download(body,'灯塔队-'+name+'-'+Date.now()+'.json')
  const family=()=>`<div class="row">${link('login','家长管理')}${link('leave','退出登录')}</div>`
  function oldSource(){
    try{
      if(localStorage.getItem('harbor-ship-'+id()+'/voyage-mode'))return 'seaOld'
      if(localStorage.getItem('harbor-voyage-mode'))return 'seaGuest'
    }catch{}
    return ''
  }
  const imports=()=>oldSource()?`<div class="pair">${btn(oldSource(),'找回旧进度')}${btn('seaFile','导入备份')}</div>`:btn('seaFile','导入备份')
  const active=()=>drafts.filter(needsAttention)
  const saved=d=>decode(tools,d)
  function intact(d){
    try{saved(d);return true}catch{return false}
  }
  const localCard=d=>intact(d)?card(tools.logbook(saved(d)),'这台设备',null,d.pending.length+' 步待保存',deviceType()):
    row('本机副本无法读取','保留原件，可下载','device'+deviceType())
  function banner(text,value){
    let el=document.getElementById('tideflash')
    if(!el){
      el=document.createElement('span')
      el.id='tideflash';el.setAttribute('role','status')
      document.body.append(el)
    }
    if(el.dataset.state===value)return
    el.dataset.state=value
    el.innerHTML=icon(value==='local'?'device'+deviceType():value==='sending'?'upload':'cloud',20)+text
    paint(el)
  }
  function report(stage){
    if(!available())return
    banner(({local:'存本机',sending:'保存中',synced:'已上云'})[stage],stage)
  }
  function invalidate(key){
    if(!available())return
    if(key==='GONE'||key==='STALE'||key==='DENIED'||key==='DISABLED')forgetPass()
    if(key==='BAD_MOVE'||key==='BAD_SAVE'){
      try{localStorage.setItem('mist-hold-'+id()+'-'+selected,'1')}catch{}
    }
    if(key==='STALE_WRITER')lock('另一页已接船')
    else restart()
  }
  const localPermit=()=>{
    const pass=offlinePass()
    return !!(session().remember&&pass?.ship.id===id()&&pass.slot===selected)
  }
  function lost(){
    if(!available())return
    if(!localPermit())return lock('暂时连不上')
    disconnected=true
    verifying=false
    journey?.offline()
  }
  async function launch(r,d,claim){
    const player=session()
    selected=r.id
    journey=await journal({session:player,id:r.id,expected:d,claim,tools,api,allowed:available,changed:invalidate,disconnect:lost,report})
    if(!available())return
    if(player.remember){
      rememberPass(player,r.id)
      if(!player.cold)shell??=cacheShell()
    }
    embark(journey)
    if(!claim){disconnected=true;report('local')}
    else {report(d?.pending.length?'sending':'synced');void journey.sync()}
    setInterval(()=>{
      if(!available()||document.hidden)return
      if(Date.now()-lastBeat>=20000&&!journey.away){lastBeat=Date.now();void journey.sync()}
      if(!verifying&&journey.away&&!localPermit())lock('请联网再登船')
    },2000)
  }
  async function refresh(){
    const res=await api('list')
    permit=res.permit
    rows=res.slots
    const pass=offlinePass()
    if(pass?.ship.id===id()&&!rows.some(r=>r.id===pass.slot))forgetPass()
    drafts=await allSlots(id())
    for(const d of active()){
      if(!rows.some(r=>r.id===d.id))continue
      if(!intact(d))continue
      const ack=await acknowledge(id(),d,api,available)
      if(ack!==d)drafts[drafts.indexOf(d)]=ack
    }
    choice=rows.find(r=>r.id===res.focus)||rows[0]
  }
  function held(d){
    try{return !!localStorage.getItem('mist-hold-'+id()+'-'+d.id)}catch{return false}
  }
  const diverged=(r,d)=>needsAttention(d)&&(!intact(d)||held(d)||!r||d.rev!==r.rev||d.term!==r.term)
  let requested
  const destination=()=>'mist-return-'+session().tag
  function startOver(r){
    if(active().length)return show('syncFirst',title('原进度还没传完','seaHome')+
      localCard(active()[0])+btn('seaPlay-'+rows.indexOf(r),'接着玩并同步','go')+link('seaMap','我的进度'))
    if(r.busy)return show('busySlot',title('另一台设备在玩')+card(r.summary,'原进度保留')+
      btn('seaPlay-'+rows.indexOf(r),'接到这里继续','go')+link('seaHome','返回'))
    if(rows.length>=5)return show('full',title('五个位置已满')+card(r.summary,'原进度已保留')+
      btn('seaMap','查看和备份','go')+btn('tryFull','直接试玩 · 不保存')+btn('login','家长管理')+link('seaHome','返回'))
    requested={slot:r.id,base:r.rev,term:r.term,permit,rid:nonce()}
    show('branch',title('从头开始？')+card(r.summary,'原进度保留')+
      `<div class="desc fresh-party"><span>${[5,3,6].map(i=>icon('pet'+i,36)).join('')}</span><span class="grow"><b>新的冒险</b><small>第一岛 · 重新选伙伴</small></span></div>`+btn('seaBranch','从头开始','go')+link('seaHome','取消'))
  }
  async function lobby(){
    if(session().cold){
      const d=await readSlot(id(),session().slot)
      if(!d||!intact(d))return show('cold',title('本机航程')+row('这台设备的进度需要检查','请联网查看','device'+deviceType())+
        btn('reload','重新连接','go')+link('seaExit','退出这台'))
      pending=d
      const s=tools.logbook(saved(d))
      return show('cold',title('本机航程')+hero(session().ship.icon,'离线 · '+s.node,session().ship.name)+route(s)+
        btn('seaCold',icon('play',23)+'继续冒险','go')+btn('reload','重新联网')+link('seaExit','退出这台'))
    }
    if(session().remember)shell??=cacheShell()
    await refresh()
    const d=active()[0],r=d?rows.find(x=>x.id===d.id):choice
    if(d&&diverged(r,d))return split(r,d)
    const s=d?tools.logbook(saved(d)):r?.summary
    const p=session().ship
    const label=s?passage(s,true):'第一岛 · 选伙伴'
    let intent=''
    try{intent=sessionStorage.getItem(destination());sessionStorage.removeItem(destination())}catch{}
    if(intent==='shelf')return shelf()
    if(intent==='practice')return practice()
    if(r&&!d&&!r.busy&&intent==='play/'+r.id&&r.id===choice?.id)return play(r)
    const primary=r?btn('seaPlay-'+rows.indexOf(r),icon('play',24)+(r.busy?'在这里接着玩':'继续游戏'),'go'):
      btn('seaStart',icon('play',24)+'开始游戏','go')
    const more=r?`<div class="pair">${btn('seaNew','从头开始')}${btn('seaMap',icon('cloud',22)+'我的进度')}</div>`:btn('seaMap',oldSource()?'找回旧进度':'导入备份')
    show('lobby',title('雾海灯塔队')+hero(s&&!s.lead?'Empty':looks[s?.lead]??p.icon,label,s?.pet||p.name)+(s?route(s):'')+
      primary+more+(d?small('本机有 '+d.pending.length+' 步待同步'):'')+recovery()+family())
  }
  function shelf(){
    show('shelf',title('我的进度','seaHome')+list(rows.map((r,i)=>card(r.summary,
      r.id===choice?.id?'在玩':'进度 '+(i+1),'seaRow-'+i,detail(r))))+
      (active().length?btn('seaPending','待同步 · '+active().length):'')+
      imports()+family())
  }
  const guarded=(r,fn)=>{
    const d=active().find(d=>d.id===r.id)
    if(d)return split(r,d)
    return fn()
  }
  function detailPage(r){
    plan=r
    show('slot',title('这段航程','seaMap')+card(r.summary,r.busy?'另一台在玩':'云端',null,detail(r))+route(r.summary)+
      btn('seaPlay-'+rows.indexOf(r),'接着玩','go')+btn('seaHistory','回到以前')+btn('seaExport','下载备份'))
  }
  async function play(r,take=false){
    const d=await readSlot(id(),r.id)
    if(diverged(r,d))return split(r,d)
    if(r.busy&&!take){
      lease=r
      const device=(n,here)=>`<div>${icon('device'+n,60)}<small>${here?'这台':'那台'}${devices[n]}</small></div>`
      return show('take',title('接过这艘船？','seaHome')+card(r.summary,'另一台在玩',null,time(r.at))+
        `<div class="handoff">${device(r.playingOn,false)}<span>➜</span>${device(deviceType(),true)}</div>`+
        btn('seaTake','在这里接着玩','go')+link('seaHome','先不接'))
    }
    const claim=await api('open',{slot:r.id,base:r.rev,term:r.term,take})
    await launch(r,d,claim)
  }
  function split(r,d){
    pending=d
    const full=rows.length>=5
    const broken=!intact(d),canFork=!broken&&r&&!full
    show('conflict',title(broken?'请检查副本':r?'两段冒险':'本机还有一份')+localCard(d)+
      (r?card(r.summary,'云端',null,detail(r),r.device):'')+
      (broken?'':canFork?btn('seaBoth',icon('mark2',29)+'两份都留','go'):small(r?'五个位置已满。本机进度已保留。':'这段云档已移除。'))+
      btn('seaSave',broken?'下载原件':'下载本机备份')+
      `<div class="pair">${btn('seaMap','其他航程')}${btn('seaDiscard','移除本机副本')}</div>`+family())
  }
  async function clearPending(){
    await editSlot(id(),pending.id,d=>{
      ensure(available()&&stamp(d)===stamp(pending))
      return null
    })
    try{localStorage.removeItem('mist-hold-'+id()+'-'+pending.id)}catch{}
    if(offlinePass()?.slot===pending.id)forgetPass()
  }
  async function both(){
    const r=await api('add',{permit,body:tools.archive(saved(pending)),rid:pending.fork,from:pending.id})
    const old=pending.id
    await clearPending()
    await refresh()
    const cards=[r.slot,old].map((x,n)=>{
      const i=rows.findIndex(q=>q.id===x)
      return i<0?'':card(rows[i].summary,n?'原云档':'本机续玩','seaPlay-'+i,detail(rows[i]),rows[i].device)
    })
    show('pick',title('两份都在','seaMap')+list(cards)+small('选一艘，接着玩。'))
  }
  function preview(g,name){
    source={body:tools.archive(g),rid:nonce()}
    const p=session().ship
    show('preview',title('带上这段冒险？','seaMap')+card(tools.logbook(g),name)+
      row(p.name,choice?'另存一份，原航程保留':'第一段云航程','pet'+p.icon)+
      (choice?card(choice.summary,'原云档'):'')+
      (rows.length<5?btn('seaImport','带上船','go'):small('五个位置已满'))+link('seaMap','取消'))
  }
  async function add(game){
    const result=await api('add',{permit,from:'',...game})
    await refresh()
    const r=rows.find(q=>q.id===result.slot)
    ensure(r)
    await play(r)
  }
  async function history(){
    book=(await api('history',{slot:plan.id})).versions
    show('history',title('以前的航程','seaMap')+list(book.map((r,i)=>card(r.summary,i?'存档 '+r.rev:'现在','seaRev-'+i,detail(r)))))
  }
  async function old(key){
    locals=await oldShips(key==='seaGuest'?'':id(),tools)
    show('old',title(key==='seaGuest'?'本机访客':'本机冒险','seaMap')+
      (locals.length?list(locals.map((r,i)=>card(tools.logbook(r.game),r.copy?'副本 '+r.copy:r.source,'seaPick-'+i,r.game.day))):small('这里还没有冒险'))+
      (key==='seaGuest'?'':btn('seaGuest','从本机访客挑选'))+btn('seaFile','导入备份文件'))
  }
  function admin(p,res){
    who=p
    rows=res.slots
    show('cloudManage',title('云存档','edit-'+p.id)+row(p.name,p.cloud?'已开启 · '+rows.length+'/5':'已关闭','pet'+p.icon)+
      small('保存冒险和学习记录。关闭后保留云档，重新开启才能继续。')+
      btn('toggleCloud',p.cloud?'关闭同步':'同意并开启',p.cloud?'':'go')+
      list(rows.map((r,i)=>card(r.summary,'航程 '+(i+1),'wipeSlot-'+i,detail(r)))))
  }
  function deletion(i){
    plan=rows[i]
    show('deleteSlot',title('删除云档？','cloudManage')+card(plan.summary,who.name,null,detail(plan))+
      form('removeSlot',password(false,'家长密码')+`<label class="check"><input name="confirm" type="checkbox" required>同时删除云端历史，无法恢复</label>`+submit('确认删除云档')))
  }
  async function act(k,i){
    if(k==='seaHome')return lobby()
    if(k==='seaMap'){await refresh();return shelf()}
    if(k==='seaExit'){forgetPass();return lock('本机已锁定')}
    if(k==='seaCold'){
      const pass=offlinePass()
      ensure(pass?.ship.id===id()&&pass.slot===session().slot&&pending?.id===pass.slot,'STALE')
      // The card describes the version we showed. journal() compares it
      // again inside the transaction that takes ownership.
      return launch({id:pass.slot},pending)
    }
    if(k==='seaNew'&&choice)return startOver(choice)
    if(k==='seaBranch'&&requested){
      const result=await api('branch',requested)
      requested=undefined
      await refresh()
      const r=rows.find(x=>x.id===result.slot)
      ensure(r)
      return play(r)
    }
    if(k==='seaStart')return add({rid:nonce(),body:tools.archive(tools.fresh('island'))})
    if(k==='seaPlay')return play(rows[i])
    if(k==='seaTake')return play(lease,true)
    if(k==='seaRow')return detailPage(rows[i])
    if(k==='seaExport'||k==='seaExportOld'){
      const rev=k==='seaExport'?plan.rev:proof.rev
      return download((await api('read',{slot:plan.id,rev})).body,'云档-'+rev)
    }
    if(k==='seaHistory')return guarded(plan,history)
    if(k==='seaRev'){
      proof=book[i]
      return show('past',title('回到这里？','seaHistory')+card(proof.summary,'选中',null,detail(proof))+
        (proof.rev===plan.rev?'':card(plan.summary,'现在 · 会保留')+btn('seaRestore','回到这里','go'))+
        btn('seaExportOld','下载这份备份'))
    }
    if(k==='seaRestore')return guarded(plan,async()=>{
      await api('restore',{slot:plan.id,rev:proof.rev,base:plan.rev,term:plan.term,rid:nonce()})
      return lobby()
    })
    if(k==='seaOld'||k==='seaGuest')return old(k)
    if(k==='seaFile'){
      const raw=await tools.files.choose()
      if(raw){
        let game
        try{game=tools.inspect(raw)}catch{throw Error('BAD_SAVE')}
        preview(game,'备份文件')
      }
      return
    }
    if(k==='seaPick')return preview(locals[i].game,locals[i].source)
    if(k==='seaImport')return add(source)
    if(k==='seaPending')return split(rows.find(r=>r.id===active()[0].id),active()[0])
    if(k==='seaBoth')return both()
    if(k==='seaSave'){
      if(!intact(pending))return download(JSON.stringify({kind:'mist-damaged',catalog:pending.catalog,
        mode:pending.mode,save:pending.save,record:pending.damaged?pending.raw:pending}),'本机损坏副本')
      return download(tools.archive(saved(pending)),'本机待上传')
    }
    if(k==='seaDiscard')return show('clear',title('移除本机进度？','seaHome')+localCard(pending)+
      btn('seaSave','下载备份')+btn('seaHome','先保留','go')+link('seaClear','确认放弃未上传的进度'))
    if(k==='seaClear'){await clearPending();return lobby()}
  }
  // Keep the original panel and any half-entered answer until confirmation succeeds.
  async function branch(){
    if(!journey||!available()||journey.away||session().cold)return '联网后再开，原进度还在'
    try{
      await journey.sync()
      if(!available()||journey.away)return '等云朵打勾后再试'
      if(!permit)await refresh()
      const d=await readSlot(id(),selected)
      if(!d||needsAttention(d))return '等云朵打勾后再试'
      if(!requested||requested.slot!==selected||requested.base!==d.rev||requested.term!==d.term)
        requested={slot:selected,base:d.rev,term:d.term,permit,rid:nonce()}
      const result=await api('branch',requested)
      try{sessionStorage.setItem(destination(),'play/'+result.slot)}catch{}
      await journey.leave().catch(()=>{})
      ended=true
      restart()
      return ''
    }catch(e){
      if(e.message==='CAPACITY')return '位置已满，回首页管理进度'
      if(e.message==='OFFLINE'||e.message==='SERVICE')return '还没确认，请回首页核对'
      return '进度有变化，请回首页核对'
    }
  }
  return {lobby,act,admin,deletion,branch,get target(){return plan},
    get running(){return !!journey},
    canStay(){
      if(!journey||!localPermit())return false
      lost()
      return true
    },
    pause(){if(journey){verifying=true;journey.pause()}},
    async verify(r){
      if(!journey)return
      if(!r.ship?.cloud||r.ship.id!==id())return invalidate('DISABLED')
      rememberPass(r,selected)
      if(disconnected||journey.away){disconnected=false;await journey.resume()}
      if(!journey.away)verifying=false
    },
    leave:async target=>{
      try{
        if(journey)await journey.leave()
        if(target==='shelf'||target==='practice')sessionStorage.setItem(destination(),target)
      }catch{/* A failed handoff must always return to the saved list. */}
      ended=true
      restart()
    }}
}
