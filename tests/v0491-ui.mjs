import {circuit} from './v0491-fixture.mjs'
import {fixture} from './v047-fixture.mjs'
import {periodAt} from '../src/domain/starfleet.ts'
import assert from 'node:assert/strict'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {mkdtemp,readFile,mkdir} from 'node:fs/promises'
import {resolve} from 'node:path'
import {tmpdir} from 'node:os'
import {launch,tap} from './browser.mjs'

const dir=await mkdtemp(resolve(tmpdir(),'mist-honors-')),output=resolve('artifacts/v0491/ui')
await mkdir(output,{recursive:true})
// Only a temporary test database gets sample results. No seeded ranks in the app or installer.
const h=fixture(resolve(dir,'accounts.sqlite'),periodAt(1,Date.now()).start)
try{await circuit(h,10)}finally{h.close()}
const child=spawn(process.execPath,[resolve(process.env.TEST_IDENTITY_SCRIPT||'dist/accounts.mjs')],{
  env:{...process.env,MIST_DATA:dir,MIST_ORIGIN:'',PORT:'0'},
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
  await p.locator('#crew:not(.busy)').waitFor({state:'attached',timeout:15000})
}
const click=(p,a)=>press(p,button(p,a).last())
const fill=(p,key,value)=>p.locator('input[name="'+key+'"]').fill(value)
const send=p=>press(p,p.locator('form button[type=submit]'))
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
const card=p=>p.locator('button[data-act^=board-]').first()
const match=async(p,s)=>assert.match(await p.locator('#crew').innerText(),s)
try{
  const url=(await once(child.stdout,'data',{signal:AbortSignal.timeout(20000)}))[0].toString().trim()
  browser=await launch()
  if(process.env.SECOND_BROWSER){
    process.env.BROWSER=process.env.SECOND_BROWSER
    second=await launch()
  }
  console.log(browser.version(),second?.version())
  async function open(width,height){
    const mobile=width<700
    const c=await (mobile&&second||browser).newContext({hasTouch:mobile,isMobile:mobile,viewport:{width,height},acceptDownloads:true})
    const p=await c.newPage()
    p.useTouch=mobile;p.setDefaultTimeout(24000)
    latest=p
    p.on('pageerror',e=>{problems.push(e.message.slice(0,180));console.error(e.message.slice(0,180),e.stack?.slice(0,260))})
    p.acks=[]
    p.on('request',req=>{
      if(req.url().endsWith('/api/v1/race'))problems.push('old race call')
      if(req.url().endsWith('/api/v1/adventure')&&/email|newPass|answer|subject|itemId|school|profile|study|deviceId|familyId/.test(req.postData()||''))problems.push('private field')
    })
    p.on('response',async res=>{
      if(!res.url().endsWith('/api/v1/adventure'))return
      const data=await res.json().catch(()=>({}))
      if(data.ack?.length)p.acks.push(...data.ack)
      if(data.error)console.error('honor error',data.error)
    })
    await p.goto(url,{timeout:30000})
    await see(p,'register')
    return p
  }
  async function enroll(p,i){
    const email='regatta'+i+'@example.org'
    await click(p,'register')
    await fill(p,'email',email)
    await setPassword(p,pass)
    await backup(p)
    await login(p,email)
    await press(p,card(p))
    await click(p,'adventureSettings')
    assert(await p.locator('[name=visible]').isDisabled())
    await p.locator('[name=enabled]').check()
    await p.locator('[name=visible]').check()
    await photo(p,'settings-'+i)
    await send(p)
    await p.locator('[name=remember]').check()
    await send(p)
    await see(p,'awHall')
    assert.equal(await p.locator('[data-act=duHall],[data-act=rcHall]').count(),0)
  }
  const choose=async(p,k)=>{
    const el=p.locator('#honors [data-act="'+k+'"]').first()
    if(p.useTouch)await el.tap()
    else await el.click()
    await p.waitForTimeout(240)
  }
  const value=p=>p.locator('#honors main').innerText()
  const waitText=(p,s)=>p.locator('#honors main').getByText(s,{exact:false}).first().waitFor({timeout:13000})
  const size=async p=>{
    const a=await p.locator('#honors').evaluate(el=>{
      const list=[...el.firstChild.shadowRoot.querySelectorAll('button')].map(b=>b.getBoundingClientRect())
      return [el.scrollWidth,el.clientWidth,Math.min(...list.map(b=>b.width)),Math.min(...list.map(b=>b.height))]
    })
    assert(a[0]<=a[1]+1&&a[2]>=43.9&&a[3]>=43.9,JSON.stringify(a))
  }
  const gone=await fetch(url+'api/v1/race',{method:'POST'})
  assert.equal(gone.status,410)
  for(const width of [390,1366,320]){
    const p=await open(width,width===390?844:width===320?568:768)
    if(width===320)await p.emulateMedia({reducedMotion:'reduce'})
    await enroll(p,width)
    if(width===390){
      await click(p,'practiceHall')
      await click(p,'rcLesson')
      await click(p,'rcSkip')
      await click(p,'xpSea-0')
      await click(p,'xpFlag-0')
      await click(p,'xpSea-0')
      await click(p,'xpSea-1')
      await click(p,'xpPet-1')
      await click(p,'xpSea-1')
      await click(p,'home')
    }
    await click(p,'enter')
    await tap(p,'start')
    if(width===390)await p.context().setOffline(true)
    await tap(p,'adopt-F01')
    await tap(p,'keep-book')
    await tap(p,'hub')
    await photo(p,'hub-'+width)
    await tap(p,'adventureBoard')
    if(width===390){
      await waitText(p,'离线')
      assert.match(await value(p),/本机新成绩/)
      await photo(p,'pending')
      await p.context().setOffline(false)
    }
    await waitText(p,'第 1 名')
    assert.equal(p.acks[0]?.[1],'ok',await value(p))
    await size(p)
    await photo(p,'overview-'+width)
    for(const i of [1,2,3,4,5,0]){
      await choose(p,'tab-'+i)
      await waitText(p,['综合','探险','伙伴','稀有','解谜','战术'][i]+'榜')
      if(i===2)await waitText(p,'第 1 名')
      if(i===3)await photo(p,'rare-'+width)
    }
    await choose(p,'top')
    await p.locator('#honors .row').first().waitFor()
    assert.equal(await p.locator('#honors .row').count(),11+[390,1366,320].indexOf(width))
    await choose(p,'near')
    await choose(p,'time-2')
    await waitText(p,'本周 · 综合榜')
    await choose(p,'time-1')
    await waitText(p,'本月 · 综合榜')
    await choose(p,'time-0')
    await choose(p,'treasure')
    await size(p)
    await choose(p,'see-9')
    await photo(p,'crown-'+width)
    await choose(p,'see-0')
    await choose(p,'wear-0')
    await waitText(p,'已装备')
    await choose(p,'history')
    await choose(p,'back')
    await choose(p,'log')
    await waitText(p,'已计入')
    await choose(p,'back')
    await choose(p,'back')
    await tap(p,'home')
    await photo(p,'map-'+width)
    await p.reload()
    await click(p,'awHall')
    await waitText(p,'第 1 名')
    await choose(p,'treasure')
    await waitText(p,'已装备')
    await choose(p,'back');await choose(p,'back')
    if(width===390){
      await p.evaluate(()=>navigator.serviceWorker.ready.then(()=>true))
      await p.context().setOffline(true)
      await p.reload();await click(p,'enter')
      await tap(p,'hub');await tap(p,'adventureBoard')
      await waitText(p,'离线')
      assert.match(await value(p),/6 \/ 1000/)
      await p.context().setOffline(false)
      await waitText(p,'已同步')
    }
    assert(p.acks.every(x=>x[1]==='ok'))
    await p.context().close()
    console.log('PASS real permissions, local commit, sync, five boards, periods, wardrobe, reload',width)
  }
  assert.deepEqual(problems,[])
}catch(e){
  if(latest&&!latest.isClosed()){
    await latest.screenshot({path:resolve(output,'error.png')}).catch(()=>{})
    console.log((await latest.locator('body').innerText()).slice(-260))
    console.log((await latest.locator('#honors main').first().innerText({timeout:800}).catch(()=>'' )).slice(-450))
  }
  throw e
}finally{await browser?.close();await second?.close();child.kill()}
