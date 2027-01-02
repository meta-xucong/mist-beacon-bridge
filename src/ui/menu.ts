import {type Frame} from './model.ts'
import {type Paint,gold,paper,mint} from './paint.ts'
import {panel,medallion,artPart} from './atelier.ts'
import {gameIcon} from './arcade.ts'

// One action list for both orientations. No disabled destinations on the first map.
export function menu(p:Paint,u:Frame,w:number,h:number){
  const m=u.model,short=h<530,options=u.panel==='settingsMenu',more=u.panel==='hub'
  const leaving=u.panel==='leaveTrial',fresh=u.panel==='lapCheck'
  const grid:string[][]=[]
  if(options){
    if(m.screen==='fight')grid.push(['journal','手帐'])
    grid.push(['sound',u.muted?'声音 关':'声音 开'],['motion',u.reduced?'动效 弱':'动效 开'],['help','怎么玩'])
  }else if(more){
    grid.push(['go-study','练习'],['arcade','小游戏'],['collection','收藏'])
    if(m.total>=6)grid.push(['go-atlas','四岛航线'])
    if(m.area&&m.cleared)grid.push(['manifest','护航记录'])
    if(u.honor)grid.push(['adventureBoard','冒险榜'])
  }else if(leaving||fresh){
    grid.push(['back','取消'],u.cloud&&u.branchError?['account','回首页']:fresh?['startLap','从头开始']:['leaveNow','退出试玩'])
  }else{
    if(m.screen==='fight'&&!m.afterWin){
      grid.push(['harbor','回海图'])
      if(!m.bow?.draft)grid.push(m.phase==='lost'?['again','再试一次']:['restart','重打本关'])
    }else if(m.screen==='map'&&!m.suspended&&m.total)grid.push(['hub','更多活动'])
    grid.push(m.hasLibrary&&['map','story','fight'].includes(m.screen)?['books','家长']:['go-permit','家长'],['settingsMenu','设置'])
  }
  const confirm=fresh||leaving,main=!more&&!options&&!confirm
  const columns=short?(more?Math.ceil(grid.length/2):confirm?2:Math.max(2,grid.length)):more||grid.length===4?2:Math.min(3,grid.length)
  const rows=Math.ceil(grid.length/columns)
  const cell=short?57:more?Math.min(74,Math.floor((h-116)/rows)):60
  const H=confirm?short?225:301:short?main?199:80+cell*rows:(main?224:99)+cell*rows
  const W=Math.min(w-16,short?760:420),x=(w-W)/2,Y=(h-H)/2,B=W-32,L=x+16,c=w/2
  panel(p,x,Y,W,H)
  p.heading=confirm?(fresh?'从头开始？':'退出试玩？'):options?'设置':more?'更多活动':'菜单'
  p.text(p.heading,c,Y+34,22,gold,'center',B-116)
  if(!confirm){
    const cy=Y+33+p.button('close','关闭',x+W-61,Y+9,48,48)
    medallion(p,x+W-37,cy,17,p.hover==='close');p.icon('exit',x+W-37,cy,18)
  }
  if(main){
    p.sprite(m.player.index,L+25,Y+58,44)
    if(u.trial)p.text('不保存',L+52,Y+34,13,mint,'left',B/2-84)
    const y=Y+(short?66:77),d=(B-16)/3
    p.pill('continueGame','继续游戏',L,y,short?d:B,51,true,18)
    const half=short?d:(B-8)/2,xx=short?L+d+8:L,yy=short?y:y+61
    p.pill('newLap','从头开始',xx,yy,half,51,false,16)
    p.pill('account','回首页',xx+half+8,yy,half,51,false,16)
  }else if(confirm){
    const cy=Y+(short?91:125)
    p.sprite(m.player.index,c-80,cy+21,short?62:86)
    p.icon('go',c,cy-10,25,gold)
    if(fresh){
      for(const [i,index] of [2,0,3].entries())p.sprite(index,c+76+(i-1)*29,cy+17,i===1?53:39)
    }
    else p.icon('house',c+76,cy-10,45,mint)
    p.text(u.cloud?u.branchError||'原进度保留  ·  从 1-1 开始':'本次试玩不保存',c,Y+H-96,16,mint,'center',B)
  }
  const stride=(B+8)/columns
  grid.forEach(([id,name],i)=>{
    const y=Y+H-cell*rows-(short?9:16)+Math.floor(i/columns)*cell
    const left=L+i%columns*stride,width=stride-8
    if(id==='arcade'||id==='hub'){
      const dy=p.button(id,name,left,y,width,cell-8)
      const cy=y+(cell-8)/2+dy,cx=left+Math.max(19,width*.21)
      p.box(left,y+dy,width,cell-8,13,p.grad(y,cell,'#266b85','#103449'),p.hover===id?gold:'#6babb7')
      if(id==='arcade')gameIcon(p,cx,cy,27)
      else artPart(p,'beacon',cx,cy,Math.min(37,width*.29))
      p.text(name,left+width*.61,cy,16,paper,'center',width*.66)
    }else p.pill(id,name,left,y,width,cell-8,confirm&&i===0,16)
  })
}
