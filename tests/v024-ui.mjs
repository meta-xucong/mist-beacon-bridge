// Drive the same legal moves using either the grid or the shortcuts.
import {planStars} from './tide-strategy.mjs'
import {relayOptions} from '../src/ui/portGuide.ts'
import {codeOf,emptyRun,stars,lee,tow,fire} from '../src/domain/homeward.ts'
import {writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {mkdirSync} from 'node:fs'
import {resolve} from 'node:path'
import {launch,tap} from './browser.mjs'
import {boardRead} from './voyage-state.mjs'
import {play,voyage14} from './seas-fixtures.mjs'
import {board,source,surge,familyId} from '../src/domain/homeward.ts'
import {present} from '../src/ui/model.ts'
import {pack} from '../src/platform/save.ts'

import {finishNet} from './nets.mjs'
const dir=process.argv.includes('--v030')?'artifacts/v030/crew/':process.argv.includes('--v029')?'artifacts/v029/crew/':process.argv.includes('--v028')?'artifacts/v028/crew/':process.argv.includes('--v027')?'artifacts/v027/crew/':process.argv.includes('--v026')?'artifacts/v026/crew/':'artifacts/v025/crew/',states=new Map()
mkdirSync(dir,{recursive:true})

const album=voyage14('F02',true)
states.set('album',album)
const paired=process.argv.includes('--paired')
const screens=process.argv.includes('--screens')
const trial=paired?[[390,844,false]]:screens?[[320,530,true],[1366,768,false]]:[[390,844,false],[320,530,true],[1366,768,false]]
const records=[]
const browser=await launch(),errors=[]
try{
  for(const [width,height,reduced] of trial){
    const mobile=width<600
    const ctx=await browser.newContext({hasTouch:true,isMobile:mobile,viewport:{width,height},reducedMotion:reduced?'reduce':'no-preference'})
    const p=await ctx.newPage()
    p.useTouch=mobile
    p.on('pageerror',e=>errors.push(String(e)))
    const key='personal-v1/island',read=()=>boardRead(p,key),view=async()=>present(await read())
    const btn=id=>p.locator('[data-action="'+id+'"]')
    let taps=0
    const hit=async(id,ms=195)=>{
      taps++
      await p.locator('[data-action="'+id+'"]:enabled').waitFor({state:'attached',timeout:4500})
      await tap(p,id,ms)
    }
    async function snap(id){
      const rows=await p.locator('button[data-action]:enabled').evaluateAll(bs=>bs.map(b=>[b.dataset.action,b.getBoundingClientRect().toJSON()]))
      for(const [name,r] of rows){
        assert.ok(r.x>=-1&&r.y>=-1&&r.right<=width+1&&r.bottom<=height+1,width+' '+id+' '+name)
        if(/^(assist-|teamTide|foldTide|mainCourse|seePace|seeHeart|port-|crystal-|bring-|endReview|charge|lift-|steady-|secure-)/.test(name))assert.ok(r.width>=43&&r.height>=43,name)
      }
      await p.screenshot({path:dir+width+'-'+id+'.png',scale:'css'})
    }
    const base='http://shine.test/'
    await p.route('**/*',r=>new URL(r.request().url()).pathname==='/seed'?
      r.fulfill({contentType:'text/html',body:'<title>Isolated fixture</title>'}):
      r.fulfill({path:resolve('dist/雾海灯塔队-个人题库.html'),contentType:'text/html; charset=utf-8'}))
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
    try{
      for(const manual of width===390?[false,true]:[false]){
        await load('album')
        const before=await read()
        await hit('go-homeward')
        const get=async i=>{
          const v=(await view()).homeward
          return board(i,v.ports[i]?.run??emptyRun(v))
        }
        const scores=[]
        let cuts=0
        for(let i=0;i<11;i++){
          if(i===5)await hit('tideMap')
          await hit('port-'+i)
          const model=await view(),crew=model.roster.map(a=>codeOf(a.id))
          let f=codeOf(model.squad[0].id),b=await get(i),swaps=0,assists=0,tools=0
          const route=planStars(i,b.aid,crew.map(familyId).sort(),undefined,f)
          assert.ok(route)
          taps=0
          if(manual)await hit('teamTide')
          for(const m of route){
            if(!manual&&b.wave&&!b.turn){
              const saved=await read(),key='phase-'+i
              states.set(key,saved)
              await load(key);await hit('go-homeward');await hit('port-'+i)
              assert.deepEqual(await get(i),b)
              taps-=2
            }
            const {j,relic}=m
            if(relic){await hit('relic-'+relic);tools++}
            const option=!manual&&relayOptions(b,f,relic,crew).find(t=>t.f===m.f&&t.j===j)
            if(f!==m.f){
              swaps++
              if(!option){
                const show=!manual&&!await btn('bring-'+m.f).count()
                if(show)await hit('teamTide')
                await hit('bring-'+m.f)
                if(show&&height<650)await hit('foldTide')
              }
            }
            if(!manual&&!b.turn&&[0,4,10].includes(i))await snap('port-'+i+'-'+b.wave)
            if(!manual&&i===10&&b.wave&&lee(b,relic)>=0)await snap('lane')
            if(!manual&&i===4&&tow(b)>=0)await snap('tow')
            f=m.f
            if(option)assists++
            const next=fire(b,f,j,relic)
            await hit(option?option.id:'crystal-'+b.step+'-'+j,next.end||next.wave!==b.wave?380:185)
            assert.deepEqual(await get(i),next)
            b=next
          }
          assert.equal(stars(b),3)
          const legacy=swaps+tools+route.length
          if(taps<legacy)cuts++
          scores.push({i,taps,swaps,assists,tools,steps:b.step,legacy,path:(await view()).homeward.ports[i].run.log})
          if(!manual&&[4,10].includes(i))await snap('complete-'+i)
          if([1,3].includes(i)){
            await hit('net-'+i)
            await finishNet(i,hit,view)
            await hit('back')
          }
          await hit('back')
        }
        if(!manual)assert.ok(cuts>=3&&scores.reduce((s,m)=>s+m.taps-m.legacy,0)<0)
        else assert.deepEqual(scores.map(o=>o.path),records[0].scores.map(o=>o.path))
        const after=await read()
        assert.deepEqual(after.study,before.study)
        assert.deepEqual(after.growth,before.growth)
        assert.ok((await view()).tideCrown)
        const sums=Object.fromEntries(['steps','swaps','assists','tools','taps','legacy'].map(k=>[k,scores.reduce((n,o)=>n+o[k],0)]))
        console.log('PASS',width,manual?'grid':'relay',cuts,JSON.stringify(sums))
        records.push({width,manual,scores,sums})
        writeFileSync(dir+width+(manual?'-grid':'-fast')+'.json',JSON.stringify(records.at(-1)))
      }
    }catch(e){console.log(errors,await p.locator('button:enabled').evaluateAll(bs=>bs.map(b=>b.dataset.action)));await snap('error');throw e}
    finally{await ctx.close()}
  }
  assert.deepEqual(errors,[])
}finally{await browser.close()}
