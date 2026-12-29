// Compare like-for-like runs. Keep paid turns, free interventions and finish shots separate.
import {readFileSync,writeFileSync,existsSync} from 'node:fs'
import assert from 'node:assert/strict'
const root='artifacts/v065/'
const read=(dir,name)=>readFileSync(dir+'/'+name+'.ndjson','utf8').trim().split(/\r?\n/).map(line=>JSON.parse(line))
const sum=(rows,fn)=>rows.reduce((n,row)=>n+fn(row),0)
const stats={}
const stages=['1-3','1-4','2-3','3-2','4-1','4-4']
for(const side of ['touch-fast','desktop-escort']){
  const here=root+(side==='touch-fast'&&!process.argv.includes('--main')?'verified/':'final/')+side,old='artifacts/v064/final/'+side
  const route=read(here,'route'),before=read(old,'route'),items=read(here,'items')
  const controls=read(here,'controls'),ports=read(here,'tidal'),revisits=read(here,'flow')
  const ordinary=route.filter(x=>x.volley)
  const quick=ordinary.filter(x=>!x.intervention)
  const keys=items.map(a=>a[2])
  assert.equal(route.length,24)
  assert.equal(route.at(-1).fam,10)
  assert.equal(ordinary.length,18)
  assert.equal(keys.length,new Set(keys).size)
  assert.deepEqual(keys,controls.map(x=>x.id))
  assert.deepEqual(keys,read(old,'items').map(x=>x[2]))
  const log=r=>r.map(x=>[x.node,x.turns,x.shots,x.questions,x.cap,x.actors])
  assert.deepEqual(log(route),log(before))
  assert.equal(ports.length,11)
  assert.equal(revisits.length,14)
  assert.ok(quick.every(s=>s.double&&s.combo))
  const metrics=st=>st.map(p=>[p.i,p.step,p.stars,p.hearts])
  assert.deepEqual(metrics(ports),metrics(read(old,'tidal')))
  const result={
    items:keys.length,unique:new Set(keys).size,paid:sum(route,r=>r.turns),
    previousTwo:before.filter(s=>s.volley&&s.turns===2).length,
    currentTwo:quick.filter(s=>s.turns===2).length,shortcuts:quick.map(s=>s.node),
    guard:ordinary.filter(s=>s.intervention?.key==='guard').length,
    chase:ordinary.filter(s=>s.intervention?.key==='chase').length,
    debut:ordinary.filter(s=>s.helper&&s.helper===s.intervention?.family).length,
    escort:ordinary.filter(s=>s.intervention?.support).length,
    exampleNodes:stages.map(node=>{
      const r=route.find(x=>x.node===node)
      return [node,r.turns,r.intervention?.key??'linked',r.intervention?.support??'-',r.volley.key]
    }),
    stars:sum(ports,r=>r.stars),moves:sum(ports,r=>r.step),hearts:sum(ports,r=>r.hearts),
    gold:revisits.filter(r=>r.grade===3).length
  }
  if(side==='touch-fast'&&!process.argv.includes('--main')){
    const night=read(here,'night')
    assert.equal(night.at(-1).medals,33)
    assert.equal(night.at(-1).lap,9)
    result.nightPorts=night.length
    result.goldMedals=night.at(-1).medals
    result.lap=night.at(-1).lap
  }
  console.log(side,JSON.stringify(result))
  stats[side]=result
}
if(!process.argv.includes('--main')){
 const verified=root+'verified/touch-fast'
 for(const name of ['items','tidal','route','controls','flow','night']){
   const baseline=root+(name==='night'?'release/':'final/')+'touch-fast'
   assert.deepEqual(read(baseline,name),read(verified,name),name)
 }
 const log=readFileSync('artifacts/v066/fresh65.log','utf8')
 assert.match(log,/V0\.65\.0\.html/)
 assert.match(log,/PASS release copy readback/)
 for(const side of Object.keys(stats))for(const i of [0,1,2,3,5,6,7,8,9])assert.ok(existsSync(root+'final/'+side+'/two-review-'+i+'.png'))
 writeFileSync(root+'review.json',JSON.stringify(stats,null,2)+'\n')
 console.log('Fresh route comparison and full V0.65 package replay checked')
}
