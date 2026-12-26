import {launch} from './browser.mjs'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
import {readFileSync} from 'node:fs'
import {score} from '../scripts/clarity-score.mjs'
import assert from 'node:assert/strict'
const patch=process.argv.includes('--v0381')
const version=patch?'V0.38.1':'V0.38',pairs=patch?10:19
const browser=await launch(),errors=[]
try{
for(const w of [1280,320]){
  const p=await browser.newPage({viewport:{width:w,height:w===320?720:840}})
  p.on('pageerror',e=>errors.push(e.message))
  p.on('dialog',d=>d.accept())
  await p.goto(pathToFileURL(resolve('dist/'+version+'-可懂性复测.html')).href)
  assert.deepEqual(errors,[])
  const read=()=>p.locator('#live').textContent()
  const checkbox=p.locator('#sheet input')
  assert.equal(await checkbox.count(),100)
  assert.equal(await p.locator('#pairList button').count(),pairs)
  assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true)
  assert.match(await read(),/已达标/)
  const file=(patch?'artifacts/v0381/':'artifacts/v038/')+'report-'+w
  await p.screenshot({path:file+'.png'})
  await p.locator('#gallery').scrollIntoViewIfNeeded()
  await p.locator('#limits').click()
  assert.match(await p.locator('#pairTitle').textContent(),/巨蟹/)
  await p.locator('#pairList button').first().click()
  await p.screenshot({path:file+'-gallery.png'})
  await p.locator('#history button').first().click()
  assert.match(await read(),/58.*78.*68待复核/)
  await p.locator('#history button').last().click()
  await p.locator('#filters button').last().click()
  const expected=JSON.parse(readFileSync('docs/下一阶段/'+version+'-评分记录.json','utf8')).at(-1)
  if(patch){
    assert.equal(await p.locator('#history button').count(),9)
    assert.equal(await p.locator('#none').isVisible(),expected.checks.every(([,bits])=>!bits.includes('0')))
  }
  assert.equal(await p.locator('#sheet article:visible').count(),expected.checks.filter(([,bits])=>bits.includes('0')).length)
  await p.locator('#jump').click()
  assert.equal(await p.locator('#sheet article:visible').count(),20)
  await checkbox.first().uncheck()
  const rescore=structuredClone(expected)
  rescore.checks[0][1]='0'+rescore.checks[0][1].slice(1)
  assert.ok((await read()).includes('合计'+score(rescore).total))
  await p.locator('#blank').click()
  assert.equal(await p.locator('#sheet input:checked').count(),0)
  await checkbox.nth(51).check()
  assert.match(await read(),/0.*2.*1待复核/)
  await p.locator('#notes').fill('按图试验')
  const [fileOut]=await Promise.all([p.waitForEvent('download'),p.locator('#download').click()])
  const res=score(JSON.parse(readFileSync(await fileOut.path(),'utf8'))[0])
  assert.equal(res.game,2);assert.equal(res.ok,false)
  await p.locator('#history button').last().click()
  for(let i=0;i<pairs;i++){
    await p.locator('#next').click()
    await p.locator('#pairBody img').evaluateAll(imgs=>Promise.all(imgs.map(v=>v.decode())))
  }
  assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true)
  console.log('PASS report',w,await read())
  await p.close()
}
assert.deepEqual(errors,[])
}finally{await browser.close()}
