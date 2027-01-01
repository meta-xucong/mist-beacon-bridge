// Use the same 17 save points as the main comparison. Swap by slot, without reading the formation.
import {readFileSync,readdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {normal,use,readArg,clearObject} from '../tests/v076-fixtures.mjs'
import {play} from '../tests/seas-fixtures.mjs'
import {watchReward} from '../src/domain/mentoring.ts'
const folder='artifacts/v099/verified/release/touch-fast/'
const main=JSON.parse(readFileSync('artifacts/v0991/simulated.json','utf8')).land
const results=[]
for(const file of readdirSync(folder).filter(x=>/sail-(1-[45]|[234]-[1-5])\.json$/.test(x)).sort()){
 const node=file.split('sail-')[1].slice(0,3)
 const init=play(JSON.parse(readFileSync(folder+file))).act('sail',{node})
 const start=normal(node,init,'coast991').state
 const [one,two,three]=[start.activity.active,...start.activity.party.filter(id=>id!==start.activity.active)]
 assert.equal(new Set([one,two,three]).size,3)
 for(const mode of ['firstTwo','allThree','alternating']){
  const g=play(start)
  use(g,one,'light')
  use(g,two,mode==='alternating'?'guard':'light')
  if(mode!=='firstTwo')g.act('switch',{family:three})
  g.act('attack',readArg(g.state.activity));clearObject(g)
  const a=g.state.activity,w=watchReward(g.state)
  assert.ok(a.volley?.held)
  g.act('shoot',{family:a.active,key:'star',action:a.roundsDone,...w?{option:'watch80',point:w.target}:{}})
  assert.equal(g.state.activity.outcome,'clear')
  assert.equal(g.state.study.history.length-init.study.history.length,1)
  const pair=main.find(r=>r.node===node&&r.mode==='teamStar')
  results.push({node,mode,turns:a.roundsDone,fog:a.turns[1].fog,hp:a.health,extra:w?.target,shells:g.state.growth.shells-init.growth.shells,trainedShells:pair.gain,trainedFog:pair.mid})
 }
}
for(const mode of new Set(results.map(x=>x.mode))){
 const vals=results.filter(x=>x.mode===mode)
 const sum=k=>vals.reduce((n,x)=>n+x[k],0)
 const max=vals.filter(x=>x.shells===x.trainedShells).length
 assert.equal(vals.length,17)
 assert.ok(max<vals.length)
 console.log(mode,vals.length,'three strokes',vals.filter(x=>x.turns===3).length,'max shells',max,'shells',sum('shells'),'training',vals.filter(r=>r.extra).length,'fog',sum('fog'),'route',sum('trainedShells'),sum('trainedFog'))
}
writeFileSync('artifacts/v0991/fixed-pairs.json',JSON.stringify(results,null,2)+'\n')
