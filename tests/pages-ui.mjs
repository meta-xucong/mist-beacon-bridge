import {twinRun,pairs} from '../src/domain/twins.ts'
import {art} from '../src/ui/paint.ts'
// Exercise the public URL in fresh profiles. No access to a private course library is required.
import {chromium,webkit,devices} from 'playwright'
import {mkdir} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
import {matchView,scoreboard} from '../src/domain/contest.ts'
import {question,lands} from '../src/domain/content.ts'
import {boardRead} from './voyage-state.mjs'
import {tap} from './browser.mjs'
import {printRoute} from '../src/domain/footprints.ts'

const url=process.env.PLAY_URL||'https://meta-xucong.github.io/mist-beacon-bridge/'
const storm=process.argv.includes('--storm')
const public50=process.argv.includes('--v050')
const honor49=public50||process.argv.includes('--v049')
const fleet48=honor49||process.argv.includes('--v048')
const league47=fleet48||process.argv.includes('--v047')
const cloud46=league47||process.argv.includes('--v046')
const account45=cloud46||process.argv.includes('--v045')
const cup44=account45||process.argv.includes('--v044')
const fair43=cup44||process.argv.includes('--v043')
const bond42=fair43||process.argv.includes('--v042')
const study41=bond42||process.argv.includes('--v041')
const wildlife=study41||process.argv.includes('--v040')
const duo=wildlife||process.argv.includes('--v039')
const patch=duo||process.argv.includes('--v0381')
const out=public50?'artifacts/v050/pages':honor49?'artifacts/v0491/pages':fleet48?'artifacts/v048/pages':league47?'artifacts/v047/pages':cloud46?'artifacts/v046/pages':account45?'artifacts/v045/pages':cup44?'artifacts/v044/pages':fair43?'artifacts/v043/pages':bond42?'artifacts/v042/pages':study41?'artifacts/v041/pages':wildlife?'artifacts/v040/pages':duo?'artifacts/v039/pages':patch?'artifacts/v0381/pages':process.argv.includes('--v036')?'artifacts/v036/pages':process.argv.includes('--v035')?'artifacts/v035/pages':process.argv.includes('--published')?'artifacts/v034/published':process.argv.includes('--v034')?'artifacts/v034/pages':process.argv.includes('--v033')?'artifacts/v033/pages':process.argv.includes('--v032')?'artifacts/v032/pages':process.argv.includes('--v031')?'artifacts/v031/pages':process.argv.includes('--v030')?'artifacts/v030/pages':process.argv.includes('--v029')?'artifacts/v029/pages':process.argv.includes('--v028')?'artifacts/v028/pages':storm?'artifacts/v021/storm':'artifacts/pages-online'
await mkdir(out,{recursive:true})
const kit=process.argv.includes('--webkit')
const browser=kit?await webkit.launch():await chromium.launch({channel:process.env.BROWSER||'chrome'})
async function run(name,opts){
  const ctx=await browser.newContext({...opts,locale:'zh-CN',reducedMotion:'reduce'})
  const p=await ctx.newPage(),errors=[],requests=[],assets=new Map()
  p.useTouch=!!opts.hasTouch
  if(storm)await p.clock.install({time:new Date('2026-12-29T03:00:00Z')})
  const shot=step=>p.screenshot({path:out+'/'+name+'-'+step+'.png',scale:'css'})
  const read=()=>boardRead(p,'personal-v1/island')
  const ready=()=>p.waitForSelector('#loading',{state:'hidden',timeout:30000})
  // Digest checks must finish reading the outgoing document's image responses.
  // A separate mobile test reloads immediately during a partially drawn scene.
  const inflight=new Set()
  p.on('request',r=>inflight.add(r))
  p.on('requestfinished',r=>inflight.delete(r))
  p.on('requestfailed',r=>inflight.delete(r))
  const reload=async()=>{
    const end=Date.now()+60000
    // networkidle can already have fired before the player entered this scene.
    do{
      await p.waitForTimeout(350)
      assert(Date.now()<end,'textures did not settle')
    }while(inflight.size)
    for(const [hash,bytes] of assets)assert.equal(await bytes,hash)
    await p.reload({timeout:90000})
    await ready()
    await p.waitForTimeout(300)
  }
  p.on('pageerror',err=>errors.push(err.message))
  p.on('request',r=>{if(!r.url().startsWith(url)||r.method()!=='GET')requests.push(r.url())})
  p.on('requestfailed',r=>errors.push([r.url(),r.failure()?.errorText]))
  p.on('response',r=>{
    if(r.status()>=400)errors.push([r.status(),r.url()])
    const hash=r.url().match(/-([a-f0-9]{12})\.(js|jpg|png|webp|json)$/)
    if(hash&&!assets.has(hash[1]))assets.set(hash[1],r.body().then(buf=>createHash('sha256').update(buf).digest('hex').slice(0,12)).catch(()=>null))
  })
  const press=async(...ids)=>{
    for(const id of ids){
      const btn=p.locator('[data-action="'+id+'"]')
      await btn.waitFor({state:'attached',timeout:4000})
      const rect=await btn.boundingBox(),v=p.viewportSize()
      assert.ok(rect&&rect.x>=-1&&rect.y>=-1&&rect.x+rect.width<=v.width+1&&rect.y+rect.height<=v.height+1,id)
      await tap(p,id,430)
    }
  }
  try{
    const res=await p.goto(url,{timeout:90000})
    assert.equal(res.status(),200)
    await ready()
    await shot('start')
    assert(assets.size>=2&&assets.size<art.length+2)
    const loaded=await p.evaluate(()=>performance.getEntriesByType('resource').map(row=>new URL(row.name).pathname))
    assert.equal(loaded.filter(name=>name.endsWith('.json')).length,1)
    assert(loaded.filter(name=>name.endsWith('.webp')).length<=(opts.hasTouch?10:0))
    assert(loaded.filter(name=>/\.(jpg|png)$/.test(name)).length<=(opts.hasTouch?0:10))
    for(const [hash,bytes] of assets)assert.equal(await bytes,hash)
    await press('start','adopt-F02','keep-book','sail-1-1','land','charge')
    const before=await read()
    assert.equal(before.voyage.school.library,'math_1a_rjb')
    assert.match(before.activity.issued.item,/^Q_math_1a_/)
    await shot('question')
    if(opts.hasTouch){
      await p.setViewportSize({width:844,height:390})
      await p.waitForTimeout(350)
      await shot('landscape')
      assert.deepEqual((await read()).activity,before.activity)
    }
    await reload()
    assert.deepEqual((await read()).activity,before.activity)
    await press('option-A')
    if(opts.hasTouch){await p.setViewportSize(opts.viewport);await p.waitForTimeout(350)}
    if((await read()).activity.issued)await press('option-B')
    if((await read()).activity.issued)await press('option-C')
    if(patch||process.argv.includes('--v035')||process.argv.includes('--v036')){
      assert.match(await p.title(),public50?/0\.(?:50\.2|51\.0|52\.[01])/:honor49?/0\.49\.1/:fleet48?/0\.48\.0/:league47?/0\.47\.0/:cloud46?/0\.46\.0/:account45?/0\.45\.0/:cup44?/0\.44\.0/:fair43?/0\.43\.0/:bond42?/0\.42\.0/:study41?/0\.41\.0/:wildlife?/0\.40\.0/:duo?/0\.39\.0/:patch?/0\.38\.1/:process.argv.includes('--v036')?/0\.36\.0/:/0\.35\.0/)
      const lit=await read()
      await press('compare','sample-guard','sample-light')
      await shot('trial')
      await press('back')
      assert.deepEqual(await read(),lit)
    }
    await press('light','light','charge')
    for(const id of ['option-A','option-B','option-C']){
      if(!(await read()).activity.issued)break
      await press(id)
    }
    await press('burst','claim')
    await shot('map')
    if(honor49){
      const choose=async key=>{
        const el=p.locator('#honors [data-act="'+key+'"]').first()
        if(opts.hasTouch)await el.tap()
        else await el.click()
        await p.waitForTimeout(210)
      }
      await press('hub','adventureBoard')
      assert.match(await p.locator('#honors .score').innerText(),/^10/)
      await choose('tab-4');await choose('go-4')
      await press('earlyCharts')
      if(await p.locator('[data-action="twinList"]').count())await press('twinList')
      await shot('chart-book')
      assert.equal(await p.locator('[data-action="pair-3"]:enabled').count(),0)
      await press('pair-0')
      function solve(path){
        const r=twinRun(0,path)
        if(!r)return
        if(r.stamp)return path
        if(path.length<pairs[0].rows.length)for(const c of 'ABCDE'){
          const q=solve(path+c)
          if(q)return q
        }
      }
      const path=solve('')
      for(const [i,c] of [...path].entries())await press('twinStar-0-'+i+'-'+'ABCDE'.indexOf(c))
      await shot('chart-win')
      await reload()
      await press('hub','adventureBoard')
      assert.match(await p.locator('#honors .score').innerText(),/^19/)
      await choose('treasure');await choose('wear-0')
      await choose('back');await choose('back')
      await press('home')
      await shot('first-emblem')
      console.log('PASS offline, chart unlock after 1-1, 10 -> 19, badge, no server calls',name)
    }
    await press('arcade','games-2','go-weekInfo','net-open','net-start','move-light')
    const current=()=>p.evaluate(async board=>{
      const req=r=>new Promise((ok,no)=>{r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)})
      const db=await req(indexedDB.open('mist-beacon-bridge-week-v1'))
      const data=await req(db.transaction('board').objectStore('board').get(board))
      db.close()
      return data.players[0]
    },scoreboard)
    const pending=await current()
    await reload()
    await press('arcade','games-2','go-weekInfo','net-open','net-start')
    assert.deepEqual(await current(),pending)
    for(let i=0;i<35;i++){
      const {run:r}=await current()
      if(r.phase==='win')break
      if(storm&&r.phase==='fight'){
        assert.equal(r.storm,true)
        if(r.resting)assert.ok(await p.locator('[data-action="move-guard"]').isDisabled())
        await shot('round'+r.roundsDone)
      }
      const key=r.phase==='rope'?lands[0].order[r.rope]:r.phase==='ask'?question(r.quiz[r.roundsDone]).answer:
        matchView(r).incoming>=8&&r.fog>15?'guard':r.energy===2?'burst':'light'
      await press('move-'+key)
    }
    const {run,best}=await current()
    assert.equal(run.phase,'win')
    assert.equal(best,run.storm?100+5*run.health+(10-run.roundsDone)*10+10*(run.saved??0):265)
    await press('net-open')
    await shot('ranking')
    if(!storm){
      await reload()
      const route=printRoute('F04')
      await press('arcade','games-1','findMoreCrew','print-F04-0-'+route[0])
      await shot('footprint')
      await reload()
      assert.equal((await read()).voyage.fieldbook.tracks.F04,route[0])
      await press('arcade','findMoreCrew','print-F04-1-'+route[1])
      await shot('found')
      await press('findSail')
      assert.equal((await read()).activity.node,'1-2')
      await shot('rescue')
      console.log('PASS',name,'V0.34 footprints, resume, 1-2')
    }
    assert.deepEqual(errors,[])
    assert.deepEqual(requests,[])
    console.log('PASS',name,browser.version(),opts.viewport,assets.size,'assets, reload, first rescue, weekly',best)
  }catch(e){
    await shot('error').catch(()=>{})
    console.error(name,errors,requests,await p.locator('#status').textContent({timeout:3000}).catch(()=>''))
    throw e
  }finally{await ctx.close()}
}
try{
  if(kit)await run('webkit',{...devices['iPhone 13']})
  else{
    await run('chrome',{viewport:{width:1366,height:768}})
    await run('narrow',{...devices['Pixel 7'],viewport:{width:320,height:568}})
  }
}finally{await browser.close()}
