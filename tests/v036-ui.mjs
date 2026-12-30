import assert from 'node:assert/strict'
import {launch,status} from './browser.mjs'
import {island} from './v031-play.mjs'
import {play,voyage14} from './seas-fixtures.mjs'
import {present} from '../src/ui/model.ts'
import {departure} from '../src/ui/plot.ts'

const saved=new Map()
voyage14('F02',true,(k,s)=>saved.set(k,s))
const story=saved.get('story-1-1')
const pending=[]
for(const route of ['fast','escort']){
  const g=play(saved.get('story-1-6'))
  g.act('land')
  for(let i=0;i<50&&g.state.activity.phase!=='won';i++){
    const r=present(g.state).reef
    if(r.ready)g.act('secure',{key:r.ready})
    else if(!r.left){g.act('charge');g.pick()}
    else g.act('attack',{skill:r.object==='ferry'&&!r.current.route?(route==='fast'?'burst':'light'):r.hint})
  }
  pending.push([g.state,route,'harbor-lights',route==='fast'?/留在左岸/:/照亮了浅滩/])
}
const home=play(saved.get('story-4-6'))
home.act('land',{key:'coast'})
home.fight()
pending.push([home.state,'family','homecoming',/妈妈，我回来了/])
const browser=await launch()
try{
  for(const [w,h,reduce] of [[320,568,true],[390,844,false],[1280,800,true]]){
    const t=await island(browser,w,h,'guide-'+w,reduce)
    const {p,load,read,btn,hit,reload,snap}=t
    p.manualPlot=true
    const same=async s=>{
      const a=await read()
      for(const k of ['rev','activity','voyage','study','growth'])assert.deepEqual(a[k],s[k],k)
    }
    const onlyPlot=async name=>{
      const rows=await p.locator('button[data-action]:enabled').evaluateAll(bs=>bs.map(b=>[b.dataset.action,b.getBoundingClientRect().toJSON()]))
      assert.ok(rows.some(([id])=>id.startsWith('plot-next')),name)
      for(const [k,[id,a]] of rows.entries()){
        assert.ok(id.startsWith('plot-'),id)
        for(const [other,z] of rows.slice(k+1)){
          const overlap=Math.min(a.right,z.right)-Math.max(a.left,z.left)>1&&Math.min(a.bottom,z.bottom)-Math.max(a.top,z.top)>1
          assert.ok(!overlap,name+' '+id+' / '+other)
        }
      }
      await snap(name)
    }
    await load(story)
    const first=await read()
    await onlyPlot('new')
    assert.equal(await btn('land').count(),0)
    assert.match(await status(p),/小星.*红旗.*妈妈/)
    await p.touchscreen.tap(w/3,Math.floor(h*.42))
    await p.keyboard.press('1')
    await p.waitForTimeout(180)
    await same(first)
    assert.match(await status(p),/小星.*红旗.*妈妈/)
    await hit('plot-next-start-0')
    await onlyPlot('two-boats')
    assert.match(await status(p),/坐满.*绿星.*送油/)
    assert.equal(await btn('plot-next-start-0').count(),0)
    await hit('plot-prev')
    await same(first)
    assert.match(await status(p),/小星.*红旗.*妈妈/)
    await hit('plot-next-start-0')
    await reload()
    await same(first)
    assert.match(await status(p),/小星.*红旗.*妈妈/)
    for(const [j,beat] of departure(present(first)).entries()){
      assert.ok((await status(p)).includes(beat[3]))
      await same(first)
      await onlyPlot('opening-'+j)
      await hit('plot-next-start-'+j,260)
    }
    const entered=await read()
    assert.equal(entered.rev,first.rev+1)
    assert.equal(entered.voyage.screen,'fight')
    assert.deepEqual(entered.study.history,first.study.history)
    assert.equal(await btn('land').count(),0)
    await snap('first-fight')
    await hit('recap')
    await snap('recap')
    await hit('mainReel')
    await onlyPlot('manual')
    await hit('plot-exit')
    await hit('close')
    await same(entered)
    const replay=play(saved.get('album'))
    replay.act('travel',{area:0});replay.act('sail',{node:'1-6'})
    await load(replay.state)
    assert.equal(await btn('land').count(),1)
    const before=await read()
    await hit('recap');await hit('mainReel')
    await hit('plot-next-retell-0')
    assert.match(await status(p),/红旗.*绿星油艇.*存油/)
    await onlyPlot('revisit')
    await hit('plot-exit');await hit('close')
    await same(before)
    await load(saved.get('lock-2-6'))
    const lock=await read()
    await onlyPlot('mirror')
    await hit('plot-next-lock-0')
    await same(lock)
    await snap('puzzle')
    await reload()
    await onlyPlot('mirror-resume')
    await same(lock)
    await hit('plot-next-lock-0')
    if(await btn('carry-letter').count())await hit('carry-letter')
    await hit('knot-中')
    assert.equal((await read()).activity.knots,0)
    for(const [s,name,key,re] of pending){
      await load(s)
      await hit('claim',450)
      const won=await read()
      assert.equal(won.growth.clears.length,key==='homecoming'?24:6)
      assert.match(await status(p),re)
      assert.equal(await btn('claim').count(),0)
      await onlyPlot('outcome-'+name)
      await hit('plot-next-'+key+'-0',330)
      if(key==='homecoming'){
        await onlyPlot('mom')
        await same(won)
        await hit('plot-next-'+key+'-1')
      }
      await same(won)
      await reload()
      await same(won)
      assert.equal(await btn('plot-next-'+key+'-0').count(),0)
    }
    await load(story);await hit('plot-exit')
    const back=await read()
    assert.equal(back.voyage.screen,'map')
    assert.equal(back.study.history.length,story.study.history.length)
    assert.deepEqual(back.growth,story.growth)
    console.log('PASS',w,h,reduce?'still':'motion','first trip, turning pages, recap, re-entry, interrupted lock, back to harbor')
    await t.close()
  }
}finally{await browser.close()}
