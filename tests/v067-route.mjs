import {routeVersion} from './route-version.mjs'
import assert from 'node:assert/strict'
import {writeFileSync} from 'node:fs'
import {tap} from './browser.mjs'
import {litQuay,keepsake} from '../src/domain/lanterns.ts'

// Continue on the same tab, with the same ship and crew as the two chapters.
// The second chapter map must be back in place for the following challenges.
export async function harborLights({p,read,folder,desktop}){
  const groupedGames=['--v094','--v095','--v096','--v097','--v098','--v099'].some(flag=>process.argv.includes(flag))
  const separateEditors=groupedGames||process.argv.includes('--v093')
  const seed=await read()
  assert.equal(seed.growth.clears.length,24)
  assert.equal(seed.voyage.lanterns,undefined)
  const hit=async id=>{
    if(separateEditors&&/^(pool|oar)-/.test(id))await hit(id.startsWith('pool-')?'editPool':'editOar')
    await p.locator('[data-action="'+id+'"]:enabled').first().waitFor({timeout:7500})
    await tap(p,id,370)
  }
  const snap=async name=>p.screenshot({path:folder+'lights-'+name+'.png',scale:'css'})
  try{
    await hit('close')
    if(p.cloudRead){await hit('pause');await hit('hub')}
    await hit('arcade')
    if(groupedGames&&!await p.locator('[data-action="lampNight"]').count())await hit('games-0')
    await hit('lampNight')
    await snap('welcome')
    if(separateEditors){
      assert.equal(await p.locator('[data-action^="oar-"],[data-action^="pool-"]').count(),0)
      const before=await read()
      await hit('editOar');await snap('players');await hit('foldLight')
      await hit('editPool');await snap('waters');await hit('back')
      assert.deepEqual(await read(),before)
    }
    const v70=((routeVersion>=71)||process.argv.includes('--v070'))
    const v68=v70||process.argv.includes('--v068')||process.argv.includes('--v069')
    for(const [i,[water,pilot,path]] of [[0,'F03','5123'],[2,'F01','59ab']].entries()){
      if(i)await hit('lightAgain')
      await hit('oar-'+pilot)
      await hit('pool-'+water)
      if(v68){
        const rev=(await read()).rev
        await hit('bank-'+i)
        await snap('goal-'+i)
        await hit('aimBank')
        assert.equal((await read()).rev,rev)
      }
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
    if(v68){
      const before=await read()
      await hit('lightAgain')
      await hit('pool-0')
      await hit('bank-0')
      await snap('old-tree')
      if(v70||process.argv.includes('--v069')){
        await hit('tryL-0')
        await snap('ghost')
        const arrow=p.locator('[data-action^="ghost-"]:enabled').first()
        await hit(await arrow.getAttribute('data-action'))
        await snap('ghost-next')
        await hit('back')
      }
      await hit('closeTrail')
      assert.deepEqual(await read(),before)
      if((v70||process.argv.includes('--v069'))&&!desktop){
        for(const [water,id,path] of [[0,'F01','0159ab'],[1,'F01','89a623'],[1,'F01','8956ab'],[2,'F02','5123']]){
          await hit('oar-'+id);await hit('pool-'+water);await hit('lightLaunch')
          for(let j=0;j<path.length;j++)await hit('paddle-'+water+'-'+path.slice(0,j)+'-'+parseInt(path[j],12))
          await hit('lightAgain')
        }
        const gold=(await read()).voyage.lanterns.best
        assert.equal(Object.keys(gold).length,6)
        if(v70||process.argv.includes('--main65'))writeFileSync(folder+'six-save.json',JSON.stringify(await read()))
        await snap('six')
        await hit('ringBook');if(groupedGames)await hit('nightMate');await hit('album-F04');if(groupedGames)await hit('nightChartEdit');await hit('ring-0')
        await snap('album')
        await hit('launchRing')
        for(const path of ['567b','59ab']){
          for(let j=0;j<path.length;j++){
            if(j===1)await snap('ring-'+path)
            await hit('gate-0-0-'+path.slice(0,j)+'-'+parseInt(path[j],12))
          }
          await snap('bank-'+path)
          const l=(await read()).voyage.lanterns
          assert.deepEqual(l.best,gold)
          if(path==='567b'){assert.deepEqual(l.night.album,{});await hit('ringAgain')}
          else assert.deepEqual(Object.values(l.night.album),[path])
        }
        await hit('nightShelf');await snap('new-star');await hit('leaveAlbum')
        console.log('PASS T149 on same fresh save, six original crowns, miss and replay, first gold portrait')
      }
    }
    await hit('back')
    await hit('close')
    if(p.cloudRead&&await p.locator('[data-action=collection]').count())await hit('close')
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
