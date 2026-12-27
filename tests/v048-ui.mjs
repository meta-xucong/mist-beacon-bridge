import {fixture} from './v047-fixture.mjs'
import {seed,pennants,photos,arrivals,parts} from './v048-fixture.mjs'
import {periodAt,rehearsal,replayTrip,demonstrates} from '../src/domain/starfleet.ts'
import assert from 'node:assert/strict'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {mkdtemp,readFile,mkdir} from 'node:fs/promises'
import {resolve} from 'node:path'
import {tmpdir} from 'node:os'
import {launch,tap} from './browser.mjs'

const trial=process.argv.includes('--trial')
const output=resolve('artifacts/v048/run',trial?'trial':'public')
await mkdir(output,{recursive:true})
const dir=await mkdtemp(resolve(tmpdir(),'four-ports-test-'))
// Build the initial standings exclusively in an isolated test database.
const now=Date.now(),start=periodAt(0,now).start,epoch=trial?now:periodAt(1,now).start
const variant=periodAt(0,now).index-periodAt(0,epoch).index
const h=fixture(resolve(dir,'accounts.sqlite'),epoch)
try{
  if(!trial){h.at(start);h.tick();await seed(h,10)}
}finally{h.close()}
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
const click=(p,a)=>press(p,a==='xpReturn'?button(p,a).last():a.startsWith('xpSea')?button(p,a).first():button(p,a))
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
const heading=(p,s)=>p.getByRole('heading',{name:s,exact:true}).waitFor({timeout:24000})
async function demo(p,k,i,v){
  const r=rehearsal(k,i,v),q=replayTrip(k,i,v,r.line)
  const qualifies=j=>demonstrates(k,i,q,r.hero,j)
  await click(p,'xpDemo-'+(10*k+i))
  if(i===0){
    const skip=[0,1,2].find(j=>q.b.left[j]&&!qualifies(j))
    await line(p,String(r.hero*3+skip))
    await match(p,/再试一个落点/)
  }
  await line(p,String(r.hero*3+[0,1,2].find(qualifies)),'demo'+k+i)
  await see(p,'xpPlay-'+(10*k+i))
}
async function line(p,s,capture){
  for(const d of s){
    const hero=Math.floor(+d/3),lane=+d%3
    if(await button(p,'xpHero-'+hero).getAttribute('aria-pressed')!=='true')await click(p,'xpHero-'+hero)
    await click(p,'xpLane-'+lane)
    if(capture){await photo(p,capture);capture=null}
    await click(p,'xpFire')
  }
}
const card=p=>p.locator('button[data-act^=board-]').first()
const match=async(p,s)=>assert.match(await p.locator('#crew').innerText(),s)
const email='tactics@example.org'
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
    await p.goto(url,{timeout:30000})
    await see(p,'register')
    return p
  }
  const desk=await open(1366,768)
  await click(desk,'register')
  await fill(desk,'email',email)
  await setPassword(desk,pass)
  await backup(desk)
  await login(desk,email)
  await press(desk,card(desk))
  await click(desk,'portSettings')
  assert(await desk.locator('[name=wild]').isDisabled())
  for(const name of ['enabled','month','wild'])await desk.locator('[name='+name+']').check()
  await photo(desk,'authorize')
  await send(desk);await send(desk)
  await click(desk,'xpSea-0')
  await photo(desk,'hall')
  await click(desk,'xpFlag-0')
  await demo(desk,0,0,variant)
  await click(desk,'xpPlay-0')
  await line(desk,pennants[variant][0][0],'solo')
  const phone=await open(320,568)
  await login(phone,email)
  await press(phone,card(phone))
  await send(phone)
  await photo(phone,'door')
  await click(phone,'xpSea-0')
  await photo(phone,'resume')
  await click(phone,'xpLive')
  await line(phone,pennants[variant][0].slice(1),'mobile')
  await match(phone,/拿到港旗/)
  await photo(phone,'first')
  await line(desk,pennants[variant][0][1])
  await match(desk,/另一台已出手/)
  await click(phone,'xpReview')
  await click(phone,'xpReason-0')
  await match(phone,/复核一致/)
  if(variant%2===0){
    await click(phone,'xpPlay-0')
    await line(phone,'01220')
    await click(phone,'xpDiff-0')
    await click(phone,'xpDiff-1')
    await photo(phone,'versus')
    await click(phone,'xpFork')
    await line(phone,'210')
    await match(phone,/练习成功/)
  }
  await click(phone,'xpSea-0')
  console.log('PASS parental opt-in, desktop to touch handoff, stale turn, first flag and review')
  for(const i of [1,2,3]){
    await click(phone,'xpFlag-'+i)
    await photo(phone,'brief'+i)
    await demo(phone,0,i,variant)
    await click(phone,'xpPlay-'+i)
    if(i===1){
      await click(phone,'xpLegend')
      await photo(phone,'guide')
      await click(phone,'xpReturn')
    }
    await line(phone,pennants[variant][i],'flag'+i)
    await match(phone,/拿到港旗/)
    await photo(phone,'result'+i)
    if(i!==3)await click(phone,'xpSea-0')
  }
  await click(phone,'xpRewards')
  await match(phone,/十二星/)
  await photo(phone,'twelve')
  await click(phone,'xpWear')
  await click(phone,'xpSea-0')
  await photo(phone,'full')
  await click(phone,'xpBoard-0')
  await photo(phone,'month')
  if(trial)await match(phone,/只记个人成绩/)
  else{
    await match(phone,/第 1 名/)
    await click(phone,'xpTop')
    assert.equal(await phone.locator('.xpStanding').count(),11)
    await click(phone,'xpNear')
  }
  await click(phone,'xpHide')
  await click(phone,'xpPrivate')
  await match(phone,/仅自己可见/)
  await click(phone,'xpSea-0')
  await click(phone,'xpAlbum-0')
  await click(phone,'xpPast-'+start)
  await click(phone,'xpRecord-2')
  await click(phone,'xpMoment')
  await click(phone,'xpNext')
  await click(phone,'xpFork')
  await match(phone,/练习/)
  await click(phone,'xpSea-0')
  console.log('PASS all four pennants, 12 stars, monthly outfit, ranks, privacy, album and practice fork')
  await click(phone,'xpSea-1')
  await photo(phone,'wild')
  for(const i of [0,1,2]){
    const p=i===1?desk:phone
    if(i===1){
      await click(desk,'xpSea-0')
      await click(desk,'xpSea-1')
    }
    await click(p,'xpPet-'+i)
    await click(p,'xpPlay-'+(10+i))
    await line(p,arrivals[i])
    await click(p,'xpHabitat-'+i)
    await photo(p,'habitat'+i)
    const path=parts(i)
    for(const d of path){
      if(d==='3')await photo(p,'paw'+i)
      await click(p,'xpRepair-'+d)
    }
    await match(p,/碰爪成功/)
    await click(p,'xpPet-'+i)
    await photo(p,'friend'+i)
    await demo(p,2,i,0)
    await click(p,'xpPlay-'+(20+i))
    const proof=photos[0][i]
    await line(p,proof.slice(0,-1))
    let lost=false
    if(i===2)await p.route('**/api/v1/race',async r=>{
      if(r.request().postDataJSON().op==='move'&&!lost){
        const res=await r.fetch()
        assert(res.ok());lost=true;return r.abort('internetdisconnected')
      }
      return r.continue()
    })
    await line(p,proof.slice(-1))
    if(i===2){
      assert(lost)
      await click(p,'reload')
      await click(p,'xpSea-1')
      await click(p,'xpPet-2')
      await click(p,'xpBest-2')
    }
    await match(p,/留影成功/)
    await click(p,'xpMoment')
    await photo(p,'deed'+i)
    await click(p,'xpResult')
    await click(p,'xpSea-1')
    console.log('PASS arrival, repair, touch, photo and help replay',i)
  }
  await photo(phone,'trio')
  await click(phone,'xpBoard-1')
  if(!trial)await match(phone,/第 1 名/)
  for(const i of [2,3,4]){
    await click(phone,'xpTab-'+i)
    await photo(phone,'rank'+i)
    if(i===2&&!trial)await match(phone,/并列/)
    else assert.equal(await phone.locator('.xpStanding').count(),0)
  }
  await click(phone,'xpSea-1')
  await click(phone,'xpRewards')
  await photo(phone,'collection')
  await match(phone,/星野纪念画/)
  await click(phone,'xpModel-2')
  await click(phone,'xpWear')
  await photo(phone,'together')
  await click(phone,'xpSea-1')
  await click(phone,'home')
  await click(phone,'enter')
  await phone.waitForSelector('[data-action=start]')
  for(const a of ['start','adopt-F02','keep-book','hub'])await tap(phone,a)
  await tap(phone,'openRegatta')
  await click(phone,'xpSea-1')
  await click(phone,'xpRewards')
  await match(phone,/星野纪念画/)
  assert.deepEqual(problems,[])
  console.log('PASS lost win response, five boards, all companions, album, wear, adventure hub and return')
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
