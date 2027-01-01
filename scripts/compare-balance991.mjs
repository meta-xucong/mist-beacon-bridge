import {forecast} from '../src/ui/portGuide.ts'
// Isolated V0.99 post-play analysis. Reuses the logs, no calls to the app, network, or player storage.
import {mkdirSync,readFileSync,readdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {normal,beats,use,readArg,clearObject} from '../tests/v076-fixtures.mjs'
import {play} from '../tests/seas-fixtures.mjs'
import {watch} from '../src/domain/pennants.ts'
import {watchReward} from '../src/domain/mentoring.ts'
import {tell} from '../src/domain/duel.ts'
import {circuit} from '../src/domain/prism.ts'
import {board,changeWatch,codeOf,emptyRoute,havens,pilotAllowed,previewRun,stars,surge} from '../src/domain/homeward.ts'
import {wing} from '../src/domain/starBow.ts'
// Requires the archived original V0.99 touch run. Keep it separate from
// the two fresh V0.99.1 runs. No progression from one branch seeds another.
const dir='artifacts/v099/verified/release/touch-fast'
const result=[],legacy=[],failures=[]
for(const version of ['coast76','coast991'])
for(const file of readdirSync(dir).filter(x=>/sail-(1-[45]|[234]-[1-5])\.json$/.test(x)).sort()){
 const node=file.split('sail-')[1].slice(0,3),init=play(JSON.parse(readFileSync(dir+'/'+file)))
 const from=init.act('sail',{node}),base=normal(node,from,version).state
 for(const mode of ['plain','respond','guardFirst','guardSecond','vary','team','teamStar','miss']){
  const g=play(base)
  try{
   const a=g.state.activity;assert.equal(!!(a.reef??a.sea).rival.relay,version==='coast991')
   if(['plain','respond','guardFirst','guardSecond','vary'].includes(mode)){
    for(let j=0;j<2;j++)use(g,g.state.activity.active,(j===0?mode==='guardFirst':mode==='guardSecond')?'guard':'light')
    if(mode==='vary')g.act('switch',{family:a.party.find(x=>x!==a.active)})
   }else{
    for(const step of beats(g.state.activity,true))use(g,...step)
    if(mode!=='team')g.act('switch',{family:watch(g.state.activity).back})
   }
   const v=g.state.activity
   const skill=mode==='plain'?'light':mode==='miss'?(circuit(v,v.active)?.exits??['guard','light']).find(k=>k!==tell(v)):tell(v)
   g.act('attack',readArg(v,skill));clearObject(g)
   if(g.state.activity.phase==='choose'&&!g.state.activity.volley?.held){
     g.act('attack',readArg(g.state.activity,'light'));clearObject(g)
   }
   const s1=g.state,w=watchReward(s1)
   if(s1.activity.volley?.held)g.act('shoot',{family:s1.activity.active,key:'star',action:s1.activity.roundsDone,...w?{option:'watch80',point:w.target}:{}})
   const s=g.state,b=s.activity
   ;(version==='coast991'?result:legacy).push({node,mode,turns:b.roundsDone,id:b.turns.map(t=>t.active),outcome:b.outcome,hp:b.health,answer:s.study.history.length-from.study.history.length,gain:s.growth.shells-from.growth.shells,extra:w?.target,correct:skill===tell(v),cap:base.activity.limit,initialFog:base.activity.fog,actualFront:a.active,mid:b.turns[1].fog})
  }catch(e){failures.push([node,mode,e.message.slice(0,92)])}
 }
}

assert.deepEqual(failures,[])
assert.equal(result.length,136)
assert.equal(legacy.length,136)
for(const r of [...legacy,...result]){
 assert.equal(r.outcome,'clear')
 assert.equal(r.answer,1)
 if(r.mode==='plain')assert.deepEqual([...new Set(r.id)],['F02'])
}
const s=JSON.parse(readFileSync('artifacts/v099/start-touch.json','utf8'))
const owned=s.growth.families,roster=Object.keys(owned).map(codeOf),home=s.voyage.homeward??emptyRoute()
const actual=readFileSync(dir+'/tidal.ndjson','utf8').trim().split('\n').map(JSON.parse)
assert.equal(roster.length,10)
assert.equal(actual.length,11)
for(const {i,step,log,stars:rank} of actual){
 const prior=previewRun(home,i,roster,false,wing(s),false);delete prior.swell
 const b=board(i,{...prior,helm:3,log},owned)
 assert.ok(b.won);assert.equal(step,b.step);assert.equal(rank,stars(b))
}
const checks=[], alternatives=[], legacyPorts=[]
for(const change of ['legacy','plain','swap'])for(const starter of roster){
 let covers=0,wrong=0,stepSum=0,starSum=0,pearlSum=0;const trials=[];
 for(let i=0;i<havens.length;i++){
  const original=previewRun(home,i,roster,false,wing(s),false),check=line=>board(i,{...original,helm:3,log:line},owned)
  if(change==='legacy')delete original.swell
  let line='',f=starter,b=check(line)
  while(b&&!b.end&&b.step<50){
   const run={...original,helm:3,log:line}
   if(changeWatch(b,run)||b.step===2)f=roster.find(id=>id!==b.previous&&pilotAllowed(b,run,id))
   if(f===undefined)break
   if(change==='swap'&&b.step>=3&&f===b.previous&&forecast(b,f,surge(b),0).hurt)f=roster.filter(k=>k!==f&&pilotAllowed(b,run,k)).sort((x,y)=>forecast(b,y,surge(b),0).total-forecast(b,x,surge(b),0).total)[0]
   line+=String(f)+surge(b)+'0';b=check(line)
  }
  if(!b||!b.won){wrong++;continue}
  covers++;stepSum+=b.step;starSum+=stars(b);pearlSum+=b.pearls;trials.push([i,b.step,b.hearts,stars(b),b.pearls])
 }
 ;(change==='swap'?alternatives:change==='legacy'?legacyPorts:checks).push({starter,trials,covers,wrong,stepSum,starSum,pearlSum,full:trials.filter(t=>t[2]===3).length})
}

console.log('won',checks.reduce((a,r)=>a+r.covers,0),'full',checks.reduce((a,r)=>a+r.full,0),'stars',checks.map(r=>r.starSum))
for(const mode of new Set(result.map(a=>a.mode))){
 const r=result.filter(a=>a.mode===mode)
 console.log(mode,'3 hits',r.filter(a=>a.turns===3).length,'fog',r.reduce((v,a)=>v+a.mid,0),'hp',r.reduce((v,a)=>v+a.hp,0),'gain',r.reduce((v,a)=>v+a.gain,0))
}
console.log('swap if hurt',alternatives.reduce((a,r)=>a+r.full,0),'stars',alternatives.map(r=>r.starSum))
for(const group of [checks,alternatives,legacyPorts])assert.ok(group.every(r=>r.covers===11))
assert.equal(legacyPorts.reduce((n,p)=>n+p.full,0),110)
assert.ok(checks.reduce((n,p)=>n+p.full,0)<110)
assert.equal(alternatives.reduce((n,p)=>n+p.full,0),110)
for(const mode of ['guardFirst','guardSecond','respond','vary']){
 assert.equal(legacy.filter(a=>a.mode===mode&&a.turns===3).length,17)
 assert.ok(result.filter(a=>a.mode===mode&&a.turns===3).length<17)
}
assert.ok(result.every((a,i)=>a.initialFog===legacy[i].initialFog&&a.cap===legacy[i].cap&&a.answer===legacy[i].answer))
const data={legacy,legacyPorts,land:result,alternatives,ports:checks,record:actual,names:havens}
mkdirSync('artifacts/v0991',{recursive:true})
writeFileSync('artifacts/v0991/simulated.json',JSON.stringify(data,null,2))
console.log('Replayed 272 combat branches and 330 simplified port runs on the same V0.99 touch saves.')
