// All interactive checkpoints are generated through real game commands in isolated storage.
import assert from 'node:assert/strict'
import {mkdirSync} from 'node:fs'
import {resolve} from 'node:path'
import {launch,tap} from './browser.mjs'
import {boardRead} from './voyage-state.mjs'
import {board,fire,source,codeOf,pennantCount,qualifies} from '../src/domain/homeward.ts'
import {rehearsal,labView} from '../src/ui/challenge.ts'
import {present} from '../src/ui/model.ts'
import {pack} from '../src/platform/save.ts'
import {finishNet,routeOf} from './nets.mjs'
import {marks as states,challenge} from './v025-fixtures.mjs'
const dir=process.argv.includes('--v030')?'artifacts/v030/flags/':process.argv.includes('--v029')?'artifacts/v029/flags/':process.argv.includes('--v028')?'artifacts/v028/flags/':process.argv.includes('--v027')?'artifacts/v027/flags/':process.argv.includes('--v026')?'artifacts/v026/flags/':'artifacts/v025/new/'
mkdirSync(dir,{recursive:true})
const trial=process.argv.includes('--one')?[[390,844,false]]:[[390,844,false],[320,530,true],[1366,768,false]]
const browser=await launch(),errors=[]
try{
  for(const [width,height,reduced] of trial){
    const mobile=width<600
    const ctx=await browser.newContext({hasTouch:true,isMobile:mobile,viewport:{width,height},reducedMotion:reduced?'reduce':'no-preference'})
    const p=await ctx.newPage()
    p.useTouch=mobile
    p.on('pageerror',e=>errors.push(String(e)))
    const key='personal-v1/island',read=()=>boardRead(p,key),view=async()=>present(await read())
    const btn=id=>p.locator('[data-action="'+id+'"]')
    let taps=0,last
    const hit=async(id,ms=195)=>{
      last=id;taps++
      await p.locator('[data-action="'+id+'"]:enabled').waitFor({state:'attached',timeout:4500})
      await tap(p,id,ms)
    }
    async function snap(id){
      const rows=await p.locator('button[data-action]:enabled').evaluateAll(bs=>bs.map(b=>[b.dataset.action,b.getBoundingClientRect().toJSON()]))
      for(const [name,r] of rows){
        assert.ok(r.x>=-1&&r.y>=-1&&r.right<=width+1&&r.bottom<=height+1,width+' '+id+' '+name)
        if(/^(firstMate|probe-|partner-|step-|sample-|claim|tilt-|haul-|testBest|flag-|pennants|assist-|teamTide|foldTide|mainCourse|seePace|seeHeart|port-|crystal-|bring-|endReview|charge|lift-|steady-|secure-)/.test(name))assert.ok(r.width>=43&&r.height>=43,name)
      }
      await p.screenshot({path:dir+width+'-'+id+'.png',scale:'css'})
    }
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
    try{
      await load('friend')
      const a=await read()
      await snap('full-crew')
      const friend=(await view()).stage.family
      await hit('firstMate')
      const boarded=await read()
      assert.equal(boarded.growth.squad[0],friend)
      assert.deepEqual(a.study,boarded.study)
      assert.deepEqual(a.growth.families,boarded.growth.families)
      await hit('sail-2-4');await hit('land')
      assert.equal((await read()).activity.active,friend)
      await snap('first-cast')
      await load('album');await hit('crew')
      await hit('page-1')
      const grow=await p.locator('button[data-action^="evolve-"]').first().getAttribute('data-action')
      const who=grow.slice(7)
      for(const form of [2,3]){
        await hit(grow);await hit('grow-'+who,457)
        await snap('grow-'+form)
        const saved=await read()
        assert.equal(saved.growth.families[who],form)
        await hit('trySkill')
        await hit('compare-1');await hit('compare-'+form);await hit('trialCast',749)
        await snap('skill-'+form)
        await hit('back')
        assert.deepEqual(await read(),saved)
      }
      await hit('crew');await hit('harbor')
      for(const i of [1,3]){
        const k=(i-1)/2
        await load('net-'+i)
        await hit('go-homeward');await hit('net-'+i)
        const first=await read()
        await snap('net-'+k)
        const opening=routeOf(first.voyage.homeward,k)[0]
        await hit('haul-'+opening.wrong,214)
        await snap('mistake-'+k)
        assert.deepEqual(await read(),first)
        if(k)for(let t=2;t!==opening.lane;t+=Math.sign(opening.lane-2))await hit('tilt-0-'+t+(opening.lane<2?'-l':'-r'))
        await snap('lined-'+k)
        await hit('haul-'+opening.move,238)
        const saved=await read()
        assert.equal(saved.voyage.homeward.nets[k],'1')
        states.set('rejoin',saved)
        await load('rejoin')
        await hit('go-homeward');await hit('net-'+i)
        await finishNet(i,hit,view,1,async name=>{await p.waitForTimeout(165);await snap(name)})
        const done=await read()
        assert.equal(done.voyage.homeward.nets[k],'123')
        assert.deepEqual(done.study,first.study)
        assert.deepEqual(done.growth,first.growth)
        await snap('reward-'+k)
        await hit('back');await hit('net-'+i)
        assert.equal(await p.locator('button[data-action^=haul-]').count(),0)
        assert.deepEqual(done,await read())
      }
      console.log('PASS',width,'full team recruit, two successive evolutions on page 2, trial, two nets: mistake, reload, replay')
      await load('champ')
      const start=await read()
      await hit('go-homeward')
      await hit('port-10')
      await snap('crown')
      await hit('testBest')
      const r=start.voyage.homeward.ports[10].best,lab=rehearsal(10,r)
      await snap('lab')
      const {prev}=labView(10,r,lab)
      await hit('probe-'+prev.left.findIndex(Boolean))
      await hit('partner-next')
      if(!prev.spent)await hit('probeTool-3')
      await snap('new')
      await hit('step-prev');await hit('step-next');await hit('resetProbe');await hit('back')
      assert.deepEqual(await read(),start)
      await hit('pennants')
      await snap('flags')
      let n=0
      for(const kind of ['solo','bare'])for(const i of width===390?[5,6,7,8,9,10]:[10]){
        await hit('flag-'+i+'-'+kind,349)
        const path=challenge(i,kind)
        let b=source(i,3),f=codeOf((await view()).squad[0].id)
        const change=async z=>{
          if(z===f)return
          if(!await btn('bring-'+z).count())await hit('teamTide')
          await hit('bring-'+z)
          if(await btn('foldTide').count())await hit('foldTide')
          f=z
        }
        for(const step of path){
          await change(step.f)
          if(step.relic)await hit('relic-'+step.relic)
          if(i===10&&!b.turn)await snap(kind+'-'+b.wave)
          if(i===10&&b.step===1)await snap(kind+'-lock')
          if(kind==='solo'&&b.step)assert.equal(await p.locator('[data-action^="bring-"]:enabled,[data-action^="assist-"]:enabled,[data-action="teamTide"]:enabled').count(),0)
          if(kind==='bare')assert.equal(await p.locator('[data-action^="relic-"]:enabled').count(),0)
          const next=fire(b,f,step.j,step.relic)
          await hit('crystal-'+b.step+'-'+step.j,next.end||b.wave!==next.wave?402:179)
          const v=(await view()).homeward,run=v.ports[i].run
          assert.deepEqual(board(i,run),next)
          b=next
          if(!b.end&&i===5&&b.step===1){
            await hit('close');await hit('flag-'+i+'-'+kind)
            assert.deepEqual((await view()).homeward.ports[i].run,run)
          }
        }
        const v=(await view()).homeward
        const rec=v.ports[i][kind]
        assert.ok(rec&&qualifies(kind,rec,board(i,rec)))
        n++
        if(i===10){
          await snap('won-'+kind)
          const saved=await read()
          await hit('testBest')
          const chosen=kind==='solo'?'单宠':'禁工具'
          const check=async t=>assert.equal(await p.locator('#targets').getAttribute('aria-label'),
            '风眼之巅 '+chosen+' 最佳战报，试第 '+(t+1)+' 招，共 '+rec.log.length/3+' 招')
          const {turn}=rehearsal(i,rec)
          await check(turn)
          await snap('study-'+kind)
          await hit('step-next');await check((turn+1)%(rec.log.length/3))
          await hit('back')
          assert.deepEqual(await read(),saved)
        }
        await hit(n===12?'back':'pennants')
      }
      const end=await read()
      assert.equal(pennantCount(end.voyage.homeward),n)
      await snap('finished')
      await hit('back');await snap('route');await hit('close')
      await p.reload();await p.waitForSelector('#loading',{state:'hidden'});await p.waitForTimeout(480)
      await snap('port')
      const reloaded=await read()
      assert.deepEqual(reloaded.voyage.homeward,end.voyage.homeward)
      assert.deepEqual(reloaded.study,start.study)
      assert.deepEqual(reloaded.growth,start.growth)
      console.log('PASS',width,n,'pennants, lab read-only, restored progress, browser clicks',taps)
    }catch(e){console.log(width,last,errors,await p.locator('button:enabled').evaluateAll(bs=>bs.map(b=>b.dataset.action)));await snap('error').catch(()=>{});throw e}
    finally{await ctx.close()}
  }
  assert.deepEqual(errors,[])
}finally{await browser.close()}
