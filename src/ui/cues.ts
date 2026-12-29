import type {Tone} from '../platform/chimes.ts'
import type {Frame} from './model.ts'
import type {Shot} from './plot.ts'
import type {SeaBoard,Crossing} from '../domain/homeward.ts'
import {lastCast} from './portGuide.ts'

type View=Frame['model']
export function shoreCue(m:View):Tone{
  if(m.joined)return 'join'
  if(m.reef?.current?.route)return m.reef.current.route==='escort'?'convoy':'haven'
  if(m.sea)return m.sea.boats===2?'convoy':'haven'
  return 'win'
}
export function arrowCue(m:View):Tone{
  const s=m.bow?.shot
  if(m.joined)return 'join'
  if(s?.support)return s.support==='flag'?'shelter':'coach'
  if(m.bow?.result?.both)return 'twin'
  return m.sea?shoreCue(m):'chime'
}
export function mechanismCue(m:View,old:View):Tone{
  const key=old.reef?.ready
  if(key==='bell')return 'bell'
  if(key==='bridge'||key==='anchor'||key==='rope')return 'latch'
  if(key==='ferry')return shoreCue(m)
  return m.lastMoves.at(-1)?.secured==='steady'?'steady':'haul'
}
export function oceanCue(i:number,b:SeaBoard|undefined,run:Crossing|undefined,prize:boolean):Tone{
  if(!b||!run?.log)return 'bubble'
  if(b.end)return b.won?prize?'convoy':'win':'wrong'
  const a=lastCast(i,run)!
  if(a.hearts<0)return 'crest'
  if(a.release)return 'untie'
  if(a.sheltered)return 'lee'
  if(a.pearl)return 'pearl'
  if(b.wave!==a.before.wave)return 'bell'
  return a.shields>0||a.ward?'guard':'bubble'
}
export function storyCue(shot:Shot):Tone{
  switch(shot){
    case 'storm':return 'crest'
    case 'green':return 'haul'
    case 'reunion':return 'home'
    case 'lamps':case 'lock':return 'chime'
    case 'anchor':case 'road':return 'latch'
    case 'red':case 'fleet':case 'fork':case 'sail':return 'sail'
    default:return 'tap'
  }
}
