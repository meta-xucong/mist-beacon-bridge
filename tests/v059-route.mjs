// Continue the fresh adaptive playthrough. All progress is made by browser input.
import {fileURLToPath} from 'node:url'
import {appendFileSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {codeOf} from '../src/domain/homeward.ts'
import {course,tide,keepsakes,grade} from '../src/domain/tides.ts'
import {decide,options} from './v058-pilot.mjs'
import {plan,goldRun} from './v060-pilot.mjs'
import {steer} from './v059-steer.mjs'

export async function starJourney({p,read,hit,folder}){
 const seed=await read(),crew=Object.keys(seed.growth.families).map(codeOf)
 const pic=id=>p.screenshot({path:folder+id+'.png',scale:'css'})
 const path=folder+'night.ndjson'
 writeFileSync(path,'')
 const version=process.argv.some(a=>/^--v\d{3}$/.test(a)&&Number(a.slice(3))>=60)
 let visits=0,casts=0,retries=0
 async function visit(i,goal,finisher){
   const state=await read(),port=state.voyage.tides.ports[i],view=keepsakes(state)
   const retry=version&&goal===undefined?view.rows[i].scores.findIndex(x=>x.grade&&x.grade<3):-1
   await hit('ride-'+i)
   if(retry>=0){
     await hit('polish-'+retry)
     if(!retries++)await pic('replay')
   }
   const r=course(i,(await read()).voyage.tides.ports[i])
   let b=tide(i,r),f=codeOf(state.growth.squad[0])
   const kind=view.stars?.race?.kind
   // The preceding 14 crossings used only current previews. Now deliberately
   // plan complete lines, checking every input against the committed state.
   const target=!version?null:goal===undefined?goldRun(r.q,crew):
     plan(r.q,crew,{kind,goal,finish:finisher,budget:750})??
     plan(r.q,crew,{kind,goal,finish:finisher,gold:false,budget:1000})??
     plan(r.q,crew,{goal,finish:finisher,gold:false,budget:1200})
   if(version&&goal===undefined)assert.ok(target,'no planned gold '+r.q)
   if(goal!==undefined)await pic('star-port-'+visits+'-'+i)
   while(!b.end){
     let pick=goal===undefined?decide(b,crew):steer(b,goal,crew)
     if(target){
       const pair=target.log.slice(b.step*2,b.step*2+2)
       pick=options(b,[+pair[0]]).find(m=>m.j===+pair[1])
     }else if(finisher!==undefined){
       const moves=options(b,[finisher])
       const winning=moves.find(m=>m.next.won&&m.next.pilots[goal]>=0&&!m.hearts)
       if(winning)pick=winning
       else if(pick.next.won)pick=moves.find(m=>m.j===b.flow.start)
     }
     if(f!==pick.f){f=pick.f;await hit('rider-'+f,162)}
     const after=pick.next
     await hit(['strike',r.q,b.step,f,pick.j].join('-'),after.end?326:209)
     const next=await read(),row=next.voyage.tides.ports[i]
     const proof=retry>=0?(after.won?row.best[retry]:row.polish):(after.won?row.last:row.live)
     assert.deepEqual(tide(i,proof),after)
     if(retry>=0)assert.equal(port.last.q,row.last.q)
     casts++;b=after
   }
   visits++
   assert.ok(b.won)
   const a=keepsakes(await read())
   if(version&&goal===undefined)assert.equal(grade(b),3)
   const out={i,q:r.q,goal,retry,kind,pearls:(a.stars?.lap>view.stars?.lap?a.stars.caught:a.stars?.race)?.pearls,steps:b.step,grade:grade(b),hearts:b.hearts,medals:a.gold,stars:a.stars?.route.lights.length,lap:a.stars?.lap}
   appendFileSync(path,JSON.stringify(out)+'\n')
   console.log('NIGHT',JSON.stringify(out))
   return a
 }
 await hit('coatRoom')
 await hit('chartTides')
 let c=keepsakes(seed)
 for(let round=0;c.gold<33&&round<12;round++){
   for(let i=0;i<11&&c.gold<33;i++){
     if(c.rows[i].scores.every(x=>x.grade===3))continue
     c=await visit(i)
     if(c.gold<33)await hit('back')
   }
 }
 assert.equal(c.gold,33)
 assert.equal(c.stars.lap,0)
 await pic('all-gold')
 await hit('wearNew')
 await hit('nightChart')
 await pic('night-start')
 for(const [n,d] of [1,0,1].entries()){
   const g=c.stars.gates[d]
   c=await visit(g.i,g.goal)
   assert.equal(c.stars.route.lights.length,(n+1)%3)
   await pic('star-result-'+n)
   await hit('nightChart')
 }
 assert.equal(c.stars.recent.id,5)
 await pic('night-next')
 await hit('pattern-5')
 if(process.argv.includes('--all-stars')){
   for(const pattern of [0,1,2,3,4,6,7]){
     for(let n=0;n<3;n++){
       const g=c.stars.gates[pattern>>n&1]
       c=await visit(g.i,g.goal)
       assert.equal(c.stars.route.lights.length,(n+1)%3)
       await hit('nightChart')
     }
     assert.equal(c.stars.recent.id,pattern)
     if(version)console.log('WHALE',JSON.stringify(c.stars.caught))
     await pic('sky-'+pattern)
   }
   assert.equal(c.stars.best.filter(Boolean).length,8)
   const chase=c.stars.chase
   assert.ok(chase)
   for(let n=0;n<3;n++){
     const g=c.stars.gates[0]
     c=await visit(g.i,g.goal,chase[n])
     await pic('closer-'+n)
     await hit('nightChart')
   }
   assert.deepEqual(c.stars.comet,chase)
   assert.ok(c.stars.justWon)
   assert.equal(c.stars.wear,5)
   console.log('PASS 8 constellations, chase',chase,JSON.stringify(c.stars.recent))
   await pic('sky-comet')
   if(version){
     assert.ok(c.stars.whales.every(Boolean))
     await hit('whaleBook');await pic('friends')
     const k=(c.stars.escort+1)%3
     await hit('escort-'+k);await pic('new-friend')
     await hit('escort-3')
     assert.equal(keepsakes(await read()).stars.escort,3)
     await hit('escort-2');await hit('whaleBook')
     assert.equal(keepsakes(await read()).stars.escort,2)
     console.log('PASS owned all three, switch, put away, take twins sailing; original retries',retries)
   }
 }
 await hit('back')
 await hit('back')
 await hit('close')
 await pic('night-harbor')
 const end=await read()
 assert.equal(keepsakes(end).stars.wear,5)
 assert.deepEqual(end.study,seed.study)
 assert.deepEqual(end.growth,seed.growth)
 assert.deepEqual(end.voyage.homeward,seed.voyage.homeward)
 console.log('PASS fresh 33 gold + 3 lights + whale, extra ports and casts:',visits,casts)
 if(process.argv.includes('--all-stars')){
   // Open the very same played state under a separate storage origin using
   // the release HTML. A version change must preserve the earned log exactly.
   const {island}=await import('./v031-play.mjs')
   const verify=await island(p.context().browser(),390,844,process.argv.includes('--rerun')?'reopen-earlier':'reopen',false)
   try{
     await verify.load(end,process.env.PLAY_URL?.startsWith('file:')?fileURLToPath(process.env.PLAY_URL):undefined)
     assert.deepEqual((await verify.read()).voyage.tides,end.voyage.tides)
     await verify.go('go-homeward','coatRoom','nightChart')
     await verify.snap('recovered')
     const c=keepsakes(await verify.read()).stars
     assert.ok(c.justWon&&c.comet&&c.wear===5&&c.best.every(Boolean))
     console.log('PASS release copy readback, pinned whale, comet, all eight patterns')
     if(process.argv.some(a=>/^--v\d{3}$/.test(a)&&Number(a.slice(3))>=66)){
       const {chart,scoreLine,courseMap,representatives}=await import('../src/domain/voyageReplay.ts')
       const {duetLine}=await import('../src/domain/duet.ts')
       const t=end.voyage.tides,chart9=chart(t,8),route=courseMap(t.atlas,chart9).route
       const representative=representatives(t)[0]
       await verify.go('tripGallery')
       const label=await verify.btn('tripStar-0').getAttribute('aria-label')
       assert.ok(label.includes('第 '+(representative.page.lap+1)+' 趟'))
       await verify.go('tripStar-0','back','back','tripShelf','tripGoal-3','tripStart')
       assert.equal((await verify.read()).voyage.tides.journal.run.lap,8)
       console.log('PASS independent constellation and recent laps',representative.page.lap+1,9)
       for(const [n,l] of route.lights.entries()){
         if(n)await verify.hit('tripNext')
         const moves=duetLine(l.q,l.goal,chart9.teams[n])
         assert.ok(moves)
         for(let i=0;i<moves.length;i+=2){
           await verify.hit('rider-'+moves[i])
           await verify.hit(['strike',l.q,i/2,moves[i],moves[i+1]].join('-'))
         }
       }
       await verify.snap('duet')
       const finish=await verify.read()
       assert.deepEqual(finish.study,end.study)
       assert.deepEqual(finish.growth,end.growth)
       assert.deepEqual(finish.voyage.tides.atlas,t.atlas)
       const best=scoreLine(t.atlas,chart9,3,finish.voyage.tides.journal.run.logs)
       assert.equal(best.count,3)
       console.log('PASS played ninth duet after fresh save',best.steps,best.rows.map(r=>r.pair))
     }
   }finally{await verify.close()}
 }
 await hit('go-homeward')
}
