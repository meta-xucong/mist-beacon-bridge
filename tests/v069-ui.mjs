import assert from 'node:assert/strict'
import {existsSync} from 'node:fs'
import {resolve} from 'node:path'
import {launch} from './browser.mjs'
import {island} from './v031-play.mjs'
import {album} from './v025-fixtures.mjs'
import {board,fire,emptyRun,surge} from '../src/domain/homeward.ts'
import {bowView,needsMove,pilots} from '../src/domain/starBow.ts'
import {opener,crowns,solutions} from './v069-fixtures.mjs'
import {ringId} from '../src/domain/lanterns.ts'

const b=await launch()
try{
 const {p,go,load,hit,btn,read,snap,close,reload}=await island(b,390,844,'features',true)
 const act=async prefix=>p.locator('button[data-action^="'+prefix+'"]:enabled').first().getAttribute('data-action',{timeout:3000})
 const resize=async(w,h)=>{await p.setViewportSize({width:w,height:h});await p.waitForTimeout(290)}
 const matrix=async key=>{
   for(const [x,y] of [[320,568],[640,294],[844,390],[1366,768],[390,844]]){
     await resize(x,y);await snap(key+'-'+x)
   }
 }
 const s=crowns(),prior=resolve('dist/雾海灯塔队-V0.68.0.html')
 if(existsSync(prior)){
   // Generate an old-format profile. V0.68 never wrote a weave receipt.
   const legacy=structuredClone(s)
   for(const port of Object.values(legacy.voyage.homeward.ports))delete port.weave
   await load(legacy,prior);await go('arcade','lampNight')
   assert.equal(await btn('ringBook').count(),0)
   await reload()
 }else await load(s)
 await go('arcade','lampNight')
 const old=await read()
 await snap('book')
 await hit('bank-1')
 await snap('fork')
 await hit(await act('tryL-'))
 await snap('ghost')
 await hit(await act('ghost-'))
 await hit('back')
 await hit('closeTrail')
 assert.deepEqual(await read(),old)
 await go('ringBook','album-F04','ring-0')
 await matrix('photo')
 await hit('launchRing')
 await matrix('gate')
 const path='59ab'
 assert.ok(solutions('F04',0).includes(path))
 const step=async k=>hit('gate-0-0-'+path.slice(0,k)+'-'+parseInt(path[k],12),385)
 await step(0)
 const live=(await read()).voyage.lanterns
 await reload();await go('arcade','lampNight')
 assert.deepEqual((await read()).voyage.lanterns,live)
 await hit('moorBack-'+path[0]);await step(0)
 for(let i=1;i<path.length;i++)await step(i)
 await snap('ring-won')
 const win=await read()
 assert.deepEqual(win.study,old.study)
 assert.deepEqual(win.growth,old.growth)
 assert.equal(win.voyage.lanterns.night.album[ringId('F04',0)],path)
 assert.deepEqual(win.voyage.lanterns.best,old.voyage.lanterns.best)
 await hit('nightShelf');await snap('return')
 await go('ring-0','launchRing')
 for(let i=0;i<path.length-1;i++)await step(i)
 await go('newCrew','dock-0-'+path.slice(0,-1))
 assert.equal(await btn('ringAgain').count(),0)
 assert.equal(await btn('launchRing').count(),1)
 await go('leaveAlbum','back')
 await reload();await go('arcade','lampNight','ringBook')
 assert.deepEqual((await read()).voyage.lanterns,win.voyage.lanterns)
 console.log('PASS T149',path,'ghost, six-crown import, mid-hop recovery, undo, album and no stale landing')
 for(const node of ['1-3','2-3','4-4']){
   const saved=opener(node)
   assert.ok(needsMove(saved))
   await load(saved)
   const crew=pilots(saved.activity)[0].id
   await hit('pilot-'+crew)
   await snap('choose-'+node)
   const move=node==='2-3'?'chase':'guard'
   await hit('cast-'+move,415)
   const after=await read(),a=after.activity
   const who=a.volley.move.pass??a.active
   await reload()
   assert.deepEqual((await read()).activity,a)
   await hit('archer-'+who)
   if(node==='4-4')await matrix('arrow')
   await snap('archer-'+node)
   const preview=bowView(after),pair=preview.slots.find(x=>x.id===who).together
   assert.equal(await btn('shoot-pair').count(),Number(pair))
   await hit(pair?'shoot-pair':preview.net?'shoot-paw':'shoot-star',560)
   if(preview.net&&!preview.move.safe)await hit('bubble-'+preview.lane,630)
   const final=await read()
   assert.equal(final.activity.phase,'won')
   assert.deepEqual(final.activity.turns,saved.activity.turns)
   await snap('done-'+node)
   console.log('PASS T147',node,crew,move,who,pair,preview.net)
 }
 await load(album)
 await go('go-homeward','port-0')
 const id=await act('weigh-assist-')
 const before=await read()
 await hit(id)
 await matrix('duel')
 for(let k=0;k<2;k++){
   if(await p.locator('[data-action="wavePick-'+k+'"]:enabled').count())await hit('wavePick-'+k)
   const id=await act('testWave-'+k+'-')
   await hit(id);await hit('undoWave-'+k);await hit(id)
 }
 await snap('second')
 await hit('foldWave')
 assert.deepEqual(await read(),before)
 await go(id,'takeWave-1-0')
 const committed=await read(),run=committed.voyage.homeward.ports[0].run
 const [f,j]=id.split('-').slice(-2).map(Number)
 const start=board(0,{...run,log:''})
 assert.deepEqual(board(0,run),fire(start,f,j,0))
 assert.equal(run.log.length,3)
 let r=board(0,run)
 while(!r.end){
   const next=surge(r)
   if(run.helm&&r.turn===1)await hit(await act('bring-'))
   await hit('crystal-'+r.step+'-'+next,570)
   r=board(0,(await read()).voyage.homeward.ports[0].run)
 }
 const result=await read()
 await snap('lost-star')
 if(await btn('showPort').count())await hit('showPort')
 assert.equal(await btn('compareTurn').count(),1)
 await hit('compareTurn')
 await hit(await act('testWave-0-'))
 await snap('study')
 assert.equal(await p.locator('[data-action^="takeWave-"]').count(),0)
 await hit('foldWave')
 assert.deepEqual(await read(),result)
 console.log('PASS T148 previews, undo, cancel, actual cast and earned-stars review',id)
 await load(album)
 await go('go-homeward','port-0',id,'testWave-1-2','takeWave-1-0')
 const wave=await act('continueWave-')
 await snap('next-cast')
 assert.equal((await read()).voyage.homeward.ports[0].run.log.length,3)
 await hit(wave,550)
 const actual=(await read()).voyage.homeward.ports[0].run
 const bits=wave.split('-').map(Number)
 let sea=board(0,actual)
 assert.deepEqual(sea,fire(fire(start,f,j,0),bits[2],bits[3],0))
 while(!sea.end){
   await hit('crystal-'+sea.step+'-'+surge(sea),570)
   sea=board(0,(await read()).voyage.homeward.ports[0].run)
 }
 await snap('pair-won')
 const port=(await read()).voyage.homeward.ports[0]
 assert.deepEqual(port.weave,port.run)
 await reload()
 assert.deepEqual((await read()).voyage.homeward.ports[0].weave,port.run)
 console.log('PASS T148 one tap per turn, witnessed',wave,port.run.log)
 await load(s)
 await go('arcade','lampNight','ringBook','album-F04','ring-0','launchRing')
 for(let i=0;i<path.length-1;i++)await step(i)
 const pending=await read()
 await p.evaluate(()=>{
   const put=IDBObjectStore.prototype.put
   IDBObjectStore.prototype.put=function(){
     IDBObjectStore.prototype.put=put
     throw new DOMException('No space','QuotaExceededError')
   }
 })
 await step(path.length-1)
 await btn('retry').waitFor({state:'visible'})
 assert.deepEqual(await read(),pending)
 assert.equal(await btn('nightShelf').count(),0)
 await hit('retry',560)
 const recovered=await read()
 assert.equal(recovered.rev,pending.rev+1)
 assert.deepEqual(recovered.voyage.lanterns.night,win.voyage.lanterns.night)
 assert.deepEqual(recovered.voyage.lanterns.best,pending.voyage.lanterns.best)
 await reload()
 assert.deepEqual((await read()).voyage.lanterns,recovered.voyage.lanterns)
 console.log('PASS T149 no false portrait on failed write, durable single retry')
 await close()
}finally{await b.close()}
