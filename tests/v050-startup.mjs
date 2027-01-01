// Cold-start fault injection with a real local release, never a production API.
import {launch} from './browser.mjs'
import assert from 'node:assert/strict'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {mkdtemp,readFile,readdir} from 'node:fs/promises'
import {resolve,basename} from 'node:path'
import {gzipSync} from 'node:zlib'
import {tmpdir} from 'node:os'
const pages=process.argv.find(v=>v.startsWith('--pages='))?.slice(8)
const allowed=pages?new Set(await readdir(pages)):null
const env=pages?null:{...process.env,MIST_WEB:'dist/public-game',MIST_BASE_PATH:'/game/',MIST_ORIGIN:'',
  MIST_DATA:await mkdtemp(resolve(tmpdir(),'mist-load-')),PORT:'0'}
const local=pages?null:spawn(process.execPath,['dist/accounts.mjs'],{env,windowsHide:true})
const listening=pages?null:once(local.stdout,'data',{signal:AbortSignal.timeout(20000)})
const b=await launch()
try{
  const url=pages?'https://pages.test/mist-beacon-bridge/':(await listening)[0].toString().trim()
  if(!pages)assert(url.startsWith('http://127.0.0.1:'))
  const html=pages?null:await fetch(url,{headers:{'Accept-Encoding':'br'}})
  const text=pages?await readFile(resolve(pages,'index.html'),'utf8'):await html.text()
  assert(gzipSync(text).length<14*1024)
  const policy=pages?text.match(/content="(script-src [^"]+)"/)[1]:html.headers.get('content-security-policy').split('script-src ')[1].split(';')[0]
  const expected=pages?2:3
  assert.equal(policy.match(/'sha256-/g)?.length,expected)
  assert(!policy.includes('unsafe'))
  assert(text.includes('id="sketch"')&&!text.includes('data:image/webp;base64,'))
  for(const scenario of ['healthy','legacy','trickle','stalled','reset','tampered','offline',...(pages?['badCourse']:[])]){
    const p=await b.newPage({viewport:{width:360,height:661},isMobile:true,hasTouch:true})
    p.setDefaultTimeout(10000)
    const errors=[],api=[]
    if(pages)await p.route('**/*',r=>{
      const req=r.request(),name=req.url().slice(url.length).split('?')[0]||'index.html'
      if(!req.url().startsWith(url)||req.method()!=='GET'||!allowed.has(name)||name!==basename(name)){
        errors.push(req.url())
        return r.abort()
      }
      return r.fulfill({path:resolve(pages,name)})
    })
    p.on('pageerror',e=>errors.push(e.message))
    p.on('request',r=>{if(r.url().includes('/api/'))api.push(r.url())})
    await p.addInitScript(mode=>{
      const original=window.fetch.bind(window)
      window.testReads=[]
      window.fetch=async function(input,init){
        const u=new URL(input instanceof Request?input.url:input,location.href)
        if(!/\/(identity\.js|game-[a-f0-9]{12}\.js|lessons-[a-f0-9]{12}\.json)$/.test(u.pathname))return original(input,init)
        const backup=u.searchParams.has('resume')
        window.testReads.push({at:performance.now(),path:u.pathname,backup,credentials:init.credentials,redirect:init.redirect,method:init.method||'GET'})
        if(mode==='offline'||(mode==='reset'&&!backup))throw new TypeError('test failure')
        if(mode==='stalled'&&!backup){
          // Simulate a late completion despite cancellation.
          const res=await original(input,{...init,signal:undefined})
          const body=await res.arrayBuffer()
          await new Promise(r=>setTimeout(r,3500))
          return new Response(body)
        }
        const response=await original(input,init)
        if(mode==='legacy'){
          return {status:response.status,body:null,arrayBuffer:()=>response.arrayBuffer()}
        }
        if(mode==='trickle'&&!backup){
          if(u.pathname.includes('/game-'))return new Promise((_,no)=>init.signal.addEventListener('abort',()=>no(Error('stopped'))))
          if(u.pathname.endsWith('.json')){
            const body=new Uint8Array(await response.arrayBuffer())
            let i=0
            return new Response(new ReadableStream({async pull(c){
              await new Promise(r=>setTimeout(r,300))
              c.enqueue(body.slice(i,i+=Math.ceil(body.length/13)))
              if(i>=body.length)c.close()
            }}))
          }
        }
        if((mode==='tampered'&&(location.hostname==='pages.test'?u.pathname.endsWith('.js'):u.pathname.endsWith('/identity.js')))||
           (mode==='badCourse'&&u.pathname.endsWith('.json'))){
          const body=new Uint8Array(await response.arrayBuffer())
          body[body.length-1]^=1
          return new Response(body)
        }
        return response
      }
    },scenario)
    const start=Date.now()
    await p.goto(url,{waitUntil:'commit'})
    if(scenario==='badCourse'){
      await p.locator('#loading').filter({hasText:'重新加载'}).waitFor()
      assert.equal(await p.locator('[data-action=start]').count(),0)
    }else if(['offline','tampered'].includes(scenario)){
      await p.locator('#retryPort').waitFor({state:'visible'})
      assert.equal(await p.locator('[data-act=guest]').count(),0)
      assert.equal(await p.evaluate(()=>typeof window.mistIdentity),'undefined')
    }else{
      if(!pages)await p.locator('[data-act=guest]').tap()
      await p.locator('[data-action=start]').tap()
      await p.locator('[data-action=adopt-F01]').waitFor()
      if(scenario==='stalled'){
        await p.waitForTimeout(1400)
        assert.equal(await p.locator('[data-action=adopt-F01]').count(),1)
        assert.equal(await p.locator('#crew:visible').count(),0)
      }
    }
    const reads=await p.evaluate(()=>window.testReads)
    assert.equal(reads.filter(r=>!r.backup).length,expected)
    assert.equal(reads.filter(r=>r.backup).length,['healthy','legacy'].includes(scenario)?0:['trickle','tampered','badCourse'].includes(scenario)?1:expected)
    if(scenario==='trickle'){
      const spare=reads.find(r=>r.backup)
      assert.match(spare.path,/game-[a-f0-9]+\.js$/)
      assert(spare.at-reads[0].at<3700)
    }
    assert.equal(new Set(reads.map(r=>r.path+':'+r.backup)).size,reads.length)
    assert(reads.every(r=>r.method==='GET'&&r.redirect==='error'&&r.credentials===(r.backup?'omit':'same-origin')))
    assert.deepEqual(errors,[])
    assert.deepEqual(api,[])
    console.log('PASS',scenario,reads.length,'requests',Date.now()-start,'ms')
    await p.close()
  }
}finally{local?.kill();await b.close()}
