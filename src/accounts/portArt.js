import {Paint,gold,mint,paper} from '../ui/paint.ts'
import {artPart} from '../ui/atelier.ts'
import {scene,foe} from '../ui/fair.ts'
import {backdrop} from '../ui/harbor.ts'
import {portrait,hues} from '../ui/wildArt.ts'
import {flare,glow,stream} from '../ui/shine.ts'
import {crystal,pearl} from '../ui/tideFeedback.ts'
import {breaker} from '../ui/weather.ts'
import {surge,pearlAt,pearlGoal,goal,isBossPort,affinity} from '../domain/homeward.ts'
import {sockets} from '../domain/wild.ts'
import {forecast,demonstrates} from '../domain/starfleet.ts'

const tones=['#8af7ba','#86deff','#ffad75','#eac1ff'],red='#ff8595',dark='#041f39ed'
const cast=(p,i,x,y,r)=>p.sprite([2,0,3][i],x,y+r*.48,r)
const charm=(p,i,x,y,r)=>artPart(p,['leaf','bubble','flame'][i],x,y,r,r)
const X=i=>60+i*120
function paw(p,x,y,r,color){
  p.circle(x,y+r*.16,r*.24,color)
  for(let i=-1;i<2;i++)p.circle(x+i*r*.29,y-r*(i?.14:.29),r*.113,color)
}
function flag(p,x,y,r,i,on=true){
  const col=on?tones[i]:'#53728a'
  p.line([x-r*.4,y+r*.45,x-r*.4,y-r*.45],on?gold:paper,r*.056)
  const edge=[x-r*.4,y-r*.43,x+r*.04,y-r*.37,x+r*.5,y-r*.2,x+r*.27,y-r*.03,x+r*.49,y+r*.21,x,y+r*.07,x-r*.4,y+r*.1,x-r*.4,y-r*.43]
  p.line(edge,col,0,true);p.line(edge,on?gold:paper,1)
  if(on)p.star(x-r*.05,y-r*.14,r*.18,'#174256')
}
export function expeditionIcon(p,k,w,h){
  const [name,q]=k.split('_'),i=+q,x=w/2,y=h/2
  if(name==='xpCrew')cast(p,i,x,y,w*.94)
  if(name==='xpFlag')flag(p,x,y,w*.9,i)
  if(name==='xpPaw')paw(p,x,y,w,hues[i]||gold)
  if(name==='xpPart')artPart(p,['moon','anchor','fire','star'][i],x,y,w*.72,w*.84)
  if(name==='xpLens'){
    p.box(2,h*.23,w-4,h*.62,w*.12,'#388895',gold,1.5)
    p.box(w*.27,h*.12,w*.45,h*.18,2,gold)
    p.circle(x,y+1,w*.24,dark,paper,1.5);p.star(x,y+1,w*.17,mint)
  }
  if(name==='xpPet')portrait(p,i+1,x,y,w*.94)
}
function animate(el,images,h,paint){
  if(!el)return
  const c=el.getContext('2d'),p=new Paint(c,images),since=performance.now()
  const still=matchMedia('(prefers-reduced-motion:reduce)').matches
  el.width=720;el.height=h*2;c.scale(2,2)
  let last=-100
  function frame(now){
    if(!el.isConnected||el.closest('[hidden]'))return
    if(!still)requestAnimationFrame(frame)
    if(document.hidden||now-last<40)return
    last=now
    const t=still?0:now/1000
    p.time=t
    c.save()
    paint(p,t,still?1:Math.min(1,(now-since)/650))
    c.restore()
  }
  frame(since)
}
function action(p,i,x,y,t,r=40){
  const k=(Math.sin(t*3)+1)/2,c=hues[i]
  glow(p,x,y,r*1.4,c,.35)
  if(!i){
    p.circle(x,y,r*(.65+.1*k),'#baffca22',c,2)
    artPart(p,'shield',x,y,r*.82,r*.96)
  }else if(i===1){
    for(let n=0;n<4;n++)pearl(p,x-r*.65+n*r*.44,y-Math.sin(n*1.1+t*3)*r*.35,6,true)
  }else{
    for(let n=0;n<3;n++)breaker(p,x+(n-1)*r*.6,y+Math.sin(n+t*4)*7,r*.47,t)
  }
}
export function showcase(el,images,{mount,buddy=-1,photos=-1,site=-1,mask=0,complete=false,v=0}){
  animate(el,images,124,(p,t,u)=>{
    const dy=Math.sin(t*2)*2
    scene(p,0,0,360,124,v)
    if(photos>=0){
      for(let i=0;i<3;i++){
        const x=X(i),on=photos&1<<i
        p.circle(x,61,45,on?'#153b55df':'#04172fce',on?hues[i]:'#527492',2)
        if(on)glow(p,x,62,47,hues[i],.42)
        portrait(p,i+1,x,60+Math.sin(t*3+i)*3,81,t,!on)
        if(on)p.star(x,105,11,gold)
      }
      if(photos===7)for(let i=0;i<8;i++)p.star(11+48*i,9+5*Math.sin(t+i),5,gold)
      return
    }
    if(site>=0){
      portrait(p,site+1,126,62+dy,108,t)
      action(p,site,239,63,t,57)
      stream(p,150,58,237,59,t%1,25,hues[site],4)
      return
    }
    const x=buddy<0?180:134
    if(complete){
      glow(p,x,63,98,tones[v],.72)
      for(let i=0;i<12;i++){
        const a=t*.36+i*Math.PI/6
        p.star(x+Math.cos(a)*87,62+Math.sin(a)*50,4+Math.sin(t*3+i),gold)
      }
    }
    artPart(p,'boat',x,68+dy,118)
    if(mask&1)artPart(p,'moon',x-15,57+dy,23,23)
    if(mask&2)artPart(p,'anchor',x+42,95+dy,18,23)
    if(mask&4)artPart(p,'fire',x-42,79+dy,21,25)
    if(mask&8)flag(p,x+14,26+dy,33,v)
    if(complete)p.star(x+17,58+dy,14,tones[v])
    if(buddy>=0){
      portrait(p,buddy+1,265,58+dy,85,t)
      action(p,buddy,223,90,t,30)
    }else if(!mount){
      for(let i=0;i<4;i++)flag(p,i<2?48:312,31+(i%2)*59,34,i,!!(mask&1<<i))
    }
    if(u<1&&complete)flare(p,x,63,68*(1-u),gold)
  })
}
// The three canvas hit zones are also native buttons. Only the pre-commit prediction is drawn here.
export function paintTrip(el,images,r,q,hero,lane,fx){
  const {b}=q,hot=surge(b),gem=pearlAt(b),target=forecast(b,hero,lane)
  animate(el,images,292,(p,t,u)=>{
    const hop=Math.sin(t*3)*2
    scene(p,0,0,360,292,b.i)
    const boss=isBossPort(b.i)
    if(boss)foe(p,b.i===10?1:0,180,92+hop,63,b.turn,!!b.wave)
    else artPart(p,['tower','boat','lamp','star','anchor','moon','moon','ring','star','boat'][b.i],180,89+hop,b.i===0?24:62,68)
    p.box(6,6,348,35,14,dark,'#4689a6')
    for(let i=0;i<3;i++)p.icon('heart',25+i*22,23,19,i<b.hearts?red:'#526988')
    if(target?.hearts<b.hearts)p.icon('exit',25+(b.hearts-1)*22,23,19,paper)
    if(target?.hearts>b.hearts)p.icon('heart',25+b.hearts*22,23,18,mint)
    for(let i=0;i<pearlGoal(b);i++){
      pearl(p,104+i*23,23,9,i<b.pearls)
      if(target?.take&&i===b.pearls)p.circle(104+i*23,23,11+hop,'#fffac120',gold,2)
    }
    if(boss)p.text('第 '+(b.wave+1)+' 波',201,23,16,paper)
    p.icon('sword',271,23,18,gold)
    p.text(b.step+' / '+goal(b.i),313,23,16,b.step<goal(b.i)?paper:gold)
    const y=183
    if(q.spec.friend){
      const live=target?.help||fx?.help&&u<1
      if(live)glow(p,57,90,53,hues[r.slot],.82)
      portrait(p,r.slot+1,57,86+hop,67,t)
      if(b.helped)p.icon('check',87,104,24,mint)
      if(live)action(p,r.slot,298,88,t,39)
    }else if(b.pair){
      cast(p,b.pair.lead,35,78,40);cast(p,b.pair.mate,92,78,40)
      p.icon('go',63,76,18,b.previous===b.pair.lead?gold:paper)
      if(b.paired||target?.tandem)p.icon('check',66,111,24,mint)
    }else if(r.kind===1)portrait(p,r.slot+1,58,87,67,t,true)
    if(target){
      const x=X(lane)
      p.line([x-10,y-48+hop,x,y-37+hop,x+10,y-48+hop],gold,4)
      for(let j=0;j<3;j++)if(j!==lane&&target.damage[j]){
        const c=p.c
        c.save();c.setLineDash([6,6]);c.lineDashOffset=-t*26;c.strokeStyle=mint;c.lineWidth=3
        c.beginPath();c.moveTo(x,y);c.quadraticCurveTo((x+X(j))/2,y-65,X(j),y);c.stroke();c.restore()
      }
    }
    for(let j=0;j<3;j++){
      const x=X(j),hp=b.left[j],a=forecast(b,hero,j),focus=j===lane
      if(!a){
        p.circle(x,y,25,'#06355392','#4d868d')
        p.icon('check',x,y,31,mint)
        continue
      }
      const n=target?.damage[j]||0,lit=focus||!target&&(r.demo?demonstrates(r.kind,r.slot,q,hero,j):a.help||a.tandem||!r.kind&&r.slot===1&&!b.step&&a.take)
      if(j===hot)breaker(p,x,y-25,39,t)
      if(lit){
        glow(p,x,y,48,gold,.5)
        p.circle(x,y,34+hop,'#16364e55',gold,2.4)
      }
      crystal(p,x,y,26,affinity(b,j))
      if(n){
        p.circle(x,y,18,dark,focus?gold:mint,2)
        p.text('−'+n,x,y,19,paper)
      }
      if(j===gem)pearl(p,x+29,y-22,13,true)
      for(let k=0;k<hp;k++){
        const px=x+(k-(hp-1)/2)*11
        if(k>=hp-n)p.star(px,y+39,6,gold)
        else p.circle(px,y+39,4,paper,'#467a94')
      }
      p.box(x-46,238,92,41,14,focus?'#165e62':dark,focus?gold:'#5286a7')
      if(a.hearts<b.hearts)p.icon('heart',x-32,258,16,red)
      else if(a.hearts>b.hearts)p.icon('heart',x-32,258,16,mint)
      else artPart(p,'shield',x-32,258,17,20)
      p.text(a.hearts===b.hearts?'✓':a.hearts>b.hearts?'+1':'−1',x-13,258,15,paper)
      p.line([x,247,x,269],'#92d8f594',1)
      if(a.help)paw(p,x+22,258,27,hues[r.slot])
      else if(a.take)pearl(p,x+22,258,10,true)
      else{
        p.icon('sword',x+13,258,18,a.tandem?mint:gold)
        p.text(String(a.damage[j]),x+31,258,17,gold)
      }
    }
    if(fx&&u<1){
      if(u<.7)stream(p,180,287,X(fx.lane),y,Math.min(1,u*1.5),30,tones[hero],6)
      if(u>.28)flare(p,X(fx.lane),y,74*(1-u),gold)
      if(fx.take)pearl(p,X(fx.lane)*(1-u)+104*u,y-(y-25)*u,11,true)
    }
  })
}

export const centers=i=>i===1?[[101,79],[101,216],[255,216]]:[[60,223],[180,223],[300,223]]
export function habitatScene(el,images,i,h){
  animate(el,images,292,(p,t,u)=>{
    const pulse=2*Math.sin(t*3),hue=hues[i]
    backdrop(p,[4,5,-1][i],360,292,.59)
    p.box(0,0,360,292,0,p.grad(0,292,'#15385813','#11295847','#071d36d5'))
    if(h.ready){
      glow(p,180,121,147,hue)
      portrait(p,i+1,180,120,204,t)
      p.circle(180,231,45+pulse,dark,gold,3)
      paw(p,180,231,74,hue)
      return
    }
    const chosen=h.options[0]
    if(i===1){
      const [a,b,c]=h.turns
      portrait(p,2,255,69+pulse,100,t)
      const line=(pts,on)=>{
        p.line(pts,dark,17);p.line(pts,on?mint:'#6d8caf',10)
        if(on){
          p.line(pts,paper,4)
          const z=t%1
          flare(p,pts[0]*(1-z)+pts[2]*z,pts[1]*(1-z)+pts[3]*z,7,gold)
        }
      }
      line([24,79,101,79],true);line([101,79,101,216],!a)
      line([101,216,255,216],!a&&!b);line([255,216,255,124],!a&&!b&&!c)
      artPart(p,'moon',25,79,32)
      pearl(p,255,124,14,false)
    }else{
      portrait(p,i+1,180,81+pulse,i?156:119,t)
      if(i===0){
        for(const k of [0,1,2]){
          const x=X(k),on=h.steps.length>k
          p.box(x-38,129,76,31,14,on?'#268774':'#143652',on?mint:'#7790b3')
          if(on)p.icon('check',x,144,22,mint)
          else charm(p,h.order[k],x,144,27)
        }
      }else for(const k of h.order.slice(h.steps.length).reverse()){
        const pts=[X(2-k),8,180+(k-1)*44,112,X(k),211]
        p.line(pts,dark,11);p.line(pts,tones[k],6)
      }
    }
    centers(i).forEach(([x,y],k)=>{
      const ok=i===1?!h.turns[k]:h.steps.includes(String(k))
      if(k===chosen)glow(p,x,y,55,gold,.72)
      p.circle(x,y,41+(k===chosen?pulse:0),dark,ok?mint:k===chosen?gold:'#7596ae',3)
      if(i===1){
        const c=p.c;c.save();c.translate(x,y)
        c.rotate((sockets[k]-h.turns[k]-(h.steps.at(-1)===String(k)?(1-u)**4:0))*Math.PI/2)
        c.beginPath();c.moveTo(0,-39);c.lineTo(0,-15);c.quadraticCurveTo(0,0,15,0);c.lineTo(39,0)
        c.strokeStyle=ok?mint:paper;c.lineWidth=13;c.stroke();c.restore()
        if(!ok)p.icon('go',x+33,y-25,21,gold)
      }else if(ok)p.icon('check',x,y,39,mint)
      else if(!i)charm(p,k,x,y,48)
      else{artPart(p,'wheel',x,y,59);p.line([x-14,y-14,x+14,y+14],tones[k],6)}
      if(k===chosen)p.line([x-9,y+53+pulse,x,y+46+pulse,x+9,y+53+pulse],gold,3)
    })
  })
}
