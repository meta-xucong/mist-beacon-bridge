import {type Paint,ink,mint,paper,white,gold} from './paint.ts'
import {artPart} from './atelier.ts'
import {flare,glow,stream,unit,ease} from './shine.ts'
import {counter} from './seaFoes.ts'
import {relic} from './tideArt.ts'
import {crestWave} from './rigging.ts'
import {earned,type example,type lastCast} from './portGuide.ts'
import {isBossPort,affinity,pearlGoal,goal,surge,pearlAt,type SeaBoard} from '../domain/homeward.ts'

const rose='#ff9ca7'
export const dyes=['#83ffc2','#7aeaff','#ffac70']
export const glyphs=['leaf','bubble','flame'] as const
// Hit-point costs, shield stock and the number of knots cut are separate
// quantities. A safe hit never displays a shield or spends imaginary armor.
type Balance={hearts:number;shields:number}
export function balance(p:Paint,a:Balance,x:number,y:number,r=1){
  const both=a.hearts&&a.shields
  if(!a.shields&&!a.hearts){
    p.icon('heart',x-8*r,y,14*r,rose)
    p.icon('check',x+8*r,y,15*r,mint)
    return
  }
  for(const shield of [false,true]){
    const d=shield?a.shields:a.hearts
    if(!d)continue
    const cx=x+(both?(shield?12:-12):0)*r,dx=cx-(both?5:10)*r
    if(shield)artPart(p,'shield',dx,y,15*r,16*r)
    else p.icon('heart',dx,y,14*r,rose)
    p.text((d>0?'+':'−')+(both?'':'1'),cx+(both?6:7)*r,y,14*r,d>0?mint:shield?gold:rose)
  }
}
export function pearl(p:Paint,x:number,y:number,r:number,on=true){
  if(on)glow(p,x,y,r*2.2,'#ffbcfc',.74)
  p.circle(x,y,r,on?p.grad(y-r,2*r,'#fffdf0','#ff99ec','#b555dd','#713ac9'):ink,on?paper:'#d096e1',1.7)
  if(on){p.circle(x-r*.32,y-r*.3,r*.3,white);flare(p,x+r*.72,y-r*.7,r*.74,gold)}
}
export function crystal(p:Paint,x:number,y:number,r:number,k:number){
  const color=dyes[k],c=p.c
  c.save();c.translate(x,y);c.scale(r/30,r/30)
  glow(p,0,2,46,color,.6)
  p.line([-26,-8,0,-32,26,-8,19,14,0,30,-19,14],color,1,true)
  p.line([-23,-7,0,-29,23,-7,16,13,0,27,-16,13],['#08776a','#2656a1','#973743'][k],1,true)
  for(const d of [-1,1]){
    p.line([0,-28,22*d,-7,11*d,-11],white,1,true)
    p.line([0,26,11*d,10,22*d,-6],d===1?'#071b5263':color,1,true)
    p.line([0,-28,12*d,-10,0,-14],color,1,true)
    p.line([0,26,11*d,10,0,15],'#ffffff80',1,true)
  }
  artPart(p,glyphs[k],0,-1,22,23)
  c.restore()
}

// Pearl glints take the outside lane so they never fly through a captain or a boss.
export function beadRoute(x:number,y:number,end:number,rail:number,q:number){
  const path=[[x,y],[x+10,y-24],[rail,y-24],[rail,110],[end,91]]
  const lengths=path.slice(1).map(([a,b],j)=>Math.hypot(a-path[j][0],b-path[j][1]))
  let arc=unit(q)*lengths.reduce((a,b)=>a+b,0)
  for(let i=0;i<lengths.length;i++){
    if(arc<=lengths[i]){
      const a=path[i],b=path[i+1],k=arc/(lengths[i]||1)
      return [a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k]
    }
    arc-=lengths[i]
  }
  return path.at(-1)!
}
export function glints(p:Paint,x:number,y:number,end:number,rail:number){
  const n=Math.max(9,Math.ceil((rail-x+y-91)/16))
  for(let k=1;k<n;k++){
    const [a,b]=beadRoute(x,y,end,rail,k/n)
    p.circle(a,b,1.6,'#ffcbffa6')
  }
  const [a,b]=beadRoute(x,y,end,rail,p.time?(p.time*.52)%1:.84)
  flare(p,a,b,6,'#ffdfff')
  glow(p,end,91,18,'#ec89ff',.58)
  p.line([end-5,104,end,99,end+5,104],'#ffd4ff',2)
}

// Project a teammate into the water under its own target. Each tiny tile is one real pip.
export function reflection(p:Paint,x:number,y:number,index:number,count:number,hit:number,lit:boolean){
  p.box(x-40,y-17,80,34,16,lit?'#1d8d81':'#072b44ee',mint,1.6)
  p.sprite(index,x-23,y+15,32)
  const step=Math.min(9,38/count)
  for(let j=0;j<count;j++){
    const a=x+11+step*(j-(count-1)/2)
    p.box(a-step*.42,y-4,step*.84,8,2,j<hit?mint:ink,mint,1)
    if(j<hit)p.line([a-1.7,y+2,a+1.7,y-2],ink,1)
  }
}

// Turquoise shows the crystals hit by the branches of a selected strike.
// A ring is the selected move. Striped pips show collateral damage.
// The frame of the incoming wave and its shelter marker stay unobstructed.
export function focusCrystal(p:Paint,x:number,y:number,echo:boolean){
  for(const d of [-1,1]){
    const xx=x+d*36
    if(echo){
      p.line([xx, y-6,xx-3*d,y+5],ink,5)
      p.line([xx, y-6,xx-3*d,y+5],mint,2.5)
    }else{
      const edge=[xx+d*5,y-7,xx-2*d,y,xx+d*5,y+7]
      p.line(edge,ink,6);p.line(edge,paper,3)
    }
  }
}

export function branches(p:Paint,xs:number[],y:number,j:number,damage:number[]){
  const from=xs[j]
  damage.forEach((amount,k)=>{
    if(!amount||k===j)return
    const d=Math.sign(k-j),to=xs[k],wide=Math.abs(k-j)>1
    const line=[from+d*21,y-8,from+d*34,y-(wide?47:18),to-d*34,y-(wide?47:18),to-d*22,y-9]
    p.line(line,ink,7);p.line(line,mint,3)
    const x=to-d*34,h=y-(wide?47:18)
    p.line([x-d*7,h-6,x+2*d,h,x-d*7,h+6],paper,3)
    const z=(p.time*1.52)%1
    flare(p,line[2]*(1-z)+line[4]*z,h,5,white)
  })
}

export function cells(p:Paint,x:number,y:number,count:number,hit:number,echo:boolean,w:number){
  const step=Math.min(10,(w-12)/count)
  for(let i=0;i<count;i++){
    const px=x+(i-(count-1)/2)*step
    p.box(px-step*.43,y,step*.86,7,2,i<hit?echo?mint:gold:'#294562',paper,.8)
    if(echo&&i<hit)p.line([px-2,y+6,px+2,y+1],ink,1.3)
  }
}

type Cast=NonNullable<ReturnType<typeof lastCast>>
export function impact(p:Paint,cast:Cast,xs:number[],top:number,t:number,closing=false,deck=false){
  if(t>=1)return
  const {before,j,damage}=cast,x=xs[j],y=top+219,mid=xs[1],c=p.c
  counter(p,cast,xs,top,t)
  c.save()
  if(!deck&&t<.32)stream(p,x,top+290,x,y,unit(t/.32),0,dyes[affinity(before,j)],3)
  for(let k=0;k<3;k++){
    const hit=damage[k]
    if(!hit)continue
    const xx=xs[k],echo=k!==j,cut=hit===before.left[k]
    if(echo&&t>.17&&t<.58)stream(p,x,y,xx,y,unit((t-.17)/.41),36,mint,3)
    const f=unit((t-(echo?.19:.045))/(echo?.81:.955))
    if(!f||f===1)continue
    const tint=dyes[affinity(before,k)]
    const col=tint
    c.save();c.globalAlpha*=unit((1-f)*2)
    if(cut&&f<.52)crystal(p,xx,y,28*(1-f/.52),affinity(before,k))
    flare(p,xx,y,(cut?32:20)*Math.sin(f*Math.PI),col)
    if(cut){
      const snap=mid+(xx-mid)*.52
      const q=ease(f)
      p.line([mid,top+149,snap+(mid-snap)*q,top+172-22*q],tint,3.5)
      p.line([xx,y,xx+(snap-xx)*(1-q),top+175+44*q],col,2.3)
      for(let n=0;n<9;n++){
        const a=n*2.4,px=xx+Math.cos(a)*38*q,py=y+Math.sin(a)*31*q+14*f*f
        p.line([px-5,py-4,px+5,py-1,px,py+7],n%2?tint:white,1,true)
      }
    }
    if(!deck||!cut){
      const yy=y-(closing?27:38)-18*f
      p.box(xx-17,yy-11,34,22,9,ink,col,1)
      p.text('−'+hit,xx,yy,15,col,'center',31)
    }
    c.restore()
  }
  if(cast.pearl){
    const end=xs[2]+(xs[2]-xs[1])/2-18-before.pearls*23
    const [a,b]=beadRoute(x+15,y-24,end,end+12+before.pearls*23,ease(t))
    pearl(p,a,b,10)
  }
  if(cast.hurt||cast.shields||cast.heal){
    const xx=xs[0]-(mid-xs[0])/2+73
    c.globalAlpha*=unit((1-t)*2)
    const yy=top+115-12*t
    p.box(xx-34,yy-14,68,28,12,ink)
    balance(p,cast,xx,yy,1.23)
  }
  c.restore()
}

// Use the former wave until the two cables have parted. Never flash on new crystals.
export function depart(p:Paint,cast:Cast,l:number,y:number,b:number,q:number,victory:boolean){
  const c=l+b/2,xs=[l+b/6,c,l+b*5/6]
  for(let k=0;k<3;k++)if(cast.before.left[k]){
    const t=unit(q/(k===cast.j?.39:.72))
    if(t<1)crystal(p,xs[k],y+219,26*(1-t*t),affinity(cast.before,k))
  }
  const x=c-b*.21+ease(q)*b*.42
  crestWave(p,x,y+166,84,p.time)
  for(let i=0;i<6;i++){
    const xx=x-25-i*6,yy=y+166+(i%2?1:-1)*(i+3)
    p.line([xx-13,yy+1,xx,yy],paper,1.7)
  }
  if(cast.before.i===10&&cast.before.edition!==22){
    for(const d of [-1,1]){
      const xx=c+d*b*(.08+q*.34)
      p.star(xx,y+118-15*Math.sin(q*Math.PI),13,paper)
      p.line([c,y+141,xx,y+117,xx+18*d,y+123],gold,2.5)
    }
  }
  artPart(p,'boat',x,y+145-4*Math.sin(q*Math.PI),91)
  if(!victory)for(const d of [-1,1])crestWave(p,c+d*b*(.49-.26*q),y+128,54*q,p.time)
  impact(p,cast,xs,y,q,true)
}

export function resultStars(p:Paint,b:SeaBoard,left:number,top:number,width:number,t:number){
  const caught=pearlGoal(b),onTime=b.step<=goal(b.i)
  const part=(width-12)/3
  const short=onTime?'':'少用'+(b.step-goal(b.i))+'招'
  const need=caught>b.pearls?'再取'+(caught-b.pearls)+'珠':''
  const items=['救船','满心',[short,need].filter(Boolean).join('，')]
  earned(b).forEach((lit,k)=>{
    const l=left+k*(part+6),x=l+part/2,y=top+22
    const replay=lit&&k===2&&!isBossPort(b.i)
    const off=replay?p.button('seePace','换条路试试',l,top,part,99):k===0&&b.paired?p.button('pairReplay','回看本场接力，第'+b.paired+'手',l,top,part,99):
      lit?0:p.button(k===1?'seeHeart':'seePace','看回放，'+items[k],l,top,part,99)
    p.box(l,top+off,part,100,13,lit?'#103c53':'#122d49',lit?'#ddad60':'#789fc0',1.6)
    const f=unit((t-k*.095)*3.5)
    if(lit){
      glow(p,x,y,29,gold,.45)
      p.star(x,y,15+6*Math.sin(f*Math.PI),gold)
      flare(p,x+10,y-9,4+4*Math.sin(f*Math.PI),white)
      if(replay){
        p.circle(x+part*.31,y,13,'#207685',mint,1.6)
        p.icon('play',x+part*.31+1,y,16,white)
      }
    }else{
      p.star(x-18,y,13,'#bbd0e3');p.star(x-18,y,10,ink)
      p.circle(x+13,y,14,'#207685',mint,1.6)
      p.icon('play',x+14,y,16,white)
    }
    p.line([x,y+16,x,y+21],lit?gold:paper,2)
    if(!k){
      crestWave(p,x,y+54,34,p.time);artPart(p,'boat',x-5,y+44,49)
      if(b.paired){
        p.circle(x+17,y+50,13,'#167b78',mint,1.6)
        p.icon('play',x+18,y+50,16,white)
      }else p.icon('check',x+18,y+52,21,mint)
    }else if(k===1){
      for(let n=0;n<3;n++)p.icon('heart',x+(n-1)*21,y+47,20,n<b.hearts?rose:'#63839d')
    }else{
      const v=y+(caught?32:46)
      const goalRow=(yy:number,n:number,need:number,ok:boolean)=>{
        p.text(n+' / '+need,x,yy,14,ok?mint:paper,'center',part-40)
        p.icon(ok?'check':'exit',x+part/2-12,yy,14,ok?mint:rose)
      }
      p.icon('sword',x-part/2+12,v,16,gold)
      if(short)p.text(short,x+6,v,15,gold,'center',part-28)
      else goalRow(v,b.step,goal(b.i),true)
      if(caught){
        pearl(p,x-part/2+12,v+25,7,b.pearls>0)
        if(need)p.text(need,x+6,v+25,15,gold,'center',part-28)
        else goalRow(v+25,b.pearls,caught,true)
      }
    }
  })
}

type Review=NonNullable<ReturnType<typeof example>>
// Both miniatures come from the same recorded turn. Never play the move here.
export function compareTurn(p:Paint,r:Review,l:number,y:number,w:number,sprite:(id:number)=>number|undefined){
  if(!r.alternative)return
  const b=(w-20)/2,cy=y+73,from=r.before
  const label='第 '+(from.step+1)+' 招，'+r.actual.hit.label+'，试试'+r.alternative.hit.label
  p.heading+='，'+label
  const dy=p.button('compareTurn',label,l,y,w,137)
  for(const [j,a] of [r.actual,r.alternative].entries()){
    const left=l+j*(b+20),x=left+b*.5,col=j?mint:gold,idx=sprite(a.f)
    const Y=cy+dy
    p.box(left,y+dy,b,137,15,'#092a46',col,1.7)
    p.text(j?a.after.won?a.after.step+' 招 ✓':'换一招':'第 '+(from.step+1)+' 招',left+9,Y-51,14,col,'left',b-69)
    if(idx!==undefined)p.sprite(idx,left+b-(a.tool?47:24),Y-32,36)
    if(a.tool)relic(p,a.tool,left+b-18,Y-49,30)
    const d=b*.3
    for(let k=0;k<3;k++){
      const cx=x+(k-1)*d
      if(!from.left[k]){p.icon('check',cx,Y,17,mint);continue}
      if(k===a.target){
        p.circle(cx,Y,19,'#176380',col,2)
        p.line([cx-5,Y-25,cx,Y-20,cx+5,Y-25],col,3)
      }
      crystal(p,cx,Y,14,affinity(from,k))
      if(k===pearlAt(from))pearl(p,cx+11,Y-13,7)
      if(k===surge(from))crestWave(p,cx,Y+12,20,p.time)
      const hit=a.hit.damage[k]
      if(hit)p.text('−'+hit,cx,Y+27,14,k===a.target?gold:mint)
    }
    for(let n=0;n<3;n++)p.icon('heart',x-32+n*18,Y+48,16,n<a.after.hearts?rose:'#546987')
    pearl(p,x+32,Y+48,8,a.hit.pearl)
    if(a.hit.pearl)p.icon('check',x+44,Y+48,14,mint)
  }
  p.circle(l+w/2,cy,16,ink,gold,1.6)
  p.icon('play',l+w/2+1,cy,18,gold)
}

// One replayable prefix, one target per visible lane. Route cards are the
// crystals themselves. Nothing on this board can start a ranked run.
export function raceTurn(p:Paint,r:Review,l:number,y:number,w:number,dx:number,sprite:(id:number)=>number|undefined,t:number,plan?:import('./rematch.ts').Itinerary){
  const {actual,alternative,routes,before:b}=r,pick=alternative??actual
  const side=dx>0,L=l+dx,Y=y+(side?0:260),progress=ease(t),gap=7,W=(w-2*gap)/3
  const home=!alternative,color=home?gold:mint,center=l+w/2
  const top=y+64,H=side?111:145,water=y+(side?231:307)
  const lane=(j:number)=>l+(W+gap)*j+W*.5
  const hero=sprite(pick.f)
  p.box(l-2,top-3,w+4,water-top+24,17,p.grad(top,water-top+24,'#154765','#061d36'),'#4983a4',1.5)
  for(let j=0;j<3;j++){
    if(!b.left[j]||!pick.hit.damage[j])continue
    const X=lane(j),lit=pick.target===j,edge=lit?color:'#88c6e2'
    p.line([center,water-9,X,top+H-8],'#041c34',8)
    p.line([center,water-9,X,top+H-8],edge,lit?3:1.6)
    if(t<1)flare(p,center+(X-center)*progress,water-9+(top+H+1-water)*progress,6,white)
  }
  for(let j=0;j<3;j++){
    const cx=lane(j),x=cx-W*.5,h=pick.hit.damage[j],lit=pick.target===j
    const ix=routes!.findIndex(a=>a.target===j),a=routes![ix]
    const key='recast-'+ix
    const off=a?p.button(key,'试走'+['左','中','右'][j]+'路，'+a.hit.label,x,top,W,H):0
    const yy=top+off,active=!!a&&a===alternative
    const edge=active?mint:lit&&home?gold:a?'#81c6df':'#34638a'
    p.box(x+1,yy+1,W-2,H-2,14,active?'#155662':a?'#0c2944':'#0b223a',edge,lit?2.5:1.2)
    if(!b.left[j]){p.icon('check',cx,yy+H*.5,24,'#557593');continue}
    const cy=yy+(side?24:33),rr=side?16:21
    if(j===surge(b))crestWave(p,cx,cy+rr*.78,rr*2.6,p.time)
    if(lit)glow(p,cx,cy,rr*1.7,color,.55)
    crystal(p,cx,cy,rr,affinity(b,j))
    if(j===pearlAt(b))pearl(p,cx+rr*.85,cy-rr*.5,9)
    cells(p,cx,cy+rr+5,b.left[j],Math.round(h*progress),!lit,W)
    if(h)p.text('−'+h,cx,cy+rr+23,15,lit?color:paper)
    const py=yy+H-(side?23:27)
    if(a){
      const id=sprite(a.f)
      if(id!==undefined)p.sprite(id,cx-12,py+(side?16:19),side?30:39)
      if(a.tool)relic(p,a.tool,cx+15,py,side?21:25)
      else p.icon('play',cx+14,py,17,edge)
    }else if(j===actual.target)p.text('原路',cx,py,14,paper)
  }
  const size=side?48:68
  crestWave(p,center,water+5,size+18,p.time)
  artPart(p,'boat',center,water-8,size)
  if(hero!==undefined)p.sprite(hero,center,water-8,size*.60)
  if(pick.tool>0&&pick.tool<=4)relic(p,pick.tool,center+size*.66,water-14,23)
  for(let j=0;j<3;j++)p.icon('heart',l+15+18*j,water-5,16,j<pick.after.hearts?rose:'#466582')
  if(pick.after.ward)artPart(p,'shield',l+70,water-5,18)
  pearl(p,l+w-46,water-5,9)
  p.text('×'+pick.after.pearls,l+w-19,water-5,16,paper)
  const changes=[pick.after.hearts-actual.after.hearts,pick.after.pearls-actual.after.pearls,
    Number(pick.after.ward)-Number(actual.after.ward),pick.hit.total-actual.hit.total,Number(actual.after.spent)-Number(pick.after.spent)]
  const differences=changes.map((v,i)=>({v,i})).filter(a=>a.v)
  const mid=L+w*.5
  if(side){
    p.text(home?'原招':'试招',mid,Y+36,18,gold)
    if(hero!==undefined)p.sprite(hero,mid-51,Y+97,42)
    p.icon('go',mid-19,Y+76,17,paper)
    crystal(p,mid+12,Y+76,17,affinity(b,pick.target))
    if(pick.tool>0&&pick.tool<=4)relic(p,pick.tool,mid+49,Y+76,27)
  }
  const by=Y+(side?134:105)
  const off=p.button('recastOriginal','重看原来第'+actual.after.step+'招',L,by-25,85,50)
  p.box(L,by-23+off,85,46,14,home?'#704422':'#12344f',gold,home?2.3:1.2)
  const owner=sprite(actual.f)
  if(owner!==undefined)p.sprite(owner,L+20,by+15+off,32)
  p.text(plan&&plan.first<b.step?'原'+(b.step+1)+'招':'原招',L+56,by+off,15,gold)
  const mark=lane(actual.target)
  p.line([mark-8,top-6,mark+8,top-6,mark,top+4],gold,1,true)
  const space=w-91,cx=L+91+space/2
  if(plan){
    const moves=plan.log.match(/.../g)!,step=Math.min(63,space/moves.length)
    const top=by-(side?32:21),sz=Math.min(step-4,side?31:37)
    p.text('第 '+(plan.first+1)+' 招起  ·  少 '+plan.saved+' 招',cx,top,15,mint,'center',space)
    p.heading+='，重赛少'+plan.saved+'招，从第'+(plan.first+1)+'招起调整'
    moves.forEach(([f,j,tool],k)=>{
      const who=sprite(+f),x=cx+(k-(moves.length-1)/2)*step,y=top+12+sz/2
      const changed=k===plan.first
      const edge=changed?gold:'#668da9'
      p.box(x-step*.46,y-sz/2,step*.92,sz+17,9,changed?'#53371e':'#09223a',edge,changed?2:1)
      if(who!==undefined)p.sprite(who,x,y+sz/2,sz)
      if(changed)p.line([x-6,y-sz/2-2,x,y-sz/2+4,x+6,y-sz/2-2],gold,3)
      if(+tool>0)relic(p,+tool,x+step*.28,y+sz*.21,17)
      const lane=['左','中','右'][+j]
      p.text((k+1)+'·'+lane,x,y+sz/2+7,13,changed?gold:paper,'center',step-5)
      p.heading+='，第'+(k+1)+'招，伙伴'+(+f+1)+'，'+lane+'路'+(+tool>0?'，工具'+tool:'')
    })
  }else if(!differences.length)p.text((home?'原招':'试招')+'  ·  '+['左','中','右'][pick.target]+'路',cx,by,16,paper)
  else {
    const shown=differences.slice(0,Math.max(3,Math.floor(space/46)))
    const width=Math.min(65,space/shown.length)
    shown.forEach(({v,i},k)=>{
      const x=cx+(k-(shown.length-1)*.5)*width
      if(i===4){
        p.text(v>0?'留':'用',x-11,by,15,paper)
        relic(p,v>0?actual.tool:pick.tool,x+10,by,20)
        return
      }
      else if(i===1)pearl(p,x-11,by,8)
      else if(i===2)artPart(p,'shield',x-11,by,18)
      else p.icon(i?'sword':'heart',x-11,by,17,i?paper:rose)
      p.text((v>0?'+':'−')+Math.abs(v),x+9,by,16,v>0?mint:rose,'center',width-17)
    })
  }
  p.pill('endReview','回战果',L,Y+181,(w-gap)*.5,54,true,16)
  p.pill('probeReview','自由试招',L+(w+gap)*.5,Y+181,(w-gap)*.5,54,false,16)
}

export function reprise(p:Paint,review:Review,l:number,y:number,w:number,sprite:(id:number)=>number|undefined){
  const {actual,alternative,extra}=review,c=l+w/2
  const xs=[l+w*.19,c,l+w*.81]
  p.icon('reset',c-48,y+82,22,gold)
  if(extra){
    p.icon('sword',c-20,y+82,20,paper)
    p.text(extra.actual.after.step+' / '+goal(review.before.i),c+22,y+82,19,gold)
  }else p.text('第 '+actual.after.step+' 招',c+5,y+82,19,gold)
  const frame=(a:typeof actual,Y:number,improved:boolean,turn:Pick<Review,'before'|'f'>=review)=>{
    const {before}=turn,index=sprite(a.f)
    const color=improved?mint:gold
    p.box(l,Y,w,152,14,'#092a46',color,1.6)
    const title=extra?'第 '+a.after.step+' 招':improved?a.after.won?a.after.step+' 招 ✓':'换一招':review.steps+' 招'
    p.text(title,l+14,Y+21,16,color,'left')
    if(index!==undefined)p.sprite(index,c-(a.tool?21:0),Y+36,34)
    if(a.tool)relic(p,a.tool,c+20,Y+20,34)
    for(let i=0;i<3;i++)p.icon('heart',l+w-64+18*i,Y+22,16,i<a.after.hearts?rose:'#58738b')
    const t=Y+86
    branches(p,xs,t,a.target,a.hit.damage)
    for(let k=0;k<3;k++){
      const x=xs[k],hit=a.hit.damage[k]
      if(!before.left[k]){p.icon('check',x,t,21,mint);continue}
      if(k===a.target){
        p.circle(x,t,28,'#10465d',color,2)
        p.line([x-5,t-35,x,t-29,x+5,t-35],color,3)
      }
      crystal(p,x,t,20,affinity(before,k))
      if(k===pearlAt(before))pearl(p,x+15,t-17,9)
      if(k===surge(before))crestWave(p,x,t+15,25,p.time)
      cells(p,x,t+30,before.left[k],hit,k!==a.target,w/3)
      if(hit)p.text('−'+hit,x,t+50,15,k===a.target?gold:mint)
      if(a.hit.pearl&&k===a.target)pearl(p,x+21,t+50,7)
      if(k===a.target&&a.hit.ward)artPart(p,'shield',x-22,t+50,17)
    }
  }
  frame(actual,y+(alternative||extra?104:184),false)
  if(alternative)frame(alternative,y+269,true)
  else if(extra)frame(extra.actual,y+269,false,extra)
  const span=(w-12)/3
  p.pill('endReview','回战果',l,y+441,span,54,false,15)
  p.pill('probeReview',alternative&&alternative.f!==review.f?'换宠试试':'试一招',l+span+6,y+441,span,54,true,15)
  p.pill('retryPort','再挑战',l+2*span+12,y+441,span,54,false,15)
}
