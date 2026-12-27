// Compare exactly the same two casts with and without the equipped plan.
import assert from 'node:assert/strict'
import {source,fire,surge,aim,havens} from '../src/domain/homeward.ts'
import {pairName} from '../src/domain/tandem.ts'
import {forecast} from '../src/ui/portGuide.ts'
import {writeFileSync,mkdirSync} from 'node:fs'
const rows=[]
const styles=['brave-guard','brave-chase','kind-guard','kind-chase']
const finish=(b,f)=>{
  while(!b.end&&b.step<33)b=fire(b,f,surge(b),0)
  assert.ok(b.end)
  return b
}
const hp=b=>b.left.reduce((s,n)=>s+n,0)
let count=0,sample,common
for(const [i,port] of havens.entries()){
  const all=styles.map(style=>({port,style,tries:0,used:0,more:0,protected:0,faster:0,saved:0,friends:0}))
  for(let mate=0;mate<10;mate++)for(let lead=0;lead<10;lead++)if(mate!==lead){
    for(const visitor of [undefined,1,2,3])for(let x=0;x<3;x++){
      const first=fire(source(i,0,33,visitor),lead,x,0)
      for(let j=0;j<3;j++)if(first.left[j]){
        const base=fire(first,mate,j,0),end=finish(base,mate)
        const evidence=[]
        for(const r of all){
          const [mood,path]=r.style.split('-'),pair={mate,lead,mood,path}
          const b={...first,pair},expected=forecast(b,mate,j,0),next=fire(b,mate,j,0),won=finish(next,mate)
          assert.equal(next.hearts,first.hearts+expected.hearts)
          assert.equal(next.paired,expected.tandem?2:undefined)
          if(expected.tandem)assert.equal(expected.trick,pairName(pair))
          if(next.wave===base.wave){
            assert.ok(hp(next)<=hp(base))
            assert.equal(hp(next),hp(first)-expected.total)
          }
          assert.ok(next.hearts>=base.hearts)
          if(next.paired){
            assert.ok(expected.total>aim(first,mate,j,0).damage.reduce((s,n)=>s+n,0)||next.hearts>base.hearts||base.helped&&!next.helped,JSON.stringify({first,pair,j,base,next}))
            r.used++
          }
          count++;r.tries++
          if(expected.total>forecast(first,mate,j,0).total)r.more++
          if(next.hearts>base.hearts)r.protected++
          if(won.won&&end.won&&won.step<end.step)r.faster++
          if(won.won&&!end.won)r.saved++
          if(won.paired&&won.helped)r.friends++
          evidence.push([r.style,expected.total,next.hearts,won.step,won.hearts])
        }
        if(!visitor&&i===7&&evidence[1][1]>evidence[2][1]&&evidence[1][3]<evidence[2][3]&&evidence[2][4]>evidence[1][4]){
          const details={i,lead,mate,x,j,plain:[forecast(first,mate,j,0).total,base.hearts,end.step,end.hearts],evidence}
          sample??=details
          if(mate===1&&lead===3)common??=details
        }
      }
    }
  }
  assert.ok(all[1].faster&&all[2].protected&&all.every(r=>r.used&&r.friends))
  rows.push(...all)
}
assert.ok(sample)
const folder='artifacts/v042/'
mkdirSync(folder,{recursive:true})
writeFileSync(folder+'balance.json',JSON.stringify({count,example:common??sample,rows},null,2))
console.log(count,common??sample)
console.table(styles.map(style=>rows.filter(r=>r.style===style).reduce((a,r)=>{
  for(const k of Object.keys(r))if(typeof r[k]==='number')a[k]=(a[k]??0)+r[k]
  return a
},{style})))
