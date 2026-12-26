import {spawn} from 'node:child_process'
import {once} from 'node:events'
import assert from 'node:assert/strict'
import {allQuestions,lands} from '../src/domain/content.ts'
const port=process.env.TEST_WEEK_PORT||'48174'
process.env.PLAY_URL='http://127.0.0.1:'+port+'/'
const {launch,page,tap,errors,shot}=await import('./browser.mjs')
const full=process.argv.includes('--full')
const server=spawn(process.execPath,[process.env.TEST_WEEK_SCRIPT||'scripts/serve.mjs',...full?['--full']:[]],{env:{...process.env,PORT:port,WEEK_DB:':memory:'},windowsHide:true})
let b
try{
  await Promise.race([once(server.stdout,'data'),once(server,'exit').then(()=>{throw Error('test server exited')})])
  const api=process.env.PLAY_URL+'api/week'
  assert.equal((await fetch(api,{method:'POST',headers:{'Content-Type':'application/json',Origin:'https://unrelated.example'},body:'{}'})).status,403)
  const post=(route,data)=>fetch(process.env.PLAY_URL+'api/'+route,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)})
  const {token,view:client}=await (await post('week',{op:'open'})).json()
  const wager=await (await post('week',{op:'start',token})).json()
  const {code}=await (await post('boat',{op:'issue',token})).json()
  assert.ok(code)
  const next=await (await post('boat',{op:'restore',code})).json()
  assert.ok(next.token&&next.token!==token)
  assert.equal((await post('boat',{op:'restore',code})).status,401)
  assert.equal((await post('week',{op:'open',token})).status,401)
  const resumed=await (await post('week',{op:'open',token:next.token})).json()
  assert.equal(resumed.view.alias,client.alias)
  assert.deepEqual(resumed.view.match,wager.view.match)
  assert.equal((await (await post('boat',{op:'forget',token:next.token})).json()).erased,true)
  assert.equal((await post('week',{op:'open',token:next.token})).status,401)
  console.log('PASS 隔离 HTTP 船号轮换、断点恢复、重放拒绝与主动删除')
  b=await launch()
  async function visit(){
    const ctx=await b.newContext({reducedMotion:'reduce'})
    const p=await page(ctx,390,844)
    let net=0,v
    p.on('response',async r=>{if(r.url()===api&&r.status()===200){net++;v=(await r.json()).view}})
    const hit=id=>tap(p,id,300)
    const connect=async()=>{await hit('hub');await hit('go-weekInfo');await hit('net-open')}
    await hit('start');await hit('adopt-F01')
    if(full)await hit('keep-book')
    assert.equal(net,0)
    await connect()
    assert.ok(v.alias)
    return {p,ctx,hit,connect,view:()=>v}
  }
  const a=await visit(),other=await visit()
  assert.notEqual(a.view().alias,other.view().alias)
  await a.hit('net-start');await a.hit('move-light')
  const pending=a.view().match
  await a.ctx.setOffline(true)
  await a.hit('move-A')
  await a.ctx.setOffline(false)
  await a.hit('net-open');await a.hit('net-start')
  assert.deepEqual(a.view().match,pending)
  await a.p.reload();await a.p.waitForSelector('#loading',{state:'hidden'})
  await a.connect();await a.hit('net-start')
  assert.deepEqual(a.view().match,pending)
  const compare=process.argv.includes('--v030')
  for(const [index,player] of (compare?[a,a,other]:[a,other]).entries()){
    if(index)await player.hit('net-start')
    if(compare)assert.equal(player.view().match.prior,index===1?a.view().best:0)
    for(let i=0;i<45;i++){
      const m=player.view().match
      if(m.phase==='win')break
      const key=m.phase==='rope'?lands[0].order[m.rope]:m.phase==='ask'?allQuestions.find(q=>q.prompt===m.prompt).answer:
        m.incoming>=8&&m.fog>15?'guard':m.energy===2?'burst':'light'
      await player.hit('move-'+key)
    }
    assert.equal(player.view().match.phase,'win')
    await player.hit('net-open')
    if(compare){
      assert.equal(player.view().match.score,player.view().best)
      await player.p.screenshot({path:'artifacts/v030/weekly-'+index+'.png'})
    }
  }
  assert.equal(other.view().rows.length,2)
  if(!compare)await shot(other.p,'weekly-board')
  assert.deepEqual(errors,[])
  console.log('PASS 两个独立浏览器档案、断网、重新加载、服务端排名',other.view().rows)
}finally{await b?.close();server.kill()}
