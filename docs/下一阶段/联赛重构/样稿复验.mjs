import {existsSync,mkdirSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {launch,errors} from '../../../tests/browser.mjs'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
import sharp from 'sharp'
process.chdir(fileURLToPath(new URL('../../../',import.meta.url)))
const dir='artifacts/v045/'
mkdirSync(dir,{recursive:true})
const src=pathToFileURL(resolve('dist/远洋联赛-交互设计.html')).href
const browser=await launch()
try{
 for(const [w,h] of [[320,568],[390,844],[1366,768]]){
  let context=await browser.newContext({viewport:{width:w,height:h},hasTouch:w<600,reducedMotion:'reduce',offline:true})
  const p=await context.newPage()
  p.on('pageerror',e=>errors.push(String(e)))
  p.on('console',e=>{if(e.type()==='error')errors.push(e.text().slice(0,240))})
  p.on('request',r=>{if(!/^(file|data):/.test(r.url()))errors.push('outbound')})
  await p.goto(src)
  await p.locator('nav').waitFor({timeout:7000})
  const snap=async(name,fullPage=false)=>p.screenshot({path:dir+w+'-'+name+'.png',fullPage})
  const text=async(s)=>assert((await p.locator('body').innerText()).includes(s),s)
  const act=async(...keys)=>{
   for(const k of keys){
    const parent=await p.locator('dialog[open]').count()?'dialog[open] ':'#app '
    const button=p.locator(parent+'button[data-do="'+k+'"]:visible').first()
    if(w<600)await button.tap({timeout:2600})
    else await button.click({timeout:2600})
    const overflow=await p.evaluate(()=>document.body.scrollWidth>innerWidth||!!document.querySelector('dialog[open]')&&document.querySelector('dialog').scrollWidth>document.querySelector('dialog').clientWidth+1)
    assert(!overflow,k+' overflow')
   }
  }
  await snap('start');await snap('all',true)
  if(w===320&&existsSync('artifacts/v044/duel/320-both.png'))await sharp({create:{width:652,height:568,channels:3,background:'#fff'}}).composite([{input:'artifacts/v044/duel/320-both.png',left:0,top:0},{input:dir+w+'-start.png',left:332,top:0}]).png().toFile(dir+'compare.png')
  await act('row5');await text('并列第 5 名');await text('当前积分还差4')
  await act('duel');await snap('duel')
  await act('path0');await text('平局 +0')
  await act('path1');await snap('win');await text('胜出 +12')
  await act('settle');await text('1012 分')
  await act('duel','path1');await text('不重复加分')
  await act('close','mode1','tool1','win1');await text('已入账')
  await act('wear');await text('双灯纹已装上船头')
  await act('mode2','flag2','finish2');await text('11 / 12 星')
  await act('mode3','pet3');await snap('pet',true)
  await act('proof3','help3','total');await text('3 / 3 种')
  await act('profile','sync');await snap('sync');await act('copy','profile');await text('另存 1 份')
  await act('device','switchDevice','profile');await text('手机')
  await act('choose','select1');await text('944 分')
  await text('仅自己可见')
  await act('visibility','toggle','near','rules','close')
  await act('auth','register');await snap('registration');await act('login1');await text('待定级')
  await act('duel','path1');await text('新船练习不计天梯分');await act('settle');await text('待定级')
  await act('profile','sync','enable','auth','login0');await text('1012 分')
  await act('visibility','toggle');assert.equal(await p.locator('.me').count(),0)
  await p.reload();await p.locator('nav').waitFor({timeout:7000})
  await text('1000 分');assert.equal(await p.locator('.me').count(),1)
  console.log(w,'PASS')
  await context.close()
 }
}finally{await browser.close();console.log('errors',errors.slice(0,2))}
assert.deepEqual(errors,[])
