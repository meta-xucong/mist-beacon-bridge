// A private, isolated browser context. All checkpoints come from legal game commands.
import assert from 'node:assert/strict'
import {mkdirSync} from 'node:fs'
import {resolve} from 'node:path'
import {launch,tap} from './browser.mjs'
import {boardRead} from './voyage-state.mjs'
import {play,voyage14} from './seas-fixtures.mjs'
import {question} from '../src/domain/content.ts'
import {pack} from '../src/platform/save.ts'
import {present} from '../src/ui/model.ts'

const states=new Map(),dir='artifacts/shine/'
mkdirSync(dir,{recursive:true})
voyage14('F02',true,(id,s)=>{
  if(!states.has(id))states.set(id,s)
  const m=present(s)
  if(m.reef?.ready)states.set(m.reef.ready,s)
  if(m.energy===2&&m.reef?.left&&!m.reef.ready)states.set('burst-'+m.stage.node,s)
})
const browser=await launch(),errors=[]
try{
  for(const [width,height,reduced] of [[390,844,false],[320,530,true],[1366,768,false]]){
    const ctx=await browser.newContext({hasTouch:true,isMobile:width<600,viewport:{width,height},reducedMotion:reduced?'reduce':'no-preference'})
    const p=await ctx.newPage(),mobile=width<600
    p.useTouch=mobile
    p.on('pageerror',e=>errors.push(e.message))
    const key='personal-v1/island',read=()=>boardRead(p,key),view=async()=>present(await read())
    const hit=(id,ms=323)=>tap(p,id,ms)
    const snap=(id,clip)=>p.screenshot({path:dir+width+'-'+id+'.png',clip})
    const base='http://shine.test/'
    await p.route('**/*',r=>new URL(r.request().url()).pathname==='/seed'?
      r.fulfill({contentType:'text/html',body:'<title>Isolated fixture</title>'}):
      r.fulfill({path:resolve('dist/雾海灯塔队-个人题库.html'),contentType:'text/html; charset=utf-8'}))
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
    const target=async id=>{
      const b=await p.locator('[data-action="'+id+'"]:enabled').boundingBox({timeout:2400})
      assert.ok(b&&b.width>=47.9&&b.height>=47.9,id)
      return {x:b.x+b.width/2,y:b.y+b.height/2}
    }
    const session=await ctx.newCDPSession(p)
    const touch=(type,...touchPoints)=>session.send('Input.dispatchTouchEvent',{type:'touch'+type,touchPoints})
    await load('1-1-0')
    await snap('harbor')
    if(mobile)await hit('wick')
    else {await p.keyboard.press('Enter');await p.waitForTimeout(351)}
    await snap('pending')
    const q=question((await read()).activity.issued.item)
    const wrong=(await view()).task.choices.find(c=>c.key!==q.answer)
    await hit('option-'+wrong.key)
    assert.equal((await view()).reef.left,0)
    assert.ok((await view()).task)
    await snap('retry')
    await hit('option-'+q.answer,203)
    assert.equal((await view()).reef.left,2)
    await snap('ignition')
    await p.waitForTimeout(158)
    await hit('light',551)
    assert.equal((await view()).reef.left,1)
    await snap('one')
    await hit('light',555)
    assert.equal((await view()).reef.left,0)
    await target('charge')
    await load('1-2-0')
    await hit('charge')
    const next=question((await read()).activity.issued.item)
    await hit('option-'+next.answer)
    await hit('guard',301)
    await snap('guard')
    await p.waitForTimeout(280)
    assert.equal((await view()).reef.ready,'rope')
    const original=await read()
    await snap('pull')
    const point=await target('secure-rope')
    const moved=(dy,dx=0)=>({x:point.x+dx,y:point.y+dy})
    for(const [dy,dx,cancel] of [[21,0,false],[61,0,true],[94,87,false],[175,0,false]]){
      await touch('Start',point);await touch('Move',moved(dy,dx))
      await touch(cancel?'Cancel':'End')
      await p.waitForTimeout(95)
      assert.equal((await read()).rev,original.rev,'cancel or miss '+dy)
    }
    await touch('Start',point);await touch('Move',moved(46))
    await p.setViewportSize({width:height,height:width});await p.waitForTimeout(135)
    await touch('End');await p.setViewportSize({width,height});await p.waitForTimeout(201)
    assert.equal((await read()).rev,original.rev,'resized')
    if(mobile){
      await touch('Start',point);await touch('Move',moved(52))
      await p.waitForTimeout(126);await snap('tension')
      assert.equal((await read()).rev,original.rev)
      await touch('End')
    }else await p.keyboard.press('Enter')
    await p.mouse.click(point.x,point.y)
    await p.waitForTimeout(154)
    await snap('bridge')
    if(width===390){
      // The lower edge of the left plank must stay up when the pointer leaves.
      const y=await p.evaluate(()=>{
        const c=document.querySelector('canvas').getContext('2d')
        for(let i=580;i<=625;i++){
          const [r,g,b]=c.getImageData(174,i,1,1).data
          if(r>140&&r>g*1.25&&g>b*1.25)return i
        }
        return 626
      })
      assert.ok(y<597,'bridge sagged after release at '+y)
    }
    const s=await read()
    assert.equal(s.rev,original.rev+1,'one release, one command')
    assert.equal(present(s).reef.ready,undefined)
    assert.equal(present(s).lastMoves.at(-1).secured,'pull')
    await p.reload();await p.waitForSelector('#loading',{state:'hidden'})
    assert.deepEqual((await read()).activity,s.activity)
    await load('rope');await hit('steady-rope',160)
    assert.equal((await view()).lastMoves.at(-1).secured,'steady')
    await snap('steady')
    await load('burst-1-1');await hit('burst',137);await snap('skill')
    await p.waitForTimeout(510);await snap('win')
    assert.equal((await view()).phase,'won')
    for(const area of [2,3,4]){
      await load('lock-'+area+'-6')
      const m=await view()
      await hit('knot-'+m.land.order[1])
      assert.equal((await view()).knots,0)
      await hit('knot-'+m.land.order[0],190)
      assert.equal((await view()).knots,1)
      await snap('island-'+area)
    }
    if(width===390){
      for(const id of ['leaf','bubble','bell','anchor','ferry','bridge']){
        await load(id);await snap('ready-'+id)
        await hit('secure-'+id,168)
        await snap('hit-'+id)
        assert.notEqual((await view()).reef.ready,id)
      }
      const run=play(states.get('1-2-0'))
      states.set('invite',run.fight())
      await load('invite');await hit('friend');await snap('friend')
    }
    await load('ending');await snap('finish')
    console.log('PASS',browser.version(),width,height,reduced?'reduced':'motion','wick, wrong/retry, oars, guard, drag/abort/resize, rapid release, reload, choices, boss locks, ending')
    await ctx.close()
  }
  assert.deepEqual(errors,[])
}finally{await browser.close()}
