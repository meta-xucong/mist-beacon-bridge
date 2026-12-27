import {writeFileSync} from 'node:fs'
import {planStars} from './tide-strategy.mjs'
import {board,emptyRun,stars,codeOf,surge} from '../src/domain/homeward.ts'
// A private, isolated browser context. All checkpoints come from legal game commands.
import assert from 'node:assert/strict'

import {mkdirSync} from 'node:fs'
import {resolve} from 'node:path'
import {launch,tap} from './browser.mjs'
import {boardRead} from './voyage-state.mjs'
import {play,voyage14} from './seas-fixtures.mjs'
import {question} from '../src/domain/content.ts'
import {pack} from '../src/platform/save.ts'
import {present} from '../src/ui/model.ts'
const dir='artifacts/v022/',states=new Map()
states.set('solo',voyage14('F03',false,(id,s)=>{if(id==='map-2-1')states.set('first',s)}))
mkdirSync(dir,{recursive:true})
states.set('album',voyage14('F02',true,(id,s)=>{if(id==='ending')states.set('finish',s)}))
const checkLinks=process.argv.includes('--links')
if(checkLinks)for(const area of [2,3,4]){
  const g=play(states.get('album'))
  g.act('sail',{node:area+'-1'});g.act('land')
  g.act('attack',{skill:'light'});g.pick()
  states.set('link'+area,g.state)
}
const results=[]
const browser=await launch(),errors=[]
try{
  for (const [width,height,reduced] of [[320,530,true],[390,844,false],[1366,768,false]]) {
    if(process.argv.includes('--small')&&width!==320||process.argv.includes('--desktop')&&width<600)continue
    const ctx=await browser.newContext({hasTouch:true,isMobile:width<600,viewport:{width,height},reducedMotion:reduced?'reduce':'no-preference'})
    const p=await ctx.newPage(),mobile=width<600
    p.useTouch=mobile
    p.on('pageerror',e=>errors.push(e.message))
    const key='personal-v1/island',read=()=>boardRead(p,key),view=async()=>present(await read())
    const hit=async(id,ms=200)=>{
      try{await p.locator('[data-action="'+id+'"]:enabled').first().waitFor({timeout:3200})}catch(e){
        await snap('error');console.log(id,errors,await p.locator('button').evaluateAll(bs=>bs.map(b=>b.dataset.action)));throw e}
      await tap(p,id,ms)
    }
    const snap=async(id,clip)=>{
      if(id!=='error'){
        const buttons=await p.locator('button:enabled[data-action]').evaluateAll(rows=>rows.map(b=>[b.dataset.action,b.getBoundingClientRect().toJSON()]))
        for(const [name,r] of buttons){
          assert.ok(r.left>=-1&&r.top>=-1&&r.right<=width+1&&r.bottom<=height+1,width+' '+id+' '+name)
          if(/^(port|crystal|bring|net|haul|relic)-/.test(name))assert.ok(r.width>=43&&r.height>=43,name)
        }
      }
      return p.screenshot({path:dir+width+'-'+id+'.png',clip})
    }
    const base='http://shine.test/'
    let prior=process.argv.includes('--upgrade')
    await p.route('**/*',r=>new URL(r.request().url()).pathname==='/seed'?
      r.fulfill({contentType:'text/html',body:'<title>Isolated fixture</title>'}):
      r.fulfill({path:resolve(prior?'artifacts/v022/prev021.html':'dist/雾海灯塔队-个人题库.html'),contentType:'text/html; charset=utf-8'}))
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
    if(checkLinks){
      for(const area of [2,3,4]){
        await load('link'+area)
        const before=await read()
        await hit('switch');await snap('switch-'+area)
        await hit('swap-F01')
        const m=await view()
        assert.ok(m.link&&m.light.tech.includes(m.link.name))
        await snap('combo-'+area)
        await hit('light',360)
        const after=await read()
        assert.equal(after.activity.fog,Math.max(0,before.activity.fog-m.light.damage))
        assert.equal(after.study.history.length,before.study.history.length)
        assert.equal(after.activity.turns.at(-1).active,'F01')
        console.log(width,area,m.link.name,m.light.damage)
      }
      await ctx.close()
      continue
    }
    if(prior){
      await load('first')
      await hit('sail-2-1');await hit('land');await hit('light')
      const original=await read()
      assert.ok(original.activity.issued)
      assert.ok(original.activity.id.endsWith('/sea15')&&!original.activity.sea.link)
      prior=false
      await p.reload()
      await p.waitForSelector('#loading',{state:'hidden'})
      assert.deepEqual((await read()).activity,original.activity)
      await hit('option-'+question(original.activity.issued.item).answer,580)
      assert.equal((await read()).activity.roundsDone,1)
      await snap('upgrade')
      console.log(width,'V0.21 to V0.22 continued a pending battle card')
    }
    await load(width===320?'finish':'album')
    const before=await read()
    await snap('entry')
    await hit('go-homeward')
    await snap('ports')
    const get=async area=>{
      const v=(await view()).homeward
      return board(area,v.ports[area]?.run??emptyRun(v))
    }
    const scores=[]
    for(let i=0;i<11;i++){
      if(i===5){await hit('tideMap');await snap('tides')}
      await hit('port-'+i)
      let s=await get(i),a=(await view()).squad[0].id
      if(i===0){
        await snap('first')
        await hit('crystal-0-1')
        assert.equal((await get(0)).hearts,2)
        await hit('close');await p.reload()
        await p.waitForSelector('#loading',{state:'hidden'})
        await p.waitForTimeout(350)
        await hit('go-homeward');await hit('port-0')
        assert.equal((await get(0)).hearts,2)
        await hit('retryPort');await hit('resetCrossing')
        s=await get(0)
      }
      if(i===3&&width===320){
        for(let k=0;k<3;k++){
          const wrong=s.left.findIndex((n,j)=>n&&j!==surge(s))
          await hit('crystal-'+s.step+'-'+wrong)
          s=await get(i)
        }
        assert.equal(s.hearts,0)
        await snap('lost');await hit('retryPort');s=await get(i)
      }
      if(await p.locator('[data-action="teamTide"]').count())await hit('teamTide')
      const route=planStars(i,s.aid,(await view()).roster.map(a=>a.id))
      assert.ok(route)
      while(!s.end){
        const {j,f,relic}=route[s.step]
        if(codeOf(a)!==f||!s.step){await hit('bring-'+f,160);a='F'+String(f+1).padStart(2,'0')}
        if(relic)await hit('relic-'+relic,168)
        if(!s.turn&&i===4)await snap('boss-'+s.wave)
        if(!s.step&&[1,2,3,10].includes(i))await snap('sail-'+i)
        const prev=s
        await hit('crystal-'+s.step+'-'+j,225)
        s=await get(i)
        assert.equal(s.step,prev.step+1)
      }
      assert.ok(s.won&&s.hearts===3&&stars(s)===3)
      scores.push([i,s.step,stars(s)])
      if([1,3].includes(i)){
        const k=i===1?0:1
        await hit('net-'+i)
        await snap('net-'+k)
        await (await import('./nets.mjs')).finishNet(i,hit,view)
        assert.equal((await view()).homeward.nets[k],'123')
        await snap('friend-'+k)
        await hit('back')
      }
      if(i===4||i===10)await snap('won-'+i)
      await hit('back')
      if(i===4)await snap('clear')
    }
    const after=await read()
    assert.deepEqual(after.growth,before.growth)
    assert.deepEqual(after.study.history,before.study.history)
    assert.deepEqual(after.activity,before.activity)
    console.log(width,scores)
    assert.ok((await view()).tideCrown)
    await snap('all')
    await hit('rescueMap');await hit('close')
    if(width===320)await hit('harbor')
    await snap('map')
    results.push({width,height,reduced,scores})
    await ctx.close()
  }
  assert.deepEqual(errors,[])
  if(!checkLinks)writeFileSync(dir+'screens.json',JSON.stringify(results,null,2))
}finally{await browser.close()}
