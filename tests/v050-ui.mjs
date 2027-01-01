import {art} from '../src/ui/sheets.ts'
// Use --live only for a post-deployment check. Only a fresh, temporary household is used.
import {launch,tap,enrollAtMap} from './browser.mjs'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {randomBytes} from 'node:crypto'
import {mkdtemp,readFile,mkdir} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
const live=process.argv.includes('--live')
const privateTest=live||process.argv.includes('--private')
const output=resolve('artifacts/v050',live?'live':privateTest?'private':'local')
await mkdir(output,{recursive:true})
const child=live?null:spawn(process.execPath,['dist/accounts.mjs'],{windowsHide:true,
  env:{...process.env,MIST_WEB:'dist/public-game',MIST_BASE_PATH:'/game/',MIST_ORIGIN:'',MIST_DATA:await mkdtemp(resolve(tmpdir(),'mist-050-')),PORT:'0'}})
child?.stderr.on('data',chunk=>console.error(chunk.toString().split('\n').filter(l=>l.length<170).slice(-4).join('\n')))
const url=live?'https://case.aiself.vip/game/':(await once(child.stdout,'data',{signal:AbortSignal.timeout(20000)}))[0].toString().trim()
const email='trial-'+randomBytes(12).toString('hex')+'@example.org',password='Sails '+randomBytes(18).toString('hex')
const problems=[],acks=[],boards=[]
let browser,created=false,latest,ship
const ctrl=(p,a)=>p.locator('#crew:not(.busy) [data-act="'+a+'"]').last()
const press=async(p,el)=>{
  latest=p
  if(p.useTouch)await el.tap()
  else await el.click()
  await p.locator('#crew:not(.busy)').waitFor({state:'attached'})
}
const go=(p,a)=>press(p,ctrl(p,a))
const submit=p=>press(p,p.locator('#crew:not(.busy) form button[type=submit]'))
const fill=(p,k,v)=>p.locator('input[name='+k+']').fill(v)
const photo=(p,k)=>p.screenshot({path:resolve(output,k+'.png'),scale:'css'})
const sync=p=>p.waitForSelector('#tideflash[data-state=synced]',{state:'attached',timeout:30000})
async function open(touch){
  const ctx=await browser.newContext({hasTouch:touch,isMobile:touch,reducedMotion:'reduce',acceptDownloads:true,
    viewport:touch?{width:390,height:844}:{width:1366,height:768}})
  const p=latest=await ctx.newPage()
  p.setDefaultTimeout(33000)
  p.useTouch=touch
  p.on('pageerror',e=>problems.push(e.name))
  p.on('request',r=>{if(!r.url().startsWith(url)&&!r.url().startsWith('data:'))problems.push('outside game')})
  p.on('requestfailed',r=>{if(!r.url().includes('/api/'))console.log('asset failed',r.url().split('/').at(-1).split('?')[0].slice(0,42),r.failure()?.errorText)})
  p.on('response',async r=>{
    if(r.status()>=400)console.log('HTTP',r.status(),r.url().split('/').pop().split('?')[0].slice(0,32))
    if(r.url()!==url+'api/v1/adventure')return
    const data=await r.json().catch(()=>({}))
    if(data.ack?.length)acks.push(...data.ack.map(x=>x[1]))
    if(Number.isInteger(data.item))boards.push([data.k,data.item,data.score])
  })
  const start=Date.now()
  await p.goto(url,{timeout:150000})
  await ctrl(p,'register').waitFor()
  assert.ok((await p.title()).includes('V'+JSON.parse(await readFile('package.json','utf8')).version))
  assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
  console.log('PASS welcome',touch?'390 touch':'1366 desktop',Date.now()-start,'ms')
  return p
}
async function board(p,first=false){
  if(!first)await go(p,'login')
  await fill(p,'email',email)
  await fill(p,'password',password)
  await submit(p)
  const card=p.locator('button.ship').first()
  const id=(await card.getAttribute('data-act')).slice(6)
  if(first)ship=id
  assert(id===ship)
  await press(p,card)
  if(first){
    await p.locator('[name=cloud]').check()
    if(!privateTest){
      await go(p,'adventureSettings')
      await p.locator('[name=enabled]').check()
      // System alias only, hidden again before the temporary family is closed.
      await p.locator('[name=visible]').check()
      await submit(p)
    }
    assert(await p.locator('[name=cloud]').isChecked())
  }
  await p.locator('[name=remember]').check()
  await submit(p)
}
async function current(p){
  return await p.evaluate(async id=>{
    const db=await new Promise((ok,no)=>{const r=indexedDB.open('mist-harbor-demo-v1-ship-'+id);r.onsuccess=()=>ok(r.result);r.onerror=no})
    const row=await new Promise((ok,no)=>{
      const r=db.transaction('bridge').objectStore('bridge').getAll(IDBKeyRange.bound('personal-v1/sail/','personal-v1/sail/\uffff'))
      r.onsuccess=()=>ok(r.result[0]);r.onerror=no
    })
    db.close()
    return [row.rev,row.pending.length,row.save.body]
  },ship)
}
async function cleanup(){
  // A new context has no previous cookies. The only valid target is our random test household.
  const ctx=await browser.newContext()
  try{
    const account=async data=>{
      const res=await ctx.request.post(url+'api/v1/account',{data,headers:{Origin:new URL(url).origin,'X-Mist-Client':'45'}})
      assert(res.ok(),'temporary family cleanup '+res.status())
      return await res.json()
    }
    const s=await account({op:'login',tag:'',email,password,device:0})
    assert(s.email===email&&s.ships.length===1&&(!ship||s.ships[0].id===ship))
    const tag=s.tag,player=s.ships[0].id
    const r=await account({op:'adventurePermit',tag,player,roster:s.roster,enabled:false,visible:false})
    assert(!r.ships[0].honors)
    await account({op:'close',tag,password,confirm:true,roster:r.roster})
    assert.equal((await account({op:'status',tag:''})).role,'guest')
    console.log('PASS removed temporary family')
  }finally{await ctx.close()}
}
try{
  browser=await launch()
  console.log('Browser',browser.version(),url)
  const a=await open(false)
  await photo(a,'desktop')
  const b=await open(true)
  await photo(b,'phone')
  await go(b,'request')
  await submit(b)
  const link=await b.locator('[aria-label="登船链接"]').inputValue()
  assert(link.startsWith(url+'#board='))
  await go(b,'cancel')
  await ctrl(b,'register').waitFor()
  await go(a,'register')
  await fill(a,'email',email)
  await fill(a,'newPass',password)
  await fill(a,'repeat',password)
  const [d]=await Promise.all([a.waitForEvent('download'),go(a,'download')])
  const recovery=JSON.parse(await readFile(await d.path(),'utf8'))
  assert(recovery.site===url&&recovery.kind==='mist-recovery-1')
  await d.delete()
  await a.locator('[name=safe]').check()
  await submit(a)
  await a.locator('[data-form=login]').waitFor()
  created=true
  await board(a,true)
  await go(a,'seaStart')
  await sync(a)
  if(privateTest){
    for(const id of ['start','adopt-F01'])await tap(a,id)
    await enrollAtMap(a)
    assert.deepEqual(acks,[])
    console.log('PASS private test family, no leaderboard opt-in')
  }else{
    for(const id of ['start','adopt-F01'])await tap(a,id)
    await enrollAtMap(a)
    for(const id of ['hub','adventureBoard'])await tap(a,id)
    await a.locator('#honors main').getByText('已同步',{exact:false}).first().waitFor()
    // The acknowledgement and the board reply travel independently on weak connections.
    const since=Date.now()
    while(Date.now()-since<24000&&(!acks.includes('ok')||!boards.some(v=>v[2]>0)))await a.waitForTimeout(100)
    assert(acks.includes('ok')&&boards.some(v=>v[2]>0),'missing server score '+JSON.stringify([acks,boards]))
    console.log('Board confirmed after sync label',Date.now()-since,'ms')
    await photo(a,'personal-board')
    console.log('PASS QR, signup, server acknowledgement',acks,boards.slice(-2))
    await a.locator('#honors [data-act=back]').first().click()
    await tap(a,'home')
  }
  for(const id of ['dest-1-1','charge'])await tap(a,id)
  await sync(a)
  const initial=await current(a)
  assert(initial[0]>0&&!initial[1])
  await board(b)
  await go(b,'seaPlay-0')
  await Promise.race([ctrl(b,'seaTake').waitFor(),sync(b)])
  if(await ctrl(b,'seaTake').isVisible())await go(b,'seaTake')
  await sync(b)
  const taken=await current(b)
  assert(taken[2]===initial[2]&&!taken[1],'save differs after handoff')
  await photo(b,'same-question')
  console.log('PASS same question after handoff',initial[0],taken[0])
  const cache=await b.evaluate(async()=>{
    const registration=await Promise.race([navigator.serviceWorker.ready,new Promise(ok=>setTimeout(()=>ok(null),55000))])
    if(!registration)return null
    const entries=await Promise.all((await caches.keys()).filter(k=>k.startsWith('mist-shell-')).map(async k=>(await (await caches.open(k)).keys()).map(r=>r.url)))
    return {scope:registration.scope,entries:entries.flat()}
  })
  assert(cache?.scope===url&&cache.entries.length===art.length+6&&cache.entries.every(v=>v.startsWith(url)&&!v.includes('/api/')))
  assert.equal(cache.entries.filter(v=>v.endsWith('.webp')).length,art.length)
  assert.equal(cache.entries.filter(v=>v.endsWith('.json')).length,1)
  assert(!cache.entries.some(v=>/\.(png|jpg)$/.test(v)))
  await b.context().setOffline(true)
  await b.waitForSelector('#tideflash[data-state=local]')
  await tap(b,'option-A')
  const held=await current(b)
  assert.equal(held[1],1)
  await b.reload()
  await go(b,'seaCold')
  await b.waitForSelector('#tideflash[data-state=local]')
  assert((await current(b))[2]===held[2])
  await b.context().setOffline(false)
  await sync(b)
  const flushed=await current(b)
  assert(flushed[0]>taken[0]&&!flushed[1])
  assert.deepEqual(problems,[])
  console.log('PASS scoped offline cache, cold start and reconnect',flushed[0],cache.entries.length)
}catch(e){
  if(latest&&!latest.isClosed())console.log('screen',await latest.evaluate(()=>[...document.querySelectorAll('#crew [data-act],#targets [data-action]')].map(v=>(v.dataset.act||v.dataset.action).split('-')[0]).slice(0,16)).catch(()=>[]))
  console.error(e.name,e.message.replaceAll(email,'trial').replaceAll(password,'hidden').slice(0,340),e.stack?.split('\n').filter(x=>x.includes('v050-ui')).at(-1))
  process.exitCode=1
}finally{
  try{if(created)await cleanup()}finally{await browser?.close();child?.kill()}
}
