import assert from 'node:assert/strict'
import {launch} from './browser.mjs'
import {island} from './v031-play.mjs'
import {album} from './v025-fixtures.mjs'
import {startFrom,travel,storyFrom,at,sailOne,makeTeam} from './v076-crew.mjs'
import {present} from '../src/ui/model.ts'
import {chartCourse} from '../src/domain/skyCourse.ts'

const first=startFrom(album),early=storyFrom(first).state,base=travel(first,6)
const source=storyFrom(base).state
let end=base
const shots=[]
for(let i=0;i<18&&at(end).sky.lights<3;i++){
 const before=end
 end=sailOne(end,makeTeam(end))
 if(at(end).sky.lights>at(before).sky.lights)shots.push(end)
}
assert.equal(shots.length,3)
const br=await launch()
try{
 const {p,load,read,hit,btn,snap,close,reload}=await island(br,390,844,'features76',true)
 const count=async id=>btn(id).count()
 let checked=0
 async function matrix(id){
  for(const [width,height] of [[320,568],[640,294],[844,390],[1366,768],[390,844]]){
   await p.setViewportSize({width,height});await p.waitForTimeout(290)
   await snap(id+'-'+width)
   const boxes=await p.locator('button[data-action]:enabled').evaluateAll(ns=>ns.map(n=>[n.dataset.action,n.getBoundingClientRect().toJSON()]))
   assert.ok(boxes.length)
   for(const [k,a] of boxes){
     if(!k.startsWith('sky'))continue
     assert.ok(a.width>=36&&a.height>=36,JSON.stringify([width,id,k,a.width,a.height]))
     for(const [other,b] of boxes)if(other!==k){
       const x=Math.min(a.right,b.right)-Math.max(a.x,b.x),y=Math.min(a.bottom,b.bottom)-Math.max(a.y,b.y)
       assert.ok(x<1||y<1,JSON.stringify([width,id,k,other,x,y]))
     }
   }
   checked++
  }
  console.log('PASS UI',id,checked)
 }
 await load(early)
 const savedEarly=await read()
 await matrix('early')
 await hit('skyTrial')
 await matrix('trial')
 const course=present(early).skyPort.course
 let path=''
 for(let i=0;i<3;i++){
   const d=chartCourse(course,path)
   const k=d.choices.find(v=>v.gain===2&&!v.used)??d.choices[0]
   await hit(k.gain===2?'skyTwo':'skyOne')
   path+=k.gain
   await snap('dot'+(i+1))
   assert.deepEqual(await read(),savedEarly)
 }
 await hit('skyUndo')
 await snap('undo')
 await hit('skyBack')
 assert.deepEqual(await read(),savedEarly)
 await hit('skyTrial')
 await reload()
 assert.equal(await count('skyTrial'),1)
 await load(source)
 await matrix('sky')
 await hit('skySeat-'+source.growth.squad[0])
 await matrix('bench')
 await hit('skyBack')
 await load(storyFrom(shots[0]).state)
 const before=await read(),m=present(before),aim=m.skyPort.aim
 assert.ok(!before.growth.squad.includes(aim))
 await matrix('spare')
 await hit('skyJoin-'+aim)
 await matrix('replace')
 const outgoing=before.growth.squad[0]
 await p.evaluate(()=>{
   const fn=IDBObjectStore.prototype.put
   IDBObjectStore.prototype.put=function(){
     IDBObjectStore.prototype.put=fn
     throw new DOMException("full","QuotaExceededError")
   }
 })
 await hit('skySeat-'+outgoing)
 await btn('retry').waitFor({state:'attached',timeout:4500})
 assert.deepEqual(await read(),before)
 await snap('failed')
 await hit('retry',850)
 await reload()
 const after=await read()
 assert.equal(after.rev,before.rev+1)
 assert.deepEqual(after.study,before.study)
 assert.equal(after.nextIssue,before.nextIssue)
 assert.equal(after.growth.squad[0],aim)
 assert.equal(present(after).skyPort.aim,aim)
 await snap('joined')
 // Invite a second reserve when roster order differs from active positions.
 await hit('skySeat-'+aim)
 await hit('skyBack')
 await load(storyFrom(shots[1]).state)
 const third=present(await read())
 const invited=third.skyPort.aim
 assert.ok(!third.party.some(t=>t.id===invited))
 await hit('skyJoin-'+invited)
 const seats=await p.locator('button[data-action^="skySeat-"]:enabled').evaluateAll(ns=>ns
   .sort((a,b)=>a.getBoundingClientRect().left-b.getBoundingClientRect().left).map(n=>n.dataset.action.slice(8)))
 assert.deepEqual(seats,third.party.map(t=>t.id))
 await snap('ordered')
 await hit('skySeat-'+seats[0])
 assert.deepEqual((await read()).growth.squad,[invited,...seats.slice(1)])
 await load(after)
 await hit('skyTrial')
 await hit('skyTwo')
 await hit('land',620)
 const game=await read()
 assert.equal(game.activity.roundsDone,0)
 assert.deepEqual(game.growth.squad,after.growth.squad)
 const v=present(game)
 assert.equal(v.race.weave.sky.aim,aim)
 assert.deepEqual(v.race.weave.sky.gold,present(after).skyPort.gold)
 await snap('start')
 for(const [i,s] of shots.entries()){await load(s);await snap('won'+(i+1))}
 await hit('raceAgain')
 await hit('skyBook')
 await matrix('album')
 await hit('skyPage-0')
 await matrix('portrait')
 await hit('skyBack')
 await hit('skyBack')
 for(const node of ['1-4','4-2']){
   await load(storyFrom(travel(startFrom(album,node),6)).state)
   await matrix(node)
   await hit('land',600);await snap('ready-'+node)
 }
 await close()
 console.log('PASS',checked,'screen checks, trial, undo, switch and retry, third star and album')
}finally{await br.close()}
