import {lessonCue} from '../domain/lessonCue.ts'
import {boardCue,studySketch} from './studySketch.ts'
import {mapProblem,ruler,barriers} from './mapProblem.ts'
import {relation} from '../domain/relations.ts'
import {keyLimits} from '../domain/desks.ts'
import {countDesk} from './counting.ts'
import {dockSketch,hasDockSketch} from './dockPuzzle.ts'
import {learningBoard} from './learningBoard.ts'
import {methods} from './methods.ts'
import {workbench} from './workbench.ts'
import {tablet} from './atelier.ts'
import {emblem} from './emblem.ts'
import {casting,pendingCast} from './pairedCast.ts'
import {cabin} from './rigging.ts'
import {figure} from './figure.ts'
import {paperTool,paperLab} from './paperLab.ts'
import {countTitle,picture,drawPicture,fruitIcon} from './pictures.ts'
import {answerCode} from '../domain/response.ts'
import {Paint,gold,paper,white,ink,mint} from './paint.ts'
import type {Frame} from './model.ts'
declare const WITH_WORKSHOP:boolean

export function lines(value:string,n:number){
  const result:string[]=[]
  let part='',used=0
  // Wrap a number with its sign, decimal or fraction and adjacent unit.
  const runs=value.match(/[−-]?\d+(?:\.\d+)?(?:\/\d+)?(?:平方厘米|立方厘米|平方分米|立方分米|平方米|立方米|毫升|千米|厘米|分米|毫米|千克|公斤|分钟|小时|千瓦|℃|°|米|升|克|秒|元|角|%|％|[a-zA-Z]²?)?|./gu)??[]
  for(const ch of runs){
    const add=Array.from(ch).reduce((n,c)=>n+(/[ -~]/.test(c)?.62:1),0)
    if(used+add>n&&part&&!/[。，、？）！]/.test(ch)){result.push(part);part='';used=0}
    part+=ch;used+=add
  }
  if(part)result.push(part)
  return result
}
export function paragraph(p:Paint,value:string,x:number,y:number,w:number,h:number,color:string,size:number){
  let rows=lines(value,w/size)
  while(size>13&&rows.length*(size+4)>h){size--;rows=lines(value,w/size)}
  const step=Math.min(size+5,h/rows.length)
  rows.forEach((s,j)=>p.text(s,x,y+step*(j-(rows.length-1)/2),size,color,'center',w))
}
type Option={key:string;label:string;removed:boolean}
const compact=(options:Option[])=>options.length===2||options.length===3&&options.every(o=>o.label.length<=6)
export function answers(p:Paint,prefix:string,options:Option[],x:number,y:number,w:number,h:number,vertical=false){
  const cols=vertical?1:compact(options)?options.length:2
  const width=(w-8*(cols-1))/cols,rows=Math.ceil(options.length/cols),height=(h-(rows-1)*8)/rows
  options.forEach(({key,label,removed},j)=>{
    const span=j===2&&options.length===3&&rows===2?w:width
    const left=x+(j%cols)*(width+8),id=prefix+key
    const top=y+Math.floor(j/cols)*(height+8)+p.button(id,key+'  '+label,left,y+Math.floor(j/cols)*(height+8),span,height,removed)
    const active=p.pressed===id||p.hover===id
    tablet(p,left,top,span,height,active?'#3399a5':'#237992','#103954',active?gold:removed?'#40546a':'#6ac3ce',active,!!removed)
    const split=/^(\d+)个余(\d+)个$/.exec(label)
    if(split){
      p.text((removed?'× ':'')+split[1]+' 个',left+span/2,top+height*.3,19,removed?'#879cae':white,'center',span-9)
      p.text('余 '+split[2]+' 个',left+span/2,top+height*.72,15,removed?'#879cae':gold,'center',span-9)
      return
    }
    const short=label.length<=6
    if(short){
      const pict=({左组:'←',右组:'→',一样多:'=',左边多:'>',右边多:'<',圆形:'●',三角形:'▲',正方形:'■',圆:'●',苹果:'苹果',梨:'梨'} as Record<string,string>)[label]
      if(removed)p.icon('exit',left+span/2,top+height*.28,21,'#ff9882')
      else if(pict==='梨'||pict==='苹果')fruitIcon(p,pict,left+span/2,top+height*.32,Math.min(16,height*.22))
      else if(pict)p.text(pict,left+span/2,top+height*.33,22,mint)
      paragraph(p,label,left+span/2,top+height*(removed||pict?.70:.5),span-10,height-19,removed?'#839dad':white,removed||pict?17:25)
    }else paragraph(p,(removed?'× ':key+'  ')+label,left+span/2,top+height/2,span-10,height-5,removed?'#839dad':white,17)
  })
}
type Activity={
  title:string;format:string;hint:string;reasons?:string[];removed:string[]
  choices:{id:string;label:string}[]
}
export function originalTask(p:Paint,u:Frame,s:string,hint:string,level:number,x:number,y:number,w:number,h:number){
  const a=picture(s),cx=x+w/2
  const kit=(u.model.lesson??u.model.task)?.kit
  if(kit)return learningBoard(p,u,kit,s,hint,x,y,w,h,paragraph)
  const aid=a?.kind==='groups'?undefined:(u.model.lesson??u.model.task)?.ref?.aid
  const card=(u.model.lesson??u.model.task)?.id
  const cue=boardCue(card,s)
  if(cue&&!(cue.art==='aid'&&aid)){
    const help=hint?Math.min(h*.49,Math.max(34,lines(hint,(w-32)/16).length*20+10)):0
    const need=Math.max(28,lines(s,(w-8)/18).length*22+4),room=h-help-need
    const show=room>=43&&!!cue.art
    const head=show?need:h-help
    paragraph(p,s,cx,y+head/2,w-8,head,white,show?18:u.panel==='original'?25:20)
    if(show){
      const key=(u.model.lesson??u.model.task)?.ref?.recipe??''
      const art=cue.art==='known'?'known '+key+' '+cue.focus:cue.art
      studySketch(p,s,art,level,x,y+head,w,room)
    }
    if(help){
      const top=y+h-help
      p.box(x,top,w,help,10,'#09293c')
      for(let j=0;j<3;j++)p.circle(x+12,top+help/2+(j-1)*8,2.8,j<level?gold:'#39637b')
      paragraph(p,hint,cx+7,top+help/2,w-32,help-3,level===1?gold:paper,16)
    }
    return
  }
  if(u.panel==='original'&&card&&!level&&(card.startsWith('H41_')||hasDockSketch(card))){
    paragraph(p,s,cx,y+h*.30,w,h*.56,white,22)
    if(card==='H41_enzyme')barriers(p,cx,y+h*.76,w,true)
    else if(card.startsWith('H41_'))ruler(p,cx,y+h*.76,w)
    else{
      const choices=u.model.lesson?.choices??u.model.task!.choices.map(v=>({id:v.key,label:v.label}))
      dockSketch(p,card,cx,y+h*.76,w,h*.4,u.draft??'',choices)
    }
    return
  }
  if(card?.startsWith('H20_')&&!level){
    paragraph(p,s,cx,y+h*.32,w,h*.6,white,20)
    workbench(p,card,cx,y+h*.76,w,h*.36,'')
    return
  }
  if(paperTool(s)){
    const head=Math.min(Math.max(26,lines(s,w/17).length*21),level?h*.35:h*.48)
    const help=level?Math.min(Math.max(24,lines(hint,w/15).length*19+5),h-head-51):0
    paragraph(p,s,cx,y+head/2,w,head,white,18)
    paperLab(p,u,s,x,y+head+1,w,h-head-Math.max(0,help)-2,level)
    if(help>0)paragraph(p,hint,cx,y+h-help/2,w,help,paper,15)
    return
  }
  if(aid){
    const need=Math.max(31,lines(s,w/17).length*21),help=level?Math.min(h*.44,Math.max(35,lines(hint,w/15).length*19+6)):0
    const art=h-help-need-6
    const diagram=art>=(aid.startsWith('@')?55:26)
    const title=diagram?need:h-help
    paragraph(p,s,cx,y+title/2,w,title,white,18)
    if(diagram)figure(p,aid,cx,y+title+art/2+2,w,art,level)
    if(help)paragraph(p,hint,cx,y+h-help/2,w,help,paper,15)
    return
  }
  if(a){
    const prompt=a.kind==='sum'&&/^(?:用口诀算)?\d+(?:[＋×]|加|乘)/.test(s)?0:Math.min(h*.27,39)
    const verbal=['groups','equal','missing','frame','shape','sum','clock','pair','sticks','fruit','color'].includes(a.kind)
    const help=level>=3||verbal&&level?Math.max(0,Math.min(h*.35,58,h-prompt-48)):0
    if(prompt)paragraph(p,countTitle(s),cx,y+prompt/2,w,prompt,white,17)
    const keyboard=(u.model.lesson??u.model.task)?.issue===u.keyDesk&&!!u.keyDesk
    const start=p.buttons.length
    drawPicture(p,u,a,x,y+prompt,w,h-prompt-help,level)
    if(keyboard)p.buttons.splice(start)
    if(help)paragraph(p,hint,cx,y+h-help/2,w,help,paper,15)
    return
  }
  const help=hint?Math.min(h*.46,88):0
  const diagram=relation(s)
  const bio=(typeof WITH_WORKSHOP==='undefined'||WITH_WORKSHOP)&&card==='Q_biology_bx1_rjb_exe27'&&u.model.task?.again
  const title=Math.max(27,lines(s,w/18).length*22),room=h-help-title-5
  if(diagram&&room>=43||bio&&room>=64){
    paragraph(p,s,cx,y+title/2,w,title,white,18)
    if(diagram)mapProblem(p,diagram,x,y+title+2,w,room)
    else barriers(p,cx,y+title+room/2+4,w)
    if(help)paragraph(p,hint,cx,y+h-help/2,w-12,help-5,paper,16)
    return
  }
  paragraph(p,s,cx,y+(h-help)/2,w,h-help,white,u.panel==='original'?26:s.length<15?25:20)
  if(help){
    p.box(x,y+h-help,w,help,9,'#08273b')
    paragraph(p,hint,cx,y+h-help/2,w-12,help-4,paper,16)
  }
}
export const canListen=(u:Frame)=>!!u.voice&&!u.muted&&/^math_[1-6][ab]_/.test((u.model.lesson??u.model.task)?.ref?.book??'')
export const zoomLabel=(u:Frame)=>canListen(u)?'放大听':'放大'
export const numberTools=keyLimits
export const helpLabel=(level:number)=>['帮帮我','看方法','看答案','已讲解'][level]
export function handsOn(p:Paint,u:Frame,q:Activity,x:number,y:number,w:number,h:number,short=false,beside?:{x:number;y:number;w:number;h:number}){
  const draft=u.draft??'',cx=x+w/2,end=y+h
  const code=answerCode(q,draft),repeat=!!code&&q.removed.includes(code)
  const off=!code||repeat
  const numeric=q.format==='number',pair=q.format==='match'
  const block=numeric?188:pair?(short?174:beside?212:228):172
  const top=end-block,space=beside?.h??(top-y-5)
  const help=q.hint?Math.min(68,space*.48):0
  const act=u.model.lesson??u.model.task,card=act?.id
  if(card?.startsWith('H26_'))return methods(paragraph,p,u,card,q.title,q.hint,x,y,w,h,!!off,repeat,beside)
  const movable=act?.work==='axis'||act?.work==='rods',last=q.removed.at(-1)
  const prompt=(x:number,y:number,w:number)=>{
    const cx=x+w/2
    if(act?.work||lessonCue(card,q.title)){
      originalTask(p,u,q.title,q.hint,u.model.lesson?.level??u.model.task?.hintLevel??0,x,y,w,space)
    }else{
      const dock=!!card&&hasDockSketch(card)
      const tower=card?.startsWith('H41_')
      const fig=tower&&!help?Math.min(68,space*.52):(card?.startsWith('H20_')||dock)&&!help?Math.min(54,space*.46):0
      paragraph(p,q.title,cx,y+(space-help-fig)/2,w,space-help-fig,white,20)
      if(fig){
        const center=y+space-fig*.5
        if(card==='H41_enzyme')barriers(p,cx,center+4,w,true)
        else if(tower)ruler(p,cx,center,w)
        else if(dock)dockSketch(p,card!,cx,center,w,fig,draft,q.choices)
        else workbench(p,card!,cx,center,w,fig,draft)
      }
      if(help){
        p.box(x,y+space-help,w,help,9,'#08273b')
        paragraph(p,q.hint,cx,y+space-help/2,w-10,help-3,paper,16)
      }
    }
  }
  if(beside)prompt(beside.x,beside.y,beside.w)
  else prompt(x,y,w)
  if(act?.work&&movable&&u.keyDesk!==act.issue){
    const signed=keyLimits(act.ref?.book).signed
    const preview=u.bead?.issue===act.issue?u.bead.value:draft
    return countDesk(p,act.work==='axis',signed,preview,last,q.removed.includes(preview),x,top+5,w)
  }
  if(numeric){
    p.box(x,top,w,29,8,'#052335',repeat?'#ffac80':'#388294')
    p.text((repeat?'×  ':'')+(draft||'□'),cx,top+14,21,draft?gold:mint,'center',w-12)
    if(last&&!repeat)p.text('× '+last,x+9,top+14,14,'#ff937a','left',w*.28)
    const limits=numberTools(act?.ref?.book??u.model.library?.id)
    const back=movable&&(!draft||!!code&&code===draft&&Number.isInteger(+code)&&
      (act.work==='axis'?+code>=-12&&+code<=12:+code>=0&&+code<=99))
    const keys=['1','2','3',limits.signed?'negate':'','erase','4','5','6',limits.decimal?'.':'',back?'backDesk':'wipe','7','8','9','0','submitDraft']
    const labels:Record<string,string>={backDesk:act?.work==='axis'?'数线':'串珠',negate:'±',erase:'退格',wipe:'清空',submitDraft:repeat?'改一改':'提交'}
    const cell=(w-16)/5
    keys.forEach((k,i)=>{
      if(!k)return
      const extend=k==='erase'&&!limits.signed||(k==='wipe'||k==='backDesk')&&!limits.decimal
      p.pill(labels[k]?k:'digit-'+k,labels[k]??k,x+(i%5-Number(extend))*(cell+4),top+34+Math.floor(i/5)*53,extend?2*cell+4:cell,48,i===14&&!off,labels[k]&&k!=='negate'?15:21,i===14?off:(k==='erase'||k==='wipe')&&!draft)
    })
    return
  }
  const tile=(id:string,label:string,order:string,l:number,t:number,width:number,height:number)=>{
    const active=!!order
    t+=p.button(id,label,l,t,width,height)
    p.box(l,t,width,height,10,active?'#246e6a':'#123851',active?gold:p.hover===id?white:'#428798',active?2:1)
    const inset=active?18:0
    if(active)p.text(order,l+12,t+height/2,15,gold)
    if(card==='H33_wrong'&&id.startsWith('concept-')&&!draft)p.text(String('ABC'.indexOf(id.at(-1)!)+1),l+17,t+height/2,14,mint)
    paragraph(p,label,l+(width+inset)/2,t+height/2,width-inset-9,height-4,active?paper:white,16)
  }
  if(pair){
    const choice=q.choices.find(a=>a.id===draft[0])
    const t=top+(short?0:4)
    if(!choice){
      q.choices.forEach(({id,label},j)=>tile('concept-'+id,label,'',x,t+(beside?0:22)+j*51,w,48))
    }else{
      const span=Math.round(w*.32)
      tile('concept-'+choice.id,choice.label,'↶',x,t+8,span,155)
      p.icon('go',x+span/2,t+142,19,gold)
      q.choices.forEach(({id},j)=>tile('reason-'+id,q.reasons![j],draft[1]===id?'✓':'',x+span+6,t+9+j*52,w-span-6,48))
    }
  }else{
    const cell=(w-12)/3
    const card=(j:number,key:string,slot:boolean)=>{
      const l=x+j*(cell+6),t=top+(slot?0:60)
      const a=q.choices.find(a=>a.id===key)
      if(a){
        const move=u.slide
        if(move&&move.id==='place-'+key&&!u.reduced){
          const f=Math.min(1,(Date.now()-move.start)/175),ease=1-(1-f)**3
          const tx=l+(move.x-l)*(1-ease),ty=t+(move.y-t)*(1-ease)-10*Math.sin(f*Math.PI)
          tile(move.id,a.label,slot?'↶':'',tx,ty,cell,54)
        }else tile('place-'+key,a.label,slot?'↶':'',l,t,cell,54)
      }else{
        p.box(l,t,cell,54,10,'#09273b','#48768a')
        if(slot&&j===draft.length){
          p.box(l,t,cell,54,10,'#174361',mint,2)
          p.icon('go',l+cell/2,t+27,24,mint)
        }else if(slot)p.circle(l+cell/2,t+27,4,'#507388')
      }
    }
    q.choices.forEach(({id},j)=>{
      card(j,draft[j],true)
      card(j,draft.includes(id)?'':id,false)
    })
  }
  if(short){
    p.pill('submitDraft',repeat?'改一改':'提交',x,y-54,61,48,!off,15,off)
    p.pill('wipe','清空',x+66,y-54,52,48,false,14,!draft)
    return
  }
  p.pill('wipe','清空',x,end-48,w*.29,48,false,16,!draft)
  p.pill('submitDraft',repeat?'换个答案':pair?'提交判断和依据':'提交顺序',x+w*.29+6,end-48,w*.71-6,48,!off,16,off)
}

// Tabletops in short windows: keep all coordinates in CSS pixels, including drag origins.
export function sideQuiz(p:Paint,u:Frame,w:number,h:number){
  const m=u.model,t=m.task!,single=t.format==='single'
  const right=Math.min(498,Math.floor(w*(single?.405:.475))),cut=w-right
  const x=cut+12,r=right-24
  p.box(0,0,w,h,0,p.grad(0,h,'#174860','#071b32'))
  p.box(0,0,cut,h,0,p.grad(0,h,'#15445b','#0c293d','#092337'))
  p.line([cut,0,cut,h],'#dcb477',2)
  const header=(id:string,title:string,key:string,j:number)=>{
    const left=8+52*j
    const y=28+p.button(id,title,left,4,48,48)
    p.circle(left+24,y,20,'#08243b',gold,1.6)
    p.icon(key,left+24,y,23,paper)
  }
  const simple=u.trial||u.cloud
  header('pause',simple?'菜单':'暂停与设置','pause',0)
  const hand=!single&&pendingCast(u)
  if(!simple&&!hand&&cut>=(t.skill?286:352))header('sound',u.muted?'开启声音':'关闭声音',u.muted?'mute':'sound',1)
  if(!simple&&!hand&&cut>=(t.skill?337:405))header('journal','航行手帐','book',2)
  let edge=cut-10
  const tool=(id:string,label:string,b:number,disabled=false)=>{
    edge-=b
    p.pill(id,label,edge,5,b,47,false,16,disabled)
    edge-=7
  }
  tool('hint',helpLabel(t.hintLevel),83,t.hintLevel===3)
  if(t.purpose==='diagnostic')tool('skipCheck','跳过',64)
  else tool('original',zoomLabel(u),64)
  if(!t.skill)tool('cancel','跳过',64)
  if(hand)casting(p,u,61,5,edge-61)
  p.line([12,58,cut-12,58],'#49869c',1)
  const box={x:12,y:64,w:cut-24,h:h-71}
  if(single){
    const tag=!t.skill?'结伴':m.reef?(m.duel?'点灯接力':'点灯得两招'):t.skill==='light'?'轻击':t.skill==='guard'?'守击':'大招'
    const banner=Math.min(75,Math.max(51,h*.19))
    if(pendingCast(u))casting(p,u,x,banner/2-23,r)
    else{
      if(m.reef&&t.skill)cabin(p,x+23,banner/2,.85,false,0,true)
      else emblem(p,m.player.id,t.skill==='guard'?1:t.skill==='burst'?2:t.skill?0:3,x+23,banner/2+17,39)
      p.text(tag,x+52,banner/2,17,gold,'left',r-56)
    }
    const rows=t.choices.length<=3
    const height=Math.min(h-banner-8,rows?t.choices.length*82:175)
    originalTask(p,u,t.prompt,t.explanation||t.hint,t.hintLevel,box.x,box.y,box.w,box.h)
    answers(p,'option-',t.choices,x,banner+(h-banner-height-8)/2,r,height,rows)
  }else{
    const inner=Math.min(h-6,244)
    handsOn(p,u,{...t,title:t.prompt,removed:t.rejected,choices:t.choices.map(c=>({id:c.key,label:c.label}))},
      x,(h-inner)/2,r,inner,false,box)
  }
  if(u.gated&&!u.reduced)p.box(0,0,w,h,0,'#06182e78')
}
export function quizHeight(ui:Frame,w:number,h:number){
  const t=ui.model.task!,width=Math.min(w-28,740)
  if(boardCue(t.id,t.prompt)?.art)return Math.min(h-174,t.format==='single'?(t.hintLevel?426:360):458)
  if(t.format!=='single')return Math.min(h-174,t.hintLevel?458:410)
  if(t.kit)return Math.min(h-174,446)
  if(paperTool(t.prompt))return Math.min(h-174,t.hintLevel?422:374)
  if(t.ref?.aid)return Math.min(h-174,t.hintLevel||!compact(t.choices)?424:345)
  if(picture(t.prompt))return Math.min(h-174,t.hintLevel>=3?402:344)
  if(relation(t.prompt)||t.again)return Math.min(h-174,t.hintLevel?436:367)
  const n=lines(t.prompt,width/20).length
  return Math.min(h-174,Math.max(255,96+Math.max(60,n*25)+(compact(t.choices)?74:146)+(t.hintLevel?Math.min(82,lines(t.explanation||t.hint,(width-12)/16).length*22+10):0)))
}
import {jobWord} from './actionGuide.ts'
export function battleQuiz(p:Paint,u:Frame,w:number,y:number,h:number){
  const m=u.model,t=m.task!,ref=t.ref!,width=Math.min(w-26,752),x=(w-width)/2
  const kind=t.purpose==='diagnostic'?'摸底':m.work&&t.skill?jobWord(m.job!.id,t.skill):m.reef&&t.skill?(m.duel?'点灯接力':'点灯得两招'):t.purpose==='mail'?'来信':t.purpose==='transfer'?'迁移':t.purpose==='tower'?'守塔':!t.skill?'结伴':
    ref.rank&&ref.rank<m.area*6||m.limited?'复习':t.skill==='light'?'轻击':t.skill==='guard'?'守击':'大招'
  const short=t.format==='match'&&h<405
  const lr=t.skill?0:75
  if(pendingCast(u))casting(p,u,x,short?y-49:y+14,width-152)
  else if(!short){
    const side=147+lr
    if(m.reef&&t.skill)cabin(p,x+17,y+38,.82,false,0,true)
    else emblem(p,m.player.id,t.skill==='guard'?1:t.skill==='burst'?2:t.skill?0:3,x+17,y+55,38)
    if(width>side+90){
      p.text(kind,x+41,y+37,15,gold,'left',width-side-45)
    }
  }
  if(!t.skill)p.pill('cancel','跳过',x+width-68,y+14,68,48,false,14)
  if(t.purpose==='diagnostic')p.pill('skipCheck','跳过',x+width-146,y+14,63,48,false,15)
  else if(!short||width>=285)p.pill('original',zoomLabel(u),x+width-146-lr,y+14,63,48,false,15)
  p.pill('hint',helpLabel(t.hintLevel),x+width-76-lr,y+14,76,48,false,15,t.hintLevel===3)
  if(t.format!=='single')return handsOn(p,u,{...t,title:t.prompt,removed:t.rejected,
    choices:t.choices.map(c=>({id:c.key,label:c.label}))},x,y+68,width,h-78,short)
  const a=t.kit?Math.min(68,Math.max(50,h-332)):compact(t.choices)?75:Math.min(148,h*.39),bottom=y+h-16-a
  const start=t.kit?64:69
  originalTask(p,u,t.prompt,t.explanation||t.hint,t.hintLevel,x,y+start,width,bottom-y-start-6)
  answers(p,'option-',t.choices,x,bottom,width,a)
}
