import test from 'node:test'
import assert from 'node:assert/strict'
import {once} from 'node:events'
import {request} from 'node:http'
import {brotliDecompressSync,gunzipSync} from 'node:zlib'
import {readFile} from 'node:fs/promises'
import {runInNewContext} from 'node:vm'
import {site} from '../server/account-site.mjs'

test('公开包压缩前后字节相同，拒绝某种编码时遵从请求，账户响应不进缓存',async t=>{
  const data=Buffer.from('完整的航行题库'.repeat(1500))
  const app=site({html:'<meta charset="utf-8">V0.99.12',js:'',css:'',file:':memory:',base:'/game/',
    assets:new Map([['lessons-123456abcdef.json',data]])})
  app.listen(0,'127.0.0.1')
  await once(app,'listening')
  t.after(()=>app.close())
  const port=app.address().port
  const call=(encoding,post=false)=>new Promise((ok,no)=>{
    const req=request({host:'127.0.0.1',port,path:'/game/'+(post?'api/v1/account':'lessons-123456abcdef.json'),
      method:post?'POST':'GET',headers:{Origin:'http://127.0.0.1:'+port,'X-Mist-Client':'45','Content-Type':'application/json','Accept-Encoding':encoding}},res=>{
      const chunks=[]
      res.on('data',c=>chunks.push(c))
      res.on('end',()=>ok({status:res.statusCode,headers:res.headers,body:Buffer.concat(chunks)}))
    })
    req.on('error',no)
    req.end(post?JSON.stringify({op:'status',tag:''}):undefined)
  })
  for(const [header,codec,decode] of [['gzip, br','br',brotliDecompressSync],['br;q=0, gzip','gzip',gunzipSync],['gzip;q=0, br;q=0',undefined,b=>b]]){
    const r=await call(header)
    assert.equal(r.status,200)
    assert.equal(r.headers.vary,'Accept-Encoding')
    assert.equal(r.headers['content-encoding'],codec)
    assert.equal(Number(r.headers['content-length']),r.body.length)
    assert.deepEqual(decode(r.body),data)
  }
  const navigation=over=>new Promise((ok,no)=>{
    const req=request({host:'127.0.0.1',port,path:'/game/',headers:{
      'Sec-Fetch-Site':'same-origin','Sec-Fetch-Mode':'navigate',...over}},res=>{
      assert.equal(res.headers['cache-control'],'no-store')
      res.resume()
      ok(res.headers['server-timing'])
    })
    req.on('error',no);req.end()
  })
  assert.equal(await navigation({}),'mist-guest')
  assert.equal(await navigation({Cookie:'mist45_'+port+'=unverified'}),undefined)
  assert.equal(await navigation({'Sec-Fetch-Site':'cross-site'}),undefined)
  assert.equal(await navigation({'Sec-Fetch-Mode':'cors'}),undefined)
  const account=await call('br,gzip',true)
  assert.equal(account.status,200)
  assert.equal(account.headers['cache-control'],'no-store')
  assert.equal(account.headers['content-encoding'],undefined)
})

test('离线首次安装最多双并发，重复掉图保留旧版，单次丢图重试，API 不入缓存',async()=>{
  const code=await readFile('src/accounts/worker.js','utf8')
  const scope='https://pier.test/game/'
  for(const faults of [2,1,0]){
    const events={},calls=[],removed=[]
    let skip=false,peak=0,active=0,left=faults
    const self={registration:{scope},location:{href:scope+'sail-worker.js?art=small'},
      addEventListener:(type,fn)=>{events[type]=fn},skipWaiting:()=>{skip=true}}
    const cache={async add(request){
      const url=request.url
      calls.push(url);active++;peak=Math.max(peak,active)
      await new Promise(done=>setImmediate(done))
      active--
      if(url.endsWith('test.webp')&&left-->0)throw Error('dropped')
    }}
    const caches={open:async()=>cache,delete:async name=>removed.push(name)}
    runInNewContext(code,{self,caches,Request,URL,EDITION:'next',__SHELL_DIGESTS__:{},__ASSET_LIST__:['test.webp','test.png','data.json']})
    let install
    events.install({waitUntil:p=>{install=p}})
    if(faults===2)await assert.rejects(install,/INCOMPLETE_SHELL/)
    else await install
    assert.equal(skip,faults<2)
    assert.equal(peak,2)
    assert.equal(removed.length,faults===2?1:0)
    assert(removed.every(k=>k.includes('next')))
    assert(calls.every(url=>url.startsWith(scope)&&!url.endsWith('.png')))
    assert.equal(calls.filter(u=>u.endsWith('.webp')).length,faults?2:1)
    for(const method of ['GET','POST'])events.fetch({request:{url:scope+'api/v1/cloud',method},respondWith:()=>assert.fail('API intercepted')})
  }
})
