import {solve} from './answer-ui.mjs'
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

const states=new Map(),dir=process.env.ART_REVIEW_DIR?process.env.ART_REVIEW_DIR+'/':'artifacts/v015/ui/'
mkdirSync(dir,{recursive:true})
voyage14('F02',true,(id,s)=>{
  if(!states.has(id))states.set(id,s)
  const m=present(s)
  if(m.reef?.ready)states.set(m.reef.ready,s)
  if(m.energy===2&&m.reef?.left&&!m.reef.ready)states.set('burst-'+m.stage.node,s)
})
const browser=await launch(),errors=[]
try{
  for(const [width,height,reduced] of [[390,844,false],[320,568,true]]){
    const ctx=await browser.newContext({hasTouch:true,isMobile:width<600,viewport:{width,height},reducedMotion:reduced?'reduce':'no-preference'})
    const p=await ctx.newPage(),mobile=width<600
    p.useTouch=mobile
    p.on('pageerror',e=>errors.push(e.message))
    const key='personal-v1/island',read=()=>boardRead(p,key),view=async()=>present(await read())
    const hit=async(id,ms=310)=>{
      await p.locator('[data-action="'+id+'"]:enabled').first().waitFor({timeout:4200})
      await tap(p,id,ms)
    }
    const snap=(id,clip)=>p.screenshot({path:dir+width+'-'+id+'.jpg',clip,type:'jpeg',quality:92})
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
    for(const delay of (reduced?[420]:[370,545,643,950])){
      await load('2-1-0')
      await hit('light',296)
      let a=(await read()).activity
      assert.equal(question(a.issued.item).format,'single')
      const ans='option-'+question(a.issued.item).answer
      const btn=p.locator('[data-action="'+ans+'"]:enabled')
      const box=await btn.boundingBox()
      const press=async b=>await p.touchscreen.tap(b.x+b.width/2,b.y+b.height/2)
      await press(box)
      const start=performance.now()
      const guard=p.locator('[data-action="guard"]:enabled')
      await guard.waitFor({state:'visible',timeout:2400})
      const shown=performance.now()-start
      const b=await guard.boundingBox()
      const name=delay+'-'+(reduced?'low':'full')
      await p.waitForTimeout(Math.max(0,delay+start-performance.now()))
      const at=performance.now()-start
      await press(b)
      await p.waitForTimeout(445)
      const m=await read()
      const issued=m.activity.issued
      console.log(name,'shown',Math.round(shown),'tap',Math.round(at),'issued',issued?.skill||'-','turns',m.activity.roundsDone)
      await snap(name+'-after')
      assert.equal(issued,null)
      assert.equal(m.activity.roundsDone,2)
      assert.equal(m.activity.turns[1].echo,true)
    }
    const reload=async()=>{
      await p.reload();await p.waitForSelector('#loading',{state:'hidden'});await p.waitForTimeout(316)
    }
    for(const node of ['1-2','1-4','1-5']){
      const g=play(states.get(node+'-0'))
      while(!present(g.state).reef.ready){
        if(!present(g.state).reef.left){g.act('charge');g.pick()}
        g.act('attack',{skill:'light'})
        if(g.state.activity.phase==='lost')assert.fail(node)
      }
      states.set('final-'+node,g.state)
      await load('final-'+node)
      const k=(await view()).reef.ready
      assert.equal((await view()).fog,0)
      assert.equal(await p.locator('[data-action="charge"],[data-action="light"],[data-action="burst"],[data-action="steady-'+k+'"]').count(),0)
      await snap('finish-'+node)
      await reload()
      await hit((reduced?'secure-':'lift-')+k,465)
      assert.equal((await view()).phase,'won')
      await snap('safe-'+node)
    }
    for(const n of [2,3,4]){
      await load('map-'+n+'-2')
      const a=(await view()).habitat
      await snap('rare-map-'+n)
      await hit('visitTrail')
      await hit('trace-'+[...a.keys].find(k=>k!==a.path[0]))
      await snap('wrong-'+n)
      assert.equal((await view()).habitat.found,'')
      await hit('trace-'+a.path[0])
      await reload()
      await hit('visitTrail')
      assert.equal((await view()).habitat.found,a.path[0])
      for(const key of a.path.slice(1))await hit('trace-'+key)
      assert.ok((await view()).rare.includes(a.family))
      await snap('rare-'+n)
      await hit('back')
    }
    await load('ending')
    await hit('crew')
    if(await p.locator('[data-action="practice-F02"]').count()){
      await hit('practice-F02');await hit('pet-burst',397)
    }
    await hit('evolve-F02');await hit('grow-F02',577)
    const saved=await read()
    await snap('growing');await p.waitForTimeout(800);await snap('evolved')
    await hit('trySkill');await hit('trialCast',706);await snap('trial')
    await hit('trialCast',341);await hit('back')
    assert.deepEqual(saved,await read())
    await hit('crew');await hit('harbor');await hit('hub');await hit('go-atlas');await hit('area-1')
    await hit('dest-2-1');await hit('land');await hit('signal')
    await hit('light')
    const task=question((await read()).activity.issued.item)
    await solve(hit,task)
    await snap('partner')
    const partner=(await view()).party.find(v=>v.id!=='F02')
    await hit('swap-'+partner.id);await hit('light')
    assert.ok((await view()).sea.beacon)
    for(let i=0;i<10&&(await view()).phase==='choose';i++){
      await hit('light')
      const a=(await read()).activity
      if(a.issued)await solve(hit,question(a.issued.item))
    }
    assert.equal((await view()).phase,'won')
    await snap('beacon');await hit('claim');await reload()
    assert.ok((await view()).beacons.includes('2-1'))
    await snap('home')
    console.log('PASS',width,height,'fog, trails, skill trial, swap and beacon')
    await ctx.close()
  }
  assert.deepEqual(errors,[])
}finally{await browser.close()}
