// Run against a throwaway local account service. No credentials or saves from real players.
import assert from 'node:assert/strict'
import {randomBytes} from 'node:crypto'
import {mkdir,readFile} from 'node:fs/promises'
import {launch,tap} from './browser.mjs'
const url=process.env.PLAY_URL||'http://127.0.0.1:19813/game/'
assert.equal(new URL(url).hostname,'127.0.0.1')
const root='artifacts/v09913/entry/'
await mkdir(root,{recursive:true})
const browser=await launch(),errors=[]
const account='小船'+randomBytes(6).toString('hex')
const password='Tides on a distant shore 873'
const requests=[]
const screen=(p,id)=>p.locator('#crew:not(.busy)[data-screen="'+id+'"]').waitFor()
const control=(p,key)=>p.locator('[data-action="'+key+'"]:enabled')
const act=async(p,key)=>{
  const b=p.locator('#crew:not(.busy) [data-act="'+key+'"]')
  await b.click()
}
const frame=async(p,id)=>{await control(p,id).first().waitFor();await p.waitForTimeout(240)}
const snap=async(p,name)=>{
  await p.waitForTimeout(420)
  await p.screenshot({path:root+name+'.png'})
}
const synced=p=>p.locator('#tideflash[data-state=synced]').waitFor({state:'attached'})
const open=async(mobile=true)=>{
  const context=await browser.newContext({hasTouch:mobile,isMobile:mobile,reducedMotion:'reduce',
    viewport:mobile?{width:390,height:844}:{width:1366,height:768}})
  const p=await context.newPage()
  p.setDefaultTimeout(26000)
  p.on('pageerror',e=>errors.push(e.message))
  p.on('request',r=>{if(r.url().includes('/api/v1/'))requests.push(r.requestedOp??r.postDataJSON()?.op)})
  p.useTouch=mobile
  p.manualPlot=true
  await p.goto(url)
  await screen(p,'welcome')
  return p
}
const fill=(p,name,value)=>p.locator('input[name="'+name+'"]').fill(value)
const submit=p=>p.locator('button[type=submit]').click()
const size=async(p,width,height)=>{await p.setViewportSize({width,height});await p.waitForTimeout(360)}
const enroll=async p=>{
  await frame(p,'adopt-F02')
  await tap(p,'adopt-F02')
  await tap(p,'keep-book')
  await tap(p,'plot-exit')
  await frame(p,'sail-1-1')
}
const local=async p=>p.evaluate(async()=>({
  stores:(await indexedDB.databases()).map(x=>x.name).filter(x=>x.includes('mist-harbor')),
  keys:[...Object.keys(localStorage),...Object.keys(sessionStorage)].filter(k=>/harbor|mist-(crew|sail|pass|ship|return)/.test(k))
}))
async function login(p,create){
  await act(p,'login')
  if(create)await act(p,'register')
  await fill(p,'email',account)
  await fill(p,create?'newPass':'password',password)
  if(create){
    await snap(p,'05-signup')
    await p.locator('input[name=remember]').check()
  }
  await submit(p)
  await screen(p,'lobby')
}
let p
try{
  p=await open()
  await snap(p,'01-home')
  await size(p,667,320);await snap(p,'02-home-wide')
  await size(p,320,568)
  assert.equal(await p.locator('#crew button').count(),2)
  await act(p,'guest')
  await frame(p,'adopt-F02')
  assert.equal(await control(p,'start').count(),0)
  await enroll(p)
  await snap(p,'03-map')
  assert.deepEqual(await p.locator('#targets button:enabled').evaluateAll(bs=>bs.map(b=>b.dataset.action).sort()),['crew','dest-1-1','pause','sail-1-1'])
  await tap(p,'pause')
  await snap(p,'04-menu')
  await tap(p,'settingsMenu')
  await tap(p,'sound')
  await tap(p,'motion')
  await tap(p,'close')
  await tap(p,'newLap');await tap(p,'back')
  await size(p,667,320)
  await snap(p,'04-menu-wide')
  await tap(p,'newLap');await snap(p,'04-restart')
  await tap(p,'startLap')
  await frame(p,'adopt-F01')
  await tap(p,'adopt-F01');await frame(p,'sail-1-1');await tap(p,'pause');await tap(p,'account');await tap(p,'back');await tap(p,'account');await tap(p,'leaveNow')
  await screen(p,'welcome')
  await act(p,'guest');await enroll(p)
  await p.reload();await screen(p,'welcome')
  assert.deepEqual(await local(p),{keys:[],stores:[]})
  assert.ok(!requests.some(x=>['list','push','sync','open','add','branch'].includes(x)))
  console.log('PASS trial, no storage, exit, reload, reset, 320px and landscape')
  await size(p,390,844)
  await login(p,true)
  await snap(p,'06-registered')
  const card=p.waitForEvent('download')
  await act(p,'saveCard');const rescue=await card
  await act(p,'seaStart')
  await enroll(p)
  await synced(p)
  await p.context().setOffline(true)
  await p.waitForTimeout(600)
  p.manualPlot=false
  await tap(p,'sail-1-1')
  if(await control(p,'land').count())await tap(p,'land')
  await frame(p,'charge')
  await p.locator('#tideflash[data-state=local]').waitFor({state:'attached'})
  await p.context().setOffline(false)
  await synced(p)
  console.log('PASS registered, automatic cloud save, offline play and reconnect')
  await tap(p,'pause');await tap(p,'newLap')
  await frame(p,'startLap')
  await snap(p,'07-in-place')
  await tap(p,'back');await tap(p,'continueGame')
  await frame(p,'charge')
  await tap(p,'pause');await tap(p,'account')
  await screen(p,'lobby')
  await snap(p,'08-continue')
  await size(p,667,320);await snap(p,'08-continue-wide')
  await size(p,390,844)
  await act(p,'seaNew');await snap(p,'07-confirm');await act(p,'seaBranch')
  await frame(p,'adopt-F02');await synced(p)
  await tap(p,'pause');await tap(p,'account')
  await screen(p,'lobby')
  await act(p,'seaMap')
  await snap(p,'09-shelf')
  assert.equal(await p.locator('#crew [data-act^=seaRow]').count(),2)
  await act(p,'seaRow-1');await act(p,'seaPlay-1')
  await frame(p,'charge')
  await tap(p,'pause');await tap(p,'account')
  await screen(p,'lobby')
  const old=p
  p=await open(false);await login(p,false)
  await snap(p,'10-device')
  await act(p,'seaPlay-1')
  await frame(p,'charge');await synced(p)
  console.log('PASS cancel, branch, return, second browser resumed original 1-1')
  const paper=async n=>{
    await tap(p,'charge');await p.waitForTimeout(600)
    await tap(p,'mark-'+n);await synced(p)
    return p.evaluate(()=>Object.keys(localStorage).filter(k=>k.includes('/scratch/')).map(k=>[k,JSON.parse(localStorage[k]).marks]))
  }
  const a=await paper(0)
  assert.equal(a.length,1);assert.deepEqual(a[0][1],[0])
  await tap(p,'pause');await tap(p,'newLap');await tap(p,'startLap')
  await frame(p,'adopt-F02');await tap(p,'adopt-F02')
  await frame(p,'sail-1-1') // The confirmed book is inherited.
  p.manualPlot=false
  await tap(p,'sail-1-1')
  if(await control(p,'land').count())await tap(p,'land')
  await frame(p,'charge')
  const b=await paper(1)
  assert.equal(b.length,2)
  assert.deepEqual(new Map(b).get(a[0][0]),[0])
  assert.deepEqual(b.map(pair=>pair[1]).sort(),[[0],[1]])
  console.log('PASS separate local answer drafts on two cloud saves for the same player')
  await old.close()
  await tap(p,'pause');await tap(p,'account');await screen(p,'lobby')
  await act(p,'login');await fill(p,'email',account);await fill(p,'password',password);await submit(p)
  await screen(p,'ships')
  await act(p,'new');await fill(p,'shipname','蓝船');await submit(p)
  await screen(p,'ships')
  assert.equal(await p.locator('#crew [data-act^=board-]').count(),2)
  await act(p,'leave');await act(p,'logout');await screen(p,'welcome')
  await act(p,'login');await fill(p,'email',account);await fill(p,'password',password);await submit(p)
  await screen(p,'ships')
  console.log('PASS family management, logout, multi-player choice')
  await act(p,'leave');await act(p,'logout');await screen(p,'welcome')
  await act(p,'login');await act(p,'recover')
  const fresh=password+' again'
  await fill(p,'email',account)
  await p.locator('#rescue').setInputFiles({name:'rescue.json',mimeType:'application/json',
    buffer:await readFile(await rescue.path())})
  await fill(p,'newPass',fresh);await fill(p,'repeat',fresh)
  const next=p.waitForEvent('download')
  await act(p,'download')
  const replaced=await next
  await p.locator('[name=safe]').check()
  await submit(p);await screen(p,'login')
  await fill(p,'email',account);await fill(p,'password',fresh);await submit(p)
  await screen(p,'ships')
  assert.equal(await p.locator('#crew [data-act^=board-]').count(),2)
  await rescue.delete();await replaced.delete()
  console.log('PASS recovery file, new password and both player records')
  assert.deepEqual(errors,[])
}catch(e){
  if(p){
    console.error('UI',await p.locator('button:visible').evaluateAll(bs=>bs.map(b=>b.dataset.action||b.dataset.act||b.textContent).slice(0,16)).catch(()=>[]),errors)
    await snap(p,'error').catch(()=>{})
  }
  throw e
}finally{await browser.close()}
