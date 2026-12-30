import {type Frame} from './model.ts'
import {spread,type Paint,ink,mint,paper,gold,white} from './paint.ts'
import {artPart,medallion,panel,tablet} from './atelier.ts'
import {glow,flare,celebration,unit,ease} from './shine.ts'
import {breaker} from './weather.ts'
import {paddle,finger} from './pictures.ts'
import {crestWave} from './rigging.ts'
import {badge,souvenir,weasel} from './leafFriend.ts'
import {betweenRaces,available,chapters,charms,goldGoal,routes,stages,trail} from '../domain/cove.ts'

const sky='#112e4b'
export function cove(p:Paint,u:Frame,w:number,h:number){
  const m=u.model,v=m.cove,t=p.time,idx=Number(u.focus),r1=m.earned.includes('R1')
  const {width:W,gap,side}=spread(w,h,492),x=(w-W-gap)/2,c=w/2,l=x+17,b=W-34,Y=(h-(side?338:516))/2
  const name=({charms:'船尾挂饰',courses:routes[idx],cove:'船尾的灯',postcard:chapters[idx]?.name,races:'选船试航',river:routes[idx]} as Record<string,string>)[u.panel]
  if(!name)return false
  panel(p,x,Y,W+gap,side?338:516)
  p.heading=name
  const ctx=p.c
  const caption=(s:string,y:number,col=paper,n=17)=>p.text(s,c,Y+y,n,col,'center',b)
  caption(name,34,gold,22)
  const bx=x+gap+W-34,by=Y+34+p.button('close','返回',bx-24,Y+10,48,48)
  medallion(p,bx,by,18,false);p.icon('exit',bx,by,20)
  const btn=(id:string,label:string,hot=true)=>p.pill(id,label,l,Y+444,b,52,hot,18)
  const friend=v.stories[0]==='123'
  const phase=u.fx?.type==='cove'&&!u.reduced?unit((Date.now()-u.fx.start)/630):1
  if(u.panel==='charms'){
    // Trying a pendant only changes the preview. The check stays on the saved choice.
    const chosen=u.tab,equipped=v.wear===chosen,owned=v.runs[chosen]?.records.length
    const y=Y+200+3*Math.sin(t*2)
    ctx.save()
    ctx.beginPath();ctx.rect(l,Y+69,b,184);ctx.clip()
    p.box(l,Y+69,b,184,14,p.grad(Y+69,184,'#133858','#226583','#061c38'))
    glow(p,c,y-32,125,'#84ddff',.55)
    for(const d of [-1,0,1])crestWave(p,c+d*76,y+26,85,t+d)
    artPart(p,'boat',c+20,y-36,165)
    if(owned){
      const X=c-47+Math.sin(t*2)*3
      p.line([c-38,y-47,X,y-12],gold,3)
      badge(p,chosen,X,y-6,53,t)
    }
    ctx.restore()
    caption(charms[chosen],278,gold,21)
    for(let k=0;k<3;k++){
      const r=v.runs[k],on=chosen===k,locked=!r.records.length,sz=(b-16)/3
      const xx=l+(sz+8)*k,yy=Y+310+p.button('charm-'+k,charms[k],xx,Y+310,sz,100,locked)
      tablet(p,xx,yy,sz,100,on?'#248993':'#18415f',ink,on?gold:sky,on)
      const cx=xx+sz/2
      if(locked)p.icon('lock',cx,yy+38,28,'#9dbccd')
      else badge(p,k,cx,yy+38,44,t)
      if(v.wear===k){p.circle(xx+sz-14,yy+14,12,'#0a625d',mint);p.icon('check',xx+sz-14,yy+14,14,mint)}
      p.text(charms[k],cx,yy+79,14,locked?'#9dbccd':paper,'center',sz-6)
    }
    p.pill('back','返回',l,Y+444,b*.36,52,false,16)
    p.pill('fasten',equipped?'取下':'挂上',l+b*.36+8,Y+444,b*.64-8,52,!equipped,19,!owned)
    return true
  }
  if(u.panel==='courses'){
    const r=v.runs[idx],bw=(b-10)/2
    for(let j=0;j<6;j++){
      const xx=l+(j%2)*(bw+10),top=Y+72+Math.floor(j/2)*119
      const path=r.records[j],locked=j>r.records.length,goal=goldGoal(idx,j)
      const yy=top+p.button('course-'+j,'第 '+(j+1)+' 条河',xx,top,bw,109,locked)
      const state=path?trail(idx,j,path):undefined
      const trophy=state?.strokes===goal,lamp=trophy?gold:mint
      tablet(p,xx,yy,bw,109,locked?sky:'#215d75',ink,locked?sky:trophy?gold:mint,false)
      const mid=xx+bw*.5
      p.text(''+(j+1),xx+21,yy+22,20,locked?'#7194ae':paper)
      if(locked)p.icon('lock',mid,yy+55,27,'#92aec4')
      else{
        if(path)p.star(mid,yy+32,18,lamp)
        else artPart(p,'boat',mid,yy+33,47)
        p.text((state?state.strokes+' / ':'')+goal+' 桨',mid,yy+77,17,lamp)
      }
    }
    btn('back','返回',false)
    return true
  }
  if(u.panel==='cove'||u.panel==='races'){
    const list=u.panel==='cove',size=list?77:102
    const nextChapter=list?v.stories.findIndex((s,i)=>m.total>=(i+1)*6&&s.length<3):-1
    if(list)artPart(p,'lamp',l+24,Y+35,28,43)
    for(let i=0;i<(list?4:3);i++){
      const cg=chapters[i],done=list?v.stories[i].length===3:!!v.runs[i].records.length
      const ok=list?m.total>=(i+1)*6:available(v,i,r1)
      const link=!list&&!ok&&i===2&&friend
      const label=list?cg.name:routes[i],id=list?'card-'+i:link?'findR1':'river-'+i
      const pick=!list&&done&&betweenRaces(i,v.runs[i])
      const l=x+17+(side&&i>=2?gap:0)
      const yy=Y+65+size*(side?i%2:i),yy2=yy+p.button(id,link?'先去护住末班渡船':label,l,yy,pick?b-68:b,size-6,!ok&&!link)
      tablet(p,l,yy2,b,size-6,ok?done?'#1c7269':'#245f87':sky,'#081c35',done?mint:ok&&(!list||nextChapter===i)?gold:'#4c7180',false)
      const mid=yy2+(size-6)/2
      if(list&&i===nextChapter){artPart(p,'leaf',l+b-25,mid+10,38,19);p.icon('go',l+b-25,mid-7,17,gold)}
      if(list){
        if(i===0)weasel(p,l+38,mid+3,62,t,friend)
        else souvenir(p,cg.icons[0],l+37,mid,43,t)
      }else if(i===2)badge(p,2,l+37,mid,43,t)
      else artPart(p,i?'chest':'boat',l+37,mid,46)
      p.text(label,l+75,mid-12,17,ok?white:'#b3d2e3','left',b-112)
      if(!ok||done||!list){
        const r=v.runs[i]
        const note=!ok?link?'去救援站  ›':list?'点亮第 '+(i+1)+' 岛灯塔':'先找折叶鼬':list?'回看 · '+(i===3&&!friend?'归航留影':cg.title):
          charms[i]+'  ›'
        if(done&&!list){
          for(let j=0;j<6;j++){
            const path=r.records[j],xx=l+81+j*Math.min(21,(b-166)/5),trophy=path&&trail(i,j,path).strokes===goldGoal(i,j)
            if(path)p.star(xx,mid+14,9,trophy?gold:mint)
            else p.circle(xx,mid+14,5,ink,'#81acbd',1.5)
          }
          if(v.wear===i)p.icon('check',l+54,mid+22,19,gold)
        }else if(!list&&ok){
          badge(p,i,l+88,mid+13,24,t)
          p.text(note,l+107,mid+13,15,gold,'left',b-134)
        }else p.text(note,l+75,mid+13,15,done?mint:paper,'left',b-113)
      }else cg.icons.forEach((k,j)=>{
        const xx=l+86+j*31
        if(j<v.stories[i].length)p.icon('check',xx,mid+14,14,mint)
        else souvenir(p,k,xx,mid+14,18)
      })
      if(pick)p.pill('courses-'+i,'选图',l+b-67,mid-28,60,56,false,15)
      else if(i!==nextChapter)p.icon(ok||link?'go':'lock',l+b-22,mid,19,ok||link?gold:paper)
    }
    if(list){
      const Y=(h-(side?338:516))/2-(side?148:0)
      if(friend)p.pill('go-races','选船试航  ›',c-b/2,Y+(side?390:444),b,52,false,18)
      else if(nextChapter>=0){
        crestWave(p,c,Y+433,104,t)
        const d=p.button('visitLeaf-'+nextChapter,'接住叶船',c-76,Y+382,152,92)
        artPart(p,'leaf',c,Y+434+d,114,51)
        weasel(p,c,Y+417+d,65,t,false)
      }
    }else{
      if(v.runs.some(r=>r.records.length)){
        p.pill('go-charms',v.wear===undefined?'船尾挂饰':'船尾  ·  '+charms[v.wear],l,Y+377,b,52,true,17)
        badge(p,v.wear??v.runs.findIndex(r=>r.records.length),l+30,Y+403,30,t)
      }else{
        badge(p,0,c-72,Y+399,39,t)
        p.text('到港得'+charms[0],c+23,Y+399,17,gold)
      }
      if(m.goldFleet&&!m.suspended&&m.screen==='map'){
        p.pill('back','奇遇',l,Y+444,b*.32,52,false,16)
        p.pill('goldTides','六重潮汐  ›',l+b*.32+8,Y+444,b*.68-8,52,true,17)
      }else btn('back','回到奇遇',false)
    }
    return true
  }
  if(u.panel==='postcard'){
    const a=chapters[idx],n=u.tab?u.tab-1:v.stories[idx].length,done=n===3
    const photo=done&&idx===3,mid=Y+211,kk=phase<1?Math.sin(phase*Math.PI):0
    ctx.save();ctx.beginPath();ctx.rect(l,Y+69,b,245);ctx.clip()
    if(!idx)p.c.drawImage(p.images.lagoon,l,Y+69,b,245)
    else p.crop(p.images.oceans,2+(idx-1)%2*768,2+Math.floor((idx-1)/2)*512,764,508,l,Y+69,b,245)
    p.box(l,Y+69,b,245,0,p.grad(Y+69,245,'#0d113888','#28195140','#0c3759df'))
    for(let i=0;i<13;i++)flare(p,l+b*((i*.186+t*.013)%1),Y+95+185*((.69*i+t*.078)%1),2+2*Math.sin(i+t),paper)
    glow(p,c,mid,125,idx===2?'#ff9053':mint,.48)
    if(!idx){
      crestWave(p,c,mid+64,90,t)
      const lift=done?24+30*kk:n>0?8:0
      weasel(p,c,mid+3-lift,done?168:122,t,done)
      artPart(p,'leaf',c,mid+62-lift,147,53)
      if(n===1){
        for(const d of [-1,1]){
          p.line([l+(d===1?b:0),mid+19,c,mid+48],ink,10)
          p.line([l+(d===1?b:0),mid+19,c,mid+48],'#dd9f58',5)
        }
        artPart(p,'ring',c,mid+48,45)
      }
      if(n===2)souvenir(p,'paw',c+65,mid,42)
    }else if(idx===1){
      artPart(p,'moon',c-62,mid-70,68)
      if(n>0)souvenir(p,'mirror',c-26,mid+17,55)
      if(n>1)p.line([c-55,mid-55,c-26,mid+17,c+59,mid-29],paper,4)
      artPart(p,'boat',c+57-(done?39*ease(phase):0),mid+27+Math.sin(t*3)*3,111)
      if(done)artPart(p,'bell',c+59,mid-33,44)
    }else if(idx===2){
      p.sprite(31,c+47,mid+74,145)
      if(n>1)artPart(p,'flame',c-45,mid+51,46,58)
      souvenir(p,'pot',c-48,mid,109)
      if(n===1)souvenir(p,'bubble',c-47,mid-9,25)
      if(done)for(let k=0;k<4;k++)p.circle(c-37+8*k,mid-51-17*((t+k*.31)%1),5,'#ffecca9c')
    }else{
      for(let j=0;j<4;j++){
        const X=c+(j-1.5)*48,yy=mid-85+Math.abs(j-1.5)*10
        if(n>0){artPart(p,'star',X,yy,27);if(j)p.line([X-35,yy,X-15,yy],paper)}
        else p.circle(X,yy,7,sky,paper)
      }
      artPart(p,'boat',c,mid+12,138)
      if(n>1)artPart(p,'lamp',c-52,mid,34)
      if(photo){
        const x=friend?c+50:c+12
        p.sprite(m.squad[0].index,x,mid+71,117)
        if(friend)weasel(p,c-39,mid+40,100,t,true)
        if(v.stories[1]==='123')souvenir(p,'moon',c+78,mid-28,34,t)
        if(v.stories[2]==='123')souvenir(p,'pot',c-82,mid+63,34,t)
      }
    }
    if(done)celebration(p,b+2*l,Y+314,phase,gold)
    ctx.restore()
    p.box(l,Y+69,b,245,14,'transparent',done?gold:'#6fc9cd',2)
    if(done){
      caption(photo&&!friend?'归航留影':!idx?'折叶鼬 · 叶船同行':a.title,349,gold,23);caption(a.line,395,paper,16)
      p.pill('relive','回看',l,Y+444,83,52,false,16)
      p.pill(!idx?'go-races':'back',!idx?'和折叶鼬试航  ›':'收好纪念  ›',l+91,Y+444,b-91,52,true,16)
    }else{
      const symbol=a.icons[n],sw=(b+12)/3
      // Tap the object in the painting or use its matching tile.
      const [dx,dy]=[
        [[0,62],[0,48],[65,0]], [[-62,-70],[-26,17],[59,-29]],
        [[-48,0],[-45,49],[-48,0]], [[-24,-80],[-52,0],[0,7]]
      ][idx][n]
      const tx=c+dx,ty=mid+dy
      p.button('scene-'+symbol,a.verbs[n],tx-46,ty-40,92,80)
      p.circle(tx,ty,32+2*Math.sin(t*4),'transparent',gold,2)
      if(idx===2&&n<2||idx===1&&n>0||idx===3){
        p.circle(tx,ty,26,ink,gold,1.5)
        souvenir(p,symbol,tx,ty,38,t)
      }
      finger(p,tx+20,ty+17,t)
      caption(a.verbs[n],344,gold,20)
      for(let j=0;j<3;j++){
        const k=(j+idx+1)%3,name=a.icons[k],lx=l+sw*j
        const off=k<n,yy=Y+373+p.button('find-'+name,a.verbs[k],lx,Y+373,sw-12,112,off)
        const hot=name===symbol,wrong=u.missed===name&&Date.now()-(u.lastMiss??0)<440
        tablet(p,lx,yy,sw-12,112,hot?'#2f877c':'#1c416c','#09243b',wrong?'#ff956e':hot?gold:'#538b9f',hot)
        const cx=lx+(sw-12)/2
        if(off)p.icon('check',cx,yy+55,37,mint)
        else {
          souvenir(p,name,cx,yy+41,49,t)
          p.text(a.verbs[k],cx,yy+89,15,paper,'center',sw-17)
          if(hot&&u.missed)finger(p,cx+11,yy+48,t)
        }
      }
    }
    return true
  }
  const r=v.runs[idx],z=trail(idx,r.lap,r.path),n=r.path.length,end=z.end||!z.hp
  const X=(j:number)=>l+b*(j+.5)/3,sy=(j:number)=>Y+363-45*j
  const course=r.lap%6,record=r.records[course],best=record?trail(idx,course,record):undefined
  const goal=goldGoal(idx,course),was=r.previous?trail(idx,course,r.previous):undefined
  p.star(l+8,Y+35,10,gold)
  p.text(String(goal),l+24,Y+35,16,paper,'left')
  for(let j=0;j<3;j++){
    const x=l+10+j*21
    if(!idx&&j===0)p.box(l-2,Y+63,46,28,13,'#602f46',gold)
    p.icon('heart',x,Y+77,18,j<z.hp?'#ff9086':'#406078')
  }
  paddle(p,l+b-40,Y+77,true,.74)
  p.text(String(z.strokes),l+b-8,Y+77,16,white,'right')
  if(idx){
    for(let j=0;j<3;j++){
      p.circle(c+(j-1)*33,Y+77,14,j<z.load?'#146f79':ink,j<z.load?gold:'#39678e')
      ctx.save();ctx.globalAlpha=j<z.load?1:.35
      artPart(p,idx===1?'chest':'star',c+(j-1)*33,Y+77,21);ctx.restore()
    }
  }else caption(stages[0],76,mint,16)
  p.box(l,Y+103,b,285,14,p.grad(Y+103,285,'#174476','#097884','#0b3548'),'#74d1dc')
  for(let j=1;j<3;j++)p.line([l+j*b/3,Y+111,l+j*b/3,Y+380],'#89e8fd3b')
  z.grid.forEach((row,j)=>{
    const y=sy(j)
    if(j===n&&!end)glow(p,c,y,b*.31,'#26cbea',.15)
    ;[...row].forEach((tile,k)=>{
      const x=X(k)
      if(j===n&&!end){
        const cost=trail(idx,r.lap,r.path+k).strokes-z.strokes
        if(!u.tab)p.button('tile-'+n+'-'+k,['左','中','右'][k]+'，'+cost+' 桨',x-b/6+2,y-24,b/3-4,48)
        p.box(x-b/6+3,y-21,b/3-6,42,10,tile==='~'?'#71333d':'#094965',tile==='~'?'#ff9870':gold,2)
        for(const side of [-1,1])p.circle(x+side*(b/6-12),y,2.4,tile==='~'?'#ff9870':gold)
      }
      if(j<n&&k===+r.path[j]&&!end){
        p.line([X(j?+r.path[j-1]:1),j?sy(j-1):Y+385,x,y],mint,3)
        p.circle(x,y,4,mint,ink)
      }
      if(record&&!end&&j>=n&&k===+record[j]){
        const from=j?+record[j-1]:1
        ctx.save();ctx.setLineDash([3,6])
        p.line([X(from),j?sy(j-1):Y+383,x,y],'#ffe8a886',2)
        ctx.restore();p.star(x+25,y-9,6,gold)
      }
      ctx.save();if(j<n)ctx.globalAlpha*=.34
      if(tile==='*')artPart(p,idx===1?'chest':'star',x,y,29)
      else if(tile==='~')breaker(p,x,y,19,t)
      else if(tile==='>'){
        for(const dy of [-4,4])p.line([x-10,y+dy+4,x,y+dy-4,x+10,y+dy+4],mint,3)
      }
      else if(tile==='^')p.icon('heart',x,y,24,'#ff9495')
      else crestWave(p,x,y,26,t)
      ctx.restore()
    })
  })
  const q=phase<1&&n?ease(unit(phase*1.8)):1,ox=X(n>1?+r.path[n-2]:1),px=ox+(X(z.col)-ox)*q,py=sy(n-1)+45*(1-q)-3
  if(!end){
    if(idx===2)p.icon('ship',px,py,37,paper)
    else{
      if(!idx){
        p.line([px-11,py+8,px-27,py+20,px-32,py+20],gold,2)
        artPart(p,'boat',px-35,py+16,21)
      }
      artPart(p,'boat',px,py,40)
    }
    if(n&&phase<1){
      const delta=z.hp-trail(idx,r.lap,r.path.slice(0,-1)).hp
      const x=px+24
      if(delta)p.text(delta<0?'−1':'+1',x,py-12*phase,18,delta<0?'#ff9676':mint)
      if(z.grid[n-1][z.col]==='*')flare(p,x,py-18*phase,9*(1-phase),gold)
    }
  }
  if(u.tab){
    p.box(l+4,Y+200,b-8,163,15,'#062237f5',gold,2)
    p.icon('reset',c,Y+240,40,gold)
    caption('重新出发？',291,gold,21)
    caption('已划 '+n+' / 6 段',330,mint)
    p.pill('restartRiver','重来',l,Y+437,b*.4,55,false,16)
    p.pill('keepRiver','接着划',l+b*.4+8,Y+437,b*.6-8,55,true,17)
    return true
  }
  if(end){
    const win=z.win
    p.box(l+5,Y+146,b-10,208,15,'#04203bf5',win?gold:'#afbddc',2)
    if(win){
      badge(p,idx,c,Y+203,74,t)
      if(z.strokes===goal){
        for(const d of [-1,1])p.star(c+60*d,Y+207,13,gold)
        if(phase<1)celebration(p,w,Y+312,phase,gold)
      }
    }
    else breaker(p,c,Y+203,48,t)
    caption(win?charms[idx]:!z.hp?'小船遇到大浪了':stages[idx],270,gold,21)
    caption(win?(z.strokes===goal?'金星':!was?'首次到港':z.strokes<was.strokes?'新纪录':'已到港')+'   ·   '+z.strokes+' 桨':!z.hp?'绕开大浪':idx?'还差 '+(3-z.load)+(idx===1?' 箱':' 星'):'还差一颗心',309,mint)
    if(best){
      p.pill('sameRoute',best.strokes===goal?'同图再赛':'挑战 '+goal+' 桨',l,Y+373,b,50,false,16)
    }
    const bw=(b-10)/2
    p.pill('resetRoute',best?'下一条河':'再来一次',l,Y+443,bw,52,true,16)
    p.pill(win?'wearRoute':'back',win?v.wear===idx?'取下船饰':'挂上船饰':'返回',l+bw+10,Y+443,bw,52,false,16)
  }else{
    if(n){
      p.icon('reset',l+22,Y+410,22,mint)
      p.button('retryRiver','重新试航',l,Y+386,48,48)
    }
    if(n&&best){
      p.star(c-32,Y+410,7,gold)
      p.text('最佳 '+best.strokes,c+7,Y+410,15,paper)
    }
    if(!n&&best)p.pill('nextCourse','换河',l,Y+386,69,48,false,15)
    p.text((n+1)+'/6',l+b-10,Y+410,16,mint,'right')
    for(let j=0;j<3;j++){
      const to=trail(idx,r.lap,r.path+j),cx=X(j),bw=b/3-6,change=to.hp-z.hp
      const y=Y+441+p.button('lane-'+j,['左','中','右'][j]+'航道，'+(to.strokes-z.strokes)+' 桨',cx-bw/2,Y+441,bw,57)
      tablet(p,cx-bw/2,y,bw,57,change<0?'#9e3f42':'#206886',ink,change<0?'#ff9b74':'#72cadd')
      paddle(p,cx-9,y+16,true,.65)
      p.text(String(to.strokes-z.strokes),cx+10,y+16,16,paper)
      if(change){
        p.icon('heart',cx-12,y+40,16,'#ff827b')
        p.text(change<0?'−1':'+1',cx+9,y+40,14,change<0?'#ffb3ac':mint)
      }else if(to.load>z.load)artPart(p,idx===1?'chest':'star',cx,y+40,20)
      else{
        const dir=Math.sign(j-z.col)
        if(dir)p.icon(dir>0?'go':'back',cx,y+40,20,mint)
        else p.line([cx,y+48,cx,y+31,cx-6,y+38,cx,y+31,cx+6,y+38],mint,2)
      }
    }
  }
  return true
}
