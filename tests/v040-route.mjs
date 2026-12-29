import {routeVersion} from './route-version.mjs'
import assert from 'node:assert/strict'
import {writeFileSync} from 'node:fs'
import {board,emptyRun,surge,pearlAt,aim,stars} from '../src/domain/homeward.ts'
import {habitat,bonded,species} from '../src/domain/wild.ts'
import {knownSkills} from '../src/domain/sigils.ts'

// This path starts at the end of the full fresh-profile campaign as well as
// the narrow-layout fixture. Only real input events advance the game.
export async function wildJourney({p,read,hit,reload,folder,snap}){
  const has=async id=>!!await p.locator('[data-action="'+id+'"]:enabled').count()
  const pic=async id=>{
    if(snap)await snap(id)
    else await p.screenshot({path:folder+id+'.png',scale:'css'})
    const list=await p.locator('button[data-action]:enabled').evaluateAll(bs=>bs.map(b=>[b.dataset.action,b.getBoundingClientRect().toJSON()]))
    const {width,height}=p.viewportSize()
    for(const [key,a] of list.filter(([key])=>key.startsWith('wild'))){
      assert.ok(a.x>=-1&&a.y>=-1&&a.right<=width+1&&a.bottom<=height+1,id+' '+key)
      for(const [other,b] of list)if(key!==other)assert.ok(Math.min(b.bottom,a.bottom)-Math.max(a.y,b.y)<1||Math.min(b.right,a.right)-Math.max(a.x,b.x)<1,id+' '+key+' overlaps '+other)
    }
  }
  const wild=async()=>{await hit('arcade');await hit('games-1');await hit('wildDoor')}
  const home=async()=>{await hit('go-homeward');await wild()}
  const before=await read(),results=[]
  assert.ok(knownSkills(before).includes(20))
  await hit('go-homeward');await pic('wild-map')
  for(const id of species){
    await wild()
    await hit('wildTab-'+id)
    await pic('wild-'+id)
    for(let k=0;k<=9;k++){
      const s=await read(),v=s.voyage.homeward
      const path=v.wild?.sites[id]?.path??'',h=habitat(id,s.lap??1,path)
      if(h.ready)break
      if(!k&&id!==2){
        await hit('wildStep-'+(h.options[0]+1)%3)
        assert.equal((await read()).rev,s.rev)
        await pic('hint-'+id)
      }
      const value=id===2?h.options.at(-1):h.options[0]
      await hit('wildStep-'+value,245)
      assert.equal((await read()).voyage.homeward.wild.sites[id].path,path+value)
      if(!k){
        await reload()
        await home()
        await hit('wildTab-'+id)
        await pic('resumed-'+id)
        assert.equal((await read()).rev,s.rev+1)
      }
    }
    await p.waitForTimeout(220)
    await pic('touch-'+id)
    await hit('wildTouch',440)
    assert.ok(bonded((await read()).voyage.homeward,id))
    await pic('bond-'+id)
    await hit('wildBoard')
    assert.equal((await read()).voyage.homeward.wild.active,id)
    await pic('aboard-'+id)
    await hit('close');await hit('back')
    const i=[1,5,2][id-1]
    if(!await has('port-'+i))await hit(i>=5?'tideMap':'rescueMap')
    await hit('port-'+i)
    if(await has('retryPort'))await hit('retryPort',410)
    let last
    for(let k=0;k<30;k++){
      const v=(await read()).voyage.homeward,b=board(i,v.ports[i]?.run??emptyRun(v))
      assert.equal(b.friend,id)
      if(b.end){last=b;break}
      if((routeVersion>=71)&&b.step===2)await hit(await p.locator('[data-action^="bring-"]:enabled').first().getAttribute('data-action',{timeout:2000}))
      if(!k)await pic('wild-sail-'+id)
      const hot=surge(b)
      let j=hot
      if(id===1&&!b.helped)j=b.left.findIndex((n,k)=>n&&k!==hot)
      assert.ok(j>=0)
      if(id===2&&k===1){
        j=pearlAt(b)
        assert.ok(j>=0)
        await hit('duo');await hit('duoMove-20');await hit('duoAim-'+j)
        await pic('wild-duo')
        await hit('duoCast-'+b.step,530)
      }else{
          if(((routeVersion>=71)||process.argv.includes('--v070'))&&b.turn===(b.wave?0:1)){
            const id=await p.locator('[data-action^="bring-"]:enabled').first().getAttribute('data-action',{timeout:1500})
            await hit(id,220)
          }
          await hit('crystal-'+b.step+'-'+j,400)
      }
      const after=(await read()).voyage.homeward.ports[i].run
      const next=board(i,after)
      assert.equal(next.step,b.step+1)
      if(!b.helped&&next.helped){
        const f=Number(after.log.at(-3)),tool=id===2?20:0
        const yes=aim(b,f,j,tool),no=aim({...b,friend:undefined},f,j,tool)
        assert.equal(yes.help,id)
        const delta=yes.damage.map((n,k)=>n-no.damage[k])
        if(id===1)assert.ok(no.hurt&&!yes.hurt)
        else assert.ok(delta.some(n=>n>0))
        results.push({id,i,turn:next.helped,tool,delta,saved:Number(no.hurt)-Number(yes.hurt)})
        await pic('wild-help-'+id)
      }
    }
    assert.ok(last?.won&&last.helped,'no help in port '+i)
    if(id===2)assert.equal(last.link?.tool,20)
    const state=await read(),v=state.voyage.homeward
    assert.deepEqual(v.wild.sites[id].photo.run,v.ports[i].run)
    Object.assign(results.at(-1),{turns:last.step,stars:stars(last),hearts:last.hearts})
    await pic('wild-won-'+id)
    await hit('close');await wild();await hit('wildTab-'+id);await hit('wildPhoto')
    await pic('wild-photo-'+id)
    await hit('wildPhoto');await hit('wildPhoto');await hit('close')
    assert.equal((await read()).rev,state.rev)
    await hit('back')
    console.log('WILD',JSON.stringify(results.at(-1)))
  }
  await reload();await home();await pic('wild-album')
  await hit('wildPhoto');await hit('wildStay')
  const end=await read()
  assert.ok(!end.voyage.homeward.wild.active)
  assert.deepEqual(end.growth,before.growth)
  assert.deepEqual(end.study,before.study)
  assert.deepEqual(end.activity,before.activity)
  assert.equal(results.length,3)
  await reload()
  assert.deepEqual((await read()).voyage.homeward,end.voyage.homeward)
  writeFileSync(folder+'wild.json',JSON.stringify(results,null,2))
  console.log('PASS 3 habitats, 3 assists, pearl duet, 3 photos, leave and restore')
}
