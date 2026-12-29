import assert from 'node:assert/strict'
import {board,codeOf,emptyRun,fire,surge,pearlAt,stars,relayHits} from '../src/domain/homeward.ts'
import {wing} from '../src/domain/starBow.ts'
import {forecast,sailingChoices} from '../src/ui/portGuide.ts'

// No planner or future state. Read the two displayed actions and direct
// hits. Deliberately alternate the two routes, including both boss phases.
export async function cross({p,read,pic,hit,final,log,solo}){
  const lead=codeOf(final.growth.squad[0]),roster=Object.keys(final.growth.families).map(codeOf)
  await hit('go-homeward')
  await pic('two-map')
  for(let i=0;i<11;i++){
    if(i===5)await hit('tideMap')
    await hit('port-'+i)
    let f=lead,n=0
    const history=[]
    const row=async()=>(await read()).voyage.homeward?.ports[i]?.run
    let home=(await read()).voyage.homeward??{nets:['',''],ports:{}}
    let b=board(i,await row()??emptyRun(home,false,wing(final)))
    assert.ok(!b.step)
    while(!b.end){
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
    if(solo)assert.ok(!entry.length&&run.log.match(/.../g).every(a=>+a[0]===lead))
    else assert.equal(entry.length,i===4||i===10?2:1)
    const stat={i,step:b.step,stars:stars(b),hearts:b.hearts,pearls:b.pearls,history,log:run.log,counters:n,wing:b.wing,flew:b.flew}
    log('tidal',stat)
    console.log('PORT',i,b.step,b.hearts,b.pearls,stars(b),run.log,history.join('/'))
    await pic('two-won-'+i)
    if((process.argv.some(a=>/^--v06[67]$/.test(a))||process.argv.includes('--v065'))&&i!==4&&i!==10){
      const before=await read()
      await hit(b.hearts<3?'seeHeart':'seePace',680)
      await pic('two-review-'+i)
      await hit('recast-0',680)
      await pic('two-other-'+i)
      await hit('endReview')
      assert.deepEqual(await read(),before)
    }
    await hit('close')
  }
  const post=await read()
  assert.deepEqual(post.study,final.study);assert.deepEqual(post.growth,final.growth)
  if(solo)assert.equal(post.voyage.homeward.banners,undefined)
  else assert.equal(Object.keys(post.voyage.homeward.banners.ports).length,13)
  await pic('waves');await hit('bannerBook');await pic('album');await hit('back');await hit('rescueMap')
  await pic('hang-flags')
  console.log('PASS 11 ports from fresh campaign',solo?'one actor':'two sailing routes')
}
