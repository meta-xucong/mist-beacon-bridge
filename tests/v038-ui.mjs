import {launch,readScenes,status} from './browser.mjs'
import {play,voyage14} from './seas-fixtures.mjs'
import {island} from './v031-play.mjs'
import {board,surge,emptyRoute,emptyRun} from '../src/domain/homeward.ts'
import {present} from '../src/ui/model.ts'
import {sequenceFor} from '../src/ui/plot.ts'
import {mkdirSync,writeFileSync} from 'node:fs'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
const [round='final',width='390',group='all']=process.argv.slice(2),w=+width,h=w===320?568:w===390?844:768
const file=resolve(round==='old'?'dist/雾海灯塔队-V0.38.html':round==='base'?'dist/雾海灯塔队-V0.37.html':'dist/雾海灯塔队-个人题库.html')
assert.match(round,/^[a-zA-Z0-9_-]+$/)
assert.ok(['all','moves','story','sea','action','handoff','last'].includes(group))
assert.ok([320,390,1366].includes(w))
const dir=(process.argv.includes('--v0381')?'artifacts/v0381/':'artifacts/v038/')+round+'-'+width+'/'
mkdirSync(dir,{recursive:true})
const saved=new Map()
voyage14('F02',true,(k,s)=>saved.set(k,s))
const checkpoints=new Map(),g=play(saved.get('album'))
for(let i=0;i<11;i++){
 let old=-1
 for(let n=0;n<33;n++){
   const v=g.state.voyage.homeward??emptyRoute(),b=board(i,v.ports[i]?.run??emptyRun(v))
   if(b.end)break
   if(b.wave!==old)checkpoints.set(i+'-'+b.wave,g.state)
   if(b.wave&&b.turn===1)checkpoints.set(i+'-late',g.state)
   if(b.wave&&b.left.filter(Boolean).length===1)checkpoints.set(i+'-single',g.state)
   old=b.wave
   g.act('expedition',{area:i,action:b.step,option:''+surge(b)+'0',family:'F02',key:'cast'})
 }
}
const browser=await launch()
try{
 const t=await island(browser,w,h,'lens38-'+round,w!==1366),{p,hit,read}=t
 const log={}
 const save=async name=>{
   await p.locator('button[data-action]:enabled').first().waitFor({state:'visible',timeout:8000})
   const data=await p.locator('button[data-action]:enabled').evaluateAll(bs=>bs.map(b=>[b.dataset.action,b.getAttribute('aria-label'),b.getBoundingClientRect().toJSON()]))
   assert.ok(data.length,name)
   for(const [id,,r] of data)assert.ok(r.x>=-1&&r.y>=-1&&r.right<=w+1&&r.bottom<=h+1,id+' @ '+name)
   const a=await read()
   log[name]={buttons:data,heading:await status(p),rev:a.rev}
   await p.screenshot({path:dir+name+'.png',scale:'css'})
   writeFileSync(dir+'steps-'+group+'.json',JSON.stringify(log))
 }
 const load=async(s)=>{assert.ok(s);await t.load(s,file)}
 if(['all','story','moves'].includes(group)){
   for(const id of (group==='moves'?['1-2','1-3','1-4','1-5','2-1','3-1','3-2','4-1','4-6']:['1-1','1-2','1-3','1-4','1-5','1-6','2-1','2-2','2-3','2-4','2-5','2-6','3-1','3-2','3-3','3-4','3-5','3-6','4-1','4-2','4-3','4-4','4-5','4-6'])){
    const s=saved.get('story-'+id)
    await load(s)
    p.manualPlot=true
    for(const part of sequenceFor(present(s),'start').keys()){
      if(group!=='moves'||id==='2-1')await save('scene-'+id+'-'+part)
      await hit('plot-next-start-'+part,205)
    }
    await save('ready-'+id)
    p.manualPlot=false
   }
 }
 if(['all','moves','action'].includes(group)){
   for(const id of ['1-2','1-3','1-4','1-5','2-1','3-1','3-2']){
    const a=play(saved.get('story-'+id))
    a.act('land')
    if(id[0]==='1'){a.act('charge');a.pick()}
    await load(a.state)
    await save('go-'+id)
   }
   for(const id of ['2-6','3-6','4-6']){
     await load(saved.get('lock-'+id))
     await save('plot-'+id)
     await readScenes(p)
     if(await t.btn('carry-letter').count())await hit('signal')
     await save('lock-'+id)
     const before=await read()
     await hit('knot-'+({'2-6':'中','3-6':'一','4-6':'桥'})[id])
     assert.deepEqual(await read(),before)
     await save('wrong-'+id)
   }
   const c=play(saved.get('story-4-6'));c.act('land');c.fight()
   await load(c.state);p.manualPlot=true
   await hit('claim',450)
   await save('sent');await hit('plot-next-homecoming-0');await save('mom')
   p.manualPlot=false
 }
 if(['all','sea'].includes(group)){
   for(const key of ['0-0','1-0','4-0','4-1','10-0','10-1','10-late']){
     const i=Number(key.split('-')[0])
     await load(checkpoints.get(key))
     await hit('go-homeward')
     if(i>4&&await t.btn('tideMap').count())await hit('tideMap')
     p.manualPlot=true; await hit('port-'+i)
     for(let n=0;n<4;n++){
      const k=await p.locator('button[data-action^="plot-next-"]').count()
      if(!k)break
      await save('talk-'+key+'-'+n);await hit('plot-next-sea-'+i+'-'+n)
     }
     p.manualPlot=false
     await save('sea-'+key)
     if(key==='0-0'){await hit('relic-1');await save('hammer')}
     if(key==='10-late'){await hit('relic-3');await save('wind3')}
   }
 }
 if(group==='last'){
   await load(checkpoints.get('10-single'))
   await hit('go-homeward')
   if(await t.btn('tideMap').count())await hit('tideMap')
   await hit('port-10')
   await hit('relic-3')
   const only=p.locator('[data-action^="crystal-"]:enabled')
   assert.equal(await only.count(),1)
   assert.doesNotMatch(await only.getAttribute('aria-label'),/避风|捞珠/)
   await save('wind-single')
 }
 if(group==='handoff'){
   const settle=async()=>{if(w===1366)await p.waitForTimeout(980)}
   for(const id of ['1-6','3-5','3-6']){
     const s=saved.get('story-'+id)
     await load(s)
     p.manualPlot=true
     for(const part of sequenceFor(present(s),'start').keys()){
       if(w===1366&&id==='3-6')await save('early-'+part)
       await settle()
       await save('scene-'+id+'-'+part)
       await hit('plot-next-start-'+part,205)
     }
     await save('ready-'+id)
     p.manualPlot=false
   }
   const boss=play(saved.get('story-1-6'))
   boss.act('land')
   let beforeAnchor
   boss.fight((s,m)=>{if(!beforeAnchor&&m.reef?.ready==='anchor')beforeAnchor=s})
   await load(beforeAnchor)
   await settle()
   await save('anchor')
   await readScenes(p)
   await save('mooring')
   p.manualPlot=true
   await hit('secure-anchor',235)
   if(w===1366)await save('fork-early')
   await settle()
   await save('fork')
   assert.equal((await read()).rev,beforeAnchor.rev+1)
   p.manualPlot=false
   await readScenes(p)
   await save('held')
   const secured=await read()
   await t.reload(file)
   await readScenes(p)
   assert.deepEqual((await read()).activity,secured.activity)
   assert.equal(await t.btn('secure-anchor').count(),0)
   await save('held-again')
   await load(saved.get('lock-3-6'))
   await settle()
   await save('plot-3-6')
   await readScenes(p)
   if(await t.btn('carry-letter').count())await hit('signal')
   await save('lock-3-6')
   const before=await read()
   await hit('knot-一')
   assert.deepEqual(await read(),before)
   await save('wrong-3-6')
   for(const [i,n] of [...'二一三'].entries()){
     await hit('knot-'+n,400)
     assert.equal((await read()).activity.knots,i+1)
     await save('kiln-'+(i+1))
     if(i===0){await t.reload(file);await readScenes(p);await save('kiln-again')}
   }
   for(const key of ['10-1','10-late']){
     await load(checkpoints.get(key))
     await hit('go-homeward')
     if(await t.btn('tideMap').count())await hit('tideMap')
     await hit('port-10')
     await settle()
     await save('sea-'+key)
     if(key==='10-late'){
       const active=await read()
       // Capture the actual canvas readout in this isolated page. The last
       // repeated frame must agree with the action equation, even on mute.
       const numbers=()=>p.evaluate(()=>window.drawn.filter(x=>/^[−剩]\d+$/.test(x)).slice(-6))
       await p.evaluate(()=>{
         const draw=CanvasRenderingContext2D.prototype.fillText
         window.drawn=[]
         CanvasRenderingContext2D.prototype.fillText=function(...args){
           const s=String(args[0])
           if(/^[−剩]\d+$/.test(s)){
             window.drawn.push(s)
             if(window.drawn.length>24)window.drawn.shift()
           }
           return draw.apply(this,args)
         }
       })
       await hit('relic-3')
       await save('wind3')
       await hit('relic-1')
       await hit('relic-3')
       assert.deepEqual(await read(),active)
       await save('wind3-again')
       const parts=['−3','剩2','−1','剩5','−1','剩4']
       if(round!=='old')assert.deepEqual(await numbers(),parts)
       const center=async b=>{const r=await b.boundingBox();return [r.x+r.width/2,r.y+r.height/2]}
       const gem=p.locator('[data-action^="crystal-"]:enabled').last()
       const move=async b=>p.mouse.move(...await center(b),{steps:4})
       await move(t.btn('relic-3'));await p.mouse.down()
       await move(gem);await p.waitForTimeout(120)
       await save('wind-drag')
       if(round!=='old')assert.deepEqual(await numbers(),['−1','剩4','−1','剩5','−2','剩3'])
       await p.mouse.move(2,2,{steps:3});await p.mouse.up()
       await p.waitForTimeout(180)
       assert.deepEqual(await read(),active)
       await save('wind-cancel')
       if(round!=='old')assert.deepEqual(await numbers(),parts)
       const cast=await p.locator('[data-action^="crystal-"]:enabled').first().getAttribute('data-action')
       await hit(cast,335)
       assert.equal((await read()).rev,active.rev+1)
       await save('wind-next')
     }
   }
 }
 await t.close()
 console.log(round,w,group,Object.keys(log).length,'accepted frames')
}finally{await browser.close()}
