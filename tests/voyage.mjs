import {friendly,exercises} from './hello.ts'
import {inspect} from '../src/domain/reef.ts'
import {launch,page,tap,status,errors,shot} from './browser.mjs'
import assert from 'node:assert/strict'
import bank from '../reference/01-data/demo.json' with {type:'json'}
import {boardRead} from './voyage-state.mjs'

const browser=await launch()
const questions=new Map(bank.items.map(q=>[q.id,q.answer]))
const labels=['星','月','日']
async function play(width,height,mode,touch){
  const ctx=await browser.newContext({hasTouch:touch,isMobile:touch,reducedMotion:touch?'reduce':'no-preference'})
  const p=await page(ctx,width,height)
  p.useTouch=touch
  const pic=async k=>shot(p,'first-'+width+'-'+k)
  const read=()=>boardRead(p,mode)
  const hit=async(id,wait=255)=>{
    try{await tap(p,id,wait)}
    catch(err){await pic('error');console.log(await status(p),id);throw err}
  }
  const reload=async()=>{
    const prev=await read()
    await p.reload()
    await p.waitForSelector('#loading',{state:'hidden',timeout:10000})
    const next=await read()
    assert.equal(prev.rev,next.rev)
    assert.deepEqual(prev.activity,next.activity)
  }
  await pic('0')
  if(mode==='pinyin'){
    await hit('profiles');await hit('mode-pinyin',400)
  }
  await hit('start')
  await pic('1')
  await hit('adopt-F02')
  await pic('map')
  console.log('Start',mode)
  for(let j=1;j<=6;j++){
    await hit((touch?'dest-':'sail-')+'1-'+j)
    await pic('intro'+j)
    await hit('land')
    if(j===1){
      await hit('charge');await hit('hint')
      await hit('pause');await hit('harbor')
      assert.equal((await read()).voyage.suspended,true)
      await reload()
      await hit('resume')
      const first=(await read()).activity.issued
      assert.equal(first.first,'help')
      await hit('option-'+questions.get(first.item),touch?410:1100)
    }
    for(let turns=0;turns<30;turns++){
      const s=await read(),a=s.activity
      assert.equal(a.node,'1-'+j)
      if(a.phase==='won')break
      if(a.roundsDone===0||j===6&&a.roundsDone===1)await pic('battle'+j)
      const r=inspect(a)
      if(r.ready){
        if(j===6){await pic('puzzle-'+r.ready);await reload()}
        await hit('secure-'+r.ready,425)
        continue
      }
      if(r.left){await hit(r.hint,touch?350:700);continue}
      await hit('charge')
      const i=(await read()).activity.issued
      assert.ok(i)
      await hit('option-'+questions.get(i.item),touch?410:1090)
    }
    if(await p.locator('[data-action=invite]:enabled').count()){
      await hit('invite');await friendly(read,hit)
      await hit('option-'+questions.get((await read()).activity.issued.item),touch?410:1090)
    }
    const won=await read()
    assert.equal(won.activity.phase,'won')
    await pic('won'+j)
    if(j===6||j===2)await reload()
    if(j===6&&mode==='island'){
      await p.evaluate(()=>{
        const put=IDBObjectStore.prototype.put
        IDBObjectStore.prototype.put=function(...args){
          IDBObjectStore.prototype.put=put
          throw new DOMException('test','QuotaExceededError')
        }
      })
      await hit('claim')
      assert.equal((await read()).voyage.screen,'fight')
      await hit('retry')
    }else await hit('claim')
    if(j===6)await p.waitForTimeout(touch?160:2110)
    await pic('after'+j)
    const m=await read()
    console.log(mode,j,m.growth.xp,m.growth.shells,m.voyage.screen)
    assert.equal(m.growth.xp,j===6?70:j*10)
    assert.equal(m.growth.shells,j===6?45:j*6)
  }
  assert.equal((await read()).voyage.screen,'finish')
  await reload()
  await hit('crew')
  await pic('crew')
  const port=!(await read()).growth.squad.includes('F03')
  await hit('lead-F03')
  if(port)await hit('replace-F02')
  await hit('evolve-F02');await hit('grow-F02',1050)
  await pic('evolution')
  await hit('crew')
  await hit('practice-F03');for(const key of exercises.F03)await hit('pet-'+key);await hit('evolve-F03');await hit('grow-F03',1000)
  await hit('crew')
  await hit('harbor')
  await hit('shop')
  await hit('tryOn-flag');await hit('buy-flag')
  await hit('tryOn-star');await hit('buy-star')
  await pic('shop')
  await hit('harbor')
  await pic('done')
  await hit('journal')
  await hit('records')
  await pic('records')
  await hit('back')
  await hit('back')
  const s=await read()
  assert.equal(s.growth.shells,0)
  assert.equal(s.growth.families.F02,2)
  assert.equal(s.growth.families.F03,2)
  await hit('dest-1-6')
  await hit('land')
  await pic('replay')
  assert.equal((await read()).activity.active,'F03')
  assert.equal((await read()).activity.rank,3)
  let again=await read()
  for(let move=0;move<32&&again.activity.phase!=='won';move++){
    const a=again.activity
    const r=inspect(a)
    if(r.ready)await hit('secure-'+r.ready,420)
    else if(r.left)await hit(r.hint,touch?350:700)
    else{
      await hit('charge')
      await hit('option-'+questions.get((await read()).activity.issued.item),touch?425:1090)
    }
    again=await read()
  }
  assert.equal(again.activity.phase,'won')
  assert.equal(again.activity.reward,false)
  assert.equal(again.growth.shells,0)
  await hit('claim')
  assert.equal((await read()).voyage.screen,'map')
  await hit('hub')
  await hit('collection')
  await hit('ending')
  await hit('harbor')
  await hit('pause')
  await hit('profiles')
  await hit('mode-'+(mode==='island'?'pinyin':'island'),450)
  await hit('profiles')
  await hit('mode-'+mode,450)
  const back=await read()
  assert.equal(back.voyage.screen,'map')
  assert.deepEqual(back.growth,again.growth)
  await ctx.close()
}
try{
  const runs=await Promise.allSettled(process.env.NARROW?[play(320,568,'island',true)]:[play(1280,800,'island',false),play(390,844,'pinyin',true)])
  for(const r of runs)if(r.status==='rejected')console.error(r.reason)
  assert.equal(runs.every(r=>r.status==='fulfilled'),true)
  assert.deepEqual(errors,[])
  console.log('PASS 六站桌面数学与移动拼音通关、接续、领奖、进化、装饰和重访')
}finally{await browser.close()}
