import {emptyRoute,previewRun,board,stars,isBossPort} from '../src/domain/homeward.ts'
import {example} from '../src/ui/portGuide.ts'
import {rematch} from '../src/ui/rematch.ts'
import assert from 'node:assert/strict'
import {readFileSync,readdirSync,writeFileSync} from 'node:fs'
import {play} from './seas-fixtures.mjs'
import {normal,nodes,use,readArg} from './v076-fixtures.mjs'
import {watch} from '../src/domain/pennants.ts'
import {shoreStroke} from '../src/domain/relay.ts'
import {sweep} from '../src/domain/prism.ts'
import {passage} from '../src/domain/seas.ts'
import {present} from '../src/ui/model.ts'
import {tell} from '../src/domain/duel.ts'
import {hunt,nestLane,bowView} from '../src/domain/starBow.ts'
import {scaleBook} from '../src/domain/scales.ts'
const dir='artifacts/v0999/'
const file=k=>JSON.parse(readFileSync(dir+'verified/'+k+'.json','utf8'))
const rowsAt=(name,k)=>readFileSync(dir+'verified/'+name+'/'+k+'.ndjson','utf8').trim().split('\n').map(JSON.parse)
const ordinary=node=>/^[234]-[1-5]$/.test(node)
const count=(a,p)=>a.filter(p).length
const report={}
for(const name of ['touch-fast','desktop-escort']){
 const first=name==='touch-fast',all=rowsAt(name,'route'),later=all.filter(r=>ordinary(r.node))
 const taps=rowsAt(name,'gestures').filter(r=>ordinary(r.node)&&!r.id.startsWith('shoot-'))
 const ports=rowsAt(name,'tidal')
 assert.equal(new Set(all.map(r=>r.node)).size,24)
 assert.equal(new Set(ports.map(r=>r.i)).size,11)
 assert.equal(later.length,15)
 assert.equal(all.reduce((a,r)=>a+r.questions,0),35)
 assert.equal(count(later,r=>r.boats===2),15)
 assert.equal(count(later,r=>r.treasure),first?15:0)
 for(const r of later){
   const ids=taps.filter(t=>t.node===r.node).map(t=>t.id)
   assert.equal(ids.length,first?4:3,r.node+' '+ids)
   assert.equal(r.turns,first?3:4)
 }
 const sum=(arr,k)=>arr.reduce((a,r)=>a+r[k],0)
 report[name]={moves:sum(all,'turns'),questions:sum(all,'questions'),portMoves:sum(ports,'step'),stars:sum(ports,'stars'),
  later:{gestures:taps.length,slides:count(taps,v=>v.id.startsWith('slide-')),switches:count(taps,v=>v.id.startsWith('swap-')),
         turns:sum(later,'turns'),savedBoth:count(later,r=>r.boats===2),treasure:count(later,r=>r.treasure)}}
}
console.log('New saves',report)
const logged=rowsAt('touch-fast','route').filter(r=>ordinary(r.node))
const before=readdirSync(dir+'verified/touch-fast/')
const abilities=[]
for(const r of logged){
 const node=r.node,source=before.find(f=>f.endsWith('sail-'+node+'.json'))
 const saved=file('touch-fast/'+source.slice(0,-5))
 const matrix=[]
 for(const a of ['light','guard'])for(const b of ['light','guard'])for(const c of ['light','guard','burst']){
   const g=normal(node,play(saved).act('sail',{node}),'coast993')
   const f=watch(g.state.activity),who=[f[a],f[a==='light'?'guard':'light'],f.back]
   use(g,who[0],a);use(g,who[1],b)
   if(g.state.activity.active!==f.back)g.act('switch',{family:f.back})
   g.act('attack',readArg(g.state.activity,c))
   const code=a[0]+b[0]+c[0],base=g.state,active=base.activity
   if(!active.volley.held){matrix.push({code,ok:false});continue}
   const shoot=key=>{
     const side=play(base)
     side.act('shoot',{key,family:f.back,action:active.roundsDone,...key==='paw'&&hunt(base)?{area:nestLane(active)}:{}})
     return side
   }
   const gold=shoot('star')
   matrix.push({code,ok:passage(gold.state.activity).boats===2&&!!scaleBook(gold.state).treasure})
   if(code!==r.shots)continue
   assert.deepEqual(who,r.actors)
   const slot=bowView(base).slots.find(t=>t.id===f.back)
   const paid=side=>{
     side.act('claim');side.no('claim');side.reload()
     const state=structuredClone(side.state)
     // Compare the entire saved game except the side the player touched.
     if(state.voyage.last?.shot)delete state.voyage.last.shot.key
     if(state.activity.volley?.shot)delete state.activity.volley.shot.key
     return state
   }
   const left=paid(shoot('paw')),right=paid(gold)
   if(slot.together)assert.deepEqual(left,right)
   else assert.notDeepEqual(left,right)
   assert.equal(slot.together,!hunt(base))
   abilities.push({node,joined:slot.together})
 }
 assert.equal(count(matrix,entry=>entry.ok),1)
 assert.ok(matrix.find(t=>t.code===r.shots).ok)
}
assert.equal(abilities.length,15)
assert.equal(count(abilities,a=>a.joined),9)
report.arrows=abilities
console.log('PASS 180 fixed-role sequences / 9 equal settlements / 6 real decisions')
const save=file('start-touch')
const rows=[]
for(const node of ['1-3','1-4','1-5','1-6','2-2','2-6','3-2','3-6','4-2','4-5','4-6']){
 const s=normal(node,play(save).act('sail',{node}),'coast993').state
 const m=present(s)
 assert.ok(m.canSwap)
 for(const [j,a] of m.party.entries())for(const move of m.swaps[j]){
   const g=play(s)
   if(s.activity.active!==a.id)g.act('switch',{family:a.id})
   const p=present(g.state).options.find(o=>o.skill===move.skill)
   assert.deepEqual(p,move)
   use(g,a.id,move.skill)
   const state=g.state,q=present(state)
   assert.equal(q.hp,move.health);assert.equal(q.fog,move.fog);assert.equal(q.energy,move.energy)
   const delta=state.study.history.length-s.study.history.length
   rows.push({node,id:a.id,name:a.name,skill:move.skill,hit:move.hit,hp:q.hp,fog:q.fog,energy:q.energy,next:q.options.map(x=>x.skill).join('/'),protect:q.duet?.escorted,shield:move.cover,bonus:move.bonus,rescue:move.rescue?.event,delta})
 }
}
assert.equal(rows.length,66)
report.previews=rows.length
writeFileSync(dir+'decisions.json',JSON.stringify(rows,null,2))
const data=readFileSync('artifacts/v0999/verified/touch-fast/tidal.ndjson','utf8').trim().split('\n').map(v=>JSON.parse(v))
let total=0,advice=0
for(const {i,run} of data){
  if(isBossPort(i))continue
  const view={...emptyRoute(),ports:{[i]:{run,best:run}},wing:run.wing}
  const before=structuredClone(view)
  const prev=board(i,run),trial=example(i,run,24,2,undefined,undefined,true)
  for(let mask=0;mask<1024;mask++){
    const crew=Array.from({length:10},(_,k)=>k).filter(k=>mask>>k&1)
    const fresh=previewRun({...view,ports:{[i]:{best:run}}},i,crew)
    for(const q of trial.routes){
      total++
      const r=rematch(i,view,crew,24,q)
      if(!r)continue
      advice++
      assert.ok(crew.length>=3)
      assert.ok(r.log.match(/.../g).every(s=>crew.includes(+s[0])))
      const after=board(i,{...fresh,log:r.log,helm:3})
      assert.ok(after?.won&&stars(after)===3&&after.hearts>=prev.hearts&&after.pearls>=prev.pearls&&after.step<prev.step)
    }
  }
  assert.deepEqual(view,before)
}
assert.ok(advice>0)
console.log('PASS subsets per port',1024,'trial and roster combinations',total,'eligible plans',advice,'unplayable suggestions',0)
report.ports={total,advice}
const pets=Object.keys(save.growth.families).sort(),cases=[]
for(const a of pets)for(const b of pets)for(const c of pets)if(a<b&&b<c)cases.push([a,b,c])
assert.equal(cases.length,120)
const result=[]
for(const crew of cases){
 const g=play(save)
 g.act('crew')
 for(const f of crew)if(!g.state.growth.squad.includes(f))g.act('exchange',{family:f,key:g.state.growth.squad.find(k=>!crew.includes(k))})
 g.act('harbor')
 assert.deepEqual(g.state.growth.squad.slice().sort(),crew)
 const roster=g.state
 for(const node of nodes.filter(n=>n[0]!=='1')){
   const v=normal(node,play(roster).act('sail',{node}),'coast993')
   const initial=v.state,f=watch(initial.activity)
   const first=shoreStroke(initial.activity,0)
   const hint1=present(v.state).seaGuide
   use(v,f[first],first)
   const second=shoreStroke(v.state.activity,1)
   const hint2=present(v.state).seaGuide
   use(v,f[first==='light'?'guard':'light'],second)
   v.act('switch',{family:f.back})
   const third=tell(v.state.activity)
   v.act('attack',readArg(v.state.activity))
   if(!v.state.activity.volley.held)v.act('attack',readArg(v.state.activity,'light'))
   v.act('shoot',{key:'star',family:f.back,action:v.state.activity.roundsDone})
   const end=v.state,b=end.activity
   result.push({crew,node,rounds:b.roundsDone,win:b.phase==='won',duo:passage(b).boats,extra:!!sweep(b),health:b.turns.at(-1).health,steps:[first,second,third],hints:[hint1,hint2],match:hint1===first&&hint2===second,q:end.study.history.length-initial.study.history.length,gain:end.growth.shells-initial.growth.shells})
 }
 if(result.length%300===0)console.log('checked',result.length)
}

assert.equal(result.length,1800)
assert.ok(result.every(r=>r.win&&r.rounds===3&&r.q===1&&r.duo===2))
report.maxed={trios:cases.length,success:result.length,sweep:count(result,r=>r.extra)}
writeFileSync(dir+'report.json',JSON.stringify(report,null,2))
console.log('PASS',report.maxed)
