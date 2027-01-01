import assert from 'node:assert/strict'
import test from 'node:test'
import {album} from './v025-fixtures.mjs'
import {normal} from './v076-fixtures.mjs'
import {routes} from './v070-fixtures.mjs'
import {studyLeg} from '../src/domain/lanternTargets.ts'
import {starDuo,tides} from '../src/domain/currentCharts.ts'
import {ringCourse} from '../src/domain/ringWaters.ts'
import {drift} from '../src/domain/lanterns.ts'
import {play} from './seas-fixtures.mjs'
import {present} from '../src/ui/model.ts'
import {focusMove} from '../src/ui/actionGuide.ts'
import {restoreSheet,sheetValue} from '../src/ui/paper.ts'
import {archive,inspectArchive} from '../src/platform/archive.ts'

const start=node=>{
  const g=play(album)
  if(g.state.voyage.screen==='finish')g.act('harbor')
  return normal(node,g.act('sail',{node}),'coast993').state
}
test('伙伴划向招式与分别点选同效，预演使用所选伙伴，不接受错席、第三棒、重复和越权',()=>{
 let checked=0,different=0
 for(const node of ['2-1','2-4','3-2','3-4','4-2','4-5']){
   let state=start(node)
   for(let i=0;i<2;i++){
     const m=present(state)
     assert.ok(m.reselect)
     for(const [index,pet] of m.party.entries()){
       if(pet.id===m.player.id)continue
       for(const expected of m.swaps[index]){
         const skill=expected.skill
         const preview=focusMove({panel:'play',model:m,pressed:'',hover:skill,castingMate:{id:'quickCrew-'+pet.id,rev:state.rev}})
         assert.deepEqual(preview,expected)
         const original=m.options.find(q=>q.skill===skill)
         different+=Number(original.health!==preview.health||original.fog!==preview.fog||original.energy!==preview.energy)
         const batched=play(state),two=play(state)
         const order={key:'hand998',action:i,family:pet.id,skill}
         for(const bad of [{action:i+1},{family:'F00'},{family:m.player.id},{option:'x'},{skill:'special'}])batched.no('attack',{...order,...bad})
         two.act('switch',{family:pet.id});two.act('attack',{skill})
         batched.act('attack',order);batched.no('attack',order)
         assert.equal(batched.state.rev,state.rev+1)
         if(two.state.activity.issued){two.pick();batched.pick()}
         assert.deepEqual(batched.state.activity,two.state.activity)
         assert.deepEqual(batched.state.growth,two.state.growth)
         assert.deepEqual(batched.state.study,two.state.study)
         assert.equal(batched.state.activity.fog,preview.fog)
         assert.equal(batched.state.activity.health,preview.health)
         assert.equal(batched.state.activity.energy,preview.energy)
         checked++
       }
     }
     const g=play(state)
     g.act('attack',{skill:'light'})
     if(g.state.activity.issued)g.pick()
     state=g.state
   }
   play(state).no('attack',{key:'hand998',action:2,family:state.activity.party[1],skill:'light'})
 }
 assert.ok(different>0)
 console.log({checked,different})
})
test('草稿值零、发题、版本、损坏、教材和形状校验不影响正式存档',()=>{
 const g=play(start('3-2'))
 const s=g.act('attack',{skill:'light'})
 const saved=structuredClone(s),m=present(s)
 // This unit isolates a numeric scratch sheet. The browser case uses the real zero-axis card.
 m.task={...m.task,format:'number'}
 const u={model:m,draft:'0',marks:[0,1],keyDesk:m.task.issue},set=sheetValue(s,u)
 const fresh={model:m}
 restoreSheet(s,fresh,set)
 assert.equal(fresh.draft,'0')
 assert.deepEqual(fresh.marks,[0,1])
 for(const update of [{rev:0},{lap:3},{activity:{...s.activity,issued:{...s.activity.issued,issue:9999}}}]){
    const blank={model:m};restoreSheet({...s,...update},blank,set);assert.deepEqual(blank,{model:m})
 }
 for(const text of ['','[',JSON.stringify({...JSON.parse(set),marks:[-1]}),JSON.stringify({...JSON.parse(set),draft:'invalid'})]){
    const blank={model:m};restoreSheet(s,blank,text);assert.equal(blank.draft,undefined)
 }
 assert.deepEqual(s,saved)
 const file=archive(s)
 assert.equal(JSON.parse(file).version,'0.99.12')
 assert.ok(inspectArchive(file.replace('"version":"0.99.12"','"version":"0.99.6"'),s.mode))
})
test('逐程核验新默认，上一程两种先手的每条最短路都可躲开，已在途不改',()=>{
 const cache=new Map()
 function best(card,pilot){
   const c=ringCourse(pilot,card)
   const key=[...c.lamps,c.buoy,c.rock,c.side,pilot,c.mate].join('/')
   if(!cache.has(key))cache.set(key,routes(pilot,card).filter(t=>t.length===c.par))
   return cache.get(key)
 }
 let repeats=0,samples=0,forced=0,original=0,chain=0,prior
 for(let page=0;page<tides;page++){
   const card=6+3*page,prev=6+3*((page+tides-1)%tides)
   const pilots=starDuo(card),initial=best(card,pilots[0])
   const prevPilots=starDuo(prev),prevSet=best(prev,prevPilots[0])
   if(page&&prevSet.some(p=>initial.includes(p)))original++
   const pick=first=>studyLeg({relay:{page,rows:[],previous:[first]}}).pilot
   for(const pilot of prevPilots)for(const path of best(prev,pilot)){
     const first={bay:'old',water:0,star:0,pilot,path,card:prev}
     const actual=pick(first)
     samples++
     if(initial.includes(path))repeats++
     assert.equal(actual,pilots[+initial.includes(path)])
     if(best(card,actual).includes(path))forced++
     const manual={...first,pilot:pilots[1],card}
     assert.equal(studyLeg({relay:{page,rows:[],last:manual,previous:[first]}}).pilot,manual.pilot)
   }
   const pilot=prior?pick(prior):pilots[0],path=best(card,pilot)[0]
   if(prior?.path===path)chain++
   prior={bay:'old',water:0,star:0,pilot,path,card}
   assert.ok(drift(prior)?.completed)
 }
 assert.equal(original,7442)
 assert.ok(repeats>0)
 assert.equal(forced,0);assert.equal(chain,0)
 console.log({tides,samples,original,repeats,forced,chain})
})
