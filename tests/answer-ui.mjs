import {playCard} from '../src/domain/desks.ts'

export async function solveIssued(hit,q,i,lesson=false){
  if(i.work&&i.work!=='write')await hit('keyDesk',175)
  await solve(hit,playCard(q,i),lesson)
}
export function entries(q,value=q.answer){
  if(q.format==='number')return Array.from(value,c=>c==='-'?'negate':'digit-'+c)
  if(q.format==='sequence')return Array.from(value,c=>'place-'+c)
  if(q.format==='match')return ['concept-'+value[0],'reason-'+value[1]]
  return []
}
export async function solve(hit,q,lesson=false,value=q.answer){
  const steps=entries(q,value)
  for(const id of steps)await hit(id,110)
  await hit(steps.length?'submitDraft':(lesson?'studyPick-':'option-')+value,350)
}
