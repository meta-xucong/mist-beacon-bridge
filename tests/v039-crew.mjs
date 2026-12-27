import {play,voyage14} from './seas-fixtures.mjs'
import {board,drop,emptyRun,lee,surge,tow,codeOf,familyId} from '../src/domain/homeward.ts'
import {markOf,knownSkills} from '../src/domain/sigils.ts'
import assert from 'node:assert/strict'
export const poses=new Map()
export const album=voyage14('F02',true,(k,s)=>poses.set(k,s))
export function port(g,i){return g.state.voyage.homeward?.ports[i]}
export function get(g,i){
  const v=g.state.voyage.homeward??{ports:{},nets:['','']}
  return board(i,port(g,i)?.run??emptyRun(v))
}
export function again(g,i){
  const row=port(g,i)
  if(row?.run)g.act('expedition',{key:'retry',area:i,action:row.run.log.length/3})
}
export function stroke(g,i,tool=0,j,f){
  const b=get(g,i)
  const roster=Object.keys(g.state.growth.families).map(codeOf)
  const family=familyId(f??roster.find(n=>!tool||n!==b.previous))
  const args={key:'cast',area:i,family,option:String(j??surge(b))+(tool?markOf(tool):'0'),action:b.step}
  g.act('expedition',args)
  g.no('expedition',args)
  return args
}
export function fight(g,i,k='',reward){
  again(g,i)
  for(let n=0;n<34;n++){
    const b=get(g,i)
    if(b.end){assert.ok(b.won);if(k)assert.equal(drop(b),k);return b}
    if(!b.link&&k&&n&&(k==='rush'||b.wave)){
      const tool=reward??(k==='rush'?10:11)
      stroke(g,i,tool,k==='rush'?surge(b):i===4?tow(b):lee(b,tool))
    }else stroke(g,i)
  }
  throw Error('No result')
}
export function fleet(){
  const g=play(album)
  assert.ok(knownSkills(g.state).includes(13))
  for(let i=0;i<11;i++)fight(g,i)
  g.reload()
  return g
}
