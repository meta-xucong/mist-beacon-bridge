import {round,total,type Standings,type Row} from '../domain/cup.ts'
import {chartFor} from '../domain/festival.ts'
import type {Frame} from './model.ts'
import {type Paint,gold,ink,paper,mint} from './paint.ts'
import {panel,tablet,artPart} from './atelier.ts'
import {glow,flare} from './shine.ts'
import {arena,scene,weapon,iconButton,rowStars} from './fair.ts'
import {crestWave} from './rigging.ts'

const blue='#95ddff'
const gear=['金锤','双雷']
function banner(p:Paint,u:Frame,l:number,y:number,w:number,dim:boolean){
  const c=l+w/2,t=p.time
  scene(p,l,y,w,173,dim?0:1)
  for(const d of [-1,1]){
    const x=c+d*w*.29,h=y+111+Math.sin(t*2+d)*3
    crestWave(p,x,h+19,47,t)
    const ctx=p.c
    ctx.save();ctx.translate(x,h);ctx.scale(-d,1)
    artPart(p,'boat',0,0,65)
    ctx.restore()
    if(d<0)p.sprite(u.model.squad[0].index,x+4,h+11,31)
    else weapon(p,1,x-6,h-16,24)
  }
  glow(p,c,y+61,44,dim?blue:gold,.65)
  p.circle(c,y+61,30,'#0c2c4ed9',dim?blue:gold,2)
  p.icon(dim?'ship':'cup',c,y+61,33,dim?blue:gold)
  if(!dim){
    for(const d of [-1,1])flare(p,c+d*32,y+48+d*15,6+Math.sin(t*3+d)*2,paper)
  }
}
function standings(p:Paint,u:Frame,b:Standings,l:number,y:number,w:number){
  const c=l+w/2,{me,rows,run}=b,n=u.cup!.pageNo,chart=chartFor(b.day)
  const at=run&&round(b.day,run),live=at&&!at.end
  p.heading='双潮联赛，'+b.day+'，'+me.alias+'，'+(me.rank?'第 '+me.rank+' 名':'待上榜')+'，'+total(me)+' 星'
  p.text('双潮联赛',c,y+31,21,gold)
  iconButton(p,'cupRead','刷新榜单',l+w-24,y+31,'reset')
  const half=(w-8)/2
  const left=l+w*.515,right=l+w*.704,last=l+w*.91
  function entry(r:Row,yy:number){
    const self=r.alias===me.alias
    const tone=r.rank===1?gold:r.rank===2?'#ddfaff':r.rank===3?'#ffba86':paper
    p.box(l,yy-16,w,32,8,self?'#145661':'#102e46',self?gold:'#28546a')
    p.text(r.rank?String(r.rank):'–',l+14,yy,15,tone,'center',25)
    if(self){
      p.circle(l+w*.13,yy,9,mint)
      p.text('我',l+w*.13,yy,11,ink)
    }
    p.text(r.alias,l+w*.29,yy,14,self?mint:paper,'center',w*.24)
    rowStars(p,left,yy,r.stars[0],Math.min(8,w*.024))
    rowStars(p,right,yy,r.stars[1],Math.min(8,w*.024))
    p.text(r.steps?r.steps+'手':'–',last,yy,14,paper)
  }
  p.text('名次',l+17,y+75,13,gold)
  p.text('船号',l+w*.29,y+75,15,mint)
  weapon(p,0,left,y+75,25)
  weapon(p,1,right,y+75,24)
  p.icon('sword',last,y+75,19,paper)
  const shown=rows.slice(4*n,4*n+4)
  if(!shown.some(r=>r.alias===me.alias))shown.push(me)
  shown.forEach((r,i)=>entry(r,y+108+36*i))
  if(rows.length){
    if(shown.length<=3){
      const full=total(me)===6,pick=me.stars[0]<=me.stars[1]?0:1
      const top=y+97+36*shown.length,h=y+280-top,cy=top+h*.5
      scene(p,l,top,w,h,chart)
      const x=l+w*.21
      crestWave(p,x,cy+17,43,p.time)
      artPart(p,'boat',x,cy,51)
      if(full)glow(p,x,cy-18,25,gold,.55)
      if(full)p.icon('cup',x,cy-18,24,gold)
      else weapon(p,pick,x+16,cy-11,26)
      p.text(full?'双武器满星':live?'继续'+gear[run!.weapon]:'试试'+gear[pick],c+26,cy-13,17,gold)
      for(let k=0;k<6;k++)p.star(c-23+20*k,cy+13,7,k<total(me)?gold:'#597490')
    }
  }else{
    scene(p,l,y+133,w,148,chart)
    const t=p.time
    for(const d of [-1,1])weapon(p,d===1?1:0,c+d*64,y+184+Math.sin(t*2+d)*3,42)
    glow(p,c,y+178,30,gold,.65)
    p.icon('cup',c,y+177,42,gold)
    p.text('赢一场就上榜',c,y+232,19,gold)
    p.text('两把武器，合计六星',c,y+260,15,paper)
  }
  const pages=Math.ceil(rows.length/4)
  if(n>0)iconButton(p,'cupPrev','上一页',l+24,y+313,'back')
  if(n+1<pages)iconButton(p,'cupNext','下一页',l+w-24,y+313,'go')
  p.text(b.day.slice(5).replace('-',' / ')+'  ·  '+(chart%2?'风眼':'吞潮鳐')+' '+(chart+1),c,y+305,15,gold)
  p.text(pages>1?(n+1)+' / '+pages+' 页':'今日榜',c,y+325,13,mint)
  if(live&&run){
    p.pill('cupStop','放弃本局',l,y+354,half,68,false,16)
    p.pill('cupResume','继续'+gear[run.weapon],l+half+8,y+354,half,68,true,17)
  }else for(const j of [0,1]){
    const x=l+j*(half+8),cx=x+half/2,hot=me.stars[j]===Math.min(...me.stars)
    const top=y+344+p.button('cupStart-'+j,'挑战'+gear[j]+'，今日 '+me.stars[j]+' 星',x,y+344,half,88)
    tablet(p,x,top,half,88,j?'#244778':'#7c4c31',ink,j?blue:gold,hot)
    weapon(p,j,cx-27,top+26,30)
    p.text(gear[j],cx+12,top+26,18,paper)
    p.text(j?'2 + 2':'4 → 1',cx-9,top+60,16,j?blue:gold)
    p.icon('play',cx+33,top+60,15,mint)
  }
  p.pill('cupLeave','撤下我的船',l,y+448,half,53,false,15)
  if(at?.end)p.pill('cupResume','上局战果',l+half+8,y+448,half,53,false,16)
  else p.pill('back','暂离',l+half+8,y+448,half,53,false,16)
}

export function cupScreen(p:Paint,u:Frame,w:number,h:number){
  const width=Math.min(436,w-46),c=w/2,l=c-width/2,y=(h-522)/2
  const {page,board}=u.cup!
  panel(p,l-15,y,width+30,522)
  if(page==='race'&&board?.run){
    arena(p,u,l,y,width,{...board.run,chart:chartFor(board.day)})
  }else if(page==='board'&&board)standings(p,u,board,l,y,width)
  else{
    const info:Record<string,string[]>={
      setup:['一起比赛','电脑打开「启动联赛.cmd」','手机和电脑连同一个 Wi-Fi','一起打开电脑显示的网址','back','知道了'],
      invite:['双潮联赛','今天，一起追六星',u.cupMode==='local'?'同一台电脑上的浏览器比一比':'同一赛场的玩家能看见你的名次','只公开船号、星数和手数','cupJoin','用匿名船号参赛'],
      return:['双潮联赛','接回这台设备的小船','断线的比赛从上次出手继续','不上传主线和答题记录','cupRead','接回船号'],
      erase:['退出联赛','删除我的船号和联赛记录？','榜上会撤下这艘船，无法找回','本机进度和灯贝不变','cupForget','确认退出并删除'],
      pending:['等待撤榜','还没收到删除确认','连上原赛场，再完成退出','本机仍能继续玩','cupForget','重试删除'],
      gone:['已退出联赛','已经撤下这艘船','联赛记录已删除','本机进度不变','back','返回'],
      offline:['重新接船','没收到这一步的结果','连接后先看裁判保存的进度','也可以先回去玩单机','cupRead','重新连接'],
      expired:['船号已变更','这艘船已离开','重新进入联赛查看船号','本机进度不变','back','返回'],
      update:['赛场已更新','需要重新打开比赛网址','关掉旧页面，再进一次','本机进度不变','back','返回'],
      blocked:['暂时无法参赛','无法保存船号','请检查浏览器存储空间','本机进度不变','back','返回'],
      drop:['放弃这场？','本局不会计分','之前赢的星星会保留','放弃后可以换武器','cupDrop','放弃本局']
    }
    const [title,lead,line,foot,id,button]=info[page]
    p.heading=title+'。'+lead+'。'+line+'。'+foot
    p.text(title,c,y+31,21,gold,'center',width-94)
    banner(p,u,l,y+61,width,!['invite','return','setup'].includes(page))
    p.text(lead,c,y+263,19,gold,'center',width)
    p.text(line,c,y+303,16,paper,'center',width)
    p.text(foot,c,y+333,15,mint,'center',width)
    if(page==='invite')p.text('联赛出手交给裁判，不传学习档案',c,y+373,14,paper,'center',width)
    if(page==='return'||page==='offline')p.pill('cupLeave','撤下我的船',l,y+363,width,48,false,16)
    if(page==='drop'||page==='erase')p.pill('back',page==='drop'?'接着打':'保留船号',l,y+363,width,48,true)
    p.pill(id,button,l,y+438,width,56,page!=='drop'&&page!=='erase',17)
  }
  if(!p.buttons.some(v=>v.id==='back'))iconButton(p,'back',page==='race'?'看联赛榜':'暂离',l+23,y+31,'back')
}
