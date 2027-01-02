import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {mkdir} from 'node:fs/promises'
import {randomBytes} from 'node:crypto'
import {createServer} from 'node:http'
import {once} from 'node:events'
import {basename,extname,join} from 'node:path'
import {launch,tap} from './browser.mjs'
import {installLibrary} from '../src/domain/content.ts'
import {edition} from '../scripts/edition.mjs'
import {expand} from '../src/domain/compact.ts'
import {command,initial} from '../src/domain/model.ts'
import {replay} from '../src/platform/sailing.ts'
import {pack} from '../src/platform/save.ts'
const path=process.argv[2],site=process.env.PLAY_URL||'http://127.0.0.1:19815/game/'
assert.equal(new URL(site).hostname,'127.0.0.1')
assert.match(path,/^dist\/pages-[0-9a-f]{12}$/)
installLibrary(expand(edition(readFileSync('雾海灯塔队.html','utf8')).bank))
const day=new Date(Date.now()+28800000).toISOString().slice(0,10)
let g=initial('island',day)
for(const [type,args] of [['start'],['adopt',{family:'F02'}],['sail',{node:'1-1'}],['land'],['charge']])
  g=replay(g,{kind:'turn',command:command(g,type,args),day})
assert.ok(g.activity.issued)
const backup=pack(g)
const server=createServer((req,res)=>{
  const name=basename(new URL(req.url,'http://localhost').pathname)||'index.html'
  try{
    const bytes=readFileSync(join(path,name))
    const type={'.html':'text/html; charset=utf-8','.js':'text/javascript','.json':'application/json','.webp':'image/webp'}[extname(name)]
    res.writeHead(200,{'Content-Type':type||'application/octet-stream'});res.end(bytes)
  }catch{res.writeHead(404);res.end()}
})
server.listen(0,'127.0.0.1')
await once(server,'listening')
const browser=await launch(),log=[]
const directory='artifacts/v09913/migration/'
await mkdir(directory,{recursive:true})
const context=await browser.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true,reducedMotion:'reduce'})
const p=await context.newPage()
p.on('pageerror',e=>log.push(e.message))
p.useTouch=true
p.setDefaultTimeout(28000)
const snap=async name=>{await p.waitForTimeout(360);await p.screenshot({path:directory+name+'.png'})}
const visible=async key=>p.locator('[data-action="'+key+'"]').first().waitFor()
const go=async key=>p.locator('#crew:not(.busy) [data-act="'+key+'"]').first().click()
const submit=async()=>p.locator('button[type=submit]').click()
const storage=()=>p.evaluate(async()=>new Promise(ok=>{
  const r=indexedDB.open('mist-harbor-demo-v1')
  r.onsuccess=()=>{
    const db=r.result,q=db.transaction('bridge').objectStore('bridge').get('personal-v1/island')
    q.onsuccess=()=>ok(q.result.current)
    db.close()
  }
}))
try{
  await p.goto('http://127.0.0.1:'+server.address().port+'/')
  await visible('official');await visible('start');await snap('01-pages')
  assert.equal(await p.locator('[data-action=profiles],[data-action=legacy]').count(),0)
  await tap(p,'start');await tap(p,'adopt-F01')
  await p.reload();await visible('start')
  assert.equal(await p.evaluate(async()=> (await indexedDB.databases()).filter(x=>x.name.startsWith('mist-harbor')).length),0)
  // Model a same-origin guest installation from before the account migration.
  await p.evaluate(record=>new Promise((ok,no)=>{
    const r=indexedDB.open('mist-harbor-demo-v1',1)
    r.onupgradeneeded=()=>r.result.createObjectStore('bridge')
    r.onerror=no
    r.onsuccess=()=>{
      const db=r.result,t=db.transaction('bridge','readwrite')
      t.objectStore('bridge').put({current:record},'personal-v1/island')
      t.oncomplete=()=>{db.close();ok()}
      t.onerror=no
    }
  }),backup)
  await p.reload();await visible('legacy');await tap(p,'legacy')
  await snap('02-legacy')
  const file=p.waitForEvent('download')
  await p.locator('#legacy-saves button').first().click()
  const download=await file
  const old=JSON.parse(readFileSync(await download.path(),'utf8'))
  assert.deepEqual(old.save,backup)
  await p.locator('#legacy-saves button').last().click()
  await tap(p,'start');await tap(p,'adopt-F03')
  await p.reload();await visible('legacy')
  assert.deepEqual(await storage(),backup)
  console.log('PASS standalone Pages, untouched previous guest, download verified')
  // Intercept the official destination before the browser leaves loopback.
  await p.route('https://case.aiself.vip/game/**',route=>route.fulfill({contentType:'text/html',body:'local route check'}))
  await tap(p,'official')
  assert.equal(p.url(),'https://case.aiself.vip/game/#login')
  await p.goto(site+'#login')
  await p.locator('#crew[data-screen=login]').waitFor()
  const email='legacy-'+randomBytes(6).toString('hex')+'@example.org',password='Blue boat over white waves 71'
  const created=await p.evaluate(async data=>{
    const response=await fetch('api/v1/account',{method:'POST',headers:{'Content-Type':'application/json','X-Mist-Client':'45'},body:JSON.stringify(data)})
    return response.json()
  },{op:'register',email,password,name:'旧船',icon:2,tag:'',recovery:randomBytes(32).toString('hex')})
  assert.equal(created.received,true)
  await p.locator('[name=email]').fill(email)
  await p.locator('[name=password]').fill(password)
  await go('reveal');assert.equal(await p.locator('[name=password]').getAttribute('type'),'text')
  await go('reveal');assert.equal(await p.locator('[name=password]').getAttribute('type'),'password')
  await submit()
  const consent=p.locator('[name=cloud]')
  await consent.waitFor()
  assert.ok(await consent.evaluate(el=>el.required&&!el.checked))
  await consent.check();await submit()
  await go('seaMap')
  const chooser=p.waitForEvent('filechooser')
  await go('seaFile')
  old.version='0.99.12'
  await (await chooser).setFiles({name:'old.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(old))})
  await snap('03-import')
  await go('seaImport')
  await visible('option-A')
  await snap('04-question')
  await tap(p,'pause');await tap(p,'account')
  await go('seaMap');await go('seaRow-0')
  const back=p.waitForEvent('download')
  await go('seaExport')
  const saved=JSON.parse(readFileSync(await (await back).path(),'utf8'))
  assert.deepEqual(JSON.parse(saved.save.body).activity.issued,g.activity.issued)
  await go('seaMap');await go('login')
  await p.locator('[name=email]').fill(email)
  await p.locator('[name=password]').fill(password)
  await submit();await go('security');await go('bindName')
  const alias='灯塔'+randomBytes(5).toString('hex')
  await p.locator('[name=username]').fill(alias)
  await p.locator('[name=password]').fill(password)
  await submit();await p.locator('#crew[data-screen=security]').waitFor()
  await go('home');await go('leave');await go('logout')
  await go('login')
  await p.locator('[name=email]').fill(alias)
  await p.locator('[name=password]').fill(password)
  await submit();await go('seaPlay-0');await visible('option-A')
  console.log('PASS old email added username, relogin keeps the same unfinished task')
  assert.deepEqual(log,[])
  console.log('PASS legacy email, explicit cloud choice, V0.99.12 file, unfinished card, re-export')
}catch(e){
  await snap('error').catch(()=>{})
  console.error(log,await p.locator('button:visible').evaluateAll(bs=>bs.map(b=>b.dataset.act||b.dataset.action)))
  throw e
}finally{server.closeAllConnections();server.close();await browser.close()}
