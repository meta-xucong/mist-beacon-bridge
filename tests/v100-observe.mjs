// Only in-memory fixtures. Never writes participant data to the workspace.
import assert from 'node:assert/strict'
import {launch} from './browser.mjs'
const b=await launch()
try{
 const ctx=await b.newContext({acceptDownloads:true,offline:true})
 const p=await ctx.newPage()
 const issues=[]
 p.on('pageerror',e=>issues.push(e.message))
 p.on('request',r=>{if(/^https?:/.test(r.url()))issues.push('external')})
 const file=new URL('../docs/下一阶段/T129-匿名观察.html',import.meta.url).href
 await p.goto(file)
 const txt=id=>p.locator('#'+id).innerText()
 const input=(id,v)=>p.locator('#'+id).selectOption(v)
 const submit=()=>p.locator('form button.primary').click()
 const load=async data=>{
   const prev=await txt('msg')
   await p.locator('#file').setInputFiles({name:'fixture.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(data))})
   await p.waitForFunction(prev=>document.querySelector('#msg').textContent!==prev,prev)
 }
 assert.equal(await txt('count'),'已观察 0 人 · 0 条')
 assert.doesNotMatch(await txt('summary'),/达标|0 \/ 0/)
 await submit();assert.match(await txt('count'),/0 人/)
 await p.check('#permission')
 await input('outcome','完成')
 await input('first','灯')
 await input('predict','预测不符')
 await submit()
 assert.match(await txt('count'),/1 人 · 1 条/)
 for(const [w,h] of [[1366,768],[320,568],[744,360]]){
   await p.setViewportSize({width:w,height:h})
   assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
   if(w===1366)await p.screenshot({path:'artifacts/v100/observation-test.png',fullPage:true})
 }
 const [dl]=await Promise.all([p.waitForEvent('download'),p.click('#export')])
 const bytes=await dl.createReadStream()
 let s=''
 for await(const chunk of bytes)s+=chunk.toString('utf8')
 await dl.delete()
 const data=JSON.parse(s),row=data.rows[0]
 await p.reload()
 await load(data)
 await load(data)
 assert.match(await txt('msg'),/没有重复/)
 const pack=(...rows)=>({version:data.version,rows})
 await load(pack({...row,code:'02'},{...row,code:'03',minute:'16'}))
 assert.match(await txt('msg'),/15 分钟/)
 assert.match(await txt('count'),/1 人 · 1 条/)
 await load(pack({...row,first:'桥'}));assert.match(await txt('msg'),/不同记录/)
 await load(pack({...row,code:'02',freeText:'x'}));assert.match(await txt('msg'),/字段/)
 await load({...data,version:'0.92.0'});assert.match(await txt('msg'),/同一版本/)
 const list=[]
 for(let i=1;i<=10;i++){
   const code=String(i).padStart(2,'0')
   for(const scene of ['点灯','带蟹','两船去向','灯会目标岸','灯会送达']){
     const item={...row,code,scene,predict:scene==='点灯'&&i<=2?'预测不符':'预测相符',cue:scene==='灯会目标岸'&&i>=9?'有提示':'无提示'}
     list.push(item)
   }
   list.push({...row,group:'约 18 岁',code,scene:'首通后',predict:'未询问',chance:'有机会',
     mode:i===9?'指定补测':'自由体验',cue:i===8?'有提示':'无提示',choice:i<=4?'主动改招':i===7?'误触重来':i===10?'自动跳转':'主动换队'})
 }
 await load(pack(...list))
 assert.match(await txt('count'),/20 人/)
 assert.match(await txt('flags'),/点灯有 2 人/)
 assert.equal((await txt('summary')).match(/8 \/ 10 · 达标/g)?.length,2)
 assert.match(await txt('summary'),/6 \/ 10 · 达标/)
 await load(pack({...row,session:'2',cue:'无提示',predict:'预测相符',device:'平板'}))
 // A duplicate participant in a later session cannot repair the first result.
 await p.waitForTimeout(120)
 assert.match(await txt('count'),/20 人/)
 assert.match(await txt('summary'),/8 \/ 10 · 达标/)
 await p.click('#undo')
 assert.equal(await p.isChecked('#permission'),false)
 assert.deepEqual(issues,[])
 console.log('PASS offline fixture only: consent, export/import, no double-count, reject partial import, first attempts, 8/10 and 6/10 thresholds, misreads, three widths. Real participants: 0.')
}finally{await b.close()}
