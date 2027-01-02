import {adventureService} from './adventure.mjs'
import {referee} from './referee.mjs'
import {harborCloud} from './cloud.mjs'
import {DatabaseSync} from 'node:sqlite'
import {createHash,randomBytes,scrypt,timingSafeEqual} from 'node:crypto'
import {promisify} from 'node:util'
import {address,username,accountId,passwordOK,shipName,portraits,devices,maxShips,maxDevices,validId,validKey,ttl,active,pairLifetime} from '../src/domain/identity.mjs'

const derive=promisify(scrypt)
const random=(n=16)=>randomBytes(n).toString('hex')
const hash=s=>createHash('sha256').update(s).digest('hex')
const same=(a,b)=>timingSafeEqual(Buffer.from(a,'hex'),Buffer.from(b,'hex'))
const secret=async (password,salt)=> (await derive(password,salt,32,{N:32768,r:8,p:3,maxmem:64*1024*1024})).toString('hex')
export class AccountError extends Error{}
function check(ok,msg='INVALID'){if(!ok)throw new AccountError(msg)}
const number=(v,max)=>Number.isInteger(v)&&v>=0&&v<max
const fields={
  status:'',touch:'',logout:'',logoutAll:'password',
  bindName:'username password',signup:'email password recovery device remember',login:'email password device',register:'email password recovery name icon',
  erase:'player password confirm roster',close:'password confirm roster',
  consent:'player enabled',cloudList:'player',removeSlot:'player password slot base confirm',
  racePermit:'player enabled visible roster',
  adventurePermit:'player enabled visible roster',
  fleetPermit:'player enabled month wild roster',
  reset:'email recovery password next',password:'password replacement next',rekey:'password next',
  add:'name icon',edit:'player name icon',archive:'player off',select:'player device remember',revoke:'deviceId',
  pair:'device remember',poll:'link claim',cancel:'link claim',inspect:'link',approve:'link player',reject:'link'
}
function validate(b){
  check(b&&typeof b==='object'&&!Array.isArray(b)&&typeof b.op==='string'&&Object.hasOwn(fields,b.op))
  const expected=('op tag '+fields[b.op]).trim().split(' ').sort()
  check(JSON.stringify(Object.keys(b).sort())===JSON.stringify(expected))
  check(b.tag===''||validId(b.tag))
  if('player'in b)check(validId(b.player))
  if('link'in b)check(validKey(b.link))
  if('claim'in b)check(validKey(b.claim))
  if('deviceId'in b)check(validId(b.deviceId))
  if('username'in b)check(username(b.username),'EMAIL')
  if('email'in b)check((b.op==='register'?address:b.op==='signup'?username:accountId)(b.email),'EMAIL')
  if('password'in b)check(typeof b.password==='string'&&b.password.length>=1&&b.password.length<=256,'CREDENTIAL')
  if('name'in b)check(shipName(b.name)&&number(b.icon,portraits.length),'NAME')
  if('off'in b)check(typeof b.off==='boolean')
  if('device'in b)check(number(b.device,devices.length))
  if('remember'in b)check(typeof b.remember==='boolean')
  if('enabled'in b)check(typeof b.enabled==='boolean')
  if(b.op==='racePermit'||b.op==='adventurePermit')check(typeof b.visible==='boolean'&&validKey(b.roster))
  if(b.op==='fleetPermit')check(typeof b.month==='boolean'&&typeof b.wild==='boolean'&&validKey(b.roster))
  if('slot'in b)check(validId(b.slot)&&Number.isSafeInteger(b.base))
  if('confirm'in b)check(b.confirm===true&&(b.op==='removeSlot'||validKey(b.roster)))
  for(const k of ['recovery','next'])if(k in b)check(validKey(b[k]))
}
const device=r=>({id:r.id,player:r.pid,device:r.device,until:r.remember||!r.pid?r.deadline:Math.min(r.deadline,r.seen+1800000),seen:r.seen,remember:!!r.remember})
const pairing=r=>({device:r.device,remember:!!r.remember,until:r.deadline,mark:r.mark})
const guest={role:'guest',tag:''}

export function accounts(file,clock=Date.now,until){
  const db=new DatabaseSync(file)
  db.exec(`PRAGMA foreign_keys=ON; PRAGMA busy_timeout=3000; PRAGMA journal_mode=WAL;
    CREATE TABLE IF NOT EXISTS family(
      id TEXT PRIMARY KEY, email TEXT NOT NULL UNIQUE, salt TEXT NOT NULL, pw TEXT NOT NULL, recovery TEXT NOT NULL UNIQUE);
    CREATE TABLE IF NOT EXISTS player(
      id TEXT PRIMARY KEY, uid TEXT NOT NULL REFERENCES family(id), name TEXT NOT NULL, icon INTEGER NOT NULL, off INTEGER NOT NULL DEFAULT 0, UNIQUE(uid,name COLLATE NOCASE));
    CREATE TABLE IF NOT EXISTS login_alias(
      uid TEXT PRIMARY KEY REFERENCES family(id) ON DELETE CASCADE, name TEXT NOT NULL UNIQUE);
    CREATE TABLE IF NOT EXISTS session(
      digest TEXT PRIMARY KEY, id TEXT NOT NULL UNIQUE, uid TEXT NOT NULL REFERENCES family(id), pid TEXT REFERENCES player(id),
      device INTEGER NOT NULL, remember INTEGER NOT NULL, seen INTEGER NOT NULL, deadline INTEGER NOT NULL);
    CREATE INDEX IF NOT EXISTS byFamily ON session(uid);
    CREATE TABLE IF NOT EXISTS pending(
      digest TEXT PRIMARY KEY, claim TEXT NOT NULL, id TEXT UNIQUE NOT NULL, pid TEXT REFERENCES player(id),
      device INTEGER NOT NULL, remember INTEGER NOT NULL, deadline INTEGER NOT NULL, mark INTEGER NOT NULL, denied INTEGER NOT NULL DEFAULT 0);
    CREATE INDEX IF NOT EXISTS byPlayer ON player(uid);
    CREATE INDEX IF NOT EXISTS byDevice ON pending(pid);`)
  const one=(q,...args)=>db.prepare(q).get(...args)
  const all=(q,...args)=>db.prepare(q).all(...args)
  const exec=(q,...args)=>db.prepare(q).run(...args)
  const cloud=harborCloud({db,one,all,exec,hash,random,check})
  const racing=referee({db,one,all,exec,hash,random,check,until})
  const scores=adventureService({db,one,all,exec,hash,random,check,clock})
  const ship=r=>({id:r.id,name:r.name,icon:r.icon,off:!!r.off,...scores.settings(r.id),...racing.settings(r.id),...(cloud.enabled(r.id)?{cloud:true}:{})})
  const bySession=token=>validKey(token)?one('SELECT * FROM session WHERE digest=?',hash(token)):undefined
  const family=id=>one('SELECT * FROM family WHERE id=?',id)
  const own=(uid,id)=>{
    const p=one('SELECT * FROM player WHERE uid=? AND id=?',uid,id)
    check(p,'DENIED')
    return p
  }
  const pending=link=>one('SELECT * FROM pending WHERE digest=?',hash(link))
  const ships=uid=>all('SELECT * FROM player WHERE uid=? ORDER BY rowid',uid)
  const roster=uid=>hash(JSON.stringify(ships(uid).map(ship)))
  const clean=now=>{
    exec('DELETE FROM pending WHERE deadline<=?',now)
    exec('DELETE FROM session WHERE deadline<=? OR (pid IS NOT NULL AND remember=0 AND seen<=?)',now,now-1800000)
  }
  function project(s,now){
    if(!s)return guest
    if(s.pid){
      const p=own(s.uid,s.pid)
      check(!p.off,'STALE')
      return {role:'player',tag:s.id,ship:ship(p),remember:!!s.remember,until:s.deadline}
    }
    const waiting=all('SELECT p.* FROM pending p JOIN player a ON a.id=p.pid WHERE a.uid=? AND p.deadline>?',s.uid,now)
    const list=all('SELECT * FROM session WHERE uid=? AND id<>? ORDER BY seen DESC',s.uid,s.id).filter(x=>active(x,now))
    const alias=one('SELECT name FROM login_alias WHERE uid=?',s.uid)
    return {role:'admin',tag:s.id,email:family(s.uid).email,...(alias?{username:alias.name}:{}),ships:ships(s.uid).map(ship),roster:roster(s.uid),
      admins:list.filter(x=>!x.pid).map(device),
      devices:list.filter(x=>x.pid).map(device)
        .concat(waiting.map(r=>({...device(r),waiting:true,seen:now}))),until:s.deadline}
  }
  function removeAll(uid){
    exec('DELETE FROM session WHERE uid=?',uid)
    exec('DELETE FROM pending WHERE pid IN (SELECT id FROM player WHERE uid=?)',uid)
  }
  function uniqueName(uid,b,exclude=''){
    check(!ships(uid).some(p=>p.id!==exclude&&p.name.toLowerCase()===shipName(b.name).toLowerCase()),'NAME_USED')
  }
  function add(uid,b){
    check(ships(uid).length<maxShips,'FULL')
    uniqueName(uid,b)
    exec('INSERT INTO player(id,uid,name,icon) VALUES (?,?,?,?)',random(),uid,shipName(b.name),b.icon)
  }
  function available(uid,pid){
    check(!own(uid,pid).off,'DENIED')
    const a=one('SELECT count(*) n FROM session WHERE pid=?',pid).n
    const w=one('SELECT count(*) n FROM pending WHERE pid=?',pid).n
    check(a+w<maxDevices,'DEVICES')
  }
  function transact(fn){
    db.exec('BEGIN IMMEDIATE')
    try{const result=fn();db.exec('COMMIT');return result}
    catch(err){if(db.isTransaction)db.exec('ROLLBACK');throw err}
  }
  const closeWeeks=()=>transact(()=>{scores.tick(clock());return racing.tick(clock())})
  closeWeeks()
  const buckets=new Map()
  function limit(key,max,ms,now){
    const r=buckets.get(key)
    if(!r||now>=r.end){
      if(buckets.size>=8192)for(const [k,v] of buckets)if(v.end<=now)buckets.delete(k)
      check(buckets.size<8192,'BUSY')
      buckets.set(key,{end:now+ms,count:1})
    }else{check(r.count<max,'RATE');r.count++}
  }
  const dummy=random()
  let count=0
  async function request(b,token='',remote='local'){
    validate(b)
    const {op}=b,start=clock(),email=accountId(b.email),creating=op==='signup'||op==='register'
    limit('ip/'+remote,300,60000,start)
    const first=bySession(token)
    const s=active(first,start)?first:undefined
    if(op==='status')return {body:project(s,start)}
    check((s?.id||'')===b.tag,'STALE')
    if(['signup','register','reset','pair','poll','cancel'].includes(op))check(!s,'STALE')
    if(!['login','signup','register','reset','pair','poll','cancel','logout','touch'].includes(op))check(s&&!s.pid,'ADMIN')
    if(op==='logout'||op==='touch')check(s,'STALE')
    if(op==='pair')limit('pair/'+remote,10,120000,start)
    let account,update
    if('password'in b){
      limit('auth/'+remote,40,60000,start)
      const alias=!creating&&username(email)?one('SELECT uid FROM login_alias WHERE name=?',email):undefined
      const who=alias?family(alias.uid).email:email||family(s.uid).email
      const bucket=(creating?'new/user/':'auth/user/')+hash(who)
      limit(bucket,10,300000,start)
      check(count<4,'BUSY')
      count++
      try{
        if(!creating)account=one('SELECT * FROM family WHERE email=?',who)
        if(!['signup','register','reset'].includes(op)){
          const test=await secret(b.password,account?.salt??dummy)
          check(account&&same(test,account.pw),'CREDENTIAL')
        }
        if(['signup','register','reset','password'].includes(op)){
          const next=op==='password'?b.replacement:b.password
          check(passwordOK(next,who),'PASSWORD')
          const salt=random(),pw=await secret(next,salt)
          if(op==='reset')check(account&&same(hash(b.recovery),account.recovery),'RECOVERY')
          if(account)check(!same(await secret(next,account.salt),account.pw),'UNCHANGED')
          update={salt,pw}
        }
        if(account&&b.next)check(!same(hash(b.next),account.recovery),'INVALID')
        if(!creating)buckets.delete(bucket)
      }finally{count--}
    }
    // All slow work finishes before the transaction. Read permissions and credential version again inside it.
    return transact(()=>{
      const now=clock()
      clean(now)
      const cur=bySession(token)
      check((active(cur,now)?cur.id:'')===b.tag,'STALE')
      if(account){
        const fresh=family(account.id)
        check(fresh?.pw===account.pw&&fresh.recovery===account.recovery,'STALE')
      }
      const uid=s?.uid
      const view=()=>({body:project(s,now)})
      const leave=()=>({body:guest,cookie:'',age:0})
      function issue(owner,pid=null,d=0,remember=false){
        if(s)exec('DELETE FROM session WHERE id=?',s.id)
        const raw=random(32),age=ttl(pid?'player':'admin',remember)
        exec('INSERT INTO session VALUES (?,?,?,?,?,?,?,?)',hash(raw),random(),owner,pid,d,Number(remember),now,now+age)
        return {body:project(bySession(raw),now),cookie:raw,age:remember?age/1000:undefined}
      }
      if(op==='bindName'){
        const name=username(b.username)
        check(address(account.email)&&!one('SELECT id FROM family WHERE email=?',name),'ACCOUNT_USED')
        check(exec('INSERT INTO login_alias VALUES (?,?) ON CONFLICT DO NOTHING',uid,name).changes,'ACCOUNT_USED')
        return view()
      }
      if(op==='signup'){
        check(!one('SELECT uid FROM login_alias WHERE name=?',email),'ACCOUNT_USED')
        const id=random()
        const result=exec('INSERT INTO family VALUES (?,?,?,?,?) ON CONFLICT DO NOTHING',id,email,update.salt,update.pw,hash(b.recovery))
        check(result.changes,'ACCOUNT_USED')
        add(id,{icon:3,name:'晴汐号'})
        const pid=ships(id)[0].id
        cloud.consent(pid,true)
        return issue(id,pid,b.device,b.remember)
      }
      if(op==='register'){
        // Duplicate applications neither grant a session nor rotate the original recovery key.
        const id=random()
        const result=exec('INSERT INTO family VALUES (?,?,?,?,?) ON CONFLICT DO NOTHING',id,email,update.salt,update.pw,hash(b.recovery))
        if(result.changes)add(id,b)
        return {body:{received:true}}
      }
      if(op==='login')return issue(account.id,null,b.device)
      if(['adventurePermit','racePermit','fleetPermit','close','archive','erase'].includes(op))racing.tick(now)
      if(op==='adventurePermit'||op==='racePermit'||op==='fleetPermit'){
        check(b.roster===roster(uid),'STALE')
        const p=own(uid,b.player)
        check(!p.off,'DENIED')
        if(op==='adventurePermit')scores.permit(p.id,b.enabled,b.visible,now)
        else if(op==='fleetPermit')racing.fleetPermit(p.id,b.enabled,b.month,b.wild,now)
        else racing.permit(p.id,b.enabled,b.visible,now)
        return view()
      }
      if(['consent','cloudList','removeSlot'].includes(op)){
        const p=own(uid,b.player)
        if(op==='cloudList')return {body:cloud.list(p.id,now,s.id)}
        if(op==='consent')cloud.consent(p.id,b.enabled)
        else cloud.remove(p.id,b.slot,b.base)
        return view()
      }
      if(op==='erase'||op==='close'){
        check(b.roster===roster(uid),'STALE')
        if(op==='erase'){
          check(own(uid,b.player).off,'DENIED')
          exec('DELETE FROM player WHERE uid=? AND id=?',uid,b.player)
          return view()
        }
        for(const p of ships(uid))scores.permit(p.id,false,false,now)
        removeAll(uid)
        exec('DELETE FROM player WHERE uid=?',uid)
        exec('DELETE FROM family WHERE id=?',uid)
        return leave()
      }
      if(op==='reset'||op==='password'||op==='rekey'){
        exec('UPDATE family SET salt=?, pw=?, recovery=? WHERE id=?',update?.salt??account.salt,update?.pw??account.pw,hash(b.next),account.id)
        removeAll(account.id)
        return leave()
      }
      if(op==='logout'){exec('DELETE FROM session WHERE id=?',s.id);return leave()}
      if(op==='logoutAll'){removeAll(uid);return leave()}
      if(op==='touch'){
        exec('UPDATE session SET seen=? WHERE id=?',now,s.id)
        return view()
      }
      if(op==='add'){add(uid,b);return view()}
      if(op==='edit'){
        own(uid,b.player)
        uniqueName(uid,b,b.player)
        exec('UPDATE player SET name=?,icon=? WHERE id=?',shipName(b.name),b.icon,b.player)
        return view()
      }
      if(op==='archive'){
        const p=own(uid,b.player)
        if(!!p.off===b.off)return view()
        if(b.off)check(ships(uid).filter(q=>!q.off).length>1,'LAST')
        exec('UPDATE player SET off=? WHERE id=?',Number(b.off),p.id)
        if(b.off)racing.permit(p.id,false,false,now)
        if(b.off)racing.fleetPermit(p.id,false,false,false,now)
        if(b.off)scores.permit(p.id,false,false,now)
        exec('DELETE FROM session WHERE pid=?',p.id)
        exec('DELETE FROM pending WHERE pid=?',p.id)
        return view()
      }
      if(op==='select'){
        available(uid,b.player)
        return issue(uid,b.player,b.device,b.remember)
      }
      if(op==='revoke'){
        const row=one('SELECT uid,pid FROM session WHERE id=? UNION ALL SELECT a.uid,p.pid FROM pending p JOIN player a ON p.pid=a.id WHERE p.id=?',b.deviceId,b.deviceId)
        check(row,'STALE_DEVICE')
        check(row.uid===uid&&b.deviceId!==s.id,'DENIED')
        exec('DELETE FROM session WHERE id=?',b.deviceId)
        exec('DELETE FROM pending WHERE id=?',b.deviceId)
        return view()
      }
      if(op==='pair'){
        const link=random(32),claim=random(32)
        exec('INSERT INTO pending(digest,claim,id,device,remember,deadline,mark) VALUES (?,?,?,?,?,?,?)',
          hash(link),hash(claim),random(),b.device,Number(b.remember),now+pairLifetime,randomBytes(1)[0]%36)
        return {body:{link,claim,...pairing(pending(link))}}
      }
      const pair=pending(b.link)
      check(pair&&!pair.denied,'EXPIRED')
      if(op==='poll'||op==='cancel'){
        check(same(pair.claim,hash(b.claim)),'EXPIRED')
        if(op==='poll'&&!pair.pid)return {body:{waiting:true}}
        exec('DELETE FROM pending WHERE digest=?',pair.digest)
        if(op==='cancel')return {body:{cancelled:true}}
        const player=one('SELECT * FROM player WHERE id=?',pair.pid)
        available(player.uid,pair.pid)
        return issue(player.uid,pair.pid,pair.device,!!pair.remember)
      }
      check(!pair.pid,'EXPIRED')
      if(op==='inspect')return {body:pairing(pair)}
      if(op==='reject'){exec('DELETE FROM pending WHERE digest=?',pair.digest);return view()}
      check(op==='approve')
      available(uid,b.player)
      exec('UPDATE pending SET pid=? WHERE digest=?',b.player,pair.digest)
      return view()
    })
  }
  function voyage(b,token='',remote='local'){
    check(b&&typeof b==='object'&&!Array.isArray(b)&&typeof b.op==='string')
    limit('sync/'+remote,900,60000,clock())
    return transact(()=>{
      const now=clock(),s=bySession(token)
      check(active(s,now)&&s.id===b.tag,'STALE')
      check(s.pid&&!own(s.uid,s.pid).off,'DENIED')
      return {body:cloud.handle(b,s,now)}
    })
  }
  function race(b,token='',remote='local'){
    check(b&&typeof b==='object'&&!Array.isArray(b))
    limit('race/'+remote,480,60000,clock())
    return transact(()=>{
      const now=clock(),s=bySession(token)
      check(active(s,now)&&s.id===b.tag,'STALE')
      check(s.pid&&!own(s.uid,s.pid).off,'DENIED')
      return {body:racing.handle(b,s,now)}
    })
  }
  function adventure(b,token='',remote='local'){
    check(b&&typeof b==='object'&&!Array.isArray(b))
    limit('honor/'+remote,480,60000,clock())
    return transact(()=>{
      const now=clock(),s=bySession(token)
      check(active(s,now)&&s.id===b.tag,'STALE')
      check(s.pid&&!own(s.uid,s.pid).off,'DENIED')
      return {body:scores.handle(b,s.pid,now)}
    })
  }
  const reviewEvent=(pid,id,who,verdict)=>transact(()=>scores.review(pid,id,who,verdict,clock()))
  return {request,adventure,reviewEvent,voyage,race,closeWeeks,ready:()=>!!one('SELECT since FROM honor_install'),close:()=>db.close()}
}
