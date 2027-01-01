import {chapters,trail} from '../src/domain/cove.ts'
import {advance,mistLeft,boats} from '../src/ui/mist.ts'
// A private, isolated browser context. All checkpoints come from legal game commands.
import assert from 'node:assert/strict'
import {sequence,knotNeeded} from '../src/domain/voyage.ts'
import {mkdirSync,readFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {launch,tap} from './browser.mjs'
import {boardRead} from './voyage-state.mjs'
import {play,voyage14} from './seas-fixtures.mjs'
import {allQuestions,stage,question} from '../src/domain/content.ts'
import {pack} from '../src/platform/save.ts'
import {present} from '../src/ui/model.ts'

const gallery=process.argv.includes('--gallery')
const states=new Map(),dir=process.env.ART_REVIEW_DIR?process.env.ART_REVIEW_DIR+'/':gallery?'artifacts/v016/'+(process.argv.includes('--baseline')?'before':'after')+'/':'artifacts/shine/'
mkdirSync(dir,{recursive:true})
voyage14('F02',true,(id,s)=>{
  if(!states.has(id))states.set(id,s)
  const m=present(s)
  if(m.reef?.ready)states.set(m.reef.ready,s)
  if(m.energy===2&&m.reef?.left&&!m.reef.ready)states.set('burst-'+m.stage.node,s)
})
const browser=await launch(),errors=[]
try{
  for(const [width,height,reduced] of (gallery?[[390,844,false],[1440,900,false],[320,568,true]]:[[390,844,false],[320,530,true],[1366,768,false]])){
    if(process.argv.includes('--quick')&&width!==390||process.argv.includes('--small')&&width!==320)continue
    const ctx=await browser.newContext({hasTouch:true,isMobile:width<600,viewport:{width,height},reducedMotion:reduced?'reduce':'no-preference'})
    const p=await ctx.newPage(),mobile=width<600
    p.useTouch=mobile
    p.on('pageerror',e=>errors.push(e.message))
    const key='personal-v1/island',read=()=>boardRead(p,key),view=async()=>present(await read())
    const hit=async(id,ms=323)=>{
      await p.locator('[data-action="'+id+'"]:enabled').first().waitFor({timeout:4200})
      await tap(p,id,ms)
    }
    const snap=(id,clip)=>p.screenshot({path:dir+width+'-'+id+'.png',clip})
    const base='http://shine.test/'
    const upgrade=process.argv.includes('--upgrade')
    let prior=upgrade||process.argv.includes('--baseline')
    await p.route('**/*',r=>new URL(r.request().url()).pathname==='/seed'?
      r.fulfill({contentType:'text/html',body:'<title>Isolated fixture</title>'}):
      r.fulfill({path:resolve(prior?(process.env.ART_REVIEW_OLD||'artifacts/v016/old.html'):'dist/雾海灯塔队-个人题库.html'),contentType:'text/html; charset=utf-8'}))
    async function load(id){
      const s=states.get(id)
      assert.ok(s,id)
      const data={current:pack(s),owner:'isolated',epoch:s.writerEpoch}
      await p.goto(base+'seed')
      await p.evaluate(async ([key,data,reduced])=>{
        localStorage.setItem('harbor-muted','1')
        localStorage.setItem('harbor-reduced',reduced?'1':'0')
        const db=await new Promise((ok,no)=>{
          const req=indexedDB.open('mist-harbor-demo-v1',1)
          req.onupgradeneeded=()=>req.result.createObjectStore('bridge')
          req.onsuccess=()=>ok(req.result);req.onerror=no
        })
        const tx=db.transaction('bridge','readwrite')
        tx.objectStore('bridge').put(data,key)
        await new Promise((ok,no)=>{tx.oncomplete=ok;tx.onabort=no})
        db.close()
      },[key,data,reduced])
      await p.goto(base+'app')
      await p.waitForSelector('#loading',{state:'hidden'})
      await p.waitForTimeout(275)
      assert.equal((await read()).rev,s.rev)
    }
    const target=async id=>{
      const b=await p.locator('[data-action="'+id+'"]:enabled').boundingBox({timeout:2400})
      assert.ok(b&&b.width>=47.9&&b.height>=47.9,id)
      return {x:b.x+b.width/2,y:b.y+b.height/2}
    }
    const session=await ctx.newCDPSession(p)
    const touch=(type,...touchPoints)=>session.send('Input.dispatchTouchEvent',{type:'touch'+type,touchPoints})
    if(upgrade){
      await load('1-1-0')
      assert.match(await p.title(),/V0\.1[569]\./)
      await hit('charge')
      const before=await read()
      assert.ok(before.activity.issued)
      prior=false
      await p.reload()
      await p.waitForSelector('#loading',{state:'hidden'})
      assert.match(await p.title(),/V0\.20\./)
      const after=await read()
      assert.equal(after.rev,before.rev)
      for(const k of ['activity','voyage','growth'])assert.deepEqual(after[k],before[k])
      await hit('option-'+question(after.activity.issued.item).answer,802)
      assert.equal((await view()).reef.left,2)
      assert.equal((await read()).rev,after.rev+1)
      prior=true
      await load('ferry')
      assert.match(await p.title(),/V0\.1[569]\./)
      const parked=await read()
      assert.equal(present(parked).reef.ready,'ferry')
      prior=false
      await p.reload();await p.waitForSelector('#loading',{state:'hidden'})
      assert.match(await p.title(),/V0\.20\./)
      const restored=await read()
      assert.equal(restored.rev,parked.rev)
      for(const k of ['activity','voyage','growth','study'])assert.deepEqual(restored[k],parked[k])
      assert.equal(mistLeft(await view()),4)
      await hit('secure-ferry')
      assert.equal(mistLeft(await view()),3)
      assert.equal((await read()).rev,parked.rev+1)
      console.log('PASS upgrade → 0.20',width,height,'same question, one answer, two actions, same 1-6 route, ferry 4→3')
      await ctx.close()
      continue
    }
    if(process.argv.includes('--copies')){
      await load('album')
      const menu=async()=>{for(const id of ['hub','go-permit','adult-94','manage','copy-menu'])await hit(id)}
      await menu()
      const d=p.waitForEvent('download')
      await hit('exportCopy')
      const raw=readFileSync(await (await d).path())
      const original=await read(),copy='personal-v1/copy-1/island'
      const upload=async buffer=>{
        const event=p.waitForEvent('filechooser')
        const ready=hit('previewCopy',300)
        await (await event).setFiles({name:'save.json',mimeType:'application/json',buffer})
        await ready
      }
      await upload(Buffer.from('{}'));assert.equal(await p.locator('[data-action="confirmCopy"]').count(),0)
      await upload(raw);await snap('import');await hit('cancelCopy')
      assert.deepEqual(await read(),original)
      await upload(raw)
      await p.evaluate(()=>{
        const add=IDBObjectStore.prototype.add
        IDBObjectStore.prototype.add=function(...args){
          if(String(args[1]).includes('/copy-')){
            IDBObjectStore.prototype.add=add
            this.transaction.abort()
            return
          }
          return add.apply(this,args)
        }
      })
      await hit('confirmCopy')
      assert.deepEqual(await read(),original)
      await hit('cancelCopy')
      await upload(raw);await hit('confirmCopy')
      await hit('go-cove');await hit('card-0');await hit('find-leaf')
      assert.equal((await boardRead(p,copy)).voyage.cove.stories[0],'1')
      assert.deepEqual(await read(),original)
      await p.reload();await p.waitForSelector('#loading',{state:'hidden'})
      await menu();await snap('copies');await hit('useCopy-0')
      assert.equal((await read()).rev,original.rev)
      await hit('go-cove');await hit('card-0');await hit('find-leaf')
      assert.equal((await read()).rev,original.rev+1)
      console.log('PASS copies',width)
      await ctx.close();continue
    }
    if(process.argv.includes('--live-cards')){
      const fixtures=new Map()
      for(const point of ['math_xzxbx2_rjb','physics_bx2_rjb','physics_xzxbx3_rjb','math_1b_rjb','math_2a_rjb','math_2b_rjb']){
        const g=play(states.get('map-1-1')),a=g.act,check=point.startsWith('math_')&&!point.includes('xzxbx')
        a('settings',{key:'chooseBook',point,option:'keep'})
        if(check)a('settings',{key:'check'})
        for(let i=1;i<=(check?1:5);i++){
          a('sail',{node:'1-'+i});a('land')
          g.fight(s=>{
            const k=s.activity.issued?.item
            if(k?.startsWith('H20_'))fixtures.set(k,s)
          })
          a('claim')
        }
      }
      assert.equal(fixtures.size,12)
      for(const [id,g] of fixtures){
        states.set(id,g);await load(id)
        const q=question(id)
        await snap(id)
        if(q.kind==='diagnostic'){
          await hit('skipCheck')
          assert.notEqual((await read()).activity.issued.purpose,'diagnostic')
          continue
        }
        const {entries}=await import('./answer-ui.mjs')
        for(const command of entries(q,q.answer))await hit(command,225)
        assert.equal((await read()).rev,g.rev)
        await snap(id+'-filled')
        await hit('submitDraft',500)
        const done=await read()
        assert.equal(done.rev,g.rev+1)
        assert.equal(done.study.history.at(-1).id,q.id)
        assert.equal(done.study.history.at(-1).first,'right')
      }
      console.log('PASS 12 live cards',width)
      await ctx.close();continue
    }
    if(process.argv.includes('--cards')){
      for(const q of allQuestions.filter(q=>q.id.startsWith('H20_')&&q.kind==='base')){
        const g=play(states.get('map-1-2'))
        g.act('settings',{key:'chooseBook',point:q.ref.book,option:'keep'})
        g.act('lesson',{key:'hands',point:q.point})
        states.set(q.id,g.state)
        await load(q.id)
        const moves=q.format==='match'?['concept-'+q.answer[0],'reason-'+q.answer[1]]:
          [...q.answer].map(k=>(q.format==='number'?'digit-':'place-')+k)
        await snap(q.id)
        await hit(moves[0]);await hit('wipe')
        for(const id of moves)await hit(id)
        await snap(q.id+'-done')
        assert.equal((await read()).rev,g.state.rev)
        await hit('submitDraft')
        const result=await read()
        assert.equal(result.rev,g.state.rev+1)
        assert.equal(result.study.history.at(-1).id,q.id)
        assert.equal(result.study.history.at(-1).first,'right')
      }
      console.log('PASS cards',width)
      await ctx.close();continue
    }
    if(process.argv.includes('--cove')){
      const game=play(states.get('album'))
      game.act('mission',{key:'R1'});game.act('land')
      for(let i=0;i<40&&game.state.activity.phase!=='won';i++){
        const a=game.state.activity
        if(knotNeeded(a)){game.act('knot',{key:sequence(a.node)[a.knots]});continue}
        const n=a.roundsDone
        const skill=['light','guard'][n]??(stage(a.node).intent[n%3]>=8?'guard':a.energy===2?'burst':'light')
        game.act('attack',{skill})
        if(game.state.activity.issued)game.pick()
      }
      game.act('claim')
      assert.ok(game.state.voyage.rescue.prizes.R1)
      states.set('r1',game.state)
      await load('r1')
      const before=await read()
      const shot=async name=>{
        const boxes=await p.locator('button:enabled').evaluateAll(els=>els.map(b=>[b.dataset.action,b.getBoundingClientRect().toJSON()]))
        for(const [id,r] of boxes)assert.ok(r.left>=-1&&r.top>=-1&&r.bottom<=height+1&&r.right<=width+1,id+JSON.stringify(r))
        await snap('cove-'+name)
      }
      await shot('port');await hit('go-cove');await shot('menu')
      for(let i=0;i<4;i++){
        await hit('card-'+i);await shot('card'+i)
        const a=chapters[i]
        const wrong=(await read()).rev
        await hit('find-'+a.icons[2])
        assert.equal((await read()).rev,wrong)
        for(const [j,option] of a.icons.entries()){
          if(!i&&j===2&&width===390&&process.argv.includes('--frames')){
            await hit('scene-'+option,0)
            for(let k=0;k<12;k++)await p.screenshot({path:dir+'leaf-'+k+'.png',clip:{x:98,y:264,width:194,height:204}})
          }else await hit((j===1?'find-':'scene-')+option,258)
        }
        await shot('done'+i)
        if(i===0){
          const end=await read()
          await hit('relive')
          for(const symbol of a.icons)await hit('scene-'+symbol)
          assert.deepEqual(await read(),end)
          await p.reload();await p.waitForSelector('#loading',{state:'hidden'})
          await hit('go-cove')
        }else await hit('back')
      }
      await hit('go-races');await shot('races')
      for(const i of [0,1,2]){
        await hit('river-'+i)
        await shot('start'+i)
        const best=Array.from({length:729},(_,n)=>n.toString(3).padStart(6,'0')).map(path=>({path,...trail(i,0,path)})).filter(z=>z.win).sort((a,b)=>a.strokes-b.strokes)[0]
        for(const [j,path] of [...best.path].entries()){
          await hit((j%2?'lane-':'tile-'+j+'-')+path,321)
          if(j===2){
            await shot('half'+i)
            if(i===1){
              const row=await read()
              await hit('retryRiver');await shot('pause')
              assert.equal(await p.locator('[data-action="lane-0"]').count(),0)
              await hit('keepRiver')
              assert.deepEqual(await read(),row)
            }
          }
        }
        await shot('prize'+i)
        if(!i){
          await hit('wearRoute')
          await hit('sameRoute');await shot('ghost')
          for(const path of best.path)await hit('lane-'+path,251)
          const c=(await read()).voyage.cove
          assert.equal(c.wear,undefined)
          assert.equal(c.runs[i].records.length,1)
          assert.equal(c.runs[i].previous,best.path)
        }
        await hit('resetRoute')
        await hit('close')
      }
      const after=await read()
      assert.deepEqual(before.growth,after.growth)
      assert.deepEqual(before.study,after.study)
      assert.deepEqual(after.voyage.cove.stories,['123','123','123','123'])
      console.log('PASS cove',width,after.rev)
      await ctx.close();continue
    }
    if(process.argv.includes('--chart')){
      await load('1-6-0')
      const before=await read()
      await hit('help')
      await snap('chart')
      await hit('close')
      await hit('pause');await hit('help');await hit('guideMove')
      assert.deepEqual(await read(),before)
      await snap('pointer')
      const paddle=async()=>{
        if(!(await view()).reef.left){
          await hit('charge')
          assert.equal(await p.locator('[data-action="help"]').count(),0)
          await hit('option-'+question((await read()).activity.issued.item).answer)
        }
        await hit('light',601)
      }
      for(let i=0;i<3;i++)await paddle()
      assert.equal((await view()).reef.current.drift,true)
      await snap('drift')
      const drifting=await read()
      await hit('compass');await hit('help');await snap('drift-chart');await hit('guideMove')
      assert.deepEqual(await read(),drifting)
      await paddle();await snap('recover')
      await hit('charge')
      await hit('option-'+question((await read()).activity.issued.item).answer)
      await snap('two')
      await hit('help');await snap('wave-chart');await hit('guideMove')
      await hit('light',603);await snap('one')
      await paddle()
      assert.equal((await view()).reef.heavy,true)
      assert.equal(mistLeft(await view()),9)
      await hit('charge')
      await hit('option-'+question((await read()).activity.issued.item).answer)
      await hit('guard')
      assert.equal((await view()).reef.ready,'anchor')
      await hit('lift-anchor')
      assert.equal(mistLeft(await view()),7)
      const fork=await read()
      await hit('help');await snap('fork');await hit('guideMove')
      assert.deepEqual(await read(),fork)
      await hit('burst',630)
      assert.equal(boats((await view()).reef.current),1)
      await snap('single')
      console.log('PASS chart',width,'help, pause, wrong wave, drift, 2-1-guard, anchor button, no save changes, single ferry')
      await ctx.close();continue
    }
    if(process.argv.includes('--crossing')){
      await load('story-1-6')
      await snap('intro')
      await hit('land')
      const expected=width===390||width===320?'escort':'fast'
      const log=[11]
      for(let i=0;i<26;i++){
        const m=await view(),r=m.reef
        if(m.phase==='won')break
        const before=mistLeft(m),stamp=(await read()).rev
        let press,delta=0
        if(m.task)press='option-'+question((await read()).activity.issued.item).answer
        else if(r.ready){
          await snap('open-'+r.ready)
          press=(r.ready==='anchor'&&r.steady?.health?'steady-':'secure-')+r.ready
          delta=1
        }else if(!r.left)press='charge'
        else{
          const fork=r.object==='ferry'&&!r.current.route
          if(fork)await snap('routes')
          if(r.heavy)await snap('heavy-'+r.object)
          press=fork&&expected==='escort'?'light':r.hint
          delta=advance(m,press)
        }
        if(width===390&&press==='secure-bridge'&&process.argv.includes('--capture')){
          await hit(press,72)
          const now=Date.now()
          for(let frame=0;frame<15;frame++){
            await p.waitForTimeout(Math.max(0,now+frame*96-Date.now()))
            await snap('lid-'+frame,{x:0,y:592,width:150,height:167})
          }
        }else await hit(press,press==='charge'||delta?351:309)
        const after=await view()
        assert.equal((await read()).rev,stamp+1,press)
        assert.equal(mistLeft(after),before-delta,press)
        if(delta){
          log.push(mistLeft(after))
          await snap('steps-'+(log.length-1))
        }
        if(after.reef.current.route)assert.equal(boats(after.reef.current),expected==='escort'?2:1)
      }
      assert.equal((await view()).phase,'won')
      assert.equal((await read()).voyage.docking.route,expected)
      assert.deepEqual(log,expected==='escort'?[11,10,9,8,7,6,5,4,3,2,1,0]:[11,10,9,8,7,5,4,3,2,1,0])
      await p.waitForTimeout(1075)
      await snap('chest')
      await hit('claim',582)
      await snap('medal')
      const paid=await read()
      await p.reload();await p.waitForSelector('#loading',{state:'hidden'})
      assert.deepEqual((await read()).growth,paid.growth)
      assert.equal(await p.locator('[data-action="claim"]').count(),0)
      console.log('PASS crossing',width,expected,log.join('→'),paid.growth.xp)
      await ctx.close();continue
    }
    if(gallery){
      const frame=async id=>{
        await p.waitForSelector('button:enabled',{state:'attached',timeout:3000})
        const b=await p.locator('button:enabled').evaluateAll(bs=>bs.map(b=>[b.dataset.action,b.getBoundingClientRect()]))
        assert.ok(b.length,id)
        for(const [key,r] of b)assert.ok(r.width>0&&r.height>0&&r.left>=-1&&r.top>=-1&&r.right<=width+1&&r.bottom<=height+1,id+' '+key+' '+JSON.stringify(r))
        await snap(id)
      }
      await p.goto(base+'app')
      await p.waitForSelector('#loading',{state:'hidden'})
      await frame('start')
      await hit('start');await frame('starters')
      await load('map-1-1');await frame('map')
      await hit('sail-1-1');await frame('story')
      await hit('land');await frame('mist')
      await hit('charge');await frame('question')
      const q=question((await read()).activity.issued.item)
      await hit('option-'+(q.answer==='A'?'B':'A'));await frame('retry')
      await hit('option-'+q.answer,780);await frame('lit')
      await hit('light',744);await frame('one')
      await hit('pause');await frame('dialog')
      await hit('books');await frame('parent')
      await hit('adult-94');await frame('books')
      await load('rope');await frame('rope')
      if(width===390&&!process.argv.includes('--baseline')){
        const pt=await target('secure-rope'),rev=(await read()).rev
        const shots='artifacts/port-motion'
        mkdirSync(shots,{recursive:true})
        const clip={x:0,y:434,width:390,height:198}
        let next=Date.now()
        for(let j=0;j<18;j++){
          if(j===1)await touch('Start',pt)
          if(j>0&&j<=6)await touch('Move',{x:pt.x,y:pt.y+j*8})
          if(j===7){
            assert.equal((await read()).rev,rev)
            await touch('End')
          }
          await p.waitForTimeout(Math.max(10,next-Date.now()))
          await p.screenshot({clip,path:shots+'/span-'+j+'.png'})
          if(j===4)await frame('half')
          next+=100
        }
        assert.equal((await read()).rev,rev+1)
      }else await hit('secure-rope',940)
      await frame('road')
      await load('bridge');await frame('bridge')
      await hit('secure-bridge',1170);await frame('win')
      for(const id of ['leaf','bubble','bell','anchor','ferry']){
        await load(id);await frame(id)
      }
      await load('lock-2-6');await frame('mirror')
      await load('lock-3-6');await frame('kiln')
      await load('lock-4-6');await frame('whale')
      await load('2-1-0');await frame('skill')
      await load('ending');await frame('end')
      await hit('crew');await frame('crew')
      await load('ending')
      await hit('rescueNow');await frame('quest')
      console.log('PASS gallery',width,height)
      await ctx.close()
      continue
    }
    await load('1-1-0')
    await snap('harbor')
    if(mobile)await hit('charge')
    else {await p.keyboard.press('Enter');await p.waitForTimeout(351)}
    await snap('pending')
    const q=question((await read()).activity.issued.item)
    const wrong=(await view()).task.choices.find(c=>c.key!==q.answer)
    await hit('option-'+wrong.key)
    assert.equal((await view()).reef.left,0)
    assert.ok((await view()).task)
    await snap('retry')
    await hit('option-'+q.answer,203)
    assert.equal((await view()).reef.left,2)
    await snap('ignition')
    await p.waitForTimeout(158)
    await hit('light',551)
    assert.equal((await view()).reef.left,1)
    await snap('one')
    await hit('light',555)
    assert.equal((await view()).reef.left,0)
    await target('charge')
    await load('1-2-0')
    await hit('charge')
    const next=question((await read()).activity.issued.item)
    await hit('option-'+next.answer)
    await hit('guard',301)
    await snap('guard')
    await p.waitForTimeout(280)
    assert.equal((await view()).reef.ready,'rope')
    const original=await read()
    await snap('pull')
    const point=await target('secure-rope')
    const moved=(dy,dx=0)=>({x:point.x+dx,y:point.y+dy})
    for(const [dy,dx,cancel] of [[21,0,false],[61,0,true],[94,87,false],[175,0,false]]){
      await touch('Start',point);await touch('Move',moved(dy,dx))
      await touch(cancel?'Cancel':'End')
      await p.waitForTimeout(95)
      assert.equal((await read()).rev,original.rev,'cancel or miss '+dy)
    }
    await touch('Start',point);await touch('Move',moved(46))
    await p.setViewportSize({width:height,height:width});await p.waitForTimeout(135)
    await touch('End');await p.setViewportSize({width,height});await p.waitForTimeout(201)
    assert.equal((await read()).rev,original.rev,'resized')
    if(mobile){
      await touch('Start',point);await touch('Move',moved(52))
      await p.waitForTimeout(126);await snap('tension')
      assert.equal((await read()).rev,original.rev)
      await touch('End')
    }else await p.keyboard.press('Enter')
    await p.mouse.click(point.x,point.y)
    await p.waitForTimeout(154)
    await snap('bridge')
    if(width===390){
      // Both lifted spans must settle into a continuous deck after release.
      await p.waitForTimeout(674)
      const y=await p.evaluate(()=>{
        const c=document.querySelector('canvas').getContext('2d')
        return [174,216,194,195,196].map(x=>{
          for(let i=550;i<=568;i++){
            const [r,g,b]=c.getImageData(x,i,1,1).data
            if(r>115&&r>g*1.25&&g>b*1.22)return i
          }
          return -1
        })
      })
      assert.ok(y.every(v=>v>=550&&v<=568)&&Math.abs(y[0]-y[1])<=4,'unjoined planks at '+y)
    }
    const s=await read()
    assert.equal(s.rev,original.rev+1,'one release, one command')
    assert.equal(present(s).reef.ready,undefined)
    assert.equal(present(s).lastMoves.at(-1).secured,'pull')
    await p.reload();await p.waitForSelector('#loading',{state:'hidden'})
    assert.deepEqual((await read()).activity,s.activity)
    await load('rope');await hit('steady-rope',160)
    assert.equal((await view()).lastMoves.at(-1).secured,'steady')
    await snap('steady')
    await load('burst-1-1');await hit('burst',137);await snap('skill')
    await p.waitForTimeout(510);await snap('win')
    assert.equal((await view()).phase,'won')
    for(const area of [2,3,4]){
      await load('lock-'+area+'-6')
      const m=await view()
      if(m.area===1&&m.sea?.available)await hit('carry-letter')
      await hit('knot-'+m.land.order[1])
      assert.equal((await view()).knots,0)
      await hit('knot-'+m.land.order[0],190)
      assert.equal((await view()).knots,1)
      await snap('island-'+area)
    }
    if(width===390){
      for(const id of ['leaf','bubble','bell','anchor','ferry','bridge']){
        await load(id);await snap('ready-'+id)
        await hit('secure-'+id,168)
        await snap('hit-'+id)
        assert.notEqual((await view()).reef.ready,id)
      }
      const run=play(states.get('1-2-0'))
      states.set('invite',run.fight())
      await load('invite');await hit('friend');await snap('friend')
    }
    await load('ending');await snap('finish')
    console.log('PASS',browser.version(),width,height,reduced?'reduced':'motion','wick, wrong/retry, oars, guard, drag/abort/resize, rapid release, reload, choices, boss locks, ending')
    await ctx.close()
  }
  assert.deepEqual(errors,[])
}finally{await browser.close()}
