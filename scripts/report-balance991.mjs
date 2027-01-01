// Keep rules evidence, browser logs and human observation separate.
import assert from 'node:assert/strict'
import {readFileSync as read,writeFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
const root='artifacts/v0991/'
const get=f=>read(root+f,'utf8')
const sum=(a,k)=>a.reduce((n,r)=>n+r[k],0)
const data=JSON.parse(get('simulated.json')),routes=[]
data.extra=JSON.parse(get('fixed-pairs.json'))
assert.equal(data.extra.length,51)
const game='dist/雾海灯塔队-V0.99.1.html'
const binary=read(game)
for(const other of ['dist/account-game.html','dist/雾海灯塔队-个人题库.html'])assert.ok(binary.equals(read(other)))
const sha256=createHash('sha256').update(binary).digest('hex')
assert.ok(read('scripts/pack-play.py','utf8').includes(sha256),'游戏与复核过的版本不一致')
for(const [profile,file] of [['touch-fast','touchAccepted'],['desktop-escort','deskAccepted']]){
 const text=get(file+'.log')
 for(const label of ['PASS shipped HTML','PASS T143','PASS 11 ports'])assert.ok(text.includes(label),file+' '+label)
 if(profile==='touch-fast')assert.ok(text.includes('PASS mini ')&&text.includes('PASS T149'))
 const detail={}
 for(const [version,dir] of [['before','../v099/verified/release/'],['after','accepted/']]){
  const record=k=>get(dir+profile+'/'+k+'.ndjson').trim().split('\n').map(s=>JSON.parse(s))
  const a=record('route'),b=record('tidal'),items=record('items')
  assert.equal(a.length,24)
  assert.equal(new Set(a.map(x=>x.node)).size,24)
  assert.equal(b.length,11)
  assert.equal(new Set(b.map(x=>x.i)).size,11)
  assert.equal(a.at(-1).fam,10)
  assert.equal(items.length,35)
  assert.ok(b.every(r=>r.hearts>0))
  assert.equal(sum(a,'questions'),items.length)
  assert.deepEqual([a[0].questions,a[0].turns],[1,3])
  const metrics={fights:a.length,pets:a.at(-1).fam,questions:items.length,turns:sum(a,'turns'),ports:b.length,casts:sum(b,'step'),stars:sum(b,'stars'),pearls:sum(b,'pearls'),full:b.filter(t=>t.hearts===3).length}
  detail[version]=metrics
  if(version==='after'){
   const prior=k=>get('../v099/verified/release/'+profile+'/'+k+'.ndjson')
   const questions=prior('route').trim().split('\n').map(s=>JSON.parse(s).questions)
   assert.deepEqual(a.map(r=>r.questions),questions)
   detail.sameItems=get(dir+profile+'/items.ndjson')===prior('items')
   detail.sameControls=get(dir+profile+'/controls.ndjson')===prior('controls')
   detail.samePlot=record('story').map(o=>o.line).join('\n')===prior('story').trim().split('\n').map(r=>JSON.parse(r).line).join('\n')
   assert.ok(detail.sameItems&&detail.sameControls)
   assert.deepEqual(a.map(r=>r.cap),prior('route').trim().split('\n').map(s=>JSON.parse(s).cap))
   const logged=Array.from(text.matchAll(/^PORT (\d+) (\d+) (\d+) (\d+) (\d+) (\w+)/gm), m=>[...m.slice(1,6).map(Number),m[6]])
   assert.deepEqual(logged,b.map(r=>[r.i,r.step,r.hearts,r.pearls,r.stars,r.log]))
   detail.trials=text.match(/^WAVE /gm)?.length
   assert.equal(detail.trials,9)
   if(file==='touchAccepted'){
    assert.equal(metrics.stars,33)
    assert.equal(metrics.pearls,8)
    assert.equal(metrics.full,11)
   }
  }
 }
 routes.push({profile,...detail})
}
const tests=get('suiteFinal.log')
const passed=Number(tests.match(/ℹ pass (\d+)/)?.[1])
assert.ok(passed>=670&&/ℹ fail 0/.test(tests))
assert.match(get("targeted.log"),/PASS P1: all replay targets/)
assert.equal(data.land.length,136)
assert.equal(data.legacy.length,136)
const evidence={sha256,routes,passed,extraBranches:data.extra.length,simulations:data.land.length+data.legacy.length,seaRuns:sum(data.ports,'covers')+sum(data.alternatives,'covers')+sum(data.legacyPorts,'covers')}
assert.equal(evidence.seaRuns,330)
writeFileSync(root+'evidence.json',JSON.stringify(evidence,null,2)+'\n')
console.log(evidence)
const template=read('scripts/balance991.html','utf8')
const model=JSON.stringify({evidence,...data}).replaceAll('<','\\u003c')
writeFileSync(root+'index.html',template.replace('/*DATA*/',()=>model))
