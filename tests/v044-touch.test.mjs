import test from 'node:test'
import assert from 'node:assert/strict'
import {createApp} from '../src/app.ts'
import {memory} from '../src/platform/save.ts'

test('慢帧 · 防连点到期后不等下一帧，新的按下可用，不补发旧触点',async()=>{
  const stamp=Date.now,store=memory()
  let now=stamp(),view,ui
  try{
    Date.now=()=>now
    const app=createApp({storage:async()=>store,tone(){},pref:()=>'',images:{},reduced:true,
      context:new Proxy({},{get:()=>()=>({addColorStop(){}})}),
      buttons:(p,f)=>{ui=f;view=p}})
    await app.start()
    const hit=async id=>{await app.input(id);now+=340;app.draw(true)}
    app.draw(true)
    await hit('start');await hit('adopt-F02')
    if(ui.panel==='enroll')await hit('keep-book')
    await hit('sail-1-1')
    const rev=(await store.open('island','')).game.rev
    const point=()=>{
      const button=view.buttons.find(b=>b.id==='plot-next-start-'+ui.chapter.part)
      return [button.x+button.w/2,button.y+button.h/2]
    }
    const tapAt=p=>{app.down(...p);app.up(...p)}
    tapAt(point())
    assert.equal(ui.chapter.part,1)
    const second=point()
    now+=164
    tapAt(second)
    assert.equal(ui.chapter.part,1)
    now+=1
    // No simulated animation frame was delivered when the gate expired.
    tapAt(second)
    assert.equal(ui.chapter.part,2)
    app.up(...second)
    assert.equal(ui.chapter.part,2)
    const third=point()
    now+=160
    app.down(...third)
    now+=130
    app.up(...third)
    assert.equal(ui.chapter.part,2)
    assert.equal((await store.open('island','')).game.rev,rev)
  }finally{Date.now=stamp}
})
