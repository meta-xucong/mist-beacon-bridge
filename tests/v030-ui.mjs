// All interactive checkpoints are generated through real game commands in isolated storage.
import assert from 'node:assert/strict'
import {mkdirSync} from 'node:fs'
import {resolve} from 'node:path'
import {launch,tap} from './browser.mjs'
import {boardRead} from './voyage-state.mjs'
import {newTwins,pairs} from '../src/domain/twins.ts'
import {countWays} from './v030-fixtures.mjs'
import {play} from './seas-fixtures.mjs'
import {album,champ} from './v025-fixtures.mjs'
import {explore} from './v027-fixtures.mjs'
import {pack} from '../src/platform/save.ts'
import {twelve} from './v026-fixtures.mjs'
const dir='artifacts/v030/bays/'
const all=twelve()
const journey=play(all)
function ordinary(key,option){
  const s=journey.state.voyage.homeward.sky
  journey.act('soar',{key,option,area:s?.at??0,action:s?.line.length??0})
}
for(let id=0;id<12;id++){
  if(id)ordinary('map',String(id))
  for(const k of explore(id).full)ordinary('land',String('ABCDE'.indexOf(k)))
}
const states=new Map([['twelve',journey.state],['album',album]])
const boss=play(champ)
boss.act('expedition',{area:4,action:champ.voyage.homeward.ports[4].run.log.length/3,key:'retry'})
states.set('boss',boss.state)
mkdirSync(dir,{recursive:true})
const trial=process.argv.includes('--one')?[[390,844,false]]:[[390,844,false],[320,530,true],[1366,768,false]]
const browser=await launch(),errors=[]
try{
  for(const [width,height,reduced] of trial){
    const mobile=width<600
    const ctx=await browser.newContext({hasTouch:true,isMobile:mobile,viewport:{width,height},reducedMotion:reduced?'reduce':'no-preference'})
    const p=await ctx.newPage()
    p.useTouch=mobile
    p.on('pageerror',e=>errors.push(String(e)))
    const key='personal-v1/island',read=()=>boardRead(p,key)
    const btn=id=>p.locator('[data-action="'+id+'"]')
    let taps=0,last
    const hit=async(id,ms=195)=>{
      last=id;taps++
      await p.locator('[data-action="'+id+'"]:enabled').waitFor({state:'attached',timeout:4500})
      await tap(p,id,ms)
    }
    async function snap(id){
      const rows=await p.locator('button[data-action]:enabled').evaluateAll(bs=>bs.map(b=>[b.dataset.action,b.getBoundingClientRect().toJSON()]))
      for(const [name,r] of rows){
        if(/^(twin|scout|pair-|chart-|goalStar)/.test(name))for(const [other,v] of rows)
          if(other!==name)assert.ok(Math.min(v.bottom,r.bottom)-Math.max(v.top,r.top)<0.5||
            Math.min(v.right,r.right)-Math.max(v.left,r.left)<0.5,'overlap '+id+' '+name+' '+other)
        assert.ok(r.x>=-1&&r.y>=-1&&r.right<=width+1&&r.bottom<=height+1,width+' '+id+' '+name)
        if(!name.startsWith('sound'))assert.ok(r.width>=43&&r.height>=43,name)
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
      const reload=async()=>{
        await p.reload();await p.waitForSelector('#loading',{state:'hidden'});await p.waitForTimeout(300)
      }
      const sky=async()=> (await read()).voyage.homeward.sky
      const twin=async()=> (await sky())?.twins??newTwins()
      for(const i of [2,3,4]){
        await load(i===4?'boss':'album'); await hit('go-homeward')
        if(i===4&&await btn('rescueMap').count())await hit('rescueMap')
        await hit('port-'+i);await snap('port-'+i)
        const first=await p.locator('[data-action^="crystal-0-"]:enabled').first().getAttribute('data-action')
        await hit(first,240);await snap('cast-'+i);await p.waitForTimeout(500);await snap('rest-'+i)
      }
      await load('twelve');await hit('go-homeward');await snap('goal')
      // The introductory cove can earn both awards in a single pass.
      await hit('goalStar-1')
      assert.equal((await sky()).at,1)
      await snap('echo')
      await hit('landStar-1-0-'+'ABCDE'.indexOf(explore(1).full[0]))
      await hit('wings');await snap('book-mid');await hit('twinBook')
      const before=await read()
      await snap('bays')
      await hit('pair-0');await snap('start')
      for(let i=0;i<3;i++)await hit('twinGoal')
      assert.deepEqual(await read(),before)
      const total=width===390&&process.argv.includes('--full')?pairs.length:1
      for(let id=0;id<total;id++){
        if(id)await hit('nextPair')
        const {full,drift}=countWays(pairs[id].rows)
        for(const [mark,path] of [['early',full[0].path],['late',full[1].path],['drift',drift]]){
          if(mark!=='early'){
            await hit('retryStar')
            if(id===0)await snap('replay-'+mark)
          }
          for(const [i,k] of [...path].entries()){
            await hit('twinStar-'+id+'-'+i+'-'+'ABCDE'.indexOf(k),205)
            assert.equal((await twin()).line,path.slice(0,i+1))
            if(id===0&&i===1&&mark==='early'){
              const old=await twin()
              await hit('back');await snap('paused')
              assert.equal(await btn('pair-1').isDisabled(),true)
              await reload();await hit('go-homeward');await hit('wings');await hit('twinBook');await hit('pair-0')
              assert.deepEqual(await twin(),old)
              await hit('undoStar');await hit('twinStar-0-1-'+'ABCDE'.indexOf(k))
            }
          }
          const result=await twin()
          assert.equal(result.log[id][mark],path)
          if(!id||mark==='drift')await snap('win-'+id+'-'+mark)
          if(!id&&mark==='late'){
            await hit('reviseStar')
            assert.equal((await twin()).line,path.slice(0,-1))
            await hit('twinStar-0-'+(path.length-1)+'-'+'ABCDE'.indexOf(path.at(-1)))
            assert.deepEqual(await twin(),result)
          }
        }
      }
      await hit(total===12?'pairList':'twinList');await snap('earned')
      await hit('back');await hit('back');await snap('resume')
      const after=await read()
      assert.deepEqual(after.study,before.study)
      assert.deepEqual(after.growth,before.growth)
      const {twins,...main}=after.voyage.homeward.sky
      assert.deepEqual(main,before.voyage.homeward.sky)
      assert.equal(Object.keys(twins.log).length,total)
      console.log('PASS',width,total,'charts',total*3,'marks, old cursor, resume, ports, recoil,',taps,'taps')
    }catch(e){
      console.log('FAIL',width,last,errors,await p.locator('button:enabled').evaluateAll(bs=>bs.map(b=>b.dataset.action)))
      await p.screenshot({path:dir+width+'-error.png'}).catch(()=>{})
      throw e
    }finally{await ctx.close()}
  }
  assert.deepEqual(errors,[])
}finally{await browser.close()}
