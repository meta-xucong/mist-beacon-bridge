import {headings} from './nets.mjs'
// V0.23 visual state and input regressions. Anonymous profiles made by legal commands only.
import assert from 'node:assert/strict'
import {mkdirSync} from 'node:fs'
import {resolve} from 'node:path'
import {launch,tap} from './browser.mjs'
import {boardRead} from './voyage-state.mjs'
import {play,voyage14} from './seas-fixtures.mjs'
import {board,source,surge,familyId} from '../src/domain/homeward.ts'
import {present} from '../src/ui/model.ts'
import {mistLeft} from '../src/ui/mist.ts'
import {question} from '../src/domain/content.ts'
import {pack} from '../src/platform/save.ts'

const dir='artifacts/v023/actions/',states=new Map()
mkdirSync(dir,{recursive:true})
voyage14('F02',false,(key,s)=>{
  if(key==='map-2-1')states.set('first',s)
  if(key==='story-1-1')states.set('start',s)
  if(key.startsWith('1-6-')&&present(s).reef?.ready==='anchor')states.set('anchor',s)
})
const g=play(voyage14('F02',true))
function sail(i,miss=false){
  let b=source(i,0)
  for(let n=0;!b.end;n++){
    const j=miss&&n===0?1:surge(b)
    g.act('expedition',{key:'cast',area:i,action:n,family:familyId(1),option:j+'0'})
    b=board(i,g.state.voyage.homeward.ports[i].run)
  }
}
sail(0,true);states.set('one',g.state)
for(const i of [1,2,3]){
  sail(i)
  if(i!==2)for(const [action,option] of headings(g,i===1?0:1).entries())g.act('expedition',{area:i,key:'haul',action,option})
}
states.set('boss',g.state)
sail(4)
g.act('expedition',{key:'cast',area:5,action:0,family:'F02',option:'10'})
states.set('resume',g.state)
const browser=await launch(),errors=[]
try{
  for(const [width,height,reduced] of [[390,844,false],[320,530,true],[1366,768,false]]){
    const mobile=width<600
    const ctx=await browser.newContext({hasTouch:true,isMobile:mobile,viewport:{width,height},reducedMotion:reduced?'reduce':'no-preference'})
    const p=await ctx.newPage()
    p.useTouch=mobile
    p.on('pageerror',e=>errors.push(String(e)))
    const key='personal-v1/island',read=()=>boardRead(p,key),view=async()=>present(await read())
    const btn=id=>p.locator('[data-action="'+id+'"]')
    const hit=async(id,ms=235)=>{
      await p.locator('[data-action="'+id+'"]:enabled').waitFor({state:'attached',timeout:4500})
      await tap(p,id,ms)
    }
    async function snap(id){
      const rows=await p.locator('button[data-action]:enabled').evaluateAll(bs=>bs.map(b=>[b.dataset.action,b.getBoundingClientRect().toJSON()]))
      for(const [name,r] of rows){
        assert.ok(r.x>=-1&&r.y>=-1&&r.right<=width+1&&r.bottom<=height+1,width+' '+id+' '+name)
        if(/^(mainCourse|seePace|seeHeart|port-|crystal-|bring-|endReview|charge|lift-|steady-|secure-)/.test(name))assert.ok(r.width>=43&&r.height>=43,name)
      }
      await p.screenshot({path:dir+width+'-'+id+'.png',scale:'css'})
    }
    const base='http://shine.test/'
    let prior=process.argv.includes('--upgrade')
    await p.route('**/*',r=>new URL(r.request().url()).pathname==='/seed'?
      r.fulfill({contentType:'text/html',body:'<title>Isolated fixture</title>'}):
      r.fulfill({path:resolve(prior?'artifacts/v023/prev022.html':'dist/雾海灯塔队-个人题库.html'),contentType:'text/html; charset=utf-8'}))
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
    try{
      await load('start')
      await hit('land');await hit('charge')
      const first=await read()
      if(prior){
        prior=false
        await p.reload()
        await p.waitForSelector('#loading',{state:'hidden'})
        assert.deepEqual((await read()).activity,first.activity)
      }
      const answer=async()=>hit('option-'+question((await read()).activity.issued.item).answer,460)
      await answer();await hit('light');await hit('light',660)
      assert.equal((await view()).energy,2)
      assert.equal((await view()).reef.left,0)
      await snap('lit')
      await hit('charge');await answer()
      assert.equal((await view()).energy,2)
      assert.equal((await view()).reef.left,2)
      await snap('burst')
      await hit('burst')
      assert.equal((await view()).phase,'won')
      await load('anchor')
      const r=await btn('secure-anchor').boundingBox()
      const x=r.x+r.width/2,y=r.y+r.height/2
      const original=await read()
      for(const drag of [[[90,0],[0,40]],[[0,50],[0,0]],[[0,24]]]){
        await p.mouse.move(x,y);await p.mouse.down()
        for(const [dx,dy] of drag)await p.mouse.move(x+dx,y+dy,{steps:6})
        await p.mouse.up();await p.waitForTimeout(360)
        if(drag.length>1)assert.equal((await read()).rev,original.rev)
      }
      assert.equal((await read()).rev,original.rev+1)
      assert.equal(mistLeft(await view()),7)
      await snap('fork')
      await hit('light',650);await snap('escort')
      assert.equal((await view()).reef.current.route,'escort')
      await load('anchor');await hit('steady-anchor')
      assert.equal(mistLeft(await view()),7)
      assert.ok((await view()).hp>present(original).hp)
      await hit('burst',600);await snap('fast')
      assert.equal((await view()).reef.current.route,'fast')

      await load('first')
      await hit('go-homeward');await hit('port-0');await hit('relic-1')
      for(const [n,j] of [0,1,2,2].entries())await hit('crystal-'+n+'-'+j,330)
      await snap('early')
      assert.equal(board(0,(await view()).homeward.ports[0].run).step,4)
      const won=await read()
      await hit('seePace');await snap('hint')
      assert.equal(await btn('retryPort').count(),0)
      await hit('endReview')
      assert.deepEqual(await read(),won)
      await hit('mainCourse')
      assert.equal((await view()).area,1)
      assert.equal((await view()).screen,'map')
      await snap('course')
      assert.deepEqual((await read()).study,won.study)
      await load('one')
      await hit('go-homeward');await hit('port-0')
      await hit('seeHeart');await snap('heart');await hit('close')
      assert.equal(await btn('retryPort').count(),1)
      await hit('retryPort')
      assert.ok((await view()).homeward.ports[0].best)
      assert.equal((await view()).homeward.ports[0].run,undefined)

      await load('boss')
      const before=await read()
      await hit('go-homeward');await hit('port-4');if(await btn('teamTide').count())await hit('teamTide');await hit('bring-2');await hit('relic-2')
      await snap('mirror')
      assert.match(await btn('crystal-0-1').getAttribute('aria-label'),/中3，右4，共7/)
      await hit('crystal-0-1',200);await snap('mirror-hit')
      assert.deepEqual(board(4,(await view()).homeward.ports[4].run).left,[3,0,0])
      await hit('close');await p.reload()
      await p.waitForSelector('#loading',{state:'hidden'})
      await hit('go-homeward');await hit('port-4')
      assert.ok(await btn('relic-1').isDisabled())
      await snap('spent')
      if(await btn('teamTide').count())await hit('teamTide');await hit('bring-0');await hit('crystal-1-0')
      await hit('bring-1');await hit('crystal-2-0',400)
      assert.equal(board(4,(await view()).homeward.ports[4].run).wave,1)
      assert.ok(await btn('relic-2').isEnabled())
      await snap('wave')
      const after=await read()
      assert.deepEqual(after.growth,before.growth)
      assert.deepEqual(after.study,before.study)
      await load('resume')
      const pending=await read()
      await hit('go-homeward');await snap('resume')
      assert.ok(await btn('port-10').isDisabled())
      await hit('port-5')
      assert.ok(await btn('crystal-1-2').isEnabled())
      await hit('close');await hit('rescueMap')
      assert.ok(await btn('port-4').isEnabled())
      assert.deepEqual(await read(),pending)
      console.log('PASS',width,height,reduced?'reduced':'standard','lamp, grip, cancel, fork, return, stars, mirror, wave, resume')
    }catch(e){await snap('error');throw e}
    finally{await ctx.close()}
  }
  assert.deepEqual(errors,[])
}finally{await browser.close()}
