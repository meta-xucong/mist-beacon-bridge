// Optional: point this at an unpacked, unmodified V0.45 or V0.46 release. Only a temporary database is used.
import {DatabaseSync} from 'node:sqlite'
import assert from 'node:assert/strict'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {mkdtemp} from 'node:fs/promises'
import {resolve} from 'node:path'
import {tmpdir} from 'node:os'
import {launch,tap} from './browser.mjs'

const old=resolve(process.argv[2]||'artifacts/v045/packageFinal')
const db=await mkdtemp(resolve(tmpdir(),'mist-046-upgrade-'))
let browser,child,port='0'
async function start(cwd,entry){
  child=spawn(process.execPath,[resolve(cwd,entry)],{cwd,windowsHide:true,
    env:{...process.env,PORT:port,MIST_DATA:db,MIST_ORIGIN:''}})
  child.stderr.on('data',data=>console.error(data.toString().slice(0,140)))
  const url=(await once(child.stdout,'data',{signal:AbortSignal.timeout(20000)}))[0].toString().trim()
  port=new URL(url).port
  return url
}
async function stop(){
  const done=once(child,'exit')
  child.kill()
  await done
  child=undefined
}
try{
  const url=await start(old,'scripts/accounts.mjs')
  browser=await launch()
  const ctx=await browser.newContext({viewport:{width:1280,height:720},acceptDownloads:true})
  const p=await ctx.newPage()
  p.setDefaultTimeout(17500)
  const go=key=>p.locator('[data-act="'+key+'"]').click()
  const send=()=>p.locator('button[type=submit]').click()
  const fill=(key,value)=>p.locator('input[name="'+key+'"]').fill(value)
  const password='Sailing after sunset 802'
  const email='oldship@example.org'
  const login=async()=>{
    await fill('email',email)
    await fill('password',password)
    await send()
    return (await p.locator('button.ship').first().getAttribute('data-act')).split('-')[1]
  }
  await p.goto(url)
  const from=await p.title()
  assert.match(from,/V0\.4[56789]/)
  const migrateCloud=!from.includes('V0.45')
  await go('register')
  await fill('email',email)
  await fill('newPass',password)
  await fill('repeat',password)
  await Promise.all([p.waitForEvent('download'),go('download')])
  await p.locator('[name=safe]').check()
  await send()
  await p.locator('[data-form=login]').waitFor()
  const player=await login()
  await go('board-'+player)
  await p.locator('[name=remember]').check()
  await send()
  for(const act of ['start','adopt-F02','keep-book','dest-1-1','land','charge'])await tap(p,act)
  const read=cloud=>p.evaluate(async({player,cloud})=>{
    const db=await new Promise(ok=>{
      const q=indexedDB.open('mist-harbor-demo-v1-ship-'+player)
      q.onsuccess=()=>ok(q.result)
    })
    const row=await new Promise(ok=>{
      const table=db.transaction('bridge').objectStore('bridge')
      const r=cloud?table.getAll(IDBKeyRange.bound('personal-v1/sail/','personal-v1/sail/\uffff')):table.get('personal-v1/island')
      r.onsuccess=()=>ok(cloud?r.result[0].save:r.result.current)
    })
    db.close()
    return JSON.parse(row.body)
  },{player,cloud})
  const prior=await read(false)
  assert(prior.activity.issued)
  let dest
  async function upgrade(){
    await p.goto('about:blank')
    await stop()
    if(from.includes('V0.49.0')){
      const oldData=new DatabaseSync(resolve(db,'accounts.sqlite'))
      oldData.prepare("INSERT INTO duel_queue(pid,id,start,entered,seen,session) VALUES (?,'pending',0,0,0,'x')").run(player)
      oldData.exec("INSERT INTO duel_match(id,state,start) VALUES ('open','pick',0),('done','done',0)")
      oldData.prepare("INSERT INTO duel_access(pid,token,enabled,public) VALUES (?,'past',1,1) ON CONFLICT(pid) DO UPDATE SET enabled=1,public=1").run(player)
      oldData.close()
    }
    const target=process.argv[3]
    assert.equal(await start(target?resolve(target):process.cwd(),target?'scripts/accounts.mjs':'dist/accounts.mjs'),url)
    await p.goto(url)
    assert.match(await p.title(),/V0\.(4[6789]|50)/)
    dest=await p.title()
    if(from.includes('V0.49.0')&&/V0\.(49\.1|50\.0)/.test(dest)){
      const now=new DatabaseSync(resolve(db,'accounts.sqlite'),{readOnly:true})
      assert.equal(now.prepare('SELECT count(*) n FROM duel_queue').get().n,0)
      assert.equal(now.prepare("SELECT state FROM duel_match WHERE id='open'").get().state,'void')
      assert.equal(now.prepare("SELECT state FROM duel_match WHERE id='done'").get().state,'done')
      assert.equal(now.prepare('SELECT count(*) n FROM honor_access WHERE gen IS NOT NULL').get().n,0)
      now.close()
      console.log('PASS waiting removed, unfinished void, history preserved, upload off')
    }
    if(migrateCloud)assert.match(dest,/V0\.(4[789]|50)/)
  }
  if(!migrateCloud)await upgrade()
  else await p.reload()
  await go('enter')
  await tap(p,'pause')
  const opened=await read(false)
  // Opening an ordinary local game takes the tab's write lock. No adventure field may change.
  assert.deepEqual(opened,{...prior,writerEpoch:prior.writerEpoch+1})
  await tap(p,'account')
  await go('login')
  assert.equal(await login(),player)
  await go('board-'+player)
  await p.locator('[name=cloud]').check()
  await send()
  await go('seaOld')
  await go('seaPick-0')
  await go('seaImport')
  await p.waitForSelector('#tideflash[data-state=synced]',{state:'attached'})
  if(migrateCloud)await upgrade()
  else await p.reload()
  await go('seaPlay-0')
  await p.waitForSelector('[data-action=option-A]')
  assert.deepEqual(await read(false),opened)
  assert.deepEqual(await read(true),opened)
  console.log('PASS',from,'->',dest,'remembered device, login, same player, old local preserved, cloud reopened at same question')
  if(/V0\.(49\.1|50\.0)/i.test(dest)){
    await tap(p,'pause')
    await tap(p,'account')
    await go('awHall')
    await p.locator('#honors[open]').waitFor()
    assert.equal(await p.locator('[data-act=duHall],[data-act=rcHall]').count(),0)
    assert.match(await p.locator('#honors').evaluate(el=>el.firstChild.shadowRoot.textContent),/本机/)
    console.log('PASS upgrade preserves privacy and retires old matchmaking')
  }else if(/V0\.4[789]/.test(dest)){
    await tap(p,'pause')
    await tap(p,'account')
    await go('rcHall')
    await p.getByText('借队练习',{exact:false}).waitFor()
    assert.equal(await p.locator('[data-act=rcBoard]').count(),0)
    if(/V0\.49/.test(dest)){
      await go('duHall')
      await p.locator('[data-act=duPractice]').waitFor()
      assert.equal(await p.locator('[data-act=duJoin],[data-act=duBoard]').count(),0)
      assert.match(await p.locator('#crew').innerText(),/家长开通比赛/)
      console.log('PASS old family stays unranked, can only practise, no hidden publication')
    }
    console.log('PASS upgrade does not silently opt into ranked play or publishing')
  }
}finally{
  await browser?.close()
  child?.kill()
}
