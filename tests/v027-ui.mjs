// All interactive checkpoints are generated through real game commands in isolated storage.
import assert from 'node:assert/strict'
import {mkdirSync} from 'node:fs'
import {resolve} from 'node:path'
import {launch,tap} from './browser.mjs'
import {boardRead} from './voyage-state.mjs'
import {layout,voyage,frontier} from '../src/domain/starlight.ts'
import {explore} from './v027-fixtures.mjs'
import {pack} from '../src/platform/save.ts'
import {twelve,classic,solve} from './v026-fixtures.mjs'
const dir=process.argv.includes('--v030')?'artifacts/v030/new/':process.argv.includes('--v029')?'artifacts/v029/new/':process.argv.includes('--v028')?'artifacts/v028/new/':'artifacts/v027/new/'
const all=twelve()
const old=classic(all,3)
old.voyage.homeward.sky.at=3
old.voyage.homeward.sky.line=solve(3).full[0].path.slice(0,2)
const states=new Map([['full',all],['old',old]])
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
    const key='personal-v1/island',read=()=>boardRead(p,key)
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
        if(name.startsWith('scout-'))for(const [other,v] of rows)
          if(other!==name)assert.ok(Math.min(v.bottom,r.bottom)-Math.max(v.top,r.top)<0.5||
            Math.min(v.right,r.right)-Math.max(v.left,r.left)<0.5,'overlap '+id+' '+name+' '+other)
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
      const sky=async()=> (await read()).voyage.homeward.sky
      const move=async(id,i,column,ms=280)=>{
        await hit('landStar-'+id+'-'+i+'-'+column,ms)
        const s=await sky()
        assert.equal(s.line.length,i+1)
        assert.equal(s.line[i],id<frontier(s)?String(column):'ABCDE'[column])
      }
      const follow=async(id,path,start=0,shots='')=>{
        for(let i=start;i<path.length;i++){
          const j='ABCDE'.indexOf(path[i])
          await move(id,i,j,id<4?435:225)
          if(shots)await snap(shots+'-'+(i+1))
        }
      }
      await load('full')
      await hit('go-homeward')
      await snap('start')
      const before=await read()
      const preview=async name=>{
        const id=await p.locator('[data-action^="look-"]:enabled').first().getAttribute('data-action')
        const was=await read()
        await hit(id,275);await snap(name)
        assert.deepEqual(await read(),was)
      }
      await preview('show')
      await hit('scout-1-2')
      assert.deepEqual(await read(),before)
      await move(0,0,0)
      await hit('undoStar')
      assert.equal((await sky()).line,'')
      const first=explore(0)
      await follow(0,first.zero);await snap('lost')
      await hit('undoStar')
      assert.equal((await sky()).line,first.zero.slice(0,-1))
      await follow(0,first.zero,first.zero.length-1)
      await hit('retryStar')
      await follow(0,first.one);await snap('one')
      await hit('retryStar')
      const count=process.argv.includes('--short')?4:width===390?16:9
      for(let id=0;id<count;id++){
        const {full}=explore(id)
        if(id>0){await hit('nextStar');await snap('map'+id)}
        if([1,2,3].includes(id))await preview('show'+id)
        if(id===1){
          // Finish a round without the key. A tap on the closed gate may point at
          // the missed key and the undo button, but can never give a star.
          const alt=explore(1).drift
          await follow(1,alt.slice(0,-1))
          const missed=await read()
          await hit('scout-5-1')
          await snap('locked')
          assert.deepEqual(await read(),missed)
          await hit('undoStar')
          await hit('retryStar')
        }
        const shots=id<4||id===8||id===15?'s'+id:''
        if(id<3){
          const stop=[2,4,2][id]
          await follow(id,full.slice(0,stop),0,shots)
          const saved=await sky(),after=voyage(saved,id,saved.line)
          if(id===0)assert.ok(after.pos===4&&after.pearls===2&&after.wing)
          if(id===1)assert.ok(after.key)
          if(id===2)assert.ok(after.wind)
          await hit('wings');await snap('mid-book'+id);await hit('back')
          await reload();await hit('go-homeward')
          assert.deepEqual(await sky(),saved)
          await hit('undoStar')
          const back=await sky()
          assert.ok(!voyage(back,id,back.line).key&&!voyage(back,id,back.line).wind)
          await follow(id,full,stop-1,shots)
        }else await follow(id,full,0,shots)
        const s=await sky()
        assert.equal(s.log[id],full)
        assert.ok(voyage(s,id,s.line).full)
        if(id===0){
          await hit('wings');await hit('skin-1');await snap('skin');await hit('back')
        }
        if(id===3)console.log('PASS',width,'intro, key, wind, current, replay')
      }
      await hit('wings')
      if(count>=12)await hit('skin-4')
      await snap('book')
      while(await btn('previousPage').isEnabled())await hit('previousPage')
      for(let i=1;i<=3;i++){
        await hit('chart-'+i)
        const r=explore(i)
        await follow(i,r.drift,0,i===1?'detour':'')
        const s=await sky()
        assert.equal(s.log[i],r.full)
        assert.equal(s.drift[i],r.drift)
        await hit('wings')
      }
      await snap('seal')
      await hit('back');await hit('back')
      await hit('ledger');await snap('ledger')
      await hit('back');await hit('close');await reload()
      await snap('home')
      const after=await read()
      assert.deepEqual(after.growth,before.growth)
      assert.deepEqual(after.study,before.study)
      assert.deepEqual(after.voyage.homeward.ports,before.voyage.homeward.ports)
      await load('old')
      await hit('go-homeward')
      await snap('old')
      const original=solve(3).full[0].path
      for(let i=2;i<6;i++)await move(3,i,+original[i])
      assert.equal((await sky()).log[3],original)
      await hit('nextStar');await snap('new')
      await follow(4,first.full)
      await hit('wings')
      await snap('mixed')
      assert.equal((await sky()).from,4)
      await hit('previousPage');await hit('chart-0');await snap('classic')
      assert.equal(layout(await sky()).length,6)
      console.log('PASS',width,count,'new charts, separate seals, archive boundary,',taps,'touches')
    }catch(e){
      console.log('Failed',width,last,errors,await p.locator('button:enabled').evaluateAll(bs=>bs.map(b=>b.dataset.action)))
      await p.screenshot({path:dir+width+'-error.png'}).catch(()=>{})
      throw e
    }finally{await ctx.close()}
  }
  assert.deepEqual(errors,[])
}finally{await browser.close()}
