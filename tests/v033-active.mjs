import assert from 'node:assert/strict'
import {planStars} from './tide-strategy.mjs'
import {relayOptions} from '../src/ui/portGuide.ts'
import {board,familyId,codeOf,emptyRun,stars,lee,tow,fire,aim} from '../src/domain/homeward.ts'
import {present} from '../src/ui/model.ts'
import {finishNet} from './nets.mjs'

// Test-only route planner. Every committed step is a touch, compared with its forecast.
export async function sailActive({p,read,pic,hit:tap,final,log}){
  const view=async()=>present(await read()),btn=id=>p.locator('[data-action="'+id+'"]'),height=844
  let taps=0
  const hit=(...args)=>{taps++;return tap(...args)}
  await hit('go-homeward')
  const get=async i=>{
    const v=(await view()).homeward
    return board(i,v.ports[i]?.run??emptyRun(v))
  }
  const scores=[]
  let cuts=0
  for(let i=0;i<11;i++){
    if(i===5)await hit('tideMap')
    await hit('port-'+i)
    if(!i&&process.argv.includes('--v034')){
      const power=await p.locator('[data-action^="petPower"]:enabled').getAttribute('data-action')
      await hit(power);await hit('crystal-0-2')
      await pic('link-two');await hit('crystal-0-0',550);await pic('bounce')
      assert.ok((await get(i)).trained)
      await hit('petPower-F04');await pic('stamp-assist')
      await hit('crystal-1-1',610)
      const team=await get(i)
      assert.ok(team.duet&&team.hearts===3&&team.pearls===1)
      console.log('DUET',team.step,team.left,team.won)
      await pic('pair')
      await hit('retryPort');if(await btn('resetCrossing').count())await hit('resetCrossing');await hit('close');await hit('port-0')
    }
    const model=await view(),crew=model.roster.map(a=>codeOf(a.id))
    let f=codeOf(model.squad[0].id),b=await get(i),swaps=0,assists=0,tools=0
    const route=planStars(i,b.aid,crew.map(familyId).sort(),undefined,f,b.edition)
    assert.ok(route)
    if(!i)assert.equal(route[0].relic,1)
    taps=0
    await pic('start-sea-'+i)
    for(const m of route){
      if(b.wave&&!b.turn){await pic('change-'+i)}
      const {j,relic}=m
      if(relic){await hit('relic-'+relic);tools++;await pic('tool-'+i+'-'+b.wave)}
      const option=relayOptions(b,f,relic,crew).find(t=>t.f===m.f&&t.j===j)
      if(f!==m.f){
        swaps++
        if(!option){
          const show=!await btn('bring-'+m.f).count()
          if(show)await hit('teamTide')
          await hit('bring-'+m.f)
          if(show&&height<650)await hit('foldTide')
        }
      }
      if(!b.turn&&[0,4,10].includes(i))await pic('port-'+i+'-'+b.wave)
      if(i===10&&b.wave&&lee(b,relic)>=0)await pic('lane')
      if(i===4&&tow(b)>=0)await pic('tow')
      f=m.f
      if(option)assists++
      const trick=aim(b,f,j,relic).trick
      if(trick)await pic('trick-'+i+'-'+b.step)
      const next=fire(b,f,j,relic)
      await hit(option?option.id:'crystal-'+b.step+'-'+j,next.end||next.wave!==b.wave?380:185)
      assert.deepEqual(await get(i),next)
      b=next
    }
    assert.equal(stars(b),3)
    const legacy=swaps+tools+route.length
    if(taps<legacy)cuts++
    const report={i,log:(await view()).homeward.ports[i].run.log,stars:stars(b),
      steps:b.step,swaps,assists,tools,hearts:b.hearts,pearls:b.pearls,taps}
    scores.push(report)
    log('tidal',report)
    await p.waitForTimeout(730)
    await pic('won-'+i)
    console.log('STAR',i,b.step,swaps,assists,tools)
    if([4,10].includes(i))await pic('complete-'+i)
    if([1,3].includes(i)){
      await hit('back');await hit('arcade');await hit('games-1');await hit('net-'+i);await pic('haul-'+i)
      await finishNet(i,hit,view,0,name=>pic('rescue-'+name));await pic('net-done-'+i)
      await hit('back')
    }
    await hit('back')
  }

  await p.waitForTimeout(550);await pic('crown')
  console.log("tideCrown",(await view()).tideCrown)
  assert.ok((await view()).tideCrown)
  const after=await read()
  assert.deepEqual(after.study,final.study)
  assert.deepEqual(after.growth,final.growth)
  await hit('arcade');await hit('games-2');await hit('pennants');await pic('flags');await hit('back');await hit('back')
  assert.equal(scores.length,11)
  assert.ok(cuts>0)
}
