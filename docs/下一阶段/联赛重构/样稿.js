import {Paint,gold,mint,ink,paper} from '../../../src/ui/paint.ts'
import {panel,artPart,keySkin,tablet} from '../../../src/ui/atelier.ts'
import {portrait} from '../../../src/ui/wildArt.ts'
import {weapon,foe} from '../../../src/ui/fair.ts'
import {crystal} from '../../../src/ui/tideFeedback.ts'
import {glow,flare} from '../../../src/ui/shine.ts'
import {sample,review,trophy,transfer,compare,rank} from './样例规则.mjs'

const app=document.querySelector('#app'),modal=document.querySelector('dialog')
const images={},pets=['铃芽鹿','月贝兔','霞翼鲸'],names=['天梯','周榜','月榜','稀有伙伴']
const titles=['季度天梯','双潮周榜','战术月榜','稀有伙伴榜']
const flags=['独航','捞珠','接力','合围']
const ports=['月镜渡船','回旋浪','吞潮鳐','风眼之巅']
const crew=['星河号','云帆号','飞鱼号','雾岚号','落霞号','鸣潮号','螺笛号','海石号','远帆号','轻舟号','山岚号','萤火号']
const profiles=[
  {name:'晴汐号',pet:1,stage:'4-1',book:'数学 · 二上',score:1000,pts:[3,2],flags:[3,3,0,2],proofs:[3,2,0],active:true,wear:false,account:0},
  {name:'月牙号',pet:2,stage:'1-6',book:'语文 · 一下',score:944,pts:[1,0],flags:[1,0,0,0],proofs:[0,2,0],active:false,wear:false,account:0},
  {name:'海风号',pet:3,stage:'1-1',book:'数学 · 一上',score:null,pts:[0,0],flags:[0,0,0,0],proofs:[0,0,0],active:false,wear:false,account:1}]
let id=0,account=0,mode=0,pet=0,near=true,device='电脑',registered=false,view='',timer
const me=()=>profiles[id]
const sum=a=>a.reduce((x,y)=>x+y,0)
const count=a=>a.filter(Boolean).length
const art=(k,n=32)=>`<canvas class="ico" data-k="${k}" style="width:${n}px;height:${n}px" aria-hidden="true"></canvas>`
const skin=k=>`<canvas class="skin" data-k="${k}" aria-hidden="true"></canvas>`
const button=(a,label,style='secondary')=>`<button type="button" data-do="${a}" class="${style}">${style==='text'?'':skin(style.includes('primary')?'key':'cold')}${label}</button>`
const actions=(cancel,ok,label,other='返回')=>`<div class="actions">${button(cancel,other)}${button(ok,label,'primary')}</div>`
const tile=(key,img,title,note,on=false)=>`<button data-do="${key}" class="tile">${skin(on?'hot':'cold')}${art(img,34)}${title}<small class="${on?'gold':''}">${note}</small></button>`
const badge=(k,text,extra='',on=false)=>`<div class="summary ${on?'own':''}"><span>${art(k,34)}${text}</span><b class="${on?'gold':''}">${extra}</b></div>`
function note(msg){
  const n=document.querySelector('#notice')
  n.textContent=msg
  clearTimeout(timer);timer=setTimeout(()=>{n.textContent=''},2800)
}
function paint(c){
  const k=c.dataset.k,{width:w,height:h}=c.getBoundingClientRect()
  if(!w||!h)return
  c.width=Math.round(w*2);c.height=Math.round(h*2)
  const ctx=c.getContext('2d'),p=new Paint(ctx,images)
  ctx.scale(c.width/w,c.height/h)
  const x=w/2,y=h/2
  if(k==='pan')return panel(p,0,0,w,h-4)
  if(k==='key')return keySkin(p,0,0,w,h-3,true)
  if(k==='cold'||k==='hot')return tablet(p,2,2,w-4,h-6,k==='hot'?'#80502c':'#18526b','#072337',k==='hot'?gold:'#568e9f',k==='hot')
  if(k==='hero'){
    const crop=Math.max(w/764,h/508),i=[0,3,1,2][mode]
    ctx.drawImage(images.night,2+768*(i%2),2+512*Math.floor(i/2),764,508,(w-764*crop)*.54,(h-508*crop)*.5,764*crop,508*crop)
    const g=ctx.createLinearGradient(0,0,w,0)
    g.addColorStop(0,'#04182ef5');g.addColorStop(.50,'#071e38a6');g.addColorStop(.90,'#0c284009')
    ctx.fillStyle=g;ctx.fillRect(0,0,w,h)
    ctx.fillStyle=p.grad(0,h,'#08253f0a','#02204200','#07274020','#092840');ctx.fillRect(0,0,w,h)
    const s=Math.min(h*.69,w*.39),cx=w*.746,cy=h*.51
    glow(p,cx,cy,s*.71,'#ffda7e',.6)
    if(mode===3)portrait(p,pet||3,cx,cy,s*.94)
    else if(mode===2)foe(p,0,cx,cy,s*.48)
    else{
      artPart(p,'boat',cx,cy,s)
      portrait(p,me().pet,cx+s*.18,cy+s*.13,s*.45)
      if(me().wear)artPart(p,'beacon',cx-s*.32,cy-s*.03,s*.17)
      if(mode===1){ weapon(p,0,cx+s*.31,cy-s*.26,s*.37);weapon(p,1,cx-s*.33,cy-s*.20,s*.4) }
    }
    for(const [a,b] of [[.42,.23],[-.42,-.12],[.31,-.37],[-.30,.28]])flare(p,cx+s*a,cy+s*b,s*.05,gold)
    return
  }
  if(k.startsWith('pet'))return portrait(p,+k.at(-1),x,y,w*.89)
  if(k.startsWith('sprite'))return p.sprite(+k.at(-1),x,h*.965,w*.93)
  if(k.startsWith('tool'))return weapon(p,+k.at(-1),x,y,w*.84)
  if(k.startsWith('gem'))return crystal(p,x,y,w*.34,+k.at(-1))
  if(k.startsWith('i-'))return p.icon(k.slice(2),x,y,w*.76,gold)
  if(k==='off'){ctx.filter='grayscale(1)';ctx.globalAlpha=.48}
  const key=k==='off'?'lamp':k
  const tall={tower:.29,lamp:.52,beacon:.51,shield:.73,flame:.61,anchor:.74}
  artPart(p,key,x,y,w*(tall[key]||.89))
}
function repaint(){document.querySelectorAll('canvas[data-k]').forEach(paint)}
let resize=0
window.addEventListener('resize',()=>{cancelAnimationFrame(resize);resize=requestAnimationFrame(repaint)})
function myKey(){
  const u=me()
  if(mode===0)return u.score===null?null:[u.score]
  if(mode===1)return sum(u.pts)?[sum(u.pts),count(u.pts),sum(u.pts.map(x=>Math.max(0,x-1))),-count(u.pts)*6]:null
  if(mode===2)return sum(u.flags)?[sum(u.flags),count(u.flags),u.flags.filter(x=>x===3).length,-sum(u.flags.map((x,i)=>x?[3,5,8,11][i]+(x===3?0:1):0))]:null
  if(pet)return u.proofs[pet-1]?[u.proofs[pet-1],-[8,5,10][pet-1]-(u.proofs[pet-1]===3?0:1)]:null
  return count(u.proofs)?[count(u.proofs),count(u.proofs),sum(u.proofs),-sum(u.proofs.map((x,i)=>x?[8,5,10][i]+(x===3?0:1):0))]:null
}
function competitors(){
  const all=[
    [[1102],[1040],[1010],[1004],[1000],[985],[978],[961],[955],[941],[935],[912]],
    [[6,2,4,-12],[6,2,3,-12],[5,2,4,-12],[5,2,3,-13],[4,2,3,-12],[4,2,2,-14],[4,2,1,-15],[3,2,2,-15],[3,1,2,-6],[3,1,1,-6],[2,1,2,-7],[1,1,1,-7]],
    [[12,4,4,-27],[12,4,4,-28],[11,4,3,-30],[10,4,2,-29],[10,4,2,-31],[9,4,2,-33],[8,4,1,-36],[7,3,1,-23],[6,3,0,-22],[5,2,1,-9],[4,2,0,-11],[3,1,1,-8]],
    [[3,3,9,-23],[3,3,9,-24],[3,3,8,-26],[3,2,6,-16],[3,1,3,-8],[2,2,6,-13],[2,2,5,-15],[2,2,4,-18],[2,1,3,-8],[1,1,3,-8],[1,1,2,-6],[1,1,1,-10]]
  ]
  if(mode===3&&pet)return crew.map((_,i)=>[3-Math.floor(i/4),-[8,5,10][pet-1]-i%4])
  return all[mode]
}
function fmt(k){
  if(mode===0)return k[0]+' 分'
  if(mode===1)return k[0]+' 星 · '+k[2]+' 灯'
  if(mode===2)return k[0]+' 星 · '+k[1]+' 旗'
  return pet?k[0]+' 星 · '+(-k[1])+' 手':k[0]+' 种 · '+k[2]+' 星'
}
function board(){
  const mine=myKey(),u=me()
  const list=competitors().map((key,i)=>({key,name:crew[i],sprite:'sprite'+i%4}))
  if(u.active&&mine)list.push({key:mine,name:u.name,sprite:'pet'+u.pet,self:true})
  list.sort((a,b)=>compare(a.key,b.key))
  const keys=list.map(r=>r.key),idx=list.findIndex(a=>a.self)
  const offset=near&&idx>=0?Math.max(0,Math.min(list.length-5,idx-2)):0
  const visible=list.slice(offset,offset+5)
  if(idx>=0&&!visible.some(x=>x.self))visible.push(list[idx])
  const rows=visible.map(r=>`<button data-do="row${list.indexOf(r)}" class="row ${rank(keys,r.key)<=3?'winner':''} ${r.self?'me':''}"><span class="place">${rank(keys,r.key)}</span><span class="person">${art(r.sprite,33)}${r.name}${r.self?'<small class="mint">我</small>':''}</span><strong class="stat">${fmt(r.key)}</strong></button>`).join('')
  return `<section class="board">${skin('pan')}
    <div class="head"><h2>${pet?pets[pet-1]+'榜':titles[mode]}</h2>${button('rules','怎么算','text')}</div>
    <small>${idx<0?(u.active?'完成挑战后上榜':'仅自己可见'):(near?'我的附近':'前列船队')+'　·　第 '+rank(keys,mine)+' 名'}</small>
    <div>${rows}</div>
    <div class="switch">${button('visibility',u.active?'已公开':'未公开','text')}${button('near',near&&idx>=0?'看前列':idx>=0?'看附近':'查看我的船','text')}</div>
  </section>`
}
function goal(){
  const u=me(),k=myKey()
  if(mode===0)return [
    u.score===null?'新船　·　练习':'赛季样例　·　排位',u.score===null?'待定级':u.score>=1000?'破浪':'扬帆',
    u.score===null?'先试一次点灯':u.score+' 分<em>还差 '+(u.score>=1000?1100-u.score:1000-u.score)+' 分晋级</em>',
    `<div class="mission">${art('lamp',54)}<div><h3>同样三星，谁能多亮一盏灯？</h3><p>金锤对决　·　吞潮鳐　·　关键一手</p></div></div>`,
    actions('rewards','duel',u.completed?'回看那一手':u.score===null?'练习点灯':'试一场对决','战利品')]
  if(mode===1)return ['本周　·　吞潮鳐',sum(u.pts)+' / 6 星',(k?.[2]||0)+' 盏灯　·　'+count(u.pts)+' 把武器',
    `<div class="spread">${u.pts.map((v,i)=>tile('tool'+i,'tool'+i,['金锤','双雷'][i],v?v+' 星':'待挑战',v<3)).join('')}</div>`,
    button('tool'+(u.pts[0]<u.pts[1]?0:1),sum(u.pts)===6?'回看双灯路线':'补齐另一把武器','primary')]
  if(mode===2)return ['本月　·　四港战术',sum(u.flags)+' / 12 星',count(u.flags)+' 面港旗',
    `<div class="spread">${u.flags.map((v,i)=>tile('flag'+i,['boat','bubble','anchor','star'][i],flags[i],v?v+' 星':'待挑战',!v)).join('')}</div>`,
    button('flag'+Math.max(0,u.flags.indexOf(Math.min(...u.flags))),count(u.flags)<4?'挂上下一面旗':'查看战术任务','primary')]
  return ['星野寻访　·　'+(pet?pets[pet-1]:'总榜'),pet?(u.proofs[pet-1]?u.proofs[pet-1]+' 星':'待认证'):count(u.proofs)+' / 3 种',pet?['挡下一击','捞珠反击','击碎掀浪'][pet-1]:sum(u.proofs)+' 星　·　'+count(u.proofs)+' 张留影',
    `<div class="spread">${pets.map((v,i)=>tile('pet'+(i+1),'pet'+(i+1),v,u.proofs[i]?u.proofs[i]+' 星':'去认证',pet===i+1)).join('')}</div>`,
    actions(pet?'total':'rewards','proof'+(pet||Math.max(1,u.proofs.indexOf(0)+1)),pet?'看留影任务':count(u.proofs)<3?'重走足迹':'看留影任务',pet?'回总榜':'战利品')]
}
function render(){
  const [over,big,tag,details,cta]=goal()
  app.innerHTML=`<header><div class="brand">${art('tower',49)}<div><small>雾海灯塔队</small><h1>远洋联赛</h1></div></div>
  <div class="actions">${button('device',device+' · 换设备','extra')}${button('profile',art('pet'+me().pet,34)+me().name+art('i-swap',22),'identity')}</div></header>
  <nav aria-label="排行榜">${names.map((v,i)=>`<button aria-pressed="${mode===i}" class="${mode===i?'on':''}" data-do="mode${i}">${skin(mode===i?'key':'cold')}${art(['shield','lamp','star','pet3'][i],37)}${v}</button>`).join('')}</nav>
  <main class="layout"><section class="focus"><div class="hero">${skin('hero')}<div class="name">${over}</div><div class="big">${big}</div><div class="tag">${tag}</div></div>
  <div class="lower">${details}${cta}</div></section>${board()}</main>
  <footer><span>交互样稿　·　模拟账号与战绩<span class="mobile-hide">　·　刷新重置</span></span>${button('auth','注册 / 登录','text')}</footer>`
  repaint()
}

function openPanel(title,body){
  modal.innerHTML=`<div class="dialog">${skin('pan')}<div class="head"><h2 id="dialogtitle">${title}</h2><button data-do="close" class="close" aria-label="关闭">${art('i-exit',20)}</button></div>${body}</div>`
  if(!modal.open)modal.showModal()
  modal.scrollTop=0
  repaint()
}
function show(action){
  view=action
  const u=me(),j=Number(action.at(-1))
  const open=openPanel
  if(action==='auth')return open('登录 / 注册',
    `<div class="center">${art('boat',94)}<h3>选择一个演示账号</h3><p>不用填写真实邮箱或密码。</p></div>
    ${button('login0','登录 · 灯塔家庭','primary')}
    ${registered?button('login1','登录 · 海风家庭'):button('register','注册一个新家庭')}
    <small>演示身份只在此页面有效。关闭可回原船。</small>`)
  if(action==='register')return open('创建家庭',
    `<div class="center">${art('pet3',82)}<h3>海风家庭 · 第一位玩家</h3></div>
    ${badge('i-check','成人身份','模拟已验证',true)}
    ${badge('i-book','云端冒险','默认关闭')}
    ${badge('shield','公开名次','默认关闭')}
    <p>开通后获得独立的船。旧家庭的档案不会搬过来。</p>${actions('auth','login1','创建海风号')}`)
  if(action==='profile')return open('我的船',
    `<div class="summary own"><span>${art('pet'+u.pet,44)}<b>${u.name}</b></span><b>${u.stage}　${device}</b></div>
    <p>${u.book}　·　${u.account&&!u.sync?'本机冒险':'已同步到这艘船'}${u.copy?'　·　另存 1 份':''}</p>
    <div class="actions">${button('choose','换玩家')}${button('device','换设备')}</div>
    <div class="actions">${button('sync','云存档')}${button('visibility','上榜设置')}</div>
    ${button('rewards','战利品','primary')}
    ${button('auth','换账号 / 注册','text')}`)
  if(action==='choose')return open('授权这台设备',
    `<p class="center">${account?'海风家庭':'灯塔家庭'}　·　成人验证演示</p>
    ${profiles.map((v,i)=>v.account===account?button('select'+i,art('pet'+v.pet,40)+v.name+'　'+v.stage+(id===i?' · 当前':''),i===id?'primary':'secondary'):'').join('')}
    <small>正式流程会核验管理权限。授权只对选中的玩家生效。</small>${button('auth','切换管理账号','text')}`)
  if(action==='device')return open('在另一台设备上继续',
    `<div class="center">${art('pet'+u.pet,78)}<h3>${u.name} · ${device==='手机'?'电脑':'手机'}</h3></div>
    ${badge('i-lock','新设备确认','配对演示')}
    ${badge('boat',u.account&&!u.sync?'只接联赛':'继续冒险',u.account&&!u.sync?'云档未开':u.stage)}
    <p>只有这名玩家会被授权。原设备的冒险将转为只读。</p>
    ${actions('profile','switchDevice','模拟授权')}`)
  if(action==='sync'){
    if(u.account&&!u.sync)return open('启用私人云档',
      `<p>将整份冒险连同教材、作答历史和未完成的题，保存到海风号。联赛排名看不到这些内容。</p>
      ${actions('profile','enable','演示同意','暂不开启')}`)
    return open('两台设备都玩过',
      `<p>这是一场存档冲突演示。两份冒险可以分开放。</p>
      ${badge('boat','原来的云档',u.stage,true)}
      ${badge('i-book','离线的另一份',u.stage+' · 答题中')}
      ${u.copy?'<p>另一份已另存，原档也还在。</p>':''}
      ${actions('profile',u.copy?'profile':'copy',u.copy?'查看我的船':'两份都留','先不动')}`)
  }
  if(action==='visibility')return open('上榜设置',
    `<div class="center">${art('pet'+u.pet,72)}<h3>${u.name} · ${u.active?'已公开':'仅自己可见'}</h3></div>
    <p>只展示赛季船名、徽记和比赛成绩。学习记录、个人身份与冒险进度留在私人空间。</p>
    <p>${u.active?'撤下后保留个人战绩与装饰。':'开放展示需要单独授权。'}</p>
    ${actions('profile','toggle',u.active?'从榜上撤下':'模拟同意展示')}`)
  if(action.startsWith('row')){
    const entries=competitors().map((key,i)=>({key,name:crew[i],sprite:'sprite'+i%4}))
    if(u.active&&myKey())entries.push({key:myKey(),name:u.name,sprite:'pet'+u.pet,self:true})
    const r=entries.sort((a,b)=>compare(a.key,b.key))[Number(action.slice(3))]
    const keys=entries.map(t=>t.key),place=rank(keys,r.key)
    const tie=entries.filter(t=>compare(t.key,r.key)===0).length
    const fields=[['当前积分'],['星数','通关武器','点灯','总手数'],['总星数','通关港旗','三星港旗','总手数'],pet?['星数','手数']:['认证伙伴','立功伙伴','总星数','总手数']][mode]
    const best=entries.filter(t=>compare(t.key,r.key)<0).at(-1)
    const at=best?best.key.findIndex((v,i)=>v!==r.key[i]):-1
    const gap=best?fields[at]+(fields[at].includes('手')?'多了':'还差')+Math.abs(best.key[at]-r.key[at]):'已在最前列'
    const better=mode===0?'duel':mode===1?'tool'+(u.pts[0]<u.pts[1]?0:1):mode===2?'flag'+u.flags.indexOf(Math.min(...u.flags)):'proof'+(pet||Math.max(1,u.proofs.indexOf(0)+1))
    return open(r.name+' · '+(tie>1?'并列':'')+'第 '+place+' 名',
      `<div class="center">${art(r.sprite,60)}</div>
      ${fields.map((field,i)=>`<div class="summary ${i===at?'own':''}"><span>${field}</span><b>${Math.abs(r.key[i])}</b></div>`).join('')}
      ${r.self?`<div class="notice">${gap}</div>`+button(better,'去挑战','primary'):button('close','回榜单','primary')}`)
  }
  if(action==='rules'){
    const details=[
      [['shield','两人各选一段，同图同武器。'],['star','先比通关和星数，再看灯多、手少。'],['lamp','选中带灯晶石并击碎，才点亮这盏灯。']],
      [['tool0','每把武器各留一局最佳。'],['star','先看总星，再比通关武器数。'],['lamp','再比灯多、手少。周一换图。']],
      [['boat','四面旗月初全开，不必天天来。'],['anchor','按每关指定打法获胜。'],['star','比总星、旗数、三星旗数，最后比手少。']],
      [['pet1','总榜先比认证了几种伙伴。'],['pet2','再比本季实际立功的伙伴数、总星和手数。'],['pet3','点头像看单宠榜，只比它的星和手数。']]
    ]
    return open(titles[mode],details[mode].map(([a,t])=>`<div class="rule">${art(a,39)}<p>${t}</p></div>`).join('')+button('close','知道了','primary'))
  }
  if(action==='duel')return open('金锤对决 · 第 2 手',
    `<p class="center">第一手已打中间，接下来先打哪颗？</p>
    <div class="duel"><div><span class="heroGem">${art('gem0',60)}</span><b>左晶 · 2 格</b></div><div><span class="heroGem">${art('gem2',60)}${art('lamp',37)}</span><b class="gold">右晶 · 5 格</b></div></div>
    <div class="choices">${[1,0].map(v=>button('path'+v,`<span class="steps">${art('gem'+(v?0:2),35)}${art('i-go',21)}${art('gem'+(v?2:0),35)}</span><b>${v?'先左，再右':'先右，再左'}</b><small>${v?'亲手打碎右晶':'连锁震碎右晶'}</small>`)).join('')}</div>
    <small>取自第七图。先选两手的次序，后半程自动用相同路线。对手为示例战报。</small>`)
  if(action.startsWith('path')){
    const chosen=review(6,0,sample[j]),other=review(6,0,sample[0])
    const diff=compare(trophy(chosen),trophy(other)),gain=diff<0?transfer(u.score??1000,u.score??1000):0
    const target=chosen.history[2]
    return open(gain?'直击点亮了右灯':'连锁震灭了右灯',
      `<div class="duel">${[chosen,other].map((r,i)=>`<div><b class="${i?'':'mint'}">${i?'对手示例':'我的走法'}</b><div class="steps">${r.lit.map(v=>art(v?'lamp':'off',46)).join('')}</div><b>${r.stars} 星 · ${r.lights} 灯 · ${r.b.steps} 手</b></div>`).join('')}</div>
      <div class="summary own"><span>${art('gem'+target.lane,39)}第 3 手 · ${target.light==='spill'?'打左晶，波及右晶':'打右晶，直击收尾'}</span></div>
      <h3 class="center gold">${u.score===null?(gain?'练习成功 · 亮起双灯':'再试一次 · 还差一灯'):gain?'多一盏灯　·　胜出 +'+gain:'两人相同　·　平局 +0'}</h3>
      <small>${u.score===null?'新船练习不计天梯分。':u.completed?'这是复盘，不重复加分。':'样稿仅第一次确认胜出时更新示例分数。'}</small>
      ${actions('path'+(1-j),gain&&!u.completed?'settle':'close',gain&&!u.completed?(u.score===null?'完成练习':'收下演示战果'):'返回天梯','换个打法')}`)
  }
  if(action==='rewards')return open('我的战利品',
    `<div class="center">${art('chest',96)}<h3>${u.name}的衣柜</h3></div>
    ${badge('shield','段位船徽',u.score===null?'待定级':u.score>=1000?'破浪':'扬帆',u.score!==null)}
    ${badge('beacon','双灯纹',sum(u.pts)===6?(u.wear?'已装备':'已入账'):'六星四灯')}
    ${badge('anchor','四港部件',count(u.flags)+' / 4')}
    ${sum(u.pts)===6?button('wear',u.wear?'卸下双灯纹':'装备双灯纹','primary'):button('mode1','去周榜补灯','primary')}`)
  if(action.startsWith('tool')){
    const line=j?'212202':'102122',r=review(6,j,line,[2,2])
    return open(['金锤','双雷'][j]+' · 周赛示例',
      `<div class="center">${art('tool'+j,74)}<h3>${Array.from(line,ch=>'左中右'[ch]).join(' · ')}</h3></div>
      ${badge('star','通关满心双珠',r.stars+' 星')}
      ${badge('lamp','两段直击右晶',r.lights+' 灯',true)}
      <p>按示例线路复算，共 ${r.b.steps} 手。仅在更好时更新本页的周赛记录。</p>
      ${actions('close','win'+j,u.pts[j]===3?'查看战利品':'演示打出此局')}`)
  }
  if(action.startsWith('flag'))return open(ports[j]+' · '+flags[j],
    `<div class="center">${art(['boat','bubble','anchor','star'][j],82)}</div>
    <p class="center">${['只派第一位伙伴，独自过关。','第一手捞到珍珠，再打赢。','第一位伙伴出手后，换第二位接力破晶。','让三位伙伴都出手，再打赢风眼。'][j]}</p>
    ${badge('star','三星示例',[3,5,8,11][j]+' 手')}
    <small>统一借队。这里演示任务完成后的名次变化。</small>${actions('close','finish'+j,'模拟达标')}`)
  if(action.startsWith('proof')){
    const i=j-1
    return open(pets[i]+' · '+(u.proofs[i]?'留影任务':'重走足迹'),
      `<div class="center">${art('pet'+j,92)}</div>
      ${badge('boat',['引星回港','吞潮鳐','风眼之巅'][i],['补路','引光','解网'][i])}
      <p>${['让铃芽鹿在吞潮鳐挡下一击，再获胜。','在回旋浪捞到珍珠，让月贝兔反击后获胜。','在风眼直接击破晶石，让霞翼鲸扫过旁边的晶石后获胜。'][i]}</p>
      <small>演示完成认证和留影。不改变主线伙伴。</small>${actions('close','help'+j,'模拟留影成功')}`)
  }
}
function act(k){
  clearTimeout(timer);document.querySelector('#notice').textContent=''
  const u=me(),j=Number(k.at(-1))
  let msg=''
  if(k==='close'){modal.close();return}
  if(k.startsWith('mode')){mode=j;pet=0;near=true}
  else if(k.startsWith('login')||k.startsWith('select')){
    if(k.startsWith('login')){account=j;if(j===1)registered=true;id=j===0?0:2}
    else {if(profiles[j]?.account!==account)return;id=j}
    pet=mode=0;near=true;msg='已切换到'+me().name
  }
  else if(k==='switchDevice'){device=device==='手机'?'电脑':'手机';msg=device+' · '+u.name+' · '+(u.account&&!u.sync?'仅联赛':'继续 '+u.stage)}
  else if(k==='enable'){u.sync=true;msg='已开启演示云档'}
  else if(k==='copy'){u.copy=true;msg='两份冒险已分别保留'}
  else if(k==='toggle'){u.active=!u.active;msg=u.active?'示例成绩允许展示':'已从各榜撤下'}
  else if(k==='near'){if(!myKey()||!u.active)return show('profile');near=!near}
  else if(k==='settle'){
    if(view!=='path1'||u.completed)return
    u.completed=true
    if(u.score!==null){const before=rank(competitors(),myKey());u.score+=transfer(u.score,u.score);msg=u.active?'本场 +12 分 · 第 '+before+' 名升至第 '+rank(competitors(),myKey())+' 名':'本场 +12 分 · 仅自己可见'}
    else msg='练习完成 · 还未定级'
  }
  else if(k.startsWith('win')){u.pts[j]=3;if(sum(u.pts)===6){render();return show('rewards')}msg='已点亮双灯'}
  else if(k==='wear'){u.wear=!u.wear;mode=pet=0;msg=u.wear?'双灯纹已装上船头':'已收藏'}
  else if(k.startsWith('pet')){pet=j;near=true}
  else if(k==='total')pet=0
  else if(k.startsWith('finish')){u.flags[j]=3;msg=flags[j]+'旗 · 三星'}
  else if(k.startsWith('help')){u.proofs[j-1]=3;pet=j;msg=pets[j-1]+' · 已留下立功相片'}
  else return show(k)
  view=''
  if(modal.open)modal.close()
  render()
  if(msg)note(msg)
}
document.addEventListener('click',e=>{
  const b=e.target.closest('button[data-do]')
  if(b&&b.isConnected)act(b.dataset.do)
})
async function start(){
  await Promise.all(Object.entries(assetData).map(async([name,data])=>{
    const img=new Image()
    img.src=data
    await img.decode()
    images[name]=img
  }))
  document.querySelector('#ocean').style.backgroundImage='linear-gradient(#03172ac9,#041e32cc 55%,#031727f7),url('+images.cove.src+')'
  render()
}
start().catch(e=>{app.textContent='样稿载入失败，请重新打开完整文件。';console.error(e)})
