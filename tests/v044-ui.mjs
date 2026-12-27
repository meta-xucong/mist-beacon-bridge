import {spawn} from 'node:child_process'
import assert from 'node:assert/strict'
import {once} from 'node:events'
import {resolve} from 'node:path'
import {mkdirSync} from 'node:fs'
import {boardRead} from './voyage-state.mjs'
import {perfect} from './v043-route.mjs'
import {chartFor,targets} from '../src/domain/festival.ts'
import {round} from '../src/domain/cup.ts'

const dir='artifacts/v044/'+(process.argv.includes('--full')?'package':'duel')
mkdirSync(dir,{recursive:true})
const full=process.argv.includes('--full')
const server=spawn(process.execPath,[resolve(process.env.TEST_CUP_SCRIPT||'scripts/serve.mjs'),...full?['--full']:[],'--lan=127.0.0.1'],
  {windowsHide:true,env:{...process.env,PERSONAL:'1',PORT:'0',WEEK_DB:':memory:'}})
const browsers=[]
server.stderr.on('data',d=>console.log(String(d).trim()))
try{
  const ready=await Promise.race([once(server.stdout,'data',{signal:AbortSignal.timeout(20000)}),once(server,'exit').then(()=>{throw Error('no server')})])
  const url=process.env.PLAY_URL=String(ready[0]).split(/\s/)[0],api=url+'api/cup'
  assert.ok(url.startsWith('http://127.0.0.1:'))
  const {launch,page,tap,errors}=await import('./browser.mjs')
  const broken=[]
  const post=(s,origin=url.slice(0,-1))=>fetch(api,{method:'POST',headers:{origin,'content-type':'application/json'},body:s})
  assert.equal((await post('{}','https://unrelated.example')).status,403)
  assert.equal((await post('x'.repeat(1030))).status,413)
  assert.equal((await fetch(url+'api/week',{method:'POST'})).status,404)
  async function visit(w,h){
    const browser=await launch()
    browsers.push(browser)
    const ctx=await browser.newContext({hasTouch:w<400,isMobile:w<400,reducedMotion:w<400?'reduce':'no-preference'})
    const before=[],requests=[]
    let board,lose='none'
    ctx.on('request',r=>{if(r.url().includes('/api/'))before.push(r.url())})
    const p=await page(ctx,w,h)
    p.useTouch=w<400
    assert.match(await p.title(),/0\.44\.0/)
    const main=()=>boardRead(p,'personal-v1/island')
    const button=id=>p.locator('[data-action="'+id+'"]:enabled')
    const snap=async n=>{
      await p.screenshot({path:dir+'/'+w+'-'+n+'.png',scale:'css'})
      const hit=await p.locator('button[data-action]:enabled').evaluateAll(items=>items.map(i=>[i.dataset.action,i.getBoundingClientRect().toJSON()]))
      for(const [a,r] of hit){
        assert.ok(r.x>=-1&&r.y>=-1&&r.right<=w+1&&r.bottom<=h+1&&r.height>=43&&r.width>=43,n+' '+a)
        for(const [b,q] of hit)if(a!==b)assert.ok(Math.min(r.bottom,q.bottom)-Math.max(r.y,q.y)<1||
          Math.min(r.right,q.right)-Math.max(r.x,q.x)<1,n+' '+a+' overlaps '+b)
      }
    }
    const go=async(...ids)=>{
      for(const id of ids)try{
        await tap(p,id,250)
        await p.locator('button[data-action]:enabled').first().waitFor({timeout:6500})
      }catch(e){
        console.error('at',w,id,await p.locator('button').evaluateAll(ls=>ls.map(i=>i.dataset.action)))
        await p.screenshot({path:dir+'/'+w+'-error.png'})
        throw e
      }
    }
    await p.route(api,async route=>{
      const data=route.request().postDataJSON()
      requests.push(data.op)
      if(Object.keys(data).some(k=>!['rule','room','op','id','rev','day','step','lane','weapon','token'].includes(k)))broken.push('payload')
      if(lose==='before'){lose='none';return route.abort('failed')}
      const response=await route.fetch()
      if(lose==='after'){lose='none';return route.abort('failed')}
      const reply=await response.json()
      if(reply.board)board=reply.board
      await route.fulfill({response})
    })
    const reload=async()=>{
      const n=requests.length
      await p.reload()
      await p.waitForSelector('#loading',{state:'hidden'})
      await p.waitForTimeout(300)
      assert.equal(requests.length,n)
      await go('hub','cupDoor')
      assert.equal(requests.length,n)
    }
    await go('start','adopt-F02','keep-book','hub')
    await snap('hub')
    await go('cupDoor')
    await snap('invite')
    const original=await main()
    await go('back','cupDoor')
    assert.equal(before.length,0)
    await go('cupJoin')
    assert.deepEqual(requests,['join'])
    assert.ok(board?.me.alias)
    await snap('empty')
    async function shot(lane,loss){
      const n=requests.length,k=board.run.line.length
      const id='aimHeat-'+k+'-'+lane
      await go(id)
      assert.equal(n,requests.length)
      if(k===0)await snap('aim-'+board.run.weapon)
      lose=loss||'none'
      await go(k%2?id:'fireHeat-'+k)
      if(!loss)assert.equal(board.run.line.length,k+1)
    }
    async function finish(line){
      while(board.run.line.length<line.length)await shot(line[board.run.line.length])
      assert.equal(board.run.line,line)
    }
    async function unchanged(){
      const s=await main()
      assert.equal(s.rev,original.rev)
      assert.deepEqual(s.voyage,original.voyage)
      assert.deepEqual(s.growth,original.growth)
      assert.deepEqual(s.study,original.study)
      assert.ok(before.every(r=>r===api))
    }
    return {p,ctx,go,reload,snap,shot,finish,unchanged,button,view:()=>board,interrupt:x=>{lose=x}}
  }
  const [a,b]=await Promise.all([visit(320,568),visit(1366,768)])
  assert.notEqual(a.view().me.alias,b.view().me.alias)
  assert.equal(a.view().day,b.view().day)
  const chart=chartFor(a.view().day),hammer=perfect(chart,0),bolt=perfect(chart,1)
  console.log('PASS no traffic before joining, no legacy week endpoint, distinct boats',a.view().me.alias,b.view().me.alias,chart+1)
  await a.go('cupStart-0')
  const first=a.view().run
  await a.shot(hammer[0],'before')
  await a.snap('offline')
  await a.go('cupRead')
  assert.deepEqual(a.view().run,first)
  await a.shot(hammer[0],'after')
  await a.go('cupRead')
  assert.equal(a.view().run.line,hammer[0])
  await a.go('back','back')
  await a.reload()
  await a.go('cupRead','cupResume')
  assert.equal(a.view().run.id,first.id)
  assert.equal(a.view().run.line,hammer[0])
  await a.finish(hammer.slice(0,5))
  await a.shot(hammer[5],'after')
  await a.go('cupRead')
  await a.snap('first')
  assert.deepEqual(a.view().me.stars,[3,0])
  await a.go('back')
  console.log('PASS disconnect before and after commit, reload and final receipt recovery')
  await b.go('cupStart-1')
  await b.finish(bolt)
  await b.go('back','cupRead')
  assert.deepEqual(b.view().rows.map(r=>r.rank),[1,1])
  await b.snap('tie')
  await a.go('cupRead','cupStart-1')
  await a.finish(bolt)
  await a.go('back')
  await a.snap('both')
  await b.go('cupRead')
  await b.snap('behind')
  assert.deepEqual(b.view().rows.map(r=>r.rank),[1,2])
  assert.equal(b.view().me.rank,2)
  assert.deepEqual(a.view().me.stars,[3,3])
  await b.go('cupStart-0')
  const r=b.view().run
  await b.shot(targets(round(b.view().day,r)).hot)
  await b.go('back','cupStop','back','back','cupStop','cupDrop')
  assert.ok(!b.view().run)
  assert.deepEqual(b.view().me.stars,[0,3])
  console.log('PASS two weapons, tie then lead, resume and drop preserve the other win')
  await a.go('cupLeave','back','cupLeave')
  await a.snap('erase')
  a.interrupt('before')
  await a.go('cupForget')
  await a.snap('pending')
  await b.go('cupRead')
  assert.equal(b.view().rows.length,2)
  await a.reload()
  assert.equal(await a.button('cupJoin').count(),0)
  a.interrupt('after')
  await a.go('cupForget')
  await b.go('cupRead')
  assert.equal(b.view().rows.length,1)
  assert.equal(b.view().me.rank,1)
  await a.go('cupForget')
  await a.snap('gone')
  const previous=a.view().me.alias
  await a.go('back','cupDoor','cupJoin')
  assert.notEqual(previous,a.view().me.alias)
  assert.equal(a.view().me.rank,0)
  await b.snap('remaining')
  const room=await a.p.locator('meta[name="mist-cup"]').getAttribute('content')
  const call=async body=>{
    const res=await post(JSON.stringify({...body,rule:'tides-44',room}))
    assert.equal(res.status,200)
    return res.json()
  }
  for(let k=0;k<4;k++){
    const {token,board}=await call({op:'join'})
    let v=(await call({op:'start',weapon:0,rev:0,token,day:board.day})).board
    for(const j of hammer)v=(await call({op:'shot',token,id:v.run.id,step:v.run.line.length,day:v.day,rev:v.rev,lane:Number(j)})).board
  }
  await a.go('cupRead')
  await a.snap('page1')
  await a.go('cupNext');await a.snap('page2');await a.go('cupPrev')
  assert.equal(a.view().rows.length,5)
  console.log('PASS pages and personal row with no win yet')
  await a.unchanged();await b.unchanged()
  assert.deepEqual(errors,[])
  assert.deepEqual(broken,[])
  console.log('PASS confirmed withdrawal, pending through reload, lost acknowledgement, no main game mutations')
}finally{
  await Promise.all(browsers.map(b=>b.close()))
  server.kill()
}
