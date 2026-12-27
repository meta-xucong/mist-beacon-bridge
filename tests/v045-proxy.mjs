// Simulate only TLS termination inside Playwright. Every request still reaches the real account service.
import {request} from 'node:http'
import {createServer} from 'node:net'
import {once} from 'node:events'
import {spawn} from 'node:child_process'
import {resolve} from 'node:path'
import {mkdtemp,mkdir} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import assert from 'node:assert/strict'
import {launch,tap} from './browser.mjs'

const origin='https://harbor.test'
const cloud=process.argv.includes('--cloud')
const short=process.argv.includes('--short')
const dir=resolve(short?'artifacts/v050/rotate':cloud?'artifacts/v046/run':'artifacts/v045/run')
await mkdir(dir,{recursive:true})
const socket=createServer().listen(0,'127.0.0.1')
await once(socket,'listening')
const port=socket.address().port
await new Promise(done=>socket.close(done))
const service=spawn(process.execPath,[resolve(process.env.TEST_IDENTITY_SCRIPT||'dist/accounts.mjs')],{
  env:{...process.env,...(short?{MIST_WEB:resolve('dist/public-game'),MIST_BASE_PATH:'/'}:{}),PORT:String(port),MIST_DATA:await mkdtemp(resolve(tmpdir(),'mist-web-')),MIST_ORIGIN:origin},
  cwd:resolve(process.env.TEST_ROOT||'.'),windowsHide:true
})
let browser
const errors=[],outbound=[],reported=[]
async function connect(viewport,ip){
  const ctx=await browser.newContext({viewport,acceptDownloads:true,hasTouch:true,isMobile:true})
  let offline=false
  ctx.on('page',p=>{p.setDefaultTimeout(15000);p.on('pageerror',e=>errors.push(e.message.slice(0,100)))})
  await ctx.route('**/*',async r=>{
    const q=r.request(),url=new URL(q.url())
    if(url.origin!==origin){outbound.push(url.host);return r.abort()}
    if(offline&&url.pathname.startsWith('/api/'))return r.abort('internetdisconnected')
    const h=await q.allHeaders()
    const headers={Host:url.host,'X-Real-IP':ip,'X-Forwarded-Proto':'https'}
    for(const key of ['cookie','origin','content-type','x-mist-client'])if(h[key])headers[key]=h[key]
    const body=q.postDataBuffer()
    if(body)reported.push(JSON.parse(body.toString()).op)
    const res=await new Promise((ok,no)=>{
      const inner=request({host:'127.0.0.1',port,method:q.method(),path:url.pathname,headers},rsp=>{
        const chunks=[]
        rsp.on('data',b=>chunks.push(b))
        rsp.on('end',()=>{
          const headers={}
          for(const k of ['content-type','cache-control','content-security-policy','set-cookie','referrer-policy']){
            if(rsp.headers[k])headers[k]=String(rsp.headers[k])
          }
          ok({headers,status:rsp.statusCode,body:Buffer.concat(chunks)})
        })
      })
      inner.on('error',no)
      inner.end(body||undefined)
    })
    await r.fulfill(res)
  })
  const page=await ctx.newPage()
  await page.goto(origin)
  await page.waitForSelector('[data-act=login]')
  return {ctx,page,setOffline:value=>offline=value}
}
const button=(p,k)=>p.locator('button[data-act="'+k+'"]')
const hit=(p,k)=>button(p,k).tap()
const submit=p=>p.locator('button[type=submit]').tap()
const fill=(p,k,text)=>p.locator('[name="'+k+'"]').fill(text)
const stamp=p=>p.locator('.hint canvas').evaluateAll(els=>els.map(el=>el.dataset.art))
const email='voyage@example.org',password='Evening at our harbor 012'
async function fit(p,key,selectors){
  if(!short)return
  for(const [width,height] of [[360,660],[844,390],[640,280],[771,221]]){
    await p.setViewportSize({width,height})
    await p.waitForTimeout(200)
    await p.locator('#crew').evaluate(el=>el.scrollTop=0)
    await p.waitForTimeout(120)
    if(height===221&&key!=='waiting')await p.screenshot({path:resolve(dir,key+'.png')})
    for(const selector of selectors){
      const el=p.locator(selector.startsWith('.')||selector.startsWith('[')?selector:'[data-act="'+selector+'"]').first()
      const b=await el.boundingBox()
      assert(b&&b.x>=0&&b.y>=0&&b.x+b.width<=width+1&&b.y+b.height<=height+1&&b.height>=(selector==='.hint'?42:selector==='.qr'?150:43.9),
        JSON.stringify({key,width,height,selector,b}))
    }
    assert(await p.locator('#crew').evaluate(el=>el.scrollWidth<=el.clientWidth+1))
  }
  console.log('PASS rotate',key)
}
try{
  await once(service.stdout,'data',{signal:AbortSignal.timeout(15000)})
  browser=await launch()
  const {page:parent,ctx}=await connect({width:390,height:844},'192.0.2.12')
  const kid=await connect({width:360,height:740},'192.0.2.18')
  const mobile=kid.page
  await hit(parent,'register')
  await fill(parent,'email',email)
  await fill(parent,'newPass',password)
  await fill(parent,'repeat',password)
  await parent.screenshot({path:resolve(dir,'touch-signup.png')})
  await Promise.all([parent.waitForEvent('download'),hit(parent,'download')])
  await parent.locator('[name=safe]').check()
  await submit(parent)
  await parent.locator('[data-form=login]').waitFor()
  await fill(parent,'password',password)
  await submit(parent)
  await hit(parent,'leave')
  await hit(parent,'logout')
  await button(parent,'register').waitFor()
  await fit(mobile,'welcome',['guest','login','request','register'])
  await hit(mobile,'request')
  await fit(mobile,'request',['[type=submit]','.check'])
  await submit(mobile)
  await mobile.waitForSelector('.qr')
  await fit(mobile,'waiting',['.qr','.hint','copy'])
  const img=await mobile.locator('.qr').evaluate(el=>[el.complete,el.naturalWidth,el.naturalHeight])
  assert(img[0]&&img[1]>150&&img[1]===img[2])
  const link=await mobile.locator('input[readonly]').inputValue()
  assert(/^https:\/\/harbor\.test\/#board=[0-9a-f]{64}$/.test(link))
  // The browser receives the URL a camera would return. We do not substitute an approved response.
  await parent.goto(link)
  await parent.locator('[data-form=login]').waitFor()
  assert.equal(parent.url(),origin+'/')
  await fill(parent,'email',email)
  await fill(parent,'password',password)
  await submit(parent)
  await button(parent,'reject').waitFor()
  assert.deepEqual(await stamp(mobile),await stamp(parent))
  await parent.locator('[data-act^=approve-]').tap()
  await hit(parent,'allow')
  await button(mobile,'enter').waitFor()
  await fit(mobile,'ready',['enter','awHall'])
  const cookies=await kid.ctx.cookies()
  assert.equal(cookies.length,1)
  assert(cookies[0].secure&&cookies[0].httpOnly&&cookies[0].name==='__Host-mist'&&cookies[0].sameSite==='Strict')
  assert.equal(await mobile.evaluate(()=>document.cookie),'')
  assert.equal(await mobile.locator('input[type=password]').count(),0)
  console.log('PASS local proxy, QR produced, link opened before parent login, approval, Secure cookie')
  await hit(mobile,'enter')
  await mobile.waitForSelector('[data-action=start]')
  kid.setOffline(true)
  await button(mobile,'reload').waitFor({timeout:25000})
  assert(!await mobile.locator('#wrap').isVisible())
  kid.setOffline(false)
  await hit(mobile,'reload')
  await button(mobile,'enter').waitFor()
  console.log('PASS network interruption, cover, reconnect')
  const alt=await ctx.newPage()
  await alt.goto(origin)
  let release,answer
  const delayed=new Promise(r=>release=r),waiting=new Promise(r=>answer=r)
  await parent.route('**/api/v1/account',async route=>{
    if(route.request().postDataJSON().op!=='add')return route.fallback()
    answer()
    await delayed
    await route.fallback()
  })
  await hit(parent,'new')
  await fill(parent,'shipname','未保存')
  await submit(parent)
  await waiting
  await hit(alt,'leave')
  await hit(alt,'logout')
  await button(alt,'register').waitFor()
  await button(parent,'reload').waitFor()
  release()
  await parent.locator('#crew:not(.busy)').waitFor()
  assert.equal(await parent.locator('[data-act=manage]').count(),0)
  await hit(parent,'reload')
  await button(parent,'register').waitFor()
  if(cloud){
    // The two simulated TLS clients have independent cookie jars and different source addresses.
    parent.useTouch=mobile.useTouch=true
    await hit(parent,'login')
    await fill(parent,'email',email)
    await fill(parent,'password',password)
    await submit(parent)
    await parent.locator('[data-act^=board-]').first().tap()
    await parent.locator('[name=cloud]').check()
    await submit(parent)
    await hit(parent,'seaStart')
    await tap(parent,'start')
    await parent.waitForSelector('#tideflash[data-state=synced]',{state:'attached'})
    await mobile.reload()
    await button(mobile,'seaPlay-0').waitFor()
    await fit(mobile,'lobby',['seaPlay-0','awHall'])
    await hit(mobile,'seaPlay-0')
    await fit(mobile,'take',['seaTake','[data-act=seaHome]:not([aria-label])'])
    await hit(mobile,'seaTake')
    await mobile.waitForSelector('[data-action=adopt-F02]')
    await tap(mobile,'adopt-F02')
    await mobile.waitForSelector('#tideflash[data-state=synced]',{state:'attached'})
    assert.equal(await mobile.evaluate(()=>localStorage.getItem('mist-v46-offline')),null)
    assert(reported.includes('open')&&reported.includes('push'))
    kid.setOffline(true)
    await button(mobile,'reload').waitFor({timeout:24000})
    assert(!await mobile.locator('#wrap').isVisible())
    kid.setOffline(false)
    await hit(mobile,'reload')
    await hit(mobile,'seaPlay-0')
    await mobile.waitForSelector('[data-action=keep-book]')
    console.log('PASS two simulated HTTPS sources, paired device takeover, shared mode locks offline, resume at book')
  }
  assert.deepEqual(outbound,[])
  assert.deepEqual(errors,[])
  assert(reported.includes('approve')&&reported.includes('poll'))
  console.log('PASS two tabs, no stale manager, no requests to third parties')
}finally{
  await browser?.close()
  service.kill()
}
