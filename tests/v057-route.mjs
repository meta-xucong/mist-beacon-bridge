import {routeVersion} from './route-version.mjs'
import assert from 'node:assert/strict'
import {previewRun,pilotAllowed,board,codeOf,emptyRun,fire,surge,pearlAt,stars,relayHits} from '../src/domain/homeward.ts'
import {wing} from '../src/domain/starBow.ts'
import {forecast,sailingChoices} from '../src/ui/portGuide.ts'

// No planner or future state. Read the two displayed actions and direct
// hits. Deliberately alternate the two routes, including both boss phases.
export async function cross({p,read,pic,hit,final,log,solo}){
  const v73=routeVersion>=73,v72=routeVersion>=72
  const pilot=routeVersion>=71,base=process.argv.includes('--v100')?(process.argv.includes('--published')?'artifacts/publish100/':'artifacts/v100/'):'artifacts/v0'+Math.max(71,routeVersion)+'/'
  const bring=async f=>{
    if(await p.locator('[data-action="helmTeam"]:enabled').count())await hit('helmTeam')
    await hit('bring-'+f)
  }
  const watch=pilot||process.argv.includes('--v070')
  const lead=codeOf(final.growth.squad[0]),roster=Object.keys(final.growth.families).map(codeOf)
  if(pilot){
    // Keep the real first chapter and verify the save survives closing it.
    const saved=await read()
    const {writeFileSync}=await import('node:fs')
    writeFileSync(base+'start-'+(solo?'desktop':'touch')+'.json',JSON.stringify(saved))
    await p.reload()
    await p.waitForSelector('#loading',{state:'hidden',timeout:18000})
    await p.waitForTimeout(350)
    const back=await read()
    assert.deepEqual(back.growth,saved.growth)
    assert.deepEqual(back.study,saved.study)
    assert.deepEqual(back.voyage,saved.voyage)
  }
  await hit('go-homeward')
  await pic('two-map')
  for(let i=0;i<11;i++){
    if(i===5)await hit('tideMap')
    await hit('port-'+i)
    let f=lead,n=0
    const history=[]
    const row=async()=>(await read()).voyage.homeward?.ports[i]?.run
    let home=(await read()).voyage.homeward??{nets:['',''],ports:{}}
    let b=board(i,v72?previewRun(home,i,roster,false,wing(final)):await row()??emptyRun(home,false,wing(final)))
    if(v72&&i>=5){
      assert.equal(b.charter,'crew')
      await p.screenshot({path:base+'opening-'+(solo?'solo':'crew')+'-'+i+'.png',scale:'css'})
    }
    assert.ok(!b.step)
    if((watch||process.argv.includes('--v069'))&&i!==4&&i!==10){
      const trial=p.locator('[data-action^="weigh-assist-"]:enabled').first()
      if(await trial.count()){
        const before=await read()
        await hit(await trial.getAttribute('data-action'))
        await pic('wave-try-'+i)
        for(const side of [0,1]){
          const next=p.locator('[data-action^="testWave-'+side+'-"]:enabled').first()
          if(await next.count())await hit(await next.getAttribute('data-action'))
        }
        await pic('wave-echo-'+i)
        await hit('foldWave')
        assert.deepEqual(await read(),before)
        console.log('WAVE',i,'same opening, two follow-ups, cancel')
      }
    }
    if(v72&&!solo&&i===9&&(v73||process.argv.includes('--rerun'))){
      const before=await read()
      await hit('helmFirst-9-3')
      assert.deepEqual(await read(),before)
      f=3
      history.push('先手留盾')
      await p.screenshot({path:base+'lead-nine.png',scale:'css'})
    }
    while(!b.end){
      if(watch&&b.previous>=0&&b.turn===(b.wave?0:1)){
        await p.waitForTimeout(280)
        await p.screenshot({path:(pilot?base:'artifacts/v070/')+'helm-'+(solo?'solo':'crew')+'-'+i+'-'+b.wave+'.png',scale:'css'})
        assert.equal(await p.locator('[data-action^="crystal-"]:enabled').count(),0)
        if(solo){
          const saved=await row()
          f=roster.find(r=>r!==b.previous&&pilotAllowed(b,saved,r))
          await bring(f)
          history.push('换舵')
        }
      }
      if(pilot&&b.step===2){
        const r=await row()
        assert.equal(r.helm,3)
        await p.waitForTimeout(260)
        await p.screenshot({path:base+'pilot-'+(solo?'solo':'crew')+'-'+i+'.png',scale:'css'})
        const reserve=roster.filter(q=>q!==b.previous&&q!==+r.log[0])
        const choices=await p.locator('[data-action^="pilot-"]:enabled').evaluateAll(buttons=>buttons.map(a=>a.dataset.action))
        assert.ok(choices.length)
        if(solo){
          f=reserve[0];await bring(f);history.push('自选第三棒')
        }else{
          const ranked=choices.map(action=>{
            const [f,j]=action.split('-').slice(-2).map(Number),hit=forecast(b,f,j,0)
            return {action,f,j,rank:hit.hearts*10+hit.total+(hit.pearl?5:0)}
          }).sort((x,y)=>y.rank-x.rank)
          const chosen=ranked[0]
          f=chosen.f;assert.ok(reserve.includes(f))
          const next=fire(b,f,chosen.j,0)
          await hit(chosen.action,410)
          assert.deepEqual(board(i,await row()),next)
          history.push('领航'+chosen.j)
          b=next;continue
        }
      }
      const cards=solo?[]:sailingChoices(b,f,roster,home)
      let j=surge(b),tool=0,action
      if(cards.length){
        await pic('fork-'+i+'-'+b.wave)
        const dive=cards[1],protect=b.hearts<3||i===1||i===6||i===9||!b.wave&&(i===4||i===10)
        const chosen=dive&&!protect&&dive.hit.hearts>=0?dive:cards[0]
        f=chosen.f;j=chosen.j;tool=chosen.tool;action=chosen.id
        history.push(chosen.name)
      }else if(!solo&&b.riposte){
        const side=[0,1,2].filter(k=>b.left[k]&&k!==j)
        if(side.length){
          j=pearlAt(b)>=0?pearlAt(b):side[0]
          history.push('反击');n++;await pic('counter-'+i+'-'+b.wave)
        }
      }
      if(!solo&&j===surge(b)&&!tool&&!b.riposte&&b.step>1&&pearlAt(b)>=0&&forecast(b,f,pearlAt(b),0).hearts>=0)j=pearlAt(b)
      const next=fire(b,f,j,tool)
      await hit(action??'crystal-'+b.step+'-'+j,tool||next.end||next.wave!==b.wave?420:275)
      const saved=await row()
      assert.deepEqual(board(i,saved),next)
      b=next
    }
    const run=await row(),entry=relayHits(run.log)
    assert.ok(b.won)
    if(watch)assert.ok(run.helm===(pilot?3:2)&&run.log[0]!==run.log[3])
    if(pilot&&b.step>=3)assert.equal(new Set([run.log[0],run.log[3],run.log[6]]).size,3)
    if(solo)assert.ok(!entry.length&&(watch||run.log.match(/.../g).every(a=>+a[0]===lead)))
    else assert.equal(entry.length,i===4||i===10?2:1)
    const stat={i,step:b.step,stars:stars(b),hearts:b.hearts,pearls:b.pearls,history,log:run.log,counters:n,wing:b.wing,flew:b.flew}
    log('tidal',stat)
    console.log('PORT',i,b.step,b.hearts,b.pearls,stars(b),run.log,history.join('/'))
    await pic('two-won-'+i)
    if(process.argv.includes('--v0913')||process.argv.includes('--v100')||((process.argv.includes('--v095')||process.argv.includes('--v094'))||process.argv.includes('--v093'))){
      const before=await read()
      await hit('showPort')
      await pic('two-report-'+i)
      assert.equal(await p.locator('[data-action="testBest"]:enabled').count(),1)
      await hit('foldBack')
      assert.deepEqual(await read(),before)
    }
    if(process.argv.some(a=>/^--v\d{3,4}$/.test(a)&&Number(a.slice(3))>=65)&&i!==4&&i!==10){
      const before=await read()
      await hit(b.hearts<3?'seeHeart':'seePace',680)
      await pic('two-review-'+i)
      await hit('recast-0',680)
      await pic('two-other-'+i)
      await hit('endReview')
      assert.deepEqual(await read(),before)
    }
    await hit(process.argv.includes('--v095')?'back':'close')
  }
  const post=await read()
  assert.deepEqual(post.study,final.study);assert.deepEqual(post.growth,final.growth)
  if(solo)assert.equal(post.voyage.homeward.banners,undefined)
  else assert.equal(Object.keys(post.voyage.homeward.banners.ports).length,13)
  await pic('waves');await hit('bannerBook');await pic('album');await hit('back');await hit('rescueMap')
  await pic('hang-flags')
  console.log('PASS 11 ports from fresh campaign',solo?(watch?'manual watch':'one actor'):'two sailing routes')
}
