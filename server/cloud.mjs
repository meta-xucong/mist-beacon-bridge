import {validId} from '../src/domain/identity.mjs'
import {archive,catalog} from '../src/platform/archive.ts'
import {inspectVoyage,logbook,replay} from '../src/platform/sailing.ts'
import {freshAdventure} from '../src/domain/model.ts'
import {pack} from '../src/platform/save.ts'

const fields={
  list:'',read:'slot rev',history:'slot',receipt:'slot rid',
  branch:'slot base term permit rid',add:'body rid from permit',open:'slot base term take',beat:'slot term',release:'slot term',
  push:'slot base term move rid sum',restore:'slot base term rev rid'
}
const positive=n=>Number.isSafeInteger(n)&&n>0
const lease=60000
// Called inside the identity database's BEGIN IMMEDIATE transaction, with an authenticated player.
export function harborCloud({db,one,all,exec,hash,random,check}){
  db.exec(`
    CREATE TABLE IF NOT EXISTS vault(
      pid TEXT PRIMARY KEY REFERENCES player(id) ON DELETE CASCADE, enabled INTEGER NOT NULL, permit TEXT NOT NULL, focus TEXT);
    CREATE TABLE IF NOT EXISTS sail(
      id TEXT PRIMARY KEY,pid TEXT NOT NULL REFERENCES vault(pid) ON DELETE CASCADE,
      head INTEGER NOT NULL,term INTEGER NOT NULL,holder TEXT,until INTEGER NOT NULL,device INTEGER NOT NULL,
      origin TEXT NOT NULL,deleted INTEGER NOT NULL DEFAULT 0);
    CREATE INDEX IF NOT EXISTS bySailor ON sail(pid,deleted);
    CREATE TABLE IF NOT EXISTS checkpoint(
      slot TEXT NOT NULL REFERENCES sail(id) ON DELETE CASCADE,rev INTEGER NOT NULL,at INTEGER NOT NULL,
      device INTEGER NOT NULL,summary TEXT NOT NULL,body TEXT NOT NULL,pin INTEGER NOT NULL DEFAULT 0,
      PRIMARY KEY(slot,rev));
    CREATE TABLE IF NOT EXISTS slip(
      pid TEXT NOT NULL REFERENCES vault(pid) ON DELETE CASCADE,rid TEXT NOT NULL,
      slot TEXT NOT NULL REFERENCES sail(id) ON DELETE CASCADE,digest TEXT NOT NULL,
      rev INTEGER NOT NULL,term INTEGER NOT NULL,PRIMARY KEY(pid,rid));`)
  const vault=pid=>one('SELECT * FROM vault WHERE pid=?',pid)
  const enabled=pid=>!!vault(pid)?.enabled
  function consent(pid,on){
    if(enabled(pid)===on)return
    exec('INSERT INTO vault VALUES (?,?,?,NULL) ON CONFLICT(pid) DO UPDATE SET enabled=excluded.enabled,permit=excluded.permit',pid,+on,random())
    exec('UPDATE sail SET term=term+1,holder=NULL,until=0 WHERE pid=? AND deleted=0',pid)
  }
  function own(pid,id){
    const row=one('SELECT * FROM sail WHERE id=? AND pid=? AND deleted=0',id,pid)
    check(row,'GONE')
    return row
  }
  function remove(pid,id,base){
    const r=own(pid,id)
    check(base===r.head,'CHANGED')
    exec("UPDATE sail SET deleted=1,origin='',holder=NULL,until=0,term=term+1 WHERE id=?",id)
    exec('DELETE FROM checkpoint WHERE slot=?',id)
    // Retain request receipts as tombstones. No deleted snapshot or score is kept.
    exec('UPDATE vault SET permit=?,focus=CASE WHEN focus=? THEN NULL ELSE focus END WHERE pid=?',random(),id,pid)
  }
  const view=r=>({rev:r.rev,at:r.at,device:r.device,summary:JSON.parse(r.summary)})
  function list(pid,now,holder){
    const rows=all(`SELECT s.id,s.term,s.until,s.holder,s.device AS playingOn,c.rev,c.at,c.device,c.summary FROM sail s
      JOIN checkpoint c ON s.id=c.slot AND s.head=c.rev WHERE s.pid=? AND s.deleted=0 ORDER BY c.at DESC,s.rowid DESC`,pid)
    const v=vault(pid)
    return {focus:v?.focus,permit:v?.permit,slots:rows.map(r=>({...view(r),id:r.id,term:r.term,playingOn:r.playingOn,
      busy:r.holder!==holder&&r.until>now,own:r.holder===holder}))}
  }
  const get=(slot,rev)=>{
    const c=one('SELECT * FROM checkpoint WHERE slot=? AND rev=?',slot,rev)
    check(c,'GONE')
    return c
  }
  function inspect(raw){
    check(typeof raw==='string'&&Buffer.byteLength(raw)<=12582912,'SIZE')
    try{return inspectVoyage(raw)}catch{check(false,'BAD_SAVE')}
  }
  function save(r,g,now,device){
    const body=archive(g)
    const prev=r.head
    if(prev&&JSON.parse(get(r.id,prev).summary).lap!==(g.lap||1))
      exec('UPDATE checkpoint SET pin=1 WHERE slot=? AND rev=?',r.id,prev)
    r.head++
    exec('INSERT INTO checkpoint(slot,rev,at,device,summary,body) VALUES (?,?,?,?,?,?)',r.id,r.head,now,device,JSON.stringify(logbook(g)),body)
    exec('UPDATE sail SET head=?,device=? WHERE id=?',r.head,device,r.id)
    // Keep the live revision, three preceding versions, seven calendar days and the end of each lap.
    const day=n=>Math.floor((n+28800000)/86400000),kept=new Set()
    for(const p of all('SELECT rev,at,pin FROM checkpoint WHERE slot=? ORDER BY rev DESC',r.id)){
      const d=day(p.at)
      if(!p.pin&&p.rev<r.head-3&&(day(now)-d>=7||kept.has(d)))
        exec('DELETE FROM checkpoint WHERE slot=? AND rev=?',r.id,p.rev)
      kept.add(d)
    }
  }
  function handle(b,s,now){
    const {op,slot,base,term,rid}=b,pid=s.pid
    check(Object.hasOwn(fields,op)&&typeof op==='string')
    check(Object.keys(b).sort().join()===('op tag catalog '+fields[op]).trim().split(' ').sort().join())
    check(b.catalog===catalog(),'UPGRADE')
    const v=vault(pid)
    check(v?.enabled,'DISABLED')
    if('slot'in b)check(validId(slot))
    if('rev'in b)check(positive(b.rev))
    if('base'in b)check(positive(base))
    if('term'in b)check(positive(term))
    if('rid'in b)check(validId(rid))
    if(op==='list')return list(pid,now,s.id)
    const receipt=()=>one('SELECT slot,rev,term,digest FROM slip WHERE pid=? AND rid=?',pid,rid)
    if(op==='receipt'){
      own(pid,slot)
      const a=receipt()
      return a&&a.slot===slot?{rev:a.rev,term:a.term}:{}
    }
    let digest
    if(rid){
      const {tag,...payload}=b
      digest=hash(JSON.stringify(payload))
      const prior=receipt()
      if(prior){
        check(prior.digest===digest,'REUSED')
        own(pid,prior.slot)
        return {slot:prior.slot,rev:prior.rev,term:prior.term}
      }
    }
    function record(r){
      exec('INSERT INTO slip VALUES (?,?,?,?,?,?)',pid,rid,r.id,digest,r.head,r.term)
      return {slot:r.id,rev:r.head,term:r.term}
    }
    const focus=id=>exec('UPDATE vault SET focus=? WHERE pid=?',id,pid)
    if(op==='add'){
      check(b.permit===v.permit,'CHANGED')
      if(b.from!==''){check(validId(b.from));own(pid,b.from)}
      const game=inspect(b.body)
      const origin=hash(JSON.stringify({...game,writerEpoch:0}))
      const existing=one('SELECT * FROM sail WHERE pid=? AND origin=? AND deleted=0',pid,origin)
      if(existing&&!b.from){focus(existing.id);return record(existing)}
      check(one('SELECT COUNT(*) n FROM sail WHERE pid=? AND deleted=0',pid).n<5,'CAPACITY')
      const id=random()
      exec('INSERT INTO sail VALUES (?,?,0,1,NULL,0,?,?,0)',id,pid,s.device,origin)
      const r=own(pid,id)
      save(r,game,now,s.device)
      focus(id)
      return record(r)
    }
    const r=own(pid,slot)
    if(op==='history')return {versions:all('SELECT rev,at,device,summary FROM checkpoint WHERE slot=? ORDER BY rev DESC',slot).map(view)}
    if(op==='read'){const p=get(slot,b.rev);return {...view(p),body:p.body}}
    check(term===r.term,'CHANGED')
    if(base!==undefined)check(base===r.head,'CHANGED')
    if(op==='branch'){
      check(b.permit===v.permit&&v.focus===slot,'CHANGED')
      check(!r.holder||r.holder===s.id||r.until<=now,'HELD')
      check(one('SELECT COUNT(*) n FROM sail WHERE pid=? AND deleted=0',pid).n<5,'CAPACITY')
      const day=new Date(now+28800000).toISOString().slice(0,10)
      const game=freshAdventure(inspect(get(slot,r.head).body),day)
      const id=random()
      exec('INSERT INTO sail VALUES (?,?,0,1,NULL,0,?,?,0)',id,pid,s.device,'branch/'+id)
      const next=own(pid,id)
      save(next,game,now,s.device)
      exec('UPDATE vault SET permit=?,focus=? WHERE pid=?',random(),id,pid)
      return record(next)
    }
    if(op==='open'){
      check(typeof b.take==='boolean')
      check(r.holder===s.id||r.until<=now||b.take,'HELD')
      if(r.holder!==s.id)r.term++
      exec('UPDATE sail SET holder=?,term=?,until=?,device=? WHERE id=?',s.id,r.term,now+lease,s.device,slot)
      focus(slot)
      return {slot,rev:r.head,term:r.term,body:get(slot,r.head).body}
    }
    if(op==='restore'){
      check(b.rev<base&&(!r.holder||r.holder===s.id||r.until<=now),'HELD')
      const g=inspect(get(slot,b.rev).body)
      exec('UPDATE sail SET term=term+1,holder=NULL,until=0 WHERE id=?',slot)
      r.term++
      save(r,g,now,s.device)
      focus(slot)
      return record(r)
    }
    check(r.holder===s.id,'CHANGED')
    if(op==='release'){
      exec('UPDATE sail SET until=0 WHERE id=?',slot)
      return {ok:true}
    }
    check(r.until>now&&r.until<=now+lease,'LEASE')
    exec('UPDATE sail SET until=? WHERE id=?',now+lease,slot)
    if(op==='beat')return {rev:r.head,term}
    check(op==='push'&&Number.isSafeInteger(b.sum))
    const g=inspect(get(slot,r.head).body)
    let next
    try{
      next=replay(g,b.move)
      if(pack(next).sum!==b.sum)throw Error('MISMATCH')
    }catch{check(false,'BAD_MOVE')}
    save(r,next,now,s.device)
    return record(r)
  }
  return {enabled,consent,list,remove,handle}
}
