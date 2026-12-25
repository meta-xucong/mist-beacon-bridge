import {Paint,tau,gold,paper,mint,white} from './paint.ts'
export const finales=['叶翼合帆','螺旋托灯','铃响三重光','桥头灯火','弯月映环','云中暖星','花瓣家书','小窗夜灯','群星成舟','松针护种']
// A separate path for each family. Used in the field and on the souvenir page.
export function flourish(p:Paint,id:string,x:number,y:number,r:number,t:number){
  const n=Number(id.slice(1))-1,k=Math.min(1,Math.max(0,t))
  const col=[mint,'#60ebff','#ff9261',gold,'#c3dfff','#ffddbc','#ffaccf','#ff934c','#9bdfff','#aaf588'][n]
  const c=p.c;c.save();c.translate(x,y)
  const line=(a:number[],color=col)=>p.line(a.map(a=>a*r),color,Math.max(1,r*.018))
  if(n===0||n===9){
    for(let j=0;j<12;j++){
      const a=j*tau/12+k*(n===0?.35:1)
      c.save();c.rotate(a)
      const d=n===0?.14+.45*Math.abs(Math.cos(k*3.14)):.38
      p.line([0,d*r,-.12*r,.7*r,0,.94*r,.09*r,.7*r],col,0,true)
      p.line([0,d*r,0,.94*r],white,1.5);c.restore()
    }
    if(n===9)p.circle(0,0,r*.16,gold,paper)
  }else if(n===1||n===2||n===4){
    for(let j=0;j<3;j++){
      const radius=r*(.27+j*.23+.11*k)
      if(n===2)p.circle(0,0,radius,'transparent',j===1?gold:col,3)
      for(let i=0;i<18;i++){
        const a=(i+j*2)*tau/18+k*2,d=radius+i*r*(n===1?.012:0)
        const dx=d*Math.cos(a),dy=d*Math.sin(a)
        if(n===4&&i%3===0)p.text('☾',dx,dy,r*.2,paper)
        else p.circle(dx,dy,r*.022,col)
      }
    }
    if(n===1)p.star(0,-r*k*.5,r*.18,gold)
  }else if(n===3||n===7){
    for(let j=0;j<9;j++){
      const dx=r*(j-4)*.2,dy=n===3?-.24*r*Math.sin(j*Math.PI/8):r*(j%2?.16:-.16)
      p.box(dx-r*.065,dy,r*.13,r*.22,3,j<=9*k?gold:'#275269',paper,1)
      if(n===3)line([dx/r,dy/r+.22,dx/r,.46],paper)
    }
  }else if(n===5){
    for(let j=0;j<7;j++){
      const a=j*tau/7+k
      p.circle(.61*r*Math.cos(a),.43*r*Math.sin(a),r*.19,'#ffdfc287')
    }
    p.star(0,0,r*.33,gold)
  }else if(n===6){
    for(let j=0;j<10;j++){
      const a=tau*j/10+k,d=r*(1-k*.4)
      p.circle(d*Math.cos(a),d*Math.sin(a),r*.06,col)
    }
    p.box(-.44*r,-.26*r,.88*r,.52*r,4,paper,gold,2)
    line([-.44,-.26,0,.09,.44,-.26],'#b15373')
  }else{
    const pts=[-.84,.14,-.42,.52,.43,.52,.85,.14,-.84,.14,0,.14,0,-.82,.58,-.04,0,-.04]
    line(pts)
    for(let i=0;i<pts.length*k;i+=2)p.star(pts[i]*r,pts[i+1]*r,r*.094,paper)
  }
  c.restore()
}
