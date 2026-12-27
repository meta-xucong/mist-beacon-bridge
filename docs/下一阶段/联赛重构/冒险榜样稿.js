import {Paint} from '../../../src/ui/paint.ts'
import {portrait} from '../../../src/ui/wildArt.ts'
import {artPart} from '../../../src/ui/atelier.ts'
import {paintLeague} from '../../../src/accounts/raceArt.js'
import {start,me,example,action,order,prizes,grades,grade,reward,labels,caps,gates} from './冒险榜规则.mjs'
const $=s=>document.querySelector(s),app=$('#app'),modal=$('#prizes')
const images={},icons=['boat','pet1','pet2','star','raceFlag_2']
const events=[
 ['潮落月湾','遇见月贝兔','和它碰爪','稀有 ＋40'],
 ['回旋浪','月贝兔捞珠反击','捞珠过关','立功 ＋20 · 两星 ＋8'],
 ['双月潮','换一处再救场','再救一次','立功 ＋20 · 两星 ＋8'],
 ['第 5 张星图','走通新图，拿到早飞印','早飞','解谜 ＋9'],
 ['第 5 张星图','晚些展开双翼','晚飞','解谜 ＋3'],
 ['第 5 张星图','留着双翼抵达','留翼','解谜 ＋3'],
 ['本次样稿','月贝兔与星图已点亮','重新体验','已收齐这组目标']
]
let done=0,sent=0,online=true,by=-1,top=false,other=-1,msg=''
const record=n=>({...me([...start,...action.slice(0,n).flat()]),pet:n?2:1})
const board=()=>order([record(sent),...example],by)
const total=()=>order([record(sent),...example]).find(s=>!s.id).rank
const img=(key,w=32)=>'<canvas aria-hidden="true" data-img="'+key+'" style="width:'+w+'px;height:'+w+'px"></canvas>'
const btn=(key,title,style='')=>'<button type="button" data-act="'+key+'" class="'+style+'">'+title+'</button>'
const signed=n=>n>0?'＋'+n:n<0?'−'+(-n):'0'
function draw(el){
  const {width:w,height:h}=el.getBoundingClientRect()
  if(!w||!h)return
  el.width=w*2;el.height=h*2
  const c=el.getContext('2d'),p=new Paint(c,images),key=el.dataset.img
  c.scale(2,2)
  if(key.startsWith('pet'))return portrait(p,Number(key.at(-1)),w/2,h/2,w*.92)
  if(key.startsWith('race'))return paintLeague(p,key,w,h)
  if(!key.startsWith('sea'))return artPart(p,key,w/2,h/2,w*.85)
  const scale=Math.max(w/764,h/508)
  c.drawImage(images.night,2,2,764,508,(w-scale*764)/2,(h-scale*508)/2,764*scale,508*scale)
  const shade=c.createLinearGradient(0,0,w,0)
  shade.addColorStop(0,'#04162bfc');shade.addColorStop(.51,'#041c35dc');shade.addColorStop(1,'#0a36451f')
  c.fillStyle=shade;c.fillRect(0,0,w,h)
  const x=w*.765,y=h*.56,s=Math.min(w*.37,h*.82)
  if(key==='seaPrize'&&total()<=10){
    for(let k=0;k<16;k++)p.star(x-s*(.75-k*.035),y+s*(.30+.05*Math.sin(k)),(k%3+1)*1.6,k%2?'#67f3ff':'#fbb0fa')
  }
  artPart(p,'boat',x,y,s)
  if(key==='seaPrize')paintLeagueAt(p,x+s*.11,y-s*.28,s*.34)
  else portrait(p,done?2:1,x+s*.28,y+s*.07,s*.54)
}
function paintLeagueAt(p,x,y,size){
  p.c.save();p.c.translate(x-size/2,y-size/2);paintLeague(p,'raceFlag_2',size,size);p.c.restore()
}
const redraw=()=>document.querySelectorAll('canvas').forEach(draw)
function display(){
  const r=record(sent),pending=record(done).points-r.points,g=grade(r.points),rows=board()
  const pos=rows.findIndex(a=>!a.id),mine=rows[pos],rank=total(),event=events[done]
  const away=rows.find(a=>a.id===other&&a.id!==0)||rows[Math.max(0,pos-1)]||rows[1]
  const window=top?rows.slice(0,5):rows.slice(Math.max(0,pos-2),pos+3)
  if(!window.some(a=>a.id===0))window.push(mine)
  const earned=reward(rank,100).at(-1)
  app.innerHTML='<header><div class="flow">'+img('raceCup',44)+'<div><h1>全服冒险榜</h1><small>设计样稿 · 100 艘示例船</small></div></div>'+
    '<div class="nav">'+btn('net',online?'模拟断网':'联网补传',online?'':'sel')+btn('reset','重置')+'</div></header>'+
    '<div class="grid"><section class="panel"><div class="hero"><canvas data-img="sea"></canvas>'+
    '<div class="flow">'+img('raceBadge_'+g,29)+'晴汐号 · '+grades[g]+'</div>'+
    '<div class="score">'+r.points+' <span>/ 1000</span></div><div class="rank">'+(online?'本季':'上次同步')+' · 第 '+rank+' 名</div>'+
    '<div class="gap">'+(pending?'☁ 待传 ＋'+pending+' 分':g===5?'最高段位':'距'+grades[g+1]+'还有 '+(gates[g+1]-r.points)+' 分')+'</div></div>'+
    '<div class="stats">'+labels.map((name,i)=>btn('cat'+i,img(icons[i],30)+name+'<b>'+r.items[i]+'</b>',i===by?'sel':'')).join('')+'</div>'+
    '<div class="event"><div>'+img(done>=3?'star':'pet2',68)+'<div><small>'+event[0]+'</small><h2>'+event[1]+'</h2><small class="mint">'+event[3]+'</small></div></div>'+
    '<div class="flow">'+btn('earn',event[2]+' →','cta')+(done?btn('again','再遇同一只'):'')+'</div></div>'+
    '<div role="status" class="msg">'+(msg||'碰爪，看看名次怎么变')+'</div>'+
    btn('reward',img('chest',48)+'<span><small>若按当前名次结算</small><b>'+earned+' · 第 '+rank+' 名</b></span>预览 ›','treasure')+
    '</section><section class="panel"><div class="bar"><h2>'+(by===-1?'赛季总榜':labels[by]+'榜')+'</h2><nav class="nav">'+
    (by!==-1?btn('all','总榜'):'')+btn('near','附近',!top?'sel':'')+btn('top','前列',top?'sel':'')+'</nav></div>'+
    '<div class="list">'+window.map(a=>btn('peer'+a.id,'<i>'+a.rank+'</i>'+img('pet'+a.pet,36)+'<strong>'+a.name+'</strong><b>'+a.value+'</b> ›','row '+(!a.id?'own':a.id===away.id?'sel':''))).join('')+'</div>'+
    '<div class="delta"><div class="bar"><small class="mint">我的船 · '+mine.value+'</small><small class="gold">'+away.name+' · '+away.value+'</small></div>'+
    labels.map((name,i)=>'<div>'+name+'<span><em style="width:'+100*r.items[i]/caps[i]+'%"></em><em style="width:'+100*away.items[i]/caps[i]+'%"></em></span><b><span class="mint">'+r.items[i]+'</span>　'+away.items[i]+'</b></div>').join('')+
    '<small>'+(away.value===mine.value?'成绩并列':away.value>mine.value?'再得 '+(away.value-mine.value)+' 分追平'+away.name:'领先'+away.name+' '+(mine.value-away.value)+' 分')+'</small></div></section></div>'+
    '<footer>雾海灯塔队　·　仅演示，不连接服务器，不读取存档。点五个图标看分榜，点船名比一比。</footer>'
  redraw()
}
function preview(){
  const place=total(),got=reward(place,100)
  modal.innerHTML='<div class="bar"><h2>赛季宝箱 · 预览</h2>'+btn('close','关闭')+'</div>'+
    '<div class="hero"><canvas data-img="seaPrize"></canvas><small>当前总榜</small><h2>第 '+place+' 名</h2><p>'+got.at(-1)+'</p></div>'+
    prizes.map((title,i)=>'<div class="reward '+(i<got.length?'yes':'')+'">'+img(['raceFlag_2','moon','star','raceCup'][i])+'<span>'+title+'</span><span>'+['前 50%','前 20%','前 10%','第 1 名'][i]+' '+(i<got.length?'✓':'○')+'</span></div>').join('')+
    '<small>封榜后按最终名次自动送到船上，同名次同奖。</small>'
  modal.showModal();redraw()
}
function reset(){done=sent=0;online=true;by=-1;top=false;other=-1;msg=''}
function click(k){
  const before=total(),pts=record(sent).points
  if(k==='reward')return preview()
  if(k==='close')return modal.close()
  if(k==='reset'||k==='earn'&&done===action.length)reset()
  else if(k==='earn'||k==='net'){
    if(k==='net')online=!online
    else done++
    if(online){
      sent=done
      const change=record(sent).points-pts
      msg=change?signed(change)+' 分　总榜第 '+before+' → 第 '+total()+' 名':'已联网 · 成绩已同步'
      if(change){by=-1;top=false;other=-1}
    }else msg=done===sent?'已断网 · 继续冒险':'已存在本机 · 联网后再更新名次'
  }else if(k==='again'){
    const check=me([...start,...action.slice(0,done).flat(),...action[0]])
    msg='月贝兔已收录 · 本次 ＋'+(check.points-record(done).points)+' 分'
  }else{
    msg=''
    if(k.startsWith('peer'))other=+k.slice(4)||-1
    else{
      other=-1
      if(k==='top'||k==='near')top=k==='top'
      else {const n=k==='all'?-1:+k.slice(3);by=by===n?-1:n;top=false}
    }
  }
  display()
}
document.addEventListener('click',e=>{
  const k=e.target.closest('button')?.dataset.act
  if(k)click(k)
})
addEventListener('resize',redraw)
async function boot(){
  await Promise.all(Object.entries(atlas).map(async([k,data])=>{
    const img=new Image();img.src=data;await img.decode();images[k]=img
  }))
  document.body.style.backgroundImage='linear-gradient(#03182cca,#031727ec),url('+images.cove.src+')'
  display()
}
boot().catch(e=>{app.textContent='请先生成完整的离线样稿。';console.error(e)})
