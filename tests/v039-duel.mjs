import {routeVersion} from './route-version.mjs'
import assert from 'node:assert/strict'
import {writeFileSync} from 'node:fs'
import {board,drop,emptyRun,lee,stars,surge,tow} from '../src/domain/homeward.ts'
import {knownSkills,prize} from '../src/domain/sigils.ts'

export async function rematch({p,read,hit,reload,folder}){
  const btn=id=>p.locator('[data-action="'+id+'"]:enabled')
  const has=async id=>!!await btn(id).count()
  const pic=async id=>p.screenshot({path:folder+id+'.png',scale:'css'})
  const before=await read(),log=[]
  if(!await has('port-4')&&!await has('port-10')&&await has('back'))await hit('back')
  if(await has('go-homeward'))await hit('go-homeward')
  const navigate=async i=>{
    if(!await has('port-'+i))await hit(i===4?'rescueMap':'tideMap')
    await hit('port-'+i)
    if(await has('retryPort'))await hit('retryPort',380)
  }
  for(const i of [4,10]){
    for(const k of ['rush','rescue']){
      const initial=await read()
      const id=i+'-'+k,skills=knownSkills(initial)
      await navigate(i)
      if(process.argv.includes('--recover')){
        const stored=await read()
        await hit('sealBook',190);await hit('aimSeal-'+k,190)
        await pic('practice-'+id);await hit('trackSeal',220)
        assert.deepEqual(await read(),stored)
      }
      let turn=0,b,cast=false
      for(;turn<34;turn++){
        const t=(await read()).voyage.homeward
        b=board(i,t.ports[i]?.run??emptyRun(t))
        assert.ok(b)
        if(b.end)break
        if((routeVersion>=71)&&b.step===2)await hit(await p.locator('[data-action^="bring-"]:enabled').first().getAttribute('data-action',{timeout:2000}))
        const j=surge(b)
        if(!cast&&b.step&&(k==='rush'||b.wave)){
          assert.ok(await has('duo'),'合击入口 '+id)
          const start=(await read()).rev
          await pic('ready-'+id)
          await hit('duo',170)
          if(i===4&&k==='rush'){
            await hit('duoMove-18',160);await pic('locked')
            assert.ok(!await has('duoCast-'+b.step))
            await hit('duoBack',160);assert.equal((await read()).rev,start)
            await hit('duo',160)
            await hit('duoNext',160);await hit('duoPrev',160)
          }
          const tool=k==='rush'?(i===10?18:skills.includes(14)?14:10):(i===10?19:skills.includes(15)?15:11)
          const target=k==='rush'?j:i===4?tow(b):lee(b,tool)
          assert.ok(target>=0)
          await hit('duoMove-'+tool,145)
          await hit('duoAim-'+target,145)
          assert.equal((await read()).rev,start)
          await pic('duo-'+id)
          await hit('duoCast-'+b.step,500)
          const state=await read(),after=board(i,state.voyage.homeward.ports[i].run)
          assert.equal(after.step,b.step+1);assert.equal(after.link?.tool,tool)
          assert.equal(after.link.wave,k==='rush'?0:1)
          assert.ok(!await has('duo'))
          cast=true
          await pic('struck-'+id)
        }else{
          if(((routeVersion>=71)||process.argv.includes('--v070'))&&b.turn===(b.wave?0:1)){
            const id=await p.locator('[data-action^="bring-"]:enabled').first().getAttribute('data-action',{timeout:1500})
            await hit(id,220)
          }
          await hit('crystal-'+b.step+'-'+j,300)
        }
      }
      assert.equal(b?.won,true,id)
      assert.equal(drop(b),k,id)
      assert.ok(cast)
      const s=await read(),row=s.voyage.homeward.ports[i]
      assert.deepEqual(row[k],row.run)
      assert.ok(knownSkills(s).includes(prize(i,k)))
      await pic('loot-'+id)
      if(await has('studySeal-'+k)||process.argv.includes('--confirm')){
        await hit('studySeal-'+k,220)
        const step=Math.floor(row[k].log.search(/[A-L]/)/3)
        const at=board(i,{...row[k],log:row[k].log.slice(0,step*3)})
        const target=surge(at)
        await hit('cycleLink',180)
        await hit('probe-'+target,180)
        await pic('study-'+id)
        await hit('resetProbe',185)
        await hit('back',190)
        assert.equal((await read()).rev,s.rev)
      }
      await hit('testBest',220)
      await pic('rehearsal-'+id)
      await hit('back',200)
      assert.equal((await read()).rev,s.rev)
      log.push({i,k,log:row.run.log,steps:b.step,stars:stars(b),hearts:b.hearts,tool:b.link.tool,won:prize(i,k)})
      console.log('DUO',log.at(-1))
      await hit('back',250)
    }
  }
  const done=await read()
  assert.deepEqual(done.growth,before.growth)
  assert.deepEqual(done.study,before.study)
  assert.ok([18,19,20,21].every(n=>knownSkills(done).includes(n)))
  await pic('rematches')
  await reload()
  assert.deepEqual((await read()).voyage.homeward,done.voyage.homeward)
  writeFileSync(folder+'rematch.json',JSON.stringify(log,null,2))
  console.log('PASS 2 bosses × 2 waves, four usable rewards, rehearsal and reload')
}
