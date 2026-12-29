// Read only. Compare 90 ordered pairs held constant for the entire 81-trip series.
import {readFileSync,writeFileSync} from 'node:fs'
import {pattern,stroke,startTide} from '../src/domain/tides.ts'
import {handoff} from '../src/domain/duet.ts'
import {options} from './v058-pilot.mjs'
const {lines}=JSON.parse(readFileSync('artifacts/v066/policy.json'))
const list=lines.map(r=>pattern(r.lap-1,r.win.map((log,n)=>({q:r.q[n],log,v:60}))).lights)
const choices=[]
for(let a=0;a<10;a++)for(let b=0;b<10;b++)if(a!==b)choices.push([a,b])
function tryPair(pair,strategy){
  let runs=0,pass=0,finish=0
  for(const lights of list){
    let clear=0
    for(const {q,goal} of lights){
      let board=startTide(q),log=''
      while(!board.end){
        const n=board.step,f=pair[strategy===0?n%2:Number(n===1)]
        let j=board.flow.start
        if(strategy&&n===1){
          const side=board.left.findIndex((v,k)=>v&&k!==j)
          if(side>=0)j=side
        }else if(strategy===2&&n>1&&board.pilots[goal]<0){
          const option=options(board,[f]).find(m=>m.next.pilots[goal]>=0&&m.hearts>=0)
          if(option)j=option.j
        }
        log+=String(f)+j
        board=stroke(board,f,j).next
      }
      if(board.won&&board.pilots[goal]>=0){
        finish++
        if(handoff(q,log))clear++
      }
    }
    pass+=clear
    if(clear===3)runs++
  }
  return {pair,runs,pass,finish}
}
const scores=[]
for(const id of [0,1,2]){
 const rows=choices.map(pair=>tryPair(pair,id)).sort((a,b)=>b.runs-a.runs||b.pass-a.pass)
 console.log(JSON.stringify({method:id,pairs:rows.length,best:rows[0],median:(rows[44].runs+rows[45].runs)/2,last:rows.at(-1)}))
 scores.push(rows)
}
writeFileSync('artifacts/v066/pairs.json',JSON.stringify(scores))
