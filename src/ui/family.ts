import {panel,tablet,medallion} from './atelier.ts'
import {courses,type Course,rules} from '../domain/content.ts'
import {Paint,gold,paper,white,mint,ink} from './paint.ts'
import type {Frame} from './model.ts'
import {paragraph} from './quiz.ts'

const stages=[['M','小学'],['J','初中'],['H','高中']]
const subjects=[['M','数学'],['P','物理'],['C','化学'],['B','生物']]
export function shelfFor(book?:Course){
  return stages.find(([,name])=>name===book?.stage)?.[0]??'M'
}
export function shelf(group:string,subject?:string){
  const stage=courses.filter(b=>shelfFor(b)===group)
  const choices=subjects.filter(([id])=>stage.some(b=>b.subject===id))
  const selected=choices.find(([id])=>id===subject)?.[0]??choices[0]?.[0]
  return {choices,selected,books:stage.filter(b=>b.subject===selected)}
}

export function familyPanel(p:Paint,u:Frame,w:number,h:number){
  const wide=h===400,base=wide?386:516
  const m=u.model,B=Math.min(w-32,wide?710:440),x=(w-B)/2,c=w/2,y=(h-base)/2
  const title=(text:string)=>{
    p.heading=text
    panel(p,x-14,y,B+28,base)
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
      const fromFamily=u.stack?.at(-1)?.panel==='family'
      title(fromFamily?'换教材':'教材与报告')
      const {choices,selected,books:list}=shelf(group,u.subject??(m.scheduled??m.library)?.subject)
      const has=!!m.scheduled
      const filterWidth=wide?Math.min(300,.46*B):B
      p.box(x,y+60,filterWidth,48,12,'#0a3046','#396c80')
      p.text((m.locked?'本场 ':'当前 ')+old,x+9,y+84,15,paper,'left',filterWidth*(has?.43:.92))
      if(has){
        p.text((m.locked?'→ 下场 ':'待恢复 ')+m.scheduled!.title,x+filterWidth*.47,y+84,15,gold,'left',filterWidth*.50)
      }
      const filters=(items:string[][],active:string|undefined,prefix:string,top:number)=>{
        const unit=(filterWidth+5)/items.length
        items.forEach(([id,label],j)=>{
          const l=x+j*unit,hot=id===active
          const name=prefix==='stage-'&&id==='M'?'小学数学':label
          const t=y+top+p.button(prefix+id,name+(hot?'，已选':''),l,y+top,unit-5,48)
          p.box(l,t+2,unit-5,44,11,hot?'#6fe2d5':'#163d56',hot?paper:'#386a85')
          p.text((hot?'✓ ':'')+name,l+(unit-5)/2,t+24,16,hot?ink:white,'center',unit-11)
        })
      }
      filters(stages,group,'stage-',wide?123:110)
      const multi=choices.length>1
      if(multi)filters(choices,selected,'books-',wide?178:160)
      const offset=wide?filterWidth+14:0,span=(B-offset+8)/2
      list.forEach((a,j)=>{
        const current=m.library?.id===a.id,pending=m.waiting?.id===a.id
        const bx=x+offset+j%2*span,by=y+(wide?multi?94:64:multi?219:159)+Math.floor(j/2)*(multi?60:49),bw=span-8
        const top=by+p.button('readcourse-'+a.id,'预览'+a.title+(pending?'，下场':current?'，当前':''),bx,by,bw,48)
        tablet(p,bx,top+2,bw,44,current?'#28796e':'#225c7c','#10314b',pending?gold:current?mint:'#43728e',pending||current)
        const hue=/下$/.test(a.book)?'#f29a6a':a.book.startsWith('选')?'#c3adff':'#6edac5'
        p.box(bx+8,top+10,18,27,3,hue,paper)
        p.line([bx+12,top+11,bx+12,top+36],ink,1)
        p.line([bx+15,top+17,bx+22,top+17],white,2)
        const term=/^([一二三四五六七八九])([上下])$/.exec(a.book)
        const book=term?term[1]+'年级 · '+term[2]:a.book
        p.text(book,bx+bw*.54,top+24,16,white,'center',bw-49)
        if(current||pending)p.text(pending?'→':'✓',bx+bw-14,top+24,16,pending?gold:mint)
      })
      const count=(stages.find(a=>a[0]===group)?.[1]??'')+(choices.find(a=>a[0]===selected)?.[1]??'')+'  ·  '+list.length+' 册'
      // A picker opened by the family panel already has an exit back to it.
      const footer=(dy:number)=>{
        if(fromFamily)return
        const span=(filterWidth+6)/2
        p.pill('go-trends','七天报告',x,y+dy,span-6,48,false,16,!m.isVoyage)
        p.pill('go-family','家庭设置',x+span,y+dy,span-6,48,false,16)
      }
      if(wide){
        p.line([x+offset-7,y+67,x+offset-7,y+358],'#48798e',1)
        if(has)p.pill('unqueue','取消换书',x,y+235,filterWidth,48,false,16)
        else p.text(count,x+filterWidth/2,y+253,16,mint)
        footer(304)
        break
      }
      if(multi)line(count,427)
      if(fromFamily){
        if(has)row('unqueue','取消换书',460)
      }else if(has){
        const span=(B+5)/3
        ;['取消换书','七天报告','家庭设置'].forEach((s,i)=>p.pill(['unqueue','go-trends','go-family'][i],s,x+i*span,y+460,span-5,48,false,15,i===1&&!m.isVoyage))
      }else footer(460)
      break
    }
    case 'contents':{
      const a=courses.find(a=>a.id===u.focus)!,v=u.preview,empty=!v?.count
      title('确认教材')
      const span=wide?(B-12)/2:B
      const bw=(span-34)/2
      ;[old,a.title].forEach((s,j)=>{
        const bx=x+(bw+34)*j
        p.box(bx,y+65,bw,80,10,j?'#17706e':'#13354a',j?mint:'#4e7183')
        p.box(bx+6,y+74,3,62,2,j?mint:'#4e7183')
        p.text(j?(m.locked?'下场':'换成'):(m.locked?'本场':'当前'),bx+bw/2,y+86,14,j?mint:'#b2d1e1')
        p.text(s,bx+bw/2,y+120,18,white,'center',bw-22)
      })
      p.icon('go',x+span/2,y+104,24,gold)
      const later=!!(v?.later&&u.laterExample)
      const items=(later?v?.laterChoices:v?.choices)??[]
      const preview=(later?v?.later:v?.prompt)??'原范围内没有可用题'
      const dense=items.some(item=>item.length>9)||items.join('').length>30||preview.length>40
      const example=(x:number,y:number,B:number)=>{
        const c=x+B/2
        if(v?.later){
          const tab=Math.min(112,(B-94)/2)
          p.text(v.count+' 道可练',x+2,y+170,14,mint,'left',B-tab*2-11)
          for(const j of [0,1]){
            const xx=x+B-(2-j)*tab-(j?0:5),name=j?'后续例题':'当前例题',active=!!j===later
            const yy=y+147+p.button(j?'example-next':'example-now',name,xx,y+147,tab,44)
            tablet(p,xx,yy,tab,43,active?'#27878c':'#153755','#112c48',active?mint:'#42718c',active)
            p.text(name,xx+tab/2,yy+21,15,active?gold:paper)
          }
        }else p.text('例题   ·   '+(v?.count??0)+' 道可练基础题',c,y+171,15,mint)
        const height=dense?148:102,rows=dense&&items.length>2?2:1
        const strip=items.length?(dense?rows*46:38):0,header=height-strip
        p.box(x,y+194,B,height,12,'#092739','#367488')
        paragraph(p,preview,c,y+194+header/2,B-18,header-6,paper,18)
        if(strip){
          const cols=Math.ceil(items.length/rows),unit=(B-12)/cols
          items.forEach((item,i)=>{
            const left=x+6+i%cols*unit,top=y+194+header+Math.floor(i/cols)*strip/rows
            if(i%cols)p.line([left,top+3,left,top+strip/rows-6],'#396079',1)
            paragraph(p,item,left+unit/2,top+strip/rows/2-2,unit-6,strip/rows-3,mint,15)
          })
        }
      }
      const note=m.locked&&m.scheduled&&m.scheduled.id!==a.id?'替换预约 · '+m.scheduled.title:m.locked?'本场不换题':'原进度保留'
      const change=empty||u.resetRange
      const placement=change?'restoreBook':'placement-'+a.id
      const name=change?(u.resetRange?'✓ 已选全册范围':'恢复全册范围'):'第 '+v!.step+' 站 · 调整起点  ›'
      if(wide){
        if(u.bookSample){
          example(x+span+12,y-86,span)
          p.pill('foldSample','收起例题',x,y+222,span,46)
        }else{
          p.pill('bookSample','看例题  ›',x+span+12,y+82,span,64,false,17,empty)
          p.text(note,x+span/2+span+12,y+188,15,paper,'center',span-10)
        }
        p.pill(placement,name,x,y+166,span,48)
        half('back','‹  重选',276)
      }else{
        if(u.bookSample){
          example(x,y,B)
          row('foldSample','收起例题',dense?348:306)
        }else{
          p.icon('book',c-10,y+200,42,mint)
          p.icon('go',c+14,y+203,18,gold)
          line(note,252,m.scheduled?gold:paper,15)
          if(!empty)half('bookSample','看例题  ›',294)
          if(empty)row(placement,name,294)
          else half(placement,change?name:'起点 · 第 '+v!.step+' 站  ›',294,true)
        }
        half('back','‹  重选',403)
      }
      const booked=m.locked&&m.waiting?.id===a.id&&m.waiting.option===u.option&&m.waiting.restore===!!u.resetRange
      half('select-'+a.id,booked?'已预约':m.locked?'下场换书':'用这本',wide?276:403,true,true,empty||booked||m.locked&&a.id===m.library?.id&&u.option==='keep'&&!u.resetRange)
      line('K12-KGraph · Hao Liang 等 · CC BY-NC-SA 4.0',wide?353:481,'#a4c4ce',12)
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
        const id=(pick?'startAt-':'pace-')+n,word='★'.repeat(i+1)+'     '+label
        if(wide)half(id,word,140+60*Math.floor(i/2),!!(i%2))
        else row(id,word,143+60*i,false)
      })
      if(pick)row('startAt-keep','按这本书原来的进度',wide?258:385)
      row('back','返回',wide?317:450)
      break
    }
    case 'family':{
      const no=m.locked||m.screen!=='map'
      const advanced=u.tab===1
      const fromBooks=u.stack?.at(-1)?.panel==='shelves'
      title(advanced?'练习设置':fromBooks?'家庭设置':'家庭区')
      line(old+(m.scheduled?' → '+m.scheduled.title:''),84,gold,17)
      if(!advanced&&fromBooks){
        // The book picker behind this panel already owns reports and book changes.
        const top=wide?182:263
        const profile=m.player.name+'   ·   '+(checked?.count??0)+' 道可练'
        if(wide){
          p.sprite(m.player.index,c-111,y+159,53)
          p.text(profile,c+29,y+133,16,mint,'center',Math.min(B-90,222))
        }else{
          p.sprite(m.player.index,c,y+197,84)
          line(profile,224)
        }
        if(no)row('manage','档案管理',top)
        else if(wide){
          half('page-1','练习设置',top)
          half('manage','档案管理',top,true)
        }else{
          row('page-1','练习设置',top)
          row('manage','档案管理',top+60)
        }
        const next=wide?244:384
        if(m.hold)row('go-calendar','核对日期',next,true,m.screen!=='map')
        else if(no&&m.suspended)row('resume','回原题',next,true)
        else if(!no&&!checked?.count)row('restoreRange','恢复全册主题和难度',next,true)
        else if(!no)line('每次 '+(draft?.minutes??m.minutes)+' 分钟',next+21)
        row('home',no&&!m.suspended?'返回本场':'回到海图',wide?308:445,true)
        break
      }
      if(wide){
        if(!advanced){
          if(m.hasLibrary)half('books',m.scheduled?'查看预约':'换教材',112,false,true,no&&!m.locked)
          if(m.isVoyage)half('go-trends','七天报告',112,true,false)
          else half('go-report','主题与来源',112,true)
          if(!no)half('page-1','练习设置',176)
          half('manage','档案管理',176,true)
          if(m.hold)half('go-calendar','核对日期',228,true,true,m.screen!=='map')
          else if(no&&m.suspended)half('resume','回原题',228,true,true)
          else if(!no&&!checked?.count)half('restoreRange','恢复全册主题和难度',228,true,true)
          else p.text((checked?.count??0)+' 道可练',x+B*.75,y+252,15,mint)
          row('home',no&&!m.suspended?'返回本场':'回到海图',308,true)
          break
        }
      }
      if(!advanced){
        if(m.hasLibrary)row('books',m.scheduled?'查看预约':'换教材',116,true,no&&!m.locked)
        if(m.isVoyage)row('go-trends','七天报告',177,!m.hasLibrary)
        else row('go-report','主题与来源',177)
        if(!no)row('page-1','练习设置',239)
        row('manage','档案管理',301)
        if(m.hold)row('go-calendar','核对日期',365,true,m.screen!=='map')
        else if(no&&m.suspended)row('resume','回原题',365,true)
        else if(!no&&!checked?.count)row('restoreRange','恢复全册主题和难度',365,true)
        else if(!no)line((checked?.count??0)+' 道可练    ·    每次 '+(draft?.minutes??m.minutes)+' 分钟',388)
        row('home',no&&!m.suspended?'返回本场':'回到海图',441,true)
        break
      }
      row('go-scope','学习范围   ·   '+(draft?.points.length??0)+' 个主题',wide?105:116,false,no)
      line((checked?.count??0)+' 道可练',wide?319:189,checked?.count?mint:gold)
      half('set-level','难度上限 '+['','基础','应用','全部'][draft?.level??m.difficulty],wide?157:212,false,false,no)
      half('set-rest','每次 '+(draft?.minutes??m.minutes)+' 分钟',wide?157:212,true,false,no)
      half('set-check','摸底  '+(draft?.check?'✓':'关'),wide?209:268,false,false,no||!checked?.check&&!draft?.check)
      half('set-permits','塔顶谜题 '+(draft?.permits?'✓':'关'),wide?209:268,true,false,no)
      half('go-pace','起点 · '+['基础','应用','变式','综合'][Math.floor(((draft?.pace??m.pace)-1)/6)],wide?261:324,false,false,no||!m.library)
      p.text('休息 '+rules.study.breakSeconds/60+' 分钟',x+B*.76,y+(wide?285:348),15,mint)
      if(!checked?.count)row('restoreRange','恢复全册主题和难度',wide?332:394,true)
      else if(u.dirtyPlan)row('applyPlan','保存并返回游戏',wide?332:394,true)
      else row('page-0',fromBooks?'‹  家庭设置':'‹  家庭区',wide?332:394)
      break
    }
    case 'manage':
      title('档案管理')
      p.sprite(m.player.index,c,y+135,93)
      line(old,184)
      if(u.trial||u.cloud){
        if(u.cloud)row('profiles','我的进度',215)
        row('newLap','从头开始',275)
        row('back','返回',432,true)
        break
      }
      row('profiles','切换档案',215)
      if(u.portable&&m.isVoyage)row('copy-menu','备份与导入',275,true)
      row('reset','清除本轮记录…',353)
      row('back','返回',432,true)
      break
    case 'copies':{
      const preview=u.copyPreview,list=[{id:0},...u.copies??[]]
      title(preview?'核对备份':u.recovery?'恢复进度':'备份与导入')
      const label=(id=0)=>id?'副本 '+id:'原档'
      line(u.recovery?label(u.copy)+' 暂时无法读取':'当前 · '+label(u.copy)+'    第 '+m.lap+' 轮',84)
      if(preview){
        p.box(x,y+124,B,169,16,'#0a3046','#396c80')
        line((m.hasLibrary?'全册版':'演练版')+'  ·  '+preview.day,159,paper,14)
        line('第 '+preview.lap+' 轮     '+preview.clears+' / 24 关',207,gold,21)
        line('保留原档，另存一份',262)
        row('confirmCopy','存为副本并打开',329,true)
        row('cancelCopy','取消',398)
      }else{
        if(u.recovery)row('previewCopy','打开备份文件',115,true)
        else{
          half('exportCopy','导出本轮',115,false,true)
          half('previewCopy','导入文件',115,true)
        }
        line('切换进度',200)
        list.slice(u.tab*4,u.tab*4+4).forEach(({id},j)=>{
          const active=id===(u.copy??0)
          const entry=u.copies?.find(r=>r.id===id)
          row('useCopy-'+id,label(id)+(entry?'  ·  '+entry.day:'')+(active?u.recovery?'  ·  已保留':'  ✓':''),222+j*53,false,active)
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
        const t=wide?99+i*52:104+i*63
        half('scope-'+a.id,(selected?'✓ ':'＋ ')+a.name,t,false,false,selected&&draft?.points.length===1)
        half('know-'+a.id,known?'✓  已学过':'○  未标记',t,true,false,!selected)
      })
      if(wide){
        line('可练 '+(checked?.count??0)+' 道',318)
        half('back','取消',332)
        half(checked?.count?'stageScope':'restoreRange',checked?.count?'完成选择':'恢复全册主题和难度',332,true,true)
        break
      }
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
