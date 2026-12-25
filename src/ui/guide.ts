import {Paint,gold,mint,paper,white,ink,tau} from './paint.ts'
import {paragraph} from './quiz.ts'

// Coordinates in a 260 × 164 drawing. Labels refer to this example, never the live card.
export function drawExample(p:Paint,spec:string,step:number,x:number,y:number,w:number,backwards=false){
  const [kind,...args]=spec.split(' '),[a,b,d]=args.map(Number),c=p.c
  const midway=step>=1,done=step===2
  const muted='#7ca4bb',faint='#28516a',blue='#5aa9ff',orange='#ffa875'
  const dot=(x:number,y:number,color=gold)=>p.circle(x,y,4,color,ink)
  const label=(n:number|string,x:number,y:number,color=white,size=15,max=240)=>p.text(String(n),x,y,size,color,'center',max)
  const line=(coords:number[],color=mint,weight=2)=>p.line(coords,color,weight)
  const arc=(x:number,y:number,r:number,start:number,end:number,color:string)=>{
    c.beginPath();c.arc(x,y,r,start,end);c.strokeStyle=color;c.lineWidth=2;c.stroke()
  }
  const arrow=(x:number,y:number,u:number,v:number,color=mint)=>{
    line([x,y,u,v],color)
    const t=Math.atan2(v-y,u-x)
    for(const f of [-.55,.55])line([u,v,u-8*Math.cos(t+f),v-8*Math.sin(t+f)],color)
  }
  let caption=''
  p.box(x,y,w,166,14,p.grad(y,166,'#082537','#0d3247'),'#35667c')
  c.save()
  const scale=Math.min(1,w/260)
  c.translate(x+w/2-130*scale,y+83-82*scale);c.scale(scale,scale)
  switch(kind){
    case 'dots':{
      const n=a+b
      for(let i=0;i<n;i++){
        const x=130+(i%5-2)*32,y=30+Math.floor(i/5)*36
        p.circle(x,y,11,i<a?mint:midway?gold:faint,i<a?'#bafff6':gold,1.5)
        if(i<a||midway)p.circle(x-3,y-4,3,'#fff9')
      }
      caption=done?a+' + '+b+' = '+n:midway?'两种颜色合起来有几个？':'先数绿色的圆点'
      break
    }
    case 'array':case 'rect':{
      const array=kind==='array',nx=array?b:a,ny=array?a:b
      const unit=Math.min(30,185/nx,100/ny),l=130-nx*unit/2,t=76-ny*unit/2
      for(let i=0;i<nx;i++)for(let j=0;j<ny;j++){
        const X=l+i*unit,Y=t+j*unit,col=j===0?gold:midway?mint:faint
        if(array)p.circle(X+unit/2,Y+unit/2,unit*.34,col)
        else p.box(X,Y,unit-1,unit-1,1,col)
      }
      label(nx,130,t-13,gold)
      if(midway)label(ny,l-14,76,mint)
      caption=done?ny+' 行，每行 '+nx+(array?' 个':' 格'):midway?'有几行？每行有多少？':'先看一行'
      break
    }
    case 'axis':{
      arrow(17,72,246,72,muted)
      const X=(n:number)=>34+192*(n-a)/(d-a)
      for(const n of [a,b,d]){line([X(n),65,X(n),78],white);label(n,X(n),96,n===b?gold:paper)}
      if(backwards){
        if(midway){arrow(X(d),48,X(b),48);label('−'+(d-b),X(d)/2+X(b)/2,30,mint)}
        if(done){arrow(X(b),48,X(a),48,gold);label('−'+(b-a),X(a)/2+X(b)/2,30,gold)}
        caption=done?'14 − 4 − 4 = 6':'向左走，数会变小'
        break
      }
      if(midway){arrow(X(a),48,X(b),48);label('+'+(b-a),X(a)/2+X(b)/2,30,mint)}
      if(done){arrow(X(b),48,X(d),48,gold);label('+'+(d-b),X(d)/2+X(b)/2,30,gold)}
      caption=done?a+'    →    '+b+'    →    '+d:'往右走，数会变大'
      break
    }
    case 'clock':{
      p.circle(130,67,58,'#123d51',mint,2)
      for(let n=1;n<=12;n++)label(n,130+46*Math.sin(n*tau/12),67-46*Math.cos(n*tau/12),paper,12)
      arrow(130,67,130,27,white)
      if(midway)arrow(130,67,130+32*Math.sin(a*tau/12),67-32*Math.cos(a*tau/12),gold)
      dot(130,67)
      caption=done?a+' 时整':midway?'看黄色短针指向几':'分针指向 12'
      break
    }
    case 'bar':{
      for(const [j,n] of [a,b,d].entries()){
        const l=42+j*64,t=118-10*n,k=n===Math.max(a,b,d)
        p.box(l,t,46,118-t,5,midway&&k?gold:mint)
        if(midway)label(n,l+23,t-13)
      }
      line([23,15,23,119,238,119],muted)
      caption=done?'依次读数    '+a+'、'+b+'、'+d:midway?'从同一条底线比高度':'先看三根柱表示什么'
      break
    }
    case 'venn':{
      p.circle(94,68,58,'#50d8d538',mint,2);p.circle(166,68,58,'#ffd56533',gold,2)
      label(a,75,68);label(d,185,68);label(midway?b:'?',130,68,gold)
      caption=done?a+' + '+b+' + '+d+' = '+(a+b+d):midway?'重叠的部分只算一次':'找出两边共有的部分'
      break
    }
    case 'pie':case 'circle':{
      p.circle(130,68,55,'#174861',mint,2)
      if(kind==='pie'){
        for(let j=0;j<b;j++){
          const start=tau*j/b-tau/4
          c.beginPath();c.moveTo(130,68);c.arc(130,68,54,start,start+tau/b);c.closePath()
          c.fillStyle=j<a&&midway?gold:faint;c.fill();c.strokeStyle=ink;c.lineWidth=1.5;c.stroke()
        }
        caption=done?'涂色占整体的 '+a+'/'+b:midway?'涂了几份？':'等分成几份？'
      }else{
        line([midway?75:130,68,185,68],gold);dot(130,68);label(a,157,51,gold)
        caption=done?'半径 '+a+'，直径 '+(a*2):midway?'直径穿过圆心':'从圆心到圆周是半径'
      }
      break
    }
    case 'angle':{
      const t=a*tau/360
      line([230,114,112,114,112+103*Math.cos(t),114-103*Math.sin(t)],mint,3)
      if(midway)arc(112,114,35,-t,0,gold)
      if(done)label(a+'°',123,59,gold)
      caption=done?(a<90?'小于直角，是锐角':'大于直角，小于平角，是钝角'):'与直角的大小比一比'
      break
    }
    case 'tri':
      line([64,117,64,18,196,117,64,117],mint,3)
      line([64,104,77,104,77,117],gold);label(a,47,65);label(b,130,128)
      if(midway){line([64,18,196,117],gold,3);label(d,147,49,gold)}
      caption=done?'直角边长 3 和 4，斜边长 5':'直角对面是哪条边？'
      break
    case 'cube':{
      const f=[72,46,151,46,151,125,72,125,72,46]
      p.line(f,'#297d8a',1,true);line(f)
      if(midway){
        p.line([72,46,112,16,191,16,151,46],'#b28b46',1,true)
        line([72,46,112,16,191,16,191,95,151,125],gold);line([151,46,191,16],gold)
      }
      label(a,55,85)
      caption=done?'每条棱长 '+a+'，一共 12 条棱':'正方体的棱都一样长'
      break
    }
    case 'cylinder':{
      for(const yy of [110,30]){
        const rim:number[]=[]
        for(let i=0;i<=48;i++)rim.push(130+60*Math.cos(tau*i/48),yy+15*Math.sin(tau*i/48))
        p.line(rim,yy===30?'#297d8a':'#103b4c',1,true);line(rim)
      }
      for(const xx of [70,190])line([xx,30,xx,110])
      line([130,30,190,30],gold);label('r='+a,156,15,gold)
      if(midway)label('h='+b,216,70)
      caption=done?'体积  π × '+a+'² × '+b+' = '+a*a*b+'π':'找底面的半径和圆柱高'
      break
    }
    case 'plane':case 'line':case 'parabola':{
      const X=(n:number)=>77+n*32,Y=(n:number)=>114-n*18
      for(let j=-1;j<=5;j++)line([X(j),15,X(j),124],faint,1)
      for(let j=1;j<=5;j++)line([32,Y(j),240,Y(j)],faint,1)
      arrow(28,114,246,114,muted);arrow(77,127,77,8,muted)
      label('0',65,121,muted,12);label('x',242,125,mint,12);label('y',60,15,mint,12)
      if(kind==='plane'){
        arrow(X(0),114,X(a),114,gold);label(a,X(a),126,gold,13)
        if(midway){arrow(X(a),114,X(a),Y(b));line([77,Y(b),X(a),Y(b)],gold,1);label(b,63,Y(b));dot(X(a),Y(b))}
        caption=done?'坐标为 ('+a+', '+b+')':midway?'再向上走 '+b+' 格':'从原点向右走 '+a+' 格'
      }else if(kind==='line'){
        line([X(-.2),Y(b-.2*a),X(2.2),Y(b+2.2*a)],mint,3);dot(X(0),Y(b))
        if(midway){line([77,Y(b),X(1),Y(b),X(1),Y(a+b)],gold);dot(X(1),Y(a+b))}
        caption=done?'y = '+a+'x'+(b?' + '+b:''):midway?'向右 1 格，向上几格？':'找直线与纵轴的交点'
      }else{
        const pts:number[]=[]
        for(let j=-18;j<=18;j++)pts.push(X(a+j/10),Y((j/10)**2+b))
        line(pts,mint,3)
        if(midway){line([X(a),13,X(a),117],gold,1);dot(X(a),Y(b))}
        caption=done?'顶点 ('+a+', '+b+')    对称轴 x = '+a:'找到曲线最低处'
      }
      break
    }
    case 'ray':{
      const dx=95*Math.sin(a*tau/360),t=113-95*Math.cos(a*tau/360)
      line([32,113,228,113],white,4);line([130,12,130,120],muted)
      arrow(130-dx,t,130,113,gold)
      if(midway){arc(130,113,33,-tau/4-a*tau/360,-tau/4,gold);label(a+'°',100,49,gold)}
      if(done){arrow(130,113,130+dx,t);arc(130,113,33,-tau/4,-tau/4+a*tau/360,mint);label(a+'°',160,49,mint)}
      caption=done?'反射角等于入射角':'竖线是垂直于镜面的法线'
      break
    }
    case 'circuit':{
      const parallel=args[0]==='P'
      line([124,117,45,117,45,29,215,29,215,117,136,117],midway?mint:muted,3)
      line([124,99,124,134],white,3);line([136,107,136,126],white,3)
      label('+',110,104,gold)
      const element=(x:number,y:number,s:string)=>{p.box(x-25,y-13,50,26,2,ink,gold,2);label(s,x,y,gold)}
      if(parallel){line([45,75,215,75],midway?gold:muted,3);dot(45,75);dot(215,75)}
      element(parallel?130:93,29,'R₁');element(parallel?130:170,parallel?75:29,'R₂')
      caption=done?parallel?'并联，两端电压相同':'串联，流过的电流相同':midway?parallel?'电流有两条支路':'电流只有一条路径':'沿着导线看有没有分支'
      break
    }
    case 'wave':{
      const pts:number[]=[]
      for(let i=0;i<=200;i++)pts.push(30+i,78-39*Math.sin(tau*i*a/200))
      arrow(16,78,244,78,muted);line(pts,mint,3)
      if(midway){dot(30,78);dot(30+200/a,78);arrow(30,19,30+200/a,19,gold)}
      caption=done?'相同波形重复了 '+a+' 次':'找重复出现的一段波形'
      break
    }
    case 'cell':{
      if(a){p.box(62,10,136,119,16,'#194b44',mint,4);p.box(68,16,124,107,13,'#257e74',white)}
      else p.circle(130,69,59,'#276978',mint,2)
      if(a)p.box(112,29,66,80,22,'#468ba6','#74bccc')
      p.circle(a?92:130,65,17,'#8b669f','#efbfff',2)
      if(midway){line([a?92:130,65,162,39,212,39],gold);label('细胞核',224,25,gold,13)}
      if(done){line([a?68:79,91,40,91,33,109],white);label('细胞膜',30,121,paper,13)}
      caption=a?'植物细胞示意图':'动物细胞示意图'
      break
    }
    case 'flow':{
      args.forEach((s,j)=>{
        const t=6+45*j,active=j<=step
        if(j)arrow(130,t-12,130,t-3,active?gold:muted)
        p.box(30,t,200,32,10,active?'#18525f':'#17364d',active?mint:faint)
        label(j+1,48,t+16,active?gold:muted,13)
        label(active?s:'？',135,t+16,active?white:muted,16,157)
      })
      caption=['从第一项能想到什么？','下一步会怎样？','试着连起来讲一遍'][step]
      break
    }
  }
  label(caption,130,147,gold,15)
  c.restore()
  return caption
}
export function guidePage(p:Paint,step:number,l:number,y:number,w:number,spec:string,tip:string,example:string,worked:string){
  const cx=l+w/2
  for(let j=0;j<3;j++){
    const x=l+w*(j+.5)/3
    p.text(['① 找条件','② 看关系','③ 试着说'][j],x,y+89,15,step===j?gold:'#8dbac9','center',w/3-4)
    if(j===step)p.box(x-19,y+103,38,3,1,gold)
  }
  drawExample(p,spec,step,l,y+115,w,spec==='axis 6 10 14')
  paragraph(p,[example,tip,worked][step],cx,y+319,w,64,step===2?paper:white,17)
}
