import test from 'node:test'
import assert from 'node:assert/strict'
import {createApp} from '../src/app.ts'
import {memory} from '../src/platform/save.ts'
import {question} from '../src/domain/content.ts'
import type {Images} from '../src/ui/paint.ts'
import type {Frame} from '../src/ui/model.ts'

test('B08 最后一招先保存，再休息两分钟，禁止提前答题或自动出招',async()=>{
  const store=memory()
  const stamp=Date.now
  let now=stamp()
  Date.now=()=>now
  try{
    let ui:Frame|undefined
    const app=createApp({storage:async()=>store,tone(){},pref:()=>'',images:{} as Images,reduced:true,
      context:new Proxy({} as CanvasRenderingContext2D,{get:()=>()=>({addColorStop(){}})}),
      buttons:(p,f)=>{ui=f}})
    await app.start()
    const draw=(n:number)=>{now+=n;app.draw(true)}
    const hit=async(id:string)=>{await app.input(id);draw(340)}
    draw(0)
    await hit('start');await hit('adopt-F02');await hit('sail-1-1')
    let beats=0
    while(ui!.chapter){
      assert.ok(++beats<10)
      await hit('plot-next-start-'+ui!.chapter!.part)
    }
    assert.ok(beats>0)
    await hit('land');await hit('charge')
    const before=(await store.open('island','')).game
    // Include the time spent reading on the same foreground clock.
    for(let n=0;n<4493-beats;n++)draw(200)
    assert.equal(ui!.panel,'play')
    const id=question(before.activity.issued!.item).answer
    await hit('option-'+id)
    assert.equal(ui!.panel,'rest')
    const read=async()=>(await store.open('island','')).game
    assert.equal((await read()).activity.roundsDone,0)
    assert.equal((await read()).activity.reef!.bulbs.length,1)
    await hit('light')
    assert.equal((await read()).rev,before.rev+1)
    draw(120000)
    assert.equal(ui!.panel,'pause')
    await hit('back')
    assert.equal(ui!.panel,'play')
    assert.equal((await read()).activity.issued,null)
    await hit('light')
    assert.equal((await read()).activity.roundsDone,1)
  }finally{Date.now=stamp}
})
