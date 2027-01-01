import type {Game} from './model.ts'
import {debutId} from './debut.ts'
import {stage} from './content.ts'
import {patternFor} from './feint.ts'
import {linedUp,scores,watch} from './pennants.ts'
import {milestones} from './partnerLevel.ts'
import {inDuel,needsChase} from './duel.ts'

type Fight=Game['activity']

// A choice before stroke three is a forecast, never a saved entitlement.
// Verify it again against the three committed strokes and the actual archer.
export function secondHand(a:Fight,forecast=false){
  const steps=a.turns
  if(!inDuel(a)||a.mission||!a.volley||!steps||steps.length!==(forecast?2:3))return
  const [one,two,last]=steps
  if(!watch(a)||one.active===two.active||needsChase(a,two.active,steps))return
  if(!forecast&&(last.active!==two.active||last.skill!==patternFor(a)?.skill))return
  return two.active
}

export function canShelter(a:Fight,forecast=false){
  const f=watch(a),race=(a.reef??a.sea)?.rival?.race
  return !!(race&&f&&secondHand(a,forecast)&&linedUp(f,a.turns!)&&scores(race).current>0)
}

// Reconstruct the pre-shot book, even after a recruitment or the runner's
// level-up. A reserve does not replace a crew member or mark a captured pet.
export function watchReward(s:Game,forecast=false){
  const a=s.activity,mentor=secondHand(a,forecast)
  if(!mentor||!s.voyage?.pets)return
  if(canShelter(a,forecast))return {mentor,target:'flag'}
  const guest=debutId(a.id),joined=a.joined&&stage(a.node).family
  let target='',best=Infinity
  for(const id of Object.keys(s.growth.families).sort()){
    if(id===guest||id===joined||a.party.includes(id))continue
    const row=s.voyage.pets.wins?.[id]??{}
    if(row[a.node]&&row[a.node]!==a.id)continue
    const count=Object.keys(row).length-Number(row[a.node]===a.id)
    const next=milestones.find(n=>n>count)
    if(next&&next-count<best){target=id;best=next-count}
  }
  return target?{mentor,target}:undefined
}

export function validShelter(a:Fight){
  const shot=a.volley?.shot
  return !!(shot&&shot.support==='flag'&&shot.key==='star'&&shot.family===secondHand(a)&&
    Object.keys(shot).length===3&&canShelter(a))
}
