import {greet} from './hello.ts'
// Exercise real browser controls from isolated saves built by the game rules. No profile from the user's browser is opened.
import fs from 'node:fs'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
import {launch,shot,tap,status} from './browser.mjs'
import {boardRead} from './voyage-state.mjs'
import {installLibrary,campaign,question} from '../src/domain/content.ts'
import {initial,command} from '../src/domain/model.ts'
import {apply} from '../src/domain/game.ts'
import {present} from '../src/ui/model.ts'
import {pack,today} from '../src/platform/save.ts'

installLibrary(JSON.parse(fs.readFileSync('.local-bank/bank.json','utf8')))
const old=resolve('.local-bank/base08/雾海灯塔队-个人题库.html')
const latest=resolve('dist/雾海灯塔队-个人题库.html')
const key='personal-v1/island',files=new Map()
let s=initial('island',today())
const act=(k,args={})=>{
  const r=apply(s,command(s,k,args))
  assert.ok(r.ok,k+' '+r.reason)
  s=r.state
}
const save=k=>{
  const prev=structuredClone(s)
  if(prev.voyage.last)prev.voyage.last.ruleVersion=prev.voyage.last.ruleVersion.replace('0.10.0','0.8.0')
  files.set(k,{current:pack(prev),owner:'isolated',epoch:prev.writerEpoch})
}
act('start');act('adopt',{family:'F02'})
act('settings',{key:'chooseBook',point:'math_2a_rjb',option:'keep'})
for(const [n,d] of campaign.entries()){
  if(n&&n%6===0)act('travel',{area:n/6})
  if(n%6===0)save('map-'+n/6)
  act('sail',{node:d.node});act('land')
  for(let j=0;j<35;j++){
    const m=present(s)
    if(m.phase==='won')break
    if(m.reef){
      if(m.reef.ready)act('secure',{key:m.reef.ready})
      else if(m.reef.left)act('attack',{skill:m.reef.hint})
      else {act('charge');act('pick',{option:question(s.activity.issued.item).answer})}
      continue
    }
    if(m.lighting){
      if(m.area===1&&m.sea?.available){act('signal',{key:'carry'});continue}
      if(!m.knots)save('lock-'+m.area)
      act('knot',{key:m.land.order[m.knots]})
      continue
    }
    if(m.partner){
      if(!files.has('swap'))save('swap')
      act('switch',{family:m.partner.id});continue
    }
    if(m.area&&m.boss&&m.suggestion==='burst'&&m.burst.tech)save('burst-'+m.area)
    if(m.suggestion==='invite')greet(()=>s,act)
    else act('attack',{skill:m.suggestion})
    if(!s.activity.issued){assert.ok(s.activity.turns.at(-1).echo||s.activity.joined);continue}
    if(s.activity.issued&&question(s.activity.issued.item).ref?.aid?.startsWith('@ruler'))save('measure')
    act('pick',{option:question(s.activity.issued.item).answer})
  }
  act('claim')
}
save('complete')
const browser=await launch(),errors=[]
const dir='ux-v09/'
fs.mkdirSync('artifacts/'+dir,{recursive:true})
try{
  const ctx=await browser.newContext({hasTouch:true,isMobile:true,viewport:{width:390,height:844}})
  const p=await ctx.newPage()
  p.useTouch=true
  p.on('pageerror',e=>errors.push(e.message))
  const read=(k=key)=>boardRead(p,k)
  const hit=async id=>tap(p,id,330)
  const pic=label=>shot(p,dir+label)
  const url='http://isles.test/'
  await p.route('**/*',r=>{
    const path=new URL(r.request().url()).pathname
    if(path==='/seed')return r.fulfill({contentType:'text/html',body:'<title>Local fixture</title>'})
    return r.fulfill({path:path==='/08'?old:latest,contentType:'text/html; charset=utf-8'})
  })
  const ready=async path=>{
    await p.goto(url+path);await p.waitForSelector('#loading',{state:'hidden'});await p.waitForTimeout(310)
  }
  async function load(id,legacy=false){
    assert.ok(files.has(id),id)
    await p.goto(url+'seed')
    await p.evaluate(async ([key,data])=>{
      localStorage.setItem('harbor-muted','1')
      localStorage.setItem('harbor-reduced','1')
      const db=await new Promise((ok,no)=>{
        const req=indexedDB.open('mist-harbor-demo-v1',1)
        req.onupgradeneeded=()=>req.result.createObjectStore('bridge')
        req.onsuccess=()=>ok(req.result);req.onerror=no
      })
      const tx=db.transaction('bridge','readwrite')
      tx.objectStore('bridge').put(data,key)
      await new Promise((ok,no)=>{tx.oncomplete=ok;tx.onabort=no})
      db.close()
    },[key,files.get(id)])
    if(legacy&&fs.existsSync(old)){
      await ready('08')
      assert.match(await p.title(),/0\.8/)
      if(id==='lock-3')await pic('before')
    }
    await ready('09')
    assert.match(await p.title(),/0\.14/)
    assert.deepEqual((await read()).growth,JSON.parse(files.get(id).current.body).growth)
  }
  console.log('Chrome',browser.version(),'0.8 runtime',fs.existsSync(old))
  for(const id of ['map-1','map-2','map-3','swap','burst-2','burst-3','measure']){
    if(id==='measure'&&!files.has(id))continue
    await load(id);await pic(id)
    if(id==='swap'){
      const m=present(await read())
      await hit('swap-'+m.partner.id)
      const a=(await read()).activity
      assert.equal(a.active,m.partner.id);assert.equal(a.roundsDone,m.round-1)
      await pic('swapped')
    }
  }
  for(let i=1;i<=3;i++){
    await load('lock-'+i,true)
    const m=present(await read())
    assert.ok(m.lighting)
    assert.match(await status(p),new RegExp(m.land.puzzle))
    await pic('lock-'+i)
    await p.setViewportSize({width:320,height:530});await p.waitForTimeout(220)
    await hit('knot-'+m.land.order[1]);await pic('miss-'+i)
    await hit('showPath');await hit('showPath')
    assert.equal((await read()).rev,JSON.parse(files.get('lock-'+i).current.body).rev)
    await hit('knot-'+m.land.order[0])
    await ready('09')
    assert.equal((await read()).activity.knots,1)
    await hit('pause');await hit('harbor');await hit('flagResume')
    for(const [j,k] of m.land.order.entries()){
      if(!j)continue
      await pic('lock-'+i+'-'+j)
      await hit('knot-'+k)
      assert.equal((await read()).activity.knots,j+1)
    }
    assert.equal((await read()).activity.roundsDone,m.round-1)
    await p.setViewportSize({width:390,height:844})
  }
  await load('complete',true)
  await pic('finish')
  const original=await read()
  await hit('harbor');await pic('map-finished');await hit('newLap');await hit('startLap')
  await hit('adopt-F01')
  const lap=await read(key+'/lap-2')
  assert.equal(lap.voyage.school.library,'math_2a_rjb')
  assert.equal(lap.growth.xp,0)
  await hit('sail-1-1');await hit('land');await hit('charge')
  const issued=(await read(key+'/lap-2')).activity.issued
  await hit('pause');await hit('prevLap')
  assert.deepEqual((await read()).study,original.study)
  await hit('newLap')
  assert.deepEqual((await read(key+'/lap-2')).activity.issued,issued)
  assert.deepEqual(errors,[])
  console.log('PASS 旧版三岛机关，320 触控纠错、复播、续战、换人、重玩与跨轮锁题')
}finally{await browser.close()}
