import {scoreboard,stormWeek,alias,matchView,period,playWeek,validateOrder,type Run} from '../domain/contest.ts'
import type {Order,Weekly,WeeklyClient} from './week.ts'

type Entry={profile:string;best:number;run?:Run}
type Board={week:string;players:Entry[];history?:{week:string;scores:number[]}[]}

// As with the SQLite service, the caller owns a private copy until commit.
export function updateBoard(previous:Board|undefined,profile:string,body:Order,now:number,
  fresh:()=>string,draw:(n:number)=>number){
  validateOrder(body)
  const week=period(now)
  if(previous&&previous.week>week)throw Error('CLOCK')
  const board:Board=previous?.week===week?previous:{week,players:[]}
  if(previous&&previous.week!==week){
    board.history=[{week:previous.week,scores:previous.players.map(p=>p.best)},...previous.history??[]]
      .filter(h=>Date.parse(week)-Date.parse(h.week)<=8*604800000).slice(0,8)
  }
  const players=board.players
  let pos=players.findIndex(p=>p.profile===profile)
  if(pos<0){
    if(body.op!=='open')throw Error('STALE')
    pos=players.push({profile,best:0})-1
  }
  const player=players[pos]
  const run=playWeek(player.run,body,fresh,draw,stormWeek(week),player.best)
  player.run=run
  const best=player.best=Math.max(player.best,run?.score??0)
  const scores=players.map((p,i)=>({alias:alias(i+1),score:p.best,rank:0}))
    .filter(p=>p.score>0).sort((a,b)=>b.score-a.score)
  scores.forEach((s,i)=>{s.rank=i&&s.score===scores[i-1].score?scores[i-1].rank:i+1})
  const view:Weekly={period:week,alias:alias(pos+1),best,rank:best?scores.findIndex(s=>s.score===best)+1:0,rows:scores.slice(0,30)}
  if(run)view.match=matchView(run)
  return {board,view}
}

// One read/write transaction covers both players and the full round, even across tabs.
export const scopedWeek=(space='',allowed=()=>true):WeeklyClient=>(profile,body)=>new Promise((resolve,reject)=>{
  const open=indexedDB.open('mist-beacon-bridge-week-v1'+space,1)
  let blocked=false
  open.onupgradeneeded=()=>open.result.createObjectStore('board')
  open.onerror=()=>reject(open.error)
  open.onblocked=()=>{blocked=true;reject(Error('BLOCKED'))}
  open.onsuccess=()=>{
    const db=open.result
    if(blocked){db.close();return}
    try{
      const tx=db.transaction('board','readwrite')
      const store=tx.objectStore('board'),read=store.get(scoreboard)
      let result:Weekly
      tx.onabort=()=>reject(tx.error??Error('SAVE_FAILED'))
      tx.oncomplete=()=>resolve(result)
      read.onsuccess=()=>{
        try{
          if(!allowed())throw Error('STALE_WRITER')
          const {board,view}=updateBoard(read.result,profile,body,Date.now(),
            ()=>crypto.getRandomValues(new Uint32Array(4)).join('-'),n=>Math.floor(Math.random()*n))
          store.put(board,scoreboard)
          result=view
        }catch(e){tx.abort();reject(e)}
      }
    }catch(e){reject(e)}
    finally{db.close()}
  }
})
export const pageWeek=scopedWeek()
