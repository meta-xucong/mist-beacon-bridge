// Run from a checkout with Playwright. The archive under test needs no dependencies.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {createServer} from 'node:net'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {boardRead} from './voyage-state.mjs'

const dir=resolve(process.argv[2]||'.')
const game='雾海灯塔队.html'
const read=name=>readFileSync(resolve(dir,name))
for(const name of [game,'题库来源与许可.txt'])assert.ok(read(name).equals(readFileSync(name)),name)
const html=read(game)
const ids=new Set(html.toString().match(/Q_[a-z0-9_]+_rjb_[a-z0-9_]+/g))
assert.equal(ids.size,12272)
assert.equal(JSON.parse(read('package.json')).scripts.start,'node scripts/serve.mjs --full')
const slot=createServer().listen(0,'127.0.0.1')
await once(slot,'listening')
const {port}=slot.address()
await new Promise(ok=>slot.close(ok))
const server=spawn(process.execPath,['scripts/serve.mjs','--full'],{cwd:dir,windowsHide:true,
  env:{...process.env,PORT:String(port),WEEK_DB:':memory:'}})
try{
  await Promise.race([once(server.stdout,'data',{signal:AbortSignal.timeout(10000)}),
    once(server,'exit').then(()=>{throw Error('启动周榜服务失败')})])
  const response=await fetch('http://127.0.0.1:'+port+'/')
  assert.equal(response.status,200)
  // Only the HTTP host offers the weekly service. Compare every other byte as shipped.
  const marker='<meta name="mist-week" content="1">'
  assert.equal(html.toString().split('<head>').length,2)
  assert.ok(!html.includes(marker))
  const served=Buffer.from(html.toString().replace('<head>','<head>'+marker))
  assert.ok(Buffer.from(await response.arrayBuffer()).equals(served))
}finally{server.kill()}

process.env.PLAY_URL=pathToFileURL(resolve(dir,game)).href
const {page,launch,errors,tap}=await import('./browser.mjs')
const browser=await launch()
try{
  const context=await browser.newContext({offline:true,hasTouch:true,isMobile:true,reducedMotion:'reduce'})
  const remote=[]
  context.on('request',req=>{if(/^https?:/.test(req.url()))remote.push(req.url())})
  const p=await page(context,390,784)
  p.useTouch=true
  const readGame=()=>boardRead(p,'personal-v1/island')
  const play=async(...keys)=>{for(const key of keys)await tap(p,key,390)}
  await play('start','adopt-F02','keep-book')
  assert.equal((await readGame()).voyage.school.library,'math_1a_rjb')
  await play('dest-1-1','land','charge')
  const before=await readGame()
  assert.ok(ids.has(before.activity.issued.item))
  await p.reload()
  await p.waitForSelector('#loading',{state:'hidden'})
  assert.deepEqual((await readGame()).activity,before.activity)
  await play('option-A')
  const after=await readGame()
  assert.ok(after.rev>before.rev)
  assert.deepEqual(errors,[])
  assert.deepEqual(remote,[])
  console.log('PASS',browser.version(),ids.size,'全册、周榜入口、离线选书、首战、续题与保存',before.rev,after.rev)
}finally{await browser.close()}
