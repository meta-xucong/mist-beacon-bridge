// Recreate the original 81 real itineraries through legal gate wins.
// One passenger followed by the same pilot, versus actual handoffs.
import {ninth} from './v063-fixtures.mjs'
import {play} from './seas-fixtures.mjs'
import {voyage} from './v059-pilot.mjs'
import {options} from './v058-pilot.mjs'
import {sea,page,target,tactic,race} from './v066-fixtures.mjs'
import {canRace,scoreLine,choices,representatives} from '../src/domain/voyageReplay.ts'
import {handoff} from '../src/domain/duet.ts'
import {startTide,stroke,tide} from '../src/domain/tides.ts'
import {milestones} from '../src/domain/achievements.ts'
import assert from 'node:assert/strict'
import {writeFileSync,mkdirSync} from 'node:fs'
const g=play(ninth),lines=[],count={old:0,fixed:0,linked:0,crown:0,shield:0,ports:0,peak:0}
for(let i=0;i<81;i++){
  if(i)voyage(g,(i-1)%8)
  const s=g.state,t=sea(s),a=t.atlas,n=a.lap-1,p=page(s,n),route=target(s,p),used=[]
  const old=route.lights.map(({q,goal},k)=>{
    const first=[1,2,3,4,5,6,7,8,9].find(x=>!used.includes(x)&&x!==+p.path[k].log[0])
    used.push(first)
    let b=startTide(q),log=''
    while(!b.end){
      const f=b.step?0:first
      const m=b.pilots[goal]<0&&options(b,[f]).find(m=>m.next.pilots[goal]>=0&&m.hearts>=0)
      const j=m?m.j:b.flow.start
      log+=String(f)+j;b=stroke(b,f,j).next
    }
    return b.won&&b.pilots[goal]>=0?log:''
  })
  if(old.every(Boolean)){
    count.old+=Number(scoreLine(a,p,2,old).count===3)
    count.fixed+=Number(scoreLine(a,p,3,old).count===3)
  }
  const win=tactic(s,p)
  assert.ok(canRace(p,3,a))
  for(const [k,{q,goal,i:port}] of route.lights.entries()){
    const log=win[k],b=tide(port,{v:60,q,log}),pair=handoff(q,log)
    assert.ok(b.won&&b.pilots[goal]>=0&&pair&&pair.from!==pair.to)
    assert.ok(log.length<=62);count[pair.kind]++;count.ports++
  }
  const branch=play(s)
  race(branch,3,win,n)
  assert.equal(scoreLine(a,p,3,win).count,3)
  assert.deepEqual(milestones(s,branch.state),[])
  assert.deepEqual(a,sea(branch.state).atlas)
  assert.deepEqual(t.ports,sea(branch.state).ports)
  assert.deepEqual(s.growth,branch.state.growth)
  count.linked++
  const book=sea(branch.state)
  assert.equal(representatives(book).filter(Boolean).length,8)
  assert.ok(choices(book).length<=3)
  count.peak=Math.max(count.peak,Buffer.byteLength(JSON.stringify(book.journal)))
  lines.push({lap:n+1,q:route.lights.map(v=>v.q),old,win})
  if(!(i%10))console.log('checked',i+1,JSON.stringify(count))
}
assert.equal(count.old,65)
assert.equal(count.linked,81)
assert.equal(count.fixed,0)
assert.ok(count.shield&&count.crown)
mkdirSync('artifacts/v066',{recursive:true})
writeFileSync('artifacts/v066/policy.json',JSON.stringify({count,lines}))
console.log('PASS',JSON.stringify(count))
