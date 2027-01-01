import {art} from '../src/ui/sheets.ts'
import {launch,tap,readScenes,enrollAtMap} from './browser.mjs'
import {boardRead} from './voyage-state.mjs'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {tmpdir} from 'node:os'
import {mkdtemp,mkdir} from 'node:fs/promises'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'

const live=process.argv.includes('--live')
const file=process.argv.includes('--offline')
const pages=process.argv.includes('--pages')
const single=pages||file
assert(!(pages&&file)&&!(live&&single),'Use only one game source')
const standaloneURL=file?new URL('../雾海灯塔队.html',import.meta.url).href:pages?(process.env.PLAY_URL||'https://meta-xucong.github.io/mist-beacon-bridge/'):null
const dir=resolve('artifacts/mob',file?'file':pages?'pages':live?'live':'probe')
await mkdir(dir,{recursive:true})
const server=live||single?null:spawn(process.execPath,['dist/accounts.mjs'],{windowsHide:true,
  env:{...process.env,MIST_WEB:'dist/public-game',MIST_BASE_PATH:'/game/',MIST_DATA:await mkdtemp(resolve(tmpdir(),'mist-touch-')),PORT:'0',MIST_ORIGIN:''}})
server?.stderr.pipe(process.stderr)
let browser
try{
  const url=standaloneURL|| (live?'https://case.aiself.vip/game/':(await once(server.stdout,'data',{signal:AbortSignal.timeout(20000)}))[0].toString().trim())
  browser=await launch()
  const mobile={viewport:{width:771,height:221},hasTouch:true,isMobile:true,deviceScaleFactor:3,reducedMotion:'reduce'}
  const page=await browser.newPage(mobile)
  page.setDefaultTimeout(60000)
  const errors=[]
  const cold=process.argv.includes('--cold')
  if(cold){
    const devtools=await page.context().newCDPSession(page)
    await devtools.send('Network.enable')
    await devtools.send('Network.emulateNetworkConditions',{offline:false,latency:120,downloadThroughput:Number(process.env.TEST_BPS||500000),uploadThroughput:200000})
    await devtools.send('Emulation.setCPUThrottlingRate',{rate:4})
  }
  page.on('pageerror',err=>errors.push(err.message))
  const enter=async p=>single?null:p.locator('#crew:not(.busy) button[data-act=guest]').tap()
  const dims=[[771,221],[640,280],[844,390],[320,568],[360,660],[390,844]]
  const rotate=async (width,height)=>{await page.setViewportSize({width,height});await page.waitForTimeout(165)}
  const photo=id=>page.screenshot({path:resolve(dir,id+'.png'),scale:'css'})
  const read=()=>boardRead(page,'personal-v1/island')
  const check=async (name,ids)=>{
    for(const [w,h] of dims){
      await rotate(w,h)
      await photo(name+'-'+w)
      const sizes=await page.locator('#targets button').evaluateAll(nodes=>Object.fromEntries(nodes.map(n=>{
        const {x,y,width:a,height:b}=n.getBoundingClientRect()
        return [n.dataset.action,[x,y,a,b,document.elementFromPoint(x+a/2,y+b/2)===n]]
      })))
      for(const id of ids){
        const [x,y,a,b,ok]=sizes[id]||[]
        assert(ok&&x>=-1&&y>=-1&&a+x<=w+1&&b+y<=h+1,`${name} ${w} ${id} bounds ${sizes[id]}`)
        assert(a>=43.9&&b>=43.9,`${name} ${w} ${id} small ${a}×${b}`)
      }
    }
    console.log('PASS rotation',name,ids.join(' '),dims.length)
    await rotate(...dims[0])
  }
  page.useTouch=true
  let started=Date.now()
  if(process.argv.includes('--gallery')){
    assert(live&&!single)
    await page.goto(new URL('/',url).href,{waitUntil:'commit',timeout:60000})
    const launch=page.locator('.beacon-start[href="/game/"]')
    await launch.waitFor({state:'visible'})
    await page.waitForFunction(()=>getComputedStyle(document.querySelector('.beacon-start')).display==='flex')
    const box=await launch.boundingBox()
    assert(box&&box.y>=0&&box.y+box.height<=mobile.viewport.height)
    const cover=page.locator('.case').filter({has:launch}).locator('.art img')
    console.log('visible CTA',Date.now()-started,await cover.evaluate(e=>e.src.startsWith('data:')?'inline':new URL(e.src).pathname))
    started=Date.now()
    await launch.tap()
    await page.waitForURL(url,{waitUntil:'commit',timeout:65000})
  }else await page.goto(url,{waitUntil:'commit',timeout:60000})
  if(!single)await page.waitForSelector('#crew:not(.busy) button[data-act=guest]',{timeout:65000})
  const lobby=single?null:Date.now()-started
  await enter(page)
  await page.waitForSelector('[data-action=start]',{timeout:55000})
  const elapsed=Date.now()-started
  const bytes=await page.evaluate(()=>performance.getEntriesByType('resource').reduce((sum,r)=>sum+r.encodedBodySize,0))
  console.log('start',JSON.stringify({lobby,elapsed,bytes,cold}))
  if(cold)console.log('transfer',await page.evaluate(()=>performance.getEntries().filter(r=>r.entryType==='resource'||r.entryType==='navigation').filter(r=>!r.name.startsWith('data:')).map(r=>[new URL(r.name).pathname.split('/').pop(),r.encodedBodySize,Math.round(r.startTime),Math.round(r.responseEnd)])))
  const inventory=await page.evaluate(()=>performance.getEntriesByType('resource').map(r=>new URL(r.name).pathname.split('/').pop()))
  const initialWebp=inventory.filter(k=>k.endsWith('.webp')).length
  assert(file?initialWebp===0:initialWebp<12,'waited for later islands')
  assert.equal(inventory.filter(k=>k.endsWith('.json')).length,file?0:1)
  assert(!inventory.some(k=>k.endsWith('.jpg')||k.endsWith('.png')))
  if(cold){
    if(live||pages&&!process.env.PLAY_URL)assert(bytes>0&&bytes<1900000)
    assert.deepEqual(errors,[])
    await photo('cold')
  }else{
    await check('title',['start'])
    await tap(page,'start')
    await check('choose',['adopt-F01','sample-F03'])
    await tap(page,'adopt-F01')
    await check('enroll',['keep-book','books'])
    await enrollAtMap(page)
    await page.waitForTimeout(1600)
    await check('map',['dest-1-1','books','crew'])
    page.manualPlot=true
    await tap(page,'dest-1-1')
    if(await page.locator('[data-action^=plot-next]').count()){
      await photo('plot')
      page.manualPlot=false
      await readScenes(page)
    }
    page.manualPlot=false
    assert.equal((await read()).voyage.screen,'fight')
    assert.equal(await page.locator('[data-action=land]').count(),0)
    await check('fight',['charge','pause'])
    await tap(page,'pause')
    await check('pause',['back','books','close'])
    await tap(page,'back')
    await tap(page,'charge')
    const before=await read()
    await check('quiz',['original','hint','option-A','option-B','option-C','pause'])
    const opt=page.locator('[data-action=option-B]')
    const pos=await opt.boundingBox()
    await page.mouse.move(pos.x+pos.width/2,pos.y+pos.height/2)
    await page.mouse.down()
    await rotate(360,660)
    await page.mouse.up()
    await rotate(771,221)
    assert.deepEqual((await read()).activity,before.activity)
    await page.reload()
    await enter(page)
    await opt.waitFor()
    assert.deepEqual((await read()).activity,before.activity)
    const correct=await page.locator('[data-action^=option-]').evaluateAll(els=>els.find(e=>e.ariaLabel.trim().endsWith('5'))?.dataset.action)
    assert(correct)
    await tap(page,correct,490)
    await check('skills',['light','guard'])
    assert.equal((await read()).rev,before.rev+1)
    assert.deepEqual(errors,[])
    console.log('PASS one answer after pointer cancellation + reload',before.rev,(await read()).rev)
    if(!live&&!single){
      const first=await browser.newPage(mobile)
      let checks=0
      first.on('request',r=>{if(r.url().endsWith('api/v1/account'))checks++})
      await first.goto(url)
      await first.locator('#crew:not(.busy) [data-act=guest]').waitFor()
      assert.equal(checks,0)
      const origin=new URL(url)
      await first.context().addCookies([{url,name:'mist45_'+origin.port,value:'expired'}])
      await first.reload()
      await first.locator('#crew:not(.busy) [data-act=guest]').waitFor()
      assert.equal(checks,1)
      await first.context().close()
      console.log('PASS anonymous welcome without account request; existing cookie verified')
      // Deliberately hold every network image until the user has reloaded in a quiz.
      const stalled=await browser.newPage(mobile)
      stalled.useTouch=true
      const held=[]
      await stalled.route('**/*.webp',route=>{held.push(route)})
      await stalled.goto(url,{waitUntil:'commit'})
      await enter(stalled)
      for(const id of ['start','adopt-F01','keep-book','dest-1-1','charge'])await (id==='keep-book'?enrollAtMap(stalled):tap(stalled,id))
      await stalled.waitForSelector('[data-action="option-B"]')
      assert(held.length>0&&held.length<=2)
      const issued=await boardRead(stalled,'personal-v1/island')
      await stalled.reload({waitUntil:'commit'})
      await enter(stalled)
      await stalled.waitForSelector('[data-action="option-B"]')
      assert.deepEqual((await boardRead(stalled,'personal-v1/island')).activity,issued.activity)
      await stalled.context().close()
      console.log('PASS held every network image, entered battle, reloaded same quiz')
      const p=await browser.newPage(mobile)
      await p.route(/\/lessons-[a-f0-9]{12}\.json(?:\?.*)?$/,r=>r.fulfill({contentType:'application/json',body:'{}'}))
      await p.goto(url)
      await enter(p)
      await p.locator('[data-act="reload"]').waitFor()
      assert.equal(await p.locator('[data-action]').count(),0)
      await p.unrouteAll()
      let tries=0
      const unexpected=[]
      p.on('request',r=>{if(/\.(png|jpg)$/.test(r.url()))unexpected.push(r.url())})
      await p.route('**/cove-*.webp',r=>++tries<=2?r.abort('failed'):r.continue())
      await p.locator('[data-act="reload"]').tap()
      await enter(p)
      await p.waitForSelector('[data-action=start]')
      await p.waitForFunction(()=>performance.getEntriesByType('resource').filter(r=>r.name.includes('/cove-')).length>=3)
      assert.equal(tries,3)
      assert.deepEqual(unexpected,[])
      assert.equal(await p.locator('html').getAttribute('data-art'),'small')
      const missing=await browser.newPage(mobile)
      let count=0
      await missing.route('**/cove-*.webp',r=>{count++;return r.abort('failed')})
      await missing.goto(url)
      await enter(missing)
      await missing.waitForSelector('[data-action=start]')
      await tap(missing,'start')
      await missing.waitForSelector('[data-action=adopt-F01]')
      assert.equal(count,3)
      assert.equal(await missing.locator('[data-action=adopt-F01]').count(),1)
      // Simulate a decoder without WebP, independently of transport failures.
      const legacy=await browser.newPage(mobile)
      await legacy.addInitScript(()=>{
        const decode=HTMLImageElement.prototype.decode
        HTMLImageElement.prototype.decode=function(){
          return this.src.startsWith('data:image/webp')?Promise.reject(new Error('unsupported')):decode.call(this)
        }
      })
      await legacy.goto(url)
      await enter(legacy)
      await legacy.waitForSelector('[data-action=start]')
      assert.equal(await legacy.locator('html').getAttribute('data-art'),'full')
      assert.equal(await legacy.evaluate(()=>performance.getEntriesByType('resource')
        .filter(r=>/\.(jpg|png)$/.test(r.name)).length),art.length)
      console.log('PASS corrupt catalog blocked, two dropped WebPs recovered without large files, permanent failure keeps starter playable, unsupported codec uses full art')
    }
  }
}finally{await browser?.close();server?.kill()}
