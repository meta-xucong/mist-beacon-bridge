import {art} from '../src/ui/sheets.ts'
import test from 'node:test'
import assert from 'node:assert/strict'
import {once} from 'node:events'
import {request} from 'node:http'
import {mkdtemp,writeFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import {tmpdir} from 'node:os'
import {resolve} from 'node:path'
import {site,webBundle} from '../server/account-site.mjs'

const cfg={html:'<head></head>V0.99.13<script>ok</script>',js:'',css:'',worker:'',file:':memory:',
  base:'/game/',origin:'https://pier.test'}
async function http(t){
  const app=site(cfg)
  app.listen(0,'127.0.0.1')
  await once(app,'listening')
  t.after(()=>app.close())
  const port=app.address().port
  return (path,data,over={})=>new Promise((ok,no)=>{
    const req=request({host:'127.0.0.1',port,path,method:data?'POST':'GET',headers:{
      host:'pier.test',origin:cfg.origin,'X-Real-IP':'192.0.2.15','X-Forwarded-Proto':'https',
      'X-Mist-Client':'45','Content-Type':'application/json',...over}},res=>{
        let body=''
        res.setEncoding('utf8')
        res.on('data',c=>body+=c)
        res.on('end',()=>ok({code:res.statusCode,headers:res.headers,body}))
      })
    req.on('error',no)
    req.end(data?JSON.stringify({tag:'',...data}):undefined)
  })
}
test('V050 · only the selected mount serves the game, health and API',async t=>{
  const call=await http(t)
  for(const path of ['/','/game2/','/game/manifest.json','/identity.js','/game/accounts.sqlite','/game/../identity.js','/game/accounts.mjs'])
    assert.equal((await call(path)).code,404)
  const page=await call('/game/?source=qr')
  assert.equal(page.code,200)
  assert(page.body.includes('src="/game/identity.js"')&&page.body.includes('href="/game/identity.css"'))
  assert.deepEqual(JSON.parse((await call('/game/healthz')).body),{ok:true,version:'0.99.13'})
  assert.equal((await call('/api/v1/account',{op:'status'})).code,404)
  assert.equal((await call('/game/api/v1/race',{op:'status'})).code,410)
  for(const base of ['/../','//','/x//','/a b/','/x','/x?/'])assert.throws(()=>site({...cfg,base}),/BASE_PATH/)
})
test('V050 · TLS session scoped to the game, close removes all of this household',async t=>{
  const call=await http(t)
  const post=(data,headers)=>call('/game/api/v1/account',data,headers)
  const email='scope@example.org',password='Sails at sunrise 604'
  for(const headers of [{origin:'https://wrong.test'},{'X-Forwarded-Proto':'http'},{'X-Real-IP':'unknown'}])
    assert.equal((await post({op:'status'},headers)).code,403)
  assert.equal((await post({op:'register',email,password,recovery:'b'.repeat(64),name:'青螺号',icon:0})).code,200)
  const login=await post({op:'login',email,password,device:0})
  assert.equal(login.code,200)
  const value=login.headers['set-cookie'][0]
  assert.match(value,/^__Secure-mist-game=[0-9a-f]{64}; Path=\/game\/; HttpOnly; SameSite=Strict; Secure/)
  assert.equal(login.headers['cache-control'],'no-store')
  const auth={cookie:value.split(';')[0]},s=JSON.parse(login.body)
  const {tag,roster}=s
  const r=JSON.parse((await post({op:'adventurePermit',tag,player:s.ships[0].id,roster,enabled:true,visible:true},auth)).body)
  assert.equal(r.ships[0].exhibit,true)
  const closed=await post({op:'close',tag,roster:r.roster,password,confirm:true},auth)
  assert.equal(closed.code,200)
  assert.match(closed.headers['set-cookie'][0],/Path=\/game\/.*Max-Age=0/)
  assert.equal(JSON.parse((await post({op:'status'},auth)).body).role,'guest')
})
test('V050 · verify lazy assets against script and digest, ignore sibling files',async()=>{
  const dir=await mkdtemp(resolve(tmpdir(),'mist-assets-'))
  const hash=s=>createHash('sha256').update(s).digest('hex')
  const manifest={}
  async function put(name,content){
    await writeFile(resolve(dir,name),content)
    manifest[name]=hash(content)
  }
  let code=''
  for(const [i,key] of art.entries()){
    const name=key+'-'+hash(String(i)).slice(0,12)+'.png'
    await put(name,String(i))
    code+=name+'\n'
  }
  const js='game-'+hash(code).slice(0,12)+'.js'
  await put(js,code)
  await put('NOTICE.txt','credit')
  await put('index.html','<head>NOTICE.txt</head><script src="'+js+'"></script>')
  const save=()=>writeFile(resolve(dir,'manifest.json'),JSON.stringify(manifest))
  await save()
  await writeFile(resolve(dir,'unlisted.txt'),'other')
  const {assets}=await webBundle(dir)
  assert.equal(assets.size,art.length+2)
  assert(!assets.has('unlisted.txt'))
  manifest['../wrong']='0'
  await save()
  await assert.rejects(webBundle(dir),/Unexpected asset/)
  delete manifest['../wrong']
  await save()
  await writeFile(resolve(dir,js),'changed')
  await assert.rejects(webBundle(dir),/digest/)
})

test('An interrupted status upload does not run a command or report a service outage', {timeout:10000},async t=>{
  const app=site({...cfg,origin:''})
  app.listen(0,'127.0.0.1')
  await once(app,'listening')
  t.after(()=>app.close())
  const port=app.address().port,base='http://127.0.0.1:'+port
  const headers={Origin:base,'X-Mist-Client':'45','Content-Type':'application/json'}
  const warnings=t.mock.method(console,'error',()=>{})
  const started=once(app,'request')
  const client=request(base+'/game/api/v1/account',{method:'POST',headers})
  client.on('error',()=>{})
  client.write('{"op":"stat')
  const [incoming,outgoing]=await started
  const closed=new Promise(ok=>incoming.once('close',ok))
  client.destroy()
  await closed
  assert(incoming.aborted&&!incoming.complete)
  await new Promise(ok=>setImmediate(ok))
  assert.equal(outgoing.headersSent,false)
  assert.equal(warnings.mock.calls.length,0)
  const bad=await fetch(base+'/game/api/v1/account',{method:'POST',headers,body:'{'})
  assert.equal(bad.status,400)
  assert.deepEqual(await bad.json(),{error:'INVALID'})
  const status=await fetch(base+'/game/api/v1/account',{method:'POST',headers,body:JSON.stringify({op:'status',tag:''})})
  assert.equal(status.status,200)
  const health=await fetch(base+'/game/healthz')
  assert.equal(health.status,200)
})
