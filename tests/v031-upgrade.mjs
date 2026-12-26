import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {existsSync,mkdirSync} from 'node:fs'
import {resolve} from 'node:path'
import {launch} from './browser.mjs'
import {key,current,island} from './v031-play.mjs'
import {boardRead} from './voyage-state.mjs'
import {marks,album,challenge} from './v025-fixtures.mjs'
import {voyage14} from './seas-fixtures.mjs'
import {planStars} from './tide-strategy.mjs'
import {valid} from '../src/domain/game.ts'
import {solve,twelve} from './v026-fixtures.mjs'
import {explore} from './v027-fixtures.mjs'
import {question} from '../src/domain/content.ts'
import {play} from './seas-fixtures.mjs'
import {archive} from '../src/platform/archive.ts'
import {pack} from '../src/platform/save.ts'
const b=await launch()
const all=twelve()
// An older app cannot open histories containing newly authored exercises or
// ruleset 33. Use a shared textbook and independently replayable 24 logs.
const versions=process.argv.includes('--short')?[26]:[26,27,31,32,33,34,35,36]
const oldAlbum=voyage14('F02',true,()=>{},true,'math_3a_rjb')
const oldSky=structuredClone(oldAlbum)
const legacy={ports:{},nets:['123','123']}
oldSky.voyage.homeward=legacy
const log24=(aid,path)=>({aid,edition:24,log:path.map(a=>''+a.f+a.j+a.relic).join('')})
for(let i=0;i<11;i++){
  const aid=i<2?0:i<4?1:3
  const row=legacy.ports[i]={best:log24(aid,planStars(i,aid,Object.keys(oldSky.growth.families)))}
  if(i>=5)for(const kind of ['solo','bare']){
    row[kind]=log24(3,challenge(i,kind))
    if(row[kind].log.length<row.best.log.length)row.best={...row[kind]}
  }
}
assert.ok(valid(oldSky))
function old(ver){
  if(ver===36)return current
  if(ver===35&&existsSync('artifacts/v036/prev035.html'))return resolve('artifacts/v036/prev035.html')
  if(ver===34&&existsSync('artifacts/v035/prev034.html'))return resolve('artifacts/v035/prev034.html')
  if(ver===33&&existsSync('artifacts/v034/prev033.html'))return resolve('artifacts/v034/prev033.html')
  if(ver===32&&existsSync('artifacts/v033/prev032.html'))return resolve('artifacts/v033/prev032.html')
  const file=resolve('artifacts/v031/prev0'+ver+'.html')
  mkdirSync('artifacts/v031',{recursive:true})
  const zip=resolve('dist/mist-beacon-bridge-v0.'+ver+'.0-full.zip')
  if(!existsSync(file))execFileSync(process.env.PYTHON||'python.exe',['-X','utf8','-c',"from pathlib import Path;from zipfile import ZipFile;import sys;Path(sys.argv[2]).write_bytes(ZipFile(sys.argv[1]).read('雾海灯塔队.html'))",zip,file])
  return file
}
async function migrate(ver){
  const file=old(ver)
  const t=await island(b,390,844,'upgrade')
  const {p,load,hit,btn,snap,read,reload,go}=t
  const resume=async name=>{
    const before=await read()
    await snap(ver+'-'+name+'-old')
    await reload()
    const result=await read()
    assert.deepEqual(result,{...before,writerEpoch:before.writerEpoch+1})
    assert.equal(await btn('retry').count(),0)
    return result
  }
  const crystal=async step=>{
    const choice=p.locator('[data-action^="crystal-'+step+'-"]:enabled').first()
    await choice.waitFor({state:'attached',timeout:3500})
    return hit(await choice.getAttribute('data-action'),410)
  }
  try{
    await load(marks.get('map-1-1'),file)
    assert.match(await p.title(),new RegExp('0\\.'+ver))
    await go('sail-1-1','land','charge')
    const q=question((await read()).activity.issued.item)
    await hit('option-'+q.choices.find(c=>c.id!==q.answer).id)
    await go('pause','harbor','books','adult-94')
    if(ver>=31)await hit('stage-J')
    await go('books-P','readcourse-physics_8a_rjb','select-physics_8a_rjb','resume')
    const s=await resume('rescue')
    assert.equal(s.voyage.school.pending.id,'physics_8a_rjb')
    assert.equal(s.activity.issued.first,'wrong')
    await snap(ver+'-rescue')
    await hit('option-'+q.answer,475)
    const updated=await read()
    assert.equal(updated.study.history.at(-1).first,'wrong')
    assert.ok(updated.study.history.at(-1).done)
    assert.equal(updated.rev,s.rev+1)
    console.log('PASS',ver,'rescue',s.rev,'wrong -> corrected, same pending book')
    await load(ver<33?oldAlbum:album,file)
    await go('go-homeward')
    if(!await btn('port-0').count())await hit('rescueMap')
    await hit('port-0')
    await crystal(0)
    const sea=await resume('sea')
    await go('go-homeward')
    if(!await btn('port-0').count())await hit('rescueMap')
    await hit('port-0');await snap(ver+'-sea')
    await crystal(1)
    const log=(await read()).voyage.homeward.ports[0].run.log
    assert.equal(log.length,6)
    assert.equal(log.slice(0,3),sea.voyage.homeward.ports[0].run.log)
    console.log('PASS',ver,'sea',log)
    await load(ver<33?oldSky:all,file)
    await hit('go-homeward')
    const path=ver===26?solve(0).full[0].path:explore(0).full
    const step=i=>hit('landStar-0-'+i+'-' +(ver===26?path[i]:'ABCDE'.indexOf(path[i])),365)
    await step(0);await step(1)
    const state=await resume('sky')
    await hit('go-homeward')
    await snap(ver+'-sky')
    assert.equal(state.voyage.homeward.sky.line,path.slice(0,2))
    await step(2)
    assert.equal((await read()).voyage.homeward.sky.line,path.slice(0,3))
    assert.deepEqual((await read()).growth,state.growth)
    console.log('PASS',ver,'sky',path.slice(0,3))
  }catch(e){
    console.log('FAILED',ver,await p.title(),t.errors,await p.locator('button:enabled').evaluateAll(bs=>bs.map(b=>b.dataset.action)))
    await snap('error')
    throw e
  }finally{await t.close()}
}
async function storage(){
  const t=await island(b,390,844,'upgrade')
  const {p,load,hit,btn,snap,read,reload,raw,go,fresh,ready,base}=t
  try{
    await load(marks.get('map-1-1'))
    await go('sail-1-1','land','charge')
    const battle=await read(),q=question(battle.activity.issued.item)
    await p.evaluate(()=>{
      const put=IDBObjectStore.prototype.put
      IDBObjectStore.prototype.put=function(){
        IDBObjectStore.prototype.put=put
        throw new DOMException('full','QuotaExceededError')
      }
    })
    await hit('option-'+q.answer)
    await btn('retry').waitFor({state:'attached'})
    await snap('failed')
    assert.deepEqual(await read(),battle)
    await hit('retry',520)
    const success=await read()
    assert.equal(success.rev,battle.rev+1)
    assert.equal(success.study.history.length,battle.study.history.length+1)
    await reload()
    assert.deepEqual(await read(),{...success,writerEpoch:success.writerEpoch+1})
    const pair=await raw()
    await raw({...pair,current:{sum:8}})
    await reload()
    const recovered=await read()
    assert.equal(recovered.rev,battle.rev)
    assert.deepEqual(recovered.activity,battle.activity)
    await snap('recovered')
    await raw({...await raw(),current:{body:null}})
    await reload()
    assert.deepEqual((await read()).activity,battle.activity)
    const bad={...await raw(),current:{sum:0},previous:{body:[]}}
    await raw(bad);await reload()
    await snap('broken')
    assert.deepEqual(await raw(),bad)
    await hit('memory')
    assert.deepEqual(await raw(),bad)
    console.log('PASS quota abort, retry committed once, two corruptions, dual damage preserved, temporary play')
    await load(marks.get('map-1-1'))
    const other=await fresh()
    await other.goto(base+'app');await ready(other)
    assert.ok(await btn('reopen',other).count())
    await snap('readonly',other)
    await hit('take',220,other);await hit('adult-73',385,other)
    await hit('sail-1-1',400,other)
    const winner=await boardRead(other,key)
    await hit('sail-1-1')
    assert.ok(await btn('reopen').count())
    assert.deepEqual(await read(),winner)
    await hit('reopen',460)
    assert.ok(await btn('reopen').count())
    await other.close()
    await hit('reopen',610)
    assert.deepEqual(await read(),{...winner,writerEpoch:winner.writerEpoch+1})
    await hit('land')
    assert.equal((await read()).rev,winner.rev+1)
    console.log('PASS two concurrent pages, takeover, stale write denied, normal reopen after close')
    await raw(bad)
    await reload()
    await go('restoreCopies','adult-94')
    assert.equal(await btn('exportCopy').count(),0)
    await snap('rescue-files')
    await hit('close')
    assert.deepEqual(await raw(),bad)
    await go('restoreCopies','adult-94')
    async function offer(body){
      const [picker]=await Promise.all([p.waitForEvent('filechooser',{timeout:5000}),hit('previewCopy')])
      await picker.setFiles({name:'family.json',mimeType:'application/json',buffer:Buffer.from(body)})
      await p.waitForTimeout(440)
    }
    await offer('{"kind":"broken"}')
    assert.equal(await btn('confirmCopy').count(),0)
    await offer(archive(battle))
    await snap('rescue-preview')
    await hit('confirmCopy',670)
    assert.deepEqual(await raw(),bad)
    const copy=async()=>boardRead(p,'personal-v1/copy-1/island')
    assert.deepEqual((await copy()).activity,battle.activity)
    await reload()
    assert.deepEqual((await copy()).study,battle.study)
    await hit('option-'+q.answer,450)
    assert.equal((await copy()).rev,battle.rev+1)
    assert.deepEqual(await raw(),bad)
    console.log('PASS backup recovery from unreadable save, invalid file rejected, confirmed separate copy resumes without overwriting original')
  }finally{await t.close()}
}
async function long(){
  const g=play(all)
  for(let i=0;i<240;i++){
    const point=g.state.selection.points[i%g.state.selection.points.length]
    g.act('lesson',{key:'practice',point})
    if(i%6===0)g.act('lessonHint')
    g.act('lessonPick',{option:question(g.state.voyage.school.card.item).answer})
    g.act('leaveLesson')
  }
  const t=await island(b,390,844,'upgrade',false)
  try{
    const s=g.state
    await t.load(s)
    const sample=async ()=>{
      await t.p.goto(t.base+'seed')
      await t.p.goto(t.base+'app')
      await t.p.waitForSelector('#loading',{state:'hidden'})
      const ready=await t.p.evaluate(()=>Math.round(performance.now()))
      assert.deepEqual((await t.read()).study,s.study)
      return ready
    }
    const loads=[]
    for(let n=0;n<3;n++)loads.push(await sample())
    await t.hit('go-homeward')
    const deltas=await t.p.evaluate(()=>new Promise(done=>{
      let last
      const list=[]
      function tick(t){
        if(last!==undefined)list.push(t-last)
        last=t
        if(list.length<120)requestAnimationFrame(tick)
        else done(list.sort((a,b)=>a-b))
      }
      requestAnimationFrame(tick)
    }))
    await t.snap('long')
    console.log('PASS long',s.study.history.length,s.rev,Buffer.byteLength(pack(s).body),'bytes, cold navigation to loading hidden ms',loads,'RAF median/p95/max ms',[59,113,119].map(i=>+deltas[i].toFixed(1)))
  }finally{await t.close()}
}
try{
  console.log('Chrome',b.version(),process.version)
  if(!process.argv.includes('--faults'))for(const ver of versions)await migrate(ver)
  if(!process.argv.includes('--short')){await storage();await long()}
}finally{await b.close()}
