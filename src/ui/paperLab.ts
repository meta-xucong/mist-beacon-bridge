import type {Frame} from './model.ts'
import {Paint,ink,paper,gold,mint,white} from './paint.ts'
import {finger} from './pictures.ts'

export function paperTool(s:string){
  if(/^下面哪一种图形一定是轴对称/.test(s))return '对折'
  if(/^仓库有\d+箱，发出\d+箱再补进/.test(s))return '搬箱'
  if(/^每行1到4各出现一次/.test(s))return '划卡'
  if(/^两个相同的曲别针合重约1克，四个/.test(s))return '分组'
  if(/^\d+人喜欢跳绳，\d+人喜欢跑步/.test(s))return '配对'
  if(/^\d+有几个千|^数\d+里一共有几个完整的十/.test(s))return '数位'
}
export function paperLab(p:Paint,u:Frame,s:string,x:number,y:number,w:number,h:number,level:number){
  const lab=paperTool(s),cx=x+w/2,cy=y+h/2,n=(s.match(/\d+/g)??[]).map(Number)
  const mark=(i:number)=>!!u.marks?.includes(i)
  const button=(i:number,l:number,b:number,title:string,off=false)=>{
    if(h>=48)p.button('pair-'+i,title,l,y,b,h,off)
  }
  const c=p.c,blue='#66c5ff'
  p.box(x,y,w,h,13,'#0a2c44','#37617d')
  if(lab==='对折'){
    const b=Math.min(w/2-4,184)
    for(let i=0;i<2;i++){
      const mid=cx+(i-.5)*(b+4),fold=mark(i)
      button(i,mid-b/2,b,fold?'摊开':'对折')
      p.box(mid-b/2,y+1,b,h-2,12,fold?'#20536b':'#113b53',fold?mint:'#5c9ab1')
      c.save();c.translate(mid,cy)
      const scale=Math.min(1.32,(h-9)/60,b/105)
      c.scale(scale,scale)
      // Reflect the actual left half about x=0. The scalene triangle intersects the crease below its apex.
      const right=i?[0,-25,25,-25,25,25,0,25]:[0,-5,40,25,0,25]
      const left=i?[0,-25,-25,-25,-25,25,0,25]:[0,-5,-28,-26,-40,25,0,25]
      const side=(sign:number)=>left.map((v,j)=>j%2?v:v*sign)
      p.line(right,'#429dcf',1,true)
      p.line(side(fold?-1:1),fold?'#ffd672aa':'#f6c576',1,true)
      if(fold)p.line(right.concat(right.slice(0,2)),white,1.8)
      for(let k=-27;k<28;k+=8)p.line([0,k,0,k+4],paper,2)
      p.line([-34,-9,-19,-16,-8,-13],white,2)
      p.line([-14,-19,-8,-13,-16,-11],white,2)
      c.restore()
    }
  }else if(lab==='划卡'){
    const b=Math.min(60,w/4),r=Math.min(42,h-5,b-6)
    for(let i=0;i<4;i++){
      const xx=cx+(i-1.5)*b
      button(i,xx-b/2,b,'划去或放回 '+(i+1))
      p.box(xx-r/2,cy-r/2,r,r,7,mark(i)?'#30536a':paper,mint,1.5)
      p.text(String(i+1),xx,cy,22,mark(i)?paper:ink)
      if(mark(i))p.line([xx-r*.42,cy+r*.42,xx+r*.42,cy-r*.42],gold,3)
    }
  }else if(lab==='数位'){
    const digits=String(n[0]),count=digits.length,b=Math.min(w/count,58),step=s.includes('千')?3:1
    const edge=cx-count*b/2,focus=level>0||mark(0)
    button(0,x,w,'圈出完整的组')
    if(focus)p.box(edge+2,cy-Math.min(26,h/2-1),(count-step)*b-4,Math.min(52,h-2),8,'#145968',mint,2)
    for(let j=0;j<count;j++){
      const xx=edge+(j+.5)*b
      p.text('个十百千'[count-1-j],xx,cy-10,14,blue)
      p.text(digits[j],xx,cy+10,20,focus&&j<count-step?gold:white)
    }
  }else if(lab==='搬箱'){
    const b=Math.min(108,w/3)
    for(let i=0;i<3;i++){
      const xx=cx+(i-1)*b
      if(i)button(i,xx-b/2,b,i===1?'发出':'补进',i===2&&!mark(1))
      const moved=mark(1)&&(i===1||i===2&&mark(2)),v=i?['','−','+'][i]+n[i]:String(n[0])
      const yy=cy+(moved?(i===1?6:-6):0)
      p.box(xx-22,yy-16,44,32,5,moved?'#477475':'#9e6039',moved?mint:gold,2)
      p.line([xx-20,yy-10,xx+20,yy-10],gold,2)
      p.text(v,xx,yy+3,17,white)
      if(i)p.text(i===1?'→':'←',xx-b/2,cy,23,moved?mint:gold)
    }
    if(!u.draft&&(!mark(1)||!mark(2)))finger(p,cx+(mark(1)?b:0)+12,cy-7,0)
  }else if(lab==='分组'){
    const b=Math.min(w/6,40)
    for(let j=0;j<2;j++){
      const xx=cx+(j-.5)*b*2.6
      button(j,xx-b,b*2,'圈成一组')
      if(mark(j))p.box(xx-b,cy-20,b*2,40,10,'#205766',mint,2)
      for(const d of [-1,1]){
        const a=xx+d*b/2
        p.box(a-7,cy-14,14,28,7,ink,blue,2)
        p.box(a-3,cy-9,6,18,3,ink,paper,1.6)
      }
    }
  }else{
    button(0,x,w,'一一配对')
    const b=Math.min(21,w/(n[0]+1))
    for(let j=0;j<n[0];j++){
      const xx=cx+(j-(n[0]-1)/2)*b
      if(j<n[1]&&mark(0))p.line([xx,cy-10,xx,cy+10],mint,3)
      p.circle(xx,cy-11,7,gold,white)
      if(j<n[1])p.circle(xx,cy+11,7,blue,white)
    }
  }
  if(!u.draft&&level===1&&!u.marks?.length&&lab!=='搬箱'&&h>=60)finger(p,cx-25,cy,0)
}
