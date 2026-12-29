import assert from 'node:assert/strict'
import test from 'node:test'
import {Paint} from '../src/ui/paint.ts'
import {render} from '../src/ui/render.ts'
import {games} from '../src/ui/arcade.ts'
import {present} from '../src/ui/model.ts'
import {pennantCount,pennants} from '../src/domain/homeward.ts'
import {marks,album,champ,challenge,official} from './v025-fixtures.mjs'
import {play} from './seas-fixtures.mjs'

const side=/^(go-cove|go-dispatch|go-weekInfo|go-regatta|earlyCharts|flowers|roots|raceDoor|wildDoor|wildMemory|visitTrail|net-[13]|pennants|sky|cupDoor|rescueNow|raceAgain|findMoreCrew|empty-\d|shore-F\d+|tryTool)$/
function frame(model,panel='play',tab=0,focus='map'){
  return {model,panel,tab,focus,stack:[],motion:null,pressed:'',hover:'',reduced:true,online:true,localWeek:true,cupMode:'file'}
}
function draw(u,w=390,h=844){
  const p=new Paint(new Proxy({},{get:()=>()=>({addColorStop(){}})}),{})
  render(p,u,w,h,333)
  return p.buttons
}
test('四岛、港口、结算、外海和六重潮汐均没有直达支线的触点',()=>{
  const win=play(marks.get('story-1-6'))
  win.act('land');win.fight()
  const reward=win.state
  win.act('claim')
  const crew=play(album),shop=play(champ)
  crew.act('crew');shop.act('shop')
  const cases=[...Array.from(marks).filter(([k])=>k.startsWith('map-')).map(([,s])=>s),reward,win.state,album,champ,marks.get('ending'),crew.state,shop.state]
  for(const s of cases){
    const m=present(s),views=[frame(m)]
    if(m.screen==='map'){
      views.push(frame(m,'hub'))
      if(m.total>=6)views.push(frame(m,'homeward'),frame(m,'homeward',1))
      for(const i of Object.keys(m.homeward.ports))views.push(frame(m,'breakers',0,i))
    }
    for(const u of views)for(const w of [320,390,1366]){
      const keys=draw(u,w,w===320?568:768).map(b=>b.id)
      assert.deepEqual(keys.filter(k=>side.test(k)),[],u.panel+' '+m.screen)
      if(u.panel==='play'&&m.screen==='map'){
        assert.equal(keys.filter(k=>k==='arcade').length,1)
        assert.equal(keys.includes('go-homeward'),m.total===24)
      }
    }
  }
  assert.ok(draw(frame(present(reward))).some(b=>b.id==='claim'))
  assert.ok(draw(frame(present(win.state))).some(b=>b.id==='area-1'))
})
test('三个分类按进度解锁，同一客户端位置稳定，窄屏、横屏和桌面点击区域互不重叠',()=>{
  const end=play(champ)
  for(let i=5;i<11;i++)for(const kind of pennants)official(end,i,challenge(i,kind))
  assert.equal(pennantCount(end.state.voyage.homeward),12)
  const ids=[]
  const checkpoints=['1-1','1-2','1-4','2-1','3-1','4-1'].map(node=>marks.get('map-'+node))
  for(const [i,s] of [...checkpoints,album,champ,end.state].entries()){
    const m=present(s),ready=new Set()
    for(const tab of [0,1,2]){
      const u=frame(m,'arcade',tab)
      const cards=games(u,tab)
      if(!i)ids.push(...cards.map(a=>a.id))
      assert.deepEqual(cards.map(a=>a.id),ids.slice(tab*6,tab*6+6))
      for(const [w,h] of [[320,530],[320,568],[390,844],[640,221],[640,294],[771,221],[844,390],[1366,768]]){
        const main=draw(u,w,h),locked=cards.some(c=>c.lock)
        const details=locked?draw({...u,lockedShelf:tab},w,h):[]
        assert.equal(main.some(b=>b.id==='unlockList-'+tab),locked)
        assert.equal(details.some(b=>b.id==='foldShelf-'+tab),locked)
        for(const c of cards){
          const b=(c.lock?details:main).find(a=>a.id===c.id)
          assert.equal(b?.disabled,!!c.lock)
          assert.equal((c.lock?main:details).some(a=>a.id===c.id),false)
          if(!b.disabled)ready.add(b.id)
        }
        for(const buttons of [main,details])for(const a of buttons){
          const note=[w,h,tab,a.id].join(' ')
          assert.ok(a.x>=0&&a.y>=0&&a.x+a.w<=w+0.01&&a.y+a.h<=h+0.01&&a.h>=44&&a.w>=44,note)
          for(const b of buttons)if(a!==b)assert.ok(Math.min(a.x+a.w,b.x+b.w)-Math.max(a.x,b.x)<.01||
            Math.min(a.y+a.h,b.y+b.h)-Math.max(a.y,b.y)<.01,note+' '+b.id)
        }
      }
    }
    assert.equal(ready.has('earlyCharts'),m.total>0)
    assert.equal(ready.has('go-cove'),m.total>=6)
    assert.equal(ready.has('wildDoor'),m.total>=19)
    assert.equal(ready.has('raceDoor'),s===champ||s===end.state)
    assert.equal(ready.has('pennants'),s===champ||s===end.state)
    assert.equal(ready.has('sky'),s===end.state)
    if(s===end.state)assert.deepEqual(ready,new Set(ids))
  }
  assert.equal(ids.length,new Set(ids).size)
  const offline=games({...frame(present(champ)),online:false,cupMode:undefined},2)
  assert.ok(offline.every(c=>!['go-weekInfo','cupDoor'].includes(c.id)))
})
test('跨岛寻找花纹仍需本岛双船及对应伙伴，不能领奖两次或改写主线',()=>{
  const early=play(marks.get('map-2-1'))
  early.no('trace',{family:'F05',key:'月'})
  const g=play(album),old=g.state
  g.no('trace',{family:'F01',key:'月'})
  const sites=present(old).habitats
  assert.deepEqual(sites.map(a=>a.family),['F05','F08','F10'])
  for(const a of sites){
    const family=a.family
    for(const key of a.path)g.act('trace',{family,key})
    g.no('trace',{family,key:a.path[0]})
    g.reload()
  }
  assert.equal(present(g.state).rare.length,3)
  assert.deepEqual(g.state.voyage.area,old.voyage.area)
  for(const key of ['study','growth','activity'])assert.deepEqual(g.state[key],old[key])
  const paused=play(marks.get('story-2-1'));paused.act('land');paused.act('harbor')
  const controls=draw(frame(present(paused.state)))
  assert.equal(controls.find(b=>b.id==='arcade')?.disabled,true)
  assert.ok(controls.some(b=>b.id==='resume'&&!b.disabled))
})
