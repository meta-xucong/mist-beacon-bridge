import type {Frame} from './model.ts'

type Reef=Frame['model']['reef']

// Only offer a decision when two existing actions have distinct effects.
// A visitor may prefer one method even if healing and charge are capped.
export function hasMechanismChoice(r:Reef){
  return !!(r?.ready&&r.ready!=='bridge'&&!r.finish&&r.steady&&
    (r.visitor?.choice||r.steady.health||r.steady.energy))
}

export function aimEffect(u:Frame){
  const r=u.model.reef
  if(!hasMechanismChoice(r)||!r)return
  const focus=u.pressed||u.hover
  if(focus==='lift-'+r.ready)return r.pull
  if(focus==='steady-'+r.ready)return r.steady
}
