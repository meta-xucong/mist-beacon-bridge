import assert from 'node:assert/strict'
import {launch} from './browser.mjs'
import {island} from './v031-play.mjs'
import {play} from './seas-fixtures.mjs'
import {album,marks} from './v025-fixtures.mjs'
import {question} from '../src/domain/content.ts'
import {board} from '../src/domain/homeward.ts'
import {headings} from './nets.mjs'
import {mistakes} from '../src/domain/school.ts'

const start=marks.get('map-2-1')
const clear=play(marks.get('story-1-6'))
clear.act('land');clear.fight();clear.act('claim')
const review=play(start)
for(const help of [false,true]){
  review.act('lesson',{key:'practice',point:review.state.selection.points[0]})
  const card=question(review.state.voyage.school.card.item)
  if(help)review.act('lessonHint')
  else review.act('lessonPick',{option:card.choices.find(c=>c.id!==card.answer).id})
  review.act('lessonPick',{option:card.answer})
  review.act('leaveLesson')
}
const rows=mistakes(review.state)
assert.deepEqual(rows.map(a=>a.first),['help','wrong'])
const browser=await launch()
try{
  for(const [w,h] of [[320,568],[1280,800]]){
    const {load,hit,go,snap,btn,read,reload,close}=await island(browser,w,h,'proof-'+w,w===320)
    await load(start)
    await hit('hub')
    await snap('hub')
    assert.ok(await btn('go-weekInfo').isDisabled())
    await go('go-cove','visitLeaf')
    await snap('find')
    const rev=(await read()).rev
    await hit('find-paw')
    assert.equal((await read()).rev,rev)
    for(const id of ['leaf','ring','paw'])await hit('scene-'+id,510)
    await snap('friend')
    assert.deepEqual((await read()).growth,start.growth)
    assert.equal((await read()).voyage.cove.stories[0].length,3)
    await load(review.state)
    await go('hub','go-study','go-mistakes','review-wrong')
    await snap('wrong')
    assert.ok(await btn('redo-'+rows[1].id).isEnabled())
    await hit('review-help')
    await snap('help')
    await hit('redo-'+rows[0].id)
    assert.equal((await read()).voyage.school.card.item,rows[0].id)
    await reload()
    assert.equal((await read()).voyage.school.card.item,rows[0].id)
    await load(clear.state)
    await go('tryTool','castDemo-2-primary')
    await snap('demo')
    await go('clearDemo','castDemo-0','closeDemo')
    assert.equal((await read()).rev,clear.state.rev)
    await load(album)
    await go('go-homeward','port-0','relic-1')
    await snap('preview')
    assert.equal((await read()).rev,album.rev)
    await hit('crystal-0-2',640)
    const s=await read(),b=board(0,s.voyage.homeward.ports[0].run)
    assert.deepEqual([b.pearls,b.step,b.hearts,b.left],[1,1,3,[0,2,0]])
    await snap('echo')
    await reload()
    assert.deepEqual((await read()).voyage.homeward,s.voyage.homeward)
    await go('go-homeward','port-0')
    await snap('resume')
    assert.ok(await btn('relic-1').isDisabled())
    const ice=play(marks.get('net-1'))
    for(const [action,option] of headings(ice,0).entries())ice.act('expedition',{area:1,key:'haul',action,option})
    await load(ice.state)
    await go('go-homeward','port-2')
    // Begin behind a shell, relay into the middle block and finish with a lamp.
    const path=['700','020','110','823']
    for(const [i,move] of path.entries()){
      const [actor,lane,relic]=move
      const select='bring-'+actor
      if(!await btn(select).count())await hit('teamTide')
      await hit(select)
      if(await btn('foldTide').count())await hit('foldTide')
      if(relic!=='0')await hit('relic-'+relic)
      if(i===2)await snap('ice-preview')
      await hit('crystal-'+i+'-'+lane,525)
      const run=(await read()).voyage.homeward.ports[2].run
      assert.equal(run.log,path.slice(0,i+1).join(''))
      assert.equal(board(2,run).won,i===3)
      if(i===3){
        assert.deepEqual(board(2,{...run,edition:24}).left,[0,1,0])
        await snap('ice-win')
      }
    }
    await close()
    console.log('PASS',w,h,'破冰 4 招，旧规则同样 4 招中间还剩 1 格')
    console.log('PASS',w,h,'叶船、离线入口、求助再练、回弹试招与实战重载')
  }
}finally{await browser.close()}
