import {circuit,lines,school} from './v049-fixture.mjs'
import {fixture} from './v047-fixture.mjs'
import {periodAt} from '../src/domain/starfleet.ts'
import assert from 'node:assert/strict'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {mkdtemp,readFile,mkdir} from 'node:fs/promises'
import {resolve} from 'node:path'
import {tmpdir} from 'node:os'
import {launch,tap} from './browser.mjs'

const short=process.argv.includes('--quick'),trial=process.argv.includes('--trial')
const fault=process.argv.includes('--interrupt')
const dir=await mkdtemp(resolve(tmpdir(),'duel-ui-'))
const output=resolve('artifacts/v049/run',fault?'interrupt':short?'quick':trial?'trial':'public')
await mkdir(output,{recursive:true})
if(!short&&!trial){
  const h=fixture(resolve(dir,'accounts.sqlite'),periodAt(1,Date.now()).start)
  try{await circuit(h,10)}finally{h.close()}
}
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
    p.on('response',async res=>{
      if(!res.url().endsWith('/api/v1/race'))return
      const o=await res.json().catch(()=>({}))
      if(o.live?.map)p.revealed=o.live
    })
    await p.goto(url,{timeout:30000})
    await see(p,'register')
    return p
  }
  async function line(p,text){
    for(const k of text){
      await click(p,'duAim-'+k)
      await click(p,'duFire')
    }
  }
  async function enroll(p,i){
    const email='regatta'+i+'@example.org'
    await click(p,'register')
    await fill(p,'email',email)
    await setPassword(p,pass)
    await backup(p)
    await login(p,email)
    await press(p,card(p))
    await click(p,'duelSettings')
    assert(await p.locator('[name=visible]').isDisabled())
    await p.locator('[name=enabled]').check()
    await p.locator('[name=visible]').check()
    if(!i)await photo(p,'settings')
    await send(p)
    await send(p)
    if(i===1)await photo(p,'door')
    await click(p,'duHall')
    if(i===1)await photo(p,'first')
    await click(p,'duPractice')
    if(i===1)await photo(p,'school')
    await line(p,school)
    await match(p,/试灯成功/)
    await click(p,'duHome')
    await see(p,'duJoin')
  }
  const a=await open(1366,768)
  await enroll(a,0)
  if(fault){
    await click(a,'duJoin')
    await a.getByText('还没找到对手',{exact:true}).waitFor({timeout:53000})
    await photo(a,'empty')
    await click(a,'duHome')
    await match(a,/今天还可打 6 场/)
    console.log('PASS full queue timeout with no other participant, no charge')
  }
  console.log('PASS new family, independent consent and practice')
  for(let i=1;i<=(short||trial?1:5);i++){
    const b=await open(i===1?320:390,i===1?568:844)
    await enroll(b,i)
    await click(b,'duJoin')
    if(i===1)await photo(b,'queue')
    await click(a,'duJoin')
    await see(b,'duReady')
    if(i===1)await photo(b,'ready')
    await click(b,'duReady')
    await click(a,'duReady')
    await see(b,'duCard-0')
    await click(a,'duCard-0')
    await click(b,'duCard-1')
    if(i===1){
      for(let k=0;k<3;k++)await click(b,'duTest-'+k)
      assert.equal(await button(b,'duPick').isDisabled(),false)
    }
    if(i===1){await photo(a,'pickDesk');await photo(b,'pick')}
    await click(a,'duPick')
    await click(b,'duPick')
    await see(a,'duStart');await see(b,'duStart')
    if(i===1)await photo(b,'together')
    assert(a.revealed?.map)
    assert.deepEqual(a.revealed.map,b.revealed.map)
    const r=b.revealed
    const {gold,silver}=lines(r.map,r.weapon)
    await click(b,'duStart');await click(a,'duStart')
    if(i===1){
      await line(b,silver[0])
      await b.reload()
      await click(b,'duHall')
      await click(b,'duAim-'+silver[1])
      await photo(b,'arena');await click(b,'duFire')
      await line(b,silver.slice(2))
    }else await line(b,silver)
    await match(b,/等对方靠岸/)
    if(fault&&i===1){
      await line(a,gold.slice(0,-1))
      let lost=false
      await a.route('**/api/v1/race',async route=>{
        if(!lost&&route.request().postDataJSON().op==='move'){
          const res=await route.fetch()
          assert(res.ok());lost=true
          return route.abort('internetdisconnected')
        }
        return route.continue()
      })
      await line(a,gold.slice(-1))
      assert(lost)
      await see(a,'reload');await click(a,'reload')
      await click(a,'duHall');await click(a,'duLast')
      await match(a,/1012/)
      console.log('PASS server committed last hit before network loss, 1012 on returning')
    }else await line(a,gold)
    await match(a,/我赢了/)
    await see(b,'duFork')
    await match(b,/对方获胜/)
    if(i===1){
      await photo(a,'win');await photo(b,'loss')
      await click(b,'duFork')
      await photo(b,'fork')
      await click(b,'duResult')
      await press(b,b.locator('[data-act^=duTry-]').last())
      await see(b,'duFire')
      await photo(b,'contrast')
      await click(b,'duResult')
      await click(b,'duAppeal')
      await click(b,'duReason-0')
      await match(b,/复算一致/)
      await click(b,'duHome')
      await click(b,'duBoard')
      await photo(b,'board')
    }
    await b.context().close()
    console.log('PASS match',i,'same chart',r.map,'hands',gold.length,silver.length)
    if(i<5)await click(a,'duHome')
  }
  if(!short&&!trial){
    await match(a,/破浪 · 1057 分/)
    await match(a,/距领航还有 43 分/)
    await click(a,'duAwards')
    for(let j=0;j<6;j++)assert.equal(await button(a,'duWear-'+j).isDisabled(),j>2)
    await photo(a,'awards')
    await click(a,'duWear-2')
    await match(a,/已佩戴/)
    await click(a,'duSeason');await photo(a,'ranks')
    await match(a,/第 1 名/)
    await click(a,'duHide');await click(a,'duPrivate')
    assert(!/· 我/.test(await a.locator('#crew').innerText()))
    await a.reload();await click(a,'duHall');await photo(a,'graduate')
    await match(a,/距领航还有 43 分/)
    await click(a,'duHistory');await photo(a,'book')
    await click(a,'duLog-0');await click(a,'duHome')
    await click(a,'duAwards');await match(a,/已佩戴/)
    console.log('PASS 5 rival families, placement, top rank, withdrawal, wardrobe and history after restart')
  }
  assert.deepEqual(problems,[])
}catch(e){
  if(latest&&!latest.isClosed()){
    console.error('Last screen',await latest.locator('#crew').innerText({timeout:2000}).then(v=>v.slice(0,240)).catch(()=>null))
    await latest.screenshot({path:resolve(output,'debug.png')}).catch(()=>{})
  }
  throw e
}finally{
  child.kill()
  await second?.close();await browser?.close()
}
