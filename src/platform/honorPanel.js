import {person} from '../ui/model.ts'
import {Paint} from '../ui/paint.ts'
import {artPart} from '../ui/atelier.ts'
import {portrait} from '../ui/wildArt.ts'
import {awardArt} from '../ui/awardArt.ts'
import {paintLeague} from '../accounts/raceArt.js'
import {ranks,tier,ornaments,titles,limits,thresholds,awards} from '../domain/achievements.ts'

const css=`*{box-sizing:border-box}:host{margin:0;background:#061a2c fixed center/cover;color:#f6f5dc;font:600 15px/1.4 "Microsoft YaHei UI","PingFang SC",sans-serif;--gold:#ffda82;--sea:#81f6da;--line:#306079;--dark:#071f34;--soft:#b4d6e5}
main{width:min(990px,96%);margin:16px auto 22px}
header,.bar,button,.flow{display:flex;align-items:center;gap:8px}header,.bar{justify-content:space-between}
header{margin-bottom:12px}h1,h2,p{margin:0}h1{font-size:clamp(19px,3.4vw,28px);letter-spacing:1px}h2{font-size:18px;color:var(--gold)}
button{cursor:pointer;justify-content:center;min-width:44px;min-height:44px;padding:7px 12px;font:inherit;color:inherit;border-radius:12px;background:linear-gradient(#164969,#0b3048);border:1px solid #497b93;box-shadow:inset 0 1px #ffffff20;transition:filter .17s,transform .17s;touch-action:manipulation}
button:hover{filter:brightness(1.2)}button:active{transform:scale(.985)}button:focus-visible{outline:3px solid white;outline-offset:1px}
canvas{display:block;flex:none;pointer-events:none}.sep{color:#467a8a}.gold,b{color:var(--gold)}.mint{color:var(--sea)}small{display:block;color:var(--soft);font-size:13px}
.grid{display:grid;grid-template-columns:1.06fr 1fr;gap:14px;align-items:start}
.panel,dialog{border:1px solid #4890a6;outline:1px solid #031422;box-shadow:inset 0 0 0 3px #072339,0 12px 30px #00121e52;border-radius:20px;background:linear-gradient(150deg,#10374dfc,#061e33fc 63%);padding:16px;min-width:0}
.hero{position:relative;border-radius:15px;border:1px solid #cd9d54;overflow:hidden;background:#061c31;color:#fff4da;isolation:isolate;padding:16px}.hero>canvas{position:absolute;inset:0;width:100%;height:100%;z-index:-1}
.score{font:800 54px/1.1 Georgia,serif;color:#ffe59d;text-shadow:0 2px 7px #031829}.score span{font:600 14px sans-serif;color:#cbe8f5}
.rank{font-size:19px;color:var(--sea)}.gap{font-size:13px;color:var(--soft);margin-top:3px}
.stats{display:grid;grid-template-columns:repeat(5,1fr);gap:5px;margin-top:11px}.stats button{flex-direction:column;gap:0;font-size:14px;padding:5px 0}.stats b{font:700 17px/1.5 Georgia,serif}
.sel,.own{background:linear-gradient(#654522,#372921);border-color:#f3c769;color:#ffe29e;box-shadow:inset 0 0 10px #ffcf6926}
.event{margin-top:12px;padding:13px;border:1px solid #417589;background:linear-gradient(110deg,#14506c,#072238);border-radius:15px}
.event>div{display:flex;align-items:center;gap:10px}.event h2{font-size:19px}.event .flow{gap:6px;margin-top:7px}.event .flow button{font-size:14px;flex:1;padding:8px 5px}
.cta{flex:1.6!important;background:linear-gradient(#ffefae,#ffce64 50%,#eaa03d);font-weight:800;color:#462d16;border:1px solid #ffe489;box-shadow:inset 0 1px white,0 3px #8d4e17}
.msg{display:flex;min-height:41px;align-items:center;justify-content:center;text-align:center;font-size:14px;color:var(--sea);margin-top:4px}
.treasure{width:100%;justify-content:flex-start;text-align:left;padding:9px 11px;gap:12px;background:linear-gradient(100deg,#244057,#102e49);border-color:#976f45}.treasure span{flex:1}.treasure b{font-size:17px}
.nav{display:flex;gap:5px}.nav button{font-size:14px}.list{display:grid;gap:5px;margin:12px 0}.row{display:grid;grid-template-columns:36px 38px 1fr 54px 12px;width:100%;text-align:left;gap:5px;padding:4px 9px;min-height:54px}.row b{font-size:17px;text-align:right}.row i{font:700 18px Georgia;text-align:center;color:var(--soft)}.row.own{background:linear-gradient(100deg,#115958,#0c3941);border-color:#5ee7c8;box-shadow:inset 4px 0 #6af0c9}.row.own i,.row.own b{color:var(--sea)}.row strong{font-size:14px}.own strong:after{content:' 我';color:var(--sea);font-size:12px}
.delta{display:grid;gap:8px;border-top:1px solid var(--line);padding-top:11px}.delta>div:not(.bar){display:grid;grid-template-columns:38px 1fr 76px;gap:8px;align-items:center;font-size:13px}.delta em{display:block;height:6px;border-radius:6px;background:#74e8d6}.delta em+em{background:#f5c473;margin-top:3px}.delta b{text-align:right}.delta small{font-size:13px}
footer{font-weight:500;font-size:13px;color:var(--soft);margin-top:13px;text-align:center}
.reward{display:flex;align-items:center;gap:8px;margin:6px 0;border-radius:10px;padding:8px;background:#103e55;color:#b7d0d8}.reward span:last-child{margin-left:auto}.reward.yes{color:var(--gold);background:#51422b}
@media(prefers-reduced-motion:no-preference){.own{animation:rise .39s ease-out}.msg{animation:enter .32s}}@keyframes rise{from{transform:translateY(8px);filter:brightness(1.6)}}@keyframes enter{from{opacity:.2}}
@media(max-width:760px){.grid{grid-template-columns:1fr;gap:10px}main{width:min(485px,96%);margin:9px auto 16px}.panel{padding:10px;border-radius:17px}.hero{padding:11px}.stats{margin-top:7px}.event{margin-top:8px}.msg{min-height:34px}.score{font-size:42px}.row{min-height:48px}header{margin:0 4px 9px}.nav button{padding:7px 8px}header .flow>canvas{display:none}h2{font-size:17px}.event>div{gap:5px}.bar{gap:2px}.event h2{font-size:17px}}
@media(max-width:370px){:host{font-size:14px}.rank{font-size:16px}.panel{padding:8px}.stats button,.nav button{font-size:13px}.event{padding:7px}.event>div>canvas{width:58px!important;height:58px!important}small{font-size:12px}.row{padding:4px 5px;grid-template-columns:30px 36px 1fr 45px 10px}.msg,.gap{font-size:12px}.event .flow button{font-size:13px}h1{letter-spacing:0}.treasure b{font-size:15px}}
:host{display:block;min-height:100%;background:radial-gradient(ellipse at 72% 0,#105271,transparent 60%),#041729;overflow-wrap:anywhere}
main{margin-top:0;padding-top:10px;padding-bottom:16px}.hero .flow{max-width:62%}.hero{min-height:148px}
header{position:sticky;top:0;z-index:2;background:#0b2b43f5;border-radius:14px;padding:5px 7px}
h1{font-size:21px}.menu{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-bottom:10px}
.menu button{padding:2px 6px}.event{margin-bottom:10px}.rail{margin-top:5px;background:#082138;border-radius:4px;height:6px;overflow:hidden}.rail i{display:block;height:100%;background:linear-gradient(90deg,#44b4bd,#91f1d6)}
.shelf{display:grid;grid-template-columns:repeat(auto-fit,minmax(82px,1fr));gap:7px;margin:9px 0}.shelf button{flex-direction:column;padding:6px 2px;gap:3px;font-size:14px}
.shelf button:not(.yes):not(.sel) canvas{filter:grayscale(.9);opacity:.58}.ticket{padding:9px;border:1px solid var(--line);border-radius:12px;margin-top:9px}
.more{margin-top:10px;gap:5px}.more button{flex:1;padding:3px 5px}.list{max-height:550px;overflow:auto}.row{font-size:13px}.row strong{font-size:13px}.row:hover{border-color:var(--sea)}
.row i{font-style:normal}.row.see{outline:1px solid var(--gold);outline-offset:-2px}.row .me{color:var(--sea)}.nav button{padding:6px 9px}
.bar>div{min-width:0}.chips{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0}.chips span{padding:5px 8px;border-radius:9px;background:#062339}
@media(max-width:370px){h1{font-size:17px}.nav button{padding:4px}.row strong{font-size:11px}header button{padding:5px}.row{gap:2px}.event h2{font-size:16px}.event{padding:8px}.hero .flow{gap:3px}.hero{padding:9px}.score{font-size:38px}.hero .rank{font-size:14px}}
`
const icons=['boat','pet1','pet2','star','raceCup'],period=['本季','本月','本周'],prizes=[...ranks,...ornaments]
const name=n=>titles[n-1]||'综合'
const date=n=>new Date(n+28800000).toISOString().slice(0,10)
const reason={shore:'岛上通关',pet:'伙伴成长',coat:'特殊外观',bond:'稀有结伴',port:'归航',chart:'星图',net:'打捞'}
const states={waiting:'待补证',ok:'已计入',expired:'已过季',void:'已更正'}
const terms=['单关 ＋4　单港 ＋4','入队 ＋6　终形 ＋4','外观 ＋10　结伴 ＋40　助战 ＋20','守塔、打捞 ＋20　星图 ＋6　航印 ＋3','港星 ＋4　挑战旗 ＋4']
const awardName=i=>['前 50%','前 20%','前 10%','第 1 名'][i]
const img=(key,w=32)=>'<canvas aria-hidden="true" data-img="'+key+'" style="width:'+w+'px;height:'+w+'px"></canvas>'
const btn=(key,title,style='')=>'<button type="button" data-act="'+key+'" class="'+style+'">'+title+'</button>'

export function honorPanel(images,api){
  let dialog,root,main,kind=0,item=0,page=-1,section='score',other='',preview=-1,info='',working=false
  const visible=()=>!!dialog?.open
  const close=()=>{dialog?.close();dialog?.remove();dialog=null}
  function draw(el){

  const {width:w,height:h}=el.getBoundingClientRect()
  if(!w||!h)return
  el.width=w*2;el.height=h*2
  const c=el.getContext('2d'),p=new Paint(c,images),key=el.dataset.img
  c.scale(2,2)
  if(key.startsWith('wear'))return awardArt(p,Number(key.slice(4)),w/2,h/2,w*.9)
  if(key.startsWith('pet'))return portrait(p,Number(key.at(-1)),w/2,h/2,w*.92)
  if(key.startsWith('race'))return paintLeague(p,key,w,h)
  if(!key.startsWith('sea'))return artPart(p,key,w/2,h/2,w*.85)
  const scale=Math.max(w/764,h/508)
  p.crop(images.night,2,2,764,508,(w-scale*764)/2,(h-scale*508)/2,764*scale,508*scale)
  const shade=c.createLinearGradient(0,0,w,0)
  shade.addColorStop(0,'#04162bfc');shade.addColorStop(.51,'#041c35dc');shade.addColorStop(1,'#0a36451f')
  c.fillStyle=shade;c.fillRect(0,0,w,h)
  const x=w*.765,y=h*.56,s=Math.min(w*.37,h*.82)
  const worn=Number(key.slice(3))
  if(worn===8)awardArt(p,worn,x-s*.45,y+s*.1,s*.85)
  artPart(p,'boat',x,y,s)
  if(worn!==8&&worn>=0)awardArt(p,worn,x-s*.1,y-s*.24,s*.53)
  else if(worn<0){
    const g=api.state().game?.growth,lead=g?.squad?.[0]
    if(lead)p.sprite(person(lead,g.families[lead]).index,x+s*.23,y+s*.3,s*.53)
  }
  }
  const redraw=()=>{if(visible())for(const el of root.querySelectorAll('canvas'))draw(el)}
  function open(){
    if(visible())return
    kind=0;item=0;section='score';page=-1;other='';info=''
    dialog=document.createElement('dialog')
    dialog.id='honors';dialog.setAttribute('aria-label','冒险榜')
    dialog.style.cssText='margin:0;width:100%;height:100%;max-width:none;max-height:none;overflow:auto;overscroll-behavior:contain;padding:0;border:none;background:#061a2c;touch-action:pan-y;user-select:none'
    const host=document.createElement('div')
    root=host.attachShadow({mode:'open'})
    root.innerHTML='<style>'+css+'</style><main></main>'
    main=root.querySelector('main')
    // A canvas pointerup may open the dialog before its synthetic click. Require a fresh press.
    let pressed
    main.addEventListener('pointerdown',e=>{pressed=e.target.closest('button')?.dataset.act})
    main.addEventListener('pointercancel',()=>{pressed=undefined})
    main.addEventListener('click',e=>{
      const k=e.target.closest('button')?.dataset.act
      if(k&&(!e.detail||k===pressed))void act(k)
      pressed=undefined
    })
    dialog.append(host);document.body.append(dialog)
    dialog.addEventListener('cancel',e=>{e.preventDefault();act('back')})
    dialog.addEventListener('close',()=>window.removeEventListener('resize',redraw))
    window.addEventListener('resize',redraw)
    dialog.showModal();refresh()
  }
  const chips=(label,v)=>'<span>'+label+' <b>'+v+'</b></span>'
  function goal(d,w){
    const g=d.game?.growth,v=d.game?.voyage,count=g?.clears.length||0
    const marks=w.marks
    const n=(key,len)=>Array.from({length:len},(_,i)=>Number(!!marks[key+i])).reduce((a,b)=>a+b,0)
    const aim=item||(count>=19&&n('B',3)<3?3:count&&n('G',12)<Math.ceil(count/6)*3?4:count===24?5:1)
    const list=[
      [chips('四岛',n('R',24)+'/24')+chips('港口',n('R',35)-n('R',24)+'/11'),'去冒险'],
      [chips('伙伴',n('P',10)+'/10')+chips('终形',n('V',10)+'/10'),'看伙伴'],
      [chips('外观',n('C',4)+'/4')+chips('结伴',n('B',3)+'/3')+chips('立功',[0,1,2].reduce((s,i)=>s+Math.min(2,n('H'+i+'.',11)),0)+'/6'),'小游戏 · 找伙伴'],
      [chips('守塔',n('K',4)+'/4')+chips('打捞',n('D',2)+'/2')+chips('星图',n('G',12)+'/12')+chips('航印',n('X',36)+'/36'),'小游戏 · 解谜'],
      [chips('星星',w.items[4]/4-n('F',12)+'/33')+chips('旗帜',n('F',12)+'/12'),'去归航']
    ][aim-1]
    const locked=aim===3&&count<19||aim===4&&!count||aim===5&&count<6
    const target=locked?1:aim
    const action=!d.playing?'回到船上':v?.suspended?'继续战斗':locked?'先去闯关':list[1]
    return '<div class="event"><div>'+img(icons[aim-1],47)+'<div><h2>'+name(aim)+'　'+w.items[aim-1]+' / '+limits[aim-1]+'</h2><small>'+terms[aim-1]+'</small></div></div><div class="chips">'+list[0]+'</div><div class="flow">'+btn('go-'+target,action+' ›','cta')+btn('log','记录')+'</div></div>'
  }
  function score(d){
    const confirmed=d.windows[kind],waiting=!kind&&d.enabled&&d.queued&&d.local.points>confirmed.points
    const w=waiting?{...confirmed,...d.local,marks:d.localMarks}:confirmed,n=w.points,t=tier(n),q=d.windows[0]
    const b=d.enabled&&d.board?.k===kind&&d.board.item===item?d.board:undefined
    const pos=b?.pos
    const sync=!d.enabled?'本机':d.away?'离线':d.queued?'待传 '+d.queued:!d.view?'连接中':d.view.visible?'已同步':'仅自己'
    const points=waiting?'　☁ ＋'+(n-confirmed.points):''
    const reward=pos&&kind===0&&!item?awards(pos,b.n):0
    const summary=(d.away&&pos&& !waiting?'上次 · ':'')+(pos?(b.tie?'并列第 ':'第 ')+pos+' 名'+(b.gap?'　差 '+b.gap+' 分并列':''):waiting?'本机新成绩':w.trial?'试航季':!d.enabled?'本机冒险':!d.view?.visible?'个人航程':!w.active?'本期未出发':b?.n<10?'集结中':'冒险成绩')
    return '<div class="grid"><section class="panel"><div class="menu">'+period.map((s,i)=>btn('time-'+i,s,kind===i?'sel':'')).join('')+'</div>'+
      '<div class="hero"><canvas data-img="sea'+d.wear+'"></canvas><div class="flow">'+img('raceBadge_'+Math.max(t,0),25)+(kind?period[kind]+'收获':ranks[t]||'见习')+'</div>'+
      '<div class="score">'+n+' <span>/ 1000</span></div><div class="rank">'+summary+'</div><div class="gap">'+sync+points+'　至 '+date(w.until-1).slice(5)+'</div></div>'+
      '<div class="stats">'+titles.map((s,i)=>btn('tab-'+(i+1),img(icons[i],31)+s+'<b>'+w.items[i]+'</b><span class="rail" style="width:80%;margin:0"><i style="width:'+100*w.items[i]/limits[i]+'%"></i></span>',item===i+1?'sel':'')).join('')+'</div>'+
      goal(d,w)+btn('treasure',img('chest',48)+'<span><b>赛季宝箱</b><small>'+
        (reward?'当前预览 · '+ornaments[reward-1]:!q.active?'完成一次冒险':tier(q.points)<5?'再得 '+(thresholds[tier(q.points)+1]-q.points)+' 分 · '+ranks[tier(q.points)+1]:'灯塔大师')+'</small></span>›','treasure')+
      '</section>'+leaders(d,w,b)+'</div>'
  }
  function leaders(d,w,b){
    const v=d.view,list=b?.rows||[],peer=list.find(x=>x.alias===other)||list.find(x=>!x.me)
    const shown=list.length?'<div class="list">'+list.map(r=>btn('peer-'+r.alias,
      '<i>'+r.pos+'</i>'+img(r.wear>=0?'wear'+r.wear:'boat',34)+'<strong>'+r.alias+'</strong><b>'+r.score+'</b>›','row'+(r.me?' own':'')+(peer===r?' see':''))).join('')+'</div>':
      '<div class="event"><div>'+img(d.enabled?'raceCup':'boat',56)+'<div><h2>'+(!d.enabled?'本机冒险':d.away?'等待联网':!b?'正在同步':b.trial?'试航季':b.n+' / 10 艘船')+'</h2><small>'+
      (!d.enabled?'全服榜在账号版开启':d.away?'成绩保存在本机':!b?'点亮新的航迹':b.trial?'先拿船徽，下季开始排名':'满 10 艘船显示名次')+'</small></div></div></div>'
    const delta=peer?'<div class="delta"><div class="bar"><small class="mint">我的船</small><b>'+peer.alias+'</b></div>'+
      titles.map((title,i)=>{
        const me=w.items[i],them=peer.items[i],max=Math.max(1,me,them)
        return '<div>'+title+'<span><em style="width:'+me/max*100+'%"></em><em style="width:'+them/max*100+'%"></em></span><b><span class="mint">'+me+'</span> / '+them+'</b></div>'
      }).join('')+'</div>':''
    const nav=d.enabled?'<div class="nav">'+btn('near','附近',page<0?'sel':'')+btn('top','前列',page>=0?'sel':'')+'</div>':''
    return '<section class="panel"><div class="bar"><h2>'+period[kind]+' · '+name(item)+'榜</h2>'+nav+'</div>'+
      (item?'<div class="flow more">'+btn('tab-0','‹ 综合榜')+btn('refresh','刷新')+'</div>':'')+
      shown+(b?.page>=0&&b.n>30?'<div class="flow more">'+(b.page?btn('prev','上一页'):'')+chips('页',b.page+1)+' / '+Math.ceil(b.n/30)+(30*(b.page+1)<b.n?btn('next','下一页'):'')+'</div>':'')+
      delta+'<div class="flow more">'+btn('history','纪念册')+(d.enabled?btn('refresh',d.away?'重新连接':'刷新'):'')+'</div>'+
      (v?'<footer>'+v.alias+'　'+(v.visible?'公开':'仅自己')+'</footer>':'')+'</section>'
  }
  function treasure(d){
    const q=d.windows[0],count=d.view?.prize||0,unlocked=i=>i<6?d.peak>=i:count>i-6
    const p=preview
    return '<section class="panel"><div class="hero"><canvas data-img="sea'+p+'"></canvas><h2>'+prizes[p]+'</h2><div class="score">'+q.points+' <span>分</span></div><div class="rank">'+
      (p===d.wear?'已装备':unlocked(p)?'已获得':p<6?thresholds[p]+' 分':'预览 · '+awardName(p-6))+'</div></div>'+
      '<div class="shelf">'+prizes.map((v,i)=>btn('see-'+i,img('wear'+i,57)+v+'<small>'+(unlocked(i)?d.wear===i?'已装备':'✓':i<6?thresholds[i]+' 分':awardName(i-6))+'</small>',(unlocked(i)?'yes ':'')+(p===i?'sel':''))).join('')+'</div>'+
      '<div class="flow more">'+btn('history','纪念册')+(unlocked(p)?btn('wear-'+(p===d.wear?10:p),p===d.wear?'卸下':'装到船上','cta'):btn('go-1',d.playing?'继续冒险':'回到船上','cta'))+'</div>'+
      '<footer>船徽达标即得 · 全服装饰在完整赛季封榜后发放</footer></section>'
  }
  function records(d){
    const v=d.view
    if(section==='history'){
      const old=v?.past
      return '<section class="panel"><div class="flow">'+img('chest',58)+'<h2>'+(prizes[d.peak]||'冒险启程')+'</h2></div>'+
        (v?.archive.length?v.archive.map(r=>'<div class="ticket"><div class="bar"><b>'+date(r.start)+' · '+['赛季','月','周'][r.k]+'</b>'+r.points+' 分</div>'+
          '<div class="chips">'+(r.closed?(r.trial?'试航季':r.final?Object.entries(r.final).map(([k,[pos]])=>chips(['综合',...titles][['points','a','b','c','d','e'].indexOf(k)],'第 '+pos)).join(''):'个人纪念'):'结算中')+'</div>'+
          (r.prize?'<div class="flow">'+img('wear'+(r.prize+5),35)+ornaments[r.prize-1]+'</div>':'')+'</div>').join(''):'<div class="ticket">本季　'+d.windows[0].points+' 分</div>')+
        (old&&(old.week||old.fleet||old.old.length)?'<h2>往日航程</h2><div class="chips">'+chips('双潮奖',old.week)+chips('四港与星野',old.fleet)+old.old.map(r=>chips(date(r.start),'船徽 × '+r.mask.toString(2).replaceAll('0','').length)).join('')+'</div>':'')+'</section>'
    }
    return '<section class="panel"><h2>冒险足迹</h2>'+
      (d.skew?'<small>旧季已结束，未计入的挑战可再玩一次</small>':'')+
      (v?.logs?.length?v.logs.map(r=>'<div class="bar ticket"><div>'+reason[r.goal[0]]+' '+(r.goal[1]+1)+'<small>'+date(r.at)+' · '+states[r.state]+'</small></div>'+
        (r.appeal?'已申请':btn('ask-'+r.id,'申请复核'))+'</div>').join(''):'<div class="chips">'+titles.map((t,i)=>chips(t,d.local.items[i])).join('')+'</div>')+
      (v?.logs.some(r=>r.state==='waiting')?'<footer>待补证 · 回岛重过守塔，补齐冒险足迹</footer>':'')+'</section>'
  }
  function refresh(){
    if(!visible())return
    const d=api.state(),y=dialog.scrollTop,scroll=main.querySelector('.list')?.scrollTop||0
    const title=section==='score'?(d.enabled?'全服冒险榜':'我的冒险榜'):section==='treasure'?'赛季宝箱':section==='log'?'冒险足迹':'纪念册'
    main.innerHTML='<header><div class="flow">'+img('raceCup',32)+'<h1>'+title+'</h1></div><div class="nav">'+(section==='score'?btn('treasure','宝箱'):'')+btn('back','‹ 返回')+'</div></header>'+
      (info?'<div role="status" class="msg">'+info+'</div>':'')+(section==='score'?score(d):section==='treasure'?treasure(d):records(d))
    redraw()
    dialog.scrollTop=y
    const list=main.querySelector('.list')
    if(list)list.scrollTop=scroll
  }
  async function act(key){
    if(key==='back'&&section==='score')return close()
    if(working)return
    const d=api.state(),[k,j]=key.split('-'),n=Number(j)
    info=''
    if(k==='go'){close();api.go(n);return}
    if(k==='back')section='score'
    else if(k==='refresh'){void api.retry();return}
    else if(k==='treasure'){preview=d.wear>=0?d.wear:Math.max(d.peak,0);section=k}
    else if(k==='history'||k==='log')section=k
    else if(k==='see'){preview=n;refresh();return}
    else if(k==='peer'){other=j;refresh();return}
    else if(k==='wear'||k==='ask'){
      working=true
      try{await api.action(k==='wear'?'wear':'appeal',k==='wear'?{wear:n===10?-1:n}:{event:j});info=k==='ask'?'已申请复核':n===10?'已卸下':'已装备'}
      catch{info='联网后重试'}
      finally{working=false}
    }else{
      page=k==='next'?d.board.page+1:k==='prev'?d.board.page-1:k==='top'?0:-1
      if(k==='time')kind=n
      if(k==='tab')item=item===n?0:n
      other=''
      refresh()
      const target=main.querySelectorAll('.panel')[1]
      if(k!=='time'&&k!=='tab')target?.scrollIntoView({block:'nearest'})
      await api.load(kind,item,page)
      const list=main.querySelector('.list')
      if(list)list.scrollTop=0
      return
    }
    refresh();if(visible())dialog.scrollTop=0
  }
  return {open,close,refresh,get visible(){return visible()},get selection(){return [kind,item,page]}}
}
