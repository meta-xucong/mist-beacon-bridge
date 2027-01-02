// Reuse the new-save campaign's actual two-chapter progress through the public import UI.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {mkdir} from 'node:fs/promises'
import {randomBytes} from 'node:crypto'
import {installLibrary} from '../src/domain/content.ts'
import {edition} from '../scripts/edition.mjs'
import {expand} from '../src/domain/compact.ts'
import {archive} from '../src/platform/archive.ts'
import {launch,tap} from './browser.mjs'
const site=process.env.PLAY_URL||'http://127.0.0.1:19816/game/'
assert.equal(new URL(site).hostname,'127.0.0.1')
const dir='artifacts/v09913/branches/'
await mkdir(dir,{recursive:true})
installLibrary(expand(edition(readFileSync('雾海灯塔队.html','utf8')).bank))
const source=JSON.parse(readFileSync('artifacts/v09913/touch/harbor-save.json','utf8'))
assert.equal(source.growth.clears.length,24)
const data=Buffer.from(archive(source))
const browser=await launch()
const p=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,reducedMotion:'reduce'})
p.useTouch=true
p.setDefaultTimeout(24000)
const errors=[],ops=[]
p.on('pageerror',e=>errors.push(e.message))
p.on('request',r=>{if(r.url().endsWith('/cloud'))ops.push(r.postDataJSON().op)})
const go=k=>p.locator('#crew:not(.busy) [data-act="'+k+'"]').first().click()
const visible=k=>p.locator('[data-action="'+k+'"]:enabled').first().waitFor()
const snap=async name=>{await p.waitForTimeout(350);await p.screenshot({path:dir+name+'.png'})}
const hit=async(...items)=>{for(const id of items)await tap(p,id,310)}
const toHome=async()=>{await hit('pause','account');await p.locator('#crew:not(.busy) [data-act=seaNew]').waitFor()}
try{
  await p.goto(site)
  await go('login');await go('register')
  await p.locator('[name=email]').fill('航海'+randomBytes(5).toString('hex'))
  await p.locator('[name=newPass]').fill('Twelve sails at dawn 639')
  await p.locator('button[type=submit]').click()
  await go('seaMap')
  assert.equal(await p.locator('[data-act=seaOld],[data-act=seaGuest]').count(),0)
  const choose=p.waitForEvent('filechooser')
  await go('seaFile')
  await (await choose).setFiles({name:'voyage.json',mimeType:'application/json',buffer:data})
  await go('seaImport')
  await visible('crew')
  await snap('01-return')
  await hit('crew','go-book','close','harbor')
  await hit('pause','hub');await snap('02-more')
  await hit('collection');await snap('03-collection')
  await hit('shop','harbor','pause','hub','arcade','games-2')
  await visible('practiceRoom')
  await snap('04-games')
  await hit('practiceRoom')
  await go('home')
  await go('seaPlay-0')
  await visible('crew')
  console.log('PASS old progress by file, partner book, collection, equipment, puzzle practice and return')
  for(let i=1;i<5;i++){
    await hit('pause','newLap')
    if(i===1){
      await snap('05-restart')
      await hit('back','continueGame')
      await visible('crew')
      assert.ok(!ops.includes('branch'))
      await hit('pause','newLap')
    }
    await hit('startLap')
    await visible('adopt-F01')
    await p.locator('#tideflash[data-state=synced]').waitFor({state:'attached'})
  }
  assert.equal(ops.filter(k=>k==='branch').length,4)
  await hit('pause','newLap','startLap')
  await visible('account')
  await snap('06-full')
  await hit('back','continueGame');await visible('adopt-F02')
  await toHome();await go('seaNew')
  await p.locator('[data-screen=full]').waitFor();await snap('07-full-lobby')
  const writes=()=>ops.filter(x=>['branch','open','push','restore','add'].includes(x)).length
  const before=writes()
  await go('tryFull')
  await visible('adopt-F01')
  await hit('adopt-F01','pause','account','leaveNow')
  await go('seaMap')
  await p.locator('[data-act=seaRow-4]').waitFor({state:'visible'})
  assert.equal(writes(),before)
  assert.equal(await p.locator('[data-act^=seaRow]').count(),5)
  await snap('08-slots')
  await go('seaRow-4')
  const download=p.waitForEvent('download')
  await go('seaExport')
  const file=JSON.parse(readFileSync(await (await download).path(),'utf8'))
  const original=JSON.parse(file.save.body)
  assert.deepEqual(original.growth,source.growth)
  assert.deepEqual(original.study,source.study)
  assert.deepEqual(original.voyage,source.voyage)
  assert.deepEqual(errors,[])
  console.log('PASS untouched cancel, four fresh branches, full in-game and home, no-write trial and original 24/24')
}catch(e){
  await snap('error').catch(()=>{})
  console.error(errors,await p.locator('button:visible').evaluateAll(bs=>bs.map(b=>b.dataset.act||b.dataset.action).slice(0,20)))
  throw e
}finally{await browser.close()}
