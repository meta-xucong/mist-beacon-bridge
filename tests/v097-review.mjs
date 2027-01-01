import {launch} from './browser.mjs'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'

const b=await launch(),errors=[]
try{
 const p=await b.newPage({viewport:{width:1200,height:900}})
 p.on('pageerror',e=>errors.push(e))
 p.on('request',r=>{if(!r.url().startsWith('file:'))errors.push(r.url())})
 await p.goto(pathToFileURL(resolve('artifacts/v097/逐题复核.html')).href)
 assert.deepEqual(errors,[])
 const summary=()=>p.locator('#top span').innerText()
 assert.match(await summary(),/1683/)
 assert.equal(await p.locator('#book option').count(),45)
 await p.locator('summary').first().click()
 await p.screenshot({path:'artifacts/v097/review-desktop.png'})
 for(const [kind,n] of [['art',154],['pair',229],['fix',140],['check',320],['transfer',247]]){
  await p.selectOption('#type',kind)
  assert.ok((await summary()).endsWith(n+' 题'),kind)
  await p.click('#top button:last-child')
  assert.match(await summary(),/^11–20/)
 }
 await p.selectOption('#type','')
 await p.setViewportSize({width:360,height:800})
 await p.fill('#q','列车9时15分')
 assert.ok((await summary()).endsWith('/ 1 题'))
 assert.match(await p.locator('article').innerText(),/每格5分钟/)
 assert.equal(await p.locator('canvas').count(),1)
 assert.equal(await p.evaluate(()=>document.body.scrollWidth),360)
 await p.screenshot({path:'artifacts/v097/review-mobile.png'})
 await p.fill('#q','不存在这道题')
 assert.match(await summary(),/^0/)
 await p.click('[type=reset]')
 await p.waitForFunction(()=>document.querySelector('#top').innerText.includes('1683'))
 await p.selectOption('#type','art')
 let total=0
 do{
  total+=await p.locator('canvas').evaluateAll(list=>list.filter(el=>el.getContext('2d').getImageData(0,0,600,160).data.some(v=>v!==0)).length)
  assert.equal(await p.evaluate(()=>document.body.scrollWidth),360)
  const next=p.locator('#top button:last-child')
  if(await next.isDisabled())break
  await next.click()
 }while(total<=154)
 assert.equal(total,154)
 assert.deepEqual(errors,[])
 console.log('PASS 1683 rows, 44 books, filters, pagination, search, 154 illustrations, offline')
}finally{await b.close()}
