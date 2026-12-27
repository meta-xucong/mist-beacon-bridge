// Cold-start fault injection with a real local release, never a production API.
import {launch} from './browser.mjs'
import assert from 'node:assert/strict'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {mkdtemp} from 'node:fs/promises'
import {resolve} from 'node:path'
import {tmpdir} from 'node:os'
const env={...process.env,MIST_WEB:'dist/public-game',MIST_BASE_PATH:'/game/',MIST_ORIGIN:'',
  MIST_DATA:await mkdtemp(resolve(tmpdir(),'mist-load-')),PORT:'0'}
const local=spawn(process.execPath,['dist/accounts.mjs'],{env,windowsHide:true})
const b=await launch()
try{
  const url=(await once(local.stdout,'data',{signal:AbortSignal.timeout(20000)}))[0].toString().trim()
  assert(url.startsWith('http://127.0.0.1:'))
  const html=await fetch(url,{headers:{'Accept-Encoding':'br'}})
  assert(+html.headers.get('content-length')<14*1024)
  const policy=html.headers.get('content-security-policy').split('script-src ')[1].split(';')[0]
  assert.equal(policy.match(/'sha256-/g)?.length,3)
  assert(!policy.includes('unsafe'))
  const text=await html.text()
  assert(text.includes('id="sketch"')&&!text.includes('data:image/webp;base64,'))
  for(const scenario of ['healthy','stalled','reset','tampered','offline']){
    const p=await b.newPage({viewport:{width:360,height:661},isMobile:true,hasTouch:true})
    p.setDefaultTimeout(10000)
    const errors=[],api=[]
    p.on('pageerror',e=>errors.push(e.message))
    p.on('request',r=>{if(r.url().includes('/api/'))api.push(r.url())})
    await p.addInitScript(mode=>{
      const original=window.fetch.bind(window)
      window.testReads=[]
      window.fetch=async function(input,init){
        const u=new URL(input instanceof Request?input.url:input,location.href)
        if(!/\/(identity\.js|game-[a-f0-9]{12}\.js|lessons-[a-f0-9]{12}\.json)$/.test(u.pathname))return original(input,init)
        const backup=u.searchParams.has('resume')
        window.testReads.push({path:u.pathname,backup,credentials:init.credentials,redirect:init.redirect,method:init.method||'GET'})
        if(mode==='offline'||(mode==='reset'&&!backup))throw new TypeError('test failure')
        if(mode==='stalled'&&!backup){
          // Simulate a late completion despite cancellation.
          const res=await original(input,{...init,signal:undefined})
          const body=await res.arrayBuffer()
          await new Promise(r=>setTimeout(r,3500))
          return new Response(body)
        }
        const response=await original(input,init)
        if(mode==='tampered'&&u.pathname.endsWith('/identity.js')){
          const body=new Uint8Array(await response.arrayBuffer())
          body[body.length-1]^=1
          return new Response(body)
        }
        return response
      }
    },scenario)
    const start=Date.now()
    await p.goto(url,{waitUntil:'commit'})
    if(['offline','tampered'].includes(scenario)){
      await p.locator('#retryPort').waitFor({state:'visible'})
      assert.equal(await p.locator('[data-act=guest]').count(),0)
      assert.equal(await p.evaluate(()=>typeof window.mistIdentity),'undefined')
    }else{
      await p.locator('[data-act=guest]').tap()
      await p.locator('[data-action=start]').tap()
      await p.locator('[data-action=adopt-F01]').waitFor()
      if(scenario==='stalled'){
        await p.waitForTimeout(1400)
        assert.equal(await p.locator('[data-action=adopt-F01]').count(),1)
        assert.equal(await p.locator('#crew:visible').count(),0)
      }
    }
    const reads=await p.evaluate(()=>window.testReads)
    assert.equal(reads.filter(r=>!r.backup).length,3)
    assert.equal(reads.filter(r=>r.backup).length,scenario==='healthy'?0:scenario==='tampered'?1:3)
    assert.equal(new Set(reads.map(r=>r.path+':'+r.backup)).size,reads.length)
    assert(reads.every(r=>r.method==='GET'&&r.redirect==='error'&&r.credentials===(r.backup?'omit':'same-origin')))
    assert.deepEqual(errors,[])
    assert.deepEqual(api,[])
    console.log('PASS',scenario,reads.length,'requests',Date.now()-start,'ms')
    await p.close()
  }
}finally{local.kill();await b.close()}
