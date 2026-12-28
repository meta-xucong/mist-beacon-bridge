import assert from 'node:assert/strict'
import {tide,course,stroke,keepsakes,grade} from '../src/domain/tides.ts'
import {codeOf} from '../src/domain/homeward.ts'
import {decide} from './v058-pilot.mjs'

// Start at the very same map that was just played. No fixture, save mutation,
// step skip or hidden first-turn hint. Read each move and the committed result.
export async function surfRoute({p,hit,read,pic,log,solo}){
 const seed=await read(),crew=Object.keys(seed.growth.families).map(codeOf),lead=codeOf(seed.growth.squad[0])
 const book=keepsakes(seed)
 let casts=0
 assert.equal(book.badges.filter(v=>v.level).length,4)
 await hit('coatRoom')
 await pic('coat-arrival')
 await hit('coat-1')
 await pic('coat-worn')
 await hit('chartTides')
 await pic('tides')
 for(const i of [0,0,0,0,1,2,3,4,5,6,7,8,9,10]){
   const s=await read(),r=course(i,s.voyage.tides?.ports?.[i])
   let b=tide(i,r),f=lead
   await hit('ride-'+i)
   if(i===0||i===4||i===10)await pic('flow-'+r.q)
   while(!b.end){
     const pick=solo?{j:b.flow.start,f}:decide(b,crew,r.v===60)
     if(f!==pick.f){
       f=pick.f
       await hit('rider-'+f,189)
     }
     if(b.step===1&&[0,4,10].includes(i))await pic('link-'+r.q)
     const j=pick.j,after=stroke(b,f,j).next
     await hit(['strike',b.q,b.step,f,j].join('-'),after.end?391:263)
     const row=(await read()).voyage.tides.ports[i]
     assert.deepEqual(tide(i,after.won?row.last:row.live),after)
     b=after
   }
   const state=await read(),row=state.voyage.tides.ports[i]
   assert.ok(b.won)
   if(solo)assert.ok(grade(b)<3)
   const result={i,q:r.q,mode:b.kind,hits:b.hits,moves:b.step,hearts:b.hearts,relay:b.relay,grade:grade(b),broken:b.broken,log:row.last.log}
   casts+=b.step
   log('flow',result);console.log('FLOW',JSON.stringify(result))
   if(i===0||i===10)await pic('tide-end-'+r.q)
   await hit('back')
 }
 await pic('tide-collection')
 await hit('back')
 await hit('stream-1')
 await pic('wake')
 await hit('back')
 const last=await read(),show=keepsakes(last)
 assert.equal(show.visits,11)
 assert.equal(show.count,13)
 assert.equal(show.wake,1)
 assert.equal(show.badge,1)
 if((process.argv.includes('--v063')||process.argv.includes('--v062')||process.argv.includes('--v061')))assert.equal(casts,solo?112:60)
 if(solo)assert.equal(show.gold,0)
 else if((process.argv.includes('--v063')||process.argv.includes('--v062')||process.argv.includes('--v061')))assert.equal(show.gold,9)
 else if(process.argv.includes('--v060'))assert.ok(show.gold>0&&show.gold<=show.count)
 else assert.ok(show.gold>=10)
 assert.deepEqual(seed.study,last.study)
 assert.deepEqual(seed.growth,last.growth)
 assert.deepEqual(seed.voyage.homeward,last.voyage.homeward)
 await hit('close')
 await pic('dressed-ship')
 await hit('go-homeward')
 console.log('PASS untouched study and ordinary records. 11 ports + 3 revisits, 4 crests,',show.gold,'gold in',show.count, 'records')
}
