import {stroke,tide,type TideBoard,type TideRun} from '../domain/tides.ts'

const lane=['左','中','右']
// The card, accessible name and retained replay all use the same hit.
export function impact(b:TideBoard,f:number,j:number){
  const hit=stroke(b,f,j)
  const other=hit.damage.findIndex((v,k)=>k!==j&&v>0)
  const caption=hit.damage.map((n,k)=>n?lane[k]+'列减'+n:'').filter(Boolean).join('，')
  const risk=hit.early?(b.left[b.crown]===1?'提前碎冠':'王冠没留一格'):
    hit.lit?'王冠留一格，点亮':hit.closing?'王冠收尾':''
  return {hit,other,caption:caption+(risk?'，'+risk:'')}
}

// The breaker may have been in wave one. Use the input pair before the
// wave transition, even if the player has since changed pets or reloaded.
export function fracture(b:TideBoard,r:TideRun){
  if(!b.broken||b.q!==r.q)return
  const offset=(b.broken-1)*2
  if(offset+2>r.log.length)return
  const before=tide(b.i,{...r,log:r.log.slice(0,offset)})
  if(!before||before.end||before.crown<0)return
  const from=+r.log[offset+1],to=before.crown
  if(!before.left[from])return
  const {hit}=impact(before,+r.log[offset],from)
  if(!hit.early)return
  const reason=before.left[to]===1?'早碎':'没留一格'
  const line=from===to?lane[to]+'列':lane[from]+'列回流到'+lane[to]+'列'
  return {from,to,reason,wave:before.wave,caption:'第'+b.broken+'招，'+line+'，'+reason}
}

export function missingGold(b:TideBoard){
  return [b.hearts<3?'满心':'',b.hits<2?'差'+(2-b.hits)+'星':'',!b.relay?'接力':''].filter(Boolean)
}
