import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {mkdir} from 'node:fs/promises'
import assert from 'node:assert/strict'
import {launch} from '../../../tests/browser.mjs'
const dir='artifacts/league-E'
await mkdir(dir,{recursive:true})
const b=await launch()
try{
  console.log('Chrome',b.version())
  for(const [width,height] of [[1366,768],[390,844],[320,568]]){
    const touch=width<700
    const page=await b.newPage({viewport:{width,height},hasTouch:touch,isMobile:touch,reducedMotion:width===320?'reduce':'no-preference'})
    const errors=[]
    page.on('pageerror',e=>{console.log(String(e));errors.push(e.message)})
    page.on('request',r=>{if(!/^(data|file):/.test(r.url()))errors.push(r.url())})
    const click=k=>page.locator('[data-act="'+k+'"]').first()[touch?'tap':'click']({timeout:5500})
    const text=s=>page.locator(s).innerText({timeout:5000})
    const snap=async name=>{
      await page.waitForTimeout(430)
      await page.screenshot({path:dir+'/'+width+'-'+name+'.png',fullPage:name!=='reward'})
      const checks=await page.evaluate(()=>[document.documentElement.scrollWidth>innerWidth,
        [...document.querySelectorAll('button')].filter(v=>v.offsetHeight&&(v.offsetWidth<44||v.offsetHeight<44)).map(v=>v.dataset.act)])
      assert.deepEqual(checks,[false,[]])
    }
    await page.goto(pathToFileURL(resolve('dist/全服冒险榜-设计样稿.html')).href)
    await page.locator('.own').waitFor({timeout:6000})
    await snap('start')
    assert.match(await text('.score'),/492/)
    assert.match(await text('.rank'),/13 名/)
    await click('net');await click('earn')
    assert.match(await text('.gap'),/待传 ＋40/)
    assert.match(await text('.rank'),/13 名/)
    await snap('queued')
    await click('net')
    assert.match(await text('.score'),/532/)
    assert.match(await text('.rank'),/第 9 名/)
    await snap('catch')
    await click('reward')
    assert.match(await text('dialog .hero'),/极光尾迹/)
    assert.equal(await page.locator('dialog .yes').count(),3)
    await snap('reward');await click('close')
    await click('again')
    assert.match(await text('.msg'),/＋0 分/)
    await click('top');await click('peer1')
    assert.match(await text('.delta'),/海风号/)
    await click('near')
    for(let i=0;i<5;i++){
      await click('cat'+i)
      await snap('category'+i)
      assert.equal(await page.locator('.own').count(),1)
    }
    await click('all')
    for(let i=0;i<5;i++)await click('earn')
    assert.match(await text('.score'),/603/)
    await click('reset')
    assert.match(await text('.score'),/492/)
    assert.deepEqual(errors,[])
    console.log('PASS',width,'layout, offline, 13 → 9, reward, repeat, 5 categories, 2 assists, 3 seals, reset, no HTTP')
    await page.close()
  }
}finally{await b.close()}
