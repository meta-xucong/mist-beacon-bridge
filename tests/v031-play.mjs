import {existsSync,mkdirSync} from 'node:fs'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
import {tap,readScenes} from './browser.mjs'
import {boardRead} from './voyage-state.mjs'
import {pack} from '../src/platform/save.ts'
const local=resolve('dist/雾海灯塔队-个人题库.html')
export const current=existsSync(local)?local:resolve('dist/account-game.html')
export const key='personal-v1/island'
export async function island(b,width=320,height=568,folder='study',reduced=true){
  const dir=(process.argv.includes('--visual12')?'artifacts/v09912/':process.argv.includes('--visual11')?'artifacts/v09911/':process.argv.includes('--visual10')?'artifacts/v09910/':process.argv.includes('--accept999')?'artifacts/v0999/':process.argv.includes('--accept996')?'artifacts/v0996/':process.argv.includes('--accept995')?'artifacts/v0995/':process.argv.includes('--accept994')?'artifacts/v0994/':process.argv.includes('--accept993')?'artifacts/v0993/':process.argv.includes('--accept992')?'artifacts/v0992/':process.argv.includes('--balance')?'artifacts/v0991/':process.argv.includes('--v099')?'artifacts/v099/':process.argv.includes('--v098')?'artifacts/v098/':process.argv.includes('--v097')?'artifacts/v097/':process.argv.includes('--v096')?'artifacts/v096/':process.argv.includes('--v095')?'artifacts/v095/':process.argv.includes('--v094')?'artifacts/v094/':process.argv.includes('--v093')?'artifacts/v093/':process.argv.includes('--v100')?'artifacts/v100/':process.argv.includes('--v0913')?'artifacts/v0913/':process.argv.includes('--v0912')?'artifacts/v0912/':process.argv.includes('--v0911')?'artifacts/v0911/':process.argv.includes('--v091')?'artifacts/v091/':process.argv.includes('--v090')?'artifacts/v090/':process.argv.includes('--v080')?'artifacts/v080/':process.argv.includes('--v079')?'artifacts/v079/':process.argv.includes('--v078')?'artifacts/v078/':process.argv.includes('--v077')?'artifacts/v077/':process.argv.includes('--v076')?'artifacts/v076/':process.argv.includes('--v075')?'artifacts/v075/':process.argv.includes('--v074')?'artifacts/v074/':process.argv.includes('--v073')?'artifacts/v073/':process.argv.includes('--v072')?'artifacts/v072/':process.argv.includes('--v071')?'artifacts/v071/':process.argv.includes('--v070')?'artifacts/v070/':process.argv.includes('--v069')?'artifacts/v069/':process.argv.includes('--v068')?'artifacts/v068/':process.argv.includes('--v067')?'artifacts/v067/':process.argv.includes('--v066')?'artifacts/v066/':process.argv.includes('--v065')?'artifacts/v065/':process.argv.includes('--v064')?'artifacts/v064/':process.argv.includes('--v063')?'artifacts/v063/':process.argv.includes('--v062')?'artifacts/v062/':process.argv.includes('--v061')?'artifacts/v061/':process.argv.includes('--v060')?'artifacts/v060/':process.argv.includes('--v059')?'artifacts/v059/':process.argv.includes('--v058')?'artifacts/v058/':process.argv.includes('--v057')?'artifacts/v057/':process.argv.includes('--v056')?'artifacts/v056/':process.argv.includes('--v055')?'artifacts/v055/':process.argv.includes('--v054')?'artifacts/v054/':process.argv.includes('--v044')?'artifacts/v044/':process.argv.includes('--v043')?'artifacts/v043/':process.argv.includes('--v042')?'artifacts/v042/':process.argv.includes('--v041')?'artifacts/v041/':process.argv.includes('--v040')?'artifacts/v040/':process.argv.includes('--v039')?'artifacts/v039/':process.argv.includes('--v0381')?'artifacts/v0381/':process.argv.includes('--v038')?'artifacts/v038/':process.argv.includes('--v037')?'artifacts/v037/':process.argv.includes('--v036')?'artifacts/v036/':process.argv.includes('--v035')?'artifacts/v035/':process.argv.includes('--v034')?'artifacts/v034/':process.argv.includes('--v033')?'artifacts/v033/':process.argv.includes('--v032')?'artifacts/v032/':'artifacts/v031/')+folder+'/'
  mkdirSync(dir,{recursive:true})
  const ctx=await b.newContext({viewport:{width,height},isMobile:width<1000,hasTouch:true,reducedMotion:reduced?'reduce':'no-preference'})
  const errors=[],base='http://learning.test/'
  let path=current
  await ctx.route('**/*',r=>{
    const url=r.request().url()
    if(!url.startsWith(base)){errors.push(url);return r.abort()}
    return url===base+'seed'?r.fulfill({contentType:'text/html',body:'<title>Isolated</title>'}):r.fulfill({path,contentType:'text/html; charset=utf-8'})
  })
  const fresh=async()=>{
    const p=await ctx.newPage()
    p.on('pageerror',e=>errors.push(e.message))
    p.useTouch=true
    return p
  }
  const p=await fresh()
  async function raw(value){
    return p.evaluate(async ([key,data])=>{
      const db=await new Promise((ok,no)=>{
        const req=indexedDB.open('mist-harbor-demo-v1',1)
        req.onupgradeneeded=()=>req.result.createObjectStore('bridge')
        req.onsuccess=()=>ok(req.result);req.onerror=no
      })
      const tx=db.transaction('bridge',data?'readwrite':'readonly')
      const store=tx.objectStore('bridge'),req=data?store.put(data,key):store.get(key)
      await new Promise((ok,no)=>{tx.oncomplete=ok;tx.onabort=no})
      db.close()
      return req.result
    },[key,value])
  }
  const ready=async(target=p)=>{
    await target.waitForSelector('#loading',{state:'hidden',timeout:12000})
    await target.waitForTimeout(230)
  }
  const read=()=>boardRead(p,key)
  const btn=(id,page=p)=>page.locator('[data-action="'+id+'"]')
  async function snap(id,target=p){
    await target.screenshot({path:dir+id+'.png',scale:'css'})
    const rows=await target.locator('button[data-action]:enabled').evaluateAll(bs=>bs.map(b=>[b.dataset.action,b.getBoundingClientRect().toJSON()]))
    const {width,height}=target.viewportSize()
    for(const [name,v] of rows)assert.ok(v.x>=-1&&v.y>=-1&&v.right<=width+1&&v.bottom<=height+1,name+' '+id)
  }
  async function hit(id,ms=205,target=p){
    try{
      if(!id.startsWith('plot-')&&!target.manualPlot)await readScenes(target)
      await target.locator('[data-action="'+id+'"]:enabled').waitFor({state:'attached',timeout:3900})
      // Menu fixtures begin on the island map. New saves open the prologue
      // after confirming the book, so use its visible return button first.
      if(id==='keep-book'&&!target.manualPlot){
        target.manualPlot=true
        try{
          await tap(target,id,ms)
          if(await btn('plot-exit',target).count())await tap(target,'plot-exit',250)
        }finally{target.manualPlot=false}
      }else await tap(target,id,ms)
    }catch(e){
      console.log('Failed',id,errors,await target.locator('button:enabled').evaluateAll(bs=>bs.map(b=>b.dataset.action)))
      await snap('error',target)
      throw e
    }
  }
  const go=async(...ids)=>{for(const id of ids)await hit(id)}
  const reload=async(file=current)=>{
    path=file
    await p.reload()
    await ready()
  }
  async function load(s,file=current){
    path=file
    await p.goto(base+'seed')
    await p.evaluate(reduced=>{
      localStorage.setItem('harbor-muted','1')
      localStorage.setItem('harbor-reduced',reduced?'1':'0')
    },reduced)
    if(s)await raw({current:pack(s),owner:'isolated',epoch:s.writerEpoch})
    await p.goto(base+'app')
    await ready()
    if(s){
      const result=await raw()
      if(result.owner==='isolated'){
        console.log('Open failed',path,errors,await p.locator('button').evaluateAll(bs=>bs.map(b=>b.dataset.action)))
        await snap('bad-open')
      }
      assert.notEqual(result.owner,'isolated')
      assert.equal((await read()).rev,s.rev)
    }
  }
  const close=async()=>{await ctx.close();assert.deepEqual(errors,[])}
  return {p,ctx,base,read,ready,raw,btn,go,snap,hit,reload,load,fresh,errors,close}
}
