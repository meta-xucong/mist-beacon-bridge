import assert from 'node:assert/strict'
import {source,fire,pearlAt,canLink,surge} from '../src/domain/homeward.ts'
import {forecast} from '../src/ui/portGuide.ts'
import {method} from '../src/domain/sigils.ts'

// Compare the same pearl, wave, sailor and preceding ordinary strike.
// This exploratory score is never part of the game or its reward code.
const tools=[14,15,16,17,18,19,20,21]
const table=[0,2].map(friend=>({friend,solo:tools.map(()=>0),joint:tools.map(()=>0),total:0}))
let changed=0,strict=0,beats=0,bestExample
function trial(b,f,stats){
  const j=pearlAt(b)
  const values=tools.map(k=>{
    const h=forecast(b,f,j,k)
    return h.total+h.hearts*6+Number(h.release)
  })
  const top=Math.max(...values)
  const unique=values.indexOf(top)===values.lastIndexOf(top)
  values.forEach((n,k)=>{if(n===top)(unique?stats.solo:stats.joint)[k]++})
  stats.total++
  return {unique:unique&&values[6]===top,values}
}
for(const i of [0,5,6,7,8,9,10])for(let aid=0;aid<4;aid++)for(let lead=0;lead<10;lead++){
  const a=source(i,aid,33)
  for(let lane=0;lane<3;lane++){
    if(lane===pearlAt(a))continue
    const b=fire(a,lead,lane,0)
    if(b.end||pearlAt(b)<0)continue
    for(let f=0;f<10;f++){
      if(!canLink(b,f))continue
      const before=trial(b,f,table[0]),after=trial({...b,friend:2},f,table[1])
      if(before.values[6]<after.values[6])changed++
      if(!before.unique&&after.unique){
        strict++
        const example={i,aid,lead,lane,f,wave:surge(b),pearl:pearlAt(b),left:b.left,before:before.values,after:after.values}
        if(!bestExample||aid===0&&b.hearts===3&&after.values[6]>bestExample.after[6])bestExample=example
      }
      if(!after.unique&&after.values[6]<Math.max(...after.values))beats++
    }
  }
}
export const comparison={names:tools.map(method),table,changed,strict,beats,bestExample}
if(import.meta.main)console.log(JSON.stringify(comparison,null,2))
assert.ok(changed&&strict&&beats)
assert.equal(table[0].total,table[1].total)
