// Every ordered pair, plus the swapped order in the following port. This
// scenario is separate from the UI so we can measure the strategy directly.
import assert from 'node:assert/strict'
import {ninth,duo} from './v063-fixtures.mjs'
import {chart,choices,scoreLine,position} from '../src/domain/voyageReplay.ts'
import {startTide,stroke} from '../src/domain/tides.ts'
import {familyId} from '../src/domain/homeward.ts'
import {milestones} from '../src/domain/achievements.ts'
import {play} from './seas-fixtures.mjs'
import {voyage} from './v059-pilot.mjs'
import {archive,inspectArchive} from '../src/platform/archive.ts'

const tides=s=>s.voyage.tides
const a=tides(ninth).atlas,p=chart(tides(ninth),8)
const crest=(q,x,y)=>{
 let b=startTide(q),log=''
 while(!b.end){
   const f=b.step%2?y:x,j=b.flow.start
   log+=String(f)+j
   b=stroke(b,f,j).next
 }
 assert(b.won&&b.pilots[0]>=0)
 return log
}
let ordered=0,highest=0,total=0
for(let first=0;first<10;first++)for(let last=0;last<10;last++){
 if(first===last)continue
 ordered++
 for(let flip=0;flip<4;flip++){
   const list=p.path.map(({q},i)=>i&&(flip>>(i-1)&1)?crest(q,last,first):crest(q,first,last))
   const result=scoreLine(a,p,2,list)
   assert.ok(result.count<=1)
   highest=Math.max(highest,result.count)
   total++
 }
}
assert.equal(ordered,90)
assert.equal(highest,1)
assert.equal(scoreLine(a,p,2,duo).count,3)
console.log('ALL PAIRS',{ordered,total,highest,threePairs:3})
const g=play(ninth)
let commits=0
function act(args){
 const prev=g.state
 g.act('tide',args)
 assert.deepEqual(milestones(prev,g.state),[])
 commits++
}
act({key:'tripPin',area:8})
act({key:'tripStart',area:8,action:2})
for(const log of duo){
 const n=tides(g.state).journal.run.logs.length-1
 for(let i=0;i<log.length;i+=2){
   act({key:'tripCast',area:8,action:i/2,attempt:p.path[n].q,issue:n,family:familyId(+log[i]),option:log[i+1]})
 }
 if(n<2)act({key:'tripNext',area:8,action:log.length/2,attempt:p.path[n].q,issue:n})
}
assert.deepEqual(milestones(undefined,ninth),milestones(undefined,g.state))
const saved=structuredClone(chart(tides(g.state),8))
assert.deepEqual(saved.records[2],duo)
voyage(g,1)
act({key:'tripStart',area:9,action:1})
const target=position(chart(tides(g.state),9),tides(g.state).journal.run).board
act({key:'tripCast',area:9,action:0,attempt:target.q,issue:0,family:'F01',option:String(target.flow.start)})
const suspended=structuredClone(tides(g.state).journal.run)
let maxPages=0,maxSize=0
for(const id of [2,3,4,5,6,7,0,1,2,3,4,5]){
 voyage(g,id)
 g.reload()
 const book=tides(g.state)
 assert.deepEqual(chart(book,8),saved)
 assert.deepEqual(book.journal.run,suspended)
 assert.deepEqual(choices(book),[book.atlas.lap-1,8,9])
 maxPages=Math.max(maxPages,Object.keys(book.journal.pages).length)
 maxSize=Math.max(maxSize,Buffer.byteLength(JSON.stringify(book.journal)))
}
assert.equal(maxPages,3)
const restored=inspectArchive(archive(g.state),g.state.mode)
assert.deepEqual(tides(restored),tides(g.state))
console.log('PERSISTENCE',{commits,lap:tides(restored).atlas.lap,maxPages,maxSize})
