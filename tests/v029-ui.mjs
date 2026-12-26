import {marks,album} from './v025-fixtures.mjs'
import {frames,arrival} from '../src/ui/tale.ts'
import {convoy} from '../src/ui/harborLife.ts'
import {question} from '../src/domain/content.ts'
import {solve} from './answer-ui.mjs'
import assert from 'node:assert/strict'
import {mkdirSync} from 'node:fs'
import {resolve} from 'node:path'
import {launch,tap} from './browser.mjs'
import {boardRead} from './voyage-state.mjs'
import {play} from './seas-fixtures.mjs'
import {present} from '../src/ui/model.ts'
import {pack} from '../src/platform/save.ts'
const v30=process.argv.includes('--v030')
const dir=v30?'artifacts/v030/actions/':'artifacts/v029/actions/',states=new Map(marks)
mkdirSync(dir,{recursive:true})
const harbor=play(marks.get('story-1-6'))
harbor.act('land')
harbor.fight((s,m)=>{if(m.reef?.ready==='anchor')states.set('anchor',s)})
for(const opt of ['escort','fast']){
 const g=play(album)
 g.act('travel',{area:0});g.act('sail',{node:'1-6',key:'A',option:opt});g.act('land');g.fight()
 assert.equal(present(g.state).reef.current.route,opt)
 states.set(opt,g.state)
}
for(let i=0;i<4;i++){
 const game=play(marks.get('story-'+(i+1)+'-6'))
 game.act('land');game.fight();game.act('claim')
 states.set('tool-'+i,game.state)
}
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
        if(/^(seeTender|seeFerry|seeRope|recap|tale|finishTale|shore|tryTool|castDemo|loadBoat|manifest|cargo|port-|logPort|close$)/.test(name))
          for(const [other,v] of rows)if(other!==name)assert.ok(
            Math.min(v.bottom,r.bottom)-Math.max(v.top,r.top)<.5||Math.min(v.right,r.right)-Math.max(v.left,r.left)<.5,
            'overlap '+width+' '+id+' '+name+' '+other)
        assert.ok(r.x>=-1&&r.y>=-1&&r.right<=width+1&&r.bottom<=height+1,width+' '+id+' '+name)
        if(/^(seeTender|seeFerry|seeRope|recap|tale|finishTale|shore|tryTool|castDemo|loadBoat|manifest|cargo|port-|logPort|close$)/.test(name))assert.ok(r.width>=43&&r.height>=43,name)
      }
      await p.screenshot({path:dir+width+'-'+id+'.png',scale:'css'})
    }
    const base='http://shine.test/'
    let prior=process.argv.includes('--upgrade')
    await p.route('**/*',r=>new URL(r.request().url()).pathname==='/seed'?
      r.fulfill({contentType:'text/html',body:'<title>Isolated fixture</title>'}):
      r.fulfill({path:resolve(prior?(v30?'artifacts/v030/prev029.html':'artifacts/v029/prev028.html'):'dist/雾海灯塔队-个人题库.html'),contentType:'text/html; charset=utf-8'}))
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
      if(prior){
        await load('anchor')
        const s=await read()
        prior=false
        await p.reload()
        await p.waitForSelector('#loading',{state:'hidden'})
        assert.deepEqual((await read()).activity,s.activity)
      }
      for(const node of ['1-1','1-6','2-1','3-1','4-1']){
        await load('story-'+node)
        await snap('start-'+node)
        const old=await read()
        await hit('seeTender');await snap('fleet-'+node);await hit('close')
        await hit('seeFerry');await hit('close')
        if(node.startsWith('1-')){await hit('seeRope');await hit('close')}
        await hit('recap')
        for(let i=0;i<frames(present(old)).length;i++){
          if(i)await hit('taleNext')
          if(node==='1-6')await snap('recap-'+i)
        }
        await hit('talePrev');await hit('close')
        assert.deepEqual(await read(),old)
        await hit('land')
        await snap('fight-'+node)
      }
      for(const skill of ['light','burst']){
        await load('anchor')
        await hit('steady-anchor',800)
        await snap('choice')
        if(await btn('seeTender').count()){await hit('seeTender');await hit('close')}
        await hit('recap');await snap('pair');await hit('close')
        await hit(skill,750)
        assert.equal((await view()).reef.current.route,skill==='light'?'escort':'fast')
        await snap('path-'+skill)
      }
      for(const name of ['escort','fast']){
        await load(name);await snap(name)
        const result=await view()
        assert.match(arrival(result),name==='fast'?/左岸/:/两艘/)
        await hit('recap');await snap('road-'+name);await hit('close')
        await hit('claim')
      }
      for(let i=0;i<4;i++){
        await load('tool-'+i);await snap('end-'+i)
        const before=await read()
        await hit('tryTool');await snap('gift-'+i)
        await hit('castDemo-1',650);await snap('cast-'+i)
        await hit('clearDemo');await hit('close')
        assert.deepEqual(await read(),before)
        await hit('go-homeward');await snap('harbor-'+i);await hit('port-'+i)
        await hit('relic-'+(i+1));await hit('logPort')
        await snap('radio-'+i);await hit('closeDemo')
        assert.deepEqual(await read(),before)
      }
      await load('album')
      await hit('crew')
      await snap('crew')
      for(const id of ['F05','F08']){
        await hit('shore-'+id)
        const s=await read(),n=((s.lap??1)+(id==='F05'?1:2))%3
        await snap(id)
        await hit('shorePick-'+id+'-'+((n+1)%3))
        assert.deepEqual(await read(),s)
        await hit('shorePick-'+id+'-'+n,940)
        await snap(id+'-found')
        const after=await read()
        assert.equal(after.voyage.pets.memories[id].kind,'harbor')
        assert.deepEqual(after.growth,s.growth)
        await hit('shoreAgain');await hit('shorePick-'+id+'-'+n)
        assert.deepEqual(await read(),after)
        await hit('shoreDone')
      }
      await hit('harbor');await hit('ending');await hit('photo');await snap('portrait')
      for(const i of [2,3,4]){
        await load('map-'+i+'-2')
        await snap('map-'+i);await hit('manifest');await snap('manifest-'+i)
        const s=await read()
        await hit('courseView-1')
        assert.deepEqual(await read(),s)
        await hit('loadBoat')
        await hit(i===4?'land-coast':'land')
        await snap('match-'+i)
        const route=convoy(i+'-1',true)
        if(route.signal)await hit('signal')
        for(const skill of route.actions){
          await hit(skill)
          const issued=(await read()).activity.issued
          if(issued)await solve(hit,question(issued.item))
        }
        assert.equal((await view()).sea.boats,2)
        await snap('saved-'+i)
      }
      console.log(width,height,'PASS',reduced?'reduced':'motion')
    }catch(e){await p.screenshot({path:dir+width+'-error.png',scale:'css'});console.error(errors);throw e}
    finally{await ctx.close()}
  }
  assert.deepEqual(errors,[])
}finally{await browser.close()}
