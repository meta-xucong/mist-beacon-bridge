import {relayOptions} from '../src/ui/portGuide.ts'
import {source,fire,goal,surge,pearlAt,gearFor,stars,codeOf} from '../src/domain/homeward.ts'

// Test-only bounded search. It has no access to the command writer or the UI.
export function planStars(i,aid,roster,limit=goal(i),lead,edition=24){
  const dead=new Set()
  function visit(s){
    if(s.end)return stars(s)===3?[]:null
    const open=s.left.filter(Boolean).length
    if(s.step>=limit||s.pearls===0&&i>=5&&open===1&&(s.wave||i!==10))return null
    const key=[s.left,s.step,s.hearts,s.pearls,s.wave,s.turn,+s.ward,+s.spent,s.previous,s.last,+s.freed].join('/')
    if(dead.has(key))return null
    const candidates=[]
    const crew=roster.map(codeOf),actor=s.previous>=0?s.previous:lead
    const assists=new Map()
    for(const j of new Set([pearlAt(s),surge(s),0,1,2])){
      if(!s.left[j])continue
      for(const pet of roster)for(const relic of s.spent?[0]:[0,...gearFor(i)]){
        const f=codeOf(pet),next=fire(s,f,j,relic)
        if(!next.hearts)continue
        const rank=next.pearls*8+next.hearts*4+Number(next.ward)+next.wave*24
          -next.left.reduce((a,b)=>a+b,0)-Number(next.spent)*.75
        let cost=0
        if(lead!==undefined&&f!==actor){
          if(!assists.has(relic))assists.set(relic,relayOptions(s,actor,relic,crew))
          if(!assists.get(relic).some(m=>m.j===j&&m.f===f))cost=1
        }
        candidates.push({move:{j,f,relic},next,rank:rank-1.15*cost-(f===actor||lead===undefined?0:.13)})
      }
    }
    for(const {move,next} of candidates.sort((a,b)=>b.rank-a.rank)){
      const rest=visit(next)
      if(rest)return [move,...rest]
    }
    dead.add(key)
    return null
  }
  return visit(source(i,aid,edition))
}
