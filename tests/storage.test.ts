import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {apply,valid} from '../src/domain/game.ts'
import {initial,resetProfile,command,type Game,type Args,type Operation} from '../src/domain/model.ts'
import {miniSaves} from '../src/platform/mini-save.ts'
import {unpack,pack} from '../src/platform/save.ts'
import {after as dateAfter} from '../src/domain/study.ts'
import {resolve,values} from '../src/domain/battle.ts'
import world from '../reference/01-data/world.json' with {type:'json'}

function update(s:Game,type:Operation,args:Args={},day=s.day){
  const result=apply(s,command(s,type,args),day)
  assert.ok(result.ok)
  return result.state
}
function disk(){
  const values=new Map<string,any>()
  const api={
    failMark:false,failWrite:false,
    getStorageSync(k:string){return structuredClone(values.get(k))},
    setStorageSync(k:string,v:unknown){
      if(api.failWrite || (api.failMark && k.endsWith('-math')))throw Error('磁盘中断')
      values.set(k,structuredClone(v))
    }
  }
  return {api,values}
}
async function interrupted(){
  const {api,values}=disk(),store=miniSaves(api)
  const start=await store.open('math','2026-12-24')
  const one=update(start.game,'attack',{skill:'light'})
  await store.write(one)
  const two=update(one,'pick',{option:'A'});await store.write(two)
  const three=update(two,'pick',{option:'B'})
  const restore=()=>miniSaves(api).open('math','2026-12-24')
  return {api,values,store,three,restore}
}
test('E05 · 切换标记前断电、切换后恢复、当前槽损坏',async()=>{
  const {api,values,store,three,restore}=await interrupted()
  api.failMark=true
  await assert.rejects(store.write(three))
  assert.equal((await restore()).game.rev,2)
  assert.equal((await restore()).game.activity.issued?.attempts,1)
  api.failMark=false
  await store.write(three)
  assert.equal((await restore()).game.activity.fog,15)
  const k='mist-bridge-1-math'
  const slot=values.get(k).slot
  values.get(k+slot).body+='故障'
  const old=await restore()
  assert.deepEqual([old.game.rev,old.recovered],[2,true])
  values.get(k+(1-slot)).body+='故障'
  await assert.rejects(restore(),/BAD_SAVE/)
})
test('E06 · 存储不足不提交，重试与重复回调',async()=>{
  const {api,store,three,restore}=await interrupted()
  api.failWrite=true
  await assert.rejects(store.write(three))
  assert.equal((await restore()).game.activity.fog,24)
  api.failWrite=false
  await store.write(three)
  await assert.rejects(store.write(three),/STALE_WRITER/)
  assert.equal((await restore()).game.rev,3)
})
test('C07 · 损坏、串档、错误奖励、非法选项',()=>{
  const game=initial(),blob=pack(game)
  assert.equal(unpack(blob,'words'),null)
  assert.equal(unpack({...blob,sum:0},'math'),null)
  const s=update(game,'attack',{skill:'light'})
  s.activity.issued!.eliminated=['B']
  assert.equal(valid(s),false)
  game.growth.shells=1e3;assert.throws(()=>pack(game))
})
test('C08 · 午夜前首错、跨日订正、异常日期恢复',()=>{
  const attack=update(initial(),'attack',{skill:'light'})
  const first=update(attack,'pick',{option:'A'})
  const next=dateAfter(first.day,1)
  const right=update(first,'pick',{option:'B'},next)
  assert.equal(right.study.mail.A.due,next)
  assert.deepEqual([right.study.history.at(-1)?.day,right.study.history.at(-1)?.done],[first.day,next])
  const held=update(right,'attack',{skill:'light'},dateAfter(next,45))
  assert.equal(held.dateHold,true)
  const resume=update(held,'pick',{option:'C'},next)
  assert.ok(!resume.dateHold)
})
test('邀请先求助再订正不建信，清雾后不重领',()=>{
  let s=initial()
  for(const option of ['B','C']){
    s=update(s,'attack',{skill:'light'})
    s=update(s,'pick',{option})
  }
  s=update(s,'invite')
  s=update(s,'hint')
  s=update(s,'pick',{option:'A'})
  s=update(s,'pick',{option:'B'})
  assert.equal(s.activity.outcome,'invite')
  assert.deepEqual(s.study.mail,{})
  assert.equal(s.growth.xp,20)
})
test('216 场战斗算术逐场回归',()=>{
  const csv=readFileSync(new URL('../reference/06-audit/数值复算216场.csv',import.meta.url),'utf8')
  const rows=csv.trim().split(/\r?\n/).slice(1)
  assert.equal(rows.length,216)
  for(const row of rows){
    const [mode,id,active,rank,fog,turns,hp,left,result]=row.replaceAll('"','').split(',')
    const stage=world.stages.find(stage=>stage.node===id)!
    const limit=30+2*(Number(rank)-1)
    const x={active,rank:+rank,fog:+fog,limit,health:limit,energy:0,roundsDone:0}
    while(x.health && x.fog){
      const incoming=stage.intent[x.roundsDone%3]
      const preferred=x.energy===2 && mode!=='全程轻击'?'burst':'light'
      const guard=mode==='看预告防守' && incoming>=8 && values(preferred,active,x.rank,stage.element).damage<x.fog
      Object.assign(x,resolve(x,guard?'guard':preferred,incoming,stage.element))
    }
    assert.deepEqual([x.roundsDone,x.health,x.fog,x.fog?'败':'胜'],[+turns,+hp,+left,result],row)
  }
})
test('E08 清档中断后先完成清理，不回退旧档，旧命令无效',async()=>{
  const {api,values}=disk()
  const key='mist-bridge-1-island'
  const store=miniSaves(api)
  const old=update((await store.open('island','2026-12-24')).game,'start')
  await store.write(old)
  const stale=command(old,'adopt',{family:'F02'})
  const blank=resetProfile(old,old.day)
  const write=api.setStorageSync
  api.setStorageSync=(k,v)=>{if(k===key+1)throw Error('断电');write(k,v)}
  await assert.rejects(store.write(blank),/断电/)
  assert.ok(values.get(key).deleting)
  api.setStorageSync=write
  const next=(await miniSaves(api).open('island',old.day)).game
  assert.equal(next.profile,blank.profile)
  assert.notEqual(next.profile,old.profile)
  assert.equal(next.voyage?.screen,'title')
  assert.equal(values.get(key+1),null)
  assert.equal(values.get(key).previous,null)
  assert.equal(apply(next,stale).ok,false)
  await assert.rejects(store.write(update(old,'adopt',{family:'F02'})),/STALE_WRITER/)
})
