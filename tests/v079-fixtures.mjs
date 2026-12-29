// Build the same first rescue as the fresh playthrough, with real transactions only.
import {play} from './seas-fixtures.mjs'
import {initial} from '../src/domain/model.ts'
import {courses} from '../src/domain/content.ts'
import {today} from '../src/platform/save.ts'
import {greet} from './hello.ts'

export function rescue(){
  const g=play(initial('island',today()))
  const {act,pick}=g
  const lights=()=>{act('charge');pick()}
  const attack=skill=>act('attack',{skill})
  act('start');act('adopt',{family:'F02'})
  if(courses.length)act('settings',{key:'chooseBook',point:'math_1a_rjb',option:'keep'})
  const map=g.state
  act('sail',{node:'1-1'});act('land',{option:'coast76'});lights()
  attack('light');attack('guard');const caught=attack('burst')
  greet(()=>g.state,act)
  const joined=g.state
  act('claim')
  const story=act('sail',{node:'1-2'})
  act('land',{option:'coast76',family:'F04'})
  for(let i=0;i<2;i++){lights();attack('light');attack('light')}
  const rope=g.state
  act('secure',{key:'rope'});act('claim')
  act('sail',{node:'1-3'});act('land',{option:'coast76'});lights()
  for(const [action,family] of ['F02','F04'].entries())
    act('attack',{skill:'light',key:'pair70',action,family})
  return {map,caught,joined,story,rope,leaf:g.state}
}
