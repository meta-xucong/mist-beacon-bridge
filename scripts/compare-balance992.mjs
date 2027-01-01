import {normal,beats,use,readArg,clearObject,nodes} from '../tests/v076-fixtures.mjs'
import {album} from '../tests/v025-fixtures.mjs'
import {watch} from '../src/domain/pennants.ts'
import {watchReward} from '../src/domain/mentoring.ts'
import {tell,needsChase} from '../src/domain/duel.ts'
import {play} from '../tests/seas-fixtures.mjs'
import {fire,pearlAt,surge,changeWatch,codeOf,board,previewRun,emptyRoute,havens,stars,pilotAllowed} from '../src/domain/homeward.ts'
import {forecast} from '../src/ui/portGuide.ts'
import {wing} from '../src/domain/starBow.ts'
import {writeFileSync,mkdirSync} from 'node:fs'
import assert from 'node:assert/strict'
// Compare both rule versions from the same pre-landing states. Neither
// the winner nor the next encounter inherits progress from another branch.
const old=process.argv.includes('--legacy')
const folder='artifacts/v0992/experience/'
mkdirSync(folder,{recursive:true})
const d=[],sea=[],sweep={},flexible={},cover=[]
const methods=['solo','ignore','stay','order','match','mentor','team','catcher']

for(const n of nodes){
 const g0=normal(n,undefined,old?'coast991':'coast992'),initial=g0.state,a=initial.activity
 if(!watch(a))continue
 const [A,B,C]=[a.active,...a.party.filter(x=>x!==a.active)],fo=watch(a)
 const ids=[...a.party].sort()
 // All ordinary light and guard openings, including a repeated actor.
 for(let i=0;i<3;i++)for(let j=0;j<3;j++)for(let k=0;k<3;k++)
 for(const first of ['light','guard'])for(const second of ['light','guard','burst']){
   const prefix=[{active:ids[i],skill:first},{active:ids[j],skill:second}]
   const opening=[i,first,j,second].join('-')
   flexible[opening]??=[]
   if(!needsChase(a,ids[k],prefix)&&!flexible[opening].includes(n))flexible[opening].push(n)
   if(second==='burst')continue
   const id=[i,first,j,second,k].join('-')
   sweep[id]??=[]
   if(!needsChase(a,ids[k],prefix))sweep[id].push(n)
 }
 for(const method of methods){
  const g=play(initial),pattern=['mentor','team'].includes(method)?beats(a):[[A,'light'],[['solo','ignore'].includes(method)?A:B,['match','catcher'].includes(method)?'guard':'light']]
  for(const k of pattern)use(g,...k)
  const third=['match','order'].includes(method)?C:['team','catcher'].includes(method)?fo.back:g.state.activity.active
  if(g.state.activity.active!==third)g.act('switch',{family:third})
  const b=g.state.activity,skill=method==='ignore'?'light':tell(b)
  g.act('attack',readArg(b,skill));clearObject(g)
  if(!g.state.activity.volley?.held){g.act('attack',readArg(g.state.activity,'light'));clearObject(g)}
  const x=g.state.activity,support=watchReward(g.state)
  g.act('shoot',{family:x.active,key:'star',action:x.roundsDone,...support?{option:'watch80',point:support.target}:{}})
  const s=g.state
  d.push({node:n,method,questions:s.study.history.length-initial.study.history.length,order:pattern,actors:x.turns.map(t=>t.active),tell:tell(b),turns:x.roundsDone,mid:b.fog,damage:a.health-x.health,win:s.activity.phase==='won',gain:s.growth.shells-initial.growth.shells,target:support?.target})
 }
}
for(const m of new Set(d.map(r=>r.method))){
 const rows=d.filter(r=>r.method===m),total=k=>rows.reduce((n,r)=>n+r[k],0)
 console.log(m,rows.length,'won',total('win'),'3 hits',rows.filter(r=>r.turns===3).length,'loss',total('damage'),'mid',total('mid'),'gains',total('gain'),'bench',rows.filter(r=>r.target).length,'third',rows.map(r=>r.tell[0]).join(''))
}
const own=album.growth.families,roster=Object.keys(own).map(codeOf),home=album.voyage.homeward??emptyRoute()
console.log('flexible',Object.keys(flexible).length,'best',Math.max(...Object.values(flexible).map(a=>a.length)))
console.log('sweep',Object.keys(sweep).length,'best',Math.max(...Object.values(sweep).map(a=>a.length)))
for(const m of ['safe','switch','anyone','aim'])for(const starter of roster)for(let i=0;i<havens.length;i++){
 const original=previewRun(home,i,roster,false,wing(album),!old), run={...original,helm:3,log:''}
 let f=starter,b=board(i,run,own)
 while(b&&!b.end&&b.step<44){
   if(changeWatch(b,run)||b.step===2)f=roster.find(x=>x!==b.previous&&pilotAllowed(b,run,x))
   const j=surge(b)
   if(m!=='safe'&&b.step>=3&&f===b.previous&&forecast(b,f,j,0).hurt){
    const others=roster.filter(k=>k!==f&&pilotAllowed(b,run,k))
    if(m==='aim')others.sort((x,y)=>{
      const X=forecast(b,x,j,0),Y=forecast(b,y,j,0)
      return Number(X.hurt)-Number(Y.hurt)||Y.total-X.total
    })
    if(m==='switch')others.sort((x,y)=>forecast(b,y,j,0).total-forecast(b,x,j,0).total)
    if(others.length)f=others[0]
   }
   const now=forecast(b,f,j,0)
   if(now.brace){
     const after=fire(b,f,j,0),side=pearlAt(after)
     if(side>=0&&!after.end&&side!==surge(after)&&!b.ward){
       const pearl=forecast(after,f,side,0)
       const without=forecast({...after,ward:false},f,side,0)
       if(!pearl.hurt&&without.hurt)cover.push({m,i,starter,f,j,side,prefix:run.log,step:b.step,hearts:after.hearts,pearls:after.pearls})
     }
   }
   run.log+=String(f)+j+'0';b=board(i,run,own)
 }
 assert.ok(b)
 sea.push({m,starter,i,steps:b.step,won:b.won,hearts:b.hearts,stars:stars(b),pearls:b.pearls})
}
for(const m of new Set(sea.map(r=>r.m))){
 const rows=sea.filter(r=>r.m===m),total=k=>rows.reduce((n,r)=>n+r[k],0)
 console.log(m,rows.length,'won',total('won'),'full',rows.filter(r=>r.hearts===3).length,'stars',total('stars'),'steps',total('steps'),'pearls',total('pearls'))
}
console.log('shield counters on pearl lanes',cover.length)
assert.equal(Object.keys(sweep).length,108)
assert.ok(d.every(r=>r.win))
assert.ok(sea.every(r=>r.won))
writeFileSync(folder+(old?'legacy':'rules')+'.json',JSON.stringify({land:d,sea,sweep,flexible,cover},null,1))