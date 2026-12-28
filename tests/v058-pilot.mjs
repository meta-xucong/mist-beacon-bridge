import {stroke,startTide,grade,points} from '../src/domain/tides.ts'
export const pilots=Array.from({length:10},(_,i)=>i)
// Greedy policies only use information on the current board, never the seed
// or a future action. An invalid memorised target falls back to the crest.
export function options(b,crew){
  return crew.flatMap(f=>b.left.flatMap((n,j)=>n?[{f,j,...stroke(b,f,j)}]:[]))
}
export function decide(b,crew,guard=false){
  const value=m=>m.hearts*300+Number(m.got)*(b.hits<2?100:1)+Number(!b.relay&&m.next.relay)*24+
    m.damage.reduce((n,x)=>n+x,0)*6+Number(m.next.ward)*2+Number(m.f===b.previous)
  const list=options(b,crew).sort((a,c)=>value(c)-value(a))
  return (guard&&list.find(m=>!m.early&&m.hearts>=0))||list[0]
}
export function solve(q,how='inspect',crew=pilots){
  let b=startTide(q,59),log=''
  while(!b.end){
    const f=crew[0],hot=b.flow.start
    const tap=how==='inspect'?decide(b,crew):how==='surf'?{f,j:hot}:how==='link'?{f:crew[b.step%crew.length],j:b.flow.link>=0?b.flow.link:hot}:
      {f:+(how[b.step*2]??f),j:b.left[+how[b.step*2+1]]?+how[b.step*2+1]:hot}
    log+=String(tap.f)+tap.j
    b=stroke(b,tap.f,tap.j).next
  }
  return {q,log,b,grade:grade(b),points:points(b)}
}
