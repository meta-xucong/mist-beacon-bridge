import assert from 'node:assert/strict'
import {resolve} from 'node:path'
import {existsSync} from 'node:fs'
import {launch,status} from './browser.mjs'
import {island,current} from './v031-play.mjs'
import {ninth,duo} from './v063-fixtures.mjs'
import {milestones} from '../src/domain/achievements.ts'
import {chart,scoreLine} from '../src/domain/voyageReplay.ts'
import {startTide,stroke} from '../src/domain/tides.ts'
import {decide} from './v058-pilot.mjs'
const original=structuredClone(ninth)
delete original.voyage.tides.journal
const prior=resolve('dist/雾海灯塔队-V0.62.0.html'),release=resolve('dist/雾海灯塔队-V0.63.0.html')
const browser=await launch()
try{
 const {p,load,hit,go,read,reload,snap,close}=await island(browser,1366,768,'mouse63',false)
 p.useTouch=false
 console.log('Chrome',browser.version())
 const prev=existsSync(prior)
 await load(original,prev?prior:current)
 if(prev){
   assert.match(await p.title(),/0\.62\.0/)
   await go('go-homeward','coatRoom','nightChart')
   await snap('old')
 }
 await reload(existsSync(release)?release:current)
 assert.match(await p.title(),/0\.63\.0/)
 assert.deepEqual((await read()).voyage.tides,original.voyage.tides)
 await go('go-homeward','coatRoom','nightChart')
 await snap('current')
 await go('tripShelf','tripGoal-2','tripSave','tripStart')
 const a=original.voyage.tides.atlas,page=chart(original.voyage.tides,8)
 const play=async(logs,check,name)=>{
   for(const [i,log] of logs.entries()){
     for(let n=0;n<log.length;n+=2){
       await hit('rider-'+log[n],85)
       await hit('strike-'+[page.path[i].q,n/2,log[n],log[n+1]].join('-'),165)
       if(name==='fixed'&&i===1&&n===2)await snap('seen')
     }
     if(i<2)await hit('tripNext')
   }
   const s=await read()
   assert.deepEqual(milestones(original,s),[])
   assert.deepEqual(s.voyage.tides.atlas,a)
   assert.deepEqual(s.voyage.tides.ports,original.voyage.tides.ports)
   assert.deepEqual(s.voyage.tides.journal.run.logs,logs)
   assert.equal(scoreLine(a,page,2,logs).count,check)
   console.log(name,await status(p))
   assert.match(await status(p),new RegExp('本次 '+check+'/3'))
   await snap(name)
 }
 await play(['112110201222','11201020122211221221','102210221122112011211022'],1,'fixed')
 await hit('tripStart')
 await play(duo,3,'rotate')
 // Try planning the same pairs from the visible crest instead of alternating blindly.
 const smarter=page.path.map(({q},i)=>{
   const team=[+duo[i][0],+duo[i][2]]
   let b=startTide(q),log=''
   while(!b.end){
     const f=b.step<2?team[b.step]:decide(b,team).f
     const j=!b.step?b.flow.start:decide(b,[f]).j
     b=stroke(b,f,j).next
     log+=String(f)+j
   }
   assert(b.won)
   return log
 })
 const smarterScore=scoreLine(a,page,2,smarter)
 if(smarterScore.steps<24&&smarterScore.count===3){
    await hit('tripStart')
    await play(smarter,3,'refine')
 }
 const target=await read()
 await reload(existsSync(release)?release:current)
 await go('go-homeward','coatRoom','nightChart','tripShelf','tripContinue')
 assert.deepEqual((await read()).voyage.tides,target.voyage.tides)
 await close()
 console.log('PASS mouse, archive, upgrade from old binary:',prev,'visible choices',smarterScore.steps)
}finally{await browser.close()}
