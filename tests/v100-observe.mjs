// Only in-memory fixtures. Never writes participant data to the workspace.
import assert from 'node:assert/strict'
import {readFileSync,mkdirSync} from 'node:fs'
import {launch} from './browser.mjs'
const version=JSON.parse(readFileSync('package.json','utf8')).version
const folder='artifacts/v'+version.split('.').slice(0,2).join('')+'/'
mkdirSync(folder,{recursive:true})
const b=await launch()
try{
 const ctx=await b.newContext({acceptDownloads:true,offline:true})
 const p=await ctx.newPage()
 const issues=[]
 p.on('pageerror',e=>issues.push(e.message))
 p.on('request',r=>{if(/^https?:/.test(r.url()))issues.push('external')})
 const file=new URL('../docs/下一阶段/T129-匿名观察.html',import.meta.url).href
 await p.goto(file)
 const txt=id=>id==='checks'?p.locator('#checks').textContent():p.locator('#'+id).innerText()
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
 await input('locate','五秒内指对')
 await input('outcome','完成')
 await input('first','灯')
 await input('predict','预测不符')
 await submit()
 assert.match(await txt('count'),/1 人 · 1 条/)
 for(const [w,h] of [[1366,768],[320,568],[744,360]]){
   await p.setViewportSize({width:w,height:h})
   assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
   if(w===1366)await p.screenshot({path:folder+'observation-test.png',fullPage:true})
 }
 const [dl]=await Promise.all([p.waitForEvent('download'),p.click('#export')])
 const bytes=await dl.createReadStream()
 let s=''
 for await(const chunk of bytes)s+=chunk.toString('utf8')
 await dl.delete()
 const data=JSON.parse(s),row=data.rows[0]
 assert.equal(data.version,version)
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
     const item={...row,code,scene,first:({'点灯':'灯','带蟹':'伙伴','两船去向':'小船','灯会目标岸':'指认','灯会送达':'目标岸'})[scene],predict:scene==='点灯'&&i<=2?'预测不符':'预测相符',cue:scene==='灯会目标岸'&&i>=9?'有提示':'无提示'}
     list.push(item)
   }
   list.push({...row,group:'约 18 岁',code,scene:'首通后',first:'战报',predict:'未询问',chance:'有机会',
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
 // Separate prediction from action. Screen the two misunderstood scenes independently.
 for(const value of ['未询问','说不清','预测不符','预测相符']){
   await p.reload()
   const cases=list.filter(r=>r.group===row.group).map(r=>({...r,locate:'五秒内指对',predict:['两船去向','灯会目标岸'].includes(r.scene)?value:'预测相符',cue:'无提示'}))
   await load(pack(...cases))
   assert.equal((await txt('summary')).match(/达标/g)?.length??0,value==='预测相符'?2:0)
   assert.match(await txt('summary'),/三项独立操作\s*10 人/)
   assert.ok(await p.isDisabled('#version'))
   if(value==='未询问'||value==='说不清'){
     assert.match(await txt('summary'),/船路预判缺证\s*10 人/)
     assert.equal((await txt('summary')).match(/待补测/g)?.length,2)
   }
   if(value==='预测不符')assert.equal((await txt('summary')).match(/复查/g)?.length,2)
   if(value==='预测相符'){
     await p.reload()
     await load(pack(...cases.map(r=>({...r,session:'2'}))))
     await load(pack(...cases.filter(r=>r.scene==='两船去向').map(r=>({...r,predict:'说不清'}))))
     assert.match(await txt('summary'),/船路预判缺证\s*10 人/)
   }
 }
 await p.reload()
 const kids=list.filter(r=>r.group===row.group)
 await load(pack(...kids.map(r=>({...r,predict:'预测相符',cue:'无提示',
   session:r.scene==='灯会送达'?'2':'1',mode:r.scene==='两船去向'?'指定补测':'自由体验'}))))
 assert.doesNotMatch(await txt('summary'),/达标/)
 await p.reload()
 // The third sitting comes after 30 observed minutes. It cannot repair
 // the first half hour, even if the child answers everything correctly.
 await load(pack(...kids.map(r=>({...r,predict:'预测相符',cue:'无提示',minute:'15',
   session:r.scene==='点灯'?'1':r.scene==='带蟹'?'2':'3'}))))
 assert.match(await txt('summary'),/三项独立操作\s*0 人/)
 assert.doesNotMatch(await txt('summary'),/独立完成三项且预判船路\s*10 \/ 10/)
 await p.reload()
 const teens=list.filter(r=>r.group!==row.group)
 await load(pack(...teens.map(r=>({...r,chance:'无机会',choice:'未观察',mode:'自由体验'}))))
 assert.match(await txt('summary'),/待补测/)
 assert.doesNotMatch(await txt('summary'),/达标/)
 await p.reload()
 const ok=kids.map(r=>({...r,cue:'无提示',predict:'预测相符'}))
 await load(pack(...ok.map(r=>({...r,first:'未操作',locate:'未指对'}))))
 assert.match(await txt('msg'),/未操作/)
 assert.match(await txt('count'),/0 人/)
 await load(pack(...ok.map(r=>({...r,first:'指认'}))))
 assert.match(await txt('msg'),/实际操作/)
 assert.match(await txt('count'),/0 人/)
 await load(pack(...ok.map(r=>({...r,locate:'未指对',error:'自行恢复'}))))
 assert.doesNotMatch(await txt('summary'),/达标/)
 assert.match(await txt('checks'),/点灯 · 五秒定位\s*复查/)
 assert.match(await txt('checks'),/首次误点后自行恢复\s*达标/)
 await p.reload()
 await load(pack(...ok.map(r=>({...r,locate:'未计时'}))))
 assert.doesNotMatch(await txt('summary'),/达标/)
 assert.match(await txt('checks'),/五秒定位\s*待补测/)
 await p.reload()
 await load(pack(...ok.slice(0,45)))
 assert.doesNotMatch(await txt('summary'),/达标/)
 await p.reload()
 await load(pack(...ok.map(r=>({...r,locate:+r.code>7?'五秒后指对':r.locate}))))
 assert.doesNotMatch(await txt('summary'),/达标/)
 await p.reload()
 await load(pack(...ok,...ok.filter(r=>r.scene==='点灯').map(r=>({...r,scene:'陌生关迁移',mode:'指定补测',locate:+r.code>8?'五秒后指对':r.locate}))))
 assert.match(await txt('checks'),/陌生关迁移 · 五秒定位\s*达标\s*8 \/ 10/)
 assert.match(await txt('checks'),/换舵 · 五秒定位\s*待补测/)
 assert.match(await txt('summary'),/10 \/ 10 · 达标/)
 await p.reload()
 await input('group','家长')
 assert.equal(await p.locator('#scene option').count(),12)
 assert.equal(await p.isVisible('#chance'),false)
 assert.equal(await p.isChecked('#permission'),false)
 await input('scene','战斗中预约')
 assert.match(await txt('task'),/下场生效/)
 assert.doesNotMatch(await txt('consent'),/儿童|监护人/)
 await input('first','教材')
 await input('predict','预测相符')
 await input('locate','五秒内指对')
 await input('outcome','完成')
 await p.check('#permission');await submit()
 assert.match(await txt('summary'),/战斗中预约\s*1 独立/)
 assert.match(await txt('summary'),/约 8 岁\s*0 人/)
 await load(pack({...row,group:'家长',scene:'点灯'}))
 assert.match(await txt('msg'),/任务不匹配/)
 await load(pack({...row,code:'01'},{...row,code:'02',error:'帮助后恢复'}))
 assert.match(await txt('msg'),/帮助/)
 assert.match(await txt('count'),/1 人 · 1 条/)
 await load(pack(...ok))
 assert.match(await txt('count'),/11 人/)
 await p.click('#undo')
 assert.equal(await p.isChecked('#permission'),false)
 for(const [width,height] of [[320,568],[844,390],[1280,800]]){
   await p.setViewportSize({width,height})
   await p.locator('#checklist').evaluate(d=>d.open=true)
   assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
 }
 await p.reload()
 await input('group','家长')
 await p.setViewportSize({width:1280,height:820})
 await p.screenshot({path:folder+'parent-empty.png',fullPage:true})
 await p.reload()
 await input('version','0.95.0')
 await load({...data,version:'0.95.0'})
 assert.match(await txt('count'),/1 人/)
 await load(data)
 assert.match(await txt('msg'),/同一版本/)
 await p.reload()
 await input('version','1.0.0-rc.1')
 const {locate,...legacy}=row
 await load({version:'1.0.0-rc.1',rows:[legacy]})
 assert.match(await txt('count'),/1 人/)
 assert.deepEqual(issues,[])
 console.log('PASS offline fixture only: consent, export/import, no double-count, reject partial import, first attempts, 8/10 and 6/10 thresholds, misreads, three widths. Real participants: 0.')
}finally{await b.close()}
