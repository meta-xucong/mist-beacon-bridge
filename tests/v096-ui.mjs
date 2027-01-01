import assert from 'node:assert/strict'
import {launch} from './browser.mjs'
import {island} from './v031-play.mjs'
import {album} from './v025-fixtures.mjs'
import {board,fire,surge} from '../src/domain/homeward.ts'

const b=await launch()
const {p,go,load,hit,read,snap,close}=await island(b,390,844,'trial96',true)
const active=async()=>{
 const buttons=p.locator('button[data-action]:enabled')
 await buttons.first().waitFor({state:'attached',timeout:5500})
 return buttons.evaluateAll(bs=>bs.map(b=>b.dataset.action))
}
const act=async prefix=>{
  await p.locator('[data-action^="'+prefix+'"]:enabled').first().waitFor({state:'attached',timeout:4800})
   const keys=await active(),id=keys.find(x=>x.startsWith(prefix))
  assert.ok(id,prefix+' missing in '+keys)
  return id
}
const matrix=async name=>{
 for(const [width,height] of [[320,568],[771,221],[844,390],[1366,768],[390,844]]){
   await p.setViewportSize({width,height});await p.waitForTimeout(260)
   await snap(name+'-'+width)
   const boxes=await p.locator('button[data-action]:enabled').evaluateAll(bs=>bs.map(b=>b.getBoundingClientRect().toJSON()))
   boxes.forEach((a,i)=>{for(const c of boxes.slice(i+1))
     assert.ok(Math.min(a.right,c.right)-Math.max(a.x,c.x)<1||Math.min(a.bottom,c.bottom)-Math.max(a.y,c.y)<1,'overlap '+name+' '+width)})
 }
}
try{
 await load(album)
 await go('go-homeward','port-0')
 const id=await act('weigh-assist-')
 const before=await read()
 await hit(id)
 await matrix('first')
 for(const k of [1,0,1]){
   if((await active()).includes('wavePick-'+k))await hit('wavePick-'+k)
   const keys=await active()
   assert.deepEqual(keys.filter(x=>x.startsWith('takeWave-')),['takeWave-'+k+'-0'])
   assert(!keys.some(x=>x.startsWith('testWave-'+(1-k)+'-')))
   if(keys.includes('undoWave-'+k))await hit('undoWave-'+k)
   const echo=await act('testWave-'+k+'-')
   await go(echo,'undoWave-'+k,echo)
   assert.deepEqual(await read(),before)
 }
 await matrix('echo')
 await hit('foldWave')
 assert.deepEqual(await read(),before)
 await go(id,'testWave-1-2','takeWave-1-0')
 const committed=await read(),run=committed.voyage.homeward.ports[0].run
 const [f,j]=id.split('-').slice(-2).map(Number)
 assert.equal(run.log.length,3)
 assert.deepEqual(board(0,run),fire(board(0,{...run,log:''}),f,j,0))
 assert.deepEqual(committed.study,before.study)
 await hit(await act('continueWave-'),600)
 assert.equal((await read()).voyage.homeward.ports[0].run.log.length,6)
 console.log('PASS 5 sizes, two independent previews, cancel does not write, commit only first, optional follow-up')
 // Run the same port without the follow-up and deliberately miss the three-star target.
 await load(album)
 await go('go-homeward','port-0',id,'takeWave-1-0')
 let r=board(0,run)
 while(!r.end){
   assert.ok(r.step<18,'no progress on replay')
   if((await active()).includes('helmTeam'))await hit('helmTeam')
   if(!(await active()).includes('crystal-'+r.step+'-'+surge(r)))await hit(await act('bring-'))
   await hit('crystal-'+r.step+'-'+surge(r),570)
   r=board(0,(await read()).voyage.homeward.ports[0].run)
 }
 const earned=await read()
 await go('showPort','compareTurn')
 await snap('compare-before')
 for(const k of [0,1]){
   if((await active()).includes('wavePick-'+k))await hit('wavePick-'+k)
   const trial=(await active()).find(key=>key.startsWith('testWave-'+k+'-'))
   if(k===0)assert.ok(trial)
   if(trial)await hit(trial)
   else assert.equal((await active()).some(key=>key.startsWith('undoWave-')),false)
   assert.equal(await p.locator('[data-action^="takeWave-"]').count(),0)
   assert.deepEqual(await read(),earned)
 }
 await snap('compare-after')
 await hit('foldWave')
 assert.deepEqual(await read(),earned)
 console.log('PASS both post-voyage branches stay read-only')
}finally{await close();await b.close()}
