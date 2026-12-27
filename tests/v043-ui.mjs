import assert from 'node:assert/strict'
import {chartFor,replay,strike,achieved} from '../src/domain/festival.ts'
import {wardrobe} from '../src/domain/outfits.ts'
import {play} from './seas-fixtures.mjs'
import {resolve} from 'node:path'
import {launch} from './browser.mjs'
import {fleet} from './v039-crew.mjs'
import {island} from './v031-play.mjs'
import {perfect,raceJourney} from './v043-route.mjs'

const b=await launch()
try{
  const w=Number(process.argv.find(a=>/^\d+$/.test(a))||320)
  const t=await island(b,w,w===320?568:w===390?844:768,'festival-'+w,w===320)
  const g=fleet()
  await t.load(g.state,resolve('dist/雾海灯塔队-V0.42.html'))
  const old=await t.read()
  assert.match(await t.p.title(),/0\.42\.0/)
  await t.reload()
  assert.match(await t.p.title(),/0\.43\.0/)
  assert.deepEqual((await t.read()).voyage,old.voyage)
  await raceJourney(t)
  await t.go('go-homeward');await t.snap('sea')
  await t.go('raceDoor','fairNext','race-1','back','dropHeat','confirmDrop','back','close')
  assert.equal((await t.read()).voyage.homeward.festival.run,undefined)
  await t.hit('shop');await t.snap('shop')
  await t.hit('raceDoor')
  for(let j=0;j<12;j++)await t.hit('fairNext',135)
  await t.go('raceShop','paint-2');await t.snap('whale')
  await t.go('paintBuy','back','back','harbor')
  assert.equal((await t.read()).voyage.homeward.festival.wear,2)
  if(w===320){
    // Shop with an empty wallet. Going to the race must not strand the player behind the result.
    const empty=play(g.state)
    empty.act('shop')
    for(const item of wardrobe)if(empty.state.growth.shells>=item.price)empty.act('buy',{key:item.id})
    assert.equal(empty.state.growth.shells,0)
    empty.act('harbor')
    await t.load(empty.state)
    await t.go('raceDoor','raceShop','paint-2');await t.snap('empty')
    await t.go('earnPaint','race-0')
    const c=chartFor(empty.state.day)
    function find(b,pred){
      if(b.end)return pred(b)?'':undefined
      for(const j of [0,1,2]){
        const child=strike(b,j)
        if(!child)continue
        const path=find(child,pred)
        if(path!==undefined)return j+path
      }
    }
    for(const id of ['lost','slow']){
      const line=find(replay(c,0,''),b=>id==='lost'?!b.won:b.won&&b.steps>6)
      for(const [k,j] of [...line].entries()){
        if(k===6)await t.snap('seventh')
        await t.hit('aimHeat-'+k+'-'+j)
        await t.hit('fireHeat-'+k,325)
      }
      await t.snap(id)
      assert.equal((await t.read()).growth.shells,id==='lost'?0:15)
      if(id==='lost')await t.hit('reHeat')
    }
    await t.go('raceShop','paint-2','earnPaint','back')
    assert.equal(await t.btn('raceDoor').count(),1)
    console.log('PASS 0 shells, no credit on loss, 7th shot playable, slow victory paid, return to harbor')
  }
  // Reach the three visual milestones through legal plays, including free practice.
  const all=play(g.state)
  all.act('festival',{key:'buy',action:2})
  const day=all.state.day
  for(let c=0;c<12;c++){
    for(const action of [0,1]){
      all.act('festival',{key:'start',area:c,action,option:day})
      const run=all.state.voyage.homeward.festival.run
      for(const [k,option] of [...perfect(c,action)].entries())all.act('festival',{key:'shoot',area:run.id,action:k,option})
    }
    if(c===5||c===11){
      await t.load(all.state)
      await t.go('raceDoor');await t.snap('cups-'+(c+1))
      await t.go('raceShop');await t.snap('honor-'+(c+1))
      await t.go('back','back')
    }
  }
  const snapshot=await t.read()
  assert.equal(achieved(snapshot.voyage.homeward.festival),12)
  assert.equal(snapshot.growth.shells,150)
  console.log('PASS stars, ring and crown on twelve double-perfect course pairs',w)
  assert.deepEqual(t.errors,[])
  await t.close()
}finally{await b.close()}
