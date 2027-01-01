// Usage: node tests/v09910-bundles.mjs dist/pages-<content hash>
import {readFile,readdir,writeFile,mkdtemp,rm} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {join,resolve} from 'node:path'
import assert from 'node:assert/strict'
import sharp from 'sharp'
import {webBundle} from '../server/account-site.mjs'
import {art,rescueSheets,voyageSheets,voyageWidth,cabinetSheets,cabinetWidth,coastViews,galleryArt} from '../src/ui/sheets.ts'
import {launch,tap} from './browser.mjs'
const dist=process.argv[2],web='dist/public-game'
assert.match(dist??'',/^dist[\\/]pages-[0-9a-f]{12}$/)
const bundle=await webBundle(web)
assert.ok(bundle.html.includes('V0.99.12'))
const names=await readdir(dist)
assert.equal(names.length,art.length*2+5)
const editions=await Promise.all(['dist/account-game.html','dist/雾海灯塔队-个人题库.html'].map(file=>readFile(file,'utf8')))
for(const key of art){
 const files=names.filter(f=>f.startsWith(key+'-'))
 assert.equal(files.length,2)
 for(const f of files){
   const buf=await readFile(join(dist,f))
   assert.ok(buf.equals(bundle.assets.get(f)),key)
   if(coastViews.includes(key)&&f.endsWith('.jpg')){
     assert.ok(buf.equals(await readFile('dist/wechat-personal/gallery/assets/'+key+'.jpg')))
     for(const html of editions)assert.ok(html.includes('data:image/jpeg;base64,'+buf.toString('base64')))
   }
   if(key==='rainport'&&f.endsWith('.jpg')){
     assert.ok(buf.equals(await readFile('dist/wechat-personal/craft/assets/rainport.jpg')))
     for(const html of editions)assert.ok(html.includes('data:image/jpeg;base64,'+buf.toString('base64')))
   }
   if(cabinetSheets.includes(key)||rescueSheets.includes(key)||voyageSheets.includes(key)){
     const voyage=voyageSheets.includes(key),width=cabinetSheets.includes(key)?cabinetWidth:voyage?voyageWidth:480
     const m=await sharp(buf).metadata()
     assert.deepEqual([m.width,m.height,m.hasAlpha,m.format],[width,width,true,f.endsWith('.png')?'png':'webp'])
     if(f.endsWith('.png')){
       assert.ok(buf.equals(await readFile('dist/wechat-personal/'+(cabinetSheets.includes(key)?'gallery':voyage?'expansion':'craft')+'/assets/'+key+'.png')))
       for(const html of editions)assert.ok(html.includes('data:image/png;base64,'+buf.toString('base64')),key)
     }
   }
 }
}
console.log('PASS 40 full / 40 mobile, all channels match 15 atlases and 4 landscapes')
const dir=await mkdtemp(join(tmpdir(),'mist-inventory-'))
try{
  const manifest=JSON.parse(await readFile(web+'/manifest.json','utf8'))
  for(const n of Object.keys(manifest))await writeFile(join(dir,n),await readFile(join(web,n)))
  for(const prefix of ['carapace-',...[...voyageSheets,...galleryArt].map(k=>k+'-')])for(const kind of ['png','webp','both']){
    const tmp={...manifest}
    for(const name of Object.keys(tmp))if(name.startsWith(prefix)&&(kind==='both'||name.endsWith('.'+(kind==='png'&&coastViews.some(k=>prefix===k+'-')?'jpg':kind))))delete tmp[name]
    await writeFile(join(dir,'manifest.json'),JSON.stringify(tmp))
    await assert.rejects(webBundle(dir),/Incomplete web bundle/)
  }
}finally{
  if(resolve(dir).startsWith(join(resolve(tmpdir()),'mist-inventory-')))await rm(dir,{recursive:true,force:true})
}
console.log('PASS removing either or both variants rejects the bundle')
const b=await launch()
try{
 for(const [width,height] of [[390,844],[1366,768]]){
  const ctx=await b.newContext({viewport:{width,height},isMobile:width<500,hasTouch:width<500,deviceScaleFactor:1,reducedMotion:'reduce'})
  const p=await ctx.newPage(),errors=[],requests=[]
  p.on('pageerror',e=>{errors.push(String(e));console.log(String(e).slice(0,230))})
  p.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,190))})
  await ctx.route('**/*',async route=>{
    const req=route.request(),url=new URL(req.url()),key=url.pathname.split('/').pop()||'index.html'
    if(url.hostname!=='mist.test'||!names.includes(key))return route.abort()
    requests.push(key)
    await route.fulfill({path:join(dist,key)})
  })
  p.manualPlot=true;p.useTouch=width<500
  await p.goto('https://mist.test/game/')
  try{await p.waitForSelector('#loading',{state:'hidden',timeout:13000})}catch(e){console.log(await p.locator('#loading').textContent(),requests.slice(-7));throw e}
  assert.match(await p.title(),/V0\.99\.12/)
  for(const id of ['start','sample-F02','trialCast','adopt-F02','keep-book','plot-next-start-0','plot-next-start-1'])await tap(p,id,430)
  await p.waitForTimeout(700)
  await p.screenshot({path:'artifacts/v09912/web-'+width+'.png',scale:'css'})
  // Streaming boards fetch a sheet only after the first draw that actually uses it.
  // The dark lamp does not appear in the broken-rope shot.
  await tap(p,'plot-next-start-2',550)
  await p.waitForTimeout(450)
  await p.screenshot({path:'artifacts/v09912/web-light-'+width+'.png',scale:'css'})
  assert.deepEqual(errors,[])
  for(const key of [...rescueSheets,'rainport','helmwork','firstlight'])assert.ok(requests.some(n=>n.startsWith(key+'-')),key+' did not load')
  console.log('PASS fresh Pages build',width,requests.filter(s=>s.endsWith('.webp')).length,'mobile requests')
  await ctx.close()
 }
}finally{await b.close()}
