import {launch,tap,errors} from './browser.mjs'
import {boardRead} from './voyage-state.mjs'
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import fs from 'node:fs'
import {installLibrary,question} from '../src/domain/content.ts'
import {lamp,exposed,pathHint} from '../src/domain/reef.ts'
import {valid} from '../src/domain/game.ts'
installLibrary(JSON.parse(fs.readFileSync('.local-bank/bank.json','utf8')))
const url='http://127.0.0.1:4173/upgrade-test',file='雾海灯塔队-个人题库.html'
const b=await launch()
try{
 for(const version of ['0.10.0','0.10.1','0.11.0','0.12.0','0.13.0']){
  const archive='dist/雾海灯塔队-v'+version+'-个人题库-离线试玩.zip'
  const old=execFileSync(process.env.PYTHON||'python',['-X','utf8','-c','import sys,zipfile;sys.stdout.buffer.write(zipfile.ZipFile(sys.argv[1]).read(sys.argv[2]))',archive,file],{maxBuffer:24*1024*1024})
  const ctx=await b.newContext({hasTouch:true,isMobile:true,viewport:{width:390,height:784},reducedMotion:'reduce'})
  let html=old
  await ctx.route(url,r=>r.fulfill({contentType:'text/html; charset=utf-8',body:html}))
  const open=async()=>{
   const p=await ctx.newPage()
   p.useTouch=true
   p.on('pageerror',err=>errors.push(String(err)))
   await p.goto(url)
   await p.waitForSelector('#loading',{state:'hidden'})
   await p.waitForTimeout(410)
   return p
  }
  const read=p=>boardRead(p,'personal-v1/island')
  const page=await open()
  for(const id of ['start','adopt-F03','keep-book','sail-1-1','land','charge'])await tap(page,id,395)
  const q=question((await read(page)).activity.issued.item)
  await tap(page,'option-'+q.choices.find(v=>v.id!==q.answer).id)
  const locked=await read(page)
  html=fs.readFileSync('dist/'+file)
  const second=await open()
  await tap(second,'take');await tap(second,'adult-73',650)
  assert.deepEqual((await read(second)).activity,locked.activity)
  await tap(page,'option-'+q.answer,520)
  await page.locator('[data-action="take"]').waitFor({state:'attached',timeout:4000})
  assert.equal((await read(second)).activity.issued.first,'wrong')
  await tap(second,'option-'+q.answer,470)
  await tap(second,'light',490)
  const partial=await read(second)
  assert.ok(valid(partial));assert.equal(lamp(partial.activity),1)
  await second.reload();await second.waitForSelector('#loading',{state:'hidden'});await second.waitForTimeout(455)
  assert.deepEqual((await read(second)).activity,partial.activity)
  for(let n=0;n<12;n++){
   const a=(await read(second)).activity
   if(a.phase==='won')break
   if(exposed(a))await tap(second,'secure-'+exposed(a))
   else if(lamp(a))await tap(second,pathHint(a),540)
   else{await tap(second,'charge');await tap(second,'option-'+question((await read(second)).activity.issued.item).answer,430)}
  }
  for(const id of ['claim','sail-1-2','land'])await tap(second,id,450)
  const next=await read(second)
  assert.equal(next.activity.reef.edition,11)
  assert.ok(next.voyage.pets)
  assert.equal(next.growth.shells,6)
  assert.equal(next.study.history[0].first,'wrong')
  console.log('PASS',version,'首错原题、双窗口交接、旧窗口拒写、余桨重载、下一站切 0.14')
  await ctx.close()
 }
 assert.deepEqual(errors,[])
}finally{await b.close()}
