import {Paint,ink,mint,gold,paper,white,tau} from './paint.ts'

// Figures use only the stated givens. The same projection runs in battle, the original card and the harbor.
export function figure(p:Paint,aid:string,cx:number,cy:number,w:number,h:number,level=0){
  if(!aid.startsWith('@')){
    const expr=/^\d+(?:\s[+−×÷]\s\d+){1,3} = \?$/.test(aid)
    if(level&&level<3&&expr){
      const parts=aid.split(' '),dx=Math.min(w/parts.length,49),size=Math.min(23,h*.62,dx*.55)
      parts.forEach((s,i)=>{
        const at=cx+dx*(i-(parts.length-1)/2)
        const focus=level===1?/^\d+$/.test(s):/[+−×÷]/.test(s)
        if(focus)p.box(at-dx*.46,cy-size*.7,dx*.92,size*1.4,6,level===1?'#135659':'#66412b',level===1?mint:gold,1.5)
        p.text(s,at,cy,size,focus?white:s==='?'?gold:paper,'center',dx*.86)
      })
    }else p.text(aid,cx,cy,Math.min(27,h*.76),gold,'center',w-6)
    return
  }
  const [kind,first,second,delta,unit]=aid.split(' '),a=Number(first),b=Number(second)
  const scale=Math.min(w/270,h/84,1.4),c=p.c
  c.save();c.translate(cx,cy);c.scale(scale,scale)
  const box=(x:number,y:number,width:number,height:number)=>p.box(x,y,width,height,2,'#1b5871',mint,2)
  switch(kind){
    case '@clock':case '@half':{
      const half=kind==='@half',x=half||delta?-73:0
      p.circle(x,0,39,paper,gold,2)
      if(half){
        c.beginPath();c.moveTo(x,0);c.arc(x,0,39,-Math.PI/2,Math.PI/2);c.closePath();c.fillStyle='#88d1df';c.fill()
      }
      for(let j=1;j<=12;j++){
        const z=tau*j/12
        p.text(String(j),x+30*Math.sin(z),-30*Math.cos(z),11,ink)
      }
      const needle=(n:number,r:number,col:string)=>p.line([x,0,x+Math.sin(tau*n)*r,-Math.cos(tau*n)*r],col,3)
      if(level&&level<3&&!half){
        const rad=tau*(level===1?(a+b/60)/12:b/60)
        p.circle(x+Math.sin(rad)*30,-Math.cos(rad)*30,8,'#68ddd65e',level===1?'#116879':'#e16e2c',2)
      }
      if(!half)needle((a+b/60)/12,16,ink)
      needle(half?.5:b/60,25,'#d4582c');p.circle(x,0,3,ink)
      if(delta||half)p.text(half?'30 分 = ?':'+ '+delta+' '+unit+' → ?',48,0,22,gold)
      break
    }
    case '@ruler':{
      const n=b-a,step=205/n
      p.box(-126,1,252,37,4,paper,gold)
      for(let i=0;i<=n;i++){
        const x=-102+i*step
        p.line([x,2,x,13],ink,1.5)
        if(!i||i===n||step>20)p.text(''+(a+i),x,24,13,ink)
      }
      if(level===1)for(const edge of [-102,103])p.circle(edge,24,11,'#69c7c839','#26767e',2)
      if(level===2)for(let i=0;i<n;i++)p.box(-102+i*step+1,13,step-2,5,2,i%2?ink:'#179e90')
      p.box(-102,-23,190,15,2,gold)
      p.line([88,-23,103,-15,88,-8],white,0,true)
      p.line([-102,-29,-102,0],mint,2);p.line([103,-29,103,0],mint,2)
      p.text('? cm',0,-34,15,white)
      break
    }
    case '@boats':case '@line':{
      const ship=kind==='@boats',n=a+b+(ship?0:1),pitch=Math.min(30,252/n)
      const center=ship?a-1:a
      for(let i=0;i<n;i++){
        const x=(i-(n-1)/2)*pitch,r=pitch*.37,on=i===center,col=on?ship?'#45cfff':gold:paper
        if(ship)p.icon('ship',x,5,r*2.6,col)
        else {p.circle(x,-2,r*.54,col);p.box(x-r*.77,1,r*1.54,r*1.27,3,col)}
        if(on){p.line([x-5,-18,x+5,-18,x,-12],gold,0,true);p.text(ship?'第 '+a:'小桃',Math.max(-112,Math.min(x,112)),-31,14,gold)}
      }
      if(level===1)p.circle((center-(n-1)/2)*pitch,4,pitch*.5,'#ffda5e20',gold,2)
      if(level===2){
        const edge=-pitch*n/2
        const intervals=ship?[a,b]:[a,1,b]
        let l=edge
        intervals.forEach((len,j)=>{
          const r=l+pitch*len,col=j===0?mint:j===1&&!ship?gold:'#7ec8ff'
          if(len){
            p.line([l+2,20,l+2,24,r-2,24,r-2,20],col,2)
            p.text(String(len),(l+r)/2,34,14,col)
          }
          l=r
        })
      }else{
        p.line([-126,20,-126,24,126,24,126,20],mint,2)
        p.text('?',0,34,18,white)
      }
      break
    }
    case '@sides':p.circle(0,0,10,gold);p.line([-45,10,-34,-11,-23,10],mint,0,true);box(-10,-37,20,20);p.line([0,15,12,27,0,39,-12,27],white,0,true);break
    case '@row':
      for(let i=0;i<10;i++){const x=-119+i*24;box(x,-18,22,36);p.text(i===0?'61':i===9?'70':'·',x+11,0,14,white)}
      p.icon('back',93,32,24,gold);break
    case '@shift':
      p.circle(-10,17,15,mint);p.line([-18,17,-38,5,-38,29],mint,0,true);p.circle(-4,13,2.5,ink)
      p.line([-11,-5,-11,-34,-18,-27,-11,-34,-4,-27],gold,3);p.text('?',19,-25,22,white);break
    case '@triangle':p.line([-47,30,0,-34,47,30,-47,30],gold,5);break
    case '@angle':p.line([-35,-34,-35,30,34,30],mint,4);p.line([-35,16,-21,16,-21,30],gold,2);break
    case '@diagonal':case '@rect':case '@cross':case '@twins':case '@stamp':{
      const r=kind==='@rect'||kind==='@twins'||kind==='@stamp'?62:31
      box(-r,-31,r*2,62)
      if(kind==='@twins')p.line([0,-31,0,31],gold,2)
      else if(kind==='@stamp'){p.icon('go',87,0,21,gold);p.text('?',116,0,24,paper)}
      else p.line([-r,-31,r,31],gold,3)
      if(kind==='@cross')p.line([-r,31,r,-31],gold,3)
      break
    }
    case '@grid':for(let i=0;i<9;i++){
      const x=(i%3-1)*24,y=(Math.floor(i/3)-1)*24
      if(i===4)p.icon('exit',x,y,22,'#ff926e');else box(x-10,y-10,20,20)
    }break
    case '@boxes':for(let i=0;i<3;i++){
      const x=(i-1)*70
      box(x-26,-18,52,36);p.box(x-29,-22,58,9,2,gold)
      if(i<2)p.icon('exit',x,3,24,'#ff997e')
    }break
    case '@solids':case '@can':case '@cubes':{
      const shapes=kind==='@can'?'C':kind==='@solids'?'OCOBR':'BBBB'
      ;[...shapes].forEach((v,i)=>{
        const x=(i-(shapes.length-1)/2)*51
        if(v==='O'){p.circle(x,0,19,mint);p.circle(x-6,-6,6,paper)}
        else if(v==='C'){
          p.box(x-16,-22,32,44,5,'#208799',mint,2)
          c.save();c.translate(x,-20);c.scale(1,.36);p.circle(0,0,16,paper);c.restore()
        }else{
          const r=v==='R'?19:14,dy=v==='R'?8:14
          box(x-r,3-dy,r*2,dy*2)
          p.line([x-r,3-dy,x-r+7,-4-dy,x+r+7,-4-dy,x+r,3-dy],paper,0,true)
          p.line([x+r+7,-4-dy,x+r+7,dy-4,x+r,dy+3],mint,2)
        }
      });break
    }
  }
  c.restore()
}
