import assert from 'node:assert/strict'
import {play} from './seas-fixtures.mjs'
import {marks} from './v025-fixtures.mjs'
import {present} from '../src/ui/model.ts'

export function arrival(route){
  const g=play(marks.get('story-1-6'))
  g.act('land')
  for(let i=0;i<55&&g.state.activity.phase!=='won';i++){
    const r=present(g.state).reef
    if(r.ready)g.act('secure',{key:r.ready})
    else if(!r.left){g.act('charge');g.pick()}
    else g.act('attack',{skill:r.object==='ferry'&&!r.current.route?(route==='fast'?'burst':'light'):r.hint})
  }
  g.act('claim')
  g.act('harbor')
  assert.equal(g.state.voyage.docking.route,route)
  return g.state
}
export function star(s){
  const g=play(s)
  g.act('crew')
  for(const action of [0,1])g.act('starPet',{area:1,key:'touch',action})
  g.act('harbor')
  assert.equal(g.state.voyage.pets.nest.active,1)
  return g.state
}
