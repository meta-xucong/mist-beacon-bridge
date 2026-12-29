// Exercises four separate server processes and empty browser contexts. No production data or cookies.
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {randomBytes} from 'node:crypto'
import {resolve} from 'node:path'
import {tmpdir} from 'node:os'
import {mkdtemp,readFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
import {launch,tap} from './browser.mjs'
const [oldPath='artifacts/v100/rescue913',newPath='artifacts/v100/candidate']=process.argv.slice(2)
const data=await mkdtemp(resolve(tmpdir(),'mist-rehearsal-'))
const b=await launch()
let at='',ship='',record
const email=randomBytes(8).toString('hex')+'@example.org',password='Boat '+randomBytes(16).toString('hex')
const snapshot=async(p)=>p.evaluate(async id=>{
 const db=await new Promise((ok,no)=>{const r=indexedDB.open('mist-harbor-demo-v1-ship-'+id);r.onsuccess=()=>ok(r.result);r.onerror=no})
 try{
   const rows=await new Promise((ok,no)=>{
     const r=db.transaction('bridge').objectStore('bridge').getAll(IDBKeyRange.bound('personal-v1/sail/','personal-v1/sail/\uffff'))
     r.onsuccess=()=>ok(r.result);r.onerror=no
   })
   const [{save,rev,pending}]=rows
   return {count:rows.length,pending:pending.length,rev,body:JSON.parse(save.body)}
 }finally{db.close()}
},ship)
async function step(root,i){
 const cwd=resolve(root)
 const version=JSON.parse(await readFile(resolve(cwd,'package.json'),'utf8')).version
 const env={...process.env,PORT:at?new URL(at).port:'0',MIST_ORIGIN:'',MIST_BASE_PATH:'/rc/',MIST_WEB:resolve(cwd,'web'),MIST_DATA:data}
 const child=spawn(process.execPath,['scripts/accounts.mjs'],{cwd,env,windowsHide:true})
 const done=once(child,'exit')
 const boot=once(child.stdout,'data',{signal:AbortSignal.timeout(30000)})
 const ctx=await b.newContext({acceptDownloads:true,reducedMotion:'reduce',serviceWorkers:'block'})
 try{
  const site=(await boot)[0].toString().trim()
  if(!at)at=site
  assert.equal(at,site);assert.equal(new URL(at).hostname,'127.0.0.1')
  const p=await ctx.newPage()
  p.setDefaultTimeout(20000)
  p.on('response',async r=>{if(!r.ok()&&r.url().includes('/api/')) console.log('status',r.status(),r.url().split('/').pop(),(await r.json().catch(()=>null))?.error)})
  p.on('pageerror',e=>console.log('error',e.message.slice(0,140)))
  const button=id=>p.locator('#crew [data-act="'+id+'"]')
  const go=id=>button(id).click()
  const fill=(key,value)=>p.locator('input[name="'+key+'"]').fill(value)
  const submit=()=>p.locator('#crew button[type=submit]').click()
  const sync=()=>p.waitForSelector('#tideflash[data-state=synced]',{state:'attached'})
  await p.goto(at)
  await button('register').waitFor()
  assert((await p.title()).includes('V'+version))
  if(!i){
   await go('register')
   await fill('email',email);await fill('newPass',password);await fill('repeat',password)
   const [file]=await Promise.all([p.waitForEvent('download'),go('download')])
   await file.delete();await p.locator('[name=safe]').check();await submit()
   await p.locator('[data-form=login]').waitFor()
  }else await go('login')
  await fill('email',email);await fill('password',password);await submit()
  const card=p.locator('button.ship').first()
  const id=(await card.getAttribute('data-act')).slice(6)
  if(i)assert.equal(id,ship)
  ship=id
  await card.click()
  if(!i)await p.locator('[name=cloud]').check()
  await submit()
  if(!i)await go('seaStart')
  else{
   await go('seaPlay-0')
   await Promise.race([button('seaTake').waitFor(),sync()])
   if(await button('seaTake').isVisible())await go('seaTake')
  }
  await sync().catch(async e=>{console.log('actions',await p.locator('#crew').innerText().then(x=>x.replace(/[a-zA-Z0-9._@-]+/g,'…').slice(-160)));throw e})
  const state=await snapshot(p)
  assert.equal(state.pending,0)
  assert.equal(state.count,1)
  if(i){
   assert.deepEqual(state.body,record.body,'cloud save changed across release '+i)
   assert(state.rev>=record.rev)
  }
  if(!i)for(const action of ['start','adopt-F01','keep-book','dest-1-1','land','charge'])await tap(p,action)
  if(i===1)await tap(p,'option-A')
  if(i===2){
    const ids=await p.locator('[data-action]:enabled').evaluateAll(list=>list.map(o=>o.dataset.action))
    const action=ids.find(id=>/^(option-[ABC]|light|burst|guard|charge|secure-)/.test(id))
    assert.ok(action,ids.join(','))
    await tap(p,action)
  }
  await sync()
  record=await snapshot(p)
  if(i<3)assert(record.rev>state.rev)
  if(!i)assert.ok(record.body.activity.issued.item.startsWith('Q_math_1a_'))
  assert.equal(record.pending,0)
  console.log('PASS',i,version,'new context, one ship, revision',record.rev,'pending',record.pending)
 }finally{
   await ctx.close()
   if(child.exitCode===null)child.kill()
   await done
 }
}
try{for(const [i,path] of [process.argv[4]||oldPath,newPath,oldPath,newPath].entries())await step(path,i)}
finally{await b.close()}
