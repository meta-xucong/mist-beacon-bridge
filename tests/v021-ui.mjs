import {writeFileSync} from 'node:fs'
import {chapters,trail} from '../src/domain/cove.ts'
import {mistLeft} from '../src/ui/mist.ts'
// A private, isolated browser context. All checkpoints come from legal game commands.
import assert from 'node:assert/strict'

import {mkdirSync} from 'node:fs'
import {resolve} from 'node:path'
import {launch,tap} from './browser.mjs'
import {boardRead} from './voyage-state.mjs'
import {voyage14} from './seas-fixtures.mjs'
import {question} from '../src/domain/content.ts'
import {pack} from '../src/platform/save.ts'
import {present} from '../src/ui/model.ts'
const dir=process.argv.includes('--upgrade')?'artifacts/v021/upgraded/':'artifacts/v021/',states=new Map()
voyage14('F03',false,(id,s)=>{if(id==='story-1-6')states.set('crab',s)})
mkdirSync(dir,{recursive:true})
states.set('album',voyage14('F02',true))
const results=[]
const browser=await launch(),errors=[]
try{
  for (const [width,height,reduced] of [[320,530,true],[390,844,false],[1366,768,false]]) {
    if(process.argv.includes('--small')&&width!==320)continue
    const ctx=await browser.newContext({hasTouch:true,isMobile:width<600,viewport:{width,height},reducedMotion:reduced?'reduce':'no-preference'})
    const p=await ctx.newPage(),mobile=width<600
    p.useTouch=mobile
    p.on('pageerror',e=>errors.push(e.message))
    const key='personal-v1/island',read=()=>boardRead(p,key),view=async()=>present(await read())
    const hit=async(id,ms=323)=>{
      await p.locator('[data-action="'+id+'"]:enabled').first().waitFor({timeout:4200})
      await tap(p,id,ms)
    }
    const snap=(id,clip)=>p.screenshot({path:dir+width+'-'+id+'.png',clip})
    const base='http://shine.test/'
    let prior=process.argv.includes('--upgrade')
    await p.route('**/*',r=>new URL(r.request().url()).pathname==='/seed'?
      r.fulfill({contentType:'text/html',body:'<title>Isolated fixture</title>'}):
      r.fulfill({path:resolve(prior?'artifacts/v021/prev020.html':'dist/雾海灯塔队-个人题库.html'),contentType:'text/html; charset=utf-8'}))
    async function load(id){
      const s=states.get(id)
      assert.ok(s,id)
      const data={current:pack(s),owner:'isolated',epoch:s.writerEpoch}
      await p.goto(base+'seed')
      await p.evaluate(async ([key,data,reduced])=>{
        localStorage.setItem('harbor-muted','1')
        localStorage.setItem('harbor-reduced',reduced?'1':'0')
        const db=await new Promise((ok,no)=>{
          const req=indexedDB.open('mist-harbor-demo-v1',1)
          req.onupgradeneeded=()=>req.result.createObjectStore('bridge')
          req.onsuccess=()=>ok(req.result);req.onerror=no
        })
        const tx=db.transaction('bridge','readwrite')
        tx.objectStore('bridge').put(data,key)
        await new Promise((ok,no)=>{tx.oncomplete=ok;tx.onabort=no})
        db.close()
      },[key,data,reduced])
      await p.goto(base+'app')
      await p.waitForSelector('#loading',{state:'hidden'})
      await p.waitForTimeout(275)
      assert.equal((await read()).rev,s.rev)
    }
    await load('crab')
    await hit('land')
    let spent=false
    for(let i=0;i<30;i++){
      const m=await view(),r=m.reef
      if(m.phase==='won')break
      const before=mistLeft(m)
      let id
      if(m.task)id='option-'+question((await read()).activity.issued.item).answer
      else if(r.ready)id='secure-'+r.ready
      else if(!r.left)id='charge'
      else if(r.object==='ferry'&&!r.current.route)id='light'
      else if(!spent&&r.object==='ferry'&&!r.heavy&&m.energy===2){id='burst';spent=true;await p.waitForTimeout(550);await snap('before-burst')}
      else id=r.hint
      await hit(id,390)
      const a=await view()
      results.push({width,button:id.startsWith('option-')?'pick':id,before,after:mistLeft(a),route:r.current.route,hp:[m.hp,a.hp],energy:[m.energy,a.energy],paddles:[r.left,a.reef?.left],target:r.object,heavy:r.heavy})
      if(id==='burst'){
        console.log(results.at(-1))
        assert.equal(before,5)
        assert.equal(mistLeft(a),prior?5:4)
        assert.equal(a.hp,prior?26:28)
        await p.waitForTimeout(700);await snap('after-burst')
        const beforeReload=await read()
        prior=false
        await p.reload()
        await p.waitForSelector('#loading',{state:'hidden'})
        await p.waitForTimeout(380)
        assert.deepEqual((await read()).activity.turns,beforeReload.activity.turns)
      }
      if(spent&&id==='light'&&r.object==='ferry'){console.log(results.at(-1));await snap('then-light')}
    }
    assert.ok(spent)
    assert.equal((await view()).phase,'won')
    assert.equal(mistLeft(await view()),0)
    console.log(width,'crab saved')
    await load('album')
    const note=async name=>{
      const buttons=await p.locator('button:enabled').evaluateAll(els=>els.map(b=>[b.dataset.action,b.getBoundingClientRect().toJSON()]))
      for(const [id,r] of buttons)assert.ok(r.left>=-1&&r.top>=-1&&r.bottom<=height+1&&r.right<=width+1,id)
      await snap(name)
      console.log(width,name,buttons.map(b=>b[0]).join(' '))
    }
    const enter=async(...ids)=>{for(const id of ids)await hit(id)}
    await enter('go-cove','card-3')
    for(const key of chapters[3].icons)await hit('scene-'+key,550)
    await p.waitForTimeout(540)
    await note('photo')
    assert.deepEqual((await read()).voyage.cove.stories,['','','','123'])
    await enter('back','card-0')
    for(const key of chapters[0].icons)await hit('scene-'+key)
    await hit('go-races')
    const win=async i=>{
      await hit('river-'+i)
      const path=Array.from({length:729},(_,n)=>n.toString(3).padStart(6,'0')).map(path=>({path,...trail(i,0,path)})).filter(r=>r.win).sort((a,b)=>a.strokes-b.strokes)[0].path
      for(const k of path)await hit('lane-'+k)
      await note('win'+i)
      await enter('resetRoute','close')
    }
    await win(0);await win(1)
    const before=await read()
    assert.equal(before.voyage.cove.wear,0)
    await note('routes')
    await hit('courses-0')
    await note('courses')
    await enter('course-0','close','go-charms','charm-1')
    assert.equal((await read()).rev,before.rev+1)
    await note('charm')
    await enter('fasten','back','back','card-3')
    await note('friends')
    await enter('back','close','shop')
    await note('dock')
    await hit('go-charms')
    assert.equal((await read()).voyage.cove.wear,1)
    await hit('fasten')
    assert.equal((await read()).voyage.cove.wear,undefined)
    await enter('charm-0','fasten','back')
    await note('wear')
    await p.reload()
    await p.waitForSelector('#loading',{state:'hidden'})
    await p.waitForTimeout(350)
    const after=await read()
    assert.deepEqual(before.growth,after.growth)
    assert.deepEqual(before.study,after.study)
    assert.equal(after.voyage.cove.wear,0)
    assert.deepEqual(before.voyage.cove.runs[0].records,after.voyage.cove.runs[0].records)
    await ctx.close()
    console.log('PASS',width,'escort / photo / course / wear / reload')
  }
  assert.deepEqual(errors,[])
  writeFileSync(dir+'crossing.json',JSON.stringify(results,null,2))
}finally{await browser.close()}
