import {at,storyFrom} from './v076-crew.mjs'
import {normal,use,beats,clearObject,readArg} from './v076-fixtures.mjs'
import {watch} from '../src/domain/pennants.ts'
import {planFor,best} from './v076-plans.mjs'
import {ownedSky,target} from '../src/domain/voyageStars.ts'
import {traceRing,spent,ringView,fullColour} from '../src/domain/starRing.ts'
import {ringOffer} from '../src/domain/starBow.ts'
import assert from 'node:assert/strict'

export function solution(t,line='',skip=false){
 const prev=traceRing(t,line)
 if(!skip&&prev.lit.length<line.length)return
 if(line.length===t.size)return line
 for(let i=0;i<6;i++){
   if(spent(line).includes(i>>1))continue
   const k=solution(t,line+i,skip)
   if(k)return k
 }
}
export function toBow(g,gold){
 const f=watch(g.state.activity)
 for(const pair of beats(g.state.activity,gold))use(g,...pair)
 g.act('switch',{family:f.back})
 g.act('attack',readArg(g.state.activity))
 clearObject(g)
 assert.ok(g.state.activity.volley.held)
 return g
}
export function nextBow(s,choice){
 const node=s.activity.node
 const gold=(choice??best(planFor(s)).key[0])==='2'
 return toBow(normal(node,storyFrom(s).state),gold)
}
export function ringArgs(s,d){
 return {key:d%2?'star':'paw',family:s.activity.party[d>>1],action:3,option:'ring77'}
}
export function runArrow(g,d){
 const node=g.state.activity.node,v=ringOffer(g.state)
 assert.ok(v,'No course at '+node)
 const a=ringView(node,v)
 const code=d??Number(solution(a.track,a.line)[a.line.length])
 const shot=ringArgs(g.state,code)
 const before=g.state
 g.act('shoot',shot)
 g.no('shoot',shot)
 g.reload()
 assert.equal(g.state.growth.shells,before.growth.shells)
 return g.state
}
export function colourPlan(s){
 const node=s.activity.node,goal=target(node,at(s),ownedSky(s.growth.families)),options=[]
 const ids=Object.keys(s.growth.families).filter(id=>id!==goal)
 for(const [i,id] of ids.entries())for(const other of ids.slice(i+1)){
   const party=[goal,id,other]
   for(const b of planFor(s,node,party)){
     const lift=b.after.sky.lights>at(s).sky.lights,colour=lift&&b.via.some(k=>k>1)
     const swaps=party.filter(k=>!s.growth.squad.includes(k)).length
     options.push({...b,party,colour,score:100*Number(colour)+10*Number(!lift)-swaps})
   }
 }
 return options.sort((a,b)=>b.score-a.score)[0]
}
export function lightAll(s,log=()=>{}){
 for(let j=0;!fullColour(at(s))&&j<150;j++){
   const choice=colourPlan(s),node=s.activity.node
   const q=storyFrom(s)
   for(const id of choice.party){
     if(q.state.growth.squad.includes(id))continue
     q.act('exchange',{family:id,key:q.state.growth.squad.find(k=>!choice.party.includes(k)),node,option:'sky76'})
   }
   for(const [i,k] of [...choice.key].entries()){
     const g=toBow(normal(node,i?storyFrom(s).state:q.state),k==='2')
     g.act('shoot',{family:g.state.activity.active,key:'star',action:3})
     s=g.state
   }
   assert.equal(at(s).sky.lights,choice.after.sky.lights)
   log(s)
 }
 assert.ok(fullColour(at(s)))
 return s
}
