import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync,mkdtempSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {randomBytes} from 'node:crypto'
import {accounts,AccountError} from '../server/accounts.mjs'
import {installLibrary,question} from '../src/domain/content.ts'
import {expand} from '../src/domain/compact.ts'
import {edition} from '../scripts/edition.mjs'
import {initial,command} from '../src/domain/model.ts'
import {replay,inspectVoyage} from '../src/platform/sailing.ts'
import {archive,catalog} from '../src/platform/archive.ts'
import {pack} from '../src/platform/save.ts'
installLibrary(expand(edition(readFileSync('雾海灯塔队.html','utf8')).bank))

const id=()=>randomBytes(16).toString('hex')
const password='The island of gold 718'
const email='blue@example.org'
const fail=(fn,code)=>assert.throws(fn,e=>e instanceof AccountError&&e.message===code)
const day='2026-12-27',fresh=(d=day)=>initial('island',d)
const move=(g,type='start',args={})=>({kind:'turn',command:command(g,type,args),day})
const submit=(g,m,claim,over={})=>({
  rid:id(),slot:claim.slot,base:claim.rev,term:claim.term,move:m,sum:pack(replay(g,m)).sum,...over
})
async function station(t,enabled=true,db=':memory:'){
  let clock=1800000000000,s=accounts(db,()=>clock)
  t.after(()=>s.close())
  const newClient=()=>{
    let token='',tag=''
    return {
      async auth(op,data={}){
        const res=await s.request({op,tag,...data},token)
        if(res.cookie!==undefined){token=res.cookie;tag=res.body.tag}
        return res.body
      },
      call(op,data={}){return s.voyage({op,catalog:catalog(),tag,...data},token).body},
      add(g,props={}){return this.call('add',{permit:this.call('list').permit,body:archive(g),rid:id(),from:'',...props})},
      open(r,take=false){return this.call('open',{slot:r.slot,base:r.rev,term:r.term,take})}
    }
  }
  const admin=newClient(),credentials={device:0,email,password}
  await admin.auth('register',{name:'蓝船',icon:0,email,password,recovery:id()+id()})
  const player=(await admin.auth('login',credentials)).ships[0].id
  const set=enabled=>admin.auth('consent',{player,enabled})
  if(enabled)await set(true)
  const board=async (target=player,device=1)=>{
    const c=newClient()
    await c.auth('login',credentials)
    const grant=await c.auth('select',{player:target,device,remember:true})
    return {...c,grant}
  }
  return {admin,newClient,board,player,set,advance:ms=>clock+=ms,restart(){s.close();s=accounts(db,()=>clock)}}
}
test('V046 C1 · opt-in, import, deterministic play, acknowledgement replay, restart',async t=>{
  const st=await station(t,false,join(mkdtempSync(join(tmpdir(),'mist-sync-')),'dock.sqlite'))
  const c=await st.board()
  fail(()=>c.call('list'),'DISABLED')
  await st.set(true)
  let g=fresh()
  const rid=id(),newborn=c.add(g,{rid})
  assert.deepEqual(c.add(g,{rid}),newborn)
  assert.equal(c.add(g).slot,newborn.slot)
  let claim=c.open(newborn)
  assert.deepEqual(inspectVoyage(claim.body),g)
  for(const [type,args] of [['start'],['adopt',{family:'F02'}],['sail',{node:'1-1'}],['land'],['charge']]){
    const m=move(g,type,args)
    const body=submit(g,m,claim)
    const ok=c.call('push',body)
    assert.equal(ok.rev,claim.rev+1)
    assert.deepEqual(c.call('push',body),ok)
    assert.equal(c.call('receipt',{slot:ok.slot,rid:body.rid}).rev,ok.rev)
    fail(()=>c.call('push',{...body,sum:0}),'REUSED')
    g=replay(g,m)
    claim=ok
  }
  assert(g.activity.issued)
  st.restart()
  const current=c.open(claim)
  assert.deepEqual(inspectVoyage(current.body),g)
  const m=move(g,'pick',{option:question(g.activity.issued.item).answer})
  const payload=submit(g,m,claim)
  const ack=c.call('push',payload)
  assert.deepEqual(c.call('push',payload),ack)
  const game=inspectVoyage(c.open(ack).body)
  assert.deepEqual(game,replay(g,m))
  assert.equal(c.call('history',{slot:claim.slot}).versions.length,4)
})
test('V046 C2 · 60 s lease and heartbeat, takeover, delayed push and duplicate slot',async t=>{
  const st=await station(t),a=await st.board(),b=await st.board()
  const g=fresh(),r=a.open(a.add(g)),{slot}=r
  const held=()=>b.open(r)
  fail(held,'HELD')
  st.advance(59000)
  a.call('beat',{slot,term:r.term})
  st.advance(59999)
  fail(held,'HELD')
  st.advance(1)
  fail(()=>a.call('beat',{slot,term:r.term}),'LEASE')
  const second=held()
  const outbound=submit(g,move(g),r)
  fail(()=>a.call('push',outbound),'CHANGED')
  const newest=a.open(second,true)
  fail(()=>b.call('release',{slot,term:second.term}),'CHANGED')
  const wrong={...outbound,term:newest.term,sum:1}
  fail(()=>a.call('push',wrong),'BAD_MOVE')
  fail(()=>a.call('push',{...wrong,game:g}),'INVALID')
  fail(()=>a.call('push',{...wrong,base:5}),'CHANGED')
  const ack=a.call('push',{...outbound,term:newest.term})
  const rid=id(),branch=b.add(replay(g,move(g)),{rid,from:slot})
  assert.notEqual(branch.slot,slot)
  assert.equal(b.add(replay(g,move(g)),{rid,from:slot}).slot,branch.slot)
  assert.equal(b.call('list').slots.length,2)
  assert.equal(a.open(ack).rev,ack.rev)
})
test('V046 C3 · preserve both histories, restore a previous revision without summing growth, cap at five',async t=>{
  const st=await station(t),a=await st.board()
  const g=fresh(),r=a.open(a.add(g)),m=move(g),next=replay(g,m)
  const c=a.call('push',submit(g,m,r))
  const restored=a.call('restore',{slot:r.slot,rev:r.rev,base:c.rev,term:c.term,rid:id()})
  assert.equal(restored.rev,c.rev+1)
  const opened=a.open(restored)
  assert.deepEqual(inspectVoyage(opened.body),g)
  fail(()=>a.open(restored),'CHANGED')
  assert.deepEqual(inspectVoyage(a.call('read',{slot:r.slot,rev:c.rev}).body),next)
  for(let i=1;i<=4;i++)a.add(fresh('2026-12-0'+i))
  fail(()=>a.add(fresh('2026-12-09')),'CAPACITY')
  assert.equal(a.call('list').slots.length,5)
  assert.deepEqual(inspectVoyage(a.open(opened).body),g)
})
test('V046 C3 · one daily snapshot for seven days and monotone cloud versions across resets',async t=>{
  const st=await station(t),c=await st.board()
  let g=fresh(),r=c.open(c.add(g))
  const {slot}=r
  for(let i=1;i<=8;i++){
    st.advance(86400000)
    r=c.open(r)
    for(let j=0;j<2;j++){
      const m={kind:'reset',day:'2027-01-0'+i}
      const prev=r.rev
      r=c.call('push',submit(g,m,r))
      assert.equal(r.rev,prev+1)
      g=replay(g,m)
    }
  }
  assert.deepEqual(c.call('history',{slot}).versions.map(h=>h.rev),[17,16,15,14,13,11,9,7,5])
  fail(()=>c.call('read',{slot,rev:3}),'GONE')
  assert.deepEqual(inspectVoyage(c.open(r).body),g)
})
test('V046 C4 · player isolation, revoke grant, disable and tombstone old deliveries',async t=>{
  const st=await station(t)
  const extra=(await st.admin.auth('add',{icon:2,name:'小船'})).ships[1].id
  await st.admin.auth('consent',{player:extra,enabled:true})
  const a=await st.board(),b=await st.board(extra)
  const g=fresh(),rid=id(),old=a.call('list').permit,r=a.open(a.add(g,{rid}))
  const {slot}=r
  fail(()=>b.call('read',{slot,rev:1}),'GONE')
  const family=st.newClient(),second=st.newClient()
  const login={email:'second@example.org',password,device:2}
  await family.auth('register',{name:'小岛',icon:2,email:login.email,password,recovery:id()+id()})
  const other=(await family.auth('login',login)).ships[0].id
  const {roster}=await family.auth('consent',{player:other,enabled:true})
  await second.auth('login',login)
  await second.auth('select',{player:other,device:2,remember:true})
  const theirs=second.open(second.add(g))
  await assert.rejects(family.auth('cloudList',{player:st.player}),/DENIED/)
  fail(()=>second.call('read',{slot,rev:1}),'GONE')
  fail(()=>second.open(r,true),'GONE')
  fail(()=>a.call('read',{slot:theirs.slot,rev:1}),'GONE')
  await family.auth('close',{password,confirm:true,roster})
  fail(()=>second.call('list'),'STALE')
  assert.equal(a.call('list').slots.length,1)
  fail(()=>b.call('list',{player:st.player}),'INVALID')
  fail(()=>b.call('list',{catalog:'no'}),'UPGRADE')
  fail(()=>st.admin.call('list'),'DENIED')
  const open=()=>a.open(r)
  await st.set(false)
  fail(open,'DISABLED')
  await st.set(true)
  fail(open,'CHANGED')
  const before=a.call('list')
  const remove=base=>st.admin.auth('removeSlot',{player:st.player,slot,base,confirm:true,password})
  await assert.rejects(remove(100),/CHANGED/)
  await remove(r.rev)
  assert.equal(a.call('list').slots.length,0)
  fail(()=>a.add(g,{rid,permit:old}),'GONE')
  fail(()=>a.add(g,{permit:before.permit}),'CHANGED')
  fail(()=>a.add(g,{from:slot}),'GONE')
  fail(()=>a.call('push',submit(g,move(g),r)),'GONE')
  fail(open,'GONE')
  await st.admin.auth('revoke',{deviceId:a.grant.tag})
  fail(()=>a.call('list'),'STALE')
  assert.deepEqual(b.call('list').slots,[])
})
test('V046 · full-bank channel, content fingerprint, oversize, identity injection and corruption',async t=>{
  const st=await station(t),c=await st.board()
  const g=fresh(),o=JSON.parse(archive(g))
  for(const fields of [{source:'demo'},{version:'9.9.9'},{mode:'team'},{catalog:'changed'},
    {save:{...o.save,sum:7}},{save:pack({...g,email:'abc@example.org'})},{save:pack({...g,extra:'untrusted'})}]){
    fail(()=>c.add(g,{body:JSON.stringify({...o,...fields})}),'BAD_SAVE')
  }
  fail(()=>c.add(g,{body:'a'.repeat(12582913)}),'SIZE')
  const {catalog:_,...legacy}=o
  const ship=c.add(g,{body:JSON.stringify({...legacy,version:'0.44.0'})})
  assert.equal(inspectVoyage(c.open(ship).body).mode,'island')
  const py=initial('pinyin',day)
  assert.equal(inspectVoyage(c.open(c.add(py)).body).mode,'pinyin')
})

test('V0.99.13 账号名注册即登录，重名不覆盖，旧密钥可找回，玩家分离',async t=>{
  const st=await station(t),c=st.newClient(),other=st.newClient()
  const key=id()+id()
  const opts={email:'灯塔Ａ_01',password,recovery:key,device:0,remember:false}
  const r=await c.auth('signup',opts)
  assert.equal(r.role,'player')
  assert.equal(r.ship.cloud,true)
  assert.equal(!!r.ship.honors,false)
  assert.equal(r.remember,false)
  await assert.rejects(other.auth('signup',{...opts,email:'灯塔a_01'}),/ACCOUNT_USED/)
  for(const email of ['a','_日','a@b.cn','aa aa','猫'.repeat(21)])await assert.rejects(other.auth('signup',{...opts,email}),/EMAIL/)
  const login={email:'灯塔a_01',password,device:1}
  const old=c.add(fresh())
  assert.equal((await other.auth('login',login)).ships[0].id,r.ship.id)
  await other.auth('select',{player:r.ship.id,device:1,remember:true})
  assert.equal(other.call('list').focus,old.slot)
  const stranger=await st.board()
  fail(()=>stranger.call('read',{slot:old.slot,rev:old.rev}),'GONE')
  const reset=st.newClient(),newPass='New long friendly password 7'
  await reset.auth('reset',{email:opts.email,password:newPass,recovery:key,next:id()+id()})
  await assert.rejects(reset.auth('login',login),/CREDENTIAL/)
  assert.equal((await reset.auth('login',{...login,password:newPass})).ships[0].id,r.ship.id)
})
test('V0.99.13 另开保留原题与教材；重复、抢占、改参数、满位均不覆盖',async t=>{
  const st=await station(t),c=await st.board(),b=await st.board()
  let g=fresh(),r=c.open(c.add(g))
  for(const [type,args] of [['start'],['adopt',{family:'F02'}],['sail',{node:'1-1'}],['land'],['charge']]){
    const m=move(g,type,args)
    r=c.call('push',submit(g,m,r));g=replay(g,m)
  }
  assert(g.activity.issued)
  const req=r=>({base:r.rev,slot:r.slot,term:r.term,rid:id(),permit:c.call('list').permit})
  const first=req(r)
  fail(()=>b.call('branch',first),'HELD')
  fail(()=>c.call('branch',{...first,base:r.rev-1}),'CHANGED')
  fail(()=>c.call('branch',{...first,term:r.term+1}),'CHANGED')
  fail(()=>c.call('branch',{...first,body:archive(g)}),'INVALID')
  const child=c.call('branch',first)
  assert.deepEqual(c.call('branch',first),child)
  fail(()=>c.call('branch',{...first,rid:id()}),'CHANGED')
  fail(()=>c.call('branch',{...first,term:first.term+1}),'REUSED')
  const read=r=>inspectVoyage(c.call('read',{slot:r.slot,rev:r.rev}).body)
  assert.deepEqual(read(r),g)
  const f=read(child)
  assert.equal(f.voyage.screen,'starter')
  assert.equal(f.voyage.school?.library,g.voyage.school?.library)
  assert.equal(f.growth.xp+f.study.history.length+f.growth.clears.length,0)
  assert.ok(!f.activity.issued)
  let last=child
  for(let i=0;i<3;i++)last=c.call('branch',req(last))
  fail(()=>c.call('branch',req(last)),'CAPACITY')
  assert.equal(c.call('list').slots.length,5)
  assert.deepEqual(read(r),g)
})

test('V0.99.13 旧邮箱可设账号名，重名拒绝，旧邮箱与同一找回文件保持有效',async t=>{
  const st=await station(t),c=st.newClient(),b=st.newClient(),name='老船长01',recovery=id()+id()
  const email='oldboat@example.org'
  await c.auth('register',{name:'雾港',icon:2,email,password,recovery})
  const f=await c.auth('login',{device:1,email,password})
  await c.auth('bindName',{username:name,password})
  await assert.rejects(st.admin.auth('bindName',{username:name,password}),/ACCOUNT_USED/)
  await assert.rejects(b.auth('signup',{device:1,remember:false,email:name,password,recovery}),/ACCOUNT_USED/)
  assert.equal((await b.auth('login',{device:1,email:name,password})).ships[0].id,f.ships[0].id)
  await b.auth('logout')
  const replacement='Golden deck and the tide 722'
  await b.auth('reset',{email,password:replacement,recovery,next:id()+id()})
  for(const login of [email,name])assert.equal((await b.auth('login',{device:1,email:login,password:replacement})).ships[0].id,f.ships[0].id)
})
