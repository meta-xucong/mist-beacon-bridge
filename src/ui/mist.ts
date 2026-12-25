import type {Crossing} from '../domain/crossing.ts'
import type {Skill} from '../domain/content.ts'
import type {Frame} from './model.ts'

type Model=Frame['model']
export const fullMist=11

// Completed work, including the final action for each of the three mechanisms.
// The fast passage skips the escort stroke. Its first move clears both cells.
// Only the saved crossing decides progress. Forecast and replay use this same scale.
export function remaining(done:number,z:Crossing){
  if(done>=3)return 0
  if(done===2)return 3-z.gate
  if(done===1)return 7-z.ferry-Number(z.route==='fast')
  return fullMist-z.bolts-Number(z.post)
}
export function mistLeft(m:Model){
  const r=m.reef
  return r?.current?remaining(r.done,r.current):m.fog
}
export function advance(m:Model,id:Skill){
  const r=m.reef
  if(!r?.current||r.ready)return 0
  const z=r.moves[id].rescue
  return z?remaining(r.done,r.current)-remaining(r.done,z):0
}
// All anchor patterns have exactly one crest in three beats. Use the same
// live forecast as the simulation, including a different first beat at night.
export function strokesToWave(m:Model){
  const r=m.reef,z=r?.current
  if(!z||r.object!=='anchor'||r.ready||z.bolts<2||z.post||z.drift||r.heavy)return 0
  return r.next===9?1:2
}
export function boats(z:Crossing){return z.route==='escort'?2:1}
