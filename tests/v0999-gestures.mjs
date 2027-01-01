import assert from 'node:assert/strict'
import {launch} from './browser.mjs'
import {island} from './v031-play.mjs'
import {play} from './seas-fixtures.mjs'
import {normal,use,readArg} from './v076-fixtures.mjs'
import {readFileSync} from 'node:fs'
import {present} from '../src/ui/model.ts'
import {allQuestions} from '../src/domain/content.ts'
import {solveIssued} from './answer-ui.mjs'
const prepare=(node,route,prev)=>{
 const source=JSON.parse(readFileSync('artifacts/v0999/verified/'+route+'/before-'+prev+'-sail-'+node+'.json'))
 return normal(node,play(source).act('sail',{node}),'coast993')
}
const browser=await launch()
try{
 const {p,read,btn,load,snap,hit,close}=await island(browser,390,844,'gestures',false)
 const live=async()=>p.locator('button[data-action]:enabled').evaluateAll(xs=>xs.map(x=>x.dataset.action))
 const session=await p.context().newCDPSession(p)
 const guard=prepare('2-1','desktop-escort','1-6')
 const g=prepare('3-2','touch-fast','3-1')
 await load(g.state)
 const center=async id=>{
   const b=await btn(id).boundingBox()
   assert.ok(b,id+' '+(await live()).join(','))
   return {x:b.x+b.width/2,y:b.y+b.height/2}
 }
 const touch=(type,point)=>session.send('Input.dispatchTouchEvent',{type,touchPoints:point?[{...point,id:1}]:[]})
 await p.waitForTimeout(900)
 const first=await read()
 const a=await center('quickCrew-F04'),b=await center('light')
 for(const [end,point] of [['touchCancel',b],['touchEnd',{x:1,y:30}]]){
   await touch('touchStart',a);await touch('touchMove',point)
   await p.waitForTimeout(135);await touch(end)
   await p.waitForTimeout(290)
   assert.deepEqual(await read(),first)
 }
 console.log('PASS touch cancellation and release off card do not change the save')
 await hit('quickCrew-F04',450);await hit('light',690)
 const pending=(await read()).activity.issued
 if(pending)await solveIssued(hit,allQuestions.find(q=>q.id===pending.item),pending)
 const issued=await read()
 assert.equal(issued.activity.active,'F04')
 assert.equal(issued.activity.roundsDone,1)
 assert.equal(issued.activity.fog,30);assert.equal(issued.activity.health,36)
 console.log('PASS tap fallback and committed preview')
 use(guard,guard.state.activity.active,'light')
 use(guard,guard.state.activity.active,'guard')
 guard.act('attack',readArg(guard.state.activity,'light'))
 assert.ok(present(guard.state).reply?.again)
 // Hold the test clock until the restored position has gone into the background.
 const at=Date.now()
 await p.clock.setFixedTime(new Date(at))
 await load(guard.state)
 await p.evaluate(()=>window.dispatchEvent(new PageTransitionEvent('pagehide',{persisted:true})))
 await p.clock.setFixedTime(new Date(at+1500))
 await p.waitForTimeout(970)
 const asleep=await read()
 assert.equal(asleep.activity.roundsDone,3)
 await p.evaluate(()=>window.dispatchEvent(new PageTransitionEvent('pageshow',{persisted:true})))
 await p.clock.setFixedTime(new Date(at+3000))
 await p.waitForTimeout(1100)
 // Waking presents the pause menu. Only the player can resume play.
 assert.ok((await live()).includes('close'))
 assert.equal((await read()).activity.roundsDone,3)
 await hit('close',200)
 await p.clock.setFixedTime(new Date(at+4500))
 await p.waitForTimeout(1250)
 const after=await read()
 assert.equal(after.activity.roundsDone,4,(await live()).join(','))
 assert.equal(after.rev,asleep.rev+1);assert.deepEqual(after.study,asleep.study)
 await p.waitForTimeout(720)
 assert.deepEqual(await read(),after)
 await snap('once')
 console.log('PASS simulated pagehide stops the forced stroke, pageshow completes it once without another question')
 await session.detach();await close()
}finally{await browser.close()}
