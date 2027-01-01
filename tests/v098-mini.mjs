// Mirror the same screen touches into an unmodified mini-game distribution.
// The web session provides coordinates only. Each engine plays and saves on its own.
import {boardRead} from './voyage-state.mjs'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
export async function mirrorMini(browser,web,folder){
  const p=await browser.newPage({viewport:{width:390,height:848}})
  const personal=true
  const failures=[]
  p.on('pageerror',e=>failures.push(e.message))
  await p.route('**/*',async r=>{
    const path=new URL(r.request().url()).pathname
    if(path==='/')return r.fulfill({contentType:'text/html; charset=UTF-8',body:'<!doctype html><meta charset="utf-8"><style>body{margin:0}</style><canvas></canvas><script src="game.js"></script>'})
    if(path==='/game.js'||personal&&path==='/lessons/game.js'||/^\/((expansion|craft)\/)?assets\/[a-z]+\.(png|jpg)$/.test(path))return r.fulfill({path:resolve((personal?'dist/wechat-personal':'dist/wechat')+path)})
    return r.fulfill({status:404})
  })
  await p.addInitScript(personal=>{
    if(!localStorage.getItem('pref-voyage-mode'))localStorage.setItem('pref-voyage-mode',JSON.stringify('island'))
    localStorage.setItem('pref-reduced',JSON.stringify('1'))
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
      getWindowInfo:()=>({windowWidth:390,windowHeight:848,pixelRatio:1,safeArea:{top:0,bottom:848}}),
      getMenuButtonBoundingClientRect:()=>undefined,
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
  const ready=async()=>{
    await p.waitForFunction(()=>window.events.Show&&window.save(),null,{timeout:18000})
    await p.waitForTimeout(500)
    assert(await p.evaluate(()=>window.retried))
  }
  await ready()
  const rotate=()=>p.evaluate(()=>{
    const size=wx.getWindowInfo
    const t={clientX:195,clientY:690,identifier:4}
    events.TouchStart({touches:[t]})
    events.Hide()
    wx.getWindowInfo=()=>({windowWidth:0,windowHeight:0})
    events.WindowResize()
    events.TouchEnd({changedTouches:[t]})
    wx.getWindowInfo=()=>({windowWidth:844,windowHeight:390,pixelRatio:1,safeArea:{left:28,width:780,bottom:375}})
    events.Show()
    const wide=document.querySelector('canvas').width
    wx.getWindowInfo=size
    events.WindowResize()
    events.TouchEnd({changedTouches:[t]})
    return wide===844&&document.querySelector('canvas').width===390
  })
  assert(await rotate())
  const reload=web.reload.bind(web)
  web.reload=async(...args)=>{
    const [res]=await Promise.all([reload(...args),p.reload()])
    await ready()
    return res
  }
  let count=0,last='start',rotated=false
  web.mirror=async(id,x,y)=>{
    const view=web.viewportSize()
    if(view.width!==390||view.height!==844){
      await p.evaluate(({width,height})=>{
        wx.getWindowInfo=()=>({windowWidth:width,windowHeight:height+4,pixelRatio:1})
        events.WindowResize()
      },view)
      last='resized'
    }else if(last==='resized'){
      await p.evaluate(()=>{
        wx.getWindowInfo=()=>({windowWidth:390,windowHeight:848,pixelRatio:1})
        events.WindowResize()
      })
      last=id
    }
    await p.evaluate(([x,y])=>window.tap(x,y+4),[x,y])
    count++
  }
  web.verifyMini=async id=>{
    const lap=await web.evaluate(()=>Number(localStorage.getItem('harbor-course-island-lap'))||1)
    const a=await boardRead(web,'personal-v1/island'+(lap===1?'':'/lap-'+lap))
    if(!a)return
    if(a.activity.issued&&!rotated){
      assert(await rotate())
      rotated=true
    }
    const b=await p.evaluate(()=>window.save())
    try{
      assert.deepEqual(failures,[])
      assert.equal(b.lap,a.lap)
      assert.equal(b.rev,a.rev)
      assert.deepEqual(b.activity,a.activity)
      assert.deepEqual(b.growth,a.growth)
      assert.deepEqual(b.study,a.study)
      assert.deepEqual(b.voyage,a.voyage)
    }catch(e){
      console.log('mini mismatch',id,count,b.rev,a.rev,b.voyage.screen,a.voyage.screen)
      await p.screenshot({path:folder+'mini-failed.png'})
      throw e
    }
    if(count%40===0||id==='claim'||id==='harbor'){
      console.log('PASS mini',count,id,b.rev,b.growth.clears.length)
      await p.screenshot({path:folder+'mini-'+count+'.png'})
    }
  }
}
