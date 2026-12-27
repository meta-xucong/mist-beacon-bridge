import {solveIssued} from './answer-ui.mjs'
import assert from 'node:assert/strict'
import {missions} from '../src/domain/rescue.ts'
import {campaign,question} from '../src/domain/content.ts'
import {knotNeeded,sequence} from '../src/domain/voyage.ts'

export async function completeJobs({p,read,pic,hit,reload}){
  await p.setViewportSize({width:320,height:568})
  await p.waitForTimeout(300)
  const route={
  F01:'GL',F02:'LL',F03:'LLB',F04:'LG',F05:'LG',F06:'LLGB',F07:'LLB',F08:'LGLG',F09:'LGLB',F10:'LGL',
  R1:'LG',R2:'LL',R3:'LGLLGB',R4:'LGLB',T1:'LGLBG',T2:'LLB',T3:'LGLBLGLB',T4:'LGLBLGLB'
 }
  await hit('arcade');await hit('games-2');await hit('go-dispatch');await pic('dispatch')
  const before=await read()
  for(const m of missions){
    await hit('jobs-'+m.id[0])
    if(m.pet&&Number(m.id.slice(1))>5)await hit('page-1')
    if(m.id==='R1')await pic('rescue-list')
    await hit('inspect-'+m.id)
    if(m.id==='F01'||m.id==='T4')await pic('opening-'+m.id)
    await hit('embark-'+m.id);await hit('land')
    if(m.id==='F01'){
      await hit('go-briefing');await pic('goal')
      await hit('go-abandon');await pic('abandon');await hit('back')
      await hit('go-abandon');await hit('giveUp')
      assert.equal((await read()).voyage.screen,'map')
      await hit('arcade');await hit('games-2');await hit('go-dispatch');await hit('jobs-F');await hit('inspect-F01')
      await hit('embark-F01');await hit('land')
    }
    const d=campaign.find(v=>v.node===m.node)
    for(let i=0;i<35;i++){
      const a=(await read()).activity
      assert.equal(a.mission,m.id)
      if(m.pet)await pic('errand-'+m.id+'-'+a.roundsDone)
      if(a.phase==='won')break
      if(knotNeeded(a)){await hit('knot-'+sequence(a.node)[a.knots]);continue}
      const n=a.roundsDone
      if(n>0&&n<=2&&['R2','T2'].includes(m.id)){
        await hit('switch');await hit('swap-'+a.party.find(id=>id!==a.active))
      }
      if(m.id==='R2'&&n===1||m.id==='T4'&&n===3)await pic('action-'+m.id)
      if(m.elite&&n===3){
        await hit('go-briefing');await pic('tactic-'+m.id);await hit('back')
        if(m.id==='T4')await reload()
      }
      const move=route[m.id][n]??(d.intent[n%3]>=8?'G':a.energy===2?'B':'L')
      await hit(({L:'light',G:'guard',B:'burst'})[move])
      if(m.id==='F01'&&n===0)await reload()
      const after=(await read()).activity
      if(n%2)assert.equal(after.turns.at(-1).echo,true)
      else await solveIssued(hit,question(after.issued.item),after.issued)
    }
    assert.ok((await read()).activity.keepsake,m.id)
    if(m.id==='T4')await pic('star-win')
    await hit('claim')
    if(m.id==='F01'){
      await pic('paths')
      await hit('train-support');assert.equal((await read()).voyage.rescue.styles.F01,'support')
      await hit('train-signature')
    }
    await hit('close');await hit('close')
    const proof=(await read()).voyage.rescue.prizes[m.id]
    if(m.pet){
      assert.equal(proof.turns.length,route[m.id].length,m.id)
      assert.equal(proof.turns.filter(t=>t.issue).length,Math.ceil(route[m.id].length/2))
    }
    console.log('PASS',m.id,m.title,proof.turns.length,proof.turns.filter(t=>t.issue).length)
  }
  await pic('star-sail')
  await hit('close')
  await reload()
  const s=await read()
  assert.deepEqual(s.growth,before.growth)
  assert.deepEqual(s.voyage.best,before.voyage.best)
  assert.equal(Object.keys(s.voyage.rescue.prizes).length,18)
  await hit('shop');await pic('equipped')
}
