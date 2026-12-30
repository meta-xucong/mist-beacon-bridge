import assert from 'node:assert/strict'
import {resolve} from 'node:path'
import {readFileSync,mkdirSync,existsSync} from 'node:fs'
import {build} from 'esbuild'
import {launch} from './browser.mjs'
import {island} from './v031-play.mjs'
import {arrival,star} from './v067-fixtures.mjs'
import {champ} from './v025-fixtures.mjs'
import {question} from '../src/domain/content.ts'
import {coach} from '../src/domain/coaching.ts'
import {keepsake} from '../src/domain/lanterns.ts'
const v93=process.argv.includes('--v093')
const root=v93?'artifacts/v093/':process.argv.includes('--v069')?'artifacts/v069/':'artifacts/v068/'
mkdirSync(root,{recursive:true})
const br=await launch()
try{
 const page=await br.newPage({viewport:{width:720,height:1100}})
 await page.setContent('<style>body{margin:0;background:#03162f}</style><canvas width=720 height=1100></canvas>')
 const bundle=await build({stdin:{resolveDir:process.cwd(),contents:`
 import {Paint} from './src/ui/paint.ts'
 import {originalTask} from './src/ui/quiz.ts'
 import {countDesk} from './src/ui/counting.ts'
 window.show=async({art,list,help})=>{
  const im=new Image();im.src=art;await im.decode()
  const p=new Paint(document.querySelector('canvas').getContext('2d'),{enamel:im})
  const counts=list.map((q,i)=>{
    const u={model:{task:q},marks:help?[0]:[],reduced:true,stack:[]}
    const x=i%2*360,y=Math.floor(i/2)*220
    p.buttons=[];p.box(x+3,y+4,354,212,12,'#092842')
    originalTask(p,u,q.prompt,q.note,help,x+13,y+12,334,197)
    return p.buttons.filter(k=>k.id.startsWith('mark-')).length
  })
  const states=[]
  for(let i=0;i<2;i++){
    p.buttons=[]
    countDesk(p,true,false,i?'0':'',undefined,false,13+360*i,900,334)
    states.push([p.buttons.find(b=>b.id==='sea-zero').label,!!p.buttons.find(b=>b.id==='submitDraft').disabled])
  }
  return {counts,states}
 }`},bundle:true,platform:'browser',write:false})
 await page.addScriptTag({content:bundle.outputFiles[0].text})
 for(const help of [0,2]){
  const list=Array.from({length:8},(_,i)=>question('Q_math_1a_rjb_practice_shells_v'+(i+1))).map(q=>({...q,note:coach(q,help)}))
  const {counts,states}=await page.evaluate(a=>window.show(a),{art:'data:image/png;base64,'+readFileSync('assets/enamel.png','base64'),list,help})
  assert.deepEqual(counts,Array(8).fill(10))
  assert.deepEqual(states,[['选 0',true],['已选 0',false]])
  await page.screenshot({path:root+'group-'+help+'.png'})
 }
 await page.close()
 console.log('PASS T144 eight story cards and choose zero')
 const {p,btn,load,hit,reload,read,close}=await island(br,390,844,'compare',false)
 const go=async(...ids)=>{
   for(const id of ids){
     if(v93&&/^(pool|oar)-/.test(id)){
       const key=id.startsWith('pool-')?'editPool':'editOar'
       if(await btn(key).count())await hit(key)
     }
     await hit(id)
   }
 }
 const shot=async id=>{await p.waitForTimeout(320);await p.screenshot({path:root+'compare/'+id+'.png',scale:'css'})}
 const get=async()=>(await read()).voyage.lanterns
 const row=async path=>{for(const c of path){
    const live=(await get()).live
    await hit('paddle-'+live.water+'-'+live.path+'-'+parseInt(c,12),335)
 }}
 const race=async(w,pilot,path,id)=>{
   if((await btn('lightAgain').count()))await hit('lightAgain')
   await go('pool-'+w,'oar-'+pilot,'lightLaunch')
   await row(path)
   await shot(id)
   const l=await get();assert.equal(l.last.path,path)
   return keepsake(l.last)
 }
 const s=star(champ)
 await load(s)
 await go('arcade','lampNight')
 await shot('launch')
 await race(0,'F01','59ab','first')
 await race(0,'F01','0159ab','better')
 await race(0,'F01','59ab','behind')
 await race(0,'F03','0126ab','tie')
 await race(0,'F01','0159ab','same')
 assert.equal((await get()).best[1].path,'0159ab')
 await go('lightAgain','pool-0','bank-1')
 await shot('route')
 await hit('aimBank')
 await go('oar-F02','lightLaunch')
 await row('56')
 await shot('fork')
 await row('2')
 await shot('miss')
 await hit('moorBack-562',395)
 await shot('undo')
 await hit('newCrew')
 const progress=await get()
 await shot('ask')
 await hit('rowOn')
 assert.deepEqual(await get(),progress)
 await hit('newCrew')
 await reload()
 await go('arcade','lampNight')
 assert.deepEqual(await get(),progress)
 assert.equal(await btn('dock-0-56').count(),0)
 await go('newCrew','dock-0-56')
 assert.deepEqual((await get()).best,progress.best)
 assert.ok(!(await get()).live)
 await shot('returned')
 for(const assisted of [true,false]){
   await load(s)
   await go('arcade','lampNight')
   const tag=assisted?'assist':'optimal'
   const bestPaths=['5123','0159ab','89a623','8956ab','5123','59ab']
   let cost=0,total=0
   for(let i=0;i<6;i++){
     const path=assisted?(i%2?'01267b':'012673'):bestPaths[i]
     const pilot=assisted?'F02':['F03','F01','F01','F01','F02','F01'][i]
     const entry=await race(i>>1,pilot,path,tag+i)
     assert.equal(entry.assist,assisted)
     assert.equal(entry.total,3)
     cost+=entry.steps;total+=entry.caught.length
   }
   assert.deepEqual([cost,total],assisted?[36,12]:[30,18])
   await reload()
   await go('arcade','lampNight')
   if(v93)await hit('editPool')
   assert.match(await btn('pool-2').getAttribute('aria-label'),/^水面 3，已选/)
   for(const water of [0,1,2]){
     const label=await btn('pool-'+water).getAttribute('aria-label')
     assert.equal(label.split('星伴补一盏').length-1,assisted?2:0)
     assert.equal(label.split('最短').length-1,assisted?0:2)
   }
   await go('pool-0','oar-F01')
   await shot(tag+'-menu')
   const after=await read()
   assert.equal(Object.keys(after.voyage.lanterns.best).length,6)
   assert.deepEqual(after.study,s.study);assert.deepEqual(after.growth,s.growth)
   for(let i=0;i<6;i++){
     await go('pool-'+(i>>1),'bank-'+(i%2))
     await shot(tag+'-book-'+i)
     await hit('closeTrail')
   }
   assert.deepEqual(await read(),after)
   console.log('PASS T146',tag,cost,total,'six read-only charts')
 }
 const prev=resolve('dist/雾海灯塔队-V0.67.0.html')
 const old=arrival('escort')
 const upgrade=existsSync(prev)
 await load(old,upgrade?prev:undefined)
 await go('arcade','lampNight','pool-0','oar-F01','lightLaunch')
 await row('5673')
 await go('lightAgain','lightLaunch');await row('8951267')
 const long=await get()
 await reload()
 await go('arcade','lampNight')
 assert.deepEqual(await get(),long)
 await go('newCrew','dock-0-8951267')
 const kept=await get()
 assert.deepEqual(kept.best,long.best)
 assert.ok(!kept.live)
 await shot('old')
 await close()
 console.log('PASS',upgrade?'V0.67 upgrade':'current version reload (no V0.67 HTML available)','first island recovered with best and seven-step pending run, return crew')
}finally{await br.close()}
