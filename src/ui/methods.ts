import type {Frame} from './model.ts'
import {type Paint,white,paper,ink,gold,mint} from './paint.ts'
import {tablet} from './atelier.ts'

// Compact integer pad leaves the diagram visible during a correction.
export function methods(paragraph:typeof import('./quiz.ts').paragraph,p:Paint,u:Frame,card:string,title:string,hint:string,x:number,y:number,w:number,h:number,disabled:boolean,repeat:boolean){
  const bottom=y+h-143,c=x+w/2,draft=u.draft??''
  const issue=(u.model.lesson??u.model.task)!.issue
  const unfolded=u.dissect===issue
  const help=hint?Math.min(42,(h-148)*.21):0
  const height=Math.min(84,Math.max(49,h-148-42-help))
  const z=bottom-5-height-help
  const mirror=card==='H26_beam1'&&u.model.task?.again
  const flip=(s:string)=>mirror?s.replace(/[左右]/g,v=>v==='左'?'右':'左'):s
  paragraph(p,flip(title),c,y+(z-y)/2,w,z-y,white,18)
  if(hint)paragraph(p,flip(hint),c,bottom-5-help/2,w,help,paper,15)
  const second=card.endsWith('2'),scale=card.includes('scale'),angle=card.includes('angle'),beam=card.includes('beam')
  const key=unfolded?'还原':angle?'拼角':scale?'抵消':beam?'合并':'拆项'
  const dy=p.button('unfold',key,x,z,w,height)
  p.box(x,z+dy,w,height,11,'#08233c',unfolded?gold:mint,1.4)
  tablet(p,x+w-58,z+dy+3,55,height-6,'#226083','#0b3950',unfolded?gold:mint,unfolded)
  p.text(key,x+w-31,z+dy+height/2,16,unfolded?gold:white)
  const cx=c-30,cy=z+dy+height/2
  p.c.save();p.c.translate(cx,cy)
  const k=Math.min((w-69)/219,height/53,1.3)
  p.c.scale(k,k)
  if(angle){
    const count=second?4:3,limit=second?Math.PI:Math.PI/2
    for(let j=0;j<count;j++){
      const ox=unfolded?-69:(j-(count-1)/2)*48-12,oy=18
      const a=unfolded?Math.PI*(second?0:.25)+j*limit/count:Math.PI*.25
      const pts=[ox,oy]
      for(let n=0;n<=14;n++){
        const phi=a+n*limit/count/14
        pts.push(ox+Math.cos(phi)*37,oy-Math.sin(phi)*37)
      }
      p.line(pts,j%2?'#2374bb':'#1a735e',1,true)
      p.line([...pts,ox,oy],j%2?white:mint,1.6)
    }
    if(unfolded)p.text((second?'180':'90')+'° ÷ '+count,43,0,20,gold)
  }else if(scale){
    const count=second?4:3
    for(const side of [-1,1]){
      const n=unfolded?(side<0?2:0):side<0?count:count-2
      for(let i=0;i<n;i++){
        const left=side<0?-105+i*19:12+i*19
        p.box(left,-14,17,28,4,i>=2||side>0?'#195489':'#126854',i>=2||side>0?'#84caff':mint)
        p.text('x',left+9,0,16,white)
      }
      if(!unfolded||side>0){
        const num=unfolded?second?14:12:side<0?second?3:4:second?17:16
        const left=side<0?-19:unfolded?45:76
        p.text((unfolded?'':'+')+num,left,0,16,gold)
      }
    }
    p.text('=',0,0,16,paper)
  }else if(beam){
    if(!unfolded){
      p.line([-98,6,98,6],paper,3)
      for(let j=-4;j<=4;j++)p.line([j*24,2,j*24,10],gold,2)
      p.line([-9,22,0,8,9,22],mint,1,true)
      for(const [i,name] of [[-4,second?'4 N':'3 N'],[-2,'2 N'],[second?4:2,'? N']] as const){
        const pos=mirror?-i:i
        p.line([pos*24,-3,pos*24,4,pos*24-4,0,pos*24,4,pos*24+4,0],gold,2)
        p.text(name,pos*24,-14,14,white)
      }
    }else{
      p.text((second?'4':'3')+'×4  +  2×2',-45,-1,17,gold)
      p.text('=    ? × '+(second?'4':'2'),63,-1,17,mint)
      p.line([-98,15,12,15],gold,2);p.line([52,15,104,15],mint,2)
    }
  }else{
    const a=second?2:1
    for(let j=0;j<4;j++){
      const r=a+j,left=(j-1.5)*55
      if(!unfolded){
        p.text('1',left,-10,15,gold)
        p.line([left-17,0,left+17,0],paper,1.6)
        p.text(r+'×'+(r+1),left,12,14,white)
      }else{
        p.text(r===1?'1':'1/'+r,left-13,-9,14,j?mint:gold)
        p.text('−1/'+(r+1),left+8,11,14,j===3?gold:mint)
        if(j<3)p.line([left-5,19,left+24,4,left+28,2,left+53,-17],'#fc977a',2)
      }
      if(j<3&&!unfolded)p.text('+',left+27,1,14,mint)
    }
  }
  p.c.restore()
  const unit=(w+4)/5
  for(let i=0;i<10;i++){
    const d=String((i+1)%10)
    p.pill('digit-'+d,d,x+i%5*unit,bottom+Math.floor(i/5)*49,unit-4,45,false,20)
  }
  const yy=bottom+98
  p.pill('erase','退格',x,yy,unit,45,false,14,!draft)
  p.box(x+unit+4,yy,unit*2-8,45,9,ink,repeat?'#ff9883':mint)
  p.text((repeat?'× ':'')+(draft||'□'),x+unit*2,yy+23,20,draft?gold:white,'center',unit*2-13)
  p.pill('submitDraft',repeat?'改一改':'提交',x+unit*3,yy,unit*2-4,45,!disabled,16,disabled)
}
