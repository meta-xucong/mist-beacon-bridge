// Run after the two fresh journals in campaign:v09911. No user account or phone.
import {island} from './v031-play.mjs'
import {launch} from './browser.mjs'
import {champ} from './v025-fixtures.mjs'
import {readFileSync,mkdirSync,writeFileSync} from 'node:fs'
import {solveIssued} from './answer-ui.mjs'
import {question} from '../src/domain/content.ts'
import {passage,orderFor} from '../src/domain/seas.ts'
import {board,fire} from '../src/domain/homeward.ts'
import {forecast} from '../src/ui/portGuide.ts'
import {tidePath} from '../src/domain/currents.ts'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'

process.argv.push('--visual11')
const base='artifacts/v09911/'
const state=(id,group='touch-fast')=>JSON.parse(readFileSync(base+group+'/'+id+'.json','utf8'))
const b=await launch(),only=process.argv.find(x=>x.startsWith('--only='))?.slice(7)
const run=k=>!only||only.includes(k)
const size=async(p,width,height)=>{await p.setViewportSize({width,height});await p.waitForTimeout(340)}
const find=(p,selector)=>p.locator('[data-action^="'+selector+'"]:enabled').first().getAttribute('data-action',{timeout:5000})
try{
 if(run('a')){
   const {p,load,go,hit,snap,read,close}=await island(b,390,844,'crew')
   await load();await go('start','sample-F02')
   const begin=await read()
   await snap('damage')
   for(const i of [1,2,3]){
     await go('compare-'+i,'trialCast');await snap('try'+i)
     await hit('trialCast');assert.deepEqual(await read(),begin)
   }
   await size(p,568,320);await snap('try-wide')
   const first=state('before-1-1-claim')
   for(const [id,leader] of [['firstMate','F04'],['claim','F02']]){
     await size(p,390,844);await load(first)
     await snap('together')
     const rect=await p.locator('[data-action="'+id+'"]').boundingBox()
     await p.mouse.move(rect.x+rect.width*.5,rect.y+rect.height*.5)
     await p.mouse.down();await p.waitForTimeout(230);await snap('hand-'+leader)
     assert.deepEqual((await read()).growth,first.growth)
     await p.mouse.move(3,7,{steps:4});await p.mouse.up();await p.waitForTimeout(190)
     assert.deepEqual((await read()).growth,first.growth)
     await hit(id,610)
     const next=await read()
     assert.deepEqual([...next.growth.squad].sort(),['F02','F04'])
     assert.equal(next.growth.squad[0],leader)
     assert.equal(next.study.history.length,first.study.history.length)
     await snap('port-'+leader)
     await hit('sail-1-2',530)
     await snap('next-'+leader)
     assert.equal((await read()).growth.squad[0],leader)
   }
   console.log('PASS three real trial casts and replays, both captains keep the same two pets')
   await close()
 }
 if(run('b')){
   const {p,load,hit,snap,read,btn,reload,close}=await island(b,390,844,'relay')
   const seed=state('arrival-3-2')
   await load(seed)
   for(const [w,h] of [[320,568],[568,320],[844,390],[390,844]]){
     await size(p,w,h)
     const choice=await find(p,'quickCrew-'),a=await btn(choice).boundingBox()
     await snap('cost-'+w)
     // Move away before releasing. Verify both preview and rollback with live controls.
     await p.mouse.move(a.x+a.width*.5,a.y+a.height*.5)
     await p.mouse.down();await p.waitForTimeout(180)
     await snap('peek-'+w)
     await p.mouse.move(8,5,{steps:3});await p.mouse.up()
     await p.waitForTimeout(320)
     const after=await read()
     assert.deepEqual(after.activity,seed.activity)
     assert.deepEqual(after.study,seed.study)
     const z=await btn(choice).boundingBox();assert.deepEqual(a,z)
   }
   const who=await find(p,'quickCrew-')
   await hit(who,550)
   if(await btn('cancelMateBack').count()){
      await snap('confirm')
      await hit('cancelMateBack')
      assert.deepEqual((await read()).activity,seed.activity)
      await hit(who);await hit(await find(p,'takeMate-'),520)
   }
   const swap=await read()
   assert.equal(swap.activity.active,who.split('-')[1])
   assert.equal(swap.activity.roundsDone,0)
   assert.deepEqual(swap.study,seed.study)
   await snap('swap')
   await reload()
   assert.deepEqual((await read()).activity,swap.activity)
   await snap('restored')
   console.log('PASS drag-out cancel, unchanged slots, real crew change and reload in four layouts')
   await close()
 }
 if(run('c')){
   const {p,load,hit,snap,read,btn,go,close}=await island(b,390,844,'ice')
   await load(champ);await go('go-homeward','port-7');await hit('retryPort',700);await snap('rain')
   await hit('crystal-0-1',820)
   const start=await read(),run=start.voyage.homeward.ports[7].run,cur=board(7,run)
   const ids=await p.locator('[data-action^="baton-"]:enabled').evaluateAll(bs=>bs.map(b=>b.dataset.action))
   const id=ids.find(key=>forecast(cur,...key.split('-').slice(-3).map(Number)).damage.every(n=>n>0))
   assert.ok(id,'at least one three-lane move')
   const [f,j,tool]=id.split('-').slice(-3).map(Number),guess=forecast(cur,f,j,tool)
   for(const [w,h] of [[320,568],[844,390],[390,844],[568,320]]){
     await size(p,w,h);await snap('play-'+w)
     const r=await btn(id).boundingBox()
     await p.mouse.move(r.x+r.width*.5,r.y+r.height*.5);await p.mouse.down()
     await p.waitForTimeout(210);await snap('aim-'+w)
     assert.deepEqual(await read(),start)
     if(w!==568)await p.mouse.move(4,7,{steps:2})
     await p.mouse.up();await p.waitForTimeout(550)
   }
   const actual=await read(),end=board(7,actual.voyage.homeward.ports[7].run)
   assert.deepEqual(end,fire(cur,f,j,tool));assert.deepEqual(actual.study,start.study)
   assert.deepEqual(end.left,cur.left.map((n,i)=>Math.max(0,n-guess.damage[i])))
   await snap('fired')
   console.log('PASS ice rain, one release hits three visible lanes',cur.left,guess.damage,end.left)
   await close()
 }
 if(run('d')){
   const {p,load,hit,snap,read,btn,reload,close}=await island(b,320,568,'locks')
   for(const [id,value] of [['carry-letter',true],['signal',false]]){
     const before=state('scene-2-6-3-carry')
     await load(before)
     await snap('choice');await hit(id,600)
     const s=await read()
     assert.equal(!!s.activity.sea.carry,value)
     assert.equal(s.activity.knots,0);assert.equal(s.activity.roundsDone,before.activity.roundsDone)
     await reload()
     assert.equal(await btn('carry-letter').count(),0)
     await snap(id+'-after')
     await hit('knot-中');assert.equal((await read()).activity.knots,0)
     await hit('knot-左',540);assert.equal((await read()).activity.knots,1)
     assert.equal(await p.locator('[data-action="knot-左"]:enabled').count(),0)
     await snap(id+'-first')
   }
   for(const [key,first] of [['scene-3-6-3-knot-二','二'],['scene-4-6-4-knot-桥','桥']]){
     await load(state(key))
     await snap(first+'-before');await hit('showPath');await snap(first+'-again')
     await hit('knot-'+first,560);assert.equal((await read()).activity.knots,1)
     await size(p,568,320);await snap(first+'-wide')
     await reload();assert.equal((await read()).activity.knots,1)
     await size(p,320,568)
   }
   console.log('PASS both deliveries, mis-tap, replay, disabled repeat, resize and save recovery')
   await close()
 }
 if(run('e')){
   const {p,load,snap,read,close}=await island(b,390,844,'wind',false)
   const path=base+'motion/';mkdirSync(path,{recursive:true})
   const v=state('arrival-4-1')
   assert.equal(tidePath(v.activity).area,3)
   await load(v);await snap('sail');await p.waitForTimeout(920)
   const hashes=new Set(),when=[],start=Date.now()
   for(let i=0;i<16;i++){
     const wait=start+i*100-Date.now()
     if(wait>0)await p.waitForTimeout(wait)
     when.push(Date.now()-start)
     const png=await p.screenshot({path:path+'frame-'+i+'.png',clip:{x:0,y:501,width:390,height:104},scale:'css'})
     hashes.add(createHash('sha256').update(png).digest('hex'))
   }
   assert.ok(hashes.size>=8)
   assert.deepEqual((await read()).activity,v.activity)
   writeFileSync(path+'ms.json',JSON.stringify(when))
   console.log('PASS wind motion, unique frames',hashes.size,'timestamps',when.join(','))
   await close()
 }
 if(run('f')){
   const {p,load,hit,snap,btn,read,reload,close}=await island(b,390,844,'coast')
   async function move(key){
     await hit(key,460)
     const issued=(await read()).activity.issued
     if(issued)await solveIssued(hit,question(issued.item),issued)
     await p.waitForTimeout(460)
   }
   for(const id of ['2-1','3-2']){
     await load(state('arrival-'+id));const start=await read(),path=tidePath(start.activity)
     await hit('signal',550)
     const after=await read(),now=tidePath(after.activity)
     assert.equal(now.stored,true)
     assert.equal(after.activity.roundsDone,0);assert.deepEqual(after.study,start.study)
     if(id==='2-1')assert.notEqual(path.guide,now.guide)
     await snap(id+'-switch');await reload()
     assert.equal(await btn('signal').count(),0)
     if(id==='3-2'){
       await move('light');assert.equal(tidePath((await read()).activity).guide,'guard')
       await snap(id+'-warm')
       await move('guard');assert.ok(tidePath((await read()).activity).saved)
     }
   }
   for(const [previous,node] of [['3-6','4-1'],['4-5','4-6']]){
     await load(state('before-'+previous+'-sail-'+node))
     await hit('sail-'+node,480)
     await hit('land-coast',600)
     const before=await read()
     assert.equal(before.activity.sea.coast,true)
     await hit('signal',620)
     await snap(node+'-light')
     await move('light')
     const a=(await read()).activity
     assert.equal(passage(a).boats,2)
     await snap(node+'-escort')
     if(node==='4-6'){
       for(let i=0;i<7&&!await btn('knot-星').count();i++){
         const {energy,roundsDone}= (await read()).activity
         await move(energy===2?'burst':roundsDone%2?'guard':'light')
       }
       const order=orderFor((await read()).activity)
       assert.deepEqual(order,['星','火','月','桥'])
       for(const [i,key] of order.entries()){
         await snap('reverse-'+i);await hit('knot-'+key,510)
         assert.equal((await read()).activity.knots,i+1)
       }
     }
   }
   console.log('PASS mirror rotates once, keep-fire guard rescue, coastal lantern rescue, reverse star chart')
   await close()
 }
}finally{await b.close()}
