import {strict as assert} from 'node:assert'
import {writeFileSync} from 'node:fs'
import {errors,launch,page,personal,tap} from './browser.mjs'
assert.ok(personal)
const browser=await launch()
const results=[]
try{
 for(const [width,height] of [[390,844],[320,568]]){
   const ctx=await browser.newContext({isMobile:true,hasTouch:true})
   await ctx.addInitScript(()=>{
     const original=CanvasRenderingContext2D.prototype.drawImage
     let inFrame=false
     window.paints=[]
     CanvasRenderingContext2D.prototype.drawImage=function(...args){
       if(!inFrame&&this.canvas.isConnected){
         window.paints.push(performance.now())
         inFrame=true
         requestAnimationFrame(()=>{inFrame=false})
       }
       return original.apply(this,args)
     }
     new MutationObserver(()=>{
       const el=document.querySelector('[data-action=start]:enabled')
       if(el&&!window.readyAt){
         const r=el.getBoundingClientRect()
         if(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2)===el)window.readyAt=performance.now()
       }
     }).observe(document,{childList:true,subtree:true,attributes:true})
   })
   const p=await page(ctx,width,height)
   p.useTouch=true
   await p.waitForFunction(()=>!!window.readyAt)
   for(const id of ['start','adopt-F02','keep-book','sail-1-1','land'])await tap(p,id,430)
   await p.waitForTimeout(400)
   await p.evaluate(()=>{window.paints=[]})
   await p.waitForTimeout(4000)
   const result=await p.evaluate(()=>{
     const a=window.paints
     return {firstButtonMs:Math.round(window.readyAt),frames:a.length,fps:+((a.length-1)*1000/(a.at(-1)-a[0])).toFixed(2)}
   })
   assert.ok(result.frames>0)
   results.push({version:browser.version(),width,height,...result})
   await ctx.close()
 }
 assert.deepEqual(errors,[])
 writeFileSync('artifacts/desktop-013.json',JSON.stringify(results,null,2))
 console.table(results)
}finally{await browser.close()}
