import {formation} from '../src/domain/pennants.ts'
import {chartSail,advanceSail,emptySail} from '../src/domain/starSail.ts'
import {liftStar,advanceFlight,ownedSky} from '../src/domain/voyageStars.ts'
import {nativePath} from '../src/domain/relay.ts'

export function modelCrew(team,forms,paths={}){
 return {forms,crew:Object.fromEntries(team.map(id=>[id,paths[id]??nativePath(id)]))}
}
export function plans(node,s,wins,party,rig,book){
 const routes=[]
 function visit(start,key,owners,ways){
   const board=chartSail(node,start),f=formation(node,party,wins+key.length)
   for(const two of [true,false]){
    const gain=two?2:1,next=key+gain
    if(board.filled.includes(two?board.gold:board.blue))continue
    const lift=liftStar(start,f,rig,two),after=advanceSail(node,start,gain,true)
    after.sky=advanceFlight(node,start,after,book,lift,true)
    const via=[...ways,lift.via],heroes=[...owners,lift.hero]
    if(after.laps===s.laps)visit(after,next,heroes,via)
    else routes.push({key:next,heroes,via,after,points:[...next].reduce((n,j)=>n+Number(j),0)})
   }
 }
 visit(s,'',[],[])
 return routes
}
export function best(routes){
 return routes.slice().sort((a,b)=>b.after.sky.lights-a.after.sky.lights||b.after.sky.teams-a.after.sky.teams||b.points-a.points)[0]
}
export function planFor(state,node=state.activity.node,party=state.growth.squad,paths=state.voyage.fieldbook?.paths){
 const r=state.voyage.rivals[node],s=r.race.sail??emptySail(),forms=state.growth.families
 return plans(node,s,r.wins,party,modelCrew(party,forms,paths),ownedSky(forms))
}
