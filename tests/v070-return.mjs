// Continue an unmodified six-crown save from the new-profile browser run.
// Every move thereafter is a real tap. Do not seed an album or a relay score.
import {existsSync,readFileSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {launch,tap} from './browser.mjs'
import {island} from './v031-play.mjs'
import {pilots,solutions} from './v069-fixtures.mjs'
import {routes} from './v070-fixtures.mjs'
import {starDuo} from '../src/domain/currentCharts.ts'
import {mastered,relayScore} from '../src/domain/lanterns.ts'

const base='artifacts/v070/'
const from=process.env.CROWN_SAVE??['packaged/final','release','final','packaged/release'].map(k=>base+k+'/touch-fast/six-save.json').find(f=>existsSync(f))
assert.ok(from,'Run npm run campaign:v070 first')
const seed=JSON.parse(readFileSync(from,'utf8'))
assert.equal(seed.growth.clears.length,24)
assert.equal(seed.voyage.lanterns.night,undefined)
const br=await launch()
try{
 const {p,go,load,read,snap,close,reload,btn}=await island(br,390,844,'return70',true)
 const hit=id=>tap(p,id,115)
 const draw=async(k,path)=>{
   await hit('launchRing')
   for(let j=0;j<path.length;j++)await hit('gate-'+k+'-'+k%3+'-'+path.slice(0,j)+'-'+parseInt(path[j],12))
   await btn('nightShelf').waitFor({state:'visible',timeout:5000})
 }
 await load(seed)
 await go('arcade','lampNight','ringBook')
 let n=0
 for(const id of pilots){
   await hit('album-'+id)
   for(let k=0;k<6;k++){
     await hit('ring-'+k)
     await draw(k,solutions(id,k)[0])
     await hit('nightShelf')
     n++
     if(n===30||n===59||n===60)await snap('album-'+n)
     if(n===59)assert.equal(await btn('relayBook').count(),0)
   }
   const l=(await read()).voyage.lanterns
   assert.equal(Object.keys(l.night.album).length,n)
   console.log('GOLD',id,n)
 }
 const master=await read()
 assert.ok(mastered(master.voyage.lanterns))
 writeFileSync(base+'return70/master.json',JSON.stringify(master))
 await reload()
 await go('arcade','lampNight','ringBook','relayBook')
 for(let k=6;k<=11;k++){
   const n=+(k<8||k===10),pilot=starDuo(k)[n],path=routes(pilot,k)[0]
   if(k===9){
     const copy=(await read()).voyage.lanterns.relay.previous[2].path
     assert.ok(starDuo(k).every(f=>!routes(f,k).includes(copy)))
   }
   await hit('order-'+n)
   await snap('stage-'+k)
   await draw(k,path)
   await snap('win-'+k)
   console.log('STAR',k,pilot,path)
   await hit('ringAgain')
   if(k%3===2){
     const end=await read()
     assert.deepEqual(relayScore(end.voyage.lanterns.relay.rows),{golds:3,extra:0})
     await snap('three-'+k)
     await go('bestTide','nextTrace')
     await snap('record-'+k)
     await go('leaveTrace','newTide')
   }
 }
 const end=await read()
 assert.equal(end.voyage.lanterns.relay.page,2)
 assert.deepEqual(end.voyage.lanterns.best,seed.voyage.lanterns.best)
 assert.deepEqual(end.study,seed.study)
 assert.deepEqual(end.growth,seed.growth)
 assert.deepEqual(end.voyage.homeward,seed.voyage.homeward)
 writeFileSync(base+'return70/end.json',JSON.stringify(end))
 await close()
 console.log('PASS T152 from actual two-chapter save',from,'60 gold and 2 three-stage voyages')
}finally{await br.close()}
