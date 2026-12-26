import assert from 'node:assert/strict'
import {existsSync} from 'node:fs'
import {resolve} from 'node:path'
import {launch} from './browser.mjs'
import {island} from './v031-play.mjs'
import {play,voyage14} from './seas-fixtures.mjs'
import {present} from '../src/ui/model.ts'
import {bridgeDone} from '../src/ui/actionGuide.ts'
import {question} from '../src/domain/content.ts'
import {solve} from './answer-ui.mjs'

const saved=new Map()
voyage14('F02',true,(k,s)=>saved.set(k,s))
const old=resolve('artifacts/v035/prev034.html')
const job=play(saved.get('map-1-3'))
job.act('mission',{key:'F04'});job.act('land')
const busy=node=>{
  const g=play(saved.get('story-'+node))
  g.act('land');g.act('charge');g.pick()
  return g.state
}
const lit=busy('1-2'),boss=busy('1-6')
const browser=await launch()
try{
for(const [w,h,reduce] of [[320,568,true],[390,844,false],[1280,800,true]]){
  const t=await island(browser,w,h,'audit-'+w,reduce)
  const {load,read,hit,reload,btn,p}=t
  const snap=async name=>{
    await t.snap(name)
    const boxes=await p.locator('button[data-action]:enabled').evaluateAll(bs=>bs.map(b=>[b.dataset.action,b.getBoundingClientRect().toJSON()]))
    for(const [k,[id,a]] of boxes.entries())for(const [j,z] of boxes.slice(k+1)){
      const overlap=Math.min(a.right,z.right)-Math.max(a.left,z.left)>1&&Math.min(a.bottom,z.bottom)-Math.max(a.top,z.top)>1
      if(/^(compare|sample-|help|light|guard|burst|back)/.test(id)||/^(compare|sample-|help|light|guard|burst|back)/.test(j))
        assert.ok(!overlap,name+' overlap '+id+' / '+j)
    }
  }
  const shot=async(s,id)=>{
    if(w===320&&existsSync(old)){await load(s,old);await t.snap('old-'+id)}
    await load(s);await snap(id)
  }
  try{
    await shot(saved.get('map-1-2'),'map')
    await shot(lit,'rope')
    const before=await read()
    const box=await btn('light').boundingBox()
    await p.mouse.move(box.x+box.width*.5,box.y+box.height*.5)
    await p.mouse.down();await p.waitForTimeout(120);await snap('hold')
    await p.mouse.move(5,5,{steps:4});await p.mouse.up()
    await hit('compare')
    assert.equal(await p.locator('[data-action="light"]:enabled').count(),0)
    assert.equal(await p.locator('[data-action="sample-burst"]:enabled').count(),0)
    await p.keyboard.press('1')
    for(const id of ['guard','light','guard'])await hit('sample-'+id,210)
    await p.waitForTimeout(390);await snap('compare')
    await hit('back')
    assert.deepEqual(await read(),before)
    await hit('compare');await reload()
    assert.deepEqual(await read(),{...before,writerEpoch:before.writerEpoch+1})
    await hit('guard',960)
    assert.equal(present(await read()).reef.ready,'rope')
    await snap('ready')
    await hit('secure-rope',670)
    assert.equal(present(await read()).reef.done,1)
    await snap('done')
    await shot(boss,'crane')
    await hit('compare');await hit('sample-guard',520);await snap('preview')
    await hit('back');await hit('light',250);await snap('pull')
    await p.waitForTimeout(595);await snap('bolt')
    await hit('light',715)
    await hit('charge')
    await solve(hit,question((await read()).activity.issued.item))
    await snap('crest')
    await hit('light',730);await snap('drift')
    assert.ok(present(await read()).reef.current.drift)
    await hit('light',750);await snap('back-on-course')
    assert.ok(!present(await read()).reef.current.drift)
    await reload()
    assert.equal(bridgeDone(present(await read())),2)
    if(w!==390){
      const route=w===320?'fast':'escort'
      await load(boss)
      let selected=0
      for(let turn=0;turn<32;turn++){
        const s=await read(),m=present(s),r=m.reef
        if(m.phase==='won')break
        if(s.activity.issued){await solve(hit,question(s.activity.issued.item));continue}
        if(r.ready){await hit('secure-'+r.ready,565);continue}
        if(!r.left){await hit('charge');continue}
        if(r.object==='ferry'&&!r.current.route){
          await snap('route')
          await hit('compare');await hit('sample-burst',300);await snap('fork')
          await hit('back')
          assert.deepEqual(await read(),s)
          selected++
          await hit(route==='fast'?'burst':'light',665)
          await snap('passage')
        }else await hit(r.hint,530)
      }
      const dest=present(await read())
      assert.equal(selected,1)
      assert.equal(dest.reef.current.route,route)
      assert.equal(dest.phase,'won')
      assert.equal(bridgeDone(dest),11)
      await snap('complete')
      console.log('PASS tower',route,'11/11')
    }
    await shot(job.state,'job')
    await hit('compare');await hit('sample-light',510);await snap('practice')
    await hit('back');await hit('light',460);await snap('card')
    await solve(hit,question((await read()).activity.issued.item))
    await p.waitForTimeout(650);await snap('next')
    await reload()
    assert.equal(present(await read()).work.at,1)
    await hit('guard',550)
    if((await read()).activity.issued)await solve(hit,question((await read()).activity.issued.item))
    assert.equal(present(await read()).work.done,true)
    await snap('finish')
    await shot(saved.get('3-2-2'),'island')
    await hit('compare',530);await snap('magic')
    await shot(saved.get('2-6-0'),'seal')
    console.log('Verified',w,h,'reduce',reduce)
  }finally{await t.close()}
}
}finally{await browser.close()}
