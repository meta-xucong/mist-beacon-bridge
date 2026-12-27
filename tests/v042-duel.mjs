import assert from 'node:assert/strict'
import {writeFileSync} from 'node:fs'
import {island} from './v031-play.mjs'
import {launch} from './browser.mjs'
import {fleet,again} from './v039-crew.mjs'
import {board,surge,emptyRun,stars} from '../src/domain/homeward.ts'
import {equipped} from '../src/domain/tandem.ts'

// Two independent copies of exactly the same fleet. No insertions after load.
// Both strike left, then centre, then exclusively the breaking wave with F02.
const browser=await launch()
try{
  const g=fleet(),i=7
  again(g,i);g.act('crew');g.act('evolve',{family:'F02',action:1,key:'aboard',option:'guard'});g.act('harbor')
  const results=[]
  for(const [mood,path,turns,hp] of [['brave','chase',6,2],['kind','guard',9,3]]){
    const t=await island(browser,390,844,'twice-'+mood,false)
    const {load,read,go,hit,snap,btn,reload}=t
    await load(g.state)
    await go('crew','pairDoor','partner-lead','sailor-3','mood-'+mood,'style-'+path)
    await hit('tryPair-0-0',600)
    await hit('tryPair-1-1',675);await snap('rehearse')
    await go('pairSave','back','harbor')
    const setting=equipped((await read()).voyage.homeward)
    assert.deepEqual(setting,{lead:3,mate:1,mood,path})
    await hit('go-homeward')
    if(!await btn('port-7').count())await hit('tideMap')
    await hit('port-7')
    for(let n=0;n<=turns;n++){
      const v=(await read()).voyage.homeward,run=v.ports[i]?.run??emptyRun(v),b=board(i,run)
      assert.equal(b.step,n)
      if(n===turns){
        assert.ok(b.won)
        assert.equal(b.hearts,hp)
        assert.equal(b.paired,2)
        assert.deepEqual(v.training.pages['1-'+mood].memory,{i,run})
        results.push({mood,run,step:b.step,stars:stars(b),hearts:b.hearts,pearls:b.pearls})
        await snap('result')
        const final=await read()
        await hit('pairReplay',720)
        await snap('replay');await hit('back')
        assert.deepEqual(await read(),final)
        break
      }
      if(n===1){assert.equal(b.previous,3);await hit('bring-1');await snap('next')}
      await hit('crystal-'+n+'-'+(n<2?n:surge(b)),n===turns-1?1100:470)
      if(n===1)await snap('impact')
    }
    // Same two pets. Try a different line, with no paid power, tool or assist.
    const moves=mood==='brave'?['31','11','10','10','32']:['30','10','32','12','31']
    await hit('retryPort',460)
    let active=3
    for(const [turn,step] of moves.entries()){
      const [f,j]=step.split('').map(Number)
      if(f!==active){await hit('bring-'+f);active=f}
      await hit('crystal-'+turn+'-'+j,turn===4?1100:490)
      const now=(await read()).voyage.homeward,run=now.ports[i].run,b=board(i,run)
      assert.equal(run.log,moves.slice(0,turn+1).map(m=>m+'0').join(''))
      if(b.paired===turn+1)await snap('smart-hit')
      if(turn===4){
        assert.deepEqual([b.won,b.step,stars(b),b.hearts,b.pearls,b.paired],[true,5,3,3,1,mood==='brave'?2:4])
        assert.deepEqual(now.training.pages['1-'+mood].memory.run,results.at(-1).run)
        assert.deepEqual(now.ports[i].best,run)
        results.at(-1).retry={run,paired:b.paired,step:b.step,stars:stars(b),hearts:b.hearts,pearls:b.pearls}
        await snap('smart')
        await hit('pairReplay',720)
        await snap('smart-replay')
      }
    }
    await reload()
    await go('crew','pairDoor');await hit('pairPhoto',750);await snap('photo')
    assert.deepEqual(t.errors,[])
    await t.close()
  }
  assert.equal(results[0].run.log.slice(0,6),results[1].run.log.slice(0,6))
  writeFileSync('artifacts/v042/duel.json',JSON.stringify(results,null,2))
  console.log('PASS two fleets on the same port',JSON.stringify(results))
}finally{await browser.close()}
