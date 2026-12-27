import assert from 'node:assert/strict'
import {writeFileSync} from 'node:fs'
import {launch} from './browser.mjs'
import {fleet} from './v039-crew.mjs'
import {island} from './v031-play.mjs'
import {board,drop,stars} from '../src/domain/homeward.ts'
import {knownSkills,readTool} from '../src/domain/sigils.ts'

// The rule tests found these routes on a legally recruited team without additional aid.
// The browser must be able to choose every actor, tool and lane from the normal UI.
const plays=[
  [4,'rush','32301B420303800'],[4,'rescue','21042212020C023'],
  [10,'rush','21342C100311300100420'],[10,'rescue','21342000012011031C323100']
]
const game=fleet(),b=await launch()
try{
  const t=await island(b,390,844,'speed-390',false)
  const {hit,btn,p,read,snap}=t
  const has=async id=>!!await btn(id).count()
  const summary=[]
  await t.load(game.state)
  const start=await read()
  console.log('OWNED',knownSkills(start))
  await hit('go-homeward')
  for(const [i,k,actions] of plays){
    const name=i+'-'+k
    if(!await has('port-'+i))await hit(i===4?'rescueMap':'tideMap')
    await hit('port-'+i)
    await hit('retryPort',350)
    for(let n=0;n<actions.length;n+=3){
      const f=Number(actions[n]),j=Number(actions[n+1]),tool=readTool(actions[n+2])
      if(!await has('foldTide'))await hit('teamTide',160)
      await hit('bring-'+f,150)
      if(await has('foldTide'))await hit('foldTide',160)
      if(tool>=10){
        await snap('prior-'+name)
        await hit('duo',155)
        await hit('duoMove-'+tool,155)
        await hit('duoAim-'+j,155)
        await snap('choice-'+name)
        await hit('duoCast-'+n/3,75)
        await snap('impact-'+name)
        await p.waitForTimeout(360)
        await snap('next-'+name)
      }else{
        if(tool)await hit('relic-'+tool,160)
        await hit('crystal-'+n/3+'-'+j,370)
      }
      assert.equal((await read()).voyage.homeward.ports[i].run.log,actions.slice(0,n+3))
    }
    const s=await read(),v=s.voyage.homeward.ports[i],r=board(i,v.run)
    assert.deepEqual(v[k],v.run)
    assert.equal(drop(r),k)
    assert.equal(stars(r),3)
    await snap('result-'+name)
    await hit('studySeal-'+k)
    await hit('cycleLink')
    const open=await p.locator('button[data-action^="probe-"]:enabled').first().getAttribute('data-action')
    await hit(open)
    await snap('study-'+name)
    await hit('back')
    assert.equal((await read()).rev,s.rev)
    await hit('back')
    summary.push({i,k,actions,steps:r.step,hearts:r.hearts,pearls:r.pearls,stars:stars(r)})
    console.log('FULL REWARD',name,r.step,r.hearts,r.pearls,stars(r))
  }
  await t.reload()
  const end=await read()
  assert.deepEqual(start.study,end.study);assert.deepEqual(start.growth,end.growth)
  writeFileSync('artifacts/v039/speed-390/results.json',JSON.stringify(summary,null,2))
  await t.close()
}finally{await b.close()}
