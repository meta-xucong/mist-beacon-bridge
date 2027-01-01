import assert from 'node:assert/strict'
import {test} from 'node:test'
import {play,voyage14} from './seas-fixtures.mjs'
import {present} from '../src/ui/model.ts'
import {arrival,ending,shipment} from '../src/ui/tale.ts'
import {cue,currentPage,departure,offshore,sequenceFor} from '../src/ui/plot.ts'
import {havens} from '../src/domain/homeward.ts'

const saved=new Map()
voyage14('F02',true,(k,s)=>saved.set(k,s))
const view=id=>present(saved.get(id))
const speech=lines=>lines.map(x=>x.slice(2,5).join('')).join(' ')

test('All 24 stops provide a distinct reason before landing, no player action is spent',()=>{
  const stories=[...saved].filter(([id])=>id.startsWith('story-'))
  assert.equal(stories.length,24)
  const titles=new Set()
  for(const [id,s] of stories){
    const initial=JSON.stringify(s),model=present(s),lines=departure(model)
    assert.equal(cue(model),'start',id)
    assert.ok(lines.length&&lines.length<9,id)
    titles.add(lines[0][2])
    for(const [i,line] of lines.entries()){
      const chapter={key:'start',part:i,at:0}
      assert.deepEqual(currentPage({model,chapter,panel:'play'}).beat,line)
      assert.equal(currentPage({model,chapter,panel:'pause'}),undefined)
      assert.equal(line.length,6)
      for(const part of line)assert.ok(part&&!/undefined|NaN/.test(part))
      for(const part of line.slice(3,5))assert.ok(part.length<=22,part)
    }
    assert.equal(cue({...model,cleared:6}),'')
    assert.equal(cue({...model,job:{}}),'')
    assert.equal(cue({...model,isVoyage:false}),'')
    assert.equal(JSON.stringify(s),initial)
  }
  assert.equal(titles.size,24)
  assert.equal(departure(view('story-1-1')).length,4)
  const why=speech(sequenceFor(view('story-1-1'),'retell'))
  for(const fact of [/小星.*红旗客船.*妈妈.*第四/,/坐满.*油桶.*绿星.*小灯/,/暴风.*桥绳.*巨蟹/,/风吹灭.*灯塔/,/紫条.*雾.*出招/,/暗号.*两团火/])assert.match(why,fact)
  assert.match(speech(departure(view('story-1-6'))),/锚撑住桥.*坐满.*水路.*存油.*岸灯/)
  assert.match(speech(sequenceFor(view('story-3-3'),'retell')),/妈妈.*坐满.*绿星艇.*火种/)
})

for(const route of ['fast','escort'])test('1-6 '+route+' tells the consequences before committing and remembers them after reload',()=>{
  const g=play(saved.get('story-1-6'))
  g.act('land')
  const turns=new Set()
  for(let i=0;i<55&&g.state.activity.phase!=='won';i++){
    const m=present(g.state),r=m.reef,key=cue(m)
    if(key){
      const line=speech(sequenceFor(m,key))
      if(key==='fork'){
        assert.equal(r.done,1)
        assert.ok(!r.current.route)
        assert.match(line,/艇太轻.*挡住大浪.*抢渡用满蓄力.*油艇留岸避风.*护送.*岸灯/)
      }else{
        assert.equal(key,'road')
        assert.equal(r.current.route,route)
        assert.match(line,route==='fast'?/左岸.*绞盘/:/岸灯.*绞盘/)
      }
      turns.add(key)
      g.reload()
      assert.equal(cue(present(g.state)),key)
      assert.equal(cue({...m,task:{}}),'')
    }
    if(r.ready)g.act('secure',{key:r.ready})
    else if(!r.left){g.act('charge');assert.equal(cue(present(g.state)),'');g.pick()}
    else g.act('attack',{skill:r.object==='ferry'&&!r.current.route?(route==='fast'?'burst':'light'):r.hint})
  }
  assert.deepEqual([...turns],['fork','road'])
  assert.match(arrival(present(g.state)),route==='fast'?/左岸/:/两艘.*岸灯/)
  g.act('claim');g.no('claim');g.reload()
  assert.match(ending(present(g.state)),route==='fast'?/存油/:/灯油送到/)
  assert.match(speech(sequenceFor(present(g.state),'harbor-lights')),route==='fast'?/留在左岸/:/照亮了浅滩/)
  g.act('travel',{area:1});g.act('sail',{node:'2-1'})
  const line=speech(departure(present(g.state)))
  assert.match(line,route==='fast'?/左岸.*存油/:/送来的油.*岸灯/)
  assert.match(line,/每个码头.*小艇.*信.*先选招.*暗号/)
})

test('Local cargo, the letter to Mother and both reunion outcomes are independent',()=>{
  for(let i=0;i<5;i++){
    assert.equal(shipment(1,i),'邮件')
    assert.equal(shipment(3,i),'航图')
  }
  assert.equal(shipment(1,5),'家书')
  assert.equal(shipment(3,5),'星图')
  for(const sent of [1,2]){
    const fleet={'2-6':sent}
    assert.match(speech(departure({...view('story-3-1'),fleet})),sent===2?/送到了/:/亲手带回/)
    const reunion=speech(sequenceFor({...view('ending'),fleet},'homecoming'))
    assert.match(reunion,sent===2?/早就收到/:/自己送来/)
    for(const boats of [1,2]){
      const finish=arrival({...view('lock-4-6'),fleet,sea:{boats}})
      assert.match(finish,sent===2?/拿着家书/:/亲手交给/)
      assert.match(finish,boats===2?/两船进港/:/避风/)
    }
  }
})

test('Each seal is introduced at its first visible move and never while an answer is pending',()=>{
  for(const [key,re] of [['2-6',/三面镜.*家书.*倒影/],['3-6',/炉口.*填进/],['4-6',/船.*相同的图案/]]){
    const m=view('lock-'+key)
    assert.equal(cue(m),'lock',key)
    assert.match(speech(sequenceFor(m,'lock')),re)
    assert.equal(cue({...m,knots:1}),'')
    assert.equal(cue({...m,task:{}}),'')
  }
})

test('The early distress call cannot announce the reunion. All eleven ports have a local motive',()=>{
  const m=view('ending'),first={...m,total:6,homeward:{ports:{}}}
  assert.doesNotMatch(speech(offshore(first,0)),/小星到家/)
  assert.match(speech(offshore(first,0)),/求救.*逆潮.*晶石.*掉心.*珠/)
  assert.match(speech(offshore({...first,total:24},0)),/小星到家/)
  const next={...m,homeward:{ports:{0:{best:1}}}}
  for(const [i,port] of havens.entries()){
    const lines=offshore(next,i)
    assert.equal(lines.length,1)
    assert.equal(lines[0][2],port)
    if(i===4||i===10)assert.match(speech(lines),/两波.*每波/)
  }
  assert.match(speech(offshore(next,5)),/金色船队/)
  assert.match(speech(offshore({...m,homeward:{ports:{4:{best:2}}}},5)),/吞潮鳐退了/)
})

test('Stale, double and out-of-order controls cannot land, attack or award anything while reading',async()=>{
  const {createApp}=await import('../src/app.ts')
  const {memory}=await import('../src/platform/save.ts')
  const store=memory(),calls=[],stamp=Date.now
  let now=stamp(),ui
  Date.now=()=>now
  try{
    const app=createApp({storage:async()=>store,tone(){},pref:()=>'',images:{},reduced:true,
      canRead:()=>true,read:line=>{calls.push(line);return true},
      context:new Proxy({},{get:()=>()=>({addColorStop(){}})}),buttons:(p,f)=>{ui=f}})
    await app.start()
    const draw=ms=>{now+=ms;app.draw(true)}
    const hit=async id=>{await app.input(id);draw(340)}
    const read=async()=>(await store.open('island','')).game
    draw(0)
    await hit('start');await hit('adopt-F02')
    if(ui.panel==='enroll')await hit('keep-book')
    await hit('sail-1-1')
    const before=await read()
    assert.equal(ui.chapter.part,0)
    for(const bad of ['land','plot-prev','plot-next-start-5','plot-next-fork-0','plot-next-start--1','charge','light','claim','signal'])await hit(bad)
    assert.equal(ui.chapter.part,0)
    await hit('plot-say')
    assert.match(calls.at(-1),/小星说.*红旗客船.*妈妈/)
    await app.input('plot-next-start-0')
    assert.equal(calls.at(-1),'')
    draw(20)
    await app.input('plot-next-start-1')
    draw(400)
    assert.equal(ui.chapter.part,1)
    await hit('plot-next-start-0')
    assert.equal(ui.chapter.part,1)
    await hit('plot-say')
    assert.match(calls.at(-1),/坐满.*油桶/)
    app.hide()
    assert.equal(calls.at(-1),'')
    assert.deepEqual(await read(),before)
  }finally{Date.now=stamp}
})
