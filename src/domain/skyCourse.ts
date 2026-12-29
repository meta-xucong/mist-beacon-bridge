import {formation} from './pennants.ts'
import {advanceSail,chartSail,type Sail} from './starSail.ts'
import {advanceFlight,liftStar,type Rig,type Lift} from './voyageStars.ts'

export type Course={node:string;start:Sail;wins:number;party:string[];book:string;rig:Rig}
export type Dots={gain:1|2;mark:number;lift:Lift;used:boolean}
export function chartCourse(c:Course,path:string){
  if(typeof path!=='string'||path.length>3-c.start.path.length||!/^[12]*$/.test(path))return
  let sail=c.start
  const dots:Dots[]=[]
  for(let index=0;index<=path.length;index++){
    if(sail.laps!==c.start.laps)return {sail,dots,choices:[]}
    const board=chartSail(c.node,sail)!
    const f=formation(c.node,c.party,c.wins+index)
    const choices=([1,2] as const).map(gain=>{
      const mark=gain===2?board.gold:board.blue
      return {gain,mark,used:board.filled.includes(mark),lift:liftStar(sail,f,c.rig,gain===2)}
    })
    if(index===path.length)return {sail,dots,choices}
    const step=choices[Number(path[index])-1]
    if(step.used)return
    const after=advanceSail(c.node,sail,step.gain,true)
    after.sky=advanceFlight(c.node,sail,after,c.book,step.lift,true)
    dots.push(step)
    sail=after
  }
}
