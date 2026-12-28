import {options,pilots} from './v058-pilot.mjs'
import {startTide,grade,trick,pace,sailors} from '../src/domain/tides.ts'

// Diagnostic player only. A bounded search tests whether a board has a
// playable line. None of this search runs in the game or suggests a shot.
export function plan(q,crew=pilots,{goal,kind,finish,gold=true,budget=300}={}){
 const start=startTide(q)
 let left=budget
 function visit(b,log){
   if(b.end){
     if(!b.won||gold&&grade(b)!==3||goal!==undefined&&b.pilots[goal]===-1||
       kind!==undefined&&!trick(kind,b.i,log)||finish!==undefined&&b.previous!==finish)return
     return {q,log,b,grade:grade(b)}
   }
   if(--left<0||kind===0&&b.step>=pace[b.i])return
   const team=kind===2?sailors(log):[]
   const moves=options(b,team.length>1?team:crew).filter(m=>!gold||!m.early)
   const score=m=>Number(m.next.hearts===3)*160+Number(m.got)*(b.hits<2?90:1)+
     Number(!b.relay&&m.next.relay)*24+m.damage.reduce((a,c)=>a+c,0)*6+Number(m.next.ward)*3+
     Number(goal!==undefined&&m.next.pilots[goal]>=0)*60+Number(kind===1&&m.next.won&&m.f===+log[0])*140
   for(const m of moves.sort((a,c)=>score(c)-score(a))){
     const win=visit(m.next,log+m.f+m.j)
     if(win)return win
     if(left<0)break
   }
 }
 return visit(start,'')
}
export const goldRun=(q,crew)=>plan(q,crew)??plan(q,crew,{budget:50000})
