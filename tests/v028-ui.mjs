import {solve} from './answer-ui.mjs'
import {twelve} from './v026-fixtures.mjs'
import {marks,champ,challenge,album} from './v025-fixtures.mjs'
import {explore} from './v027-fixtures.mjs'
import {voyage} from '../src/domain/starlight.ts'
import {train} from './hello.ts'
import {headings} from './nets.mjs'
// V0.28, two route choices and practice without changing the player's score. Anonymous profiles made by legal commands only.
import assert from 'node:assert/strict'
import {mkdirSync} from 'node:fs'
import {resolve} from 'node:path'
import {launch,tap} from './browser.mjs'
import {boardRead} from './voyage-state.mjs'
import {play} from './seas-fixtures.mjs'
import {board,source,surge,familyId} from '../src/domain/homeward.ts'
import {present} from '../src/ui/model.ts'
import {mistLeft} from '../src/ui/mist.ts'
import {question} from '../src/domain/content.ts'
import {pack} from '../src/platform/save.ts'

const dir=process.argv.includes('--v030')?'artifacts/v030/controls/':process.argv.includes('--v029')?'artifacts/v029/controls/':'artifacts/v028/actions/',states=new Map()
mkdirSync(dir,{recursive:true})
for(const [key,s] of marks){
  if(key==='map-2-1')states.set('first',s)
  if(key==='story-1-1')states.set('start',s)
}
const duo=play(marks.get('map-2-1'))
duo.act('crew')
train(duo.state,(_,op,args)=>duo.act(op,args),'F02')
duo.act('evolve',{family:'F02'});duo.act('crew');duo.act('harbor')
duo.act('sail',{node:'2-1'});duo.act('land');duo.act('attack',{skill:'light'})
if(duo.state.activity.issued)duo.pick()
states.set('partner',duo.state)
const harbor=play(marks.get('story-1-6'))
harbor.act('land')
harbor.fight((s,m)=>{if(m.reef?.ready==='anchor')states.set('anchor',s)})
states.set('freshPort',album)
for(const n of [2,3,4])states.set('area-'+n,marks.get('story-'+n+'-1'))
const star=play(twelve())
function chart(area,path){
  if(area)star.act('soar',{area:area-1,key:'map',action:star.state.voyage.homeward.sky.line.length,option:String(area)})
  for(const [action,letter] of [...path].entries())star.act('soar',{key:'land',area,action,option:String('ABCDE'.indexOf(letter))})
}
states.set('blank',star.state)
for(let i=0;i<8;i++)chart(i,explore(i).full)
chart(8,'DCBCCEDB')
states.set('ninth',star.state)
const eye=play(champ)
eye.act('expedition',{area:10,key:'retry',action:eye.state.voyage.homeward.ports[10].run.log.length/3})
for(const [action,{f,j}] of challenge(10,'bare').entries()){
  eye.act('expedition',{area:10,key:'cast',action,family:familyId(f),option:j+'0'})
  if(board(10,eye.state.voyage.homeward.ports[10].run).wave)break
}
states.set('eye',eye.state)
const g=play(states.get('freshPort'))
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
  for(const [width,height,reduced] of (process.argv.includes('--one')?[[390,844,false]]:[[390,844,false],[320,530,true],[1366,768,false]])){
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
        if(/^(shadow-|assist-|crystal-|relic-|probe-|reviseStar|retryStar|nextStar|compass|option-)/.test(name))
          for(const [other,v] of rows)if(other!==name)assert.ok(
            Math.min(v.bottom,r.bottom)-Math.max(v.top,r.top)<.5||Math.min(v.right,r.right)-Math.max(v.left,r.left)<.5,
            'overlap '+width+' '+id+' '+name+' '+other)
        assert.ok(r.x>=-1&&r.y>=-1&&r.right<=width+1&&r.bottom<=height+1,width+' '+id+' '+name)
        if(/^(mainCourse|seePace|seeHeart|port-|crystal-|bring-|endReview|charge|lift-|steady-|secure-)/.test(name))assert.ok(r.width>=43&&r.height>=43,name)
      }
      await p.screenshot({path:dir+width+'-'+id+'.png',scale:'css'})
    }
    const base='http://shine.test/'
    let prior=process.argv.includes('--upgrade')
    await p.route('**/*',r=>new URL(r.request().url()).pathname==='/seed'?
      r.fulfill({contentType:'text/html',body:'<title>Isolated fixture</title>'}):
      r.fulfill({path:resolve(prior?'artifacts/v028/prev027.html':'dist/雾海灯塔队-个人题库.html'),contentType:'text/html; charset=utf-8'}))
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
      if(width===390){
        await p.setViewportSize({width:844,height:390});await p.waitForTimeout(275)
        await p.screenshot({path:dir+'844-quiz.png',scale:'css'})
        const boxes=await p.locator('[data-action]:enabled').evaluateAll(bs=>bs.map(b=>[b.dataset.action,b.getBoundingClientRect().toJSON()]))
        for(const [id,r] of boxes){
          assert.ok(r.top>=-1&&r.bottom<=391&&r.left>=-1&&r.right<=845,id)
          if(id.startsWith('option-'))assert.ok(r.height>=44,id)
          for(const [other,z] of boxes)if(id!==other)assert.ok(Math.min(r.bottom,z.bottom)-Math.max(r.top,z.top)<.5||
            Math.min(r.right,z.right)-Math.max(r.left,z.left)<.5,id+' / '+other)
        }
        await hit('option-'+question(first.activity.issued.item).answer)
        assert.ok(!(await read()).activity.issued)
        await p.setViewportSize({width,height})
        await load('start');await hit('land');await hit('charge')
      }
      if(width===390){
        await snap('startQ')
        const correct=question(first.activity.issued.item).answer
        await hit('option-'+(correct==='A'?'B':'A'),515)
        await snap('wrong')
        await p.reload();await p.waitForSelector('#loading',{state:'hidden'});await p.waitForTimeout(310)
        await snap('returnWrong')
        console.log('WRONG',first.activity.issued.item,(await read()).activity.issued?.item,await btn('charge').count(),(await read()).study.history.length)
        await load('start');await hit('land');await hit('charge')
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
      await snap('anchor')
      for(const drag of [[[90,0],[0,40]],[[0,50],[0,0]],[[0,24]]]){
        await p.mouse.move(x,y);await p.mouse.down()
        for(const [dx,dy] of drag)await p.mouse.move(x+dx,y+dy,{steps:6})
        await p.mouse.up();await p.waitForTimeout(360)
        if(drag.length>1)assert.equal((await read()).rev,original.rev)
      }
      assert.equal((await read()).rev,original.rev+1)
      assert.equal(mistLeft(await view()),7)
      await snap('fork')
      await hit('light',85);await snap('motionA');await p.waitForTimeout(230);await snap('motionB');await p.waitForTimeout(600);await snap('escort')
      assert.equal((await view()).reef.current.route,'escort')
      await load('anchor');await hit('steady-anchor')
      assert.equal(mistLeft(await view()),7)
      assert.ok((await view()).hp>present(original).hp)
      await hit('burst',600);await snap('fast')
      assert.equal((await view()).reef.current.route,'fast')

      if(width===390){
        await load('partner')
        const was=await read()
        await hit('compass');await snap('help-partner')
        assert.deepEqual(await read(),was)
        await hit('swap-'+(await view()).partner.id)
        await snap('help-after')
        await hit((await view()).routeMove)
        const pending=(await read()).activity.issued
        if(pending)await solve(hit,question(pending.item))
        assert.equal((await view()).sea.boats,2)
        for(const n of [2,3,4]){
          for(const alt of [false,true]){
            await load('area-'+n);await hit('land')
            const turn=async skill=>{
              await hit(skill)
              const q=(await read()).activity.issued
              if(q)await solve(hit,question(q.item))
            }
            const first=n===4?'guard':'light'
            await snap('channel-'+n)
            if(n===2&&!alt){
              await hit(first)
              const card=question((await read()).activity.issued.item)
              const wrong=card.choices.find(a=>a.id!==card.answer)
              await hit('option-'+wrong.id,320)
              assert.equal((await view()).sea.boats,1)
              await p.reload();await p.waitForSelector('#loading',{state:'hidden'})
              await p.waitForTimeout(240)
              assert.equal((await read()).activity.issued.item,card.id)
              await solve(hit,card)
            }else await turn(first)
            await snap('lane-'+n)
            const before=await read()
            await hit('compass')
            await snap('guide-'+n)
            assert.deepEqual(await read(),before)
            await turn(alt?first:n===4?'light':'guard')
            await p.waitForTimeout(350)
            assert.equal((await view()).sea.boats,alt?1:2,'area '+n)
            await snap('boats-'+n+'-'+(alt?1:2))
            await p.reload();await p.waitForSelector('#loading',{state:'hidden'})
            assert.equal((await view()).sea.boats,alt?1:2)
          }
        }
      }
      await load('first')
      await hit('go-homeward');await hit('port-0');await hit('relic-1')
      for(const [n,j] of [0,1,2,2].entries()){
        if(n===2){await p.waitForTimeout(325);await snap('third')}
        await hit('crystal-'+n+'-'+j,330)
      }
      await snap('early')
      assert.equal(board(0,(await view()).homeward.ports[0].run).step,4)
      const won=await read()
      await hit('seePace');await snap('hint')
      assert.equal(await btn('retryPort').count(),0)
      assert.equal((await view()).homeward.ports[0].run.log,'101110120120')
      await hit('probeReview');await snap('probe')
      await hit('resetProbe');await hit('probe-2');await snap('original')
      await hit('partner-next');await hit('probe-2');await snap('changed')
      await hit('back')
      assert.deepEqual(await read(),won)
      await hit('seePace');await hit('endReview')
      assert.deepEqual(await read(),won)
      await hit('mainCourse')
      assert.equal((await view()).area,1)
      assert.equal((await view()).screen,'map')
      await snap('course')
      assert.deepEqual((await read()).study,won.study)
      await load('first')
      await hit('go-homeward');await hit('port-0');await hit('relic-1')
      await hit('crystal-0-0',138);await hit('crystal-1-1',160)
      const shadow=await p.locator('button[data-action^="shadow-assist-"]:enabled').first().getAttribute('data-action')
      const rev=(await read()).rev
      assert.match(shadow,/-2$/)
      const sibling=shadow.slice(7)
      await p.evaluate(([id,sibling])=>{
        const quick=[id,sibling].map(key=>document.querySelector('[data-action="'+key+'"]'))
        for(const b of quick)b.click()
      },[shadow,sibling])
      await p.waitForTimeout(620)
      assert.equal((await read()).rev,rev+1)
      const rescued=board(0,(await view()).homeward.ports[0].run)
      assert.ok(rescued.won&&rescued.step===3)
      await snap('three-moves')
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
      await hit('crystal-0-1',115);await snap('mirror-hit');await p.waitForTimeout(300);await snap('mirror-next');await p.waitForTimeout(810);await snap('mirror-rest')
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
      await load('eye');await hit('go-homeward');await hit('port-10');await snap('eye')
      const b=board(10,(await view()).homeward.ports[10].run)
      const {pearlAt}=await import('../src/domain/homeward.ts')
      const gem=pearlAt(b)
      assert.ok(gem>=0)
      await hit('crystal-'+b.step+'-'+gem)
      const got=board(10,(await view()).homeward.ports[10].run)
      assert.equal(got.hearts,b.hearts)
      assert.equal(got.pearls,b.pearls+1)
      await snap('eye-got')
      await load('ninth');await hit('go-homeward');await snap('two-star')
      await hit('reviseStar');await snap('refork')
      const sky=async()=> (await view()).homeward.sky
      assert.equal((await sky()).line,'DCBCCED')
      await p.reload();await p.waitForSelector('#loading',{state:'hidden'})
      await hit('go-homeward');await hit('landStar-8-7-0')
      await snap('three-star')
      const top=await sky()
      assert.ok(voyage(top,8,top.log[8]).full)
      await hit('reviseStar');await hit('landStar-8-7-1')
      assert.deepEqual((await sky()).log,top.log)
      assert.deepEqual((await sky()).drift,top.drift)
      await hit('retryStar')
      assert.equal((await sky()).line,'')
      if(width===390){
        // A zero-star trip must offer both undo and reset.
        await load('blank');await hit('go-homeward')
        for(const [n,k] of [...explore(0).zero].entries())await hit('landStar-0-'+n+'-'+'ABCDE'.indexOf(k))
        await snap('zero')
        await hit('undoStar')
      }
      console.log('PASS',width,height,reduced?'reduced':'standard','lamp, grip, cancel, fork, practice, mirror, wave, pearl, ninth, resume')
    }catch(e){await p.screenshot({path:dir+width+'-error.png',scale:'css'});console.error(errors);throw e}
    finally{await ctx.close()}
  }
  assert.deepEqual(errors,[])
}finally{await browser.close()}
