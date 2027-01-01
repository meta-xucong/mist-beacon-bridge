import './seas-fixtures.mjs'
import {launch,readScenes} from './browser.mjs'
import {island} from './v031-play.mjs'
import {readFileSync} from 'node:fs'
import {board,stars} from '../src/domain/homeward.ts'
import assert from 'node:assert/strict'
const dir='artifacts/v0994/proof/'
const data=JSON.parse(readFileSync(dir+'branches.json'))
assert.equal(data.length,4)
const browser=await launch()
try{
 const {p,load,hit,btn,read,snap,reload,close}=await island(browser,390,844,'proof')
 const enabled=async id=>(await btn(id).count())&&await btn(id).isEnabled()
 const keys=()=>p.locator('[data-action]:enabled').evaluateAll(e=>e.map(b=>b.dataset.action))
 for(const {i,at,code,log,end,old} of data){
  const s=JSON.parse(readFileSync(dir+'before-'+i+'.json'))
  await load(s);await hit('go-homeward')
  if(i>=5&&await enabled('tideMap'))await hit('tideMap')
  await hit('port-'+i);await readScenes(p)
  await snap('start-'+i)
  const before=await read(),[actor,lane,tool]=code.split('')
  console.log(i,await keys())
  if(await enabled('helmTeam'))await hit('helmTeam')
  if(!await enabled('bring-'+actor)&&await enabled('teamTide'))await hit('teamTide')
  if(await enabled('bring-'+actor))await hit('bring-'+actor)
  if(!await enabled('relic-'+tool)&&await enabled('tideKit'))await hit('tideKit')
  console.log('gear',await keys())
  await hit('relic-'+tool)
  await snap('prepare-'+i)
  assert.deepEqual(before,await read())
  await hit('crystal-'+at+'-'+lane,940)
  const after=await read(),run=after.voyage.homeward.ports[i].run
  assert.equal(run.log,log)
  assert.equal(stars(board(i,run)),3)
  assert.equal(board(i,run).step,end)
  assert.equal(end,old-1)
  assert.deepEqual(before.study,after.study)
  assert.equal(after.rev,before.rev+1)
  await snap('faster-'+i)
  await reload()
  assert.deepEqual((await read()).voyage.homeward,after.voyage.homeward)
  console.log('PASS official port',i,old,end,code)
 }
 await close()
}finally{await browser.close()}
