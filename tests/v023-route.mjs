// A continuous trip, staying in the same isolated profile after the fourth lighthouse.
import {appendFileSync,mkdirSync,writeFileSync} from 'node:fs'
import {board,stars,havens} from '../src/domain/homeward.ts'
import assert from 'node:assert/strict'

export function tripLog(dir='artifacts/v023/trip/'){
  mkdirSync(dir,{recursive:true})
  for(const name of ['route','tidal'])writeFileSync(dir+name+'.ndjson','')
  return (name,row)=>appendFileSync(dir+name+'.ndjson',JSON.stringify(row)+'\n')
}

export async function followSurge({p,read,pic,hit,final,log}){
  await hit('go-homeward')
  await pic('two-map')
  for(let i=0;i<havens.length;i++){
    if(i===5){await hit('tideMap');await pic('waves')}
    await hit('port-'+i)
    await pic('two-'+i)
    if(!i&&process.argv.includes('--v034')){
      await hit('petPower-F02');await hit('crystal-0-2',440);await pic('guard-pearl')
      const s=await read(),b=board(0,s.voyage.homeward.ports[0].run)
      assert.deepEqual([!!b.trained,b.pearls,b.hearts],[true,1,3])
      await hit('retryPort')
    }
    for(let j=0;j<36;j++){
      const current=await read(),run=current.voyage.homeward?.ports?.[i]?.run
      const b=run&&board(i,run)
      if(b?.end){
        assert.ok(b.won)
        assert.deepEqual([stars(b),b.hearts,b.pearls],[2,3,0])
        if(i===10&&b.edition===24)assert.ok(b.step<=18)
        log('tidal',{i,step:b.step,hearts:b.hearts,pearls:b.pearls,stars:stars(b),log:run.log})
        console.log('FOLLOW',i,b.step,b.hearts,stars(b))
        await pic('two-won-'+i)
        const before=await read()
        await hit('seePace')
        await pic('review-'+i)
        assert.equal(await p.locator('[data-action^=crystal]').count(),0)
        await hit('endReview')
        assert.deepEqual(await read(),before)
        break
      }
      const btn=p.locator('button[data-action^="crystal-"][aria-label^="拦浪"]:enabled')
      await btn.waitFor({state:'attached',timeout:3500})
      const next=await btn.getAttribute('data-action')
      await hit(next,190)
      if(i===10&&b?.wave===0&&board(i,(await read()).voyage.homeward.ports[i].run)?.wave)await pic('phase2')
    }
    assert.ok(board(i,(await read()).voyage.homeward.ports[i].run)?.won)
    await hit('close')
  }
  const post=await read()
  assert.deepEqual(post.study.history,final.study.history);assert.deepEqual(post.growth,final.growth)
  await pic('no-pearl');await hit('rescueMap');await pic('no-haul')
  console.log('PASS 连续两章，11 场跟随拦浪、点空星再返回，学习档与角色成长不变')
}
