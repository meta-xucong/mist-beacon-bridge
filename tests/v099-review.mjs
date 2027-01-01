// Entirely synthetic. Keep teacher forms offline and never write mock approvals to the receiver.
import assert from 'node:assert/strict'
import {readFileSync as read} from 'node:fs'
import {launch} from './browser.mjs'
const root=new URL('../artifacts/v099/review/',import.meta.url)
const file=name=>new URL(name,root)
const jsonl=name=>read(file(name+'.jsonl'),'utf8').trim().split('\n').map(s=>JSON.parse(s))
const rows=jsonl('blind'),keys=new Map(jsonl('after-solve').map(q=>[q.id,q]))
const meta=JSON.parse(read(file('summary.json')))
assert.equal(meta.total,12650)
assert.equal(meta.books,48)
assert.equal(meta.pending,meta.total)
assert.equal(meta.held+meta.approved,0)
assert.equal(meta.individual,8188)
assert.ok(rows.every(q=>!['answer','steps','explanation','solution','hint'].some(k=>k in q)&&q.stamp===keys.get(q.id).stamp))
assert.equal(rows.filter(q=>q.cue?.art).length,1536)
if(meta.former)assert.deepEqual([meta.former,meta.added,meta.stems,meta.options,meta.art],[12284,42,26,69,154])
const kit=rows.find(q=>q.kit),art=rows.find(q=>q.cue?.art&&q.format==='single')
const picks=['number','sequence','match'].map(f=>rows.find(q=>q.format===f))
const blind=read(file('01-独立盲答.html'),'utf8')
assert.ok(!blind.includes(keys.get(art.id).steps[1]))
const b=await launch()
try{
 const ctx=await b.newContext({offline:true,acceptDownloads:true})
 const p=await ctx.newPage(),issues=[]
 p.setDefaultTimeout(12000)
 p.on('request',r=>{if(/^https?:/.test(r.url()))issues.push('network')})
 p.on('pageerror',e=>issues.push(e.message))
 const click=s=>p.locator('#'+s).click()
 const snap=tag=>p.screenshot({path:'artifacts/v099/'+tag+'.png',fullPage:true})
 const get=id=>p.locator('#'+id).textContent()
 const load=async(id,data,pattern)=>{
   await p.waitForFunction(id=>!document.getElementById(id).disabled,id)
   await p.locator('#'+id).setInputFiles({name:'fixture.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(data))})
   await p.waitForFunction(pattern=>new RegExp(pattern).test(document.querySelector('#notice').textContent),pattern.source).catch(async e=>{throw Error((await get('notice'))+' '+issues.join(' '),{cause:e})})
 }
 const go=async q=>{
   await p.selectOption('#book',q.book)
   await p.selectOption('#question',q.id)
   assert.equal(await get('prompt'),q.prompt)
 }
 const download=async()=>{
   const [d]=await Promise.all([p.waitForEvent('download'),click('export')])
   const f=JSON.parse(read(await d.path(),'utf8'))
   await d.delete()
   return f
 }
 await p.goto(file('01-独立盲答.html').href)
 await p.locator('#body').waitFor()
 assert.equal(await p.locator('#book option').count(),48)
 assert.equal(await p.isVisible('#steps'),false)
 await go(art);await snap('blind-ui')
 await click('save');assert.match(await get('notice'),/作答/)
 for(const q of [art,kit,...picks]){
   await go(q)
   const answer=keys.get(q.id).answer
   if(q.format==='number')await p.fill('#solution input',answer)
   else for(const [i,c] of [...answer].entries())await p.locator(i&&q.format==='match'?'#reason button':'#solution button').nth('ABCD'.indexOf(c)).click()
   await click('save')
   assert.ok(!issues.length,issues.join(' '))
 }
 const answers=await download()
 assert.equal(answers.entries.length,5)
 for(const r of answers.entries)assert.equal(keys.get(r.id).answer,r.solution)
 await p.reload()
 await load('import',answers,/已读入/)
 await load('import',answers,/重复/)
 await p.goto(file('02-图解复核.html').href)
 await p.waitForFunction(()=>!document.querySelector('#import').disabled)
 assert.equal(await p.isVisible('#body'),false)
 const wrong=structuredClone(answers);wrong.entries.at(-1).stamp='old'
 await load('import',wrong,/修订/)
 assert.equal(await p.isVisible('#body'),false)
 await load('import',answers,/已读入/)
 await go(art)
 await click('save');assert.match(await get('notice'),/看完/)
 for(let i=1;i<=3;i++){
   await p.locator('#steps button').nth(i).click()
   assert.equal(await get('hint'),keys.get(art.id).steps[i-1])
   if(i===2)await snap('check-ui')
 }
 await click('save');assert.match(await get('notice'),/逐项/)
 for(let i=0;i<3;i++)await p.locator('#checks .bar').nth(i).locator('button').nth(i===1?1:0).click()
 await click('save')
 assert.match(await get('notice'),/分歧/)
 const returns=await download()
 assert.equal(returns.entries[0].drawing,false)
 await p.reload()
 await load('import',answers,/已读入/)
 await load('more',returns,/已读入/)
 await go(art)
 assert.equal(await p.isVisible('#save'),false)
 assert.match(await get('action'),/分歧/)
 for(const [width,height] of [[320,568],[844,390],[1320,780]]){
   await p.setViewportSize({width,height})
   assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
 }
 await go(kit)
 assert.deepEqual(issues,[])
 console.log('PASS 48 books, 4 answer types, privacy, wrong stamp, steps, flag, resume, 3 sizes, offline. Teachers: 0.')
 // Render every current question using the viewer itself. Resolve each of the 154 cue diagrams at each step.
 let drawn=0
 rows.sort((a,b)=>Number(b.id.startsWith('H'))-Number(a.id.startsWith('H')))
 for(let i=0;i<rows.length;i+=200){
   drawn+=await p.evaluate(batch=>{
     const c=document.querySelector('canvas')
     let n=0
     for(const [q,steps] of batch)for(const [level,hint] of steps.entries()){
       try{window.drawQuestion(c,q,level,hint);n++}
       catch(e){throw Error(q.id+' at '+level+' '+e.message)}
     }
     return n
   },rows.slice(i,i+200).map(q=>[q,['',...(q.cue?.art?keys.get(q.id).steps:[])]]))
 }
 assert.equal(drawn,12650+1536*3)
 console.log('PASS rendered',drawn,'canvas states')
}finally{await b.close()}
