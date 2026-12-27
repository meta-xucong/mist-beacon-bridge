import {fixture} from './v047-fixture.mjs'
import {DatabaseSync} from 'node:sqlite'
import {weekOf,weekMs} from '../src/domain/regatta.ts'
import assert from 'node:assert/strict'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {mkdtemp,readFile,mkdir} from 'node:fs/promises'
import {resolve} from 'node:path'
import {tmpdir} from 'node:os'
import {launch,tap} from './browser.mjs'

const trial=process.argv.includes('--trial')
const output=resolve('artifacts/v047/run',trial?'trial':'public')
await mkdir(output,{recursive:true})
const dir=await mkdtemp(resolve(tmpdir(),'regatta-test-'))
// Build the initial standings exclusively in an isolated test database.
const start=weekOf(Date.now())
const h=fixture(resolve(dir,'accounts.sqlite'),trial?Date.now():start-9*weekMs)
try{
  if(!trial){
    h.at(start-weekMs);h.tick()
    h.at(start);h.tick()
    await h.seed(10)
  }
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
const click=(p,a)=>press(p,a==='rcHall'?button(p,a).first():button(p,a))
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
const heading=(p,s)=>p.getByRole('heading',{name:s,exact:true}).waitFor({timeout:12000})
const shot=async(p,k)=>{
  await click(p,'rcAim-'+k)
  await click(p,'rcShoot')
}
const line=async(p,s)=>{for(const k of s)await shot(p,+k)}
const card=p=>p.locator('button[data-act^=board-]').first()
const match=async(p,s)=>assert.match(await p.locator('#crew').innerText(),s)
const email='week@example.org'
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
    p.useTouch=mobile;p.setDefaultTimeout(12000)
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
  await click(desk,'raceSettings')
  assert(await desk.locator('[name=visible]').isDisabled())
  await desk.locator('[name=enabled]').check()
  await desk.locator('[name=visible]').check()
  await photo(desk,'authorize')
  await send(desk)
  await send(desk)
  await click(desk,'rcHall')
  await photo(desk,'hall')
  await click(desk,'rcLesson-0')
  await photo(desk,'try')
  await click(desk,'rcAim-0')
  await match(desk,/会碎灯/)
  await photo(desk,'spill')
  await click(desk,'rcShoot')
  await heading(desk,'碰碎了')
  await click(desk,'rcLesson')
  await click(desk,'rcAim-2')
  await match(desk,/亮灯/)
  await photo(desk,'direct')
  await click(desk,'rcShoot')
  await heading(desk,'灯亮了！')
  await click(desk,'rcPlay-0')
  await photo(desk,'begin')
  await line(desk,'10')
  console.log('PASS family consent, two lamp choices, start and two accepted actions')
  const phone=await open(320,568)
  await login(phone,email)
  await press(phone,card(phone))
  await send(phone)
  await click(phone,'rcHall')
  await photo(phone,'resume')
  await click(phone,'rcGear-1')
  await match(phone,/金锤还没打完/)
  await click(phone,'rcLive-0')
  await photo(phone,'mobile')
  await shot(phone,2)
  await shot(desk,2)
  await see(desk,'rcHall')
  await match(desk,/另一台已经出手/)
  await photo(phone,'phase')
  await line(phone,'122')
  await photo(phone,'result')
  await heading(phone,'新纪录！')
  const lanes=await phone.locator('.track button').evaluateAll(a=>a.map(b=>b.getBoundingClientRect().top))
  assert.equal(new Set(lanes).size,1)
  await click(phone,'rcStep-0')
  await click(phone,'rcNext')
  await click(phone,'rcFork')
  await heading(phone,'练习 · 金锤')
  await click(phone,'rcHall')
  await click(phone,'rcPlay-1')
  await line(phone,'21220')
  let lost=false
  await phone.route('**/api/v1/race',async r=>{
    if(r.request().postDataJSON().op==='shoot'&&!lost){
      const res=await r.fetch()
      assert(res.ok());lost=true
      return r.abort('internetdisconnected')
    }
    return r.continue()
  })
  await shot(phone,2)
  assert(lost)
  await click(phone,'reload')
  await click(phone,'rcHall')
  await see(phone,'rcChest')
  await photo(phone,'loot')
  await click(phone,'rcChest')
  await photo(phone,'flag')
  await click(phone,'rcEquip')
  await click(phone,'rcChest')
  await click(phone,'rcEquip')
  await photo(phone,'closet')
  assert.equal((await phone.locator('#crew').innerText()).match(/已装上/g).length,2)
  console.log('PASS cross-device handoff, stale action, practice, lost winning reply, two equipped rewards')
  await click(desk,'rcHall')
  await click(desk,'rcBoard')
  await photo(desk,'board')
  if(trial){
    await match(desk,/试航周/)
    assert.equal(await desk.locator('.raceRank').count(),0)
  }else{
    await desk.locator('.raceRank.mine').waitFor()
    await click(desk,'rcTop')
    assert.equal(await desk.locator('.raceRank').count(),11)
    await click(desk,'rcNear')
  }
  await click(desk,'rcHide')
  await click(desk,'rcPrivate')
  assert.equal(await desk.locator('.raceRank.mine').count(),0)
  await click(phone,'rcHall')
  await click(phone,'rcBoard')
  await photo(phone,'private')
  await match(phone,/仅自己可见/)
  await click(phone,'rcHall')
  await click(phone,'rcLast')
  await click(phone,'rcCheck')
  await click(phone,'rcReason-1')
  await match(phone,/复核一致/)
  await click(phone,'rcResult')
  await click(phone,'rcHall')
  await click(phone,'rcAlbum')
  await photo(phone,'album')
  await click(phone,'rcPeak-'+start)
  await click(phone,'rcAlbum')
  if(!trial){
    await click(phone,'rcPast-'+(start-weekMs))
    await click(phone,'rcExample-0')
    await click(phone,'rcPastBack')
    await click(phone,'rcAlbum')
  }
  await click(phone,'rcGear-0')
  await click(phone,'rcPlay-0')
  await line(phone,'120122')
  await photo(phone,'worse')
  await match(phone,/看碎灯那手/)
  await click(phone,'rcBranch-0')
  await heading(phone,'第 2 手分岔')
  await click(phone,'rcBranch-1')
  await photo(phone,'compare')
  await click(phone,'rcFork')
  await line(phone,'02122')
  await match(phone,/练习通关/)
  await click(phone,'rcHall')
  await click(phone,'rcPlay-1')
  if(trial){
    // Corrupt only our disposable test database, leaving a separate game in flight.
    const db=new DatabaseSync(resolve(dir,'accounts.sqlite'))
    const move=db.prepare("SELECT m.* FROM race_move m JOIN race_run r ON m.run=r.id WHERE r.status='won' AND m.step=2 ORDER BY r.ended DESC LIMIT 1").get()
    db.prepare('DELETE FROM race_move WHERE run=? AND step=?').run(move.run,move.step)
    try{
      await click(phone,'rcHall')
      await click(phone,'rcLast')
      await click(phone,'rcCheck')
      await click(phone,'rcReason-2')
      await match(phone,/等待复核/)
      await click(phone,'rcResult')
      await click(phone,'rcHall')
      await match(phone,/周赛复核中/)
      assert.match(await button(phone,'rcFree-1').innerText(),/练一局/)
      await photo(phone,'hold')
      await click(phone,'rcFree-1')
      await heading(phone,'练习 · 双雷')
    }finally{
      db.prepare('INSERT INTO race_move VALUES (?,?,?,?)').run(move.run,move.step,move.aim,move.at)
      db.close()
    }
    await click(phone,'rcHall')
    await click(phone,'rcLive-1')
    await heading(phone,'试航 · 双雷')
    console.log('PASS receipt gap, practice during hold, return to original live match')
  }
  await click(phone,'rcQuit')
  await click(phone,'rcEnd')
  await click(phone,'home')
  await click(phone,'enter')
  await phone.waitForSelector('[data-action=start]')
  for(const a of ['start','adopt-F02','keep-book','hub'])await tap(phone,a)
  await tap(phone,'openRegatta')
  await see(phone,'rcAlbum')
  await click(phone,'rcCloset')
  assert.equal((await phone.locator('#crew').innerText()).match(/已装上/g).length,2)
  assert.deepEqual(problems,[])
  console.log('PASS board, hide, album, review, lower score, abandon, adventure hub, durable wardrobe')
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
