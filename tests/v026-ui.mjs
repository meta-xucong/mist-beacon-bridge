// All interactive checkpoints are generated through real game commands in isolated storage.
import assert from 'node:assert/strict'
import {mkdirSync} from 'node:fs'
import {resolve} from 'node:path'
import {launch,tap} from './browser.mjs'
import {boardRead} from './voyage-state.mjs'
import {sail} from '../src/domain/starlight.ts'
import {allQuestions} from '../src/domain/content.ts'
import {present} from '../src/ui/model.ts'
import {pack} from '../src/platform/save.ts'
import {finishNet,routeOf} from './nets.mjs'
import {marks as states} from './v025-fixtures.mjs'
import {twelve,lesson,solve,classic} from './v026-fixtures.mjs'
const dir=process.argv.includes('--v030')?'artifacts/v030/legacy/':process.argv.includes('--v029')?'artifacts/v029/legacy/':process.argv.includes('--v028')?'artifacts/v028/legacy/':process.argv.includes('--v027')?'artifacts/v027/legacy/':'artifacts/v026/new/'
const all=twelve()
states.set('full',all)
const cards=allQuestions.filter(q=>q.id.startsWith('H26_'))
assert.equal(cards.length,8)
for(const q of cards)states.set(q.id,lesson(q).state)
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
        if(!name.startsWith('sound'))assert.ok(r.width>=43&&r.height>=43,name)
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
      const reload=async()=>{
        await p.reload();await p.waitForSelector('#loading',{state:'hidden'});await p.waitForTimeout(290)
      }
      if(!process.argv.includes('--branches')){
      const old=classic(all,width===390&&!process.argv.includes('--quick')?13:4)
      states.set('classic',old)
      await load('classic')
      await hit('go-homeward')
      await snap('sea')
      const sea=async()=> (await read()).voyage.homeward.sky
      const steps=async(i,path,start=0)=>{
        for(let j=start;j<path.length;j++){
          await hit('landStar-'+i+'-'+j+'-'+path[j],258)
          assert.equal((await sea()).line,path.slice(0,j+1))
        }
      }
      const first=solve(0),best=first.full[0].path
      await steps(0,first.zero.path.slice(0,1))
      await snap('spent')
      await hit('undoStar')
      assert.equal((await sea()).line,'')
      await steps(0,first.zero.path)
      assert.deepEqual((await sea()).log,old.voyage.homeward.sky.log)
      await snap('lost')
      await hit('retryStar')
      await steps(0,first.simple.path)
      assert.equal((await sea()).log[0],first.simple.path)
      await snap('one')
      await hit('retryStar')
      await steps(0,best.slice(0,3))
      await snap('middle')
      const mid=await sea()
      await hit('wings');await snap('mid-book');await hit('back')
      await reload()
      await hit('go-homeward')
      assert.deepEqual(await sea(),mid)
      await steps(0,best,3)
      assert.equal(sail(0,(await sea()).log[0]).full,true)
      await snap('perfect')
      await hit('wings');await snap('unlock');await hit('skin-1')
      assert.equal((await sea()).skin,1)
      await snap('equipped');await hit('back')
      await hit('nextStar')
      await snap('second')
      const count=width===390&&!process.argv.includes('--quick')?13:4
      for(let i=1;i<count;i++){
        const path=solve(i).full[0].path
        if(i===1){
          await steps(i,path.slice(0,3))
          await snap('fly-1')
          await steps(i,path,3)
        }else await steps(i,path)
        if(i+1<count)await hit('nextStar')
      }
      await hit('wings')
      if(count>4){
        await hit('skin-4')
        await snap('twelve')
        while(await btn('previousPage').isEnabled())await hit('previousPage')
      }
      await snap('book')
      for(let i=0;i<Math.min(count,4);i++){
        await hit('chart-'+i)
        if(i===1)await snap('drift-goal')
        const drift=solve(i).drift.path
        const before=(await sea()).drift[i]
        await steps(i,drift)
        const actual=await sea()
        assert.equal(actual.line,drift)
        assert.equal(actual.drift[i],before&&sail(i,before).points>=sail(i,drift).points?before:drift)
        if(i===1||i===3)await snap('drift-'+i)
        await hit('wings')
      }
      await snap('seal')
      await hit('chart-0')
      assert.equal((await sea()).line,'')
      assert.equal(await btn('retryStar').isEnabled(),false)
      await steps(0,first.simple.path)
      const saved=await sea()
      assert.equal(saved.log.length,count)
      assert.equal(saved.log[0],best)
      await hit('back')
      await snap('map')
      await hit('ledger')
      await snap('ledger')
      await hit('otherScores');await snap('ledger-old')
      await hit('back')
      await hit('close');await reload()
      await snap('home')
      assert.deepEqual(await sea(),saved)
      const end=await read()
      assert.deepEqual(end.growth,all.growth)
      assert.deepEqual(end.study,all.study)
      assert.deepEqual(end.voyage.homeward.ports,all.voyage.homeward.ports)
      console.log('PASS sky',width,count,'perfect boards, zero, one, undo, resume, previous, color, home')
      }
      for(const k of [0,1]){
        const i=k?3:1
        await load('full')
        await hit('go-homeward');await hit('back');await hit('rescueMap');await hit('net-'+i)
        const episodes=[]
        for(let a=0;a<(width===390?5:2);a++){
          await hit('againNet')
          const before=await read()
          const moves=routeOf(before.voyage.homeward,k)
          episodes.push(moves.map(o=>o.lane).join(''))
          await snap('net-'+k+'-'+a)
          await hit('haul-'+moves[0].wrong,195)
          await snap('miss-'+k+'-'+a)
          await hit('traceNet',360)
          await snap('trace-'+k+'-'+a)
          assert.deepEqual(await read(),before)
          if(k)for(let t=2;t!==moves[0].lane;t+=Math.sign(moves[0].lane-2))await hit('tilt-0-'+t+(moves[0].lane<2?'-l':'-r'))
          await hit('haul-'+moves[0].move)
          await snap('mid-'+k+'-'+a)
          if(!a){
            const saved=await read()
            await reload();await hit('go-homeward');await hit('back');await hit('rescueMap');await hit('net-'+i)
            assert.deepEqual(await read(),{...saved,writerEpoch:saved.writerEpoch+1})
          }
          await finishNet(i,hit,view,1,async id=>{if(!a)await snap(id)})
          const now=await read()
          assert.equal(now.voyage.homeward.dives[k].path,episodes.at(-1))
          assert.equal(now.voyage.homeward.nets[k],'123')
          assert.deepEqual(now.growth,all.growth)
          assert.deepEqual(now.study,all.study)
          if(a)assert.notEqual(episodes.at(-1),episodes.at(-2))
        }
        await snap('net-win-'+k)
        console.log('PASS dives',width,i,episodes.join(' '))
      }
      for(const q of cards.filter(q=>width===390||q.id.endsWith('1'))){
        await load(q.id)
        const before=await read()
        await snap(q.id)
        await hit('unfold')
        await snap(q.id+'-show')
        assert.deepEqual(await read(),before)
        await hit('digit-9');await hit('submitDraft')
        await snap(q.id+'-wrong')
        assert.equal((await read()).study.history.at(-1).first,'wrong')
        await reload()
        for(const digit of q.answer)await hit('digit-'+digit)
        await hit('submitDraft')
        const after=await read(),last=after.study.history.at(-1)
        assert.ok(last.done&&last.first==='wrong'&&last.id===q.id)
        assert.equal(after.study.history.length,before.study.history.length+1)
      }
      console.log('PASS diagrams',width,taps)
    }catch(e){
      console.log('Failed',width,last,errors,await p.locator('button:enabled').evaluateAll(bs=>bs.map(b=>b.dataset.action)))
      await p.screenshot({path:dir+width+'-error.png'}).catch(()=>{})
      throw e
    }finally{await ctx.close()}
  }
  assert.deepEqual(errors,[])
}finally{await browser.close()}
