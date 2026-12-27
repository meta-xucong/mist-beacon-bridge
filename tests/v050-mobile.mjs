import {launch,tap,readScenes} from './browser.mjs'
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
    await devtools.send('Network.emulateNetworkConditions',{offline:false,latency:120,downloadThroughput:500000,uploadThroughput:200000})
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
  const started=Date.now()
  await page.goto(url,{waitUntil:'commit',timeout:60000})
  if(!single)await page.waitForSelector('#crew:not(.busy) button[data-act=guest]',{timeout:65000})
  const lobby=single?null:Date.now()-started
  await enter(page)
  await page.waitForSelector('[data-action=start]',{timeout:55000})
  const elapsed=Date.now()-started
  const bytes=await page.evaluate(()=>performance.getEntriesByType('resource').reduce((sum,r)=>sum+r.encodedBodySize,0))
  console.log('start',JSON.stringify({lobby,elapsed,bytes,cold}))
  const inventory=await page.evaluate(()=>performance.getEntriesByType('resource').map(r=>new URL(r.name).pathname.split('/').pop()))
  assert.equal(inventory.filter(k=>k.endsWith('.webp')).length,file?0:21)
  assert.equal(inventory.filter(k=>k.endsWith('.json')).length,file?0:1)
  assert(!inventory.some(k=>k.endsWith('.jpg')||k.endsWith('.png')))
  if(cold){
    if(live||pages&&!process.env.PLAY_URL)assert(bytes>0&&bytes<5500000)
    assert.deepEqual(errors,[])
    await photo('cold')
  }else{
    await check('title',['start','profiles','pause'])
    await tap(page,'start')
    await check('choose',['adopt-F01','sample-F03'])
    await tap(page,'adopt-F01')
    await check('enroll',['keep-book','books'])
    await tap(page,'keep-book')
    await page.waitForTimeout(1600)
    await check('map',['sail-1-1','books','crew'])
    page.manualPlot=true
    await tap(page,'dest-1-1')
    if(await page.locator('[data-action^=plot-next]').count()){
      await photo('plot')
      page.manualPlot=false
      await readScenes(page)
    }
    page.manualPlot=false
    await check('story',['land','harbor'])
    await tap(page,'land')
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
      const p=await browser.newPage(mobile)
      await p.route('**/lessons-*.json',r=>r.fulfill({contentType:'application/json',body:'{}'}))
      await p.goto(url)
      await enter(p)
      await p.getByText(/重新加载/).waitFor()
      assert.equal(await p.locator('[data-action]').count(),0)
      await p.unrouteAll()
      let tries=0
      const unexpected=[]
      p.on('request',r=>{if(/\.(png|jpg)$/.test(r.url()))unexpected.push(r.url())})
      await p.route('**/guardian-*.webp',r=>++tries<=2?r.abort('failed'):r.continue())
      await p.getByText(/重新加载/).tap()
      await enter(p)
      await p.waitForSelector('[data-action=start]')
      assert.equal(tries,3)
      assert.deepEqual(unexpected,[])
      assert.equal(await p.locator('html').getAttribute('data-art'),'small')
      const missing=await browser.newPage(mobile)
      let count=0
      await missing.route('**/guardian-*.webp',r=>{count++;return r.abort('failed')})
      await missing.goto(url)
      await enter(missing)
      await missing.getByText(/重新加载/).waitFor()
      assert.equal(count,3)
      assert.equal(await missing.locator('[data-action]').count(),0)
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
        .filter(r=>/\.(jpg|png)$/.test(r.name)).length),21)
      console.log('PASS corrupt catalog blocked, two dropped WebPs recovered without large files, permanent failure bounded, unsupported codec uses full art')
    }
  }
}finally{await browser?.close();server?.kill()}
