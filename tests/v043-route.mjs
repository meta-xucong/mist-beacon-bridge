import assert from 'node:assert/strict'
import {chartFor,replay,rating,targets,personal,prices,doubleGold} from '../src/domain/festival.ts'

export function perfect(c,w){
  for(let i=0;i<729;i++){
    const line=i.toString(3).padStart(6,'0')
    const b=replay(c,w,line)
    if(b&&rating(b)===3)return line
  }
  throw new Error('No perfect route '+c+' '+w)
}

export async function raceJourney({p,read,hit,reload,folder,snap}){
  const go=async(...ids)=>{for(const id of ids)await hit(id)}
  const f=async()=>(await read()).voyage.homeward.festival
  const base=await read(),c=chartFor(base.day)
  const pic=async key=>{
    const id='fair-'+key
    if(snap)await snap(id)
    else await p.screenshot({path:folder+id+'.png',scale:'css'})
    const all=await p.locator('button[data-action]:enabled').evaluateAll(bs=>bs.map(b=>[b.dataset.action,b.getBoundingClientRect().toJSON()]))
    const {width,height}=p.viewportSize()
    for(const [name,r] of all.filter(([name])=>/^(race|fair|aimHeat|fireHeat|paint|reHeat|otherHeat|resumeHeat|confirmDrop)/.test(name))){
      assert.ok(r.x>=-1&&r.y>=-1&&r.bottom<=height+1&&r.right<=width+1&&r.height>=43&&r.width>=43,id+' '+name)
      for(const [nm,z] of all)if(name!==nm)assert.ok(Math.min(r.bottom,z.bottom)-Math.max(z.y,r.y)<1||Math.min(r.right,z.right)-Math.max(z.x,r.x)<1,id+' '+name+' overlaps '+nm)
    }
  }
  await pic('map')
  await go('arcade','games-2','raceDoor');await pic('lobby')
  await hit('fairNext');await pic('practice');await hit('fairToday')
  const logs=[perfect(c,0),perfect(c,1)]
  assert.notEqual(logs[0],logs[1])
  for(const w of [0,1]){
    const line=logs[w]
    await hit(w?'otherHeat':'race-0',350)
    const active=await f()
    assert.equal(active.run.chart,c)
    assert.equal(active.run.weapon,w)
    assert.equal(active.run.day,base.day)
    for(const [k,j] of [...line].entries()){
      const before=await read(),a='aimHeat-'+k+'-'+j
      if(k===0)await pic('start-'+w)
      if(k===3)await pic('phase-'+w)
      const b=replay(c,w,line.slice(0,k)),choice=targets(b).choices[j]
      await hit(a,170)
      if(k===0||k===3)await pic('preview-'+w+'-'+k)
      assert.deepEqual(await read(),before)
      await hit(k%2?a:'fireHeat-'+k,355)
      const r=(await f()).run
      assert.equal(r.line,line.slice(0,k+1))
      const next=replay(c,w,r.line)
      assert.equal(next.hearts,b.hearts-Number(!choice.shield))
      assert.equal(next.pearls,b.pearls+Number(choice.take))
      if(k===1&&!w){
        await reload()
        await go('arcade','games-2','raceDoor');await pic('resuming')
        await go('dropHeat','keepHeat','resumeHeat')
        assert.deepEqual((await f()).run,r)
      }
    }
    await pic('won-'+w)
    const state=await read(),book=state.voyage.homeward.festival
    assert.equal(state.growth.shells,base.growth.shells+15*(w+1))
    assert.equal(rating(personal(book,c,w)),3)
    assert.equal(book.wins.length,w+1)
  }
  assert.ok(doubleGold(await f(),c))
  await hit('raceShop');await pic('outfit')
  await go('paint-2','paint-1','paint-0')
  assert.equal((await f()).owned.length,0)
  await hit('paintBuy');await pic('wear')
  assert.equal((await read()).growth.shells,base.growth.shells+30-prices[0])
  await go('paintOff','paintWear','returnPaint','keepPaint','returnPaint','paintRefund')
  assert.equal((await read()).growth.shells,base.growth.shells+30)
  await go('paintBuy','back','back')
  await pic('gold')
  await hit('back')
  await reload();await pic('return')
  const end=await read()
  assert.equal(end.voyage.homeward.festival.wear,0)
  assert.deepEqual(end.voyage.homeward.ports,base.voyage.homeward.ports)
  assert.deepEqual(end.study,base.study)
  assert.deepEqual(end.growth,{...base.growth,shells:base.growth.shells+15})
  console.log('PASS daily pair, resume, preview, dual gold, wear, refund, reload',c,logs,base.growth.shells,end.growth.shells)
}
