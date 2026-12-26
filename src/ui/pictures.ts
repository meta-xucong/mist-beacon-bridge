import {Paint,ink,mint,white,gold,paper,tau} from './paint.ts'
import type {Frame} from './model.ts'

export function token(p:Paint,key:string,x:number,y:number,r:number,fg:string,bg:string){
  if(key==='星'){
    const a:number[]=[]
    for(let j=0;j<10;j++){
      const t=j*tau/10-Math.PI/2,l=r*(j%2?.52:1)
      a.push(x+Math.cos(t)*l,y+Math.sin(t)*l)
    }
    p.line(a,fg,1,true)
  }else if(key==='月'){
    p.circle(x,y,r*.9,fg);p.circle(x+r*.39,y-r*.26,r*.75,bg)
  }else{
    p.circle(x,y,r*.55,fg)
    for(let i=0;i<8;i++){
      const a=tau*i/8,dx=r*Math.sin(a),dy=r*Math.cos(a)
      p.line([x+dx*.77,y+dy*.77,x+dx,y+dy],fg,Math.max(2,r*.14))
    }
  }
}

// The gesture points to a control, never to a response option.
export function finger(p:Paint,x:number,y:number,t=0){
  const c=p.c
  c.save();c.translate(x,y+Math.sin(t*4)*3);c.rotate(-.36)
  p.circle(0,0,8+Math.sin(t*4)*2,'#fff5b630',gold,2)
  p.box(-5,7,20,18,6,paper,ink,2)
  p.box(-4,-2,7,18,3,paper,ink,1.8)
  p.line([-8,11,0,20,8,20],ink,9)
  p.line([-8,11,0,20,8,20],paper,5)
  p.box(-3,12,15,8,3,paper)
  p.box(-1,23,14,6,2,'#22bcb3',ink,1.6)
  c.restore()
}

export function paddle(p:Paint,x:number,y:number,on=true,r=1){
  const c=p.c
  c.save();c.translate(x,y);c.rotate(.61);c.scale(r,r)
  p.line([-4,-13,4,-13],on?paper:'#8e9ead',3)
  p.line([0,-13,0,8],on?gold:'#8e9ead',3)
  p.box(-5,0,10,14,3,on?gold:ink,on?paper:'#839cb4',1.6)
  if(on)p.line([0,4,0,10],ink,1.4)
  c.restore()
  if(!on)p.line([x-7*r,y-8*r,x+7*r,y+8*r],paper,2)
}
type Kind='equal'|'missing'|'frame'|'fish'|'star'|'bird'|'dot'|'ten'|'pair'|'sticks'|'clock'|'sum'|'shape'|'apple'|'color'|'fruit'
type Picture={kind:Kind;label:string;a:number;b:number;remove?:boolean}
export function picture(s:string):Picture|undefined{
  let m:RegExpMatchArray|null
  const equation=(label:string):Picture=>({kind:'sum',label,a:0,b:0})
  if((m=s.match(/^左边(\d)条鱼，右边(\d)条，合起来几条/)))return {kind:'fish',a:+m[1],b:+m[2],label:m[1]+' + '+m[2]+' = ?'}
  if((m=s.match(/^(★+) 一共有几颗星/)))return {kind:'star',a:m[1].length,b:0,label:'?'}
  if((m=s.match(/^左边(\d)颗星，右边(\d)颗星。合起来/)))return {kind:'star',a:+m[1],b:+m[2],label:m[1]+' + '+m[2]+' = ?'}
  if((m=s.match(/^树上(\d)只鸟，飞走(\d)只/)))return {kind:'bird',a:+m[1],b:+m[2],label:m[1]+' − '+m[2]+' = ?',remove:true}
  if((m=s.match(/^一个十和(\d)个一/)))return {kind:'ten',a:1,b:+m[1],label:'10 + '+m[1]+' = ?'}
  if((m=s.match(/^左组 (Ⅰ+)，右组 (Ⅰ+)。哪组小棒多/)))return {kind:'sticks',a:m[1].length,b:m[2].length,label:'? ↑'}
  if((m=s.match(/^(●+) 和 (▲+) 一一配对，哪种图形少/)))return {kind:'pair',a:m[1].length,b:m[2].length,label:'? ↓'}
  if((m=s.match(/^时针指向(\d+)，分针指向12/)))return {kind:'clock',a:+m[1],b:0,label:'? : 00'}
  if((m=s.match(/^钟表从上午(\d+)点整过了(\d+)分钟，分针走了几大格/)))return {kind:'clock',a:+m[1],b:+m[2],label:m[2]+' min ÷ 5'}
  if((m=s.match(/^(?:把)?(\d+)(?:加|和|＋)(\d+)(?:等于多少|合在一起，和是多少|＝？)/))){
    const a=+m[1],b=+m[2],label=a+' + '+b+' = ?'
    return a<10&&b<10?{kind:'frame',a,b,label}:a+b<=10?{kind:'dot',a,b,label}:equation(label)
  }
  if((m=s.match(/^(?:用口诀算)?(\d+)[×乘](\d+)[。＝]/)))return equation(m[1]+' × '+m[2]+' = ?')
  if(s==='四五得多少？')return equation('4 × 5 = ?')
  if((m=s.match(/^(\d)加一个一位数后，个位是(\d)/))){
    const a=+m[1],b=+m[2]+(+m[2]<a?10:0)
    return {kind:'missing',a,b,label:a+' + ? = '+b}
  }
  if((m=s.match(/^(\d)[＝=＜＞<>](\d)。/)))return {kind:'equal',a:+m[1],b:+m[2],label:s.slice(0,3)}
  if((m=s.match(/^(?:从)?(\d+)(颗星摘下|个苹果中取走)(\d+)/)))return {kind:m[2].startsWith('颗')?'star':'apple',a:+m[1],b:+m[3],label:m[1]+' − '+m[3]+' = ?',remove:true}
  if((m=s.match(/^(\d+)个十加上(\d+)个十/)))return equation(+m[1]*10+' + '+(+m[2]*10)+' = ?')
  if((m=s.match(/^(\d+)的十位数字/)))return equation(m[1]+'  →  ? × 10 + '+m[1].slice(-1))
  if((m=s.match(/^把(\d+)颗糖平分给(\d+)人/)))return equation(m[1]+' ÷ '+m[2]+' = ?')
  if((m=s.match(/^由(\d+)个百、(\d+)个十和(\d+)个一/)))return equation(+m[1]*100+' + '+(+m[2]*10)+' + '+m[3]+' = ?')
  if((m=s.match(/^数(\d+)里一共有几个完整的十/)))return equation(m[1]+' → ? 捆十')
  if((m=s.match(/^(\d+)有几个千/)))return equation(m[1]+' → ? 个千')
  if(s.startsWith('两枚面值10分'))return equation('10 分 + 10 分 = ? 角')
  if(s.startsWith('把3元钱和9角钱'))return equation('3 元 + 9 角 = ? 角')
  if(s.startsWith('用一张5元换5角'))return equation('5 元 ÷ 5 角 = ?')
  if(s.startsWith('15枚一角'))return equation('15 角 = ? 元 ? 角')
  if(s.startsWith('红、黄、红、蓝、红，红色'))return {kind:'color',a:5,b:0,label:'?'}
  if(s.startsWith('水果有苹果、梨、苹果、梨、梨'))return {kind:'fruit',a:5,b:0,label:'? ↑'}
  if(/^(长方形的四个角|比直角小|画一个角，伸向|摸一摸，哪种图形|下面哪一种图形一定是轴对称)/.test(s))return {kind:'shape',a:0,b:0,label:s}
}
function object(p:Paint,k:string,i:number,second:boolean,x:number,y:number,r:number,col:string){
  const c=p.c
  c.save();c.translate(x,y);c.scale(r/18,r/18)
  if(k==='fish'){
    if(second)c.scale(-1,1)
    p.line([-5,0,-19,-10,-16,0,-19,10],col,1,true)
    p.line([-5,-6,0,-15,7,-6],col,1,true)
    c.save();c.scale(1,.76);p.circle(3,0,14,col,white,1.2);c.restore()
    p.circle(10,-2,4,white);p.circle(11,-2,2,ink)
    p.line([-4,-4,1,0,-4,4],'#fffadb',2)
  }else if(k==='star')token(p,'星',0,0,18,col,ink)
  else if(k==='bird'){
    p.line([-4,11,-6,16,6,16,4,11],gold,2)
    p.circle(0,1,12,col);p.circle(4,-6,10,col)
    p.line([11,-6,19,-2,11,0],'#fc8c3c',1,true)
    p.line([-16,0,-3,0,1,8,-11,7],paper,1,true);p.circle(7,-7,2,ink)
  }else if(k==='ten'&&!second){
    for(let j=0;j<10;j++)p.box(-18+j%5*7,-9+Math.floor(j/5)*9,6,8,1,col)
    p.box(-20,-11,39,22,3,'transparent',white)
  }else if(k==='sticks')p.box(-4,-16,8,32,3,col,white)
  else if(k==='pair'&&second)p.line([-14,11,0,-14,14,11],col,1,true)
  else if(k==='fruit'||k==='apple'){
    const pear=k==='fruit'&&[1,3,4].includes(i)
    p.line([0,-7,3,-16],mint,3);p.circle(0,3,12,pear?gold:'#ff8168');p.circle(0,-5,pear?7:10,pear?gold:'#ff8168')
  }else if(k==='color')p.box(-15,-15,30,30,5,['#ff6f62',gold,'#ff6f62','#51adff','#ff6f62'][i],white)
  else p.circle(0,0,13,col,white)
  c.restore()
}
export function drawPicture(p:Paint,u:Frame,a:Picture,x:number,y:number,w:number,h:number,level=0){
  const cx=x+w/2,cy=y+h/2,k=a.kind
  if(k==='equal'){
    const n=Math.max(1,a.a,a.b),dx=Math.min(49,(w-10)/n),dy=Math.min(23,h*.26)
    const grouped=dx<48||h<48
    if(grouped&&h>=48)p.button('pair-0','配对或撤回',x,y,w,h)
    for(let j=0;j<n;j++){
      const xx=cx+(j-(n-1)/2)*dx,can=j<Math.min(a.a,a.b),on=can&&u.marks?.includes(grouped?0:j)
      if(!grouped&&can)p.button('pair-'+j,'配对或撤回',xx-dx/2,y,dx,h)
      const r=Math.min(dx*.30,dy*.62)
      if(on){p.line([xx,cy-dy,xx,cy+dy],paper,4);p.box(xx-r-3,cy-r-dy-2,r*2+6,2*(dy+r+2),r,'#ffffff23',mint,2)}
      if(j<a.a)p.circle(xx,cy-dy,r,gold,paper)
      if(j<a.b)p.circle(xx,cy+dy,r,'#56cfff',white)
      if(!on&&can&&level&&j===0){
        p.line([xx,cy-dy+r+2,xx,cy+dy-r-2],paper,2)
        p.line([xx-4,cy,xx,cy+4,xx+4,cy],white,2)
      }
    }
    return
  }
  if(k==='missing'||k==='frame'){
    const marked=!!u.marks?.includes(0),sum=k==='missing'?a.b:a.a+a.b
    const dx=Math.min(14,(w-135)/10,h*.38),xx=cx-56,ten=sum>=10
    if(h>=48)p.button('pair-0','凑十或撤回',x,y,w,h)
    p.box(xx-68,cy-17,116,34,9,'#133752',marked?mint:gold,2)
    p.text(a.label,xx-10,cy,18,gold)
    const l=cx+8
    for(let i=0;i<(sum>10?20:10);i++){
      const X=l+(i%5+Math.floor(i/10)*5.35)*dx,Y=cy+(Math.floor(i%10/5)-.5)*dx
      const fill=i<a.a||(marked||k==='frame')&&i<sum
      p.circle(X,Y,dx*.39,fill?i<a.a?gold:marked?mint:'#54bef6':ink,fill?white:'#8aaac5')
      if(fill&&i>=a.a)p.circle(X,Y,dx*.12,ink)
    }
    if(marked&&ten)p.box(l-dx*.55,cy-1.15*dx,5.08*dx,dx*2.3,6,'#ffd70018',paper,2)
    if(!marked&&level===1&&h>62)finger(p,xx-16,cy+4,0)
    return
  }
  if(k==='sum'){
    const addition=a.label.match(/^(\d\d) \+ (\d\d) =/)
    if(addition&&level>0){
      for(let i=0;i<2;i++)for(let j=0;j<2;j++){
        const xx=cx+(j-.5)*42,yy=cy+(i-.65)*28
        p.box(xx-19,yy-13,38,26,6,j?'#245472':'#246663')
        p.text(addition[i+1][j],xx,yy,21,j?gold:white)
      }
      p.text('+',cx-59,cy+10,23,white)
      p.line([cx-69,cy+26,cx+48,cy+26],mint)
      if(level===2)p.icon('back',cx,cy+38,21,gold)
      return
    }
    p.text(a.label,cx,cy,Math.min(35,h*.55),gold,'center',w-12)
    return
  }
  if(k==='shape'){
    if(a.label.startsWith('长方形'))p.box(cx-62,cy-29,124,58,1,'#155164',mint,3)
    else if(a.label.startsWith('画一个角'))p.line([cx+40,cy+24,cx-38,cy+24,cx+5,cy-27],mint,4)
    else if(a.label.startsWith('比直角')){p.line([cx-22,cy-25,cx-22,cy+25,cx+28,cy+25],mint,4);p.text('? <',cx-61,cy,23,gold)}
    else if(a.label.startsWith('摸'))p.text('□   ○   △',cx,cy,34,gold)
    else{p.line([cx-83,cy+21,cx-74,cy-22,cx-16,cy+21],gold,1,true);p.box(cx+26,cy-21,42,42,0,mint)}
    return
  }
  if(k==='clock'){
    const r=Math.min(h/2-3,49),dx=cx-w*.23
    p.circle(dx,cy,r,paper,gold,2)
    for(let j=1;j<=12;j++){
      const t=tau*j/12
      p.text(''+j,dx+Math.sin(t)*r*.78,cy-Math.cos(t)*r*.78,Math.min(12,r*.3),ink)
    }
    const t=tau*(a.a+a.b/60)/12
    p.line([dx,cy,dx+Math.sin(t)*r*.44,cy-Math.cos(t)*r*.44],ink,4)
    if(a.b)p.line([dx,cy,dx,cy-r*.62],'#98b9bf',2)
    p.line([dx,cy,dx+Math.sin(tau*a.b/60)*r*.65,cy-Math.cos(tau*a.b/60)*r*.65],'#ec6840',3)
    p.circle(dx,cy,3,ink)
    p.text(a.b?'+'+a.b+' 分 → ? 格':a.label,cx+w*.17,cy,22,gold,'center',w*.50)
    return
  }
  const marks=u.marks??[],total=a.a+(a.remove?0:a.b),two=k==='pair'||k==='sticks'
  const rows=two?2:Math.ceil(total/Math.min(6,Math.floor(w/43)))
  const cols=two?Math.max(a.a,a.b):Math.ceil(total/rows)
  const ribbon=h>=94&&rows<=2?24:0,step=Math.min(51,(h-ribbon)/rows),cell=Math.min(w/cols,65)
  if(ribbon){
    if(k==='color')p.circle(cx-22,y+11,8,'#ff6f62')
    p.text(k==='color'?'?':a.label,cx,y+11,20,gold)
  }
  for(let j=0;j<total;j++){
    const second=j>=a.a,row=two?Number(second):Math.floor(j/cols),col=two&&second?j-a.a:j%cols
    const left=cx-cols*cell/2+col*cell,top=cy+(ribbon-rows*step)/2+row*step
    const at=marks.indexOf(j),xx=left+cell/2,yy=top+step/2
    const r=Math.min(20,cell*.39,step*.38)
    const key='mark-'+j
    const next=level>0&&level<3&&at<0&&marks.filter(v=>v<j).length===j&&(!a.remove||marks.length<a.b)
    if(level===2&&!a.remove&&a.b>0){
      p.box(left+2,top+1,cell-4,step-2,8,second?'#20536b':'#51452f',second?'#44acc4':'#bd9054')
    }
    if(next)p.circle(xx,yy,r+4,'#ffdf7e19',gold,2)
    const isOut=!!a.remove&&at>=0,full=!!a.remove&&marks.length>=a.b
    const down=p.button(key,(at<0?'点一下':'已点过')+'第 '+(j+1)+' 个',left,top,cell,step,at>=0||full)
    if(at>=0)p.circle(xx,yy,r+3,isOut?'#7a5452':'#247d71',isOut?'#ff9575':mint,2)
    if(isOut)p.c.globalAlpha=.32
    object(p,k,j,second,xx,yy+down,r,second?'#63d9ff':gold)
    p.c.globalAlpha=1
    if(isOut)p.line([xx-r*.75,yy+r*.75,xx+r*.75,yy-r*.75],'#ff967e',3)
    else if(at>=0){
      p.circle(xx+r*.63,yy+r*.43,10,ink,mint)
      const values=marks.slice(0,at+1)
      const n=k==='ten'?values.length+(values.includes(0)?9:0):two?values.filter(v=>(v>=a.a)===second).length:values.length
      p.text(String(n),xx+r*.63,yy+r*.43,13,white)
    }
    if(next||j===0&&!marks.length&&k==='fish')finger(p,xx,yy+3,u.reduced?0:(Date.now()-u.since)/1000)
  }
}

export function lamps(p:Paint,x:number,y:number,days:number,part=0,wait=false){
  for(let j=0;j<2;j++){
    const l=x-32+j*64,on=j<days,active=j===days
    p.box(l-10,y-21,20,7,2,on?gold:'#6f919b')
    p.box(l-22,y-16,44,33,12,on?'#ee9a36':'#113246',on?gold:active?mint:'#446b7c',2)
    if(on)token(p,'星',l,y,12,paper,'#ee9a36')
    else if(wait&&active)token(p,'月',l,y,12,gold,'#113246')
    else if(part&&active)for(let b=0;b<2;b++)p.circle(l-9+18*b,y,6,b<part-1?gold:ink,b===part-1?white:'#82a4bc',2)
  }
}
