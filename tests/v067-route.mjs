import assert from 'node:assert/strict'
import {tap} from './browser.mjs'
import {litQuay,keepsake} from '../src/domain/lanterns.ts'

// Continue on the same tab, with the same ship and crew as the two chapters.
// The second chapter map must be back in place for the following challenges.
export async function harborLights({p,read,folder,desktop}){
  const seed=await read()
  assert.equal(seed.growth.clears.length,24)
  assert.equal(seed.voyage.lanterns,undefined)
  const hit=async id=>{
    await p.locator('[data-action="'+id+'"]:enabled').first().waitFor({timeout:7500})
    await tap(p,id,370)
  }
  const snap=async name=>p.screenshot({path:folder+'lights-'+name+'.png',scale:'css'})
  try{
    await hit('close')
    await hit('arcade')
    await hit('lampNight')
    await snap('welcome')
    for(const [i,[water,pilot,path]] of [[0,'F03','5123'],[2,'F01','59ab']].entries()){
      if(i)await hit('lightAgain')
      await hit('oar-'+pilot)
      await hit('pool-'+water)
      await hit('lightLaunch')
      for(let j=0;j<path.length;j++){
        if(j===1)await snap('water-'+i)
        await hit('paddle-'+water+'-'+path.slice(0,j)+'-'+parseInt(path[j],12))
      }
      const l=(await read()).voyage.lanterns
      assert.equal(l.last.bay,seed.voyage.docking.route)
      assert.equal(l.last.star,seed.voyage.pets.nest?.active??0)
      assert.equal(keepsake(l.last).caught.length,3)
      assert.deepEqual(litQuay(l),[true,!!i])
      await snap('end-'+i)
    }
    await hit('back')
    await hit('close')
    await hit('go-homeward')
    const end=await read()
    assert.deepEqual(end.study,seed.study)
    assert.deepEqual(end.growth,seed.growth)
    assert.deepEqual(end.voyage.homeward,seed.voyage.homeward)
    console.log('PASS T143 on same fresh save',desktop?'desktop':'touch',seed.voyage.docking.route,'two landings, six lamps, no extra questions or rewards')
  }catch(err){
    console.error('lamp night',await p.locator('button:enabled').evaluateAll(all=>all.map(b=>b.dataset.action)))
    await snap('error')
    throw err
  }
}
