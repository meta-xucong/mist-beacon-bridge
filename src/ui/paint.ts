import {keySkin} from './atelier.ts'
import {art,rescueSheets,voyageSheets,galleryArt,coastViews} from './sheets.ts'
export {art}
export const expansion=(name:string)=>['scenes','east','west','legend','oceans','horizon','night',...voyageSheets].includes(name)
export const packDir=(name:string)=>galleryArt.some(k=>k===name)?'gallery/':['isle','lagoon','foundry','enamel','vapour','dockyard','charms','vista','rainport',...rescueSheets].includes(name)?'craft/':expansion(name)?'expansion/':''
export const landscape=(name:string)=>[...coastViews,'lagoon','vista','rainport','cove','scenes','isle','oceans','horizon','night'].includes(name)
export type Images=Record<typeof art[number],CanvasImageSource>
export type Button={id:string;label:string;x:number;y:number;w:number;h:number;disabled:boolean}
export const ink='#102d44',paper='#fff6d6',gold='#ffda79',white='#fffdf1',mint='#68efe1'
export const clamp=(n:number,min:number,max:number)=>Math.min(max,Math.max(min,n))
export const tau=Math.PI*2
// A landscape sheet places the scene and its controls side by side.
// Coordinates are shared by drawing, touch targets and keyboard focus.
export function spread(w:number,h:number,limit:number){
  const side=h<530&&w>=720
  const width=Math.min(limit,side?(w-22)/2:w-18)
  const gap=side?width+8:0
  return {side,width,gap,left:(w-gap-width)/2,center:(w-gap)/2}
}
export class Paint {
  c:CanvasRenderingContext2D
  images:Images
  buttons:Button[]=[]
  time=0
  lean=false
  heading=''
  pressed=''
  hover=''
  constructor(c:CanvasRenderingContext2D,images:Images){this.c=c;this.images=images}
  button(id:string,label:string,x:number,y:number,w:number,h:number,disabled=false) {
    this.buttons.push({id,label,x,y,w,h,disabled})
    return !disabled && this.pressed===id?3:0
  }
  // A pane has one projection for the artwork, touch targets and keyboard buttons.
  pane(x:number,y:number,k:number,w:number,h:number,draw:()=>void){
    const first=this.buttons.length,c=this.c
    c.save()
    try{
      c.translate(x,y);c.scale(k,k)
      c.beginPath();c.rect(0,0,w,h);c.clip()
      draw()
    }finally{c.restore()}
    for(let i=first;i<this.buttons.length;i++){
      const b=this.buttons[i]
      b.x=x+b.x*k;b.y=y+b.y*k;b.w*=k;b.h*=k
    }
  }
  hit(x:number,y:number){
    return this.buttons.find(b=>!b.disabled&&x>=b.x&&x<b.x+b.w&&y>=b.y&&y<b.y+b.h)
  }
  grad(y:number,h:number,...colors:string[]){
    const g=this.c.createLinearGradient(0,y,0,y+h)
    colors.forEach((a,i)=>g.addColorStop(i/(colors.length-1),a))
    return g
  }
  box(x:number,y:number,w:number,h:number,r:number,fill:string|CanvasGradient,stroke?:string,line=1) {
    const c=this.c
    r=Math.max(0,Math.min(r,w*.5,h*.5))
    c.beginPath();c.moveTo(x+r,y);c.lineTo(x+w-r,y);c.quadraticCurveTo(x+w,y,x+w,y+r)
    c.lineTo(x+w,y+h-r);c.quadraticCurveTo(x+w,y+h,x+w-r,y+h);c.lineTo(x+r,y+h)
    c.quadraticCurveTo(x,y+h,x,y+h-r);c.lineTo(x,y+r);c.quadraticCurveTo(x,y,x+r,y);c.closePath()
    c.fillStyle=fill;c.fill()
    if(stroke){c.strokeStyle=stroke;c.lineWidth=line;c.stroke()}
  }
  circle(x:number,y:number,r:number,fill:string|CanvasGradient,stroke?:string,width=1) {
    const c=this.c
    c.beginPath();c.arc(x,y,r,0,tau);c.fillStyle=fill;c.fill()
    if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke()}
  }
  line(pts:number[],color:string,width=2,fill=false){
    const c=this.c;c.beginPath();c.moveTo(pts[0],pts[1])
    for(let j=2;j<pts.length;j+=2)c.lineTo(pts[j],pts[j+1])
    if(fill){c.closePath();c.fillStyle=color;c.fill()}
    else{c.lineCap='round';c.lineJoin='round';c.strokeStyle=color;c.lineWidth=width;c.stroke()}
  }
  text(s:string,x:number,y:number,size:number,color:string|CanvasGradient=white,align:CanvasTextAlign='center',max=999,weight=700,stroke=''){
    const c=this.c
    c.font=weight+' '+size+'px "Microsoft YaHei","PingFang SC","Noto Sans SC",sans-serif'
    c.textAlign=align;c.textBaseline='middle'
    if(stroke){c.strokeStyle=stroke;c.lineWidth=Math.max(2,size*.14);c.lineJoin='round';c.strokeText(s,x,y+1,max)}
    c.fillStyle=color;c.fillText(s,x,y+1,max)
  }
  star(x:number,y:number,r:number,col=white){
    const list:number[]=[]
    for(let j=0;j<8;j++){const a=j*Math.PI/4,l=j%2?r*.25:r; list.push(x+Math.cos(a)*l,y+Math.sin(a)*l)}
    this.line(list,col,1,true)
  }
  // Source rectangles are authored once, in the original atlas' pixels.
  crop(img:CanvasImageSource,sx:number,sy:number,sw:number,sh:number,x:number,y:number,w:number,h:number){
    const k=(img as {atlasScale?:number})?.atlasScale??1
    this.c.drawImage(img,sx*k,sy*k,sw*k,sh*k,x,y,w,h)
  }
  // Rectangles stay inside individual cells, including the gaps between wings.
  sprite(index:number,x:number,bottom:number,size:number,skill=false,flip=false){
    const hero=[[84,26,441,572],[637,61,575,509],[5,640,620,548],[650,645,604,550]]
    const glyph=[[62,47,530,526],[680,32,513,562],[35,624,590,601],[627,660,610,525]]
    const poses=[[51,56,532,504],[641,62,573,494],[79,641,500,575],[721,705,430,454]]
    const forms=[[6,22,621,535],[636,34,609,526],[5,594,620,636],[628,594,626,649]]
    const guardian=[[0,0,625,606],[674,75,578,475],[33,661,574,582],[681,663,519,570]]
    if(index>=16){
      const group=Math.floor((index-16)/9),n=(index-16)%9
      const img=[this.images.east,this.images.west,this.images.legend][group]
      // Each original atlas is 1254 square. A few poses extend slightly across the nominal grid.
      const ys=[[0,402,800,1254],[0,405,809,1254],[0,407,817,1254]][group]
      const row=Math.floor(n/3),col=n%3
      const xs=group===1&&row===2?[0,380,812,1254]:group===0&&row===1?[0,410,817,1254]:[0,415,817,1254]
      const sw=xs[col+1]-xs[col],sh=ys[row+1]-ys[row],z=size/Math.max(sw,sh)
      const c=this.c;c.save();c.translate(x,bottom)
      if(flip)c.scale(-1,1)
      this.crop(img,xs[col],ys[row],sw,sh,-sw*z/2,-sh*z,sw*z,sh*z);c.restore()
      return
    }
    const [sx,sy,sw,sh]=index>=12?guardian[index-12]:index>=8?forms[index-8]:index>=4?poses[index-4]:(skill?glyph:hero)[index]
    const c=this.c, scale=size/Math.max(sw,sh),w=sw*scale,h=sh*scale
    c.save();c.translate(x,bottom)
    if(flip)c.scale(-1,1)
    this.crop(index>=12?this.images.guardian:index>=8?this.images.forms:index>=4?this.images.rescue:skill?this.images.skills:this.images.friends,sx,sy,sw,sh,-w/2,-h,w,h)
    c.restore()
  }
  icon(name:string,x:number,y:number,size:number,color=paper){
    const c=this.c;c.save();c.translate(x,y);c.scale(size/24,size/24)
    const l=(p:number[],w=2.2)=>this.line(p,color,w)
    const shape=(p:number[])=>this.line(p,color,1,true)
    if(name==='star')this.star(0,0,11,color)
    if(name==='play')shape([-6,-10,10,0,-6,10])
    if(name==='go'){l([-9,0,8,0],3);l([1,-7,8,0,1,7],3)}
    if(name==='back'){l([9,0,-8,0],3);l([-1,-7,-8,0,-1,7],3)}
    if(name==='shield'){
      shape([-9,-7,0,-10,9,-7,8,3,5,7,0,11,-5,7,-8,3])
      this.line([-5,-1,-1,3,5,-4],ink,2)
    }
    if(name==='check')l([-8,0,-2,6,9,-7],3.4)
    if(name==='lock'){this.box(-5,-10,10,13,5,'transparent',color,2.5);this.box(-8,-3,16,13,3,color);this.circle(0,3,1.8,ink)}
    if(name==='camera'){
      this.box(-10,-6,20,14,3,'transparent',color,2.3)
      this.circle(0,1,4,'transparent',color,2)
      l([-5,-6,-3,-9,3,-9,5,-6])
    }
    if(name==='aid'){
      this.circle(0,0,9,'transparent',color,3)
      this.circle(0,0,4,'transparent',color,1.5)
      for(const i of [-1,1])for(const j of [-1,1])l([i*3,j*3,i*6,j*6],3)
    }
    if(name==='family'){
      this.circle(-4,-5,4.5,color);this.box(-11,1,12,9,4,color)
      this.circle(7,-1.5,3.4,color);this.box(3,3.5,8,6.5,3,color)
    }
    if(name==='post'){this.box(-10,-7,20,14,2,'transparent',color,2);l([-9,-6,0,1,9,-6])}
    if(name==='cup'){shape([-6,-10,6,-10,5,0,0,5,-5,0]);l([-6,-7,-10,-7,-9,-3,-5,0]);l([6,-7,10,-7,9,-3,5,0]);l([0,3,0,9]);l([-5,9,5,9])}
    if(name==='ship'){shape([-11,4,11,4,6,10,-6,10]);shape([0,-11,0,2,-9,2]);shape([2,-8,9,2,2,2])}
    if(name==='reset'){l([-4,-8,-10,-3,-10,3,-4,9,4,9,10,3,10,-3,4,-8,-4,-8]);l([0,-11,-4,-8,0,-4])}
    if(name==='pause'){for(const xx of [-7,2])this.box(xx,-8,5,16,1,color)}
    if(name==='sound'||name==='mute'){
      shape([-10,-3,-6,-3,0,-8,0,8,-6,3,-10,3])
      if(name==='mute'){l([4,-3,10,3]);l([4,3,10,-3])}
      else for(const r of [6,10]){
        c.beginPath();c.arc(-1,0,r,-.76,.76);c.strokeStyle=color;c.lineWidth=2;c.stroke()
      }
    }
    if(name==='book'){
      l([-10,-8,-4,-8,0,-6,4,-8,10,-8,10,7,4,7,0,9,-4,7,-10,7,-10,-8],2)
      l([0,-6,0,8],2);l([4,-3,7,-3],1.4);l([-7,-3,-4,-3],1.4)
    }
    if(name==='swap'){l([-9,-4,8,-4,4,-8]);l([9,4,-8,4,-4,8])}
    if(name==='exit'){l([-6,-6,6,6],3);l([-6,6,6,-6],3)}
    if(name==='heart')shape([-10,-6,-7,-9,-3,-9,0,-6,3,-9,7,-9,10,-6,10,-1,0,9,-10,-1])
    if(name==='fog'){l([-10,-5,4,-5,6,-7]);l([-6,0,10,0]);l([-10,5,5,5])}
    if(name==='bolt')shape([1,-11,8,-11,3,-2,9,-2,-4,11,-1,2,-7,2])
    if(name==='sword'){shape([-7,4,5,-9,10,-10,9,-5,-4,7]);l([-9,1,-1,9],2.8);l([-9,9,-5,5],3)}
    if(name==='house'){
      this.box(-10,7,20,3,1,color);this.line([-6,7,-4,-4,4,-4,6,7],color,1,true)
      this.box(-3,-7,6,4,0,'#ffdb7d');this.box(-5,1,10,3,0,'#f16a43')
      this.line([-7,-7,0,-12,7,-7],'#ff7951',1,true);this.box(-6,-4,12,2,0,color)
    }
    c.restore()
  }
  pill(id:string,label:string,x:number,y:number,w:number,h:number,primary=false,fs=17,disabled=false){
    y+=this.button(id,label,x,y,w,h,disabled)
    primary=primary&&!disabled
    keySkin(this,x,y,w,h,primary,!disabled&&this.hover===id,disabled)
    const symbol=disabled?'lock':id==='crew'&&label.startsWith(' ')?'':({
      restart:'reset',account:'house',continueGame:'play',collection:'camera',adventureBoard:'cup',start:'play',land:label==='出发救小蟹'?'ship':'play',resume:'play',back:'back',home:'house',hub:'house',harbor:'ship','go-photo':'camera',closePhoto:'check',weave:'star',takeOff:'back',claim:label.includes('勋章')||label==='领奖'||label==='点灯'?'cup':'ship',newLap:'reset',photo:'camera',journal:'book',shop:'ship',crew:'family',again:'reset',summary:'book',invite:'heart',
      books:'family','go-permit':'family','keep-book':'play','go-weekInfo':'cup','go-study':'book','go-mailbox':'post','go-atlas':'ship',
      'lessonPause':'pause',submitDraft:'check',wipe:'reset',erase:'back',take:'family',retry:'reset',leaveLesson:'check',records:'cup'
    } as Record<string,string>)[id]??(/^(area-|sail-|mode-island|nextPractice|learn-|startAt-)/.test(id)?'play':'')
    const fg=primary?'#42210e':disabled?'#90aabc':paper
    const ico=symbol&&(w>=86||!disabled&&label.length<=1)
    const only=ico&&w<86
    if(ico)this.icon(symbol,x+(only?w/2:w>=200?39:w>156?27:21),y+h/2,w>156?23:18,fg)
    if(!only)this.text(ico&&symbol==='back'?label.replace(/^‹\s*/,''):label,x+w/2+(ico?(w>156?14:10):0),y+h/2,fs,fg,'center',w-(ico?(w>156?62:42):18))
  }
}
