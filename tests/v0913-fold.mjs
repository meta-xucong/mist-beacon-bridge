import {resolve} from 'node:path'
import assert from 'node:assert/strict'
import {launch,readScenes} from './browser.mjs'
import {island,current} from './v031-play.mjs'
import {normal,beats,use} from './v076-fixtures.mjs'
import {marks} from './v025-fixtures.mjs'

const br=await launch()
try{
 const {p,btn,read,load,hit,reload,snap,close}=await island(br,390,844,'receipts',true)
 const old=resolve('dist/雾海灯塔队-V0.91.2.html')
 const ids=()=>p.locator('button[data-action]:enabled').evaluateAll(bs=>bs.map(b=>b.dataset.action))
 const restore=async(s,page=current)=>{await load(s,page);await readScenes(p)}
 for(const [s,name] of [[marks.get('friend'),'recruit'],[marks.get('net-1'),'port']]){
   const port=name==='port'
   const open=async file=>{
     await restore(s,file)
     if(port){await hit('go-homeward');await hit('port-1',580)}
   }
   if(process.argv.includes('--compare')){
     await open(old)
     await snap('old-'+name)
   }
   await open(current)
   const key=port?'showPort':'showLoot',first=await ids(),before=await read()
   await snap(name)
   console.log(name,first)
   const stale=await btn(key).elementHandle()
   await hit(key,440)
   const second=await ids()
   assert.ok(second.includes('foldBack')&&!second.includes(key))
   if(port)assert.ok(second.includes('testBest'))
   await stale.evaluate(e=>e.click())
   await p.waitForTimeout(320)
   assert.deepEqual(await ids(),second)
   assert.deepEqual(await read(),before)
   await snap('detail-'+name)
   for(const [width,height] of [[320,568],[640,294],[844,390],[1366,768],[390,844]]){
     await p.setViewportSize({width,height});await p.waitForTimeout(260)
     await snap(name+'-'+width)
   }
   await hit('foldBack')
   assert.deepEqual(await ids(),first)
   await btn(key).evaluate(b=>{b.click();b.click()})
   await p.waitForTimeout(430)
   assert.deepEqual(await ids(),second)
   assert.deepEqual(await read(),before)
   await reload()
   await readScenes(p)
   if(port){await hit('go-homeward');await hit('port-1',430)}
   assert.ok((await ids()).includes(key))
   assert.deepEqual((await read()).voyage,before.voyage)
   console.log('PASS stale and double click, reload, folding',name)
 }
 // Same second round as the old disabled threshold. See the actual attack
 // controls before and after a legal switch, without spending a turn.
 for(const n of ['2-3','2-5','3-1','3-3']){
   const g=normal(n)
   const first=beats(g.state.activity,(n==='2-3'||n==='3-1'))
   use(g,...first[0])
   for(const [version,page] of [['old',old],['new',current]]){
     if(version==='old'&&!process.argv.includes('--compare'))continue
     await restore(g.state,page)
     const key=(await ids()).find(x=>x==='quickCrew-'+first[1][0])
     if(key)await hit(key,430)
     const choices=await ids()
     await snap(version+'-'+n)
     const text=await p.locator('[data-action="invite"]').evaluateAll(nodes=>nodes.map(n=>n.getAttribute('aria-label')))
     console.log(version,n,choices.filter(k=>/^(light|guard|burst)$/.test(k)),text)
     if(page===current)assert.deepEqual(text,[])
   }
 }
 await close()
}finally{await br.close()}
