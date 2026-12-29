import assert from 'node:assert/strict'
import {launch} from './browser.mjs'
const browser=await launch()
try{
  const ctx=await browser.newContext({offline:true})
  const p=await ctx.newPage(),errors=[]
  p.on('pageerror',err=>errors.push(err.message))
  p.on('request',r=>{if(/^https?:/.test(r.url()))errors.push('network')})
  await p.goto(new URL('../dist/雾海灯塔队-V1.0.0-rc.1-验收总览.html',import.meta.url).href)
  assert.equal(await p.locator('img').count(),3)
  assert(await p.evaluate(()=>[...document.images].every(i=>i.complete&&i.naturalWidth===390)))
  for(const [width,height] of [[1366,840],[390,844],[320,568],[812,375]]){
    await p.setViewportSize({width,height})
    if(width===1366)await p.screenshot({path:'artifacts/v100/summary.png'})
    await p.getByText('启动计时',{exact:true}).click()
    await p.locator('summary').first().click()
    assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
    assert.equal(new URL(p.url()).hash,'#speed')
  }
  assert.deepEqual(errors,[])
  console.log('PASS offline report, three local screenshots, four viewports, details and navigation')
}finally{await browser.close()}
