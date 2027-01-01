import {pathToFileURL} from 'node:url'
import {existsSync} from 'node:fs'
import assert from 'node:assert/strict'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {mkdtemp,readFile,mkdir} from 'node:fs/promises'
import {resolve} from 'node:path'
import {tmpdir} from 'node:os'
import {launch,tap} from './browser.mjs'

const output=resolve(process.argv.includes('--v099')?'artifacts/v099':'artifacts/v098',process.env.SECOND_BROWSER==='webkit'?'cloud-webkit':'cloud-chrome')
await mkdir(output,{recursive:true})
const webKit=process.env.SECOND_BROWSER==='webkit'
const child=spawn(process.execPath,[...(webKit?['--import',new URL('./v098-origin.mjs',import.meta.url).href]:[]),resolve(process.env.TEST_IDENTITY_SCRIPT||'dist/accounts.mjs')],{
  ...(webKit?{stdio:['ignore','pipe','pipe','ipc']}:{}),
  env:{...process.env,MIST_DATA:await mkdtemp(resolve(tmpdir(),'mist-ui-')),MIST_ORIGIN:'',PORT:'0'},
  cwd:resolve(process.env.TEST_ROOT||'.'),windowsHide:true
})
child.stderr.on('data',buf=>console.error(buf.toString().slice(0,220)))
let browser,latest,second
const problems=[]
const button=(p,a)=>p.locator('#crew button[data-act="'+a+'"]')
const see=(p,a)=>button(p,a).waitFor({timeout:20000})
const press=async(p,el)=>{
  latest=p
  await p.locator('#crew:not(.busy)').waitFor()
  if(p.useTouch)await el.tap()
  else await el.click()
}
const click=(p,a)=>press(p,button(p,a))
const fill=(p,key,value)=>p.locator('input[name="'+key+'"]').fill(value)
const send=p=>press(p,p.locator('form button[type=submit]'))
const getId=async(p,name)=> (await p.locator('button.ship').filter({hasText:name}).getAttribute('data-act')).split('-')[1]
const photo=async(p,key)=>{
  await p.waitForTimeout(380)
  assert(await p.evaluate(()=>!document.querySelector('#crew')||document.querySelector('#crew').scrollWidth<=innerWidth+1),'width '+key)
  await p.screenshot({path:resolve(output,key+'.png')})
}
const pass='Sea glass and waves 928', next='A new light at sea 713'
async function setPassword(p,key){
  await fill(p,'newPass',key)
  await fill(p,'repeat',key)
}
async function backup(p){
  const [d]=await Promise.all([p.waitForEvent('download'),click(p,'download')])
  const buffer=await readFile(await d.path())
  assert.equal(JSON.parse(buffer).kind,'mist-recovery-1')
  await p.locator('[name=safe]').check()
  await send(p)
  return {name:'backup.json',mimeType:'application/json',buffer}
}
async function login(p,email,password=pass){
  await p.locator('#crew:not(.busy) :is([data-form=login],button[data-act=login])').first().waitFor()
  if(!await p.locator('[data-form=login]').count())await click(p,'login')
  await fill(p,'email',email)
  await fill(p,'password',password)
  await send(p)
  await see(p,'manage')
}
async function logout(p){
  await click(p,'leave')
  await click(p,'logout')
  await see(p,'register')
}
async function play(p){
  await p.waitForSelector('#loading',{state:'hidden'})
  await p.waitForSelector('#crew',{state:'hidden'})
  await p.waitForSelector('button[data-action]')
  assert(await p.locator('#wrap').isVisible())
}
const shipData=(p,id)=>p.evaluate(async id=>{
  const db=await new Promise((res,rej)=>{
    const r=indexedDB.open('mist-harbor-demo-v1-ship-'+id)
    r.onsuccess=()=>res(r.result)
    r.onerror=()=>rej(r.error)
  })
  const state=await new Promise((res,rej)=>{
    const r=db.transaction('bridge').objectStore('bridge').get('personal-v1/island')
    r.onsuccess=()=>res(r.result)
    r.onerror=()=>rej(r.error)
  })
  db.close()
  return JSON.parse(state.current.body)
},id)

const synced=async p=>p.waitForSelector('#tideflash[data-state=synced]',{state:'attached',timeout:18000})
const current=(p,id)=>p.evaluate(async id=>{
  const db=await new Promise(ok=>{
    const r=indexedDB.open('mist-harbor-demo-v1-ship-'+id)
    r.onsuccess=()=>ok(r.result)
  })
  const got=await new Promise(ok=>{
    const tx=db.transaction('bridge').objectStore('bridge')
    const req=tx.getAll(IDBKeyRange.bound('personal-v1/sail/','personal-v1/sail/\uffff'))
    req.onsuccess=()=>ok(req.result)
  })
  db.close()
  return got.map(x=>({body:JSON.parse(x.save.body),steps:x.pending.length,rev:x.rev,term:x.term}))
},id)
const first=async p=>{
  await play(p)
  for(const id of ['start','adopt-F02','keep-book','dest-1-1'])await tap(p,id)
  if(await p.locator('[data-action="land"]:enabled').count())await tap(p,'land')
  await tap(p,'charge')
}
const board=async(p,player,enable=false,remember=true)=>{
  await click(p,'board-'+player)
  if(enable)await p.locator('[name=cloud]').check()
  if(remember)await p.locator('[name=remember]').check()
  await send(p)
}
async function selectFile(p,buffer){
  const [chooser]=await Promise.all([p.waitForEvent('filechooser'),click(p,'seaFile')])
  await chooser.setFiles({name:'backup.json',mimeType:'application/json',buffer})
}
try{
  const url=(await once(child.stdout,'data',{signal:AbortSignal.timeout(20000)}))[0].toString().trim()
  browser=await launch()
  console.log('Chrome',browser.version())
  if(process.env.SECOND_BROWSER){
    const original=process.env.BROWSER
    process.env.BROWSER=process.env.SECOND_BROWSER
    try{
      second=process.env.SECOND_BROWSER==='webkit'?await (await import('playwright')).webkit.launch():await launch()
    }finally{
      if(original)process.env.BROWSER=original
      else delete process.env.BROWSER
    }
    console.log('Handoff target',process.env.SECOND_BROWSER,second.version())
  }
  async function open(width,height){
    const mobile=width<700
    const c=await (mobile&&second||browser).newContext({hasTouch:mobile,isMobile:mobile,viewport:{width,height},acceptDownloads:true})
    const p=await c.newPage()
    p.useTouch=mobile
    p.setDefaultTimeout(15000)
    latest=p
    p.on('pageerror',e=>{problems.push(e.message.slice(0,180));console.error(problems.at(-1))})
    p.on('console',m=>{if(m.type()==='error')console.error(m.text().slice(0,130))})
    await p.goto(url,{timeout:30000})
    await see(p,'register')
    return p
  }
  const name='cloud46@example.org'
  const desk=await open(1366,768)
  await click(desk,'register')
  await fill(desk,'email',name)
  await setPassword(desk,pass)
  await backup(desk)
  await login(desk,name)
  const player=await getId(desk,'晴汐号')
  await board(desk,player,false,false)
  await first(desk)
  const start=await shipData(desk,player)
  await tap(desk,'pause')
  await tap(desk,'account')
  await login(desk,name)
  await board(desk,player,true)
  await see(desk,'seaOld')
  await photo(desk,'empty')
  assert.match(await button(desk,'seaOld').innerText(),/带上本机冒险/)
  await click(desk,'seaOld')
  await click(desk,'seaPick-0')
  await photo(desk,'preview')
  await click(desk,'seaImport')
  await play(desk)
  await synced(desk)
  assert.deepEqual((await current(desk,player))[0].body,start)
  assert.deepEqual(await shipData(desk,player),start)
  console.log('PASS import existing browser, V045 account save unchanged')
  await desk.evaluate(()=>navigator.serviceWorker.ready.then(()=>1))
  await desk.evaluate(()=>{
    window.dispatchEvent(new Event('pagehide'))
    window.dispatchEvent(new Event('pagehide'))
    window.dispatchEvent(new Event('pageshow'))
  })
  await desk.waitForSelector('#wrap',{state:'visible'})
  await synced(desk)
  assert.deepEqual((await current(desk,player))[0].body,start)
  console.log('PASS repeated suspend, verified lease and restored question')
  const phone=await open(320,568)
  await login(phone,name)
  await board(phone,player)
  await see(phone,'seaPlay-0')
  await photo(phone,'lobby')
  await desk.context().setOffline(true)
  await desk.waitForSelector('#tideflash[data-state=local]')
  await tap(desk,'option-A')
  const away=(await current(desk,player))[0]
  assert.equal(away.steps,1)
  await desk.reload()
  await see(desk,'seaCold')
  await photo(desk,'cold')
  await click(desk,'seaCold')
  await play(desk)
  assert.deepEqual((await current(desk,player))[0].body,away.body)
  console.log('PASS offline command and cold restart')
  await click(phone,'seaPlay-0')
  await see(phone,'seaTake')
  await photo(phone,'take')
  assert.match(await phone.locator('.handoff').innerText(),/那台电脑[\s\S]*这台手机/)
  await click(phone,'seaTake')
  await play(phone)
  assert.deepEqual((await current(phone,player))[0].body,start)
  await phone.context().setOffline(true)
  await phone.waitForSelector('#tideflash[data-state=local]')
  await tap(phone,'option-B')
  const offlinePhone=(await current(phone,player))[0]
  assert.equal(offlinePhone.steps,1)
  assert.notDeepEqual(offlinePhone.body,away.body)
  await phone.context().setOffline(false)
  await synced(phone)
  const played=(await current(phone,player))[0]
  assert.equal(played.steps,0)
  assert.deepEqual(played.body,offlinePhone.body)
  assert.equal(played.rev,2)
  assert.notDeepEqual(played.body,away.body)
  await desk.context().setOffline(false)
  latest=desk
  await see(desk,'seaBoth')
  await photo(desk,'split')
  await click(desk,'seaBoth')
  await desk.getByRole('heading',{name:'两份都在'}).waitFor()
  await photo(desk,'both')
  await press(desk,desk.locator('button.ship').filter({hasText:'本机续玩'}))
  await play(desk)
  assert((await current(desk,player)).some(x=>x.steps===0&&x.body.lastId===away.body.lastId))
  assert.deepEqual((await current(phone,player))[0].body,played.body)
  console.log('PASS C2–C3 both devices offline, original question, separate local and remote branches')
  await phone.reload()
  await click(phone,'seaMap')
  await phone.waitForSelector('[data-act=seaRow-1]')
  await press(phone,phone.locator('.ship').filter({hasText:'手机'}))
  await click(phone,'seaHistory')
  await see(phone,'seaRev-1')
  await photo(phone,'history')
  await click(phone,'seaRev-1')
  await click(phone,'seaRestore')
  await click(phone,'seaPlay-0')
  await play(phone)
  assert.deepEqual((await current(phone,player))[0].body,start)
  console.log('PASS restore earlier version as a new head')
  await phone.reload()
  await click(phone,'seaMap')
  await selectFile(phone,Buffer.from('{}'))
  await phone.locator('.form-msg').filter({hasText:'损坏'}).waitFor()
  const publicBuild=resolve('dist/雾海灯塔队-V0.38.1.html')
  if(existsSync(publicBuild)){
    const older=await (await browser.newContext({viewport:{width:1366,height:768},acceptDownloads:true})).newPage()
    await older.goto(pathToFileURL(publicBuild).href)
    await play(older)
    for(const action of ['start','adopt-F03','keep-book','hub','go-permit','adult-94','manage','copy-menu'])await tap(older,action)
    const [file]=await Promise.all([older.waitForEvent('download',{timeout:6000}),tap(older,'exportCopy')])
    const data=await readFile(await file.path())
    const legacy=JSON.parse(data)
    assert.equal(legacy.version,'0.38.1')
    await selectFile(phone,data)
    await see(phone,'seaImport')
    await click(phone,'seaImport')
    await play(phone)
    await synced(phone)
    const original=JSON.parse(legacy.save.body)
    const imported=(await current(phone,player)).find(x=>x.body.voyage.starter==='F03')
    assert(imported)
    assert.deepEqual(imported.body.growth,original.growth)
    assert.deepEqual(imported.body.study.history,original.study.history)
    await older.context().close()
    await phone.reload()
    await click(phone,'seaMap')
    console.log('PASS C1 original V0381 public release, actual export menu to cloud, growth and history')
  }
  const historic=resolve('dist/雾海灯塔队-V0.44.html')
  if(existsSync(historic)){
    const legacy=await (await browser.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true})).newPage()
    legacy.useTouch=true
    await legacy.goto(pathToFileURL(historic).href)
    await first(legacy)
    const old=await legacy.evaluate(async()=>{
      const db=await new Promise(ok=>{const r=indexedDB.open('mist-harbor-demo-v1');r.onsuccess=()=>ok(r.result)})
      const raw=await new Promise(ok=>{const r=db.transaction('bridge').objectStore('bridge').get('personal-v1/island');r.onsuccess=()=>ok(r.result.current)})
      db.close()
      return {format:1,kind:'mist-harbour',version:'0.44.0',source:'personal',mode:'island',save:raw}
    })
    await selectFile(phone,Buffer.from(JSON.stringify(old)))
    await see(phone,'seaImport')
    await photo(phone,'file-import')
    await click(phone,'seaImport')
    await play(phone)
    assert((await current(phone,player)).some(x=>x.body.activity.issued?.item===JSON.parse(old.save.body).activity.issued.item))
    await legacy.context().close()
    console.log('PASS C1 actual V044 snapshot file, pending question')
    await phone.reload()
  }
  await login(phone,name)
  await click(phone,'manage')
  await click(phone,'edit-'+player)
  await click(phone,'cloudManage')
  await see(phone,'wipeSlot-0')
  const count=await phone.locator('[data-act^=wipeSlot]').count()
  await click(phone,'wipeSlot-0')
  await fill(phone,'password',pass)
  await phone.locator('[name=confirm]').check()
  await send(phone)
  await see(phone,'toggleCloud')
  assert.equal(await phone.locator('[data-act^=wipeSlot]').count(),count-1)
  console.log('PASS C4 parent removes one slot only')
  const solo=await open(390,844)
  const address='solo@example.org'
  await click(solo,'register')
  await fill(solo,'email',address)
  await setPassword(solo,pass)
  await backup(solo)
  await login(solo,address)
  const sid=await getId(solo,'晴汐号')
  await board(solo,sid,true)
  await click(solo,'seaStart')
  await play(solo)
  await synced(solo)
  let lost=false
  const endpoint='**/api/v1/cloud'
  // A controlling service worker can hide the request from Playwright's
  // route interception on WebKit. Drop the reply at the fetch boundary.
  if(process.env.SECOND_BROWSER==='webkit')await solo.evaluate(()=>{
    const fetch=window.fetch
    window.fetch=async (input,init)=>{
      const r=await fetch(input,init)
      if(!window.lost&&String(input).includes('/api/v1/cloud')&&JSON.parse(init.body).op==='push'&&r.ok){
        await r.text()
        window.lost=true
        throw new TypeError('reply dropped after commit')
      }
      return r
    }
  })
  else await solo.route(endpoint,async route=>{
    if(!lost&&route.request().postDataJSON().op==='push'){
      const res=await route.fetch()
      assert(res.ok())
      lost=true
      return route.abort('internetdisconnected')
    }
    return route.continue()
  })
  await tap(solo,'start')
  await solo.waitForSelector('#tideflash[data-state=local]')
  assert(lost||await solo.evaluate(()=>window.lost===true))
  const retry=(await current(solo,sid))[0]
  assert.equal(retry.steps,1)
  await solo.unroute(endpoint)
  await solo.reload()
  await click(solo,'seaPlay-0')
  await play(solo)
  await synced(solo)
  const ack=(await current(solo,sid))[0]
  assert.equal(ack.steps,0)
  assert.equal(ack.rev,2)
  assert.deepEqual(ack.body,retry.body)
  console.log('PASS C3 committed push, lost reply, reload reconciles without double application')
  await solo.context().setOffline(true)
  await solo.waitForSelector('#tideflash[data-state=local]')
  assert.equal(await solo.locator('#tideflash canvas').getAttribute('data-art'),'device1')
  for(const action of ['adopt-F02','keep-book','dest-1-1','charge'])await tap(solo,action)
  const queued=(await current(solo,sid))[0]
  assert(queued.steps>=5)
  await solo.context().setOffline(false)
  await synced(solo)
  const after=(await current(solo,sid))[0]
  assert.deepEqual(after.body,queued.body)
  assert.equal(after.steps,0)
  assert.equal(after.rev,queued.rev+queued.steps)
  await solo.reload()
  await see(solo,'seaPlay-0')
  await click(solo,'seaPlay-0')
  await play(solo)
  assert.deepEqual((await current(solo,sid))[0].body,after.body)
  console.log('PASS C3 offline ordered flush, re-open at question',queued.steps)
  assert.equal(await solo.locator('#tideflash canvas').getAttribute('data-art'),'cloud')
  await solo.evaluate(()=>navigator.serviceWorker.ready.then(()=>true))
  await solo.context().setOffline(true)
  await solo.waitForSelector('#tideflash[data-state=local]')
  await tap(solo,'option-A')
  assert.equal((await current(solo,sid))[0].steps,1)
  // Fault injection inside this test's isolated account only.
  await solo.evaluate(async id=>{
    const badge=JSON.parse(localStorage.getItem('mist-v46-offline'))
    badge.at-=86401000
    badge.until-=86401000
    localStorage.setItem('mist-v46-offline',JSON.stringify(badge))
    const db=await new Promise(ok=>{
      const r=indexedDB.open('mist-harbor-demo-v1-ship-'+id)
      r.onsuccess=()=>ok(r.result)
    })
    await new Promise((ok,no)=>{
      const tx=db.transaction('bridge','readwrite'),t=tx.objectStore('bridge')
      tx.oncomplete=()=>ok()
      tx.onabort=()=>no(tx.error)
      const key='personal-v1/sail/'+badge.slot,r=t.get(key)
      r.onsuccess=()=>{const d=r.result;d.save.sum+=1;t.put(d,key)}
    })
    db.close()
  },sid)
  async function origin(value){
    const reply=once(child,'message',{signal:AbortSignal.timeout(5000)})
    child.send(value)
    assert.equal((await reply)[0],value)
  }
  if(webKit){
    // WebKit's offline emulation can reject top-level navigation before its
    // service worker sees the request. A real 503 tests the worker itself.
    await origin('down')
    await solo.context().setOffline(false)
    assert.equal((await solo.context().request.get(url)).status(),503)
  }
  await solo.reload()
  await see(solo,'reload')
  assert.equal(await button(solo,'seaCold').count(),0)
  if(webKit)await origin('up')
  await solo.context().setOffline(false)
  await click(solo,'reload')
  await see(solo,'seaSave')
  assert.equal(await button(solo,'seaBoth').count(),0)
  const [raw]=await Promise.all([solo.waitForEvent('download'),click(solo,'seaSave')])
  assert.equal(JSON.parse(await readFile(await raw.path(),'utf8')).kind,'mist-damaged')
  await click(solo,'seaDiscard')
  assert.equal((await current(solo,sid))[0].steps,1)
  await click(solo,'seaClear')
  await click(solo,'seaPlay-0')
  await play(solo)
  assert.deepEqual((await current(solo,sid))[0].body,after.body)
  console.log('PASS expired offline entry, damaged pending copy isolated, export and confirm, healthy cloud remains')
  const ephemeral=await open(1366,768)
  const tempName='temporary@example.org'
  await click(ephemeral,'register')
  await fill(ephemeral,'email',tempName)
  await setPassword(ephemeral,pass)
  await backup(ephemeral)
  await login(ephemeral,tempName)
  const eid=await getId(ephemeral,'晴汐号')
  await board(ephemeral,eid,true,false)
  await click(ephemeral,'seaStart')
  await play(ephemeral)
  await synced(ephemeral)
  await ephemeral.evaluate(()=>{
    const original=window.fetch
    window.fetch=async (input,init)=>{
      if(String(input).includes('/api/v1/cloud')&&JSON.parse(init.body).op==='open'){
        await new Promise(r=>setTimeout(r,2600))
        window.checked=true
      }
      return original(input,init)
    }
    window.dispatchEvent(new Event('pagehide'))
    window.dispatchEvent(new Event('pageshow'))
  })
  await ephemeral.waitForFunction(()=>window.checked)
  await ephemeral.waitForSelector('#wrap',{state:'visible'})
  await tap(ephemeral,'start')
  await synced(ephemeral)
  assert.equal((await current(ephemeral,eid))[0].body.voyage.screen,'starter')
  console.log('PASS temporary player, slow lease verification, resumed and saved after heartbeat')
  await ephemeral.evaluate(()=>window.dispatchEvent(new Event('pagehide')))
  const next=await open(390,844)
  await login(next,tempName)
  await board(next,eid)
  await click(next,'seaPlay-0')
  await click(next,'seaTake')
  await play(next)
  await synced(next)
  const recovered=(await current(next,eid))[0]
  await ephemeral.evaluate(()=>window.dispatchEvent(new Event('pageshow')))
  await see(ephemeral,'seaPlay-0')
  assert.equal(await ephemeral.locator('#wrap').isVisible(),false)
  assert.deepEqual((await current(next,eid))[0],recovered)
  console.log('PASS sleeping tab cannot take back a voyage resumed by a second device')
  assert.deepEqual(problems,[])
}catch(e){
  if(latest&&!latest.isClosed()){
    console.error('Last controls',await latest.locator('button').evaluateAll(x=>x.map(b=>b.dataset.act||b.dataset.action||b.type)).catch(()=>[]))
    console.error('Message',await latest.locator('.form-msg').allTextContents().catch(()=>[]))
    await latest.screenshot({path:resolve(output,'ui-debug.png')}).catch(()=>{})
  }
  throw e
}finally{
  child.kill()
  await second?.close()
  await browser?.close()
}
