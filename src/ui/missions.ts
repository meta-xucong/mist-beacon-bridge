import {workSteps,instruction,verbs} from './errands.ts'
import {panel,tablet,medallion} from './atelier.ts'
import {emblem} from './emblem.ts'
import {petPlans} from './tower.ts'
import {mark} from './locks.ts'
import {type Frame,person} from './model.ts'
import {spread,Paint,gold,paper,white,ink,mint} from './paint.ts'
import {paragraph} from './quiz.ts'
import {backdrop} from './harbor.ts'
import {family,home,lands,stage} from '../domain/content.ts'
import {gifts,skillLabel} from '../domain/tactics.ts'

const chapters=[['F','伙伴委托','带一位伙伴出海，解锁新本领'],['R','灯塔救援','重返点亮的塔，救回迷航小船'],['T','终章挑战','集齐四枚星章，升起星帆']]
function moveStrip(p:Paint,id:string,x:number,y:number,lead:string){
  const patterns:Record<string,string>={R1:'wg',T1:'wgwg',R2:'xs',T2:'xxb',R3:'hb',T3:'bhb',R4:'lgb',T4:'lgb2'}
  const pattern=patterns[id]??petPlans[id]
  for(const [j,k] of [...pattern].entries()){
    const xx=x+(j-(pattern.length-1)/2)*63
    if(j)p.icon('go',xx-31,y,15,mint)
    p.circle(xx,y,22,'#0a3450',k==='w'?gold:'#75b9d5',2)
    if(k==='w'){
      p.line([xx-14,y+8,xx+1,y-12,xx+13,y-12,xx+7,y-5,xx+14,y+8],'#fc905f',0,true)
      p.line([xx-14,y+8,xx+1,y-12,xx+13,y-12],paper,2)
    }else if(k==='x')p.icon('swap',xx,y,29,gold)
    else if(k==='s')p.icon('ship',xx,y,28,gold)
    else if(k==='h'){
      p.box(xx-15,y+5,30,7,3,ink,paper)
      p.box(xx-14,y+6,14,5,3,gold)
      mark(p,'火',xx,y-6,10,'#ff8243')
    }else if(k==='2')p.text('×2',xx,y,19,gold)
    else emblem(p,id.startsWith('F')?id:lead,'lgb'.indexOf(k),xx,y+19,38)
  }
}
export function dispatch(p:Paint,u:Frame,w:number,h:number){
  if(!['dispatch','jobs','casefile','briefing','abandon'].includes(u.panel))return false
  const m=u.model,{side,width:W,gap,left:x,center:c}=spread(w,h,474)
  const y=(h-(side?212:512))/2,L=x+16,B=W-32
  const image=(index:number,top:number,height:number)=>{
    p.c.save();p.c.beginPath();p.c.rect(L,y+top,B,height);p.c.clip()
    p.c.translate(L,y+top);backdrop(p,index,B,height);p.c.restore()
    p.box(L,y+top,B,height,0,p.grad(y+top,height,'#05142905','#031f3977','#04192eea'))
  }
  const label=(s:string,top:number,col=paper,sz=16)=>p.text(s,c,y+top,sz,col,'center',B-8)
  const title=(t:string)=>{
    p.heading=t
    panel(p,x,y,W,side?212:512)
    p.text(t,c,y+33,22,paper,'center',W-104)
    const b=y+32+p.button('close','返回',x+W-56,y+8,48,48)
    medallion(p,x+W-32,b,17);p.icon('exit',x+W-32,b,18)
    p.line([L,y+62,L+B,y+62],'#39697e')
  }
  const art=(id:string)=>m.roster.find(f=>f.id===id)??person(id)
  const item=m.quests.find(q=>q.id===(u.panel==='briefing'?m.job?.id:u.focus))
  const starCount=m.earned.filter(id=>id.startsWith('T')).length
  if(u.panel==='dispatch'){
    title('港口救援站')
    image(11,74,121)
    p.sprite(m.player.index,L+B*.20,y+185,94)
    const cx=L+B*.68
    for(let i=0;i<4;i++){
      const sx=cx+(i-1.5)*32
      p.circle(sx,y+122,13,'#092840',m.earned.includes('T'+(i+1))?gold:'#6697a8')
      p.star(sx,y+122,10,m.earned.includes('T'+(i+1))?gold:'#517382')
    }
    p.text(m.starSail?'星帆已升起':'归航星章  '+starCount+' / 4',cx,y+162,17,paper,'center',B*.58,800,ink)
    const offset=side?(h-300)/2:0
    if(side)panel(p,x+gap,offset,W,300)
    chapters.forEach(([key,name],i)=>{
      const L=x+16+gap,y=side?offset-190:(h-512)/2
      const list=m.quests.filter(q=>q.id.startsWith(key))
      const by=y+206+79*i+p.button('jobs-'+key,name,L,y+206+79*i,B,70)
      tablet(p,L,by,B,70,'#235770','#103950',i===0?gold:'#497488',i===0)
      p.sprite(i===0?4:i===1?15:42,L+36,by+61,54)
      p.text(name,L+70,by+21,18,gold,'left',B-140)
      p.text(list.filter(q=>q.done).length+' / '+list.length+'  ›',L+B-12,by+21,15,mint,'right')
      const dx=Math.min(21,(B-108)/Math.max(1,list.length))
    list.forEach((job,j)=>{
      const X=L+78+j*dx
      p.circle(X,by+47,6,job.done?mint:ink,job.lock?'#476484':paper,1.4)
      if(job.done)p.icon('check',X,by+47,10,ink)
    })
    if(i===2)p.star(L+B-24,by+47,11,gold)
    else p.icon(i?'ship':'heart',L+B-24,by+47,21,i?paper:mint)
    })
    if(m.quests.every(a=>a.lock))p.pill('home','继续主线',L+gap,side?offset+244:y+450,B,48,true)

    return true
  }
  if(u.panel==='jobs'){
    const list=m.quests.filter(q=>q.id.startsWith(u.focus)).sort((a,b)=>Number(!!a.lock)-Number(!!b.lock))
    title(chapters.find(a=>a[0]===u.focus)![1]+'  '+list.filter(t=>t.done).length+'/'+list.length)
    list.slice(5*u.tab,5*u.tab+5).forEach((q,j)=>{
      const by=y+76+70*j,dy=by+p.button((q.lock?'unlock-':'inspect-')+q.id,q.lock||q.title,L,by,B,62)
      p.box(L,dy,B,62,12,q.lock?'#0b2c43':q.done?'#174f54':'#1d4865',q.done?'#61b9a4':q.lock?'#34546b':'#8e9880')
      const k=home(q.node)
      p.sprite(q.pet?art(q.pet).index:k?39+k:15,L+34,dy+57,54)
      p.text(q.title,L+68,dy+19,17,q.lock?'#bdd3dd':paper,'left',B-137)
      p.text(q.lock||q.prize+'  ·  '+(q.pet?family(q.pet).forms[0]:lands[k].name),L+68,dy+44,14,q.done?mint:'#bfdae4','left',B-80)
      if(q.lock)p.icon('lock',L+B-23,dy+19,20,'#afc7d4')
      else p.text(q.done?'已收集':'可出发',L+B-12,dy+19,14,q.done?mint:gold,'right')
    })
    if(list.length>5)p.pill('page-'+(u.tab?0:1),u.tab?'‹  前五位':'后五位  ›',L,y+441,B,48,true)
    else{
      label(u.focus==='T'?'另需两道独立首答正确，可用熟题。':'先点亮对应灯塔，再来挑战。',393,mint,15)
      p.pill('back','返回救援站',L,y+435,B,48)
    }
    return true
  }
  if(u.panel==='abandon'&&m.job){
    title('结束本次救援？')
    image([0,4,7,9][home(m.job.node)],74,132)
    label(m.job.title,244,gold,20)
    label('已答的题和学习记录会保留。',288)
    label('本次不领信物，下次从头出发。',323,mint)
    p.pill('back','继续救援',L,y+362,B,52,true)
    p.pill('giveUp','结束并回海图',L,y+430,B,52,false,17,m.pending)
    return true
  }
  if(!item)return false
  const q=item,k=home(q.node),pet=q.pet&&art(q.pet),inBattle=u.panel==='briefing'
  title(q.title)
  image([0,4,7,9][k],74,119)
  p.sprite(pet?pet.index:k?39+k:15,L+B*.22,y+190,105)
  p.text(pet?pet.name:lands[k].name,L+B*.68,y+116,20,white,'center',B*.57,800,ink)
  p.text(q.pet?q.prize:q.node+'    '+stage(q.node).name,L+B*.68,y+157,15,paper,'center',B*.58,700,ink)
  if(inBattle){
    label(m.achieved?'目标达成，继续消雾！':m.work?'下一步 · '+verbs[q.id]['LGB'.indexOf(m.work.next)]:'本次救援目标',227,gold,18)
    if(m.work)workSteps(p,q.id,c,y+267,B,m.work.at,m.moves)
    else moveStrip(p,q.id,c,y+267,m.player.id)
    label(m.work?(q.id==='F05'||q.id==='F09'?instruction(q.id):q.story):q.goal,310,white,15)
    label(m.work?q.prize:q.elite?m.answerGoal+'  ·  '+(m.tactic||'战术已达标'):'完成目标并清雾即可领取信物',345,mint)
    label(m.work?'':m.art||'每次委托由一位伙伴独自完成。',384,paper,15)
    const half=(B-8)/2
    if(m.pending)p.pill('back','继续救援',L,y+429,B,51,true)
    else{
      p.pill('go-abandon','结束救援',L,y+429,half,51)
      p.pill('back','继续救援',L+half+8,y+429,half,51,true)
    }
    return true
  }
  paragraph(p,q.done?q.end:q.story,c,y+230,B-6,58,white,17)
  if(pet&&q.done){
    const id=pet.id,style=m.styles[id]??'signature'
    label(q.prize+'    ·    '+pet.form+' 阶本领',281,gold,17)
    label(skillLabel(id,{style,level:pet.form}),315,mint,15)
    const bw=(B-9)/2
    p.pill('train-signature',gifts[id][0]+(style==='signature'?'  ✓':''),L,y+345,bw,48,style==='signature',16,style==='signature')
    p.pill('train-support',style==='support'?'同舟  ✓':'同舟 · 治疗',L+bw+9,y+345,bw,48,style==='support',16,style==='support')
  }else{
    label((q.done?'已收藏  ':'奖励  ')+q.prize+(pet?' · 解锁'+gifts[pet.id][0]:''),280,gold,17)
    if(pet)workSteps(p,q.id,c,y+322,B,0)
    else moveStrip(p,q.id,c,y+322,m.player.id)
    label(pet?(q.id==='F05'||q.id==='F09'?instruction(q.id):'答对一题，做两步'):q.goal,361,white,15)
    if(q.lock||!m.eligible)label(q.lock||'请先在家庭区开放练习',391,mint,15)
    else if(q.elite)label('还需独立答对两道题',391,mint,15)
    else if(!pet){
      p.icon('book',c-60,y+396,25,paper);p.icon('go',c-30,y+396,19,mint)
      for(const j of [0,1])p.icon('sword',c+j*31,y+396,24,gold)
      p.icon('ship',c+72,y+396,27,mint)
    }
  }
  if(q.lock)p.pill('unlock-'+q.id,'去解锁',L,y+430,B,52,true)
  else if(!m.eligible)p.pill('go-permit','恢复练习范围',L,y+430,B,52,true)
  else p.pill('embark-'+q.id,q.done?'再次出发':q.lock?'尚未开放':'出发救援',L,y+430,B,52,true,18,!!q.lock||!m.eligible||!!m.suspended||m.screen!=='map')
  return true
}
