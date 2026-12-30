import {meeting,guides} from '../domain/guides.ts'
import {weaveGoal,woven,affinity,board,codeOf,previewRun,familyId,fire,goal,isBossPort,pearlAt,pearlGoal,stars,surge,type SeaBoard} from '../domain/homeward.ts'
import {artPart,panel} from './atelier.ts'
import {person,type Frame} from './model.ts'
import {type Paint,gold,mint,paper} from './paint.ts'
import {crystal,pearl} from './tideFeedback.ts'
import {relic} from './tideArt.ts'
import {crestWave} from './rigging.ts'
import {forecast,relayOptions,example} from './portGuide.ts'

export type TestCast={f:number;j:number;tool:number}
export type Comparison={hands?:number[];rev:number;log:string;before:SeaBoard;choices:TestCast[];next:(number|undefined)[];review:boolean}

// The two branches share an immutable prefix. Normal attacks only for the
// hypothetical follow-up. No saved moves or achievements in either branch.
export function branch(a:Comparison,index:number){
  const {before:b,choices}=a,{f,j,tool}=choices[index]
  const first=fire(b,f,j,tool),k=a.next[index],other=choices[1-index].f
  const pair=guides(b.i)
  const mate=meeting(first)&&!pair.includes(other)?pair.find(n=>a.hands?.includes(n))??pair[0]:other
  const follow=!first.end&&k!==undefined&&!!first.left[k]?k:undefined
  const after=follow===undefined?first:fire(first,mate,follow,0)
  return {f,j,tool,first,mate,follow,after}
}
export function compareWave(u:Frame,rev:number,id:string):Comparison|undefined{
  const m=u.model,i=Number(u.focus),lead=Math.floor(u.tab/10),tool=u.tab%10
  if(u.challenge||isBossPort(i)||u.duo||u.tideReview||u.sealLesson)return
  const crew=m.roster.map(p=>codeOf(p.id))
  const run=previewRun(m.homeward,i,crew),b=board(i,run)
  if(!b||b.edition!==33||crew.length<2||!crew.includes(lead))return
  if(id==='compareTurn'&&b.won&&stars(b)<3){
    const r=example(i,run,m.total,b.hearts<3?1:2,crew)
    if(!r?.alternative)return
    const to=(x:typeof r.actual)=>({f:x.f,j:x.target,tool:x.tool})
    return {rev,hands:crew,log:run.log,before:r.before,choices:[to(r.actual),to(r.alternative)],next:[],review:true}
  }
  if(b.end||tool>4||tool&&b.spent)return
  const alt=relayOptions(b,lead,tool,crew).find(r=>'weigh-'+r.id===id)
  if(!alt)return
  return {rev,hands:crew,log:run.log,before:b,choices:[{f:lead,j:alt.j,tool},{f:alt.f,j:alt.j,tool}],next:[],review:false}
}
export function waveTable(p:Paint,u:Frame,w:number,h:number){
  const r=u.waveSwap!,b=r.before,wide=h<524
  const W=Math.min(w-12,wide?908:464),H=Math.min(h-10,wide?372:612),L=(w-W)*.5,T=(h-H)*.5
  const width=wide?(W-26)/2:W-20,height=wide?H-63:(H-72)/2
  const pet=(f:number)=>u.model.roster.find(q=>q.id===familyId(f))??person(familyId(f))
  const title=r.review?'试第 '+(b.step+1)+' 招':'试一试'
  p.heading=title
  panel(p,L,T,W,H)
  p.text(title,L+16,T+27,17,gold,'left',W-157)
  p.pill('foldWave',r.review?'回战果':'返回',L+W-90,T+5,81,44,false,16)
  // The live alternatives target one crystal. Historic runs may target different ones.
  if(!r.review){
    const {j,tool}=r.choices[0],x=L+W/2-5
    if(tool)relic(p,tool,x-47,T+27,23)
    crystal(p,x-17,T+27,15,affinity(b,j))
    p.text(String(b.left[j]),x+10,T+27,18,paper)
  }
  const routes=[branch(r,0),branch(r,1)]
  for(const index of [0,1]){
    const {f,j,tool,first,mate,follow,after}=routes[index]
    const X=L+10+(wide?index*(width+6):0),Y=T+54+(wide?0:index*(height+8))
    const col=index?mint:gold,Q=Y+height
    const name=pet(f).name
    const aim=forecast(b,f,j,tool)
    const result=after.won?'过港 '+stars(after)+'★':after.end?'退回':(after.step>goal(b.i)?'超出 ':'')+after.step+' / '+goal(b.i)+' 招'
    p.heading+='。'+name+'，'+aim.label+'，'+result
    p.box(X,Y,width,height,15,index?'#0e424e':'#112e4f',col,1.6)
    const off=X+width
    p.sprite(pet(f).index,X+36,Y+55,58)
    p.text(name,X+68,Y+19,15,col,'left',width-178)
    if(r.review){
      if(tool)relic(p,tool,X+76,Y+42,23)
      p.icon('go',X+(tool?93:75),Y+41,16,paper)
      crystal(p,X+(tool?116:98),Y+41,14,affinity(b,j))
    }else p.icon('sword',X+77,Y+41,19,gold)
    p.text('−'+aim.total,X+(r.review?tool?150:133:104),Y+41,16,col)
    for(let k=0;k<3;k++)p.icon('heart',off-82+k*18,Y+17,17,after.hearts>k?'#fa7093':'#456585')
    if(after.ward)artPart(p,'shield',off-22,Y+17,22)
    p.text(result,off-11,Y+41,14,paper,'right',width-182)
    const rowH=Math.min(104,height-151),cy=Y+60,step=(width-20)/3
    for(let k=0;k<3;k++){
      const x=X+10+(k+.5)*step,alive=!first.end&&first.left[k]>0,active=follow===k
      const key='testWave-'+index+'-'+k,hot=surge(first)===k&&alive
      const dy=alive?p.button(key,pet(mate).name+'试'+['左','中','右'][k]+'，'+forecast(first,mate,k,0).label,x-step*.5+3,cy,step-6,rowH):0
      const y=cy+dy
      const changed=after.left[k]!==b.left[k],diff=after.left[k]!==routes[1-index].after.left[k]
      const focus=active||diff
      p.box(x-step*.5+3,y,step-6,rowH,11,active?'#18546d':diff?'#114255':'#051f39',active?gold:diff?col:alive?'#739aaa':'#315671',focus?2.2:1)
      if(!b.left[k]||!first.left[k]){
        p.icon('check',x,y+rowH*.45,27,mint)
      }else{
        crystal(p,x,y+rowH*(changed||diff?.35:.50),Math.min(17,rowH*.24),affinity(first,k))
        if(alive&&first.pearls<pearlGoal(first)&&pearlAt(first)===k)pearl(p,x+17,y+14,8)
        if(hot)crestWave(p,x-15,y+rowH*.47,33,p.time)
      }
      const remaining=after.left[k]
      if(changed||diff)p.text(!remaining?'解开':changed?b.left[k]+' → '+remaining:String(remaining),x,y+rowH-13,15,remaining?paper:mint)
    }
    const bottom=Q-30
    const good=follow!==undefined&&woven(b,first,after)
    const bar=(cy+rowH+Q-55)*.5,cx=X+width*.5
    p.icon('swap',cx-40,bar,19,good?mint:paper)
    p.text(weaveGoal(b.i),cx,bar,16,good?mint:paper)
    if(good)p.icon('check',cx+59,bar,25,mint)
    else if(follow===undefined&&!first.end)p.icon('go',cx+57,bar,15,col)
    else p.circle(cx+57,bar,7,'#09203d',paper)
    if(good)p.heading+='，接力'+weaveGoal(b.i)

    if(pearlGoal(b)>0){
      pearl(p,X+23,bottom,10,after.pearls>0)
      p.text(after.pearls+'/'+pearlGoal(b),X+49,bottom,15,paper)
    }
    if(!first.end){
      const mid=X+width*(pearlGoal(b)?.38:.24)
      p.sprite(pet(mate).index,mid-17,bottom+18,39)
      p.text(follow===undefined?'点晶石':'撤回',mid+19,bottom,14,paper)
      p.icon('go',mid+18,bottom-16,12,col)
      if(follow!==undefined){
        p.button('undoWave-'+index,'撤回试招',mid-40,bottom-23,82,46)
      }
    }
    if(!r.review){
      const x=off-108
      p.pill('takeWave-'+index+'-'+b.step,follow===undefined?'出击':'只出首招',x,bottom-23,100,46,true,16)
    }else p.text(index?'换招':'原来',off-45,bottom,16,col)
  }
}
