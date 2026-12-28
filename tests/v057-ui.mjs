import assert from 'node:assert/strict'
import {launch} from './browser.mjs'
import {island} from './v031-play.mjs'
import {album,champ} from './v025-fixtures.mjs'
import {board,source,surge,convoyGoal,pearlAt,relayHits} from '../src/domain/homeward.ts'
import {writeFileSync} from 'node:fs'

const browser=await launch()
const folder='artifacts/v057/screens/'
const rows=[]
try{
  const {p,load,read,btn,snap,reload,hit,close}=await island(browser,390,844,'screens',true)
  const dims=[[390,844],[844,390],[320,568],[568,320],[1366,768],[771,221]]
  const resize=async(w,h)=>{await p.setViewportSize({width:w,height:h});await p.waitForTimeout(205)}
  const screens=async(name,sizes=dims)=>{
    for(const [w,h] of sizes){
      await resize(w,h)
      await snap(name+'-'+w)
      const list=await p.locator('button[data-action]:enabled').evaluateAll(bs=>bs.map(b=>[b.dataset.action,b.getBoundingClientRect().toJSON()]))
      const overlaps=[]
      for(const [i,[a,x]] of list.entries()){
        for(const [b,y] of list.slice(i+1)){
          const dx=Math.min(x.right,y.right)-Math.max(x.left,y.left),dy=Math.min(x.bottom,y.bottom)-Math.max(x.top,y.top)
          if(dx>1&&dy>1)overlaps.push([a,b,Math.round(dx),Math.round(dy)])
        }
      }
      if(overlaps.length)console.log('overlap',name,w,JSON.stringify(overlaps))
      rows.push({name,w,h,overlaps,count:list.length})
    }
    await resize(390,844)
  }
  const button=async side=>{
    const names=await p.locator('button[data-action^="baton-"]:enabled').evaluateAll(bs=>bs.map(b=>b.dataset.action))
    return names.find(v=>v.endsWith('-'+(24+side)))
  }
  const get=async i=>board(i,(await read()).voyage.homeward.ports[i].run)
  await load(album);await hit('go-homeward');await screens('map')
  await hit('bannerBook');await screens('book')
  await hit('aimSail-2');await snap('picked')
  await hit('port-0');await hit('crystal-0-0')
  await screens('pick')
  const card=await button(0)
  assert.equal(card.split('-')[4],'2')
  const seed=await read()
  await hit('relic-1');assert.ok(!await button(1));await hit('relic-1')
  await hit(card,450)
  const armed=await get(0)
  assert.ok(armed.riposte)
  await snap('armed')
  await reload()
  await hit('go-homeward');await hit('port-0')
  assert.deepEqual(await get(0),armed)
  const finish=async i=>{
    let b=await get(i)
    while(!b.end){
      const pearl=pearlAt(b),side=b.left.findIndex((x,j)=>x&&j!==surge(b))
      const j=b.riposte&&side>=0?pearl<0?side:pearl:surge(b)
      await hit('crystal-'+b.step+'-'+j,375)
      b=await get(i)
    }
    assert.ok(b.won)
    return b
  }
  await finish(0);await screens('victory')
  await hit('retryPort')
  await hit('crystal-0-0');await hit(await button(1),420)
  await finish(0);await snap('other')
  await hit('back');await snap('both')
  await hit('bannerBook');await snap('progress')
  const now=(await read()).voyage.homeward
  assert.ok(now.banners.ports[0]&&now.banners.ports[1])
  assert.deepEqual((await read()).study,seed.study)
  await load(champ);await hit('go-homeward');await hit('port-7');await hit('retryPort')
  await hit('crystal-0-1')
  await screens('ice')
  await hit(await button(0),372);await screens('revenge',dims.slice(0,3))
  await finish(7);await snap('ice-done')
  await hit('back');await hit('port-10');await hit('retryPort')
  let b=source(10,3,33)
  for(let n=0;!b.end&&n<30;n++){
    const k=await button(b.wave)
    if(k)await snap('storm-'+b.wave)
    await hit(k||'crystal-'+b.step+'-'+surge(b),370)
    b=await get(10)
  }
  assert.equal(relayHits((await read()).voyage.homeward.ports[10].run.log).length,2)
  await screens('both-waves',dims.slice(0,3))
  await hit('back')
  for(let n=0;n<4;n++){
    const v=(await read()).voyage.homeward,t=convoyGoal(v,10)
    assert.ok(t)
    await snap('next-'+n)
    await hit('convoy',380)
    const j=surge(source(t.i,3,33))
    await hit('crystal-0-'+j,360)
    await snap('team-'+n)
    const id=await button(t.side)
    assert.equal(+id.split('-')[4],t.f)
    await hit(id,430)
    await finish(t.i)
    await snap('reward-'+n)
    const team=(await read()).voyage.homeward.banners.convoy
    assert.equal(team.length,Math.min(n+1,3))
    assert.equal(team.at(-1).f,t.f)
    await hit('back')
    if(n===2){
      await reload();await hit('go-homeward')
      assert.deepEqual((await read()).voyage.homeward.banners.convoy,team)
    }
  }
  await hit('bannerBook');await snap('pilots')
  await close()
  console.log('PASS UI selection, counter, restore, retry, two waves and same save',rows.length)
  writeFileSync(folder+'checks.json',JSON.stringify(rows,null,2))
  assert.deepEqual(rows.flatMap(x=>x.overlaps),[])
}finally{await browser.close()}
