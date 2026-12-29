import {Paint,paper,gold,mint,white,ink} from './paint.ts'
import {tablet} from './atelier.ts'

const coral='#ff9076'
function pearl(p:Paint,x:number,y:number,r:number,lit:boolean,c:string){
  p.circle(x,y+1,r+1,'#03172a')
  p.circle(x,y,r,lit?p.grad(y-r,r*2,paper,c,'#167587'):'#143650',lit?c:'#47728c',1.3)
  if(lit)p.circle(x-r*.26,y-r*.34,r*.26,white)
}
export function countDesk(p:Paint,axis:boolean,signed:boolean,draft:string,last:string|undefined,repeat:boolean,x:number,y:number,w:number){
  const n=Number(draft),active=!!draft,c=x+w/2,a=axis?mint:gold,prev=Number(last)
  tablet(p,x,y,w,125,'#0e455b','#041c32','#4a96a5',false)
  const r=Math.min(11,(w-50)/24)
  if(axis){
    const lo=signed?-12:0,sz=12-lo,dx=(w-36)/sz,bx=x+18
    p.button('rail-axis',active?'数线，已选 '+draft:'数线，还没选数',bx,y,w-36,82)
    const line=y+48
    p.line([bx,line,x+w-18,line],'#94cccf',2)
    if(active)p.line([bx-lo*dx,line,bx+(n-lo)*dx,line],gold,4)
    for(let i=lo;i<=12;i++){
      const at=bx+(i-lo)*dx,show=!signed&&dx>18||i%(dx<16?3:2)===0
      p.line([at,line-4,at,line+(show?8:4)],i===0?paper:'#89ccd5',i===0?3:1.5)
      if(show)p.text(String(i),at,line+20,14,i===0?gold:white)
    }
    if(last&&prev>=lo&&prev<=12&&Number.isInteger(prev)&&(!active||prev!==n))
      p.text('×',bx+(prev-lo)*dx,line-12,18,coral)
    if(active){
      const px=bx+(n-lo)*dx
      p.line([px,line,px-7,line-9,px+7,line-9],repeat?coral:gold,1,true)
      p.circle(px,line-24,15,repeat?coral:gold,paper,1.6)
      p.text(draft,px,line-24,17,ink,'center',27)
    }else{
      // No pointer before the first choice. The centre tick is a legal answer.
      if(last)p.text('再选一次',c,line-26,15,mint)
      else{
        p.line([c-30,line-22,c+30,line-22,c+23,line-29],mint,2)
        p.line([c-23,line-29,c-30,line-22,c-23,line-15],mint,2)
        p.circle(c,line-22,6,white,mint)
      }
    }
  }else{
    const width=w-44,step=width/10
    for(let j=0;j<2;j++){
      const v=j?n%10:Math.floor(n/10),b=j?mint:gold,l=x+37,cy=y+22+41*j
      p.text(j?'个':'十',x+19,cy,17,b)
      p.button(j?'rail-units':'rail-tens',j?'拨个位':'拨十位',l,cy-20,width,40)
      p.line([l+step*1.5,cy,l+step*9.5,cy],'#9fb8ae',3)
      for(let i=0;i<10;i++){
        const cx=l+(i+.5)*step,selected=active&&i===v
        if(selected)p.circle(cx,cy,r+3,'#164961',repeat?coral:b,1.4)
        if(i)pearl(p,cx,cy,r,i<=v,b)
        else p.text('0',cx,cy,17,b)
        if(selected&&i)p.text(String(i),cx,cy,14,ink)
      }
    }
  }
  p.text(last&&!repeat?'× '+last:'',x+13,y+104,16,coral,'left',w*.24)
  if(!axis&&active){
    p.text(String(Math.floor(n/10)*10)+' + '+n%10+' =',c-4,y+104,17,paper,'right',w*.31)
    p.text(draft,c+4,y+104,25,repeat?coral:a,'left')
  }else{
    const col=repeat?coral:a
    p.box(c-31,y+86,62,35,9,'#041828',active?col:'#bfd2d7',2)
    if(active)p.text(draft,c,y+103,23,col)
    else p.text('?',c,y+103,23,paper)
    if(axis&&active){
      // Join the selected tick to the socket without covering the tick labels.
      const z=12+(signed?12:0),dx=(w-36)/z
      const X=x+18+(n+z-12)*dx
      p.line([X,y+76,X,y+80,c,y+80,c,y+86],col,1.75)
    }
  }
  p.pill('keyDesk','键盘',x+w-64,y+85,62,42,false,15)
  const l=(w-12)*.205,t=y+131
  p.pill(axis?'sea-minus':'sea-down','−',x,t,l,48,false,24,active&&n===(axis&&signed?-12:0))
  const left=x+l+4,on=active&&n===0
  const z=t+p.button('sea-zero',on?'已选 0':'选 0',left,t,l,48)
  // A key that sends zero to the answer slot, never a prefilled answer.
  tablet(p,left,z,l,46,on?'#147976':'#23678a','#10364f',on?mint:'#90c3dc',on)
  p.text('0',left+l*.38,z+22,22,white)
  const X=left+l*.73,Z=z+22
  if(on)p.icon('check',X,Z,15,mint)
  else{
    p.line([X-5,Z+5,X+5,Z-5],paper,2)
    p.line([X-3,Z-5,X+5,Z-5,X+5,Z+3],paper,2)
  }
  p.pill(axis?'sea-plus':'sea-up','＋',x+l*2+8,t,l,48,false,21,active&&n===(axis?12:99))
  p.pill('submitDraft',repeat?'改一改':'提交',x+l*3+12,t,w-l*3-12,48,active&&!repeat,17,!active||repeat)
}
