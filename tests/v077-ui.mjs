import assert from 'node:assert/strict'
import {flights} from './v078-flights.mjs'
import {launch} from './browser.mjs'
import {island} from './v031-play.mjs'
import {play} from './seas-fixtures.mjs'
import {album} from './v025-fixtures.mjs'
import {needsPractice,drills} from '../src/domain/companions.ts'
import {nativePath} from '../src/domain/relay.ts'
import {ringView} from '../src/domain/starRing.ts'
import {present} from '../src/ui/model.ts'
import {at,travel,startFrom,storyFrom} from './v076-crew.mjs'
import {watch} from '../src/domain/pennants.ts'
import {next,beats,use,readArg} from './v076-fixtures.mjs'
import {lightAll,nextBow,runArrow,solution} from './v077-fixtures.mjs'
const g=play(album)
g.act('crew')
for(const id of Object.keys(g.state.growth.families)){
 if(needsPractice(g.state,id))for(const key of drills[id])g.act('rehearse',{family:id,key})
 for(let action=g.state.growth.families[id];action<3;action++)g.act('evolve',{family:id,action,key:'aboard',option:nativePath(id)})
}
g.act('harbor')
const six=travel(startFrom(g.state),6),deep=lightAll(six)
const br=await launch()
try{
 const {p,hit,load,read,btn,snap,reload,close}=await island(br,390,844,process.argv.includes('--v090')?'features90':process.argv.includes('--v080')?'features80':process.argv.includes('--v079')?'features79':process.argv.includes('--v078')?'features78':'features77',true)
 const sizes=[[320,568],[640,294],[844,390],[1366,768],[390,844]]
 let checks=0
 async function matrix(label,kind,after){
   for(const [width,height] of sizes){
     await p.setViewportSize({width,height});await p.waitForTimeout(250)
     await snap(label+'-'+width)
     const ids=await p.locator('button[data-action]:enabled').evaluateAll(ns=>ns.map(n=>[n.dataset.action,n.getBoundingClientRect().toJSON()]))
     assert.ok(ids.length)
     for(const [k,r] of ids){
       if(!/^(wind77|wind78|dock78|sky|plain77|archer-|lead70-)/.test(k))continue
       assert.ok(r.width>=36&&r.height>=36,JSON.stringify([k,r.width,r.height,label,width]))
       for(const [other,t] of ids)if(k!==other){
         const w=Math.min(r.right,t.right)-Math.max(r.x,t.x)
         const h=Math.min(r.bottom,t.bottom)-Math.max(r.y,t.y)
         assert.ok(w<1||h<1,JSON.stringify({k,other,w,h,width,label}))
       }
     }
     if(kind==='pair'){
       const m=present(await read())
       assert.equal(m.openings.length,2)
       const [x,y]=m.openings.map(o=>ids.find(([k])=>o.id===k)?.[1])
       assert.ok(x&&y&&x.x<y.x&&Math.abs(x.y-y.y)<1,JSON.stringify([width,label,ids.map(t=>t[0])]))
       assert.deepEqual(m.openings.map(o=>o.route),['blue','gold'])
     }else if(kind==='bow'){
       const arrows=ids.filter(([id])=>/^wind7[78]-/.test(id)).sort((a,b)=>a[1].x-b[1].x)
       assert.deepEqual(arrows.map(x=>+x[0].at(-1)),[0,1])
     }
     checks++
   }
   console.log('PASS',label,checks)
 }
 for(const stage of ['1-4','2-2','3-2','4-2']){
   const root=startFrom(g.state,stage)
   const a=next(root).state
   await load(a)
   await matrix(stage,'pair')
   for(const gold of [false,true]){
     const battle=next(root)
     const {back}=watch(battle.state.activity)
     for(const pair of beats(battle.state.activity,gold))use(battle,...pair)
     const before=battle.state,slot=readArg(before.activity).option
     await load(before)
     const label=stage+(gold?'-gold':'-blue')
     await snap(label+'-before')
     const lane=async(id)=>await btn(id).getAttribute('aria-label')
     const wire=await lane('prism73-'+before.activity.active+'-'+slot)
     assert.ok(wire&&wire.includes('通往'))
     await hit('swap-'+back,640)
     const current=await read(),arrow=readArg(current.activity)
     assert.equal(current.activity.active,back)
     assert.equal(arrow.option[0],slot)
     await snap(label+'-after')
     const start=(gold?'twin75-'+back+'-x-':'prism73-'+back+'-')+slot
     assert.ok((await lane(start)).endsWith(wire))
     await hit(start,540)
     if(gold){
       assert.equal((await read()).rev,current.rev)
       await hit('twin75-'+back+'-'+slot+'-'+arrow.option[1],580)
     }
     const done=await read()
     assert.equal(done.rev,current.rev+1)
     assert.equal(done.activity.turns[2].active,back)
     assert.equal(done.activity.turns[2].skill,present(before).lines.paths[+slot].skill)
     assert.deepEqual(done.study,current.study)
   }
   const m=present(a)
   for(const card of m.openings){
     await load(a);await hit(card.id,590)
     const s=await read()
     const t=s.activity.issued??s.activity.turns[0]
     assert.equal(s.activity.turns[0]?.active??s.activity.active,card.lead)
     assert.equal(t.skill,card.skill)
   }
 }
 await load(storyFrom(six).state);await matrix('before')
 await hit('skyTrial');await matrix('try')
 await load(nextBow(six).state);await matrix('short','bow')
 const ordinary=await read()
 await hit('plain77',830)
 const clear=await read()
 assert.equal(clear.activity.outcome,'clear')
 assert.equal(at(clear).ring,undefined)
 assert.deepEqual(clear.study,ordinary.study)
 const relay=!/V0\.77\./.test(await p.title())
 if(relay)await flights({deep,p,load,read,hit,snap,btn,reload,matrix})
 else{
   let parent=deep
   for(let i=0;i<6;i++){
     const a=nextBow(parent)
     await load(a.state)
     const saved=await read(),v=ringView('2-2',at(parent))
     if(i===0||i===2||i===3)await matrix('step'+i,'bow')
     const d=Number(solution(v.track,v.line)[v.line.length])
     const family=a.state.activity.party[d>>1]
     await hit('archer-'+family)
     assert.deepEqual(await read(),saved)
     await snap('aim'+i)
     const id='wind77-'+family+'-'+(d%2)
     if(i===2){
       await p.evaluate(()=>{
         const save=IDBObjectStore.prototype.put
         IDBObjectStore.prototype.put=function(){
           IDBObjectStore.prototype.put=save
           throw new DOMException('full','QuotaExceededError')
         }
       })
       await hit(id)
       await btn('retry').waitFor({state:'attached',timeout:4500})
       assert.deepEqual(await read(),saved)
       await hit('retry',950)
     }else await hit(id,850)
     const latest=await read()
     assert.equal(latest.rev,saved.rev+1)
     assert.deepEqual(latest.study,saved.study)
     parent=runArrow(a,d)
     assert.deepEqual(at(latest),at(parent))
     await snap('end'+i)
   }
   await reload();await hit('raceAgain')
   await hit('skyBook');await matrix('crown')
   await hit('skyWind');await matrix('overview')
   await hit('skyHistory');await matrix('history')
   await hit('skyBack');await hit('skyBack')
   assert.equal(at(await read(),'2-2').ring.crowns,1)
 }
 await close()
 console.log('PASS 4 ports both colours, 8 fixed circuits through crew swaps, 6 shots, retry, restore and '+checks+' screens')
}finally{await br.close()}
