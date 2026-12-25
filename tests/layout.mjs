process.env.BRIDGE_FIXTURE='1'
import {page,launch,shot,tap,status} from './browser.mjs'
const b=await launch()
try{
 const page1=await page(await b.newContext(),1280,800)
 console.log(await status(page1))
 for(const [width,height] of [[1280,800],[390,844],[320,568],[768,1024]]){
   await page1.setViewportSize({width,height});await page1.waitForTimeout(220)
   await shot(page1,'view'+width)
 }
 await page1.setViewportSize({width:390,height:844})
 await page1.waitForTimeout(250)
 await tap(page1,'light',450)
 await shot(page1,'question')
 await tap(page1,'option-A',500)
 await shot(page1,'hint')
 await page1.setViewportSize({width:320,height:568})
 await page1.waitForTimeout(250)
 await shot(page1,'narrow')
 await page1.setViewportSize({width:1280,height:800})
 await page1.waitForTimeout(250)
 await shot(page1,'hintWide')
}finally{await b.close()}
