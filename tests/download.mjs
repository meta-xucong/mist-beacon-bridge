// Run from a checkout with Playwright. The archive under test needs no dependencies.
import assert from 'node:assert/strict'
import {readFileSync,mkdtempSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {createServer} from 'node:net'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {boardRead} from './voyage-state.mjs'

const dir=resolve(process.argv[2]||'.')
const game='雾海灯塔队.html'
const read=name=>readFileSync(resolve(dir,name))
const v95=((process.argv.includes('--v099')||process.argv.includes('--v098')||process.argv.includes('--v097'))||process.argv.includes('--v096')||process.argv.includes('--v095'))
const v94=process.argv.includes('--v094')
for(const name of [game,'题库来源与许可.txt']){
  const reference=v95&&name===game?'dist/account-game.html':v94&&name===game?'dist/雾海灯塔队-V0.94.0.html':name
  assert.ok(read(name).equals(readFileSync(reference)),name)
}
const html=read(game)
const ids=new Set(html.toString().match(/Q_[a-z0-9_]+_rjb_[a-z0-9_]+/g))
assert.equal(ids.size,12596)
assert.equal(JSON.parse(read('package.json')).scripts.start,'node scripts/accounts.mjs')
const slot=createServer().listen(0,'127.0.0.1')
await once(slot,'listening')
const {port}=slot.address()
await new Promise(ok=>slot.close(ok))
const server=spawn(process.execPath,['scripts/accounts.mjs'],{cwd:dir,windowsHide:true,
  env:{...process.env,PORT:String(port),MIST_ORIGIN:'',MIST_DATA:mkdtempSync(resolve(tmpdir(),'mist-zip-'))}})
try{
  await Promise.race([once(server.stdout,'data',{signal:AbortSignal.timeout(10000)}),
    once(server,'exit').then(()=>{throw Error('启动账号服务失败')})])
  const response=await fetch('http://127.0.0.1:'+port+'/')
  assert.equal(response.status,200)
  const served=Buffer.from(await response.arrayBuffer()).toString('utf8')
  const marker='<meta name="mist-identity" content="1"><link rel="stylesheet" href="/identity.css"><script src="/identity.js"></script>'
  assert.ok(served.includes(marker)&&!html.includes(marker))
  assert.ok(served.replace(marker,'')===html.toString())
}finally{server.kill()}

process.env.PLAY_URL=pathToFileURL(resolve(dir,game)).href
const {page,launch,errors,tap,enrollAtMap}=await import('./browser.mjs')
const browser=await launch()
try{
  const context=await browser.newContext({offline:true,hasTouch:true,isMobile:true,reducedMotion:'reduce'})
  const remote=[]
  context.on('request',req=>{if(/^https?:/.test(req.url()))remote.push(req.url())})
  const p=await page(context,390,784)
  p.useTouch=true
  if(html.toString().includes('V0.99.13')){
    assert.equal(await p.locator('[data-action=official]').count(),1)
    p.manualPlot=true
    await tap(p,'start');await tap(p,'adopt-F02');await tap(p,'keep-book');await tap(p,'plot-exit')
    await tap(p,'pause');await tap(p,'continueGame');p.manualPlot=false
    await tap(p,'sail-1-1');if(await p.locator('[data-action=land]').count())await tap(p,'land');await tap(p,'charge')
    await p.setViewportSize({width:771,height:221})
    await p.waitForSelector('#wrap[data-layout=side]')
    assert.ok(await p.locator('[data-action=option-A]').count())
    await p.reload();await p.waitForSelector('[data-action=start]')
    assert.equal(await p.evaluate(async()=> (await indexedDB.databases()).length),0)
    assert.deepEqual(errors,[]);assert.deepEqual(remote,[])
    console.log('PASS',browser.version(),ids.size,'离线试玩、横屏首题、重新进入不留记录')
  }else{
  const readGame=()=>boardRead(p,'personal-v1/island')
  const play=async(...keys)=>{for(const key of keys)await tap(p,key,390)}
  await play('start','adopt-F02')
  await enrollAtMap(p)
  assert.equal((await readGame()).voyage.school.library,'math_1a_rjb')
  await play('hub')
  assert.equal(await p.locator('[data-action="cupDoor"],[data-action="account"]').count(),0)
  await play('close')
  if(v94||v95)await play('sail-1-1','charge')
  else await play('dest-1-1','land','charge')
  const before=await readGame()
  await p.setViewportSize({width:771,height:221})
  await p.waitForSelector('#wrap[data-layout=side]')
  const choice=await p.locator('[data-action=option-A]').boundingBox()
  assert(choice&&choice.width>=160&&choice.height>=44&&choice.x+choice.width<=772&&choice.y+choice.height<=222)
  assert.ok(ids.has(before.activity.issued.item))
  await p.reload()
  await p.waitForSelector('#loading',{state:'hidden'})
  assert.deepEqual((await readGame()).activity,before.activity)
  await play('option-A')
  const after=await readGame()
  assert.ok(after.rev>before.rev)
  assert.deepEqual(errors,[])
  assert.deepEqual(remote,[])
  console.log('PASS',browser.version(),ids.size,'全册、账号版入口、离线选书、首战、续题与保存',before.rev,after.rev)
  }
}finally{await browser.close()}
