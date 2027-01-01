import {type Frame} from './model.ts'
import {type Paint,gold,ink,mint,paper,clamp} from './paint.ts'
import {panel,tablet,artPart} from './atelier.ts'
import {stream,flare,glow} from './shine.ts'
import {crystal} from './tideFeedback.ts'
import {breaker} from './weather.ts'
import {finger} from './pictures.ts'
import {portrait} from './wildArt.ts'
import {equipped,keyOf,pairName,samePair,type Pair,type Mood} from '../domain/tandem.ts'
import {type Crossing,board,source,surge,fire,familyId,codeOf,havens,affinity} from '../domain/homeward.ts'
import {forecast,lastCast} from './portGuide.ts'

export type PairLab={pair:Pair;first?:number;second?:number;picking?:'lead'|'mate';memory?:boolean;record?:{i:number;run:Crossing}}
const pet=(u:Frame,n:number)=>u.model.roster.find(a=>a.id===familyId(n))!
const shade=(a:Pair)=>a.mood==='brave'?gold:mint
export const available=(u:Frame)=>u.model.total>=6&&u.model.roster.length>1&&u.model.roster.some(a=>a.form>=2)
function plan(u:Frame,mate:number,mood?:Mood){
  const m=u.model,v=m.homeward,current=equipped(v)
  if(!mood&&current?.mate===mate)return {...current}
  const pages=v.training?.pages
  const saved=pages?.[keyOf({mate,mood:mood??'brave'})]??(!mood?pages?.[keyOf({mate,mood:'kind'})]:undefined)
  if(saved)return {...saved.pair}
  const lead=codeOf([...m.squad,...m.roster].find(a=>codeOf(a.id)!==mate)!.id)
  return {lead,mate,mood:mood??'brave',path:m.field.find(a=>a.id===familyId(mate))?.path??'guard'} satisfies Pair
}
export function openLab(u:Frame,focus?:string):PairLab{
  const current=equipped(u.model.homeward)
  return {pair:plan(u,focus?codeOf(focus):current?.mate??codeOf(u.model.roster.find(a=>a.form>=2)!.id))}
}
export function editPair(u:Frame,id:string){
  const a=u.pairLab!,pair=a.pair
  if(id==='partner-lead'||id==='partner-mate')a.picking=id==='partner-lead'?'lead':'mate'
  else if(id==='cancelPick')a.picking=undefined
  else if(id.startsWith('sailor-')&&a.picking){
    const f=Number(id.slice(7))
    if(a.picking==='lead')pair.lead=f
    else{
      a.pair=plan(u,f)
      if(f===pair.lead&&!u.model.homeward.training?.pages[keyOf(a.pair)])a.pair.lead=pair.mate
    }
    a.picking=undefined
  }else if(id==='mood-kind'||id==='mood-brave'){
    const mood=id==='mood-kind'?'kind':'brave'
    const saved=u.model.homeward.training?.pages[keyOf({...pair,mood})]
    a.pair=saved?{...saved.pair}:{...pair,mood}
  }else if(id==='style-guard'||id==='style-chase')pair.path=id==='style-guard'?'guard':'chase'
  else if(id.startsWith('tryPair-')){
    const j=Number(id.at(-1))
    if(a.first===undefined)a.first=j
    else a.second=j
  }else if(id==='pairReset'){a.first=undefined;a.second=undefined}
  else if(id==='pairPhoto')a.memory=!a.memory
}

export function duoMark(p:Paint,u:Frame,a:Pair,x:number,y:number,w:number,flashing=false){
  const col=shade(a),r=Math.min(35,w*.27),gap=r*.92
  glow(p,x+gap,y,r,col,flashing?.65:.3)
  p.sprite(pet(u,a.lead).index,x-gap,y+r*.46,r)
  p.sprite(pet(u,a.mate).index,x+gap,y+r*.46,r)
  p.icon('go',x+Math.sin(p.time*6)*2,y,r*.49,col)
  if(flashing)flare(p,x+gap+r*.32,y-r*.31,r*.3,col)
}
export function door(p:Paint,u:Frame,l:number,y:number,w:number){
  const now=equipped(u.model.homeward),a=now??openLab(u).pair,c=l+w/2
  y+=p.button('pairDoor',now?'搭档出海，'+pet(u,a.lead).name+'接'+pet(u,a.mate).name+'，'+pairName(a):'试试搭档接力',l,y,w,46)
  tablet(p,l,y,w,46,'#1c6076','#112e47',shade(a),!now)
  duoMark(p,u,a,c-61,y+23,115,!!now)
  p.text(now?'搭档 · '+pairName(a):'搭档试招',c+48,y+23,17,paper)
  p.icon('go',l+w-21,y+23,18,gold)
}
function picker(p:Paint,u:Frame,l:number,y:number,w:number){
  const {pair,picking}=u.pairLab!,lead=picking==='lead'
  const list=u.model.roster.filter(v=>lead?codeOf(v.id)!==pair.mate:v.form>=2)
  p.text(lead?'谁先出手？':'谁来接力？',l+w/2,y+36,20,gold)
  const cols=list.length>9?4:Math.min(3,list.length),width=(w-8*(cols-1))/cols
  list.forEach((a,k)=>{
    const row=Math.floor(k/cols),n=Math.min(cols,list.length-row*cols)
    const x=l+((cols-n)/2+k%cols)*(width+8),top=y+67+row*124
    const f=codeOf(a.id),on=f===pair[picking!]
    const yy=top+p.button('sailor-'+f,a.name,x,top,width,115)
    tablet(p,x,yy,width,115,on?'#197e84':'#164468',ink,on?gold:'#76abbf',on)
    p.sprite(a.index,x+width/2,yy+80,Math.min(70,width*.84))
    p.text(a.name,x+width/2,yy+95,15,paper,'center',width-6)
    if(on)p.icon('check',x+15,yy+16,17,gold)
  })
  p.pill('cancelPick','返回',l,y+449,w,50)
}
export function partnersView(p:Paint,u:Frame,w:number,h:number){
  const c=w/2,y=(h-524)/2,b=Math.min(420,w-46),l=c-b/2,a=u.pairLab!,v=u.model.homeward
  const current=equipped(v),on=samePair(current,a.pair)
  const memory=a.record??v.training?.pages[keyOf(a.pair)]?.memory
  const shot=a.memory&&memory&&lastCast(memory.i,{...memory.run,log:memory.run.log.slice(0,board(memory.i,memory.run)!.paired!*3)})
  const pair=shot?shot.before.pair!:a.pair,accent=shade(pair)
  p.heading=a.record?'本场接力':shot?'首胜留影':'搭档试招'
  panel(p,l-15,y,b+30,524)
  if(a.picking)return picker(p,u,l,y,b)
  const field=source(7,0,33,v.wild?.active,pair)
  const before=shot?shot.before:a.first===undefined?field:fire(field,pair.lead,a.first,0)
  const j=shot?shot.j:a.second
  const actor=before.step?pair.mate:pair.lead
  const hit=j===undefined?undefined:forecast(before,actor,j,0)
  const result=j===undefined?before:fire(before,actor,j,0)
  const solo=j===undefined?undefined:forecast({...before,pair:undefined},actor,j,0)
  const saved=hit&&solo?hit.hearts-solo.hearts:0
  const added=hit&&solo?hit.total-solo.total:0
  const q=u.reduced?1:clamp((Date.now()-(u.demoAt??0))/550,0,1)
  const half=(b-8)/2,gap=(b+8)/4
  p.text(p.heading,c,y+29,19,gold)
  if(!shot&&memory)p.pill('pairPhoto','首胜',l,y+6,68,44,false,14)
  if(!shot&&(a.first!==undefined||a.second!==undefined))p.pill('pairReset','重试',l+b-68,y+6,68,44,false,14)
  for(const [k,n] of [pair.lead,pair.mate].entries()){
    const x=c+(k?gap:-gap),hero=pet(u,n),title=k?'接力':'先手',hot=n===actor
    const yy=y+58+(shot?0:p.button(k?'partner-mate':'partner-lead',title+'，换下'+hero.name,x-half/2,y+58,half,78))
    tablet(p,x-half/2,yy,half,78,hot?'#277d87':'#154664','#0a243e',hot?accent:'#609bbc',hot)
    const px=x-half*.21
    glow(p,px,yy+40,34,accent,hot?.62:.21)
    p.sprite(hero.index,px,yy+68,60)
    p.text(title,x+half*.22,yy+22,14,hot?accent:paper)
    p.text(hero.name,x+half*.22,yy+51,14,paper,'center',half*.47)
    if(!shot)p.icon('swap',x-half*.39,yy+13,14,mint)
  }
  p.circle(c,y+96,14,ink,accent)
  p.icon('go',c+Math.sin(p.time*5)*2,y+96,18,accent)
  if(!shot&&a.first!==undefined&&q<1)stream(p,c-gap,y+79,c+gap,y+79,q,24,accent,3)
  for(const [i,id] of ['brave','kind','guard','chase'].entries()){
    const focus=i<2?pair.mood===id:pair.path===id,x=l+(i%2)*(half+8)
    const label=['勇敢','贴心','护航','追浪'][i],top=y+145+Math.floor(i/2)*52
    const yy=top+(shot?0:p.button((i<2?'mood-':'style-')+id,label,x,top,half,46))
    tablet(p,x,yy,half,46,focus?'#276e76':'#163959',ink,focus?accent:'#45687e',focus)
    if(i===2)artPart(p,'shield',x+23,yy+23,20,24)
    else p.icon(['sword','heart','','go'][i],x+23,yy+23,22,i===1?'#ffa2ae':i===0?gold:mint)
    p.text(label,x+half*.53,yy+23,16,focus?paper:'#adbfd6')
    if(focus)p.icon('check',x+half-18,yy+23,17,accent)
    else if(i<2&&v.training?.pages[keyOf({mate:pair.mate,mood:id as Mood})])p.star(x+half-18,yy+23,6,gold)
  }
  const top=y+252,hot=surge(before),step=before.step>0,used=hit?.tandem
  p.box(l,top,b,190,16,p.grad(top,190,'#103055','#1a7288','#0f3d62'),'#68aec2')
  for(let n=0;n<3;n++)p.icon('heart',l+19+n*18,top+21,16,n<result.hearts?'#ff9baa':'#082337')
  if(saved>0){
    glow(p,l+61,top+21,24,mint,.4)
    artPart(p,'shield',l+78,top+21,15,19)
  }
  if(before.friend)portrait(p,before.friend,l+b-25,top+23,36,p.time)
  const move=pairName(pair)
  const suffix=({撞浪:' 浪头最多＋2',破晶:' 本路最多＋3',护心:' 挡浪或补心',双响:' 另两路各＋1'})[move]
  p.text(move+(hit?'':suffix),c,top+22,hit?17:15,used||!hit?accent:'#b6d5e2','center',b-139)
  if(used)p.icon('check',c+29,top+22,16,accent)
  else if(hit)p.icon('reset',c+29,top+22,14,paper)
  for(let k=0;k<3;k++){
    const x=l+b*(k+.5)/3,cy=top+93,active=before.left[k]>0
    const dmg=hit?.damage[k]??0,remaining=before.left[k]-dmg
    if(!shot&&active){
      const next=forecast(before,actor,k,0)
      p.button('tryPair-'+(step?1:0)+'-'+k,pet(u,actor).name+'，'+next.label,x-b/6+3,top+42,b/3-6,111)
    }
    if(k===hot)breaker(p,x,cy-6,32,p.time)
    if(active){
      glow(p,x,cy,36,dmg?accent:'#73d3ff',.48)
      if(remaining||q<.72)crystal(p,x,cy,23,affinity(before,k))
      else p.icon('check',x,cy,32,mint)
    }
    if(dmg){
      if(q<1){
        stream(p,c+gap,top+19,x,cy,q,32,accent,4)
        if(q>.45)flare(p,x,cy,29,accent)
      }
      p.text(before.left[k]+'−'+dmg+'＝'+remaining,x,cy-35-4*q,16,gold,'center',b/3-9)
    }else if(k===hot&&used&&move==='护心')artPart(p,'shield',x,cy-29,25,29)
    const extra=dmg-(solo?.damage[k]??0)
    for(let n=0;n<before.left[k];n++){
      const px=x+(n-(before.left[k]-1)/2)*10
      if(n>=remaining&&n<remaining+extra){
        glow(p,px,cy+35,10,accent,.67)
        p.star(px,cy+35,5,accent)
      }else p.circle(px,cy+35,3.7,n<remaining?paper:'#092944','#afe2f2',1)
    }
    if(j===undefined&&k===hot)finger(p,x+13,cy+10,p.time)
  }
  const yy=top+163
  if(shot)p.text(havens[before.i]+' · 第'+(before.step+1)+'手',c,yy,16,gold)
  else{
    if(hit){
      const left=added>0||saved>0
      p.sprite(pet(u,actor).index,c-(left?86:52),yy+18,39)
      p.icon('sword',c-(left?54:16),yy,17,paper)
      if(added>0){
        p.text(String(solo!.total),c-32,yy,17,paper)
        p.text('+ '+added,c-4,yy,17,accent)
        p.text('= '+hit.total,c+34,yy,17,paper)
      }else{
        p.text('×'+hit.total,c+(left?-31:6),yy,17,paper)
        if(saved>0){
          if(solo?.hurt)artPart(p,'shield',c+6,yy,20,23)
          if(hit.heal&&!solo?.heal){
            p.icon('heart',c+38,yy,17,'#ffa2ae')
            p.text('+',c+24,yy,16,mint)
          }
        }
      }
      if(hit.hurt){
        p.icon('heart',c+72,yy,18,'#ffa2ae')
        p.text('−1',c+95,yy,15,'#ffbdc2')
      }else if(!saved){
        if(hit.heal)p.icon('heart',c+72,yy,18,'#ffa2ae')
        else artPart(p,'shield',c+72,yy,20,23)
      }
    }else{
      p.sprite(pet(u,actor).index,c-50,yy+18,39)
      p.text(step?'接力':'先手',c+10,yy,16,paper)
      p.icon('play',c+53,yy,18,gold)
    }
  }
  if(shot){p.pill(a.record?'back':'pairPhoto',a.record?'返回战果':'回到试招',l,y+454,b,52,true);return}
  const width=on?half:b*.32
  p.pill('back','返回',l,y+454,width,52)
  p.pill(on?'pairRest':'pairSave',on?'搭档休息':'一起上船',l+width+8,y+454,b-width-8,52,!on)
  if(on)p.icon('check',c+48,y+29,17,mint)
}
