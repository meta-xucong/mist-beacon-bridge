import assert from 'node:assert/strict'
import {launch,readScenes} from './browser.mjs'
import {island} from './v031-play.mjs'
import {rescue} from './v079-fixtures.mjs'
import {normal,beats,use,readArg,next,purple} from './v076-fixtures.mjs'
import {marks} from './v025-fixtures.mjs'
import {present} from '../src/ui/model.ts'
import {watchReward} from '../src/domain/mentoring.ts'
const browser=await launch()
try{
 const {p,hit,snap,btn,read,load,reload,close}=await island(browser,390,844,'focus',true)
 const restore=async s=>{await load(s);await readScenes(p)}
 const resize=async(width,height)=>{await p.setViewportSize({width,height});await p.waitForTimeout(300)}
 const active=()=>p.locator('button:enabled').evaluateAll(a=>a.map(b=>b.dataset.action))
 const test=rescue()
 await restore(test.rope)
 await snap('rope')
 await hit('secure-rope',400)
 assert.equal((await read()).activity.health,test.rope.activity.health)
 assert.equal((await read()).activity.phase,'won')
 console.log('PASS one tap, no heal')
 for(const [name,g] of [['coach',normal('4-4')],['streak',next(purple('3-3'))]]){
  for(const args of beats(g.state.activity))use(g,...args)
  const action=readArg(g.state.activity),reward=watchReward(g.state,true)
  const id=action.key==='read71'?'read71-2-'+action.family+'-'+action.skill:action.key+'-'+action.family+'-'+action.option
  console.log(name,id,reward)
  await restore(g.state)
  for(const size of [[320,568],[640,294],[844,390],[1366,768],[390,844]]){
   await resize(...size)
   await snap(name+'-'+size[0])
   for(const x of await active())if(x?.startsWith('read71-')||x?.startsWith('prism73-')||x?.startsWith('swap-')){
    const v=await btn(x).boundingBox()
    assert.ok(v.height>=35.98&&v.width>=35.98,JSON.stringify([size,x,v]))
   }
  }
  await hit(id,660)
  const halt=await read()
  assert.equal(present(halt).bow.support,reward.target)
  await reload()
  const resumed=await read()
  assert.deepEqual(resumed.activity,halt.activity)
  await snap(name+'-bow')
  const second=halt.activity.party.find(x=>x!==reward.mentor)
  await hit('archer-'+second)
  assert.doesNotMatch(await btn('shoot-star').getAttribute('aria-label'),/保住|带练/)
  assert.deepEqual(await read(),resumed)
  await hit('archer-'+reward.mentor)
  await hit('shoot-star',640)
  const won=await read()
  assert.equal(won.activity.volley.shot.support,reward.target)
  assert.equal(won.activity.outcome,'clear')
  assert.deepEqual(won.study,halt.study)
  await snap(name+'-result')
  await reload()
  assert.deepEqual((await read()).activity,won.activity)
  console.log('PASS',name,'reload, no extra question, shot and result')
 }
 await restore(marks.get('map-2-3'))
 await hit('crew')
 const evolve=(await active()).find(x=>x?.startsWith('evolve-'))
 if(!evolve){await snap('crew');throw Error('evolve not available '+await active())}
 const before=await read()
 await hit(evolve);await hit('path-chase');await snap('evolve')
 await hit('previewSkill');await snap('trial-chase')
 await hit('path-guard');await snap('trial-guard')
 await resize(640,294);await snap('trial-wide')
 await hit('back');await hit('back')
 assert.deepEqual((await read()).growth,before.growth)
 console.log('PASS parallel paths, no change after cancel')
 await close()
}finally{await browser.close()}
