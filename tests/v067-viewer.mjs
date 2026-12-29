import {launch} from './browser.mjs'
import assert from 'node:assert/strict'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'

const browser=await launch()
try{
 const file=process.argv.includes('--first')?'artifacts/v067/report-proof.html':'dist/雾海灯塔队-V0.67.0-试玩记录.html'
 const p=await browser.newPage()
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.route(/^https?:/,r=>{errors.push(r.request().url());return r.abort()})
 await p.goto(pathToFileURL(resolve(file)).href)
 for(const [width,height] of [[1366,768],[375,812]]){
   await p.setViewportSize({width,height})
   const seen=new Set()
   for(let i=0;i<4;i++){
     await p.locator('nav button').nth(i).click()
     for(let j=0;j<3;j++){
       await p.locator('#steps button').nth(j).click()
       const state=await p.evaluate(async ()=>{
         const img=document.querySelector('img')
         await img.decode()
         return [img.alt,document.documentElement.scrollWidth,img.naturalWidth]
       })
       assert.ok(state[1]<=width&&state[2]>=320)
       seen.add(state[0])
       if(i===3&&j===0||i===0&&j===0)await p.screenshot({path:'artifacts/v067/view-'+width+'-'+i+'.png',fullPage:true})
     }
   }
   assert.equal(seen.size,12)
 }
 assert.deepEqual(errors,[])
 console.log('PASS 12 images × 2 sizes, no external requests or horizontal overflow')
}finally{await browser.close()}
