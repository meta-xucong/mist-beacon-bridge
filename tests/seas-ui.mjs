import assert from 'node:assert/strict'
import {resolve} from 'node:path'
import {launch,tap,shot} from './browser.mjs'
import {boardRead} from './voyage-state.mjs'
import {gestures} from './hello.ts'
import {voyage14,fullBoard,play} from './seas-fixtures.mjs'
import {pack} from '../src/platform/save.ts'
import {present} from '../src/ui/model.ts'
const files=new Map()
voyage14('F02',true,(id,s)=>files.set(id,s))
const run=play(files.get('map-2-1'))
run.act('travel',{area:0})
const night=play(fullBoard(run.state))
files.set('board',night.state)
for(let n=0;n<6;n++){
  night.act('sail',{node:'1-6',option:'night'})
  night.act('land')
  night.fight()
  night.act('claim')
}
files.set('six',night.state)
const browser=await launch(),errors=[]
try{
  const ctx=await browser.newContext({hasTouch:true,isMobile:true,viewport:{width:320,height:530}})
  const p=await ctx.newPage()
  p.useTouch=true
  p.on('pageerror',e=>errors.push(e.message))
  const key='personal-v1/island',read=()=>boardRead(p,key)
  const hit=(id,ms=260)=>tap(p,id,ms),pic=id=>shot(p,'v014-'+id)
  const url='http://seas.test/'
  await p.route('**/*',r=>new URL(r.request().url()).pathname==='/seed'?
    r.fulfill({contentType:'text/html',body:'<title>Local fixture</title>'}):
    r.fulfill({path:resolve('dist/雾海灯塔队-个人题库.html'),contentType:'text/html; charset=utf-8'}))
  async function load(id){
    const s=files.get(id)
    const data={current:pack(s),owner:'isolated',epoch:s.writerEpoch}
    await p.goto(url+'seed')
    await p.evaluate(async ([key,data])=>{
      localStorage.setItem('harbor-muted','1')
      localStorage.setItem('harbor-reduced','1')
      const db=await new Promise((ok,no)=>{
        const req=indexedDB.open('mist-harbor-demo-v1',1)
        req.onupgradeneeded=()=>req.result.createObjectStore('bridge')
        req.onsuccess=()=>ok(req.result);req.onerror=no
      })
      const tx=db.transaction('bridge','readwrite')
      tx.objectStore('bridge').put(data,key)
      await new Promise((ok,no)=>{tx.oncomplete=ok;tx.onabort=no})
      db.close()
    },[key,data])
    await p.goto(url+'app')
    await p.waitForSelector('#loading',{state:'hidden'})
    await p.waitForTimeout(330)
    assert.equal((await read()).rev,s.rev)
  }
  await load('album')
  const before=await read()
  await hit('hub');await hit('go-book')
  for(const [j,id] of Object.keys(gestures).sort().entries()){
    if(j===5)await hit('page-1')
    await hit('detail-'+id)
    if(j===9)await pic('hidden')
    await hit('reunion-'+id)
    await pic(id+'-hello')
    for(const k of gestures[id])await hit('pet-'+k)
    await pic(id+'-work')
    await hit('playMemory')
    await hit('back');await hit('close')
  }
  assert.deepEqual(await read(),before)
  console.log('PASS 十家初见重播、工作、重逢、返回与无额外学习或发奖')
  await load('ending')
  await hit('photo');await hit('weave');await pic('wove')
  assert.equal((await read()).rev,files.get('ending').rev)
  await load('lock-4-6')
  await hit('knot-星');await hit('knot-桥')
  assert.equal((await read()).activity.knots,1)
  await hit('showPath');await pic('course')
  for(const key of ['火','月','桥'])await hit('knot-'+key)
  assert.equal((await read()).activity.knots,4)
  await load('story-4-1')
  await hit('land-coast')
  assert.ok((await read()).activity.sea.coast)
  await hit('signal');assert.equal((await read()).activity.sea.signal,0)
  await load('story-2-1');await hit('land');await hit('signal');await pic('root')
  assert.equal(present(await read()).sea.boats,2)
  await load('board');await pic('before-lamp');await hit('go-regatta');await hit('night');await hit('land')
  assert.equal(present(await read()).reef.hit,9)
  await pic('night')
  await load('six');await pic('lamp')
  await hit('go-regatta');await pic('six')
  await hit('night');await hit('land')
  assert.equal((await read()).activity.reef.night,6)
  assert.deepEqual(errors,[])
  console.log('PASS 320×530 静音减动、织星路、反向航线纠错、两件礼物、夜航开场与第七夜')
}finally{await browser.close()}
