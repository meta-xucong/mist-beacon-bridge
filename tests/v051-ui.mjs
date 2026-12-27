// All snapshots are produced by legal local play. Never import a user's profile.
import assert from 'node:assert/strict'
import {mkdirSync} from 'node:fs'
import {launch} from './browser.mjs'
import {island} from './v031-play.mjs'
import {play} from './seas-fixtures.mjs'
import {marks,album,champ} from './v025-fixtures.mjs'
import {solveIssued} from './answer-ui.mjs'
import {question} from '../src/domain/content.ts'
import {lamp,pathHint,exposed} from '../src/domain/reef.ts'
import {crossing} from '../src/domain/crossing.ts'
import {board,stars,drop,surge,lee,tow} from '../src/domain/homeward.ts'
import {printRoute} from '../src/domain/footprints.ts'
import {present} from '../src/ui/model.ts'
import {lesson,lane} from '../src/ui/sealLesson.ts'
const dir='artifacts/v051/interaction'
mkdirSync(dir,{recursive:true})
const b=await launch()
try{
  const t=await island(b,390,844,'v051'),{p,load,read,hit,go,btn,reload}=t
  const snap=async name=>{
    await p.waitForTimeout(115)
    await p.screenshot({path:dir+'/'+name+'.png',scale:'css'})
    const boxes=await p.locator('button[data-action]:enabled').evaluateAll(bs=>bs.map(x=>[x.dataset.action,x.getBoundingClientRect().toJSON()]))
    const {width,height}=p.viewportSize()
    for(const [id,r] of boxes)assert.ok(r.x>=-1&&r.y>=-1&&r.right<=width+1&&r.bottom<=height+1,name+' '+id)
    assert.deepEqual(t.errors,[])
  }
  const resize=async(width,height)=>{await p.setViewportSize({width,height});await p.waitForTimeout(300)}
  const has=async id=>await btn(id).count()>0&&await btn(id).isEnabled()
  const same=async old=>assert.deepEqual(await read(),old)
  const port=async i=>{
    await hit('go-homeward')
    if(!await has('port-'+i))await hit(i===4?'rescueMap':'tideMap')
    await hit('port-'+i)
  }
  const report=s=>s.voyage.homeward.ports[10].run
  await load(champ);await port(10)
  const saved=await read(),full=board(10,report(saved))
  assert.equal(stars(full),3);assert.equal(drop(full),undefined)
  await snap('three-stars')
  await hit('learnSeal-rescue')
  const demo=lesson(present(saved),10,'rescue',report(saved))
  const good=lane(demo.start,'rescue',demo.tool)
  const miss=demo.start.left.findIndex((n,k)=>n&&k!==good)
  await snap('before')
  await hit('sealHit-'+miss);await snap('miss')
  await hit('sealHit-'+good);await snap('hit')
  await resize(844,390);await snap('landscape')
  await hit('aimSeal-rush');await hit('back')
  await snap('side-result');await resize(320,568);await snap('narrow')
  await same(saved)
  await go('learnSeal-rush','trackSeal')
  await snap('selected')
  await hit('sealBook');await go('aimSeal-rescue','back')
  await resize(390,844)
  for(let n=0;n<33;n++){
    const s=await read(),run=s.voyage.homeward.ports[10]?.run
    const a=run?board(10,run):board(10,{edition:33,aid:3,log:''})
    if(a.end)break
    if(n===1){
      await snap('opportunity')
      await hit('duo');await hit('duoMove-10')
      await hit('duoAim-'+surge(a))
      await snap('first-wave');await resize(844,390);await snap('side-duo');await resize(390,844)
      await hit('duoCast-1',480);await snap('spent')
    }else await hit('crystal-'+a.step+'-'+surge(a),385)
  }
  const rush=await read(),first=board(10,report(rush))
  assert.equal(drop(first),'rush')
  assert.equal(stars(first),2)
  await snap('two-stars')
  console.log('Wind eye [stars, steps, hearts, pearls, drop]',[full,first].map(r=>[stars(r),r.step,r.hearts,r.pearls,drop(r)]))
  await go('learnSeal-rescue')
  await snap('standalone')
  await hit('back');await same(rush)
  await go('studySeal-rush','back')
  await same(rush)
  await go('learnSeal-rescue','trackSeal')
  for(let n=0;n<33;n++){
    const s=await read(),run=s.voyage.homeward.ports[10]?.run
    const a=run?board(10,run):board(10,{edition:33,aid:3,log:''})
    if(a.end)break
    if(a.step===1)await snap('save-link')
    if(a.wave&&!a.link){
      await snap('second-chance')
      await go('duo','duoMove-10','duoAim-'+lee(a,10))
      await snap('second-wave')
      await hit('duoCast-'+a.step,470)
    }else await hit('crystal-'+a.step+'-'+surge(a),380)
  }
  const result=await read()
  assert.equal(drop(board(10,report(result))),'rescue')
  await snap('both');await reload()
  for(const k of ['rush','rescue'])assert.ok((await read()).voyage.homeward.ports[10][k])
  await load(champ);await port(4);await hit('learnSeal-rescue')
  const ray=lesson(present(champ),4,'rescue',champ.voyage.homeward.ports[4].run)
  await hit('sealHit-'+tow(ray.start));await snap('ray')
  await hit('back')
  console.log('PASS 2 bosses, missed and valid rehearsals, no writes, real retries, both prizes and reload')
  for(const mode of ['light','burst','lose']){
    const scenario=structuredClone(marks.get('story-1-6'))
    if(mode==='lose')scenario.activity.id=scenario.activity.id.replace('/winch51','')
    await load(scenario);await hit('land')
    for(let n=0;n<44;n++){
      const s=await read(),a=s.activity
      if(a.phase==='won'||a.phase==='lost')break
      if(a.issued){await solveIssued(hit,question(a.issued.item),a.issued);continue}
      if(exposed(a)){await hit('secure-'+exposed(a));continue}
      if(!lamp(a)){await hit('charge');continue}
      if(a.roundsDone===3&&mode==='light'){
        await snap('winch');await reload()
        assert.ok(crossing((await read()).activity).drift)
      }
      if(a.roundsDone===4&&mode==='light'){
        assert.ok(!await has('light')&&await has('guard')&&await has('burst'))
        await snap('catch-crest')
        await hit('compare');assert.ok(!await has('sample-light'));await hit('back')
        await same(s)
      }
      const skill=mode==='lose'||a.roundsDone<3?'light':a.roundsDone===3?mode:pathHint(a)
      await hit(skill,325)
      if(a.roundsDone===3&&mode==='burst')await snap('quick')
    }
    const s=await read(),a=s.activity
    console.log('Bridge',mode,a.phase,a.roundsDone,a.health,a.turns.map(v=>v.skill[0]).join(''))
    assert.equal(a.phase,mode==='lose'?'lost':'won')
    if(mode==='lose'){
      await go('drill-light','drill-guard');await snap('drill');await same(s)
      await hit('again');assert.equal((await read()).activity.roundsDone,0)
    }else assert.ok(crossing(a).missed)
  }
  await load(marks.get('map-1-1'))
  await go('arcade','findMoreCrew','seek-F10')
  await resize(844,390);await snap('side-field');await resize(390,844)
  await snap('locked');assert.ok(!await has('findSail'))
  assert.equal(await p.locator('[data-action^="print-"]').count(),0)
  await hit('seekReady');assert.ok(!!await p.locator('[data-action^="print-"]').count())
  await load(album)
  for(const [width,height] of [[320,568],[844,390],[1366,768],[390,844]]){
    await resize(width,height);await snap('map-'+width)
  }
  await go('arcade','games-1')
  await snap('zero-menu');await go('findMoreCrew','seek-F04');await snap('zero')
  const path=printRoute('F04')
  for(let n=0;n<2;n++)await hit('print-F04-'+n+'-'+path[n])
  await snap('paw');await hit('pawMeet');await snap('first-stamp')
  assert.equal(present(await read()).field.find(a=>a.id==='F04').found.length,3)
  await hit('back');await snap('one-menu')
  assert.ok(!await has('pawMeet'))
  await hit('back');await reload()
  assert.equal(present(await read()).field.filter(a=>a.found.length===3).length,1)
  const g=play(album);g.act('crew')
  for(const v of present(g.state).field){
    for(const [action,key] of [...v.route+'*'].entries())g.act('followPrint',{family:v.id,key,action})
  }
  g.act('harbor')
  await load(g.state)
  await go('arcade','games-1','findMoreCrew');await snap('all-stamps')
  await t.close()
  console.log('PASS preview, direct return, 0/1/10 stamps, reload and 4 layouts')
}finally{await b.close()}
