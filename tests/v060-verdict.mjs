// Reproduce the 9th trip of the V0.60 touch run, including the wrong
// shorter-but-lower-tier number that previously appeared beside one pearl.
import assert from 'node:assert/strict'
import {launch,status} from './browser.mjs'
import {island} from './v031-play.mjs'
import {startAt,sail} from './v059-pilot.mjs'
import {goldRun,plan} from './v060-pilot.mjs'
import {keepsakes,course} from '../src/domain/tides.ts'
import {whaleVerdict} from '../src/ui/whales.ts'

const crew=[1,3,0,2,4,5,6,7,8,9]
const g=startAt(32)
sail(g,0,goldRun(297).log)
sail(g,10,goldRun(272).log)
const map=s=>keepsakes(s).stars
const story=[]
let before,final
for(const d of [5,0,1,2,3,4,6,7,0]){
 for(let j=0;j<3;j++){
   const s=map(g.state),{i,goal}=s.gates[d>>j&1],kind=s.race?.kind,finish=s.chase?.[j]
   const q=course(i,g.state.voyage.tides.ports[i]).q
   const line=plan(q,crew,{kind,goal,finish,budget:750})??
     plan(q,crew,{kind,goal,finish,gold:false,budget:1000})??
     plan(q,crew,{goal,finish,gold:false,budget:1200})
   assert.ok(line)
   if(s.lap===8){
     story.push(line.b.step)
     if(j===2){before=g.state;final=line}
   }
   sail(g,i,line.log)
 }
 if(d===5)g.act('tide',{key:'constellation',area:5})
}
const end=map(g.state)
console.log('LAST',story,JSON.stringify(end.caught),JSON.stringify(end.whales[1]))
assert.deepEqual(story,[3,5,7])
assert.equal(end.caught.count,1)
assert.equal(end.whales[1].steps,19)
assert.equal(whaleVerdict(end.caught,false),'1珠 15招')
assert.equal(whaleVerdict({...end.caught,count:0},false),'0珠 15招')
assert.equal(whaleVerdict(end.whales[1],true),'加冕 19招')
const browser=await launch()
try{
 const {load,go,p,hit,read,snap,close,reload}=await island(browser,390,844,'verdict',false)
 await load(before);await go('go-homeward','coatRoom','nightChart','ride-4')
 for(let k=0;k<final.log.length;k+=2){
   await hit('rider-'+final.log[k])
   await hit(['strike',final.q,k/2,final.log[k],final.log[k+1]].join('-'),320)
 }
 const actual=map(await read())
 assert.deepEqual(actual,end)
 await p.waitForTimeout(300)
 const said=await status(p)
 console.log('VERDICT',said)
 assert.match(said,/本趟 1珠 15招/)
 for(const [width,height] of [[390,844],[320,568],[844,390],[1366,768]]){
   await p.setViewportSize({width,height})
   await p.waitForTimeout(270)
   await snap('now-'+width)
 }
 await p.setViewportSize({width:390,height:844})
 await reload()
 await go('go-homeward','coatRoom','nightChart','whaleBook')
 await snap('best')
 assert.deepEqual(map(await read()),end)
 await close()
 console.log('PASS current 15, best 19, heard, seen and reloaded')
}finally{await browser.close()}
