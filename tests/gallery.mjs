// Check normal, blocked, corrupt and redirected covers using a private, local
// gallery export. No real game requests, cookies or server writes.
import {createServer} from 'node:http'
import {once} from 'node:events'
import {resolve,join} from 'node:path'
import {mkdtemp,rm,rmdir,readFile,writeFile,copyFile} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import assert from 'node:assert/strict'
import {packGallery} from '../deploy/public/gallery.mjs'
import {launch} from './browser.mjs'

assert(process.argv[2],'Provide a case-publish public/ export')
const root=resolve(process.argv[2])
const {html,total,critical}=await packGallery(root)
const temp=await mkdtemp(join(tmpdir(),'case-preview-'))
try{
  for(const file of ['mark.svg','gallery.js','gallery.css'])await copyFile(join(root,file),join(temp,file))
  const entry=join(temp,'index.html')
  await writeFile(entry,html.replace('href="/game/"','href="/different/"'))
  await assert.rejects(packGallery(temp),assert.AssertionError)
  await writeFile(entry,html)
  await writeFile(join(temp,'gallery.js'),'</script>')
  await assert.rejects(packGallery(temp),assert.AssertionError)
}finally{
  for(const name of ['index.html','gallery.js','gallery.css','mark.svg']){
    await rm(join(temp,name),{force:true})
  }
  await rmdir(temp)
}
if((await readFile(join(root,'index.html'),'utf8')).includes('id="case-previews"')){
  assert.equal((await readFile(join(root,'index.html'),'utf8')).replace(/\r\n/g,'\n'),html,'Repeat build differs')
}
const requests=[]
const thumbnails=new Map()
for(const file of ['mist-beacon/preview560.webp','mist-beacon/preview960.webp','ai-business/cover.webp']){
  thumbnails.set('/'+file,await readFile(join(root,file)))
}
let mode
const faults=[]
const server=createServer((req,res)=>{
  requests.push(req.method+' '+req.url)
  if(thumbnails.has(req.url)){
    if(req.headers.cookie||req.headers.referer)faults.push('ambient credentials or referrer')
    if(mode==='slow')return
    if(mode==='redirect'){
      res.writeHead(302,{Location:'/unexpected'}).end()
      return
    }
    res.writeHead(200,{'Content-Type':'image/webp'})
    res.end(mode==='invalid'?Buffer.from('invalid'):thumbnails.get(req.url))
    return
  }
  res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'})
  if(req.url==='/')res.end(html)
  else if(req.url==='/game/')res.end('<link rel="icon" href="data:,"><h1>OK</h1>')
  else res.end('unexpected')
})
server.listen(0,'127.0.0.1')
await once(server,'listening')
const url='http://127.0.0.1:'+server.address().port
const b=await launch()
try{
  for(const [w,h,type] of [[360,661,'slow'],[771,221,'slow'],[320,568,'nojs'],[1366,768,'complete'],[360,661,'upgrade'],[360,661,'invalid'],[360,661,'redirect'],[360,661,'immediate']]){
    const touch=w<1000
    const p=await b.newPage({viewport:{width:w,height:h},isMobile:touch,hasTouch:touch,javaScriptEnabled:type!=='nojs'})
    const errors=[]
    p.on('pageerror',e=>errors.push(e.message))
    p.setDefaultTimeout(5500)
    const path='/'
    mode=type
    await p.context().addCookies([{name:'probe',value:'private',url}])
    requests.length=0
    await p.goto(url+path,{waitUntil:'commit'})
    const link=p.locator('a.beacon-start[href="/game/"]')
    await link.waitFor()
    const initial=await link.boundingBox()
    assert(initial && initial.y>=0 && initial.y+initial.height<=h+1,JSON.stringify({w,h,initial}))
    assert.equal(await p.locator('a.open[href="ai-business/"]').count(),1)
    assert.equal(await p.locator('a.open[href="mist-beacon/"]').count(),1)
    assert.deepEqual(requests,['GET /'])
    if(type==='slow'||type==='redirect'||type==='invalid'){
      await p.waitForTimeout(1000)
      assert(requests.some(v=>v.includes('mist-beacon/preview')))
      assert(await p.locator('a.beacon-start').evaluate(el=>el.closest('article').querySelector('img').naturalWidth===134))
    }
    if(type==='complete'||type==='upgrade'){
      await p.waitForFunction(()=>document.querySelector('a.beacon-start').closest('article').querySelector('img').naturalWidth>=500)
      await p.locator('.art img').evaluateAll(images=>Promise.all(images.map(i=>i.decode())))
      assert.deepEqual(await link.boundingBox(),initial,'CTA moved during image upgrade')
      if(type==='upgrade'){
        await p.setViewportSize({width:771,height:221})
        await p.setViewportSize({width:w,height:h})
      }
      await p.locator('[data-view=list]').click()
      await p.locator('[data-view=cards]').click()
    }
    const primary=()=>requests.filter(v=>!thumbnails.has(v.slice(4)))
    assert.deepEqual(primary(),['GET /'])
    await (touch?link.tap():link.click())
    await p.waitForURL(url+'/game/')
    assert.deepEqual(primary(),['GET /','GET /game/'])
    assert.deepEqual(faults,[])
    if(type==='nojs'||type==='immediate')assert.equal(requests.length,2)
    if(type==='complete'){
      await p.goBack()
      await link.waitFor()
      assert.equal(p.url(),url+'/')
      assert.equal(requests.filter(s=>s==='GET /game/').length,1)
    }
    assert.deepEqual(errors,[])
    await p.close()
    console.log('PASS',w,h,type)
  }
  console.log({critical,total})
}finally{
  await b.close()
  server.close()
  server.closeAllConnections()
}
