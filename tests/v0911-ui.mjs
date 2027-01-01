import assert from 'node:assert/strict'
import {resolve} from 'node:path'
import {writeFileSync,existsSync} from 'node:fs'
import {launch,readScenes} from './browser.mjs'
import {island,current} from './v031-play.mjs'
import {album} from './v025-fixtures.mjs'
import {play} from './seas-fixtures.mjs'
import {normal,beats,use,next,purple,readArg} from './v076-fixtures.mjs'
import {board,surge} from '../src/domain/homeward.ts'
import {present} from '../src/ui/model.ts'
import {watchReward} from '../src/domain/mentoring.ts'
import {scores} from '../src/domain/pennants.ts'
const br=await launch(),counts={},older=resolve('dist/雾海灯塔队-V0.91.0.html')
const stagedBow=['--v094','--v095','--v096','--v097','--v098','--v099'].some(flag=>process.argv.includes(flag))
const holdPreview=stagedBow||process.argv.includes('--v093')
const compare=process.argv.includes('--compare')&&existsSync(older)
try{
 for(const version of compare?['before','after']:['after']){
 const old=version==='before'
 const {p,btn,read,hit,load,snap,reload,close}=await island(br,390,844,'check-'+version,true)
 const file=old?older:current
 const ids=()=>p.locator('button[data-action]:enabled').evaluateAll(rows=>rows.map(q=>q.dataset.action))
 const shoot=async(key,ms)=>{
   const saved=await read()
   await hit('shoot-'+key,240)
   if(!old&&stagedBow){
     const fire=(await ids()).find(x=>x.startsWith('fireBow-')&&x.endsWith('-'+key))
     assert.ok(fire)
     assert.deepEqual(await read(),saved)
     await hit(fire,ms)
   }else await p.waitForTimeout(ms)
 }
 const metric=counts[version]={}
 const view=async n=>{await snap(n);metric[n]=await ids()}
 const preview=async(id,name)=>{
   if(!holdPreview||old)return
   const saved=await read(),keys=await ids()
   const r=await btn(id).boundingBox(),x=r.x+r.width/2,y=r.y+r.height/2
   await p.mouse.move(x,y);await p.mouse.down();await p.waitForTimeout(260)
   await snap('hold-'+name)
   assert.deepEqual(await read(),saved)
   await p.mouse.move(3,3,{steps:6});await p.mouse.up();await p.waitForTimeout(260)
   assert.deepEqual(await ids(),keys)
   assert.deepEqual(await read(),saved)
 }
 const port=async data=>{await load(data,file);await hit('go-homeward');await hit('port-0',350)}
 const resize=async(w,h)=>{await p.setViewportSize({width:w,height:h});await p.waitForTimeout(350)}
 const sizes=async name=>{
  for(const [w,h] of [[320,568],[568,320],[640,294],[844,390],[1366,768],[390,844]]){
   await resize(w,h);await snap(name+'-'+w)
   const buttons=await p.locator('button[data-action]:enabled').evaluateAll(rows=>rows.map(q=>[q.dataset.action,q.getBoundingClientRect().toJSON()]))
   for(const [key,a] of buttons){
    if(!/^(bring-|helmTeam|duo|back|baton-|pilot-|shoot-|archer-)/.test(key))continue
    assert.ok(Math.min(a.width,a.height)>=36,[name,key,w,a.width,a.height].join(' '))
    for(const [other,b] of buttons)if(key!==other){
      const dx=Math.min(a.right,b.right)-Math.max(a.x,b.x),dy=Math.min(a.bottom,b.bottom)-Math.max(a.y,b.y)
      assert.ok(dx<1||dy<1,[name,w,key,other,dx,dy].join(' '))
    }
   }
  }
 }
 const g=play(album)
 g.act('expedition',{key:'portCast',area:0,action:0,family:'F01',option:'00'})
 const second=g.state
 await port(second)
 await view('wheel')
 const before=await read()
 const id=(await ids()).find(k=>k.startsWith('baton-'))
 assert.ok(id)
 if(!old){
  assert.equal((await ids()).filter(k=>k.startsWith('bring-')).length,0)
  for(const k of metric.wheel.filter(k=>k.startsWith('baton-')))await preview(k,k)
  await sizes('wheel')
  const previous=await btn(id).elementHandle()
  await hit('helmTeam');await view('manual');await sizes('manual')
  await previous.evaluate(el=>el.click())
  await p.waitForTimeout(230)
  assert.deepEqual(await read(),before)
  assert.equal(await btn('bring-0').count(),0)
  assert.equal(await btn('duo').count(),1)
  await hit('duo');await view('duo');await hit('duoBack')
  assert.deepEqual(await ids(),metric.manual)
  await hit('back')
  assert.deepEqual(await ids(),metric.wheel)
  await hit('helmTeam');await reload(file)
  await hit('go-homeward');await hit('port-0',400)
  assert.deepEqual(await ids(),metric.wheel)
  assert.deepEqual((await read()).voyage,before.voyage)
 }
 await hit(id,520)
 const committed=await read(),run=committed.voyage.homeward.ports[0].run
 assert.equal(run.log.length,6)
 assert.deepEqual(committed.study,before.study)
 console.log(version,'recommendation',metric.wheel,run.log)
 g.act('expedition',{key:'cast',area:0,action:1,family:'F02',option:'20'})
 await port(g.state)
 await view('pilot')
 const saved=await read(),log=saved.voyage.homeward.ports[0].run
 if(!old){
  await preview(metric.pilot.find(k=>k.startsWith('pilot-')),'pilot')
  await sizes('pilot')
  await hit('helmTeam')
  await view('reserve')
 }
 for(const n of [0,1])assert.equal(await btn('bring-'+n).count(),0)
 await hit('bring-2');await view('chosen')
 assert.deepEqual(await read(),saved)
 await hit('crystal-2-'+surge(board(0,log)),560)
 assert.equal((await read()).voyage.homeward.ports[0].run.log[6],'2')
 console.log(version,'third hand',metric.pilot.length,'manual route commits once')
 for(const [tag,battle] of [['coach',normal('4-4')],['streak',next(purple('3-3'))]]){
   for(const beat of beats(battle.state.activity))use(battle,...beat)
   const state=battle.state,plan=watchReward(state,true),move=readArg(state.activity)
   const id=move.key==='read71'?'read71-2-'+move.family+'-'+move.skill:move.key+'-'+move.family+'-'+move.option
   await load(state,file);await readScenes(p);await view(tag)
   const label=present(state).roster.find(q=>q.id===plan.target)?.name
   await preview(id,tag+'-path')
   await hit(id,810)
   const held=await read()
   assert.equal(present(held).bow.support,plan.target)
   await view(tag+'-aim')
   if(!old){
     await sizes(tag+'-aim')
     const hint=await btn('shoot-star').getAttribute('aria-label')
     assert.ok(hint.includes(label??'保住'))
   }
   const alt=held.activity.party.find(f=>f!==plan.mentor)
   await preview('archer-'+alt,tag+'-alternate')
   await preview('shoot-star',tag+'-reward')
   await preview('shoot-paw',tag+'-paw')
   await hit('archer-'+alt);await view(tag+'-changed')
   const text=await btn('shoot-star').getAttribute('aria-label')
   assert.ok(!text.includes(label??'保住'))
   if(!old&&tag==='streak'&&stagedBow){
     await hit('shoot-star',250)
     const staged=(await ids()).find(id=>id.startsWith('fireBow-'+alt+'-'))
     assert.ok(staged,'alternate archer can confirm')
     await view('alternate-aim')
     await hit('shoot-star',250)
     assert.ok(!(await ids()).includes(staged))
     await hit('shoot-star',250)
     assert.deepEqual(await read(),held)
   }
   await hit('archer-'+plan.mentor)
   if(stagedBow)assert.ok(!(await ids()).some(k=>k.startsWith('fireBow-')))
   assert.deepEqual(await read(),held)
   await shoot('star',710)
   const won=await read()
   assert.equal(won.activity.volley.shot.support,plan.target)
   assert.deepEqual(won.study,state.study)
   if(tag==='streak'){
     assert.deepEqual(won.voyage.rivals['3-3'].race,state.voyage.rivals['3-3'].race)
     if(!old){
       const noSecond=async()=>{
         const actions=await ids()
         for(const id of ['invite','friend','catchMeter'])assert.ok(!actions.includes(id))
         assert.ok(actions.includes('claim'))
       }
       assert.equal(won.activity.volley.released,true)
       assert.ok(!won.activity.joined)
       await noSecond()
       await view('protected')
       await reload(file)
       assert.deepEqual((await read()).activity,won.activity)
       await noSecond()
       await hit('claim')
       assert.equal((await read()).voyage.screen,'map')
       await load(held,file)
       const opened=await read()
       await shoot('paw',300)
       const wrong='bubble-'+((present(held).bow.lane+1)%3)
       await hit(wrong)
       assert.deepEqual(await read(),opened)
       await hit('unhook')
       assert.deepEqual(await read(),opened)
       await shoot('star',680)
       await noSecond()
       await load(held,file);await shoot('paw',300)
       const bubble='bubble-'+present(held).bow.lane
       if((await ids()).includes(bubble))await hit(bubble,740)
       const missed=await read()
       assert.equal(scores(missed.voyage.rivals['3-3'].race).current,0)
       assert.equal(missed.activity.volley.shot.support,undefined)
       assert.equal(missed.activity.joined,true)
       assert.deepEqual(missed.study.history,won.study.history)
       assert.equal(missed.study.bonds.filter(r=>r.run===held.activity.id).length,1)
       assert.equal(Object.keys(missed.growth.families).length,Object.keys(won.growth.families).length+1)
       console.log('PASS 3-3 choose protection at '+scores(won.voyage.rivals['3-3'].race).current+' or rescue at 0, reload, unhook, exit')
       await view('rescue-not-protected')
     }
   }else assert.equal(won.voyage.pets.wins[plan.target][state.activity.node],state.activity.id)
   console.log(version,tag,'switch, restore and verify reward')
 }
 await close()
 }
 if(compare){
   for(const id of ['wheel','pilot']){
     const a=counts.before[id],b=counts.after[id]
     assert.deepEqual(a.filter(k=>k!=='duo'&&!k.startsWith('bring-')),b.filter(k=>k!=='helmTeam'))
     assert.deepEqual(a.filter(k=>k==='duo'||k.startsWith('bring-')),counts.after[id==='wheel'?'manual':'reserve'].filter(k=>k!=='back'))
   }
   writeFileSync(process.argv.includes('--v0912')?'artifacts/v0912/same-save.json':'artifacts/v0911/same-save.json',JSON.stringify(counts,null,2))
 }
 console.log('PASS V0911 panel isolation, back, changed archer, capture vs protection and real costs')
}finally{await br.close()}
