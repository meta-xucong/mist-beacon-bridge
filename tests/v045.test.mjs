import test from 'node:test'
import assert from 'node:assert/strict'
import {mkdtemp,readFile} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {randomBytes} from 'node:crypto'
import {once} from 'node:events'
import {request} from 'node:http'
import {accounts,AccountError} from '../server/accounts.mjs'
import {site} from '../server/account-site.mjs'
import {address,passwordOK,shipName,active,ttl} from '../src/domain/identity.mjs'

const code=()=>randomBytes(32).toString('hex')
const credentials={device:0,email:'Family@Example.org',password:'Morning tide & seven waves'}
const signup=(email=credentials.email)=>({password:credentials.password,email,recovery:code(),name:'晨星',icon:1})
const choice={device:1,remember:false}
const fail=(p,msg)=>assert.rejects(p,e=>e instanceof AccountError&&e.message===msg)
const guest={role:'guest',tag:''}
const parts=({link,claim})=>({link,claim})
const during=async(t,file=':memory:')=>{
  let now=1700000000000
  let store=accounts(file,()=>now)
  t.after(()=>store?.close())
  function device(){
    const c={cookie:'',tag:''}
    c.req=async(op,body={},keep=true)=>{
      const result=await store.request({op,tag:c.tag,...body},c.cookie)
      if(keep&&result.cookie!==undefined){
        c.cookie=result.cookie
        c.tag=result.body.tag
      }
      return result.body
    }
    return c
  }
  const family=async (email=credentials.email)=>{
    const d=device(),params=signup(email)
    assert.deepEqual(await d.req('register',params),{received:true})
    const admin=await d.req('login',{...credentials,email})
    return {d,player:admin.ships[0].id,admin,params}
  }
  const restart=()=>{store.close();store=accounts(file,()=>now)}
  return {device,family,advance:ms=>now+=ms,restart}
}
test('V045 · canonical names, minimised data and TTL boundaries',()=>{
  assert.equal(address(' M+2@EXAMPLE.Org '),'m+2@example.org')
  for(const s of [true,{},'', '.a@example.org','a@-org.cn','a@x.com@123.org','a..1@x.cn','a@b','a'.repeat(65)+'@x.cn'])assert.equal(address(s),'')
  for(const s of ['','\n','bad name','<kid>','我是一条很长很长的船'])assert.equal(shipName(s),'')
  assert.equal(shipName('  海风7 '),'海风7')
  assert(passwordOK('湖面上远远地漂着一只可爱的小蓝船','no'))
  for(const s of ['hunter2',' '.repeat(15),'a'.repeat(40),'password123456789','12345678901234567890','ab90'.repeat(33)])assert(!passwordOK(s,'no'))
  const s={seen:5000,deadline:5000+ttl('player',false),pid:'p',remember:0}
  assert(!active(s,4999))
  assert(active(s,s.seen+1799999))
  assert(!active(s,s.seen+1800000))
  assert(!active({...s,remember:1},s.deadline))
})
test('V045 · two families, current ship, edit, pause, restore without restoring sessions',async t=>{
  const {device,family}=await during(t)
  const {d,player,admin}=await family()
  const other=await family('another@example.org')
  const sibling=await d.req('add',{name:'May',icon:3})
  const second=sibling.ships[1].id
  assert.equal(admin.email,'family@example.org')
  assert.notEqual(player,other.player)
  await fail(d.req('add',{name:'may',icon:2}),'NAME_USED')
  await fail(d.req('edit',{name:'May',icon:0,player}),'NAME_USED')
  await fail(other.d.req('edit',{name:'狐狸',icon:3,player}),'DENIED')
  await fail(other.d.req('select',{player,...choice}),'DENIED')
  await fail(other.d.req('archive',{player,off:true}),'DENIED')
  const row=(await d.req('edit',{player:second,name:'小鱼',icon:6})).ships[1]
  assert.deepEqual(row,{id:second,name:'小鱼',icon:6,off:false})
  const phone=device()
  await phone.req('login',credentials)
  const old=phone.tag
  const res=await phone.req('select',{player:second,...choice})
  assert.deepEqual(Object.keys(res).sort(),['remember','role','ship','tag','until'])
  assert.deepEqual(res.ship,row)
  await fail(phone.req('logout',{tag:old}),'STALE')
  await fail(phone.req('add',{name:'草',icon:1}),'ADMIN')
  await fail(phone.req('select',{player,...choice}),'ADMIN')
  await fail(other.d.req('revoke',{deviceId:res.tag}),'DENIED')
  assert.equal((await d.req('status')).devices.length,1)
  assert.equal((await d.req('archive',{player:second,off:true})).devices.length,0)
  await fail(d.req('archive',{player,off:true}),'LAST')
  await fail(d.req('select',{player:second,...choice}),'DENIED')
  await d.req('archive',{player:second,off:false})
  assert.deepEqual(await phone.req('status'),guest)
  await fail(phone.req('touch'),'STALE')
  assert.equal((await other.d.req('status')).ships.length,1)
})
test('V045 · admin expires, 30 minute idle, 12 hour hard cap and remembered 30 days',async t=>{
  const {device,family,advance}=await during(t)
  const {d,player}=await family()
  const make=async remember=>{
    const c=device()
    await c.req('login',credentials)
    await c.req('select',{player,...choice,remember})
    return c
  }
  const idle=await make(false),kid=await make(false),mine=await make(true)
  advance(899999)
  await d.req('touch')
  advance(1)
  await fail(d.req('add',{name:'星',icon:5}),'STALE')
  await kid.req('touch')
  advance(900000)
  assert.deepEqual(await idle.req('status'),guest)
  for(let n=0;n<46;n++){await kid.req('touch');advance(900000)}
  assert.deepEqual(await kid.req('status'),guest)
  advance(ttl('player',true)-43200000-1)
  await mine.req('touch')
  advance(1)
  assert.deepEqual(await mine.req('status'),guest)
})
test('V045 · paired device needs its own claim, one use, rejection, cancel and deadline',async t=>{
  const {device,family,advance}=await during(t)
  const {d,player}=await family()
  const phone=device(),pc=device()
  const prep=async()=>parts(await phone.req('pair',choice))
  let q=await prep()
  assert.deepEqual(await phone.req('poll',q),{waiting:true})
  const {link}=q
  const r=await d.req('inspect',{link})
  assert.deepEqual(Object.keys(r).sort(),['device','mark','remember','until'])
  assert((await d.req('approve',{link,player})).devices[0].waiting)
  await fail(d.req('approve',{link,player}),'EXPIRED')
  await fail(pc.req('poll',{link,claim:code()}),'EXPIRED')
  await fail(pc.req('cancel',{link,claim:code()}),'EXPIRED')
  const live=await phone.req('poll',q)
  assert.equal(live.ship.id,player)
  await fail(pc.req('poll',q),'EXPIRED')
  await d.req('revoke',{deviceId:live.tag})
  await fail(d.req('revoke',{deviceId:live.tag}),'STALE_DEVICE')
  await fail(phone.req('touch'),'STALE')
  q=parts(await pc.req('pair',choice))
  await d.req('reject',{link:q.link})
  await fail(pc.req('poll',q),'EXPIRED')
  q=parts(await pc.req('pair',choice))
  await pc.req('cancel',q)
  await fail(d.req('approve',{link:q.link,player}),'EXPIRED')
  q=parts(await pc.req('pair',choice))
  advance(119999)
  await d.req('inspect',{link:q.link})
  advance(1)
  await fail(d.req('approve',{link:q.link,player}),'EXPIRED')
  await fail(pc.req('poll',q),'EXPIRED')
})
test('V045 · five ships, five approved devices including waiting, free a slot',async t=>{
  const {device,family}=await during(t)
  const {d,player}=await family()
  for(let i=1;i<5;i++)await d.req('add',{name:'船'+i,icon:i})
  await fail(d.req('add',{name:'六',icon:6}),'FULL')
  const pairs=[]
  for(let i=0;i<6;i++){
    const kid=device(),q=parts(await kid.req('pair',{...choice,remember:true}))
    pairs.push({kid,q})
    if(i<5)await d.req('approve',{player,link:q.link})
    if(i<3)await kid.req('poll',q)
  }
  const link=pairs[5].q.link
  await fail(d.req('approve',{player,link}),'DEVICES')
  await fail(d.req('select',{...choice,player}),'DEVICES')
  const devices=(await d.req('status')).devices
  assert.equal(devices.length,5)
  for(const row of devices.filter(x=>x.waiting))await d.req('revoke',{deviceId:row.id})
  await fail(pairs[4].kid.req('poll',pairs[4].q),'EXPIRED')
  await d.req('approve',{player,link})
  await pairs[5].kid.req('poll',pairs[5].q)
  assert.equal((await d.req('status')).devices.length,4)
})
test('V045 · recovery is separate, rotated and serialized, all grants expire',async t=>{
  const {device,family}=await during(t)
  const {d,player,params}=await family()
  const kid=device(),backup=device(),{password,email}=credentials
  const ready=parts(await kid.req('pair',choice))
  await d.req('approve',{player,link:ready.link})
  const recovery=code()
  await fail(d.req('rekey',{password:'no',next:recovery}),'CREDENTIAL')
  await d.req('rekey',{password,next:recovery})
  await fail(kid.req('poll',ready),'EXPIRED')
  const fresh={email,recovery,password:'A family at sea once again',next:code()}
  await fail(backup.req('reset',{...fresh,recovery:params.recovery}),'RECOVERY')
  await fail(backup.req('reset',{...fresh,password}),'UNCHANGED')
  await d.req('login',credentials)
  await d.req('select',{...choice,player,remember:true})
  const attempts=await Promise.allSettled([backup.req('reset',fresh),device().req('reset',fresh)])
  assert.equal(attempts.filter(a=>a.status==='fulfilled').length,1)
  assert.deepEqual(await d.req('status'),guest)
  await fail(backup.req('reset',fresh),'RECOVERY')
  await fail(backup.req('login',credentials),'CREDENTIAL')
  await backup.req('login',{device:2,email,password:fresh.password})
  await fail(backup.req('password',{password,replacement:password,next:code()}),'CREDENTIAL')
  await backup.req('password',{password:fresh.password,replacement:password,next:code()})
  await fail(backup.req('reset',{...fresh,recovery:fresh.next}),'RECOVERY')
  await backup.req('login',credentials)
  await fail(d.req('login',credentials),'STALE')
  d.tag=(await d.req('status')).tag
  await d.req('login',credentials)
  await fail(backup.req('logoutAll',{password:'no'}),'CREDENTIAL')
  await backup.req('logoutAll',{password})
  assert.deepEqual(await d.req('status'),guest)
})
test('V045 · simultaneous sign-up, extra fields, missing player, stale tag, failed-login limits',async t=>{
  const {device,advance}=await during(t)
  const a=device(),b=device(),c=device()
  const data=signup()
  const settled=await Promise.all([a.req('register',data),b.req('register',signup('family@example.org'))])
  assert.deepEqual(settled,[{received:true},{received:true}])
  assert.equal(a.cookie+b.cookie,'')
  const owner=a
  const initial=await owner.req('login',credentials)
  await b.req('register',{...signup(),name:'不应替换',password:'Another password that is different'})
  assert.equal(initial.ships.length,1)
  assert.equal(initial.ships[0].name,'晨星')
  assert.deepEqual((await b.req('login',credentials)).ships,initial.ships)
  await fail(owner.req('status',{grade:100}),'INVALID')
  await fail(owner.req('add',{icon:-1,name:'a'}),'NAME')
  await fail(owner.req('edit',{icon:1,name:'a'}),'INVALID')
  await fail(owner.req('select',{device:15,remember:true,player:owner.tag}),'INVALID')
  await fail(owner.req('touch',{tag:''}),'STALE')
  await fail(c.req('reset',{email:credentials.email,password:credentials.password,next:code()}),'INVALID')
  await fail(c.req('register',{...signup('new@example.org'),password:'test'}),'PASSWORD')
  await fail(c.req('login',{...credentials,email:'unknown@example.org'}),'CREDENTIAL')
  advance(300000)
  for(let i=0;i<10;i++)await fail(c.req('login',{...credentials,password:'not the password'}),'CREDENTIAL')
  await fail(c.req('login',credentials),'RATE')
  advance(300000)
  await c.req('login',credentials)
  await c.req('logout')
  assert.deepEqual(await c.req('status'),guest)
})
test('V045 · durable SQLite restart, no raw password, recovery or bearer, no game payload',async t=>{
  const file=join(await mkdtemp(join(tmpdir(),'mist-durable-')),'accounts.sqlite')
  const {family,restart,device}=await during(t,file)
  const {d,params,player}=await family()
  const raw=d.cookie
  const q=await device().req('pair',choice)
  await d.req('select',{...choice,remember:true,player})
  restart()
  const data=await readFile(file)
  for(const str of [raw,d.cookie,params.password,params.recovery,q.link,q.claim,'math_1a_rjb'])assert(!data.includes(str))
  assert.equal((await d.req('status')).ship.id,player)
  const admin=device()
  assert.equal((await admin.req('login',credentials)).ships[0].id,player)
  await admin.req('revoke',{deviceId:d.tag})
  restart()
  assert.deepEqual(await d.req('status'),guest)
})
test('V045 · revoke other manager, stale family snapshot, real password and deletion scope',async t=>{
  const {family,device}=await during(t)
  const {d,admin,player}=await family()
  const other=await family('other@example.org'),pc=device()
  const {password}=credentials
  const logged=await pc.req('login',credentials)
  assert.equal(logged.admins[0].id,d.tag)
  await fail(other.d.req('revoke',{deviceId:pc.tag}),'DENIED')
  await fail(d.req('revoke',{deviceId:d.tag}),'DENIED')
  await d.req('revoke',{deviceId:pc.tag})
  assert.deepEqual(await pc.req('status'),guest)
  const confirm={confirm:true,password,roster:admin.roster}
  await fail(d.req('erase',{...confirm,player}),'DENIED')
  const r=await d.req('add',{name:'小翼',icon:2})
  await fail(d.req('close',confirm),'STALE')
  const extra=r.ships[1].id
  const locked=await d.req('archive',{player:extra,off:true})
  const wipe={...confirm,roster:locked.roster,player:extra}
  await fail(d.req('erase',{...wipe,password:'wrong'}),'CREDENTIAL')
  await fail(d.req('erase',{...wipe,confirm:false}),'INVALID')
  await fail(other.d.req('erase',{...wipe,roster:other.admin.roster}),'DENIED')
  const updated=await d.req('erase',wipe)
  assert.equal(updated.ships.length,1)
  await fail(d.req('erase',wipe),'STALE')
  const kid=device()
  await kid.req('login',credentials)
  await kid.req('select',{player,...choice})
  await fail(kid.req('close',confirm),'ADMIN')
  await fail(d.req('close',{...confirm,password:'wrong'}),'CREDENTIAL')
  await d.req('close',{...confirm,roster:updated.roster})
  assert.deepEqual(await kid.req('status'),guest)
  assert.equal((await other.d.req('status')).ships[0].id,other.player)
  await fail(d.req('login',credentials),'CREDENTIAL')
  assert.notEqual((await family()).player,player)
})
const web=async(t,origin='')=>{
  const {version}=JSON.parse(await readFile(new URL('../package.json',import.meta.url),'utf8'))
  const s=site({html:`<head></head>V${version}<script>abc</script>`,js:'',css:'',file:':memory:',origin})
  s.listen(0,'127.0.0.1')
  await once(s,'listening')
  t.after(()=>s.close())
  const port=s.address().port,base=origin||'http://127.0.0.1:'+port
  return (body,headers={},path='/api/v1/account')=>new Promise((ok,no)=>{
    const r=request({port,host:'127.0.0.1',path,method:'POST',headers:{
      origin:base,host:new URL(base).host,'Content-Type':'application/json','X-Mist-Client':'45',...headers
    }},res=>{
      let content=''
      res.setEncoding('utf8')
      res.on('data',part=>content+=part)
      res.on('end',()=>ok({status:res.statusCode,headers:res.headers,content}))
    })
    r.on('error',no)
    r.end(typeof body==='string'?body:JSON.stringify({tag:'',...body}))
  })
}
test('V045 · only the account API, same origin, 4 KiB, status and cookie scope',async t=>{
  const post=await web(t),s={op:'status'}
  for(const path of ['/api/week','/api/cup','/.runtime/accounts.sqlite'])assert.equal((await post(s,{},path)).status,404)
  for(const h of [{origin:'https://another.example'},{host:'example.org'},{'X-Mist-Client':'00'},{'Content-Type':'text/plain'}])
    assert.equal((await post(s,h)).status,403)
  assert.equal((await post('{')).status,400)
  assert.equal((await post(' '.repeat(4097))).status,413)
  const reg=signup()
  const ack=await post({op:'register',...reg})
  assert.equal(ack.status,200)
  assert(!ack.headers['set-cookie'])
  assert.equal((await post({op:'register',...signup()})).content,ack.content)
  const res=await post({op:'login',...credentials})
  assert.equal(res.status,200)
  assert.equal(res.headers['cache-control'],'no-store')
  const cookie=res.headers['set-cookie'][0]
  assert.match(cookie,/Path=\/; HttpOnly; SameSite=Strict$/)
  const [token]=cookie.split(';')
  const {tag,ships}=JSON.parse(res.content)
  for(const v of [token.split('=')[1],reg.password,reg.recovery])assert(!res.content.includes(v))
  assert.equal((await post({op:'select',player:ships[0].id,...choice},{cookie:token})).status,409)
  const kid=await post({op:'select',player:ships[0].id,...choice,remember:true,tag},{cookie:token})
  assert.match(kid.headers['set-cookie'][0],/Max-Age=2592000/)
  assert.deepEqual(JSON.parse((await post(s,{cookie:token})).content),guest)
  assert(!kid.content.includes('email'))
})
test('V045 · proxy mode rejects absent HTTPS headers and uses Secure host cookie',async t=>{
  const post=await web(t,'https://example.org')
  assert.equal((await post({op:'status'})).status,403)
  const headers={'X-Real-IP':'192.0.2.19','X-Forwarded-Proto':'https'}
  await post({op:'register',...signup()},headers)
  const r=await post({op:'login',...credentials},headers)
  assert.equal(r.status,200)
  assert.match(r.headers['set-cookie'][0],/^__Host-mist=[0-9a-f]{64}; Path=\/; HttpOnly; SameSite=Strict; Secure$/)
})
