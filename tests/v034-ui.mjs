import assert from 'node:assert/strict'
import {launch} from './browser.mjs'
import {album,marks} from './v025-fixtures.mjs'
import {play} from './seas-fixtures.mjs'
import {printRoute} from '../src/domain/footprints.ts'
import {drills,needsPractice} from '../src/domain/companions.ts'
import {decoration} from '../src/domain/content.ts'
import {board} from '../src/domain/homeward.ts'
import {island} from './v031-play.mjs'
import {valid} from '../src/domain/game.ts'

const b=await launch()
async function check(w,h){
  const t=await island(b,w,h,'proof'+w,w===320)
  const {p,hit,btn,read,go,snap,load,reload}=t
  const shot=async name=>{
    await snap(name)
    const boxes=await p.locator('button[data-action]:enabled').evaluateAll(bs=>bs.map(b=>[b.dataset.action,b.getBoundingClientRect().toJSON()]))
    for(const [k,[id,a]] of boxes.entries())for(const [j,z] of boxes.slice(k+1)){
      const overlap=Math.min(a.right,z.right)-Math.max(a.left,z.left)>1&&Math.min(a.bottom,z.bottom)-Math.max(a.top,z.top)>1
      assert.ok(!overlap,name+' overlap '+id+' / '+j)
    }
  }
  try{
    await load(marks.get('map-1-2'))
    await hit('crew');await shot('empty')
    await hit('empty-2');await shot('seek')
    const path=printRoute('F04')
    await hit('print-F04-0-'+path[0]);await shot('second');await reload()
    await go('findMore','print-F04-1-'+path[1])
    await shot('found')
    await hit('findSail')
    assert.equal((await read()).activity.node,'1-2')
    await load(marks.get('map-2-1'))
    await hit('shop');await shot('rack')
    const base=await read()
    await hit('tryOn-whale')
    assert.ok(await btn('buy-whale').isDisabled())
    await shot('saving')
    await go('takeOff','page-1','tryOn-fin')
    assert.ok(await btn('buy-fin').isDisabled())
    assert.deepEqual(await read(),base)
    await go('takeOff','page-2','page-3','page-0','tryOn-flag','buy-flag','tryOn-star','buy-star')
    await shot('crab')
    await hit('conduct-flag');await shot('flock')
    await go('tryOn-star','returnItem');await shot('refund')
    await go('keepItem','takeOff')
    assert.equal((await read()).growth.shells,0)
    await go('tryOn-star','returnItem','giveBack')
    assert.equal((await read()).growth.shells,30)
    const old=play(album)
    old.act('shop')
    for(const item of decoration)old.act('buy',{key:item.id})
    await load(old.state)
    await go('tryOn-flag','returnItem','giveBack','tryOn-star','returnItem','giveBack','page-1','tryOn-pearl','returnItem','giveBack')
    await go('tryOn-whale','buy-whale');await reload();await shot('whale')
    assert.equal((await read()).growth.shells,0)
    assert.ok((await read()).voyage.wear.includes('whale'))
    const g=play(album);g.act('crew')
    for(const family of ['F02','F04']){
      if(needsPractice(g.state,family))for(const key of drills[family])g.act('rehearse',{family,key})
      for(const action of [1,2]){
        if(family==='F02'&&action===2)break
        g.act('evolve',{family,action,key:'aboard',option:family==='F04'?'chase':'guard'})
      }
    }
    await load(g.state)
    await hit('findMoreCrew')
    await hit('seek-F04')
    for(const [i,j] of [...path].entries())await hit('print-F04-'+i+'-'+j)
    await shot('paw');await hit('touch-F04',460);await shot('stamp');await hit('back')
    const before=await read()
    await go('evolve-F02','path-chase');await shot('grow')
    await go('previewSkill','spark-2');await shot('aim')
    await hit('spark-0',640);await shot('combo')
    await go('back','path-guard','previewSkill')
    await hit('spark-2',640);await shot('shield')
    await hit('back')
    assert.deepEqual(await read(),before)
    await hit('grow-F02',800);await shot('grown')
    await go('trySkill','path-chase','choosePath','back')
    assert.equal((await read()).voyage.fieldbook.paths.F02,'chase')
    await go('samplePath-F02','path-guard','choosePath','back','harbor','go-homeward','port-0')
    await shot('call')
    await hit('petPower-F02');await shot('arm')
    await hit('crystal-0-2',550)
    await shot('mate')
    const pending=await read()
    const at=s=>board(0,s.voyage.homeward.ports[0].run)
    assert.deepEqual([at(pending).hearts,at(pending).pearls],[3,1])
    await go('petPower-F04','crystal-1-1');await shot('link')
    assert.deepEqual(await read(),pending)
    await reload();await go('go-homeward','port-0','petPower-F04','crystal-1-1')
    await hit('crystal-1-0',550);await shot('duet')
    const s=await read()
    assert.ok(at(s).duet&&valid(s))
    assert.deepEqual(s.study,before.study)
    console.log('PASS',w,h,'track resume, market, preview, stamp, duet',s.voyage.homeward.ports[0].run.log)
  }catch(e){
    console.log(w,h,t.errors)
    await snap('error')
    throw e
  }finally{await t.close()}
}
try{
  console.log('Chrome',b.version(),process.version)
  for(const size of [[320,568],[390,844],[1366,768]])await check(...size)
}finally{await b.close()}
