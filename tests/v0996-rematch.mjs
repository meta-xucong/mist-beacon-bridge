import {launch,readScenes} from './browser.mjs'
import {island} from './v031-play.mjs'
import {play} from './seas-fixtures.mjs'
import {familyId,stars,board} from '../src/domain/homeward.ts'
import {readFileSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const dir=process.argv.includes('--accept999')?'artifacts/v0999/':'artifacts/v0996/'
// Rebuild the exact harbour reached by the current fresh campaign.
const game=play(JSON.parse(readFileSync(dir+'verified/start-touch.json')))
const chart=readFileSync(dir+'verified/touch-fast/tidal.ndjson','utf8').trim().split('\n').map(x=>JSON.parse(x))
assert.equal(chart.length,11)
for(const {i,run} of chart){
  for(const [k,code] of run.log.match(/.../g).entries()){
    game.act('expedition',{area:i,key:k?'cast':'portCast',action:k,family:familyId(+code[0]),option:code.slice(1)})
  }
  assert.deepEqual(game.state.voyage.homeward.ports[i].run,run)
}
const src=game.state
const br=await launch()
try{
 const {p,load,hit,read,snap,close,go}=await island(br,390,844,'repair')
 const keys=async()=>p.locator('[data-action]:enabled').evaluateAll(xs=>xs.map(x=>x.dataset.action))
 const has=async k=>(await keys()).includes(k)
 const rows=[]
 for(const i of [3,9,7,5]){
  await load(src)
  await hit('go-homeward')
  if(i>=5&&await has('tideMap'))await hit('tideMap')
  if(i<5&&await has('rescueMap'))await hit('rescueMap')
  await hit('port-'+i)
  await readScenes(p)
  await snap('won-'+i)
  const before=await read()
  await hit('seePace',720);await snap('review-'+i)
  await hit('recastOriginal');await snap('original-'+i)
  assert.deepEqual(await read(),before)
  await hit('endReview');await hit('seePace',720)
  await hit('endReview')
  assert.deepEqual(before,await read())
  await hit('retryPort')
  await snap('retry-'+i)
  const expected=({3:'10041p324',5:'11071p800101',7:'11002p400113',9:'32081o220301'})[i]
  const orders=expected.match(/.../g)
  for(const [k,code] of orders.entries()){
    const [f,j,t]=code
    let a=await keys()
    const special=k===1,ending=k===orders.length-1
    const find=()=>a.find(x=>special?x.startsWith('baton-')&&x.endsWith('-'+[f,j,t==='p'?25:24].join('-')):!ending&&k===2&&x.startsWith('pilot-')&&x.endsWith('-'+f+'-'+j))
    let id=find()
    if(!id){
      if(!a.includes('bring-'+f)){
        if(a.includes('helmTeam'))await hit('helmTeam')
        else if(a.includes('teamTide'))await hit('teamTide')
      }
      a=await keys()
      if(a.includes('bring-'+f))await hit('bring-'+f)
      else console.log(i,k,'active?',a)
      await snap('select-'+i+'-'+k)
      a=await keys()
      id=find()
      if(!id){
        if(special)throw new Error([i,k,code,a].join(' '))
        if(+t>0){
          if(!a.includes('relic-'+t)&&a.includes('tideKit'))await hit('tideKit')
          await hit('relic-'+t)
        }
        id='crystal-'+k+'-'+j
      }
    }
    console.log('sail',i,k,id)
    rows.push({i,k,code,id})
    await hit(id,ending?1000:670)
    assert.equal((await read()).voyage.homeward.ports[i].run.log,expected.slice(0,3*(k+1)))
  }
  await snap('actual-'+i)
  const last=await read()
  const slot=last.voyage.homeward.ports[i]

  assert.equal(slot.run.log,expected)
  assert.equal(slot.best.log,expected)
  const prior=board(i,before.voyage.homeward.ports[i].run),now=board(i,slot.best)
  assert.equal(now.step+1,prior.step)
  assert.equal(stars(now),3)
  assert.ok(now.hearts>=prior.hearts&&now.pearls>=prior.pearls)
  assert.deepEqual(before.study,last.study)
  await p.reload();await p.waitForTimeout(780)
  assert.equal((await read()).voyage.homeward.ports[i].best.log,expected)
  console.log('saved after reload',i,slot.best.log)
 }
 writeFileSync(dir+'repair/rows.json',JSON.stringify(rows,null,2))
 await close()
}finally{await br.close()}
