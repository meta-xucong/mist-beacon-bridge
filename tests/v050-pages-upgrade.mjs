// Use two real Pages bundles on the same origin. Never touch a user's actual save.
import assert from 'node:assert/strict'
import {resolve,basename} from 'node:path'
import {readFile} from 'node:fs/promises'
import {launch,tap,readScenes} from './browser.mjs'
import {boardRead} from './voyage-state.mjs'
const [previous,next]=process.argv.slice(2)
assert(previous&&next,'Supply the two built Pages directories')
assert.notEqual(await readFile(resolve(previous,'index.html'),'utf8'),await readFile(resolve(next,'index.html'),'utf8'),'Use distinct builds')
const site='https://pages.test/mist-beacon-bridge/'
const browser=await launch()
try{
 const ctx=await browser.newContext({hasTouch:true,isMobile:true,viewport:{width:360,height:740},reducedMotion:'reduce'})
 let root=previous
 const other=[]
 await ctx.route('**/*',async r=>{
   const req=r.request(),name=req.url().slice(site.length).split('?')[0]||'index.html'
   if(!req.url().startsWith(site)||name!==basename(name)||name.includes('..')||req.method()!=='GET'){
     other.push(req.method())
     return r.abort()
   }
   return r.fulfill({path:resolve(root,name)})
 })
 const p=await ctx.newPage()
 p.useTouch=true
 await p.goto(site)
 await p.waitForSelector('[data-action=start]')
 assert.match(await p.title(),/V0\.(49\.1|50\.[012]|51\.0|52\.[01]|53\.0|54\.0|55\.0|56\.0|57\.0|58\.0|59\.0|6[0-7]\.0|91\.3|92\.0)/)
 for(const id of ['start','adopt-F02','keep-book','dest-1-1','land','charge']){
   await readScenes(p)
   if(id==='keep-book'&&!await p.locator('[data-action=keep-book]').count())continue
   await tap(p,id)
 }
 const oldTitle=await p.title()
 const read=()=>boardRead(p,'personal-v1/island')
 const before=await read()
 assert(before.activity.issued.item.startsWith('Q_math_1a_'))
 root=next
 await p.reload()
 await p.waitForSelector('[data-action=option-A]')
 assert.ok((await p.title()).includes('V'+JSON.parse(await readFile('package.json','utf8')).version))
 const restored=await read()
 assert.deepEqual(restored.activity,before.activity)
 assert.deepEqual(restored.growth,before.growth)
 assert.deepEqual(restored.study,before.study)
 assert.equal(restored.voyage.pets?.wins,undefined)
 await tap(p,'option-A')
 const saved=await read()
 assert(saved.rev>before.rev)
 if(process.argv.includes('--rollback')){
   const newTitle=await p.title()
   for(const [dir,title] of [[previous,oldTitle],[next,newTitle]]){
     root=dir
     await p.reload()
     await p.locator('[data-action]:enabled').first().waitFor()
     assert.equal(await p.title(),title)
     for(const field of ['growth','voyage','activity','study','rev'])assert.deepEqual((await read())[field],saved[field],field)
   }
   console.log('PASS post-answer rollback and return',oldTitle,newTitle,saved.rev)
 }
 assert.deepEqual(other,[])
 console.log('PASS earlier edition → V1.0.0-rc.1 same Pages origin, same ship, first question, continue and save, zero external calls')
}finally{await browser.close()}
