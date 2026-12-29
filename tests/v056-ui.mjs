import assert from 'node:assert/strict'
import {island} from './v031-play.mjs'
import {launch} from './browser.mjs'
import {play,voyage14} from './seas-fixtures.mjs'
import {nestLane,doubleShot} from '../src/domain/starBow.ts'
import {scaleBook} from '../src/domain/scales.ts'
import {passage} from '../src/domain/seas.ts'
import {writeFileSync} from 'node:fs'

// Reuse the same legally earned save at a real fork. No state mutations
// between loading the save, rotating the viewport and touching the artwork.
let base
voyage14('F02',false,(k,s)=>{if(k==='story-2-1')base=s},true)
const g=play(base)
g.act('land',{option:'bow'});g.act('attack',{skill:'light'});g.pick()
const launchState=g.state
const browser=await launch(),rows=[]
try{
for(const [name,relay,target,width,height] of [
 ['solo',false,'star',320,568],['net',false,'paw',844,390],['double',true,'paw',390,844],
 ['training',true,'star',1366,768]
]){
  const {p,load,read,hit,reload,snap,close}=await island(browser,width,height,'bow-'+name,name!=='training')
  const check=async(key)=>{
    await snap(key)
    const rects=await p.locator('button[data-action]:enabled').evaluateAll(all=>all.map(b=>[b.dataset.action,b.getBoundingClientRect().toJSON()]))
    for(let i=0;i<rects.length;i++){
      const [a,x]=rects[i]
      for(const [b,y] of rects.slice(i+1)){
        assert.ok(Math.min(x.right,y.right)-Math.max(x.left,y.left)<1||Math.min(x.bottom,y.bottom)-Math.max(x.top,y.top)<1,[key,a,b].join(' '))
      }
    }
  }
  await load(launchState)
  await snap('before')
  if(relay){await hit('switch');await hit('swap-'+launchState.activity.party[1])}
  await hit('guard',390)
  const s=await read(),a=s.activity
  assert.equal(a.phase,'choose')
  assert.equal(a.volley.held,a.fog)
  assert.equal(s.growth.clears.length,6)
  assert.equal(scaleBook(s).gain,0)
  if(name==='solo'){
    await hit('pause');await hit('harbor');await reload()
    await hit('resume')
  }
  await check('draw')
  await reload()
  const family=a.party[0]
  if(relay)await hit('archer-'+family)
  assert.equal(doubleShot(a,family),relay)
  await check('aim')
  await hit('shoot-'+target,target==='paw'?215:720)
  if(target==='paw'){
    await check('find')
    await hit('bubble-'+(nestLane(a)+1)%3)
    assert.deepEqual((await read()).activity,a)
    await check('miss')
    await hit('unhook');await hit('shoot-paw')
    await hit('bubble-'+nestLane(a),620)
  }
  const final=await read(),end=final.activity
  assert.equal(end.phase,'won')
  assert.equal(!!end.joined,target==='paw')
  assert.equal(scaleBook(final).gain,2)
  assert.equal(passage(end).boats,2)
  assert.equal(final.study.history.length,base.study.history.length+1)
  const row=final.voyage.lights['2-1']
  assert.equal(!!row.star,relay||target==='star')
  assert.equal(!!row.paw,relay||target==='paw')
  await snap('reward');await hit('claim');await reload()
  assert.equal((await read()).voyage.screen,'map')
  if(process.argv.includes('--v057'))assert.equal(scaleBook(final).painted,relay)
  const result={name,...(process.argv.includes('--v057')?{rainbow:scaleBook(final).painted,shells:final.growth.shells}:{}),actors:a.turns.map(t=>t.active),hero:family,held:a.fog,questions:final.study.history.length-base.study.history.length,
    joined:end.joined??false,boon:Object.keys(row),trained:Object.keys(final.voyage.pets.wins).filter(id=>final.voyage.pets.wins[id]['2-1']===a.id)}
  console.log('PASS',result);rows.push(result)
  await close()
}
writeFileSync(process.argv.includes('--v064')?'artifacts/v064/branches.json':process.argv.includes('--v057')?'artifacts/v057/branches.json':'artifacts/v056/branches.json',JSON.stringify(rows,null,2))
}finally{await browser.close()}
