import {type Paint,white,gold,mint,ink,paper} from './paint.ts'
import {artPart} from './atelier.ts'

// Each diagram is local to the card. Reorder operations move markers;
// entering a number previews its position without checking an answer.
export function workbench(p:Paint,id:string,cx:number,cy:number,w:number,h:number,draft:string){
  const k=Math.min(1.27,w/253,h/48),c=p.c
  c.save();c.translate(cx,cy);c.scale(k,k)
  p.box(-124,-23,248,46,10,'#092339','#327592')
  const tag=(s:string,x:number,y=0,col=white)=>p.text(s,x,y,15,col)
  const arrow=(x:number)=>p.icon('go',x,0,18,mint)
  const q=id.slice(4)
  if(q.startsWith('coins')){
    tag('1 元',-87,0,gold);arrow(-51)
    for(let i=0;i<10;i++)p.circle(-27+i*15,0,6,q==='coins2'&&i<6?'#4d7d88':i<5?gold:paper,ink)
  }else if(q.startsWith('groups')){
    const a=q==='groups1'?3:4,b=a===3?4:6
    for(let i=0;i<a;i++){
      const x=(i-(a-1)/2)*59
      p.box(x-26,-18,52,36,8,'#115674',mint)
      for(let j=0;j<b;j++)p.circle(x+(j%(b/2)-(b/2-1)/2)*15,j<b/2?-7:7,5,gold)
    }
  }else if(q.startsWith('mass')){
    tag('1 千克',-84,0,gold);arrow(-36)
    const split=q==='mass2'
    p.box(-14,-13,118,26,6,'#12656a',mint)
    if(split){p.line([45,-13,45,13],mint);tag('? 克',14);tag('? 克',75)}
    else tag('? 克',45)
  }else if(q==='series'||q==='fall'){
    if(q==='fall'){
      const height=[4,7,1]
      const order=draft+[...'ABC'].filter(k=>!draft.includes(k)).join('')
      for(const [i,key] of [...order].entries()){
        const x=(i-1)*80,n=height['ABC'.indexOf(key)],top=14-n*4
        p.line([x-28,16,x+29,16],'#9ce5e6',1.5)
        p.line([x-17,14,x-17,top],i<draft.length?gold:mint,3)
        p.circle(x-17,top,5,i<draft.length?gold:paper)
        tag(n+'米',x+9,0,i<draft.length?gold:white)
      }
      c.restore();return
    }
    const labels=['19','7','11']
    for(let i=0;i<3;i++){
      const value=draft[i]?labels['ABC'.indexOf(draft[i])]:'?'
      const x=(i-1)*79
      tag(value,x,0,gold)
      if(i<2)arrow(x+39)
    }
  }else if(q==='arc'){
    for(let i=0;i<5;i++){
      const x=-96+i*38,y=-14+i*i*1.8
      p.circle(x,y,5,gold)
      if(draft[0]){
        const len=18+(draft[0]==='A'?i*3:draft[0]==='C'?-i*3:0)
        p.line([x+6,y,x+6+len,y,x+2+len,y-3],mint,2)
      }
    }
  }else if(q==='slope'){
    p.line([-91,16,-91,-17,-91,16,-13,16],white)
    c.beginPath();c.moveTo(-91,16);c.quadraticCurveTo(-48,16,-18,-18);c.strokeStyle=mint;c.lineWidth=2;c.stroke()
    p.circle(-34,-3,4,gold);tag('t=3 s',18)
    tag((draft||'?')+' m/s',81,0,gold)
  }else if(q==='heat'){
    artPart(p,'flame',-105,0,18);tag('90 J',-69);arrow(-31)
    p.box(-15,-16,55,32,6,'#244b68',gold);tag(draft||'?',12,0,gold)
    arrow(54);tag('35 J',94)
  }else{
    tag('5 eV',-88,0,gold);arrow(-49)
    p.box(-31,-14,75,28,4,'#1d5775',mint)
    tag('3 eV',6);arrow(60);tag('?',96,0,gold)
  }
  c.restore()
}