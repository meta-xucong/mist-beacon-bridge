import fs from 'node:fs'
import assert from 'node:assert/strict'
import {installLibrary,question} from '../src/domain/content.ts'
installLibrary(JSON.parse(fs.readFileSync('.local-bank/bank.json','utf8')))
import {launch,tap,errors,shot} from './browser.mjs'
import {resolve} from 'node:path'
import {boardRead} from './voyage-state.mjs'
const browser=await launch()
try{
 for (const [version,path] of [['03','.local-bank/base03/雾海灯塔队-个人题库.html'],['04','dist/雾海灯塔队-v0.4.0-个人题库.html'],['05','.local-bank/base05/雾海灯塔队-个人题库.html'],['06','.local-bank/base06/雾海灯塔队-个人题库.html'],['07','.local-bank/base07/雾海灯塔队-个人题库.html'],['09','.local-bank/base09/雾海灯塔队-个人题库.html']]){
  if(!fs.existsSync(path)){console.log('SKIP',version);continue}
  const ctx=await browser.newContext({reducedMotion:'reduce',hasTouch:true,isMobile:true})
  const p=await ctx.newPage();await p.setViewportSize({width:320,height:568});p.useTouch=true
  p.on('pageerror',e=>errors.push(e.message))
  const read=()=>boardRead(p,'personal-v1/island')
  const load=async(k)=>{await p.goto('http://upgrade.test/'+k);await p.waitForSelector('#loading',{state:'hidden'});await p.waitForTimeout(340)}
  await p.route('http://upgrade.test/**',r=>r.fulfill({path:resolve(r.request().url().endsWith('/old')?path:'dist/雾海灯塔队-个人题库.html'),contentType:'text/html;charset=utf-8'}))
  const hit=async(...ids)=>{for(const id of ids)await tap(p,id,365)}
  const pick=async()=>hit('option-'+question((await read()).activity.issued.item).answer)
  await load('old');await hit('start','adopt-F02',...(version>='07'?['keep-book']:[]),'sail-1-1','land','guard');await pick();await hit('guard','hint')
  const old=await read()
  await load('current')
  assert.deepEqual((await read()).activity,old.activity)
  await pick();const record=await read()
  assert.equal(record.study.history.at(-1).first,'help')
  assert.equal(record.activity.health,version==='03'?record.activity.limit:record.activity.limit-6)
  while((await read()).activity.phase!=='won'){await hit('light');await pick()}
  await hit('claim',...(version>='07'?[]:['keep-book']),'hub','go-dispatch')
  await shot(p,'entry05')
  await hit('jobs-F');await shot(p,'jobs05')
  await hit('unlock-F02');await shot(p,'lock05');await hit('sail-1-2')
  assert.equal((await read()).activity.balance,5)
  assert.ok((await read()).activity.reef)
  console.log(version,'PASS retained locked card and guard result',old.activity.issued.item,record.activity.health)
  await ctx.close()
 }
 assert.deepEqual(errors,[])
}finally{await browser.close()}
