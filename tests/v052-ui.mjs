// Browser-only paths with isolated, legally played saves. Fresh runs use full.mjs.
import assert from 'node:assert/strict'
import {mkdirSync} from 'node:fs'
import {launch,readScenes} from './browser.mjs'
import {island} from './v031-play.mjs'
import {play} from './seas-fixtures.mjs'
import {album,marks,champ} from './v025-fixtures.mjs'
import {solveIssued} from './answer-ui.mjs'
import {question} from '../src/domain/content.ts'
import {board,fire,surge,source,stars,drop} from '../src/domain/homeward.ts'
import {tideChoices} from '../src/ui/portGuide.ts'
import {present} from '../src/ui/model.ts'
const dir='artifacts/v052/interaction/'
mkdirSync(dir,{recursive:true})
const b=await launch()
try{
  const t=await island(b,390,844,'v052'),{p,load,read,hit,go,btn,reload}=t
  const snap=async name=>{
    await p.waitForTimeout(155)
    await p.screenshot({path:dir+name+'.png',scale:'css'})
    const boxes=await p.locator('button[data-action]:enabled').evaluateAll(bs=>bs.map(x=>[x.dataset.action,x.getBoundingClientRect().toJSON()]))
    const {width,height}=p.viewportSize()
    for(const [id,r] of boxes){
      assert.ok(r.x>=-1&&r.y>=-1&&r.right<=width+1&&r.bottom<=height+1,name+' '+id)
      if(id.startsWith('fork-')||id==='changeCast'||id==='landGuest'){
        for(const [other,v] of boxes)if(id!==other){
          const dx=Math.min(r.right,v.right)-Math.max(r.x,v.x),dy=Math.min(r.bottom,v.bottom)-Math.max(r.y,v.y)
          assert.ok(dx<=1||dy<=1,name+' '+id+' x '+other+' '+dx+' '+dy)
        }
      }
    }
    assert.deepEqual(t.errors,[])
  }
  const resize=async(width=390,height=844)=>{await p.setViewportSize({width,height});await p.waitForTimeout(280)}
  const has=async id=>await btn(id).count()>0&&await btn(id).isEnabled()
  const state=async()=> (await read()).activity
  const task=async()=> (await state()).issued
  const solve=async()=>{const i=await task();await solveIssued(hit,question(i.item),i)}
  if(!process.argv.includes('--sea'))for(const helped of [false,true]){
    await load(marks.get('story-1-3'))
    await readScenes(p)
    const mode=helped?'crab':'solo'
    await snap('pier-'+mode)
    await hit(helped?'landGuest':'land')
    await hit('charge');assert.equal(await has('changeCast'),false)
    await solve();await hit('light',370)
    assert.equal(await has('secure-leaf'),helped)
    await snap(mode+'-first')
    await reload()
    if(!helped)await hit('light')
    await hit('secure-leaf')
    console.log('ring',mode,(await state()).roundsDone,(await state()).health)
  }
  if(!process.argv.includes('--sea')){
  await resize(320,568);await load(marks.get('story-1-3'));await readScenes(p);await snap('narrow-story')
  await resize(844,390);await snap('wide-story');await resize()
  await load(marks.get('story-4-2'));await hit('bringGuest');await snap('last-guest')
  await hit('land-coast');assert.ok((await state()).id.includes('/pal52-F10/'))
  await load(marks.get('2-1-0'));await hit('guard')
  const old=await task(),first=await read()
  await go('changeCast','cancelCast')
  assert.deepEqual(await read(),first)
  await hit('changeCast');assert.equal(await has('cast-burst'),false)
  await snap('skills');await hit('cast-light');await snap('queued')
  assert.equal((await task()).item,old.item)
  await reload()
  assert.equal((await task()).skill,'light')
  await resize(844,390);await snap('landscape');await go('changeCast','cast-guard')
  const q=question(old.item)
  await hit('option-'+q.choices.find(x=>x.id!==q.answer).id)
  assert.equal((await task()).first,'wrong')
  assert.equal(await has('changeCast'),false)
  await resize(320,568);await snap('correction');await reload()
  await solve();await snap('one-left')
  assert.equal((await state()).turns.at(-1).skill,'guard')
  await hit('light')
  assert.equal((await state()).turns.at(-1).echo,true)
  assert.equal((await read()).nextIssue,first.nextIssue)
  assert.equal((await read()).study.history.filter(h=>h.issue===old.issue).length,1)
  console.log('PASS same card, reload, rotate, wrong, correct, free follow-up')
  for(const [tag,key] of [['axis','2-2-0'],['digits','2-2-2'],['order','3-1-2'],['rods','3-4-2']]){
    const g=play(marks.get(key));g.act('attack',{skill:'light'});await load(g.state)
    const i=await task(),q=question(i.item)
    const seq=q.format==='sequence'
    if(i.work)await hit('keyDesk')
    const answer=seq?q.answer:String(present(g.state).task.work?1:q.answer)
    const enter=c=>hit((seq?'place-':'digit-')+c)
    await enter(answer[0])
    await snap(tag+'-before')
    await resize(844,390);await snap(tag+'-side')
    await go('changeCast','cast-guard')
    assert.equal((await task()).issue,i.issue)
    assert.ok(await has('wipe')||await has('erase'))
    await resize();await snap(tag+'-after')
    if(!i.work){
      for(const c of answer.slice(1))await enter(c)
      await hit('submitDraft')
      assert.equal(await task(),null)
      assert.equal((await state()).turns.at(-1).skill,'guard')
    }else assert.ok(await has('submitDraft'))
    await resize(320,568)
  }
  console.log('PASS drafts on number, order, rods and axis')
  }
  await resize();await load(album);await hit('go-homeward');await hit('port-0')
  await hit('crystal-0-0')
  const seed=await read()
  const crew=Object.keys(seed.growth.families).map(id=>Number(id.slice(1))-1)
  const run=async i=>(await read()).voyage.homeward.ports[i].run
  const cur=async i=>board(i,await run(i))
  for(const [w,h] of [[390,844],[320,568],[568,320],[771,221],[844,390],[1366,768]]){
    await resize(w,h);await snap('fork-'+w)
  }
  await resize(844,390)
  const drag=async(id,to)=>{
    const x=await btn(id).boundingBox(),y=await btn(to).boundingBox()
    await p.mouse.move(x.x+x.width/2,x.y+x.height/2);await p.mouse.down()
    await p.mouse.move(y.x+y.width/2,y.y+y.height/2,{steps:10});await p.mouse.up()
    await p.waitForTimeout(410)
  }
  await drag('relic-1','crystal-1-2')
  assert.equal((await run(0)).log.slice(3),'121')
  await load(seed);await hit('go-homeward');await hit('port-0')
  await resize()
  const a=await cur(0),[hold,dive]=tideChoices(a,a.previous,crew)
  await hit(hold.id);await snap('shield')
  assert.deepEqual(await cur(0),fire(a,hold.f,hold.j,22))
  await reload();assert.ok((await cur(0)).ward)
  await load(seed);await hit('go-homeward');await hit('port-0')
  await hit('relic-1');assert.equal(await has(dive.id),false);await hit('relic-1')
  await hit(dive.id);await snap('pearl')
  assert.deepEqual(await cur(0),fire(a,dive.f,dive.j,23))
  assert.equal((await cur(0)).pearls,1)
  for(const i of [4,10]){
    await load(champ);await hit('go-homeward')
    if(!await has('port-'+i))await hit(i===4?'rescueMap':'tideMap')
    await hit('port-'+i);await hit('retryPort')
    let r=source(i,3,33),f=1
    while(!r.end){
      const choices=tideChoices(r,r.step?r.previous:f,crew)
      if(choices.length){
        const side=choices[1]
        await snap('boss-'+i+'-'+r.wave)
        await hit(side.id,380);f=side.f
        assert.deepEqual(await cur(i),fire(r,f,side.j,side.tool))
      }else await hit('crystal-'+r.step+'-'+surge(r),370)
      r=await cur(i)
    }
    assert.ok(r.won&&!r.link&&!drop(r))
    await snap('result-'+i);await reload()
    assert.deepEqual(await cur(i),r)
    console.log('boss',i,r.step,stars(r),r.pearls,r.hearts,(await run(i)).log)
  }
  await t.close()
  console.log('PASS V0.52',b.version())
}finally{await b.close()}
