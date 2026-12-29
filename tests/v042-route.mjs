import {routeVersion} from './route-version.mjs'
import assert from 'node:assert/strict'
import {board,emptyRun,surge} from '../src/domain/homeward.ts'
import {equipped} from '../src/domain/tandem.ts'
import {forecast} from '../src/ui/portGuide.ts'

export async function pairJourney({p,read,hit,reload,folder,snap}){
  const has=async id=>!!await p.locator('[data-action="'+id+'"]:enabled').count()
  const go=async(...ids)=>{for(const id of ids)await hit(id)}
  async function pic(id){
    if(snap)await snap(id)
    else await p.screenshot({path:folder+id+'.png',scale:'css'})
    const rows=await p.locator('button[data-action]:enabled').evaluateAll(bs=>bs.map(b=>[b.dataset.action,b.getBoundingClientRect().toJSON()]))
    const {width,height}=p.viewportSize()
    for(const [name,a] of rows.filter(([key])=>/^(pair|partner|sailor|mood|style|tryPair)/.test(key))){
      assert.ok(a.x>=-1&&a.y>=-1&&a.right<=width+1&&a.bottom<=height+1&&a.height>=43,name+' '+id)
      for(const [other,b] of rows)if(other!==name)
        assert.ok(Math.min(a.right,b.right)-Math.max(a.x,b.x)<1||Math.min(a.bottom,b.bottom)-Math.max(a.y,b.y)<1,id+' '+name+' overlaps '+other)
    }
  }
  const initial=await read()
  await hit('crew')
  await pic('pair-crew')
  const base=await read()
  await hit('pairDoor');await pic('pair-open')
  await hit('partner-lead');await pic('pair-pick')
  const buttons=p.locator('button[data-action^="sailor-"]:enabled')
  await hit(await buttons.last().getAttribute('data-action'))
  await hit('partner-mate');await pic('pair-evolved');await hit('cancelPick')
  await go('tryPair-0-0','tryPair-1-1','mood-kind','style-guard')
  await pic('pair-kind')
  assert.deepEqual(await read(),base)
  await hit('pairSave')
  const kind=equipped((await read()).voyage.homeward)
  assert.equal(kind.mood,'kind')
  await go('mood-brave','style-chase')
  await pic('pair-brave')
  await hit('pairSave')
  const hero=equipped((await read()).voyage.homeward)
  assert.deepEqual(hero,{...kind,mood:'brave',path:'chase'})
  await go('pairReset','back','harbor')
  await reload()
  await hit('go-homeward')
  const i=7
  if(!await has('port-7'))await hit('tideMap')
  await hit('port-7')
  if(await has('retryPort'))await hit('retryPort',450)
  let result
  for(let n=0;n<20;n++){
    const v=(await read()).voyage.homeward,b=board(i,v.ports[i]?.run??emptyRun(v))
    assert.deepEqual(b.pair,hero)
    if(b.end){result=b;break}
    if((routeVersion>=71)&&b.step===2)await hit(await p.locator('[data-action^="bring-"]:enabled').first().getAttribute('data-action',{timeout:2000}))
    const j=surge(b)
    if(!n)await pic('pair-sail')
    if(n===1){
      assert.equal(b.previous,hero.lead)
      await pic('pair-ready')
      await hit('bring-'+hero.mate)
      await pic('pair-aim')
      assert.ok(forecast(b,hero.mate,j,0).tandem)
    }
    await hit('crystal-'+n+'-'+j,450)
    if(n===1)await pic('pair-strike')
  }
  assert.ok(result?.won)
  assert.equal(result.paired,2)
  const done=await read(),run=done.voyage.homeward.ports[i].run
  await pic('pair-win')
  await hit('pairReplay',720);await pic('pair-recap')
  assert.equal(await has('pairSave')||await has('pairRest'),false)
  await hit('back')
  assert.deepEqual(await read(),done)
  await reload()
  await go('crew','pairDoor','pairPhoto');await pic('pair-memory')
  await go('pairPhoto','mood-kind','pairSave','back','harbor')
  await reload()
  const end=await read()
  assert.deepEqual(equipped(end.voyage.homeward),kind)
  assert.deepEqual(end.voyage.homeward.ports[i].run,run)
  assert.deepEqual(end.growth,initial.growth)
  assert.deepEqual(end.study,initial.study)
  await go('crew','pairDoor','mood-brave','pairPhoto')
  await pic('pair-restored')
  await go('pairPhoto','mood-kind','pairRest','back','harbor')
  await reload()
  assert.equal(equipped((await read()).voyage.homeward),undefined)
  console.log('PASS pair lab, two presets, real relay, memory, retrain, reload, rest',JSON.stringify(run))
}
