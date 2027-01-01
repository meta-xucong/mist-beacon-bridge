import {chromium} from 'playwright'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
import {mkdir} from 'node:fs/promises'
import assert from 'node:assert/strict'
export const personal=process.argv.includes('--personal')
export const url=process.env.PLAY_URL||pathToFileURL(resolve(personal?'dist/雾海灯塔队-个人题库.html':'dist/桥洞救援.html')).href
export const launch=()=>chromium.launch({headless:true,channel:process.env.BROWSER||'chrome',args:['--disable-background-timer-throttling','--disable-backgrounding-occluded-windows','--disable-renderer-backgrounding']})
export const errors=[]
export async function page(context,width,height) {
 const p=await context.newPage()
 if(process.env.BRIDGE_FIXTURE==='1')await p.addInitScript(()=>{if(!localStorage.getItem('harbor-voyage-mode'))localStorage.setItem('harbor-voyage-mode','math')})
 p.on('pageerror',err=>{errors.push(String(err));console.error(err)})
 p.on('console',msg=>{if(msg.type()==='error')console.error(msg.text().slice(0,180))})
 await p.setViewportSize({width,height})
 if(process.argv.includes('--gallery')){
   const since=Date.now()
   assert.equal(url,'https://case.aiself.vip/game/')
   await p.goto(new URL('/',url).href,{waitUntil:'commit',timeout:75000})
   const start=p.locator('.beacon-start[href="/game/"]')
   await start.waitFor({state:'visible'})
   await p.waitForFunction(()=>getComputedStyle(document.querySelector('.beacon-start')).display==='flex')
   const box=await start.boundingBox()
   assert(box&&box.y+box.height<=height)
   console.log('gallery play visible',Date.now()-since)
   if(process.argv.includes('--desktop'))await start.click()
   else await start.tap()
   await p.waitForURL(url,{waitUntil:'commit',timeout:75000})
 }else await p.goto(url,{timeout:process.env.PLAY_URL?90000:30000})
 if(process.env.TEST_CLOUD_CAMPAIGN==='1')await (await import('./v046-board.mjs')).boardCloud(p)
 if(process.argv.includes('--web-guest')){
   const enter=async()=>{
     const a=p.locator('#crew:not(.busy) [data-act=guest]')
     if(process.argv.includes('--desktop'))await a.click()
     else await a.tap()
     await p.waitForSelector('#targets [data-action]',{state:'attached',timeout:45000})
   }
   const reload=p.reload.bind(p)
   p.reload=async(...args)=>{const res=await reload(...args);await enter();return res}
   await enter()
 }
 await p.waitForSelector('#loading',{state:'hidden',timeout:process.env.PLAY_URL?60000:10000})
 return p
}
export const status=async p=>p.locator('#status').textContent()
export async function tap(p,id,wait=340){
 const b=p.locator('[data-action="'+id+'"]')
 await p.locator('[data-action="'+id+'"]:enabled').waitFor({state:'visible',timeout:4500})
 assert.equal(await b.isDisabled(),false,id)
 if(process.argv.includes('--short'))await b.scrollIntoViewIfNeeded()
 const box=await b.boundingBox()
 assert.ok(box,id)
 const x=box.x+box.width/2,y=box.y+box.height/2
 if(p.mirror)await p.mirror(id,x,y)
 if(p.useTouch)await p.touchscreen.tap(x,y)
 else await p.mouse.click(x,y)
 await p.waitForTimeout(wait)
 if(p.verifyMini)await p.verifyMini(id)
 // Follow each new scene via its actual primary action. Story tests turn
 // pages themselves in order to check backward navigation and speech.
 if(!p.manualPlot&&!id.startsWith('plot-'))await readScenes(p)
}
// Book confirmation now opens the prologue. For tests of map actions,
// leave via the visible exit before opening the port or choosing a stage.
export async function enrollAtMap(p){
 const prev=p.manualPlot
 p.manualPlot=true
 try{
   await tap(p,'keep-book')
   if(await p.locator('button[data-action="plot-exit"]').count())await tap(p,'plot-exit')
   await p.locator('button[data-action="hub"]:enabled').waitFor({timeout:5000})
 }finally{p.manualPlot=prev}
}
export async function readScenes(p){
 if(p.manualPlot)return
 for(let i=0;i<9;i++){
   const next=p.locator('button[data-action^="plot-next-"]')
   if(!await next.count())return
   await p.locator('button[data-action^="plot-next-"]:enabled').waitFor({state:'attached',timeout:4500})
   const key=await next.getAttribute('data-action')
   if(p.onStoryPage)await p.onStoryPage(key)
   await tap(p,key,250)
 }
 throw Error('Story did not return to game')
}
export async function shot(p,name){
 await mkdir('artifacts',{recursive:true})
 await p.screenshot({path:'artifacts/'+name+'.jpg',quality:90})
}
