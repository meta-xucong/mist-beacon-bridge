import {talentAtSea} from '../domain/tactics.ts'
import {pathKeys,pathPreview,pathPose} from './paths.ts'
import {personalResult,type Weekly} from '../platform/week.ts'
import {harborBadge,helped} from './harborLife.ts'
import {relic} from './tideArt.ts'
import {artPart,panel,medallion,tablet} from './atelier.ts'
import {breaker,cloud} from './weather.ts'
import {emblem} from './emblem.ts'
import {adorn} from './discovery.ts'
import {age,stream,glow,corona,spray,celebration,islandLight} from './shine.ts'
import {mark,marks} from './locks.ts'
import {crown,footprint} from './keepsakes.ts'
import {bookSample} from './model.ts'
import {drawPicture,lamps,token} from './pictures.ts'
import {familyPanel} from './family.ts'
import {guidePage} from './guide.ts'
import {dispatch} from './missions.ts'
import {coach} from '../domain/coaching.ts'
import {lessonCue} from '../domain/lessonCue.ts'
import {answers,paragraph,handsOn,helpLabel,originalTask,zoomLabel} from './quiz.ts'
import {Paint,gold,paper,white,mint,ink} from './paint.ts'
import {type Frame,person} from './model.ts'
import {displaySource,courses,lands,campaign,families,points,question} from '../domain/content.ts'
import {reasons} from '../domain/school.ts'
import {flourish,finales} from './effects.ts'
import {backdrop} from './harbor.ts'

function soloBoard(p:Paint,w:Weekly,l:number,y:number,b:number){
  const c=l+b/2,r=w.match,win=r?.phase==='win',score=win?r.score:undefined
  const reference=win?r.prior:w.best
  const done=win||r?.phase==='loss'
  const head=personalResult(r)??(r&&!done?'继续守塔':w.best?'我的纪录':'第一次守塔')
  const span=b-94
  p.box(l,y,b,249,16,p.grad(y,249,'#123f60','#071b32'),'#398ea0')
  glow(p,c,y+38,58,'#ffca58',.54)
  p.icon('cup',c,y+39,48,gold)
  p.text(head,c,y+84,22,gold)
  if(!w.best){
    for(let i=-1;i<=1;i++){
      if(i)p.icon('go',c+i*36,y+152,17,mint)
      if(i<0)p.icon('heart',c-72,y+152,34,'#ff9d93')
      if(i>0)p.icon('cup',c+72,y+152,34,gold)
    }
    artPart(p,'shield',c,y+152,30,34)
    p.text('保住体力，少用几招',c,y+211,17,paper)
    return
  }
  const bar=(name:string,v:number,Y:number,tone:string)=>{
    p.text(name,l+11,Y,15,paper,'left')
    p.box(l+50,Y-6,span,12,6,ink,'#5186a0')
    p.box(l+50,Y-6,span*v/w.best,12,6,tone)
    p.text(String(v),l+b-9,Y,15,tone,'right')
  }
  if(reference)bar(win?'之前':'最佳',reference,y+126,mint)
  if(score)bar('本局',score,y+(reference?161:132),gold)
  if(win){
    p.icon('heart',c-73,y+210,19,'#ff9697')
    p.text(String(r.hp),c-46,y+210,16,paper)
    p.text((r.round-1)+' 招',c+35,y+210,16,white)
  }else p.text('保住体力，少用几招',c,y+199,16,white)
}
const jobs=[
 ['升起风帆','风从左边来，今天把帆挂高一点。'],['听潮引航','听，下一班船要靠岸了。'],
 ['摇铃报时','我敲一下，船那头也会回一声。'],['架起树根桥','十颗木钉摆一排，剩下的收进小盒。'],
 ['校正航标','月光对齐了，信船就能找到家。'],['烧一壶茶','等客人回来，壶里的茶还暖着。'],
 ['送回家书','今天这封信，想和你一起拆。'],['点灯巡夜','我把这一点火留给晚归的船。'],
 ['画出星图','把这几颗星连起来，原来是我们的岛。'],['种下松树','今天埋下一颗，等风把树梢吹响。']
]
const tips=['先读完题目，圈出问的是哪一个量。','用珠子摆出数量，再看每一部分。','先找已知条件，再看问题。','做完一步，把用过的数划掉。','把得到的答案放回题里试一试。','慢慢读一遍，不用抢时间。']
export function extra(p:Paint,u:Frame,w:number,h:number){
  const m=u.model,split=h===400&&(['hub','transform','trends','trail','bookmark','confirmEnd','mistakes','report','tag'].includes(u.panel)||u.panel==='lesson'&&!!m.summary)
  const W=Math.min(split?864:490,w-18),x=(w-W)/2,B=split?(W-62)/2:W-36
  let L=x+18,c=split?L+B/2:w/2,Y=split?8:(h-512)/2
  const second=(top:number)=>{
    if(!split)return
    L=x+W-18-B;c=L+B/2;Y=top
  }
  const title=(s:string,exit='close')=>{
    p.heading=s||'双题复验'
    panel(p,x,Y,W,split?384:512)
    if(split)p.line([w/2,Y+30,w/2,Y+355],'#39637a',1)
    if(s.length*21>(split?B:W-112))paragraph(p,s,c,Y+34,split?B:W-105,54,paper,19)
    else p.text(s,c,Y+35,22,paper,'center',W-112)
    p.line([L,Y+66,L+B,Y+66],'#4e7d89')
    if(exit){
      const cx=x+W-31,cy=Y+34+p.button(exit,'关闭',cx-24,Y+10,48,48)
      medallion(p,cx,cy,17,p.hover===exit);p.icon('exit',cx,cy,19)
    }
  }
  const msg=(s:string,y:number,col=paper,size=16)=>p.text(s,c,Y+y,size,col,'center',B)
  const btn=(id:string,label:string,y:number,hot=false,off=false)=>p.pill(id,label,L,Y+y,B,48,hot,17,off)
  const half=(id:string,label:string,y:number,second=false,hot=false,off=false)=>p.pill(id,label,L+(second?(B+10)/2:0),Y+y,(B-10)/2,48,hot,16,off)
  const pages=(n:number,y=442)=>{
    half('prev-'+((u.tab+n-1)%n),'‹  上一页',y)
    half('page-'+((u.tab+1)%n),'下一页  ›',y,true)
  }
  const cur=m.details.find(q=>q.id===u.focus)??m.details[0]
  const week=u.week,run=week?.match
  const locked=!!m.locked||!!m.suspended||m.screen!=='map'
  if(familyPanel(p,u,w,h)||dispatch(p,u,w,h))return true
  switch(u.panel){
    case 'lapCheck':{
      const top=(h-278)/2
      p.heading='从第一岛重新开始？'
      panel(p,x,top,W,278)
      p.text(p.heading,c,top+29,21,gold)
      const half=(B-10)/2
      for(const [i,cx] of [c-B*.25,c+B*.25].entries()){
        p.box(cx-half/2,top+52,half,104,14,i?'#174864':'#16465a',i?'#649baf':mint)
        p.text('第 '+(m.lap+i)+' 轮',cx,top+71,16,paper)
        if(i)artPart(p,'boat',cx,top+106,51)
        else m.squad.forEach((a,j)=>p.sprite(a.index,cx+(j-(m.squad.length-1)/2)*32,top+127,40))
        p.text(i?'1-1  选伙伴':'四岛已通关',cx,top+140,15,i?gold:mint)
      }
      p.icon('book',c-68,top+174,20,mint)
      p.text(m.library?.title??'当前练习',c+13,top+174,15,paper,'center',B-88)
      p.text(u.cloud?'云船将改存新一轮':u.temporary?'临时进度，关闭后会消失':'保留本轮，可从暂停切回',c,top+199,16,u.cloud?'#ffc295':mint,'center',B)
      p.pill('back','先不换',L,top+215,half,48,true,16)
      p.pill('startLap','开新一轮',L+half+10,top+215,half,48,false,16,!m.canReplay)
      return true
    }
    case 'waiting':
      title('练习内容需要更新','')
      msg('旧题已撤回，正在等待合适的替代题目。',175)
      msg('战斗和学习进度已保留，可切换其他档案。',222,mint)
      btn('profiles','选择其他档案',342,true)
      break
    case 'hub':{
      title('港口')
      const mail=m.details.some(a=>a.tasks.includes('mail'))
      const paths=[['go-atlas','四岛航线'],['go-study','短练'],['go-book','伙伴图鉴']]
      const span=(B+9)/3
      paths.forEach(([id,name],i)=>{
        const left=L+span*i,off=locked&&i!==2
        const y=Y+78+p.button(id,name,left,Y+78,span-9,120,off)
        p.box(left,y,span-9,120,15,p.grad(y,120,i===1?'#307c79':'#326782','#103349'),off?'#436373':'#7ac3ca')
        const cx=left+(span-9)/2,size=Math.min(68,span-17)
        if(!i)artPart(p,'boat',cx,y+49,size)
        else if(i===1){
          p.icon('book',cx,y+52,size*.75,mint)
          for(let j=-1;j<=1;j++)p.star(cx+j*18,y+25+(j?4:0),j?6:9,gold)
        }else p.sprite(m.squad[0].index,cx,y+82,size)
        p.text(name,cx,y+98,16,white,'center',span-16)
        if(off)p.icon('lock',cx,y+36,24,paper)
        if(i===1&&mail)p.icon('post',left+span-30,y+21,25,gold)
      })
      if(m.total>=6){
        btn('go-homeward',m.total<24?'外海救援':'第二章 · 逆潮归航',211,false,locked)
        if(m.total<24)relic(p,1,L+B/2-64,Y+235,33)
      }
      else btn('journal','航行手帐',211)
      const links:[string,string,boolean?][]=[['collection','我的收藏']]
      if(u.honor)links.push(['adventureBoard',u.shipAccount?'冒险榜':'我的成绩'])
      if(m.area&&m.cleared)links.push(['manifest','护航记录',locked])
      const more:[string,string,boolean?][]=[['go-permit',m.hasLibrary?'家长与教材':'家长']]
      if(u.shipAccount)more.push(['account',u.cloud?'云档':'换船'])
      // Align the two right-hand rows with the route cards. The exit remains visible.
      second(-166)
      for(const [row,list] of [links,more].entries()){
        const width=(B+6)/list.length
        list.forEach(([key,name,off],i)=>p.pill(key,name,L+i*width,Y+272+row*60,width-6,48,false,16,off))
      }
      btn(m.suspended?'resume':'home',m.suspended?'继续战斗':'回到海图',split?469:439,true)
      break
    }
    case 'collection':{
      title('我的收藏')
      m.squad.forEach((a,i)=>p.sprite(a.index,c+(i-(m.squad.length-1)/2)*75,Y+192,80))
      msg('伙伴 '+m.roster.length+'       灯贝 '+m.shells+'       信物 '+m.earned.length,228,mint)
      half('go-photo','合影',264)
      half('records','本机战绩',264,true)
      half('journal','手帐',326)
      half('ending','回看点灯',326,true,false,!m.all||locked)
      btn('back','回港口',430,true)
      break
    }
    case 'atlas':{
      title('四岛航线')
      p.crop(p.images.oceans,770,515,760,503,L,Y+77,B,157)
      msg('已完成 '+m.total+' / 24 站     ·     '+m.xp+' 经验',252,mint)
      lands.forEach((d,j)=>{
        const n=Math.min(6,Math.max(m.total-j*6,0)),unlocked=m.total>=j*6
        btn('area-'+j,d.name+'    '+(unlocked?(n===6?'已点灯':'已完成 '+n+' 站'):'尚未到达'),273+j*56,m.area===j,!unlocked)
      })
      break
    }
    case 'photo':{
      title(m.roster.length===10?'十家族归港合影':'港口留影')
      p.c.save();p.c.beginPath();p.c.rect(L,Y+85,B,270);p.c.clip()
      p.c.translate(L,Y+85);backdrop(p,11,B,270);p.c.restore()
      const total=Object.values(m.fleet).reduce((n,v)=>n+v,0)
      const elapsed=u.reduced?4:(Date.now()-(u.demoAt??0))/420
      const lit=m.allCleared?(u.woven?Math.min(4,1+Math.floor(elapsed)):0):Math.floor(m.total/6)
      const wayX=(j:number)=>L+B*(j+.5)/4,wayY=(j:number)=>Y+123+10*Math.cos(j*2)
      for(let j=1;j<4;j++)p.line([wayX(j-1),wayY(j-1),wayX(j),wayY(j)],j<lit?gold:'#7190bd',3)
      for(let j=0;j<4;j++){
        const xx=wayX(j),yy=wayY(j)
        if(j<lit)glow(p,xx,yy,36,islandLight[j],.83)
        if(u.woven&&!u.reduced){
          const q=elapsed-j
          if(q>=0&&q<1&&j<3)stream(p,xx,yy,wayX(j+1),wayY(j+1),q,16,islandLight[j],2.3)
          spray(p,xx,yy,34,q,islandLight[j],12)
        }
        p.circle(xx,yy,17,ink,j<lit?gold:'#8dc2db',2)
        mark(p,marks[j],xx,yy,12,j<lit?gold:paper)
        if(u.woven&&j===lit-1)p.icon('ship',xx,yy-22,19,gold)
      }
      for(let j=0;j<total;j++){
        const row=Math.floor(j/18),gap=B/Math.min(18,total)
        p.icon('ship',L+gap*(.5+(j%18)),Y+327+row*18,Math.min(16,gap-1),j%2?paper:gold)
      }
      const size=Math.min(B/4.7,77)
      m.roster.forEach((a,j)=>{
        const x=L+B*((j%5)+.5)/5,y=Y+244+Math.floor(j/5)*size
        p.sprite(a.index===1?4:a.index,x,y,size)
        adorn(p,u,a.id,x,y,size)
        if((a.id==='F05'||a.id==='F08')&&helped(m,a.id))harborBadge(p,a.id,x+size*.35,y-12)
        if(a.id==='F04'&&m.pets.crown==='worn')crown(p,x,y,size)
      })
      msg('伙伴 '+m.roster.length+' / 10     ·     形态 '+m.roster.reduce((n,a)=>n+a.form,0)+' / 30',373,gold,17)
      if(m.allCleared){
        const yy=Y+389+p.button('weave','织星路',L,Y+389,B,48)
        p.box(L,yy,B,48,15,'#312c61',gold,1.5)
        mark(p,'星',c-86,yy+24,13)
        p.text('织星路',c-39,yy+24,17,paper)
        p.icon('ship',c+32,yy+24,24,mint)
        p.text('× '+total,c+74,yy+24,18,gold)
      }else msg('归航小船  × '+total,410,mint,16)
      if(m.canReplay){
        half('closePhoto','收好合影',442)
        half('newLap',m.lap<(u.furthest??1)?'继续下一轮':'再玩一遍',442,true,true)
      }else btn('closePhoto','收好合影',442,true)
      break
    }
    case 'book':{
      title('伙伴图鉴  '+(u.tab+1)+' / 2')
      families.slice(u.tab*5,u.tab*5+5).forEach((f,i)=>{
        const a=m.roster.find(v=>v.id===f.id),y=Y+81+69*i,key='detail-'+f.id
        p.box(L,y,B,61,12,a?'#205568':'#102f45','#497386')
        if(!a&&!m.seen.includes(f.id)){
          const dest=campaign.find(d=>d.invite&&d.family===f.id)!
          p.button(key,'足迹 '+dest.node,L,y,B,61)
          footprint(p,L+37,y+30,18)
          p.text(dest.node+'  '+dest.name,L+77,y+30,16,paper,'left',B-120)
          p.icon('go',L+B-20,y+30,18,gold)
          return
        }
        p.button(key,f.forms[0]+'的家族',L,y,B,61)
        p.c.globalAlpha=a?1:.54;p.sprite(a?.index??person(f.id).index,L+37,y+58,56);p.c.globalAlpha=1
        if(a?.id==='F04'&&m.pets.crown==='worn')crown(p,L+37,y+58,56)
        p.text(a?.name??f.forms[0],L+77,y+19,16,white,'left')
        p.text(f.element+' · '+f.role+'    '+f.burst,L+77,y+42,13,mint,'left',B-141)
        p.text(a?['','一阶','二阶','三阶'][a.form]:'寻找',L+B-13,y+31,15,gold,'right')
      })
      pages(2);break
    }
    case 'detail':{
      const f=families.find(f=>f.id===u.focus)??families[0],a=m.roster.find(v=>v.id===f.id)
      const dest=campaign.find(d=>d.invite&&d.family===f.id)!
      const job=jobs[families.indexOf(f)]
      if(!a&&!m.seen.includes(f.id)){
        title('没见过的足迹')
        footprint(p,c,Y+179,43)
        msg(dest.node+'  '+dest.name,278,gold,20)
        if(!m.eligible)btn('go-permit','恢复练习范围',382,true)
        else if(m.total<campaign.indexOf(dest))btn('home','继续冒险',382,true)
        else btn('dest-'+dest.node,'前往栖息地   '+dest.node,382,true,locked)
        btn('back','返回',442)
        break
      }
      title(f.forms[0]+'家族')
      f.forms.forEach((name,i)=>{
        const unlocked=a&&a.form>i
        const xx=L+B*(i+.5)/3
        if(unlocked||!i)p.sprite(person(f.id,i+1).index,xx,Y+191,Math.min(107,B*.32))
        else {footprint(p,xx,Y+146,22,'#7295ae');p.icon('lock',xx+19,Y+166,19,paper)}
        if(unlocked&&a?.id==='F04'&&m.pets.crown==='worn')crown(p,xx,Y+191,Math.min(107,B*.32))
        p.text(unlocked||!i?name:'？',xx,Y+213,15,unlocked?gold:'#b6c8cf','center',B/3-5)
      })
      if(a){
        const yy=Y+229+p.button('reunion-'+f.id,'重温初遇，看看它的工作',L,Y+229,B,48)
        p.box(L,yy,B,48,14,'#165d68',mint,2)
        p.icon('reset',c-79,yy+24,23,paper)
        p.text('再见面',c-30,yy+24,17,paper)
        p.icon('go',c+17,yy+24,20,mint)
        p.text(job[0],c+70,yy+24,16,gold,'center',86)
      }else msg(f.trait,250)
      const work=Object.keys(m.pins).find(k=>k.startsWith('work-')&&m.pins[k]===f.id)
      msg(work?'工作章  ·  '+job[0]:'获得二星后可以分配工作章',293,gold)
      msg(work?job[1]:'大招  ·  '+f.burst,317,mint)
      msg(Object.entries(m.pins).some(([k,id])=>id===f.id&&k.startsWith('shine-'))?'大招收尾演出已解锁':'首次相遇   '+dest.node+'  '+dest.name,355)
      if(!m.eligible)btn('go-permit','恢复练习范围',382,true)
      else if(m.total<campaign.indexOf(dest))btn('home','继续冒险',382,true)
      else btn('dest-'+dest.node,'前往栖息地   '+dest.node,382,true,locked)
      half('go-work','星级奖励',442,false,false,locked)
      half('arcade','小游戏',442,true,false,locked)
      break
    }
    case 'work':{
      title('伙伴工作室')
      const jobsLeft=(kind:string)=>m.details.filter(q=>q.stars>=(kind==='work'?2:3)&&!m.pins[kind+'-'+q.id])
      const a=m.roster[u.tab]??m.roster[0]
      const work=jobsLeft('work'),shine=jobsLeft('shine')
      const earned=(k:string)=>Object.entries(m.pins).some(([key,id])=>key.startsWith(k+'-')&&id===a.id)
      const job=jobs[families.findIndex(f=>f.id===a.id)]
      p.crop(p.images.night,1,555,765,387,L,Y+80,B,138)
      p.sprite(a.index,c,Y+213,132)
      msg(a.name+'   ·   '+job[0],240,gold,19)
      msg(earned('work')?job[1]:'每点二星给一枚章，三星给一个大招收尾。',268,mint,15)
      if(!work.length&&!earned('work')&&!shine.length&&!earned('shine')){
        if(m.pickToday)btn('study-'+m.pickToday.id,'★   去练习',311,true)
        else btn('home','回海图',311,true)
      }else{
      if(earned('work'))btn('memory-'+a.id,'重温港口工作',300,true)
      else btn('pin-work-'+work[0]?.id,'分配工作章  ·  剩余 '+work.length,300,true,!work.length)
      if(earned('shine'))btn('souvenir-'+a.id,'进化纪念  ·  '+finales[Number(a.id.slice(1))-1],360,false)
      else btn('pin-shine-'+shine[0]?.id,'解锁大招收尾  ·  剩余 '+shine.length,360,false,!shine.length)
      }
      if(m.roster.length>1)pages(m.roster.length)
      break
    }
    case 'memoryPage':{
      const a=m.roster.find(a=>a.id===u.focus)!,i=Number(a.id.slice(1))-1
      const special=u.tab===1
      title(special?'进化纪念页':jobs[i][0])
      p.c.save();p.c.beginPath();p.c.rect(L,Y+82,B,208);p.c.clip()
      p.c.translate(L,Y+82);backdrop(p,[0,1,6,2,4,7,5,10,9,8][i],B,208);p.c.restore()
      if(special){
        flourish(p,a.id,c,Y+179,110,1)
        for(let j=1;j<=a.form;j++)p.sprite(person(a.id,j).index,L+B*(j-.5)/a.form,Y+265,Math.min(B/a.form,134))
      }else p.sprite(a.index,c,Y+282,168)
      msg(a.name+'  ·  '+(special?finales[i]:jobs[i][0]),318,gold,18)
      msg(special?families[i].trait:jobs[i][1],353,mint)
      const point=m.details.find(q=>m.pins[(special?'shine-':'work-')+q.id]===a.id)
      msg(point?'从「'+point.name+'」获得的纪念':'伙伴纪念',393,white)
      if(!special&&point?.allowed&&point.fresh)btn('study-'+point.id,'再试一道  ·  '+point.name,438,true)
      else btn('back','收好纪念',438,true)
      break
    }
    case 'mailbox':{
      title('伙伴来信')
      msg('独立答对，点亮下一段回信。',94,mint)
      m.details.forEach((q,i)=>{
        const open=q.tasks.includes('mail')
        const label=q.mail?.step===3?'回信已送达':q.mail?('第 '+(q.mail.step+1)+' 封   '+(open?'拆信':q.mail.due)):'尚未收到'
        btn('letter-'+q.id,q.name+'   '+label,120+66*i,open&&q===m.details.find(v=>v.tasks.includes('mail')),!q.mail)
      })
      msg('每个知识点每天最多推进一封。',413,mint,15)
      btn('back','返回',444)
      break
    }
    case 'trainingChoice':{
      title('这是桥洞演练档','')
      p.sprite(m.player.index,c,Y+214,118)
      msg('当前只出内部样题',249,gold,20)
      paragraph(p,'本机已载入 '+m.count+' 册教材。切换到蓝帆号可以选教材，演练进度会保留。',c,Y+305,B,68,white,16)
      btn('mode-island','进入教材冒险  ›',366,true)
      btn('stay-training','留在演练档',428)
      break
    }
    case 'enroll':{
      const b=m.boardingBook
      title(m.player.name+'准备好了','')
      p.crop(p.images.night,0,528,759,430,L,Y+80,B,154)
      p.sprite(m.player.index,c-B*.20,Y+225,120)
      p.icon('go',c,Y+157,26,gold)
      p.sprite(14,c+B*.22,Y+227,Math.min(B*.39,121))
      p.box(L,Y+247,B,78,15,'#0a354a','#42849a')
      p.icon('book',L+31,Y+285,32,mint)
      p.text(b?.title??'未选教材',L+61,Y+271,20,paper,'left',B-76)
      p.text(bookSample(b),L+61,Y+302,15,mint,'left',B-76)
      btn('keep-book','出发  ›',340,true)
      btn('books','家长换教材',410)
      p.pill('profiles','换档',L,Y+11,52,48,false,14)
      break
    }
    case 'practiceDemo':{
      title('试一试')
      p.sprite(m.player.index,c,Y+192,105)
      drawPicture(p,u,{kind:'star',a:3,b:0,label:'?'},L,Y+212,B,105)
      if(u.demo)btn('back','完成',340,true)
      else answers(p,'try-',['2','3','4'].map(key=>({key,label:key,removed:u.missed===key})),L,Y+335,B,73)
      msg('体验练习 · 不计分',455,mint)
      break
    }
    case 'original':{
      const raw=m.lesson?.title??m.task?.prompt??''
      const cue=lessonCue(m.lesson?.id??m.task?.id,raw)
      const hint=cue?(m.lesson?.hint??m.task?.hint??''):'',step=cue?(m.lesson?.level??m.task?.hintLevel??0):0
      if(h<530){
        const W=Math.min(w-20,900),l=c-W/2,top=(h-284)/2
        p.heading='原题'
        panel(p,l,top,W,284)
        p.text(p.heading,c,top+27,21,gold)
        originalTask(p,u,raw,hint,step,l+20,top+47,W-40,162)
        const read=u.voice&&!u.muted
        if(read)p.pill('listen','听原题',l+20,top+217,W*.38,50)
        const b=read?W*.55:W-40
        p.pill('back','继续',l+W-b-20,top+217,b,50,true)
        return true
      }
      title('原题')
      originalTask(p,u,raw,hint,step,L,Y+79,B,287)
      if(u.voice&&!u.muted)btn('listen','听原题',382)
      btn('back','继续',443,true)
      break
    }
    case 'bookmark':{
      title('已夹好书签')
      p.sprite(m.player.index,c,Y+202,120)
      p.icon('book',c,Y+234,38,gold)
      paragraph(p,m.lesson?.title??'',c,Y+298,B,70,white,18)
      second(-236)
      btn('back','继续这题',355,true)
      half('go-confirmEnd','结束这轮',425)
      if(m.hasLibrary)half('books','家长换书',425,true)
      break
    }
    case 'confirmEnd':{
      title('结束这轮？')
      p.icon('book',c,Y+169,74,gold)
      msg(m.lesson?.kind==='verify'?'本轮两题进度会中断':'会保留作答记录',259)
      second(-214)
      btn('home','继续这题',337,true)
      btn('leaveLesson','确认结束',411)
      break
    }
    case 'transform':{
      const a=m.roster.find(a=>a.id===u.focus)!
      title('伙伴进化')
      const next=person(a.id,a.form+1)
      pathPreview(p,u,c,Y+102,a.form+1)
      const size=Math.min(136,B*.355)
      p.sprite(a.index,L+B*.196,Y+268,size*.94)
      p.icon('go',c,Y+201,28,gold)
      const talent=talentAtSea(a.id,a.form+1),prev=talentAtSea(a.id,a.form)
      const ico=talent.key==='shield'?'shield':talent.key==='energy'?'bolt':talent.key==='heal'?'heart':'fog'
      // The first island uses its reef burst scale. Later islands use
      // the species' actual sea talent, independently of the chosen path.
      const reef=m.area===0&&m.total<6
      const titleSkill=reef?'大招':talent.name
      p.box(c-41,Y+218,82,50,15,ink,'#83cfdf',1.3)
      p.text(titleSkill,c,Y+231,14,gold)
      p.icon(reef?'fog':ico,c-23,Y+251,17,mint)
      p.text(reef?'+2':'+'+(talent.value-prev.value),c+9,Y+251,16,mint)
      pathPose(p,u,a.id,a.form+1,L+B*.804,Y+209,size)
      if(a.id==='F04'&&m.pets.crown==='worn'){
        crown(p,L+B*.196,Y+268,size*.94)
        crown(p,L+B*.804,Y+268,size)
      }
      p.text(a.name,L+B*.196,Y+285,15,white)
      p.text(next.name,L+B*.804,Y+285,15,gold)
      second(-192)
      pathKeys(p,u,L,Y+301,B,a.form+1)
      btn('grow-'+a.id,'进化',362,true)
      break
    }
    case 'permit':{
      const protect=u.focus==='reset'||u.focus==='take'
      if(h===400){
        p.heading='请家长确认'
        panel(p,c-299,25,598,350)
        p.sprite(13,c-177,241,132)
        p.text(p.heading,c+65,74,21,paper)
        p.text(protect?u.focus==='reset'?'再次确认清档':'接管后原页面将停止写入':'请选择算式的结果',c+65,116,16,mint)
        p.text(protect?'16 × 5 − 7':'17 × 6 − 8',c+65,170,28,gold)
        ;(protect?['73','83','63']:['84','94','104']).forEach((n,i)=>p.pill('adult-'+n,n,c-106+115*i,213,106,55,false,20))
        p.pill('back','返回',c-106,294,336,49)
        break
      }
      title('请家长确认')
      p.sprite(13,c,Y+197,120)
      msg(protect?u.focus==='reset'?'请家长再次确认清档':'接管后原页面将停止写入':'请选择算式的结果',245)
      msg(protect?'16 × 5 − 7':'17 × 6 − 8',318,gold,26)
      ;(protect?['73','83','63']:['84','94','104']).forEach((n,i)=>p.pill('adult-'+n,n,L+i*(B+9)/3,Y+356,(B-18)/3,57,false,20))
      btn('back','返回',435)
      break
    }
    case 'calendar':
      title('确认设备日期')
      msg('设备日期与上次学习相差较大。',115)
      msg(u.focus,172,gold,26)
      msg('请先确认设备日期正确。',227,mint)
      msg('确认后按当前日期重排未完成的信。',267,paper,15)
      msg('保留原记录，不补发星星。',303,paper,15)
      btn('confirmDay','日期正确，恢复学习',361,true,!m.hold)
      btn('back','稍后核对',430)
      break
    case 'mistakes':{
      const help=u.focus==='help'
      const records=m.mistakes.filter(r=>r.first===(help?'help':'wrong'))
      const row=records[u.tab]
      title('再练一练')
      for(const [j,key] of ['wrong','help'].entries()){
        const count=m.mistakes.filter(r=>r.first===key).length
        const x=L+j*(B+8)/2,width=(B-8)/2,on=help===!!j
        const y=Y+78+p.button('review-'+key,(j?'主动求助':'答错')+' '+count,x,Y+78,width,50)
        tablet(p,x,y,width,50,on?'#22766d':'#183c57','#103249',on?gold:'#537793',on)
        p.icon(j?'book':'reset',x+21,y+25,21,j?gold:mint)
        p.text((j?'求助 ':'错题 ')+count,x+width*.55,y+25,17,on?white:paper)
      }
      if(!row){
        p.icon(help?'book':'check',c,Y+241,60,mint)
        msg(help?'还没有主动求助。':'还没有错题。',310,mint,16)
        second(-245)
        btn('back','返回',428,true)
        break
      }
      msg((u.tab+1)+' / '+records.length+'    '+(row.day??''),154,gold,15)
      msg(points.find(p=>p.id===row.point)?.name??'',188,mint,16)
      paragraph(p,row.title,c,Y+257,B,100,white,19)
      msg(row.transfer?'再练不计三星。':help?'主动求助':'首答有误',328,help?gold:paper,15)
      second(-240)
      btn('redo-'+row.id,'再做这道题',365,true,locked)
      if(records.length>1)pages(records.length)
      else btn('back','返回',435)
      break
    }
    case 'trail':{
      const target=m.details.find(d=>d.id===u.focus)
      const next=m.trends.next,log=m.trends.traces.get(u.focus)??[]
      const rows=next&&next.point===u.focus?[next,...log.filter(a=>a!==next)]:log
      title(target?.name??'作答轨迹')
      msg('作答轨迹   '+(u.tab+1)+' / '+Math.max(1,Math.ceil(rows.length/3)),91,mint,16)
      rows.slice(u.tab*3,u.tab*3+3).forEach((row,j)=>{
        const top=115+j*82
        const status=row.recovered?'隔日独立答对':row.redone?'重做答对':row.first==='right'?'独立答对':row.first==='help'?'先求助':'首答错'
        const helped=row.support?' · '+['','线索','方法','讲解'][row.support]:''
        const done=row.done&&row.first!=='right'?' · '+row.done.slice(5)+(row.first==='wrong'?' 订正':' 完成'):''
        const q=question(row.id)
        const open=u.reviewRow===j&&!!q&&!!row.done
        const ty=Y+top+(q&&row.done?p.button('review-'+j,open?'收起方法':'看方法 · '+row.prompt,L,Y+top-9,B,78):0)
        p.box(L,ty-9,B,77,10,open?'#165358':'#0b3049',open?mint:'#305875')
        p.text(row.day.slice(5)+'   '+status+helped+done,c,ty+7,14,row.first==='right'?mint:gold,'center',B-12)
        paragraph(p,open?'方法 · '+coach(q,2):row.prompt,c-8,ty+42,B-36,46,open?paper:white,16)
        if(row.done)p.text(open?'↶':'›',L+B-14,ty+40,19,mint)
      })
      if(!rows.length)msg('本周还没有作答',201)
      second(-211)
      const ok=target?.allowed&&target.tasks.includes('practice')
      btn('learn-practice',locked?'回海图再练':ok?'练这个主题':'本范围暂无练习',368,true,locked||!ok)
      if(rows.length>3)pages(Math.ceil(rows.length/3),434)
      else btn('back','返回报告',434)
      break
    }
    case 'trends':{
      title('七天学习报告')
      const {recent,now,before,recovered,next}=m.trends
      const target=next?m.details.find(a=>a.id===next.point&&a.allowed):undefined
      const rate=(v:typeof now)=>v.independent?v.right+' / '+v.independent:'暂无首答'
      msg((m.library?.title??'内部体验题')+'   ·   '+recent[0].day.slice(5)+' 至 '+m.day.slice(5),87,mint,14)
      if(!u.tab){
        const {pending,consolidate}=m.trends
        if(now.active){
          const num=(n:number,s:string,i:number,color:string)=>{
            const x=L+B*(i+.5)/3
            p.text(String(n),x,Y+(split?184:136),27,color)
            p.text(s,x,Y+(split?215:162),15,paper,'center',B/3-6)
          }
          num(now.done,'已完成',0,mint)
          num(now.corrected,'其中订正',1,gold)
          num(recovered,'隔天答对',2,mint)
          const cell=B/7
          recent.forEach((v,i)=>{
            const on=v.right+v.wrong+v.help+v.done>0
            const x=L+cell*(i+.5),y=Y+(split?276:195)
            p.circle(x,y,on?9:5,on?'#20786f':'#38647a',on?mint:undefined,1)
            if(on)p.icon('check',x,y,13,mint)
            p.text(i===6?'今天':v.day.slice(8),x,y+20,12,i===6?gold:paper)
          })
        }else{
          p.icon('book',c,Y+(split?185:139),48,mint)
          msg('本册近七天还没作答',split?244:190,paper,16)
        }
        second(-151)
        if(m.hold)btn('go-calendar','核对日期',267,true)
        else if(next&&target){
          const label=next.first==='right'?(next.recovered?'隔天自己答对':next.redone?'重做 → 自己答对':'自己答对'):!next.done?'还没做完':next.first==='wrong'?'答错 → 已订正':'求助 → 已完成'
          const action=pending?'待完成 '+pending+' 组':consolidate?'可巩固 '+consolidate+' 组':'最近练习'
          const top=Y+235+p.button('trail-'+target.id,label+' · '+next.prompt+' · 看过程',L,Y+235,B,128)
          p.box(L,top,B,128,14,'#10384e','#59a5ad')
          p.text(label,L+14,top+21,16,next.first==='right'?mint:gold,'left',B*.60)
          p.text('看过程  ›',L+B-14,top+21,15,mint,'right',B*.32)
          paragraph(p,next.prompt,c,top+64,B-24,55,white,17)
          p.text(target.name,L+14,top+107,14,paper,'left',B*.53)
          p.text(action,L+B-14,top+107,14,mint,'right',B*.39)
        }else if(now.active)msg('记录在其他主题里',293)
        else if(split)p.icon('book',c,Y+290,44,mint)
        half('page-1','查看进展  ›',381)
        half('go-report','逐主题详情',381,true)
      }else if(u.tab===1){
        const peak=Math.max(1,...recent.map(v=>v.right+v.wrong+v.help)),cell=B/7
        recent.forEach((v,i)=>{
          const x=L+cell*(i+.5),width=Math.min(30,cell*.62)
          let top=Y+190
          p.box(x-width/2,top-2,width,2,1,'#436379')
          for(const [k,color] of [['right',mint],['wrong','#ff977c'],['help',gold]] as const){
            const h=v[k]*61/peak
            if(h)p.box(x-width/2,top-h,width,h,Math.min(3,h/2),color)
            top-=h
          }
          const count=v.right+v.wrong+v.help
          if(count)p.text(String(count),x,top-12,14,white,'center',cell-2)
          p.text(v.day.slice(5).replace('-','/'),x,Y+204,12,i===6?gold:paper,'center',cell-3)
        })
        ;['独立答对 '+now.right,'先答错 '+now.wrong,'先求助 '+now.help].forEach((s,i)=>p.text(s,L+B*(i+.5)/3,Y+229,14,[mint,'#ff977c',gold][i]))
        msg('独立首答对    本周 '+rate(now)+'    前周 '+rate(before),259,mint,14)
        msg('练了 '+now.active+' 天    新题组 '+now.fresh+'    旧题组 '+now.repeat,288)
        msg('隔日答对 '+recovered+' 组     复验通过 '+m.trends.checks+' 轮',319,gold,16)
        if(m.library)msg('本册结伴   熟题 '+m.trends.cards+'    免重问 '+m.trends.receipts,349,paper,14)
        second(-226)
        half('page-0','‹  七天概况',381)
        if(m.library)half('page-2','帮助明细  ›',381,true)
        else half('go-report','逐主题详情',381,true)
      }else{
        const {support,byTopic}=m.trends
        msg('手动打开的最深一步',118,gold,17)
        ;['线索','方法','讲解'].forEach((label,i)=>p.text(label+' '+support[i],L+B*(.49+i*.20),Y+150,14,mint,'center',B*.19))
        const rows=m.details.filter(v=>byTopic.has(v.id))
        rows.forEach((v,k)=>{
          const [a,b,d]=byTopic.get(v.id)!
          const y=Y+182+k*39
          p.line([L,y-20,L+B,y-20],'#22475a',1)
          const span=B*.37
          if(v.name.length*15<=span)p.text(v.name,L+span/2,y,15,white)
          else{
            const split=Math.ceil(v.name.length/2)
            const at=v.name.includes('、')?v.name.indexOf('、')+1:split
            p.text(v.name.slice(0,at),L+span/2,y-8,14,white,'center',span)
            p.text(v.name.slice(at),L+span/2,y+8,14,white,'center',span)
          }
          ;[a,b,d].forEach((n,i)=>p.text(String(n),L+B*(.49+i*.20),y,16,n?gold:'#80a2b3','center',B*.19))
        })
        if(!rows.length)msg('这七天没有记录到手动求助。',237,mint,15)
        paragraph(p,'按首次作答日统计，只记手动打开的最深一步。',c,Y+348,B,50,paper,14)
        second(-226)
        half('page-0','‹  七天概况',381)
        half('go-report','逐主题详情',381,true)
      }
      if(m.mistakes.length)half('go-mistakes','错题与求助',441,false,false,locked)
      if(target?.tasks.includes('practice'))half(u.tab?'study-'+target.id:'reportPractice',u.tab?'查看主题':locked?'回海图再练':m.reportRedo?'重做这题':'练这个主题',441,true,true,locked||!!m.hold)
      else if(m.mistakes.length)half('back','返回',441,true,true)
      else btn('back','返回',441)
      break
    }
    case 'report':{
      const a=m.details[u.tab]??m.details[0]
      title(a.name)
      p.text((u.tab+1)+' / '+m.details.length,split?x+W-B-14:L+7,Y+34,14,mint)
      msg(a.allowed?(m.reviewed?'已复核':'本档累计')+'    ·    '+a.stars+' 星':'暂停练习，保留历史记录',97,gold,19)
      const summary=[a.todayDone||a.todayTotal||a.todayHelp?'今天独立答对 '+(a.todayTotal?a.todayRight+' / '+a.todayTotal:'—')+'   求助 '+a.todayHelp+'   完成 '+a.todayDone:'今天还没有练习',
        '独立首答正确    '+(a.total?a.right+' / '+a.total:'暂无独立作答'),
        '答前求助  '+a.help+'     订正  '+a.corrected+'     旧题  '+a.old,
        (a.diagnostic==='未摸底'?a.diagnostic:'摸底 '+a.diagnostic)+'    迁移 '+Math.min(2,a.transfer)+' / 2    复验 '+a.checks+' 轮',
        '来信    '+(a.mail?(a.mail.step+'/3    '+(a.mail.due??'已完成')):'暂无'),
        '帮助方向    '+(a.reason??'未标记')]
      summary.forEach((x,i)=>msg(x,135+34*i))
      if(m.library&&a.latest)msg('题号  '+(question(a.latest).ref?.raw??a.latest),327,mint,13)
      second(-208)
      msg(!a.total&&!a.help?'暂无作答记录':a.reason?tips[reasons.indexOf(a.reason)]:a.needs?'建议先去学习小屋补一步，再试原题型。':'根据近期首答记录，按原路线练习。',347,mint,15)
      half('tagFor-'+a.id,'调整帮助方向',372,false,false,locked||!a.allowed)
      half('study-'+a.id,'去练本主题',372,true,true,locked||!a.allowed||!a.tasks.length)
      if(m.details.length>1)pages(m.details.length)
      else btn('back','返回家庭区',442)
      break
    }
    case 'tag':
      title(cur.name+' · 帮助方向')
      reasons.forEach((k,i)=>{
        if(split&&i===3)second(8)
        btn('tag-'+i,k,split?98+(i%3)*62:83+i*58,k===cur.reason)
      })
      msg('只记录需要的帮助，不修改答题结果。',split?313:456,mint,15)
      break
    case 'study':{
      title('学习小屋')
      p.pill('practiceDemo','数星星',L,Y+10,76,48,false,15)
      const suggest=m.pickToday
      if(suggest){
        btn('nextPractice',suggest.tasks.includes('mail')?'读来信':suggest.blocked?'再练一道':suggest.tasks.includes('transfer')?'冲三星':'练一道',77,true)
        p.sprite(m.squad[0].index,L+B-29,Y+121,45)
      }
      else btn('go-permit-empty','家长开放范围',77,true)
      m.details.forEach((a,i)=>{
        const mail=a.tasks.includes('mail')
        const dy=Y+135+i*54
        const y=dy+p.button('study-'+a.id,a.name+' '+a.stars+'星',L,dy,B,48,!a.allowed)
        p.box(L,y,B,48,13,a.allowed?'#18445b':'#0b293d',a.allowed?'#467f91':'#294356')
        if(mail)p.icon('post',L+22,y+24,23,gold)
        else if(!a.allowed)p.icon('lock',L+22,y+24,20,'#809aa7')
        else p.text(String(i+1),L+22,y+23,18,a.target?gold:mint)
        paragraph(p,a.name,L+42+(B-144)/2,y+24,B-144,43,a.allowed?white:'#8196a1',16)
        for(let j=0;j<3;j++)token(p,'星',L+B-76+28*j,y+24,12,j<a.stars?gold:'#456779',ink)
      })
      half('go-work','工作室',362)
      half('go-mistakes','错题与求助',362,true)
      half('go-mailbox',m.details.some(a=>a.tasks.includes('mail'))?'有信':'信箱',425)
      half('home','回海图',425,true)
      break
    }
    case 'letter':{
      title(cur.name+' · 来信')
      p.sprite(m.guideArt,c,Y+215,135)
      const n=cur.mail?.step??0
      msg(['我把那道题折成一只小船，等你来拆。','第一盏灯亮了！风把回信吹到了桥边。','第二盏灯亮了！小船快到家了。','三封信都到了，谢谢你陪我走完这一段。'][n],254,paper,16)
      msg('回信   '+n+' / 3',300,gold,20)
      const open=cur.tasks.includes('mail')
      msg(n===3?'已收藏在港口信箱':!cur.allowed?'该知识点已暂停':open?'现在可以试一试':cur.mail?.due&&cur.mail.due<=m.day?'等待补充合适的新题':'下封信  '+cur.mail?.due,352,mint)
      if(open)btn('learn-mail','打开来信',419,true)
      else btn('back','收好来信',419,true)
      break
    }
    case 'challenge':{
      title(cur.name+' · '+cur.stars+' 星')
      const ready=cur.tasks.includes('transfer'),wait=cur.stars===2&&!ready&&!cur.blocked
      const first=cur.blocked?'practice':cur.tasks.includes('mail')?'mail':ready?'transfer':cur.needs&&cur.tasks.includes('remedy')?'remedy':'practice'
      lamps(p,c,Y+99,cur.transfer,ready&&cur.verifyDue?1:0,wait)
      const exercise=(k:string,label:string,y:number)=>btn('learn-'+k,label,y,k===first,!cur.tasks.includes(k))
      if(cur.tasks.includes('hands')){
        half('learn-practice','练一道',138,false,first==='practice')
        half('learn-hands',cur.hands==='blocks'?'拼方块':cur.hands==='share'?'分一分':'动手试试',138,true)
      }else exercise('practice',cur.blocked?'先练一道基础题':cur.fresh?'练一道':'复习',138)
      exercise('remedy',cur.remedy?'补一补 · '+m.details.find(d=>d.id===cur.remedy)?.name:'补一补',194)
      exercise('mail',cur.mail?.due?'来信   '+cur.mail.due:'来信',250)
      exercise('transfer',cur.stars>=3?'★★★':ready?(cur.verifyDue?'双题挑战':'新情境挑战'):m.hold?'日期待核对':cur.blocked?'等基础题通过':m.difficulty<2?'难度未开放':cur.stars<2?'二星开放':cur.verifyDue?'下次  '+cur.verifyDue:!cur.freshTransfers?'先练基础题':'明天再来',306)
      exercise('tower','塔顶谜题',362)
      half('set-target',cur.target?'恢复轮练':'设为目标',429)
      half('guide',cur.guide?'另看例题':'图解',429,true)
      break
    }
    case 'guide':{
      if(cur.guide&&cur.capacity&&cur.visual&&cur.tip&&cur.example&&cur.worked){
        title(m.lesson?'例题 · '+cur.name:cur.name)
        guidePage(p,u.tab,L,Y,B,cur.visual,cur.tip,cur.example,cur.worked)
        msg('可练基础题 '+cur.usable+' / '+(cur.capacity.base+cur.capacity.extra)+'     预留来信 '+cur.capacity.reserve+'     摸底 '+cur.capacity.diagnostic,374,mint,14)
        msg('新情境 '+cur.freshTransfers+' / '+cur.capacity.transfer+'    ·    用尽后可跨日双题复验',403,gold,14)
        half('back',m.lesson?'回到原题':'回去练习',442)
        half('page-'+(u.tab+1)%3,['看关系  ›','核对方法  ›','再看一遍'][u.tab],442,true,true)
        break
      }
      if(cur.guide&&cur.capacity){
        title(cur.name)
        msg(m.library!.title,108,gold,18)
        paragraph(p,cur.guide,c,Y+172,B,84,white,20)
        msg('当前可用基础题 '+cur.usable+' / '+(cur.capacity.base+cur.capacity.extra)+' 道',254,mint)
        msg('预留来信 '+cur.capacity.reserve+'    摸底 '+cur.capacity.diagnostic+'    迁移 '+cur.capacity.transfer,291,mint)
        msg('本主题题量最高支持 '+cur.capacity.stars+' 星',331,gold,17)
        msg('重复题不计新题，星级不影响通关。',369,paper,15)
        btn('back','回去练习',418,true)
        break
      }
      title(cur.name+' · 动手试试')
      const step=u.tab
      const sound=cur.id==='Y',minus=cur.id==='S',ten=cur.id==='T'
      msg(sound?'看声调，找词语':minus?'13 − 5 = ？':ten?'7 + ？ = 10':'8 + 5 = ？',120,gold,27)
      if(sound){
        const syllables=['mā','má','mǎ','mà'],words=['妈妈','麻绳','小马','责骂']
        msg(syllables[step],221,white,54)
        msg(words[step],296,gold,24)
        msg(['第一声平平的','第二声向上扬','第三声先低后高','第四声往下降'][step],354,mint)
      }else if(minus){
        const pos=(n:number)=>L+16+(B-32)*(n-6)/8
        p.line([pos(6),250+Y,pos(14),250+Y],mint,3)
        for(let n=6;n<=14;n++){
          const yes=n===[13,10,8][step]
          p.circle(pos(n),Y+250,yes?10:4,yes?gold:white)
          p.text(''+n,pos(n),Y+279,16,yes?gold:white)
        }
        msg(['从 13 出发，向左走 5 格。','先走 3 格到 10，还要走 2 格。','再走 2 格到 8。13 − 5 = 8。'][step],350,mint)
      }else{
        const base=ten?7:8,more=ten?3:5,b=B/10
        for(let i=0;i<10;i++)p.circle(L+b*(i+.5),Y+224,b*.37,i<base?mint:i-base<step?gold:ink,white,1)
        for(let j=0;j<more-step;j++)p.circle(L+b*(j+.5),Y+280,b*.37,gold)
        msg(step===10-base?(ten?'圈满一排，7 加 3 正好是 10。':'还剩 3 颗。10 + 3 = 13。'):'把金珠移到上排空位，还差 '+(10-base-step)+' 颗。',348,mint)
      }
      const n=sound||ten?3:2
      half('page-'+(step<n?step+1:0),step===n?'再试一次':sound?'换个声调':minus?'往左走':'移一颗',419,false,true)
      half('back','明白了',419,true)
      break
    }
    case 'lesson':{
      const q=m.lesson,a=m.summary
      if(h===400&&q&&!q.expired){
        p.heading='港口短练'
        const width=w-40,left=20,side=Math.min(260,width*.4),board=width-side-18,r=left+board+18
        panel(p,4,6,w-8,388)
        if(q.kind==='verify')lamps(p,left+board/2,35,m.details.find(d=>d.id===q.point)?.transfer??0,q.part)
        else p.text(p.heading,left+board/2,38,19,gold)
        p.line([left+board+9,31,left+board+9,368],'#427187',1)
        if(q.format==='single')originalTask(p,u,q.title,q.hint,q.level,left,58,board,310)
        const span=(side-6)/2
        p.pill('original',zoomLabel(u),r,31,span,52,false,16)
        p.pill('lessonHint',helpLabel(q.level),r+span+6,31,span,52,false,16,q.level===3)
        const options=q.choices.map(v=>({key:v.id,label:v.label,removed:q.removed.includes(v.id)}))
        if(q.format==='single')answers(p,'studyPick-',options,r,99,side,199,q.choices.length<=3)
        else handsOn(p,u,q,r,83,side,232,false,{x:left,y:60,w:board,h:304})
        if(q.level)p.pill('lessonGuide','例题',r,315,span,52,false,16)
        p.pill('lessonPause','暂存',q.level?r+span+6:r,315,q.level?span:side,52,false,16)
        break
      }
      title(q?(q.kind==='verify'?'':q.kind==='mail'?'伙伴来信':q.kind==='transfer'?'点亮第三颗星':q.kind==='remedy'?'先补一步':'港口短练'):'练习完成','')
      if(q){
        if(q.expired){
          msg('这轮复验已跨日或日期待核对',185,gold,16)
          msg('先练一道基础题，隔日再来',239,mint,15)
          btn('leaveLesson','结束这轮',400,true)
          break
        }
        if(q.kind==='verify'){
          const d=m.details.find(a=>a.id===q.point)
          lamps(p,c,Y+32,d?.transfer??0,q.part)
        }
        if(q.ref&&q.format!=='single')handsOn(p,u,q,L,Y+70,B,328)
        else{
          const options=q.choices.map(v=>({key:v.id,label:v.label,removed:q.removed.includes(v.id)}))
          const high=q.kit?58:q.choices.length>2&&(q.choices.length>3||q.choices.some(v=>v.label.length>6))?130:83
          originalTask(p,u,q.title,q.hint,q.level,L,Y+73,B,313-high)
          answers(p,'studyPick-',options,L,Y+395-high,B,high)
        }
        const cell=(B-12)/3
        p.pill('original',zoomLabel(u),L,Y+411,cell,48,false,15)
        p.pill('lessonHint',q.ref?helpLabel(q.level):q.level?'看讲解':'提示',L+cell+6,Y+411,cell,48,false,15,q.level===(q.ref?3:2))
        p.pill('lessonPause','暂存',L+cell*2+12,Y+411,cell,48,false,15)
        if(q.ref&&q.level){
          const t=Y+33+p.button('lessonGuide','另看例题',L+B-48,Y+9,54,48)
          p.text('例题',L+B-20,t,14,mint)
        }
        if(m.hold&&q.kind==='transfer')msg('日期待核对',482,mint,13)
        else if(q.level)msg(q.kind==='verify'?'本轮改为练习':'可以订正',482,mint,13)
      }else if(a){
        if(a.ref){
          msg(a.ref.tag+' · '+(a.ref.variant?'补练':'改编'),99,gold,16)
          paragraph(p,a.title,c,Y+163,B,97,white,20)
          paragraph(p,a.text,c,Y+264,B,92,mint,17)
          const stars=m.details.find(d=>d.id===a.point)?.stars??0
          for(let i=0;i<3;i++)token(p,'星',c+(i-1)*33,Y+330,14,i<stars?gold:'#416278',ink)
        }else{
          p.sprite(m.player.index,c,Y+222,141)
          msg(a.title,255,white,23);msg(a.text,302,mint,17)
        }
        second(-216)
        const follow=m.details.find(d=>d.id===m.follow)
        if(follow?.tasks.includes('retry'))btn('learn-retry','回到'+follow.name+'试一道',363,true)
        else if(a.transfer){
          const summary=m.details.find(d=>d.id===a.point)!
          msg(a.verification?(a.verified?(summary.stars===3?'复验通过，第三颗星点亮了！':'双题通过 1 / 2，隔日再验证。'):'本轮未通过。先独立练对基础题。'):a.repeat?'已完成旧题回练，不增加迁移次数。':summary.stars===3?'第三颗星点亮了！':summary.blocked?'先独立答对基础题，隔日再挑战。':m.hold?'日期待核对，本次未计入迁移。':'新情境已通过 1 / 2，隔日再挑战！',379,gold,15)
        }else p.icon('check',c,Y+381,42,mint)
        btn('leaveLesson','收好练习簿',430,!follow?.tasks.includes('retry'))
      }
      break
    }
    case 'weekInfo':
      title('每周守塔挑战')
      p.sprite(12,c,Y+223,150)
      p.icon('cup',c+67,Y+134,43,gold)
      msg('每周换队友和浪序',246,gold,19)
      msg('按剩余体力与回合计分，答错可订正。',285,white,15)
      if(u.localWeek){
        msg('同一浏览器里的小船一起比',330,mint,16)
        msg('每周一换榜',375,gold,17)
      }else{
        msg('进入后将分配匿名船号，服务器逐招判定。',317,white,15)
        msg('每周一换榜。不会上传主线学习档案。',349,mint,15)
        msg(u.online?'成绩只与连接同一服务的玩家比较。':'请从本机预览网址进入联网模式。',383,gold,15)
      }
      if(u.online)btn('net-open',u.localWeek?'本机周榜':'进入本周排行榜',431,true)
      else btn('home','回到海图',431,true)
      break
    case 'week':case 'league':case 'weekly':{
      if(u.weekMsg||!week){
        title('周挑战')
        msg(u.weekMsg||'正在连接…',205,mint)
        btn('net-open',u.localWeek?'再试一次':'重新连接',323)
        btn('home','回到海图',409,true)
      }else if(u.panel!=='weekly'||!run){
        title(u.localWeek?'本机周榜':'守塔周榜')
        msg(week.period+' 开始    ·    '+week.alias,91,mint,15)
        msg(week.best?'我的最佳 '+week.best+' 分   ·   第 '+week.rank+' 名':'本周还没有成绩',122,gold,18)
        const solo=week.rows.every(r=>r.alias===week.alias)
        if(solo)soloBoard(p,week,L,Y+151,B)
        else week.rows.slice(6*u.tab,6*u.tab+6).forEach((r,j)=>{
          p.box(L,Y+145+j*37,B,32,6,week.alias===r.alias?'#196568':'#0a2b44')
          msg('第 '+r.rank+' 名      '+r.alias+'      '+r.score+' 分',161+j*37,r.rank<=3?gold:white)
        })
        if(week.rows.length>6)pages(Math.ceil(week.rows.length/6),372)
        btn('net-start',run&&!['win','loss'].includes(run.phase)?'继续挑战':solo&&week.best?'挑战自己':'开始挑战',437,true)
      }else{
        title(run.storm?'风浪周':'守塔周')
        p.icon('cup',L+18,Y+33,24,gold)
        const k=age(u,'weekly',790,Date.now())
        const a=L+B*.21,b=L+B*.78
        glow(p,a,Y+157,75,'#56dfff',.62)
        corona(p,b,Y+150,61,p.time,run.phase==='win'?gold:'#b49cff')
        if(k<1&&run.phase!=='ask'&&!u.fx?.miss){
          if(k<.56)stream(p,a,Y+150,b,Y+146,k/.56,33,mint,3)
          else spray(p,b,Y+146,72,(k-.56)/.44,gold)
        }
        if(u.fx?.win&&k<1){
          p.c.save();p.c.translate(L,Y+58);celebration(p,B,152,k,gold);p.c.restore()
        }
        p.sprite(person(run.storm?'F03':'F02',2).index,L+B*.21,Y+210,108)
        if(run.storm){
          artPart(p,'shield',a-18,Y+75,22)
          p.text('+'+10*(run.saved??0),a+14,Y+75,15,gold)
        }
        p.sprite(12,L+B*.78,Y+200,111)
        p.icon('heart',L+16,Y+231,22,'#ff929b')
        p.text(String(run.hp),L+44,Y+231,19,paper)
        for(let j=0;j<2;j++){
          p.circle(c-16+32*j,Y+231,13,ink,gold)
          if(j<run.energy)p.star(c-16+32*j,Y+231,10,gold)
        }
        cloud(p,L+B-44,Y+231,14)
        p.text(String(run.fog),L+B-15,Y+231,19,paper)
        if(['win','loss'].includes(run.phase)){
          msg(run.phase==='win'?'守塔成功   '+run.score+' 分':'本次挑战已结束',289,gold,24)
          const delta=personalResult(run)
          if(delta)msg(delta,323,mint,17)
          btn('net-open',week.rows.every(r=>r.alias===week.alias)?'看个人战绩':'返回本周排行榜',353,true)
        }else if(run.phase==='ask'){
          msg(run.prompt!,286,white,24)
          run.options!.forEach((v,i)=>p.pill('move-'+v.id,v.label,L+(B+9)/3*i,Y+336,(B-18)/3,56,false,22,run.removed.includes(v.id)))
          msg(run.removed.length?'再想想，可继续订正。':'选对后出招。',434,mint)
        }else if(run.phase==='rope'){
          const cell=(B+9)/3
          lands[0].order.forEach((key,j)=>{
            const cx=L+cell*(j+.5)-4.5
            p.circle(cx,Y+285,23,ink,j===run.rope?gold:'#45728a',2)
            token(p,key,cx,Y+285,15,j<run.rope?mint:paper,ink)
          })
          ;['月','日','星'].forEach((key,i)=>{
            const x=L+i*cell,ok=key===lands[0].order[run.rope],bg=ok?'#24677b':'#123146'
            const top=Y+332+p.button('move-'+key,key+'形绳扣',x,Y+332,cell-9,60,!ok)
            p.box(x,top,cell-9,60,12,bg,ok?mint:'#41677c')
            token(p,key,x+(cell-9)/2,top+30,19,ok?paper:'#7193a1',bg)
          })
        }else{
          const wave=run.incoming>=8,sz=(B-14)/3
          if(run.moves&&Object.values(run.moves).every(a=>!a||a.clear===run.fog)){
            cloud(p,c-36,Y+279,13)
            p.text('0',c-15,Y+279,17,mint)
            p.icon('go',c+7,Y+279,15,paper)
            p.icon('cup',c+34,Y+279,24,gold)
          }else{
            breaker(p,c-23,Y+279,wave?26:15,p.time)
            p.icon('heart',c+9,Y+279,15,'#ff929b')
            p.text('−'+run.incoming,c+33,Y+279,16,paper)
          }
          ;(['light','guard','burst'] as const).forEach((id,j)=>{
            const a=run.moves?.[id],xx=L+j*(sz+7),mid=xx+sz/2
            const title=j===1?(run.resting?'歇盾':'挡浪'):j?'大招':'轻击'
            const label=title+(a?'，消雾 '+a.clear+'，受伤 '+a.loss+(a.bonus?'，挡浪加 10 分':''):'')
            const yy=Y+308+p.button('move-'+id,label,xx,Y+308,sz,114,!a)
            const good=!!a&&(a.clear===run.fog||!!a.bonus||wave&&!a.loss)
            tablet(p,xx,yy,sz,114,a?['#2069a2','#157b75','#ae5824'][j]:'#32465e',ink,good?gold:a?mint:'#4b6480',good)
            p.c.save();p.c.globalAlpha*=a?1:.48
            emblem(p,run.storm?'F03':'F02',j,mid,yy+39,35)
            p.c.restore()
            if(j===0&&run.energy<2){
              p.text('+',mid+19,yy+12,12,gold)
              p.star(mid+30,yy+12,6,gold)
            }
            if(!a&&j===1)p.line([mid-18,yy+7,mid+18,yy+40],'#ff8971',4)
            p.text(title,mid,yy+53,16,a?paper:'#a2bacc')
            if(a){
              cloud(p,mid-16,yy+77,10)
              p.text('−'+a.clear,mid+12,yy+77,15,paper)
              if(a.bonus){
                p.icon('heart',mid-31,yy+98,12,'#ff929b')
                p.text('−'+a.loss,mid-16,yy+98,13,paper)
                p.icon('cup',mid+4,yy+98,13,gold)
                p.text('+'+a.bonus,mid+25,yy+98,13,gold)
              }else if(a.loss){p.icon('heart',mid-15,yy+98,14,'#ff929b');p.text('−'+a.loss,mid+9,yy+98,14,paper)}
              else p.icon('check',mid,yy+98,16,mint)
            }else if(j===2)for(let k=0;k<2;k++){
              p.circle(mid+22*k-11,yy+83,9,ink,gold)
              if(run.energy>k)p.star(mid+22*k-11,yy+83,7,gold)
            }else p.icon('reset',mid,yy+83,18,mint)
          })
          btn('net-exit','结束本次挑战',433)
        }
      }
      break
    }
    default:return false
  }
  return true
}
