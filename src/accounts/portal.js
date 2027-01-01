import "../platform/compat.ts"
import {boarding} from '../platform/sketch.ts'
import {ports} from './ports.js'
import {league} from './league.js'
import {expeditionIcon} from './portArt.js'
import {periodAt,fleetRule} from '../domain/starfleet.ts'
import {weekOf,course,weekMs} from '../domain/regatta.ts'
import {paintLeague} from './raceArt.js'
import {fleet,messages} from './fleet.js'
import {cacheShell,rememberPass,offlinePass,forgetPass} from './depot.js'
import QRCode from 'qrcode-generator'
import {Paint,gold,mint} from '../ui/paint.ts'
import {panel,artPart,tablet,keySkin} from '../ui/atelier.ts'
import {portrait} from '../ui/wildArt.ts'
import {address,shipName,passwordOK,portraits,devices,validKey,validId,maxShips} from '../domain/identity.mjs'

const pier=new URL('./',location.href)
const siteID=pier.pathname==='/'?pier.origin:pier.href
// A failed game script cannot show its own retry control.
window.addEventListener('error',e=>{
  if(e.target?.tagName!=='SCRIPT')return
  const el=document.getElementById('loading')
  window.dispatchEvent(new Event('mist-incomplete'))
  if(el){el.textContent='点这里重新靠岸';el.onclick=()=>location.reload()}
},true)
const plain=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')
const skin=n=>`<canvas aria-hidden="true" data-art="${n}" class="skin"></canvas>`
const icon=(k,n=36)=>`<canvas aria-hidden="true" data-art="${k}" class="art" style="width:${n}px;height:${n}px"></canvas>`
const btn=(key,title,style='',extra='')=>`<button type="button" data-act="${key}" class="${style}" ${extra}>${style.includes('link')||style==='add'?'':skin(style==='go'?'go':'blue')}${title}</button>`
const link=(key,title)=>btn(key,title,'link')
const submit=title=>`<button type="submit" class="go">${skin('go')}${title}</button>`
const small=s=>`<p class="fine center">${s}</p>`
const title=(s,back)=>`<div class="title">${back?btn(back,icon('back',25),'link','aria-label="返回"'):'<span></span>'}<h1>${s}</h1></div>`
const hero=(i,top,v)=>`<div class="hero">${skin('hero'+i)}<small>${top}</small><strong>${plain(v)}</strong></div>`
const portraitId=i=>'pet'+i
const deviceType=()=>matchMedia('(pointer:coarse)').matches?Math.min(innerWidth,innerHeight)>=660?2:1:0
const remember=`<label class="check"><input name="remember" type="checkbox">我的设备，记住这艘船 30 天</label>`
const email=`<label>家长邮箱<input required name="email" type="email" maxlength="254" autocomplete="username" placeholder="name@example.com" autocapitalize="none" spellcheck="false"></label>`
const password=(fresh=false,label='密码')=>`<label>${label}<input required type="password" name="${fresh?'newPass':'password'}" maxlength="256" autocomplete="${fresh?'new-password':'current-password'}" placeholder="${fresh?'至少 15 个字符，可以用长句':'输入密码'}"></label>`
const newPassword=()=>password(true,'设置密码')+`<label>再输一次<input required name="repeat" type="password" maxlength="256" autocomplete="new-password"></label>`
const form=(k,c)=>`<form data-form="${k}">${c}</form>`
const message={
  ...messages,
  EMAIL:'请填写完整的邮箱地址。',PASSWORD:'用 15 到 128 个字符，试试不易猜的长句。',DIFFERENT:'两次密码不同，请再核对一次。',CREDENTIAL:'邮箱或密码不对，请再试一次。',
  NAME:'船名用 1 到 8 个汉字、字母或数字。',NAME_USED:'这艘船已有名字相同的伙伴，换个名字吧。',FULL:'家里已经有五艘船了。',DEVICES:'授权已满，请先从设备页移除一台。',LAST:'至少保留一艘可以玩的船。',
  RECOVERY:'文件不匹配或已更换。请选择最近保存的找回文件。',FILE:'请先保存新的找回文件。',UNCHANGED:'请换一个不同的新密码。',EXPIRED:'这次请求已结束。请在新设备上重新发起。',
  RATE:'尝试过于频繁，请稍后重试。',BUSY:'港口有点忙，等一会儿再试。',STALE_DEVICE:'这台设备已经退出。请返回刷新。',DENIED:'这艘船暂时不能使用。',OFFLINE:'暂时连不上。重新连接后再试。',SERVICE:'保存未确认，请重新打开核对。'
}
const random=()=>Array.from(crypto.getRandomValues(new Uint8Array(32)),n=>n.toString(16).padStart(2,'0')).join('')
const fail=k=>{throw Error(k)}
async function post(op,tag,data={},cloud=false){
  const abort=new AbortController(),timer=setTimeout(()=>abort.abort(),12000)
  try{
    const res=await fetch(new URL('api/v1/'+(cloud==='honor'?'adventure':cloud?'cloud':'account'),pier),{method:'POST',credentials:'same-origin',cache:'no-store',headers:{'Content-Type':'application/json','X-Mist-Client':'45'},body:JSON.stringify({op,tag,...data}),signal:abort.signal})
    if(res.status>=500)fail('OFFLINE')
    const r=await res.json()
    if(!res.ok)fail(r.error||'SERVICE')
    return r
  }catch(e){if(e instanceof TypeError||abort.signal.aborted)fail('OFFLINE');throw e}
  finally{clearTimeout(timer)}
}

function paintCrew(root,images){
  for(const c of root.querySelectorAll('canvas[data-art]')){
    const w=c.clientWidth,h=c.clientHeight
    if(!w||!h)continue
    c.width=w*2;c.height=h*2
    const ctx=c.getContext('2d'),p=new Paint(ctx,images),x=w/2,y=h/2,k=c.dataset.art
    ctx.scale(2,2)
    const pet=(i,cx,cy,z)=>i<3?portrait(p,i+1,cx,cy,z):p.sprite(i-3,cx,cy+z*.48,z)
    if(k.startsWith('race'))paintLeague(p,k,w,h)
    else if(k.startsWith('xp'))expeditionIcon(p,k,w,h)
    else if(k==='panel')panel(p,0,0,w,h-4)
    else if(k==='go')keySkin(p,0,0,w,h-3,true)
    else if(k==='blue'||k==='picked')tablet(p,2,2,w-4,h-6,k==='picked'?'#9b5e24':'#185970','#092740',k==='picked'?gold:'#62a5b4',k==='picked')
    else if(k.startsWith('pet'))pet(+k.at(-1),x,y,w*.90)
    else if(k.startsWith('hero')){
      const z=Math.max(w/764,h/508)
      p.crop(images.night,2,2,764,508,(w-z*764)*.58,(h-z*508)*.46,z*764,z*508)
      const g=ctx.createLinearGradient(0,0,w,0)
      g.addColorStop(0,'#011f3bf5');g.addColorStop(.51,'#09244198');g.addColorStop(1,'#102a4210')
      ctx.fillStyle=g;ctx.fillRect(0,0,w,h)
      const size=Math.min(w*.435,h*.87)
      artPart(p,'boat',w*.735,h*.51,size)
      pet(+k.at(-1),w*.735+size*.17,h*.51+size*.14,size*.5)
      p.star(w*.87,h*.19,6,gold);p.star(w*.55,h*.6,5,mint)
    }else if(k.startsWith('mark')){
      const j=+k.at(-1)
      if(!j)artPart(p,'chest',x,y,w*.88)
      else artPart(p,['','star','boat','anchor','moon','tower'][j],x,y,w*(j===5?.32:j===3?.70:.86))
    }else if(k.startsWith('device')){
      const type=Number(k.at(-1)),t=type===0
      const a=w*(t?.92:type===1?.51:.73),b=h*(t?.62:.9)
      ctx.fillStyle=gold
      if(t){
        ctx.fillRect(.46*w,.64*h,.08*w,.22*h)
        ctx.fillRect(.30*w,.85*h,.4*w,.05*h)
      }
      const top=t?h*.11:(h-b)/2
      tablet(p,x-a/2,top,a,b,'#22677e','#0b304a',gold,false)
      artPart(p,'boat',x,top+b*.48,Math.min(a*.86,b*.88))
      ctx.fillStyle=mint
      ctx.fillRect(.44*w,top+b*.86,.12*w,h*.03)
    }else if(k==='cloud'||k==='upload'){
      ctx.fillStyle=c.closest('.go')?'#774113':mint
      ctx.beginPath();ctx.arc(.29*w,.58*h,.2*w,0,Math.PI*2);ctx.arc(.52*w,.43*h,.275*w,0,Math.PI*2);ctx.arc(.73*w,.58*h,.2*w,0,Math.PI*2)
      ctx.rect(.29*w,.47*h,.44*w,.31*h);ctx.fill()
      ctx.strokeStyle='#093853';ctx.lineWidth=w*.075
      ctx.beginPath();ctx.lineJoin='round';ctx.lineCap='round'
      if(k==='upload'){
        ctx.moveTo(x,h*.66);ctx.lineTo(x,h*.33)
        ctx.moveTo(w*.36,h*.48);ctx.lineTo(x,h*.33);ctx.lineTo(w*.64,h*.48)
      }else{ctx.moveTo(w*.34,h*.54);ctx.lineTo(w*.46,h*.65);ctx.lineTo(w*.66,h*.39)}
      ctx.stroke()
    }else p.icon(k==='arrow'?'go':k,x,y,w*.75,k==='arrow'?gold:k==='play'||c.closest('.go')?'#593005':mint)
  }
}

const stamp=r=>`<div class="hint">${[Math.floor(r.mark/6),r.mark%6].map(i=>icon('mark'+i,42)).join('')}<small>${devices[r.device]}</small></div>`
const shipCard=(s,key,note)=>btn(key,icon(portraitId(s.icon),53)+`<span class="grow"><b>${plain(s.name)}</b><small>${note}</small></span>`+icon('arrow',23),'ship')
const list=arr=>`<div class="list">${arr.join('')}</div>`
const row=(label,note,asset='shield')=>`<div class="desc">${icon(asset,38)}<span class="grow"><b>${plain(label)}</b><small>${note}</small></span></div>`
const faces=i=>`<div class="faces" role="group" aria-label="选船徽">${portraits.map((p,k)=>`<button type="button" data-act="face-${k}" aria-label="${p}" aria-pressed="${k===i}">${skin(i===k?'picked':'blue')}${icon(portraitId(k),40)}</button>`).join('')}</div>`
const nameField=s=>`<label>船名<input name="shipname" required autocomplete="off" value="${plain(s)}" placeholder="给船取个名字"></label>`
function rescue(downloaded){
  return btn('download',icon('lock',24)+'保存找回文件','go')+small('忘记密码时用。交给家长单独保管。')+
    `<label class="check"><input type="checkbox" name="safe" ${downloaded?'':'disabled'} required>我已保存这份文件</label>`
}
const mask=s=>s.slice(0,1)+'…@'+s.split('@')[1]
const shortId=id=>id.slice(-4).toUpperCase()
const time=n=>new Date(n).toLocaleString('zh-CN',{month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit'})
// After the service confirms removal, limit cleanup to this exact household snapshot.
async function forgetLocal(ids){
  const drop=name=>new Promise(done=>{
    let req
    try{req=indexedDB.deleteDatabase(name)}catch{return done(false)}
    req.onsuccess=()=>done(true)
    req.onerror=req.onblocked=()=>done(false)
    setTimeout(()=>done(false),3000)
  })
  const results=await Promise.all(ids.map(async id=>{
    if(!validId(id))return false
    const space='-ship-'+id
    let ok=true
    try{
      for(const k of Object.keys(localStorage))if(k.startsWith('harbor'+space+'/'))localStorage.removeItem(k)
    }catch{ok=false}
    const dbs=await Promise.all(['mist-harbor-demo-v1','mist-beacon-bridge-week-v1'].map(prefix=>drop(prefix+space)))
    return dbs.every(Boolean)&&ok
  }))
  return results.every(Boolean)
}
const activeShips=s=>s.ships.filter(p=>!p.off)
function gate(images,resolve,tools){
  const root=document.createElement('main'),wrap=document.getElementById('wrap')
  root.id='crew';root.style.setProperty('--port','url('+images.cove.src+')')
  wrap.style.display='none'
  document.body.append(root)
  let session={role:'guest',tag:''},screen='',selected=0,player,invitation,waiting,candidate,downloaded='',savedFor='',busy=false,playing=false,blocked=false
  let linkKey=location.hash.slice(1).startsWith('board=')?location.hash.slice(7):''
  if(!validKey(linkKey))linkKey=''
  if(location.hash)history.replaceState(null,'',location.pathname)
  window.addEventListener('hashchange',()=>{
    if(location.hash.startsWith('#board=')&&validKey(location.hash.slice(7)))location.reload()
  })
  const channel=typeof BroadcastChannel==='function'?new BroadcastChannel('mist-crew'):null
  const ask=async(op,data)=>{
    if(blocked)fail('STALE')
    const r=await post(op,session.tag,data)
    if(blocked)fail('STALE')
    return r
  }
  const find=q=>root.querySelector(q)
  const notify=(txt,good=false)=>{
    const el=find('.form-msg')
    if(!el)return
    el.classList.toggle('good',good)
    el.textContent=txt
    if(txt)el.scrollIntoView({block:'nearest'})
  }
  const paint=()=>paintCrew(root,images)
  window.addEventListener('resize',()=>requestAnimationFrame(paint))
  window.addEventListener('mist-paint',()=>{
    if(!playing&&!blocked){
      root.style.setProperty('--port','url('+images.cove.src+')')
      paint()
    }
  })
  function prepareFile(ready){
    const safe=find('[name=safe]')
    if(!safe)return
    if(!ready)downloaded=savedFor=''
    safe.disabled=!ready;safe.checked=false
    safe.closest('label').hidden=!ready
    find('button[type=submit]').hidden=!ready
    const download=find('[data-act=download]')
    download.classList.toggle('go',!ready)
    download.firstElementChild.dataset.art=ready?'blue':'go'
  }
  function show(key,body){
    if(blocked&&key!=='locked')return
    screen=key
    root.dataset.screen=key
    downloaded=savedFor=''
    root.innerHTML=`<section class="box">${skin('panel')}${body}<div class="form-msg" role="status"></div></section>`
    prepareFile(false)
    root.scrollTop=0
    paint()
  }
  function update(r){
    if(blocked)return
    const old=session.tag
    if(old!==r.tag){forgetPass();honors?.stop();honors=undefined}
    session=r
    if(old!==r.tag)channel?.postMessage({changed:true})
  }
  function restart(){
    blocked=true
    wrap.style.display='none'
    try{window.speechSynthesis?.cancel()}catch{}
    location.replace(location.pathname)
  }
  let honors
  function service(){
    const pid=session.ship?.id
    return honors??=tools.createHonors(images,pid?'-ship-'+pid:'',()=>session,post,()=>!blocked&&session.ship?.id===pid)
  }
  const permissions=p=>btn('adventureSettings',icon('raceCup',29)+'冒险榜 · '+(p.honors?p.exhibit?'公开成绩':'仅自己':'本机'),'','type="button"')
  // The optional practice rooms use local puzzles only. No account or score request per move.
  const practice={root,images,show,session:()=>session,alive:()=>!blocked&&!playing,ui:{title,plain,btn,link,small,icon},
    post:async(op,tag,data)=>{
      if(op!=='desk')throw Error('INVALID')
      const now=Date.now(),week=weekOf(now)
      if(data.rule===fleetRule)return {now,allowed:false,periods:[0,1].map(group=>{
        const p=periodAt(group,now)
        return {...p,group,v:p.index%4,best:Array(group?3:4).fill(null),cert:0}
      })}
      return {now,allowed:false,map:{...course(Math.floor(week/weekMs)),week}}
    }}
  const drills=league(practice),trips=ports(practice)
  const raceDoor=()=>'<div class="pair">'+btn('awHall',icon('raceCup',30)+(session.ship.honors?'全服冒险榜':'我的冒险榜'),'shortcut')+
    btn('practiceHall',icon('raceGear_0',29)+'练习场','shortcut')+'</div>'
  const sea=fleet({show,session:()=>session,alive:()=>!blocked,tools,embark,lock,restart,post,
    paint:el=>paintCrew(el,images),ui:{title,btn,link,hero,icon,small,plain,list,time,submit,form,password,row,deviceType,raceDoor}})
  async function embark(cloud){
    if(blocked)return
    if(!cloud){
      root.hidden=true
      wrap.style.display=''
      const loaded=await tools.ready
      if(blocked)return
      if(!loaded){
        root.hidden=false
        wrap.style.display='none'
        return lock('航程没载完')
      }
    }
    playing=true
    root.hidden=true
    root.replaceChildren()
    wrap.style.display=''
    const s=session.ship
    const leave=cloud?sea.leave:restart
    const honor=service()
    if(cloud)cloud.honor=honor
    // The guest's local voyage must survive a disconnected reload too.
    if(!s)void cacheShell()
    if(s&&!s.cloud&&session.remember&&!session.cold){rememberPass(session,null);void cacheShell()}
    resolve({space:s?'-ship-'+s.id:'',name:s?.name||'本机冒险',cloud,honor,leave,allowed:()=>!blocked&&playing})
  }
  async function welcome(){
    if(session.role==='player'||session.role==='admin'){
      root.hidden=true
      wrap.style.display=''
      const loaded=await tools.ready
      root.hidden=false
      wrap.style.display='none'
      if(blocked)return
      if(!loaded)return lock('航程没载完')
    }
    if(session.role==='player'){
      const s=session.ship
      let known=false
      try{known=!!localStorage.getItem('harbor-ship-'+s.id+'/voyage-mode')}catch{}
      service().connect()
      if(s.cloud)return sea.lobby()
      show('ready',title('我的船')+hero(s.icon,known?'本机进度':'本机新冒险',s.name)+
        btn('enter',icon('play',25)+(known?'继续冒险':'上船出发'),'go')+raceDoor()+
        `<div class="pair">${btn('login','家长换船')}${btn('leave','退出这台')}</div>`+
        small((session.remember?'已记住这艘船 · 进度只存本机':'共用设备 · 玩完请退出')+' · '+shortId(session.tag)))
    }else if(session.role==='admin'){
      show('ships',title('谁来掌舵？')+small(mask(session.email)+' · 这台 '+shortId(session.tag))+list(activeShips(session).map(p=>shipCard(p,'board-'+p.id,'上船玩')))+
        (session.ships.length<maxShips?btn('new','添加一艘船','add'):'')+
        `<div class="pair">${btn('manage','管理玩家')}${btn('devices','授权设备')}</div>`+
        `<div class="row">${link('security','账号安全')}${link('leave','退出登录')}</div>`)
    }else show('welcome',title('雾海灯塔队')+hero(0,'苔桥港','欢迎登船')+
      btn('guest',icon('play',25)+'本机冒险','go')+
      `<div class="pair">${btn('login',icon('cloud',24)+'邮箱登录')}${btn('request',location.protocol==='https:'?'家长扫码':'家长授权')}</div>`+
      link('register','第一次来？注册家庭')+(location.protocol==='https:'?small('换设备接着玩，用同一账号开启云存档。') : ''))
  }
  async function home(){
    if(!linkKey)return welcome()
    if(session.role!=='admin')return login()
    invitation=await ask('inspect',{link:linkKey})
    show('approval',title('给新设备选船','abandon')+stamp(invitation)+small('核对两枚图案，只把船交给认识的人。')+
      list(activeShips(session).map(p=>shipCard(p,'approve-'+p.id,invitation.remember?'记住 30 天':'本次玩')))+link('reject','拒绝这台设备'))
  }
  function login(){
    show('login',title(linkKey?'家长先登录':'邮箱登录',linkKey?'abandon':'home')+
      form('login',email+password()+submit('登录'))+
      `<div class="row">${session.role==='guest'?link('recover','忘记密码'):link('leave','退出当前船')}${session.role==='guest'?link('register','注册家庭'):''}</div>`)
  }
  function backupForm(mode){
    const signup=mode==='register',reset=mode==='recover',change=mode==='password'
    const name=signup?'注册家庭':reset?'找回密码':change?'修改密码':'更换找回文件'
    selected=0
    const file=`<div class="file">${btn('read','选取原找回文件')}<input type="file" id="rescue" accept=".json,application/json" aria-label="原找回文件"></div>`
    show(mode,title(name,signup?'home':reset?'login':'security')+
      (signup&&location.protocol==='https:'?small('请家长用邮箱注册。云存档和上榜可分开选，找回文件请自己保管。'):'')+
      form(mode,(signup||reset?email:password(false,'当前密码'))+(reset?file:'')+
      (signup||reset||change?newPassword():'')+(signup?nameField('晴汐号')+faces(selected):'')+
      (!signup?small('完成后旧文件失效，所有设备重新登录。'):'')+
      rescue(false)+submit(signup?'注册并前往登录':reset?'重设密码':change?'确认修改':'确认更换')))
  }
  function manage(){
    show('manage',title('管理玩家','home')+list(session.ships.map(p=>shipCard(p,'edit-'+p.id,p.off?'已停用 · 可恢复':'改名、换船徽')))+
      (session.ships.length<maxShips?btn('new','添加玩家','go'):small('已满五位玩家')))
  }
  function edit(p){
    player=p
    selected=p?p.icon:portraits.findIndex((_,i)=>!session.ships.some(s=>s.icon===i))
    show('edit',title(p?'编辑这艘船':'添加玩家',p?'manage':'home')+
      form('save',faces(selected)+nameField(p?.name||'')+submit('保存'))+
      (p?btn('cloudManage',icon('cloud',24)+'云存档 · '+(p.cloud?'已开启':'关闭')):'')+
      (p&&!p.off?permissions(p):'')+
      (p?link(p.off?'restore':'archive',p.off?'恢复这艘船':'停用这艘船'):'')+
      (p?.off?btn('erase','永久删除这艘船','link warn'):''))
  }
  function security(){
    show('security',title('账号安全','home')+row(mask(session.email),'家长账号','lock')+btn('password','修改密码')+btn('rekey','重新生成找回文件')+
      btn('logoutAll','让所有设备退出','link warn')+btn('close','注销家庭','link warn'))
  }
  async function showDevices(){
    const r=await post('status','')
    if(session.tag!==r.tag)return restart()
    update(r)
    const rows=[...r.devices,...r.admins]
    show('devices',title('授权设备','home')+small('这台 · 家长管理 '+shortId(r.tag)+' · 到 '+time(r.until))+
      (rows.length?list(rows.map((d,i)=>{
        const ship=r.ships.find(p=>p.id===d.player)
        const label=ship?plain(ship.name):'家长管理'
        return `<div class="desc">${icon(ship?'pet'+ship.icon:'lock',36)}<span class="grow"><b>${label} · ${devices[d.device]}</b><small>${d.waiting?'等待上船':shortId(d.id)+' · '+(d.remember?'个人':ship?'共用':'管理')+' · '+time(d.seen)}<br>到 ${time(d.until)}</small></span>${link('remove-'+i,'撤销')}</div>`
      })):small('还没有授权其他设备'))+
      small(location.protocol==='https:'?'新设备点「家长扫码」，用家长手机扫图。':'新浏览器点「家长授权」，复制链接。')+
      form('paste',`<label>或粘贴新设备的登船链接<input required name="url" type="url" autocomplete="off" placeholder="登船链接"></label>`+submit('查看请求')))
  }
  function waitPage(){
    const url=pier.href+'#board='+waiting.link
    const qr=QRCode(0,'M')
    qr.addData(url);qr.make()
    const local=location.protocol!=='https:'
    show('waiting',title('请家长授权','cancel')+
      (local?small('本机测试 · 复制到本机另一个浏览器'):`<img class="qr" alt="用家长设备扫描" src="${qr.createDataURL(5,20)}">`)+
      stamp(waiting)+small('核对这两枚图案 · 两分钟内有效')+
      btn('copy','复制登船链接','go')+`<input aria-label="登船链接" readonly value="${plain(url)}">`+link('cancel','取消请求'))
  }

  function expired(){
    linkKey='';waiting=undefined
    show('expired',title('请求已结束')+small('请在新设备上再试一次。')+btn('home','返回','go'))
  }
  function showLoginAfterReset(){
    linkKey=''
    login()
    notify('已更新，请用当前密码重新登录。',true)
  }
  let permitBack='',selections
  async function act(key){
    const [k,value]=key.split('-')
    if(k==='awHall')return service().open()
    if(k==='practiceHall')return drills.run('rcHall')
    if(k.startsWith('rc'))return drills.run(k,Number(value))
    if(k.startsWith('xp'))return trips.run(k,Number(value))
    if(k==='adventureSettings'){
      const boarding=screen==='board'
      permitBack=(boarding?'board-':'edit-')+player.id
      if(boarding)selections={remember:find('[name=remember]').checked,cloud:find('[name=cloud]')?.checked}
      return show('honorPermission',title('冒险榜',permitBack)+
        row(player.name,'每艘船独立设置','pet'+player.icon)+
        form('adventurePermit',`<label class="check"><input type="checkbox" name="enabled" ${player.honors?'checked':''}>自动上传冒险成绩</label>`+
          small('记录通关、伙伴和解谜操作。不含题目、答案或姓名。')+
          `<label class="check"><input type="checkbox" name="visible" ${player.exhibit?'checked':''} ${player.honors?'':'disabled'}>用系统船名参加全服排名</label>`+
          small('关闭排名即可隐藏，个人船徽照常获得。')+submit('保存设置')))
    }
    if(k.startsWith('sea'))return sea.act(k,Number(value))
    if(k==='cloudManage'||k==='toggleCloud'){
      if(k==='toggleCloud'){
        update(await ask('consent',{player:player.id,enabled:!player.cloud}))
        player=session.ships.find(p=>p.id===player.id)
      }
      return sea.admin(player,await ask('cloudList',{player:player.id}))
    }
    if(k==='wipeSlot')return sea.deletion(+value)
    if(k==='home')return welcome()
    if(k==='enter'||k==='guest'){
      if(k==='enter'&&!session.cold)await ask('touch')
      return embark()
    }
    if(k==='login')return login()
    if(k==='register'||k==='recover'||k==='password'||k==='rekey')return backupForm(k)
    if(k==='security')return security()
    if(k==='manage')return manage()
    if(k==='devices')return showDevices()
    if(k==='new')return edit()
    if(k==='edit')return edit(session.ships.find(p=>p.id===value))
    if(k==='face'){
      selected=+value
      for(const el of root.querySelectorAll('.faces button')){
        const chosen=el.dataset.act===key
        el.setAttribute('aria-pressed',String(chosen))
        el.firstElementChild.dataset.art=chosen?'picked':'blue'
      }
      return paint()
    }
    if(k==='board'||k==='approve'){
      player=session.ships.find(p=>p.id===value)
      const own=k==='board'
      show(k,title(own?'在这里玩':'允许这台设备？',own?'home':'checkLink')+
        hero(player.icon,own?(player.cloud?'云存档':'我的冒险'):devices[invitation.device],player.name)+
        (own?form('select',(player.cloud?'':`<label class="check"><input type="checkbox" name="cloud">开启云存档，含冒险和学习记录</label>`)+
          remember+permissions(player)+submit('上船出发')):stamp(invitation)+small(invitation.remember?'记住 30 天':'只授权这次会话')+btn('allow','确认授权','go'))+
        (own||player.cloud?small('个人设备记住这艘船后，断网可玩 24 小时。'):'')+
        (own?'':small(player.cloud?'已开启云存档':'只存这台设备。')))
      if(own&&selections){
        find('[name=remember]').checked=selections.remember
        if(find('[name=cloud]'))find('[name=cloud]').checked=!!selections.cloud
        selections=undefined
      }
      return
    }
    if(k==='leave')return show(k,title('退出这台设备？','home')+small('本机进度保留。')+btn('logout','确认退出','go'))
    if(k==='erase'||k==='close'){
      const all=k==='close'
      return show(k,title(all?'注销家庭？':'永久删除？',all?'security':'edit-'+player.id)+
        (all?row(mask(session.email),'全家 '+session.ships.length+' 艘船','lock'):row(player.name,'已停用','pet'+player.icon))+
        small('先备份。云端及本机进度都将删除，其他设备的本地副本仍在。')+
        form(k,password(false,'家长密码')+`<label class="check"><input type="checkbox" name="confirm" required>我知道无法恢复</label>`+submit(all?'确认注销家庭':'确认删除这艘船')))
    }
    if(k==='logoutAll')return show(k,title('退出全部设备','security')+form(k,password()+submit('全部退出')))
    if(k==='logout'){update(await ask(k));linkKey='';return welcome()}
    if(k==='archive')return show(k,title('停用这艘船？','edit-'+player.id)+
      row(player.name,'所有设备退出，本机进度保留。','pet'+player.icon)+btn('pauseShip','确认停用','go'))
    if(k==='pauseShip'||k==='restore'){
      update(await ask('archive',{player:player.id,off:k==='pauseShip'}))
      return manage()
    }
    if(k==='remove'){
      candidate=[...session.devices,...session.admins][+value]
      const who=session.ships.find(p=>p.id===candidate.player)
      return show('remove',title('撤销授权？','devices')+row(who?.name||'家长管理',devices[candidate.device]+' · '+shortId(candidate.id)+' 将退出',who?'pet'+who.icon:'lock')+
        btn('revoke','确认撤销','go'))
    }
    if(k==='revoke'){update(await ask('revoke',{deviceId:candidate.id}));return showDevices()}
    if(k==='request')return show('request',title('家长授权','home')+hero(1,'这台设备',devices[deviceType()])+
      form('request',remember+submit(location.protocol==='https:'?'请家长扫码':'生成登船链接'))+link('login','家长直接登录'))
    if(k==='checkLink')return home()
    if(k==='abandon'){linkKey='';return welcome()}
    if(k==='allow'||k==='reject'){
      const result=await ask(k==='allow'?'approve':'reject',{link:linkKey,...(k==='allow'?{player:player.id}:{})})
      linkKey=''
      update(result)
      welcome()
      return notify(k==='allow'?'已授权，新设备可以上船。':'已拒绝。',true)
    }
    if(k==='cancel'){
      const old=waiting
      waiting=undefined
      await ask('cancel',{link:old.link,claim:old.claim}).catch(()=>{})
      return welcome()
    }
    if(k==='copy'){
      const field=find('input[readonly]')
      field.select()
      try{await navigator.clipboard.writeText(field.value);notify('已复制，交给家长打开。',true)}
      catch{notify('请复制已选中的链接。',true)}
      return
    }
    if(k==='read')return find('#rescue').click()
    if(k==='download'){
      const f=find('form'),a=new FormData(f),em=session.email||address(a.get('email'))
      if(!em)fail('EMAIL')
      if(a.has('newPass')){
        if(!passwordOK(a.get('newPass'),em))fail('PASSWORD')
        if(a.get('newPass')!==a.get('repeat'))fail('DIFFERENT')
      }
      if(screen==='recover')await original(em)
      if(screen==='register'&&!shipName(a.get('shipname')))fail('NAME')
      const next=downloaded&&savedFor===em?downloaded:random(),file=new Blob([JSON.stringify({kind:'mist-recovery-1',site:siteID,email:em,key:next})],{type:'application/json'})
      const el=document.createElement('a')
      el.href=URL.createObjectURL(file)
      el.download='灯塔队-找回文件-'+Date.now()+'.json'
      root.append(el);el.click();el.remove()
      setTimeout(()=>URL.revokeObjectURL(el.href),15000)
      downloaded=next;savedFor=em
      prepareFile(true)
      find('[name=safe]').scrollIntoView({block:'center'})
    }
  }
  async function original(em){
    const file=find('#rescue').files[0]
    if(!file||file.size>2048)fail('RECOVERY')
    let content
    try{content=JSON.parse(await file.text())}catch{fail('RECOVERY')}
    if(content?.kind!=='mist-recovery-1'||content.site!==siteID||content.email!==em||!validKey(content.key))fail('RECOVERY')
    return content.key
  }
  async function submitForm(f){
    const fields=new FormData(f),kind=f.dataset.form
    const em=address(fields.get('email')),pass=fields.get('password'),fresh=fields.get('newPass')
    if(kind==='adventurePermit'){
      update(await ask(kind,{player:player.id,enabled:fields.has('enabled'),visible:fields.has('visible'),roster:session.roster}))
      return act(permitBack)
    }
    if(kind==='removeSlot'){
      update(await ask(kind,{player:player.id,slot:sea.target.id,base:sea.target.rev,password:pass,confirm:fields.has('confirm')}))
      return act('cloudManage')
    }
    if(kind==='login'){
      update(await ask('login',{device:deviceType(),email:em,password:pass}))
      return home()
    }
    if(kind==='save'){
      const name=shipName(fields.get('shipname'))
      if(!name)fail('NAME')
      update(await ask(player?'edit':'add',{name,icon:selected,...(player?{player:player.id}:{})}))
      return welcome()
    }
    if(kind==='erase'||kind==='close'){
      const all=kind==='close'
      const ids=all?session.ships.map(p=>p.id):[player.id]
      const r=await ask(kind,{password:pass,roster:session.roster,confirm:fields.has('confirm'),...(all?{}:{player:player.id})})
      update(r)
      const ok=await forgetLocal(ids)
      player=undefined
      welcome()
      return notify((all?'家庭已注销。':'玩家已删除。')+(ok?'':'本机清理未确认，请关闭其他游戏页。'),ok)
    }
    if(kind==='logoutAll'){
      update(await ask(kind,{password:pass}));return welcome()
    }
    if(kind==='select'||kind==='request'){
      const params={device:deviceType(),remember:fields.has('remember')}
      if(kind==='select'){
        if(!player.cloud&&fields.has('cloud'))update(await ask('consent',{player:player.id,enabled:true}))
        update(await ask('select',{player:player.id,...params}))
        return session.ship.cloud||session.ship.honors?welcome():embark()
      }
      waiting=await ask('pair',params)
      return waitPage()
    }
    if(kind==='paste'){
      const url=new URL(fields.get('url'))
      if(url.href!==pier.href+url.hash||!url.hash.startsWith('#board=')||!validKey(url.hash.slice(7)))fail('EXPIRED')
      linkKey=url.hash.slice(7)
      return home()
    }
    if(fresh!==null&&fresh!==fields.get('repeat'))fail('DIFFERENT')
    if(!downloaded||!fields.get('safe')||savedFor!==(session.email||em))fail('FILE')
    if(kind==='register'){
      await ask('register',{name:fields.get('shipname'),icon:selected,email:em,password:fresh,recovery:downloaded})
      login()
      find('[name=email]').value=em
      notify('请登录。已有家庭的密码和找回文件保持不变。',true)
      return
    }
    if(kind==='recover')update(await ask('reset',{email:em,password:fresh,recovery:await original(em),next:downloaded}))
    else update(await ask(kind,{password:pass,next:downloaded,...(kind==='password'?{replacement:fresh}:{})}))
    showLoginAfterReset()
  }
  async function run(fn){
    if(busy||blocked||playing)return
    busy=true;root.classList.add('busy')
    try{
      notify('')
      await fn()
    }catch(e){
      if(blocked)return
      if(['STALE','ADMIN'].includes(e.message))return restart()
      if(e.message==='EXPIRED')return expired()
      if(['CHANGED','GONE','HELD','DISABLED','UPGRADE'].includes(e.message))return lock(message[e.message])
      if(!message[e.message])console.error('未完成账号操作')
      if(e.message==='OFFLINE'||e.message==='SERVICE'){
        // A successful mutation whose response was lost must not be repeated blindly.
        return lock('保存结果待确认')
      }
      if(!find('.form-msg')||session.role==='player'&&['BAD_SAVE','STORAGE'].includes(e.message)&&screen==='board')
        show('cannot',title('暂时无法读档')+btn('reload','重新连接','go')+link(session.cold?'seaExit':'leave','退出这台'))
      notify(message[e.message]||'请再核对一次。')
    }finally{busy=false;root.classList.remove('busy');paint()}
  }
  root.addEventListener('click',e=>{
    const b=e.target.closest('button[data-act]')
    if(!b||!b.isConnected)return
    if(b.dataset.act==='reload')return restart()
    void run(()=>act(b.dataset.act))
  })
  root.addEventListener('submit',e=>{e.preventDefault();void run(()=>submitForm(e.target))})
  root.addEventListener('input',e=>{
    if(downloaded&&e.target.name==='email'&&address(e.target.value)!==savedFor){
      prepareFile(false);paint()
    }
  })
  root.addEventListener('change',e=>{
    if(e.target.name==='enabled'&&screen==='honorPermission'){
      const visible=find('[name=visible]')
      visible.disabled=!e.target.checked
      if(visible.disabled)visible.checked=false
    }
    if(e.target.id==='rescue'&&e.target.files[0]){
      find('[data-act=read]').lastChild.textContent='已选文件 · 重选'
      prepareFile(false);paint()
    }
  })
  function lock(label){
    root.style.visibility=''
    blocked=true
    document.getElementById('tideflash')?.remove()
    honors?.stop()
    wrap.style.display='none'
    try{window.speechSynthesis?.cancel()}catch{}
    root.hidden=false
    show('locked',title(label)+btn('reload','重新连接','go'))
  }
  let checking=false,activity=false,lastCheck=0,network=0,repeat=false
  const report=()=>{activity=true}
  window.addEventListener('pointerdown',report)
  window.addEventListener('keydown',report)
  function localPass(){
    if(!session.remember||!session.ship||session.ship.cloud||!playing)return false
    const pass=offlinePass()
    return pass?.ship.id===session.ship.id&&!pass.ship.cloud
  }
  async function verify(){
    if(blocked||busy||document.hidden)return
    if(checking){repeat=true;return}
    const generation=network
    const current=()=>generation===network&&!blocked&&!busy&&!document.hidden
    checking=true
    const old=session.tag
    try{
      const r=activity&&session.role==='player'&&!session.cold?await ask('touch'):await post('status','')
      if(!current()||old!==session.tag)return
      if(session.cold&&r.ship?.id===session.ship.id&&!!r.ship.cloud===!!session.ship.cloud&&r.remember){
        session=r
        if(!playing)return restart()
      }else if(old!==r.tag){forgetPass();return r.tag?lock('另一页已换船'):restart()}
      if(r.role==='admin'&&r.roster!==session.roster)return restart()
      if(r.role==='player'){
        if(!honors&&playing)return restart()
        const changed=r.ship.honors!==session.ship.honors||r.ship.exhibit!==session.ship.exhibit
        session=r
        if(!r.ship.cloud)rememberPass(r,null)
        if(changed||honors?.away)honors?.connect()
        else honors?.refresh()
      }
      if(playing&&sea.running)await sea.verify(r)
      if(!current())return
      activity=false
      lastCheck=Date.now()
      root.style.visibility='';wrap.style.visibility=''
    }catch(e){
      if(!current()||old!==session.tag)return
      if(e.message==='STALE'){forgetPass();return restart()}
      const pass=session.cold&&offlinePass()
      if(old&&(pass&&pass.ship.id===session.ship.id&&pass.slot===session.slot||localPass()||sea.canStay())){
        root.style.visibility='';wrap.style.visibility='';lastCheck=Date.now()
      }else if(old)lock('暂时连不上')
      else {root.style.visibility='';wrap.style.visibility=''}
    }finally{
      checking=false
      if(repeat){repeat=false;void verify()}
    }
  }
  if(channel)channel.onmessage=()=>{if(!blocked)lock('另一页已换船')}
  window.addEventListener('online',()=>{network++;void verify()})
  window.addEventListener('offline',()=>{
    network++
    if(session.tag&&playing&&!localPass()&&!sea.canStay())lock('暂时连不上')
    else if(session.tag&&!document.hidden)void verify()
  })
  function suspend(){
    if(!session.tag||blocked)return
    network++
    sea.pause()
    wrap.style.visibility='hidden';root.style.visibility='hidden'
  }
  document.addEventListener('visibilitychange',()=>{
    if(!session.tag||blocked)return
    if(document.hidden)suspend()
    else void verify()
  })
  window.addEventListener('pageshow',e=>{
    if(e.persisted)restart()
    else if(session.tag&&wrap.style.visibility==='hidden')void verify()
  })
  window.addEventListener('pagehide',suspend)
  let polling=false
  setInterval(async()=>{
    if(busy||blocked||document.hidden)return
    if(!waiting){
      if(session.tag&&(Date.now()-lastCheck>=10000||root.style.visibility==='hidden'))void verify()
      return
    }
    if(polling)return
    const current=waiting
    polling=true
    try{
      const r=await ask('poll',{link:current.link,claim:current.claim})
      if(current===waiting&&!r.waiting){
        waiting=undefined
        update(r);await welcome()
      }else if(current!==waiting&&!r.waiting)restart()
    }catch(e){
      if(current!==waiting)return
      if(e.message==='EXPIRED')expired()
      else if(e.message==='STALE')restart()
      else lock('请重新连接')
    }finally{polling=false}
  },1500)
  void run(async()=>{
    try{
      const fresh=!linkKey&&!navigator.serviceWorker?.controller&&!offlinePass()&&
        performance.getEntriesByType('navigation')[0]?.serverTiming?.some(t=>t.name==='mist-guest')
      if(!fresh)session=await post('status','')
      if(!session.remember||!session.ship||session.ship.id!==offlinePass()?.ship.id)forgetPass()
    }catch(e){
      const pass=offlinePass()
      if(e.message!=='OFFLINE')throw e
      if(!pass)return show('offline',title('雾海灯塔队')+hero(0,'苔桥港','暂时离线')+
        btn('guest',icon('play',25)+'本机冒险','go')+btn('reload','重新连接'))
      session=pass
    }
    lastCheck=Date.now()
    await home()
  })
}
// The family can sign in while the adventure and its verified lessons download.
// Only a confirmed session can cross this one-shot handoff.
let provide
const engine=new Promise(resolve=>{provide=resolve})
window.addEventListener('mist-incomplete',()=>provide(null),{once:true})
const dock=boarding().then(early=>{
  if(!early)return null
  const tools={}
  tools.ready=engine.then(async bundle=>{
    if(!bundle||!await bundle.ready)return false
    const {images,ready,...api}=bundle
    Object.assign(tools,api)
    Object.defineProperties(early,Object.getOwnPropertyDescriptors(images))
    window.dispatchEvent(new Event('mist-paint'))
    return true
  })
  return {session:new Promise(resolve=>gate(early,resolve,tools))}
})
window.mistIdentity=async(images,tools)=>{
  const initial=await dock
  if(!initial){
    if(!await tools.ready)throw Error('GAME_ART')
    return new Promise(resolve=>gate(images,resolve,tools))
  }
  provide({...tools,images})
  return initial.session
}
