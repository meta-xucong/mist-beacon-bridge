import {type Paint,ink,paper,mint,gold,white} from './paint.ts'
import {artPart} from './atelier.ts'
import {token} from './pictures.ts'

// The player moves the same three physical tokens as the answer slots.
// Never ask the renderer for the solution or grade a partial arrangement.
type Choice={id:string;label:string}
const sortCards=new Set(['buoys','oil','channel','anchor','thaw','nets','mail','arrival','starmap','step','port','boats'])
export function draftLabels(choices:Choice[],draft:string){
  return [0,1,2].map(i=>choices.find(c=>c.id===draft[i])?.label??'')
}
function magnitude(label:string){
  const share=label.match(/^\((\d+)−(\d+)\)÷(\d+)$/u)
  if(share)return (Number(share[1])-Number(share[2]))/Number(share[3])
  const parts=label.split('÷')
  return parts.length===2?Number(parts[0])/Number(parts[1]):parseInt(label)*(label.includes('千克')?1000:1)
}
const flags:Record<string,string>={'黄船':'#ffcb39','红船':'#ec3423','蓝船':'#00cfff'}
const formula:Record<string,string>={
  crate:'1 千克     −     150 克     =     □ 克',cipher:'0      3      8       →      □ □ □',
  places:'百   十   个\n 3     0     2',bell:'98    +1    +1    +1',ice:'24  −  6   →   □   □   □',
  signal:'27  −  3   →   每串 6',gulls:'13   −   6   =   □',sky:'9   +   4   =   □',sails:'36   −   8   =   □'
}
export function hasDockSketch(id:string){
  const k=id.slice(4)
  return id.startsWith('H33_')&&(sortCards.has(k)||!!formula[k]||['oars','pairs','rope','seats','lamps','mirror','wrong','ballast','pier','furnace','berth'].includes(k))
}
export function dockSketch(p:Paint,id:string,x:number,y:number,w:number,h:number,draft:string,choices:Choice[]){
  const k=id.slice(4),c=p.c,f=Math.min(w/245,h/46,1.36)
  c.save();c.translate(x,y);c.scale(f,f)
  p.box(-121,-22,242,44,15,p.grad(-22,44,'#0e4057','#07233f'),'#448da0')
  const row=draftLabels(choices,draft)
  if(sortCards.has(k)){
    for(let i=0;i<3;i++){
      const xx=72*(i-1),word=row[i]
      if(i)p.icon('go',xx-36,0,14,mint)
      if(k==='starmap'){
        if(i)p.line([xx-56,0,xx-16,0],word?gold:'#5297a6',2.5)
        p.circle(xx,0,16,'#153258',word?gold:'#6490b0',1.7)
        if(word)token(p,word[0],xx,0,11,gold,'#153258')
        else p.star(xx,0,4,paper)
      }else if(k==='arrival'){
        c.save()
        if(!word)c.globalAlpha*=.33
        artPart(p,'boat',xx,2,39)
        if(word)p.line([xx,-17,xx+15,-13,xx,-9],flags[word],1,true)
        c.restore()
      }else if(k==='oil'||k==='boats'){
        const [a,b]=word?word.split('×').map(Number):[0,0]
        if(!word)artPart(p,k==='oil'?'lamp':'boat',xx,0,27)
        for(let j=0;j<a;j++)for(let z=0;z<b;z++){
          const tx=xx+(z-(b-1)*.5)*9,ty=(j-(a-1)*.5)*7
          p.circle(tx,ty,3,j%2?mint:gold)
        }
      }else{
        const height=word?10+9*choices.filter(r=>magnitude(r.label)<magnitude(word)).length:5
        const yy=15-height
        p.line([xx-23,16,xx+23,16],mint,2)
        p.box(xx-13,yy,26,height,4,word?p.grad(yy,height,gold,'#bd6327'):'#4c788c',word?paper:mint,1)
        if(word)p.star(xx,yy,5,paper)
        else if(k==='mail')artPart(p,'chest',xx,-5,24)
        else if(k==='anchor')artPart(p,'anchor',xx,-5,20)
        else p.line([xx-5,-8,xx,-15,xx+5,-8],gold,2)
      }
    }
  }else if(k==='pier'){
    p.line([-97,7,97,7],gold,5)
    for(let i=0;i<7;i++){
      const xx=(i-3)*32
      p.box(xx-3,0,6,18,2,ink,paper)
      if(!i||i===6)p.text(String(i+2),xx,-10,15,gold)
    }
  }else if(k==='ballast'||k==='furnace'){
    const salt=k==='ballast',n=parseInt(row[0])||0
    // Fill as many slots as selected without scoring a partial answer.
    for(let i=0;i<5;i++){
      const xx=(i-2)*44
      p.box(xx-19,-14,38,28,6,i<n?'#207975':ink,i<n?gold:'#5996aa')
      if(salt)p.text('200',xx,0,14,i<n?paper:'#94afbf')
      else for(let j=0;j<5;j++)p.circle(xx+(j%3-1)*10,Math.floor(j/3)*10-5,3,i<n&&i*5+j<23?gold:'#668398')
    }
  }else if(k==='berth'){
    for(let i=0;i<3;i++){
      const xx=(i-1)*74
      p.line([xx-23,16,xx+23,16],mint,2)
      const pick=i===1?'蓝船':!i?row[0]:undefined
      if(!pick)continue
      artPart(p,'boat',xx,1,38)
      p.line([xx,-18,xx+16,-14,xx,-9],flags[pick],1,true)
    }
  }else if(k==='wrong'){
    for(let i=0;i<3;i++){
      const xx=(i-1)*76
      artPart(p,'boat',xx,2,43)
      p.circle(xx+17,0,9,draft[0]==='ABC'[i]?'#c04622':ink,paper,1)
      p.text(String(i+1),xx+17,0,12,paper)
    }
  }else if(formula[k]){
    const lines=formula[k].split('\n')
    lines.forEach((s,i)=>p.text(s,0,lines.length===1?0:i*19-10,lines.length===1?19:15,i?gold:paper))
  }else if(k==='pairs'){
    const a=parseInt(row[0])||0
    for(const d of [-1,1]){
      artPart(p,'boat',d*82,0,43)
      const m=d<0?a:8-a
      if(!a&&d>0)continue
      for(let i=0;i<(a?m:8);i++)p.circle((a?d*36:0)+((i%4)-1.5)*12,Math.floor(i/4)*13-7,5,gold,paper)
    }
  }else{
    const width=k==='rope'?10:k==='lamps'?6:k==='seats'?5:3
    const total=k==='rope'?50:k==='seats'?15:k==='lamps'?18:k==='oars'?6:12
    for(let i=0;i<total;i++){
      const col=i%width,r=Math.floor(i/width)
      const xx=(col-(width-1)/2)*(width===10?16:21)
      const yy=(r-(total/width-1)/2)*(total===50?8:36/(total/width))
      if(k==='rope'&&!col)p.line([-84,yy,84,yy],r%2?gold:paper,1.6)
      if(k==='lamps'||k==='mirror')p.star(xx,yy,k==='mirror'?4:5,gold)
      else if(k==='oars'){
        p.line([xx-6,yy+6,xx+6,yy-6],paper,2.4);p.line([xx-5,yy+5,xx,yy],gold,5)
      }else p.circle(xx,yy,width>5?3:4,k==='rope'&&r%2?gold:mint,white)
    }
    if(k==='oars')for(const d of [-1,1])artPart(p,'boat',93*d,0,28)
  }
  c.restore()
}
