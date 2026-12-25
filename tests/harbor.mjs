import {launch,tap,shot,errors} from './browser.mjs'
import {boardRead} from './voyage-state.mjs'
import {question} from '../src/domain/content.ts'
import assert from 'node:assert/strict'
import {resolve} from 'node:path'
const b=await launch()
try{
  const p=await b.newPage({viewport:{width:320,height:568},hasTouch:true,reducedMotion:'reduce'})
  p.useTouch=true
  p.on('pageerror',e=>errors.push(e.message))
  await p.route('http://harbor.test/**',r=>r.fulfill({path:resolve(r.request().url().endsWith('old')?'dist/苔桥港-v0.2.0.html':'dist/雾海灯塔队.html'),contentType:'text/html;charset=utf-8'}))
  const ready=()=>p.waitForSelector('#loading',{state:'hidden',timeout:15000})
  const read=()=>boardRead(p,'island')
  const hit=async id=>{
    await tap(p,id,345)
    const elements=await p.locator('button').evaluateAll(bs=>bs.map(b=>{const r=b.getBoundingClientRect();return [b.dataset.action,r.left,r.top,r.right,r.bottom]}))
    assert.equal(new Set(elements.map(a=>a[0])).size,elements.length,'按钮身份重复 '+id)
    for(const [key,l,t,r,d] of elements)assert.ok(l>=-.2&&t>=-.2&&r<320.2&&d<568.2,'超出小屏 '+key)
  }
  await p.goto('http://harbor.test/old')
  await ready()
  await hit('start');await hit('adopt-F02')
  await hit('sail-1-1');await hit('land');await hit('light');await hit('hint')
  const before=await read()
  await p.goto('http://harbor.test/new');await ready()
  const current=await read()
  assert.deepEqual(current.activity,before.activity)
  await hit('option-'+question(current.activity.issued.item).answer)
  await hit('light');await hit('option-'+question((await read()).activity.issued.item).answer)
  await hit('claim')
  await shot(p,'narrow-map')
  await hit('hub');await hit('go-study');await hit('go-mailbox')
  const point=question(before.activity.issued.item).point
  await hit('letter-'+point);await shot(p,'narrow-letter')
  await hit('back');await hit('back')
  await hit('study-A')
  const answer=async()=>{const d=(await read()).voyage.school.card;await hit('studyPick-'+question(d.item).answer);await hit('leaveLesson')}
  for(let i=0;i<4;i++){await hit('learn-practice');await answer()}
  await hit('learn-transfer');await answer()
  await hit('close');await hit('go-work');await hit('pin-work-A');await hit('memory-F02')
  await shot(p,'narrow-job')
  await hit('close');await hit('close');await hit('close')
  await hit('go-permit');await hit('adult-94');await hit('manage');await hit('reset');await hit('back')
  await hit('reset');await hit('adult-73');await hit('doReset')
  assert.notEqual((await read()).profile,before.profile)
  await p.reload();await ready()
  assert.equal((await read()).voyage.screen,'title')
  const prev=await p.evaluate(async()=>{
    const db=await new Promise(ok=>{const r=indexedDB.open('mist-harbor-demo-v1');r.onsuccess=()=>ok(r.result)})
    const req=db.transaction('bridge').objectStore('bridge').get('island')
    return new Promise(ok=>{req.onsuccess=()=>{ok(!!req.result.previous);db.close()}})
  })
  assert.equal(prev,false)
  assert.deepEqual(errors,[])
  console.log('PASS 320×568 真实旧版中途升级、原题恢复、来信、短练、工作章、删档、备份隔离')
}finally{await b.close()}
