// Profile complete journeys rather than rating a single chosen solution.
// A path is handwritten here as the same sequence of moves on every pool.
import assert from 'node:assert/strict'
import {drift,drifts} from '../src/domain/lanterns.ts'
import {family} from '../src/domain/content.ts'

const crew=['F01','F02','F03']
const columns=crew.flatMap(pilot=>drifts.map((_,water)=>({pilot,water})))
const paths=[[],[]]
function walk(path){
  const b=drift({...columns[0],path})
  if(b.end<0)for(const i of b.open)walk(path+i.toString(12))
  else paths[b.end].push(path)
}
walk('')
export const results=paths.map((group,key)=>{
  const stats=group.map(path=>({path,lamps:columns.map(c=>drift({...c,path}).total)}))
  const best=columns.map((_,i)=>Math.min(...stats.filter(r=>r.lamps[i]===3).map(r=>r.path.length)))
  const select=fn=>Math.max(...stats.map(r=>r.lamps.filter((n,i)=>fn(n,i,r.path)).length))
  const shortestPerfect=select((n,i,p)=>n===3&&p.length===best[i])
  const allPerfect=select(n=>n===3)
  const shortStar=select((n,i,p)=>n>=2&&p.length===4)
  const actors=crew.map((pilot,k)=>{
    const i=k*3
    const full=stats.filter(r=>r.lamps.slice(i,i+3).every(n=>n===3))
    const ideal=full.filter(r=>best.slice(i,i+3).every(b=>b===r.path.length))
    const compact=stats.filter(r=>r.path.length===4&&r.lamps.slice(i,i+3).every(n=>n>=2))
    return {name:family(pilot).element,best:best.slice(i,i+3),all:full.length,shortest:ideal.length,star:compact.length}
  })
  assert.equal(group.length,19)
  assert.ok(shortestPerfect<columns.length)
  return {shore:key?'纸船':'榕树',paths:group.length,shortestPerfect,allPerfect,shortStar,actors}
})
if(import.meta.main)for(const r of results)console.log(JSON.stringify(r))
