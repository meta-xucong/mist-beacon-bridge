import {watch,matches} from './pennants.ts'
import {firstWatch,nextTrick,opener} from './relay.ts'
import {optionsFor,type Preview} from './actionPreview.ts'
import type {Game} from './model.ts'
import type {Skill} from './content.ts'

type Battle=Game['activity']
export type Opening={id:string;lead:string;skill:Skill;mate:string;reply:Skill;second:boolean;route?:'gold'|'blue';move:Preview;name:string}

// Build routes from the actual team and the move just played. Never draw
// cards or change the battle while looking at a possible first stroke.
export function openings(a:Battle):Opening[]{
  if(!firstWatch(a)||a.phase!=='choose'||a.mission||a.issued||a.volley?.held||
    a.party.length<2||a.roundsDone>1||!a.turns)return []
  const out:Opening[]=[]
  const actors=a.party.filter(f=>!a.swapped||a.active===f)
  const preview=(lead:string)=>optionsFor({...a,active:lead,swapped:a.swapped||a.active!==lead})
  // In a rematch, a shortcut represents the same pair as the route strip.
  // The full skill buttons still let a player leave the route at any point.
  const rival=(a.reef??a.sea)?.rival
  const f=rival?.twin&&rival.race?watch(a):undefined
  const first=a.turns[0]
  if(f&&(!first||matches(f,first))){
    for(const skill of ['light','guard'] as const){
      const lead=f[skill],reply=skill==='light'?'guard':'light',mate=f[reply]
      const second=!!first,id=second?mate:lead,hit=second?reply:skill
      if(first&&first.active!==lead||!actors.includes(id))continue
      const move=preview(id).find(x=>x.skill===hit)
      if(!move?.health||!second&&(move.held||move.locks))continue
      out.push({id:'lead70-'+Number(second)+'-'+id+'-'+hit,lead,skill,mate,reply,second,move,
        route:lead===f.gold?'gold':'blue',name:hit==='light'?'轻击':'守击'})
    }
    return out
  }
  if(a.roundsDone===1){
    for(const mate of actors){
      const trick=nextTrick(a,mate)
      if(!trick?.relay)continue
      const move=preview(mate).find(x=>x.skill===trick.skill)
      if(!move?.health)continue
      const {skill,active:lead}=a.turns[0]
      out.push({id:'lead70-1-'+mate+'-'+trick.skill,lead,skill,mate,reply:trick.skill,second:true,move,name:trick.name})
    }
    return out
  }
  const choices=actors.map(lead=>({lead,moves:preview(lead)}))
  for(const skill of [opener(a),opener(a)==='guard'?'light' as const:'guard' as const]){
    const list:Opening[]=[]
    for(const {lead,moves} of choices){
      const move=moves.find(m=>m.skill===skill)
      if(!move?.health||move.held||move.locks)continue
      const step={active:lead,skill}
      const next={...a,turns:[step],energy:move.energy}
      for(const mate of a.party){
        const trick=nextTrick(next,mate)
        if(!trick?.relay||trick.skill==='burst'&&move.energy!==2)continue
        list.push({id:'lead70-0-'+lead+'-'+skill,lead,skill,mate,reply:trick.skill,second:false,move,name:trick.name})
        break
      }
    }
    const value=(x:Opening)=>x.move.health*3-x.move.fog+Number(x.lead!==a.active)+Number(x.lead!==out[0]?.lead)*2
    const best=list.sort((x,y)=>value(y)-value(x))[0]
    if(best)out.push(best)
  }
  return out
}
