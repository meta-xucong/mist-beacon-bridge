import assert from 'node:assert/strict'
import test from 'node:test'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
import {columnEdition,expand} from '../src/domain/compact.ts'
import {edition} from '../scripts/edition.mjs'
import {gzipSync} from 'node:zlib'

test('0.98 · 网络版逐字段还原个人版，验证 48 册、149 主题与每道题',()=>{
  const {bank}=edition(readFileSync('雾海灯塔队.html','utf8'))
  const wire=JSON.stringify(columnEdition(bank))
  const restored=expand(JSON.parse(wire))
  assert.deepEqual(restored,expand(bank))
  assert.equal(restored.items.length,12596)
  assert.equal(restored.courses.length,48)
  assert.equal(restored.courses.flatMap(c=>c.points).length,149)
  assert(gzipSync(wire).length<.9*gzipSync(JSON.stringify(bank)).length)
  const bad=JSON.parse(wire)
  bad.columns[10].pop()
  assert.throws(()=>expand(bad),/COURSE_COLUMNS/)
})

test('0.98 · 已安装的外壳遇到弱网，缓存超时回退、缺失等待网络、坏教材备用绕过缓存',async()=>{
  const code=readFileSync('src/accounts/worker.js','utf8')
  const scope='https://pier.test/game/',events={},calls=[]
  const self={registration:{scope},location:{href:scope+'sail-worker.js'},navigator:{onLine:true},
    addEventListener:(type,fn)=>{events[type]=fn}}
  const old={status:200,tag:'old'},fresh={status:200,tag:'fresh'}
  let cached=old,finish,cancelled=false
  const caches={open:async()=>({match:async()=>cached})}
  const fetch=(r,options)=>{
    calls.push(r.url)
    if(!options)return Promise.resolve(fresh)
    return new Promise((ok,no)=>{
      finish=()=>ok(fresh)
      options.signal.addEventListener('abort',()=>{cancelled=true;no(Error('aborted'))})
    })
  }
  const asset='lessons-123456789abc.json'
  runInNewContext(code,{self,caches,fetch,URL,Request,Response,AbortController,clearTimeout,
    setTimeout:(f,ms)=>{assert.equal(ms,2450);return setTimeout(f,2)},EDITION:'98',__SHELL_DIGESTS__:{},__ASSET_LIST__:[asset]})
  function request(name='',method='GET'){
    let result
    events.fetch({request:new Request(scope+name,{method}),respondWith:p=>{result=p}})
    return result
  }
  assert.equal(await request(),old)
  assert.equal(cancelled,true)
  assert.equal(await request(asset),old)
  assert.equal(calls.length,1)
  assert.equal(await request(asset+'?resume=1'),fresh)
  assert.equal(await request('identity.js?resume=1'),old)
  cached=undefined
  const pending=request('index.html')
  await new Promise(r=>setTimeout(r,15))
  finish()
  assert.equal(await pending,fresh)
  self.navigator.onLine=false;cached=old
  assert.equal(await request(),old)
  assert.equal(request('api/v1/cloud','POST'),undefined)
  assert.equal(request('api/v1/account'),undefined)
  assert.equal(calls.length,3)
})

test('0.98 · 只有同一版完整教材可以修复已有缓存，短包、错包、缺失档或空间不足不会覆盖',async()=>{
  const {createHash}=await import('node:crypto')
  const expected='sha256-'+createHash('sha256').update('intact').digest('base64')
  const scope='https://pier.test/game/',asset='lessons-123456789abc.json'
  const events={},puts=[]
  const self={registration:{scope},location:{href:scope+'sail-worker.js'},
    addEventListener:(k,v)=>{events[k]=v}}
  let available=true,full=false,reply
  const cache={match:async()=>available,put:async(k,r)=>{
    if(full)throw Error('QUOTA')
    puts.push([k,await r.text()])
  }}
  const caches={has:async()=>true,open:async()=>cache}
  const fetch=async(url,init)=>{
    assert.equal(init.credentials,'omit')
    assert.equal(init.mode,'same-origin')
    assert.equal(init.redirect,'error')
    return reply
  }
  runInNewContext(readFileSync('src/accounts/worker.js','utf8'),{self,caches,fetch,URL,Request,Response,crypto,btoa,
    EDITION:'98',__SHELL_DIGESTS__:{[asset]:expected},__ASSET_LIST__:[asset]})
  const take=(body,status=200)=>{
    reply=new Response(body,{status})
    let result
    events.fetch({request:new Request(scope+asset+'?resume=1'),respondWith:v=>{result=v}})
    return result
  }
  assert.equal((await take('broken')).type,'error')
  assert.equal((await take('intact',206)).status,206)
  available=false
  assert.equal(await (await take('intact')).text(),'intact')
  available=true;full=true
  assert.equal(await (await take('intact')).text(),'intact')
  full=false
  assert.deepEqual(puts,[])
  assert.equal(await (await take('intact')).text(),'intact')
  assert.deepEqual(puts,[['/game/'+asset,'intact']])
})
