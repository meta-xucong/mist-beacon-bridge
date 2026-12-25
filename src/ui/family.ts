import {panel,tablet,medallion} from './atelier.ts'
import {courses,type Course,rules} from '../domain/content.ts'
import {Paint,gold,paper,white,mint,ink} from './paint.ts'
import type {Frame} from './model.ts'
import {paragraph} from './quiz.ts'

const groups=[['M','小学'],['J','初中'],['H','高中'],['P','物理'],['C','化学'],['B','生物']]
export function shelfFor(book?:Course){
  if(!book)return 'M'
  return book.subject!=='M'?book.subject:book.stage==='小学'?'M':book.stage==='初中'?'J':'H'
}

export function familyPanel(p:Paint,u:Frame,w:number,h:number){
  const m=u.model,B=Math.min(w-32,440),x=(w-B)/2,c=w/2,y=(h-516)/2
  const title=(text:string)=>{
    p.heading=text
    panel(p,x-14,y,B+28,516)
    p.icon('family',x+22,y+32,28,mint)
    p.text(text,c,y+31,21,paper,'center',B-99)
    const r=x+B-23,t=y+31+p.button('close','取消并返回',r-24,y+7,48,48)
    medallion(p,r,t,18);p.icon('exit',r,t,18)
  }
  const line=(s:string,dy:number,col=mint,size=15)=>p.text(s,c,y+dy,size,col,'center',B-6)
  const row=(id:string,s:string,dy:number,hot=false,off=false)=>p.pill(id,s,x,y+dy,B,48,hot,16,off)
  const half=(id:string,s:string,dy:number,right=false,hot=false,off=false)=>p.pill(id,s,x+(right?(B+8)/2:0),y+dy,(B-8)/2,48,hot,15,off)
  const old=m.library?.title??'演练'
  const group=u.group??shelfFor(m.scheduled??m.library)
  const draft=u.plan,checked=u.checked
  switch(u.panel){
    case 'shelves':{
      title('换教材')
      const list=courses.filter(a=>shelfFor(a)===group)
      const has=!!m.scheduled
      p.box(x,y+60,B,48,12,'#0a3046','#396c80')
      p.text((m.locked?'本场 ':'当前 ')+old,x+10,y+84,15,paper,'left',B*(has?.48:.63))
      if(has){
        p.text((m.locked?'→ 下场 ':'待恢复 ')+m.scheduled!.title,x+B*.48,y+84,15,gold,'left',B*.49)
      }else{
        const down=p.button('go-family','家庭设置与报告',x+B*.63,y+60,B*.37,48)
        p.text('设置与报告 ›',x+B-9,y+84+down,15,mint,'right',B*.35)
      }
      groups.forEach(([id,label],j)=>{
        const left=x+j*B/6,t=y+112+p.button('books-'+id,(j<3?'数学':'')+label,left,y+112,B/6,48)
        p.box(left+1,t+3,B/6-2,42,9,id===group?'#65e4d0':'#164158',id===group?white:'#376781')
        p.text(label,left+B/12,t+24,16,id===group?ink:white)
      })
      const cols=list.length>6&&group!=='M'?3:2
      const span=(B+7)/cols
      list.forEach((a,j)=>{
        const current=m.library?.id===a.id,pending=m.waiting?.id===a.id
        const bx=x+j%cols*span,by=y+165+Math.floor(j/cols)*49,bw=span-7
        const top=by+p.button('readcourse-'+a.id,'预览'+a.title,bx,by,bw,48)
        tablet(p,bx,top+3,bw,42,current?'#278078':'#20566c','#11374e',pending?gold:current?mint:'#42708a',pending||current)
        const hue=group==='M'?(j%2?'#ea916b':'#64d3bc'):'#8abde8'
        p.box(bx+7,top+10,18,27,3,hue,paper)
        p.line([bx+11,top+11,bx+11,top+36],ink,1)
        p.line([bx+14,top+17,bx+21,top+17],white,2)
        const book=group==='M'?(Math.floor(j/2)+1)+' 年级 · '+(j%2?'下':'上'):a.book
        p.text(book,bx+bw*.55,top+24,group==='M'?16:15,white,'center',bw-47)
        if(current||pending)p.text(pending?'→':'✓',bx+bw-12,top+24,15,pending?gold:mint)
      })
      if(list.length<11)line('共 '+list.length+' 册  ·  选一本看例题',423)
      if(has){
        half('unqueue','撤销下场换书',460)
        half('go-family','设置与报告',460,true)
      }else line(m.locked?'本题保留，回到海图后换书':'地图、伙伴和各册记录都会保留',481)
      break
    }
    case 'contents':{
      const a=courses.find(a=>a.id===u.focus)!,v=u.preview,empty=!v?.count
      title('确认教材')
      const bw=(B-34)/2
      ;[old,a.title].forEach((s,j)=>{
        const bx=x+(bw+34)*j
        p.box(bx,y+65,bw,80,10,j?'#17706e':'#13354a',j?mint:'#4e7183')
        p.box(bx+6,y+74,3,62,2,j?mint:'#4e7183')
        p.text(j?(m.locked?'下场':'换成'):'当前',bx+bw/2,y+86,14,j?mint:'#b2d1e1')
        p.text(s,bx+bw/2,y+120,18,white,'center',bw-22)
      })
      p.icon('go',c,y+104,24,gold)
      line('例题   ·   '+(v?.count??0)+' 道可练基础题',171,mint)
      p.box(x,y+192,B,104,12,'#092739','#367488')
      paragraph(p,v?.prompt??'原范围内没有可用题',c,y+244,B-18,88,paper,19)
      if(empty||u.resetRange)row('restoreBook',u.resetRange?'✓ 已选全册及全部难度':'恢复本册全部主题和难度',306)
      else row('placement-'+a.id,(!u.option||u.option==='keep'?'继续学习':'调整起点')+'  ·  '+['基础','应用','变式','综合'][Math.floor((v!.step-1)/6)]+'   ›',306)
      line(m.locked?'保留本场题目与得分，离场后切换':'保留各册学习进度和游戏进度',379,paper)
      half('back','‹  重选',403)
      half('select-'+a.id,m.locked?'下场换书':'应用这本',403,true,true,empty||m.locked&&a.id===m.library?.id&&u.option==='keep'&&!u.resetRange)
      line('K12-KGraph · Hao Liang 等 · CC BY-NC-SA 4.0',481,'#a4c4ce',12)
      break
    }
    case 'placement':
    case 'pace':{
      title('学习起点')
      const pick=u.panel==='placement'
      const book=pick?courses.find(a=>a.id===u.focus):m.library
      line(book?.title??'',81,gold,20)
      line('只调这本书的选题难度，地图不动',112)
      ;['基础起步','实际应用','变式练习','综合挑战'].forEach((label,i)=>{
        const n=1+6*i
        row((pick?'startAt-':'pace-')+n,'★'.repeat(i+1)+'     '+label,143+60*i,false)
      })
      if(pick)row('startAt-keep','按这本书原来的进度',385)
      row('back','返回',450)
      break
    }
    case 'family':{
      title('家庭区')
      const no=m.locked||m.screen!=='map'
      line(old+(m.scheduled?' → '+m.scheduled.title:''),78,gold,17)
      if(m.hasLibrary){
        half('books','换教材',100,false,!no&&!u.dirtyPlan,no&&!m.locked)
        half('go-scope','学习范围',100,true,false,no)
      }else row('go-scope','学习范围',100,false,no)
      half('go-trends','七天报告',156,false,false,!m.isVoyage)
      half('go-report','主题与来源',156,true)
      half('set-level','难度上限 '+['','基础','应用','全部'][draft?.level??m.difficulty],212,false,false,no)
      half('set-rest','每次 '+(draft?.minutes??m.minutes)+' 分钟',212,true,false,no)
      half('set-check','摸底  '+(draft?.check?'✓':'关'),268,false,false,no||!checked?.check&&!draft?.check)
      half('set-permits','塔顶谜题 '+(draft?.permits?'✓':'关'),268,true,false,no)
      half('go-pace','起点 · '+['基础','应用','变式','综合'][Math.floor(((draft?.pace??m.pace)-1)/6)],324,false,false,no||!m.library)
      half('manage','档案管理',324,true)
      if(m.hold)half('go-calendar','核对日期',380,false,false,m.screen!=='map')
      else p.text('休息 '+rules.study.breakSeconds/60+' 分钟',x+B*.24,y+404,15,mint)
      if(no&&m.suspended)half('resume','回原题',380,true,true)
      else p.text((checked?.count??0)+' 道可练',x+B*.76,y+404,15,checked?.count?mint:gold)
      if(no)row('home',m.suspended?'回到海图':'返回本场',450,!m.suspended)
      else if(!checked?.count)row('restoreRange','恢复全册主题和难度',450,true)
      else if(u.dirtyPlan)row('applyPlan','保存并返回游戏',450,true)
      else row('home','回到海图',450,!m.hasLibrary)
      break
    }
    case 'manage':
      title('档案管理')
      p.sprite(m.player.index,c,y+135,93)
      line(old,184)
      row('profiles','切换档案',215)
      if(u.portable&&m.isVoyage)row('copy-menu','备份与导入',275,true)
      row('reset','清除本轮记录…',353)
      row('back','返回',432,true)
      break
    case 'copies':{
      const preview=u.copyPreview,list=[{id:0},...u.copies??[]]
      title(preview?'核对备份':'备份与导入')
      const label=(id=0)=>id?'副本 '+id:'原档'
      line('当前 · '+label(u.copy)+'    第 '+m.lap+' 轮',84)
      if(preview){
        p.box(x,y+124,B,169,16,'#0a3046','#396c80')
        line((m.hasLibrary?'全册版':'演练版')+'  V0.20.0  ·  '+preview.day,159,paper,14)
        line('第 '+preview.lap+' 轮     '+preview.clears+' / 24 关',207,gold,21)
        line('保留原档，另存一份',262)
        row('confirmCopy','存为副本并打开',329,true)
        row('cancelCopy','取消',398)
      }else{
        half('exportCopy','导出本轮',115,false,true)
        half('previewCopy','导入文件',115,true)
        line('切换进度',200)
        list.slice(u.tab*4,u.tab*4+4).forEach(({id},j)=>{
          const active=id===(u.copy??0)
          const entry=u.copies?.find(r=>r.id===id)
          row('useCopy-'+id,label(id)+(entry?'  ·  '+entry.day:'')+(active?'  ✓':''),222+j*53,false,active)
        })
        if(u.tab)half('prev-'+(u.tab-1),'上一页',447)
        if((u.tab+1)*4<list.length)half('page-'+(u.tab+1),'下一页',447,true)
      }
      break
    }
    case 'scope':{
      title('学习范围')
      line('开放练习                         已经学过',82)
      m.details.forEach((a,i)=>{
        const selected=draft?.points.includes(a.id),known=draft?.learned.includes(a.id)
        const t=104+i*63
        half('scope-'+a.id,(selected?'✓ ':'＋ ')+a.name,t,false,false,selected&&draft?.points.length===1)
        half('know-'+a.id,known?'✓  已学过':'○  未标记',t,true,false,!selected)
      })
      line('可练 '+(checked?.count??0)+' 道  ·  至少保留一个主题',376)
      if(!checked?.count)row('restoreRange','恢复全册主题和难度',401,true)
      else row('stageScope','完成选择',401,true)
      row('back','取消',458)
      break
    }
    default:return false
  }
  return true
}
