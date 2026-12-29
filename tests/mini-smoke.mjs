import {chartFor,achieved} from '../src/domain/festival.ts'
import {perfect} from './v043-route.mjs'
import {habitat,species} from '../src/domain/wild.ts'
import {cue,sequenceFor} from '../src/ui/plot.ts'
import {letterPending} from '../src/domain/seas.ts'
import {wheelOptions} from '../src/ui/changeWatch.ts'
import {board,codeOf,previewRun,lastCaptain,surge} from '../src/domain/homeward.ts'
import {solveIssued} from './answer-ui.mjs'
import {editDraft} from '../src/ui/draft.ts'
import {readFileSync} from 'node:fs'
import {Paint} from '../src/ui/paint.ts'
import {render} from '../src/ui/render.ts'
import {present} from '../src/ui/model.ts'
import {installLibrary,campaign,question,lands} from '../src/domain/content.ts'
import {knotNeeded} from '../src/domain/voyage.ts'
// Browser-hosted simulation of the public mini-game adapter, not a real WeChat runtime.
import {personal} from './browser.mjs'
if(personal)installLibrary(JSON.parse(readFileSync('.local-bank/bank.json','utf8')))
import {launch,shot} from './browser.mjs'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
const b=await launch()
try{
  const p=await b.newPage({viewport:{width:390,height:844}})
  const errors=[]
  p.on('pageerror',err=>{console.log(err.message,err.stack);errors.push(err.message)})
  await p.route('**/*',async r=>{
    const path=new URL(r.request().url()).pathname
    if(path==='/')return r.fulfill({contentType:'text/html; charset=UTF-8',body:'<!doctype html><meta charset="utf-8"><style>body{margin:0}</style><canvas></canvas><script src="game.js"></script>'})
    if(path==='/game.js'||personal&&path==='/lessons/game.js'||/^\/((expansion|craft)\/)?assets\/[a-z]+\.(png|jpg)$/.test(path))return r.fulfill({path:resolve((personal?'dist/wechat-personal':'dist/wechat')+path)})
    return r.fulfill({status:404})
  })
  await p.addInitScript(personal=>{
    if(!localStorage.getItem('pref-voyage-mode'))localStorage.setItem('pref-voyage-mode',JSON.stringify('math'))
    const events=window.events={}
    let offline=true
    window.GameGlobal=window
    window.wx={
      loadSubpackage:o=>{
        if(offline){offline=false;return o.fail()}
        if(o.name==='expansion'||o.name==='craft')return o.success()
        if(o.name!=='lessons'||!personal)return o.fail()
        const script=document.createElement('script')
        script.src='/lessons/game.js';script.onload=()=>o.success();script.onerror=()=>o.fail()
        document.head.append(script)
      },createCanvas:()=>document.querySelector('canvas'),createImage:()=>new Image(),
      getWindowInfo:()=>({windowWidth:390,windowHeight:844,pixelRatio:1,safeArea:{top:25,bottom:820}}),
      getMenuButtonBoundingClientRect:()=>({bottom:54}),
      setStorageSync:(k,v)=>localStorage.setItem(k,JSON.stringify(v)),getStorageSync:k=>JSON.parse(localStorage.getItem(k)),
      createInnerAudioContext:()=>{throw Error('模拟音频不可用')},
      showModal:e=>{if(e.confirmText==='重试'){window.retried=true;return e.success({confirm:true})}throw Error(e.title)}
    }
    for (const k of ['TouchStart','TouchMove','TouchEnd','TouchCancel','Show','Hide','WindowResize'])wx['on'+k]=fn=>events[k]=fn
    window.tap=(x,y)=>{
      const t={clientX:x,clientY:y,identifier:4}
      events.TouchStart({touches:[t]});events.TouchEnd({changedTouches:[t]})
    }
    window.save=()=>{
      const mode=wx.getStorageSync('pref-voyage-mode')
      const lap=Number(wx.getStorageSync('pref-'+(personal?'course-':'demo-')+mode+'-lap'))||1
      const k=(personal?'mist-personal-1-':'mist-bridge-1-')+mode+(lap===1?'':'/lap-'+lap+'-'),mark=wx.getStorageSync(k)
      return mark&&JSON.parse(wx.getStorageSync(k+mark.slot).body)
    }
  },personal)
  await p.goto('http://mini.test/')
  await p.waitForFunction(()=>window.save(),null,{timeout:5000})
  assert.equal(await p.evaluate(()=>{
    const portrait=wx.getWindowInfo
    wx.getWindowInfo=()=>({windowWidth:844,windowHeight:390,pixelRatio:1,safeArea:{left:28,width:780,bottom:375}})
    events.WindowResize()
    const wide=document.querySelector('canvas').width
    wx.getWindowInfo=portrait;events.WindowResize()
    events.Hide();events.Show()
    return window.retried&&wide===844&&document.querySelector('canvas').width===390
  }),true)
  const read=()=>p.evaluate(()=>window.save())
  const touch=async (x,y,expected,ms=410)=>{
    await p.evaluate(([x,y])=>window.tap(x,y),[x,y])
    await p.waitForTimeout(ms)
    const s=await read()
    if(s.rev!==expected)await shot(p,'mini-failed-'+expected)
    assert.equal(s.rev,expected,'wx command '+expected)
    return s
  }
  await shot(p,'mini-simulation')
  if(personal)await touch(195,635,0,350)
  await touch(96,661,1)
  await touch(65,765,2)
  await p.reload()
  await p.waitForTimeout(750)
  assert.equal((await read()).activity.issued.first,'wrong')
  await touch(193,765,3,1010)
  await touch(95,670,4)
  await touch(326,765,5,1030)
  await touch(294,761,6)
  const end=await touch(326,765,7)
  assert.deepEqual([end.activity.health,end.activity.fog,end.growth.xp,end.growth.shells,end.growth.families.F04],[21,6,20,12,1])
  await p.evaluate(()=>{wx.setStorageSync('pref-voyage-mode','island');wx.setStorageSync('pref-reduced','1')})
  await p.reload()
  await p.waitForFunction(()=>window.save()?.voyage?.screen==='title')
  await p.waitForTimeout(380)
  let rev=0
  const press=(x,y)=>touch(x,y,++rev,365)
  await press(195,682)
  await press(184,523)
  if(personal)await press(195,550)
  const layout=new Paint(new Proxy({}, {get:()=>()=>({addColorStop(){}})}),{})
  let state,evolved
  let draft=''
  // In the adapter, every story page consumes a touch but never a revision.
  const viewed=new Set()
  async function pages(s,key=cue(present(s)),panel='play'){
    if(!key)return
    const model=present(s),stamp=s.activity.id+'/'+key
    if(viewed.has(stamp))return
    for(const part of sequenceFor(model,key).keys()){
      render(layout,{model,panel,chapter:{key,part,at:Date.now()},motion:null,reduced:true,hover:'',pressed:''},390,762,Date.now())
      const b=layout.buttons.find(btn=>btn.id==='plot-next-'+key+'-'+part)
      assert.ok(b,key+' page '+part)
      await touch(b.x+b.w/2,b.y+b.h/2+58,rev,210)
    }
    viewed.add(stamp)
  }
  let keyDesk
  const action=async key=>{
    render(layout,{keyDesk,draft,panel:'play',tab:0,grown:state===evolved?'F02':undefined,model:present(state),motion:null,reduced:true,hover:'',pressed:''},390,762,Date.now())
    if(key.startsWith('secure-')&&layout.buttons.some(v=>v.id==='lift-'+key.slice(7)&&!v.disabled))key='lift-'+key.slice(7)
    if(['light','burst','guard'].includes(key)){
      const choices=layout.buttons.filter(v=>!v.disabled&&v.id.startsWith('read71-'))
      if(choices.length)key=(choices.find(v=>v.id.endsWith('-'+key))??choices[0]).id
    }
    const item=layout.buttons.find(b=>b.id===key&&!b.disabled)
    assert.ok(item,key+' '+state.activity.node+' '+layout.buttons.filter(b=>!b.disabled).map(b=>b.id))
    if(key==='keyDesk'){
      keyDesk=state.activity.issued.issue
      await touch(item.x+item.w/2,item.y+item.h/2+58,rev,210)
      return
    }
    const edited=editDraft(draft,key)
    draft=edited??''
    state=await touch(item.x+item.w/2,item.y+item.h/2+58,edited===undefined?++rev:rev,key==='shoot-star'?680:edited!==undefined?145:state.activity.node.startsWith('1-')?385:key.startsWith('option-')||key==='submitDraft'?350:240)
    await pages(state)
    if(key==='claim'&&state.growth.clears.length===24)await pages(state,'homecoming')
  }
  for(let i=1;i<=6;i++){
    await pages(await press(192,706))
    state=await press(273,760)
    assert.equal(state.activity.node,'1-'+i)
    for(let n=0;n<38&&state.activity.phase!=='won';n++){
      const m=present(state),r=m.reef
      assert.ok(r)
      assert.notEqual(m.phase,'lost')
      if(i===6&&r.ready==='ferry'){await p.reload();await p.waitForTimeout(710)}
      if(m.bow?.held)await action('shoot-star')
      else if(m.task)await solveIssued(action,question(m.task.id),state.activity.issued)
      else await action(r.ready?'secure-'+r.ready:r.left?r.hint:'charge')
    }
    assert.equal(state.activity.phase,'won')
    await action('claim')
    if(i===6)await pages(state,'harbor-lights')
    assert.equal(state.growth.clears.length,i)
    assert.equal(state.voyage.screen,i===6?'finish':'map')
  }
  await shot(p,'wx-first-clear')
  const preview=new Paint(new Proxy({}, {get:()=>()=>({addColorStop(){}})}),{})
  const pressOn=async(key,panel='play',area=0,writes=false)=>{
    const model=present(await read())
    const run=panel==='breakers'?model.homeward.ports[area]?.run:null
    const selected=run?.log?lastCaptain(run):model.squad?.length?codeOf(model.squad[0].id):1
    // The victory panel chooses its return action from the previous screen.
    const stack=panel==='play'?[]:[{panel:panel==='breakers'?'homeward':'play',tab:Number(area>=5)}]
    render(preview,{panel,stack,tab:['wild','fair','paints'].includes(panel)?area:panel==='homeward'?Number(area>=5):panel==='breakers'?10*selected:0,focus:String(area),model,motion:null,reduced:true,hover:'',pressed:''},390,762,Date.now())
    if(panel==='breakers'&&key.startsWith('crystal-')&&run){
      const b=board(area,run)
      const options=wheelOptions({model,tab:selected*10},b,run)
      const visible=options.filter(a=>preview.buttons.some(item=>item.id===a.id&&!item.disabled))
      if(visible.length)key=visible.sort((a,b)=>b.hit.hearts-a.hit.hearts||Number(b.j===surgeAt())-Number(a.j===surgeAt())||b.hit.total-a.hit.total)[0].id
      function surgeAt(){return surge(b)}
    }
    const button=preview.buttons.find(b=>b.id===key&&!b.disabled)
    assert.ok(button,key+' on '+model.screen+'/'+panel+' among '+preview.buttons.filter(b=>!b.disabled).map(b=>b.id))
    const s=await touch(button.x+button.w/2,button.y+button.h/2+58,writes?++rev:rev,275)
    if(key==='port-'+area&&!model.homeward.ports[area]?.run?.log&&!model.homeward.ports[area]?.best)
      await pages(s,'sea-'+area,'breakers')
    return s
  }
  await pressOn('harbor','play',0,true)
  await pressOn('hub')
  await pressOn('go-homeward','hub')
  await pressOn('port-0','homeward')
  await pressOn('crystal-0-0','breakers',0,true)
  await p.reload();await p.waitForTimeout(720)
  assert.equal((await read()).voyage.homeward.ports[0].run.log,'100')
  await pressOn('crew','play',0,true)
  await pressOn('evolve-F02')
  evolved=await pressOn('grow-F02','transform','F02',true)
  assert.equal(evolved.growth.families.F02,2)
  assert.equal(evolved.growth.shells,45)
  console.log('PASS 微信适配层模拟触控六关、放船恢复、结局和进化，共 '+rev+' 步。')
  // The public adapter only exposes screen coordinates. Mirror the shared
  // layout in Node, and dispatch real touches to the built game in the page.
  state=evolved
  assert.equal(evolved.voyage.screen,'crew')
  await action('harbor')
  for(const [i,d] of campaign.entries()){
    if(i<6)continue
    const area=Math.floor(i/6)
    if(i%6===0)await action('area-'+area)
    await action('sail-'+d.node);await action('land')
    for(let j=0;j<26;j++){
      const a=state.activity
      if(a.phase==='won')break
      if(a.phase==='lost'){await action('again');continue}
      if(a.volley?.held){await action('shoot-star');continue}
      if(knotNeeded(a)){
        if(letterPending(a)){await action('carry-letter');continue}
        await action('knot-'+lands[area].order[a.knots])
        continue
      }
      await action(d.intent[a.roundsDone%3]>=8&&a.fog>15?'guard':a.energy===2?'burst':'light')
      if(state.activity.issued)await solveIssued(action,question(state.activity.issued.item),state.activity.issued)
      else assert.equal(state.activity.turns.at(-1).echo,true)
    }
    assert.equal(state.activity.phase,'won')
    await action('claim')
    assert.equal(state.growth.clears.length,i+1)
    if(i%6===5)console.log('微信适配层通关',d.node,state.growth.xp)
  }
  assert.deepEqual([state.voyage.screen,state.growth.xp,state.growth.shells],['finish',280,180])
  await shot(p,'wx-four-islands')
  await p.reload()
  await p.waitForTimeout(800)
  assert.equal((await read()).voyage.screen,'finish')
  if(process.argv.includes('--checkpoint')){
    const {writeFileSync}=await import('node:fs')
    writeFileSync('artifacts/v100/mini-before-sea.json',JSON.stringify(await p.evaluate(()=>({...localStorage}))))
  }
  await pressOn('go-homeward','play',0,true)
  for(let i=0;i<11;i++){
    if(i===5)await pressOn('tideMap','homeward')
    await pressOn('port-'+i,'homeward',i)
    for(let n=0;n<33;n++){
      const g=await read(),v=g.voyage.homeward,s=board(i,previewRun(v,i,Object.keys(g.growth.families).map(codeOf),false))
      if(s.end){assert.ok(s.won&&s.hearts===3);break}
      await pressOn('crystal-'+s.step+'-'+surge(s),'breakers',i,true)
    }
    assert.ok((await read()).voyage.homeward.ports[i].best)
    console.log('WX PORT',i,(await read()).voyage.homeward.ports[i].run.log)
    if(i===4)await shot(p,'wx-tide-boss')
    await pressOn('close','breakers',i)
  }
  if(process.argv.includes('--v040')){
    await pressOn('wildDoor','homeward',10)
    for(const id of species){
      await pressOn('wildTab-'+id,'wild',id===1?1:id-1)
      for(let n=0;n<10;n++){
        const current=await read(),site=current.voyage.homeward.wild?.sites[id]
        const puzzle=habitat(id,current.lap??1,site?.path??'')
        if(puzzle.ready)break
        await pressOn('wildStep-'+puzzle.options[0],'wild',id,true)
      }
      await shot(p,'wx-star-'+id)
      await pressOn('wildTouch','wild',id,true)
      await pressOn('wildBoard','wild',id,true)
      assert.equal((await read()).voyage.homeward.wild.active,id)
    }
    await pressOn('close','wild',3)
    console.log('PASS 微信适配层模拟三处栖息地、碰爪与换伴')
  }
  if(process.argv.includes('--v043')){
    const start=await read(),chart=chartFor(start.day)
    await pressOn('raceDoor','homeward',10)
    for(const w of [0,1]){
      await pressOn(w?'otherHeat':'race-0',w?'arena':'fair',chart,true)
      const line=perfect(chart,w)
      for(const [n,j] of [...line].entries()){
        const aim='aimHeat-'+n+'-'+j
        const forecast=await pressOn(aim,'arena',chart)
        assert.equal(forecast.voyage.homeward.festival.run.line,line.slice(0,n))
        await pressOn(aim,'arena',chart,true)
      }
      assert.equal((await read()).growth.shells,start.growth.shells+15*(w+1))
    }
    await shot(p,'wx-double-gold')
    await pressOn('raceShop','arena',chart)
    await pressOn('paintBuy','paints',0,true)
    await pressOn('back','paints',0)
    await pressOn('back','arena',chart)
    await pressOn('back','fair',chart)
    const finish=await read()
    assert.equal(achieved(finish.voyage.homeward.festival),1)
    assert.equal(finish.voyage.homeward.festival.wear,0)
    assert.equal(finish.growth.shells,start.growth.shells+15)
    console.log('PASS 微信适配层模拟单宠双潮赛、出手前预览、两种武器三星和流萤尾迹')
  }
  await pressOn('close','homeward')
  console.log('PASS 微信适配层模拟逆潮十一场、换舵、领航、跨页续战')
  const final=rev
  await pressOn('newLap');rev=-1;state=await pressOn('startLap','lapCheck',0,true)
  assert.equal(state.voyage.screen,'starter')
  await action('adopt-F02')
  assert.deepEqual([state.lap,state.voyage.screen,state.growth.xp],[2,'map',0])
  await p.reload();await p.waitForTimeout(850)
  assert.equal((await read()).lap,2)
  assert.equal((await read()).voyage.homeward,undefined)
  await p.evaluate(personal=>wx.setStorageSync('pref-'+(personal?'course-':'demo-')+'island-lap','1'),personal)
  await p.reload();await p.waitForTimeout(850)
  assert.equal((await read()).growth.xp,280)
  assert.ok((await read()).voyage.homeward.ports[10].best)
  if(process.argv.includes('--v040'))assert.equal((await read()).voyage.homeward.wild.active,3)
  if(process.argv.includes('--v043'))assert.equal((await read()).voyage.homeward.festival.wear,0)
  console.log('PASS 微信模拟新轮选伴、重新加载、首轮留存')
  rev=final
  assert.deepEqual(errors,[])
  console.log('PASS 微信适配层模拟输入与重载，冒险档共 '+rev+' 步。尚未在微信真机验证。')
}finally{await b.close()}
