process.env.BRIDGE_FIXTURE='1'
import assert from 'node:assert/strict'
import {launch,tap,page,status,errors,shot} from './browser.mjs'
const b=await launch()
try{
  const normal=await b.newContext()
  const p=await page(normal,390,844)
  const btn=id=>p.locator('[data-action="'+id+'"]')
  await p.getByRole('button',{name:'轻击',exact:true}).click()
  await p.waitForTimeout(340)
  const box=await btn('option-C').boundingBox()
  await p.mouse.move(box.x+5,box.y+5)
  await p.mouse.down()
  await p.mouse.move(box.x-80,box.y+7)
  await p.mouse.move(box.x+10,box.y+10)
  await p.mouse.up()
  assert.equal((await btn('option-C').isDisabled()),false)
  assert.equal(await btn('pearl').count(),0)
  await tap(p,'option-A')
  await p.evaluate(()=>{
    const put=IDBObjectStore.prototype.put
    IDBObjectStore.prototype.put=function(...args){
      IDBObjectStore.prototype.put=put
      throw new DOMException('Storage unavailable','QuotaExceededError')
    }
  })
  await tap(p,'option-B')
  await btn('retry').waitFor({state:'attached',timeout:4000})
  assert.match(await status(p),/剩雾 24/)
  await shot(p,'failedSave')
  await tap(p,'retry',1200)
  assert.match(await status(p),/剩雾 15/)
  await p.reload();await btn('light').waitFor({state:'attached'})
  assert.match(await status(p),/体力 27，剩雾 15/)
  console.log('PASS drag cancel, write failure, pending progress, retry and recovery')
  await normal.close()
  const none=await b.newContext()
  await none.addInitScript(()=>{IDBFactory.prototype.open=()=>{throw Error('disabled by test')}})
  const offline=await page(none,320,568)
  await tap(offline,'memory')
  await tap(offline,'light')
  await tap(offline,'option-B',1200)
  assert.match(await status(offline),/剩雾 15/)
  assert.deepEqual(errors,[])
  console.log('PASS unavailable IndexedDB requires explicit temporary mode')
}finally{await b.close()}
