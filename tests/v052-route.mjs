import assert from 'node:assert/strict'
import {board,emptyRun,stars,pearlAt,surge,fire,codeOf} from '../src/domain/homeward.ts'
import {wing} from '../src/domain/starBow.ts'
import {tideChoices} from '../src/ui/portGuide.ts'

// One visible decision at a time. No path solver, relic, seal or salvaged ward.
// First use a protected pearl if possible. Otherwise take a free flank or brace.
export async function cross({p,read,pic,hit,final,log}){
  await hit('go-homeward')
  for(let i=0;i<11;i++){
    if(i===5)await hit('tideMap')
    await hit('port-'+i)
    const crew=Object.keys(final.growth.families).map(codeOf)
    const home=(await read()).voyage.homeward??{ports:{},nets:['','']}
    let b=board(i,emptyRun(home,false,wing(final))),f=codeOf(final.growth.squad[0]),forks=0
    const record=async()=>(await read()).voyage.homeward.ports[i].run
    while(!b.end){
      const [save,dive]=tideChoices(b,b.step?b.previous:f,crew)
      let tool=0,j=surge(b)
      if(dive){
        await pic('fork-'+i+'-'+b.wave)
        const choice=dive.hit.hearts<0?save:dive
        await hit(choice.id,355)
        f=choice.f;tool=choice.tool;j=choice.j
        forks++
      }else{
        if((b.ward||b.wing?.art==='ward'&&!b.flew)&&pearlAt(b)>=0)j=pearlAt(b)
        await hit('crystal-'+b.step+'-'+j,302)
      }
      b=fire(b,f,j,tool)
      assert.deepEqual(board(i,await record()),b)
      if(tool)await pic('choice-port-'+i+'-'+b.wave)
    }
    assert.ok(b.won&&b.hearts===3&&!b.link)
    assert.equal(forks,i===4||i===10?2:1)
    log('tidal',{i,wing:b.wing,flew:b.flew,step:b.step,hearts:b.hearts,pearls:b.pearls,stars:stars(b),log:(await record()).log})
    console.log('FORK',i,b.step,b.hearts,b.pearls,stars(b))
    await pic('two-won-'+i)
    await hit('close')
  }
  assert.deepEqual((await read()).growth,final.growth)
  assert.deepEqual((await read()).study,final.study)
  await hit('rescueMap')
}
