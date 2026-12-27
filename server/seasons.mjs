import {validId} from '../src/domain/identity.mjs'
import {fleetRule,periodAt,validTrip,replayTrip,siteProof,merit,better,prizes} from '../src/domain/starfleet.ts'
import {roundMs,weekMs,compare,difference} from '../src/domain/regatta.ts'

const fields={desk:'',album:'group page',past:'group start',board:'tab start page version',
  start:'kind slot start rid',move:'run step hero lane rid',quit:'run step rid',repair:'run step part rid',
  review:'run reason rid',hide:'group rid',wear:'group start slot rid'}
const num=(v,limit=Number.MAX_SAFE_INTEGER)=>Number.isSafeInteger(v)&&v>=0&&v<=limit
const names=['海星','栀子','知更','暮光','银鲨','金鸥','海豚','风铃','飞燕','浪花','白桦','夜航']
const blank=g=>Array(g?3:4).fill(null)
const groupOf=t=>Number(t>0)
const keyOf=(t,r)=>merit(t,JSON.parse(r.best),r.cert)
const award=r=>prizes(JSON.parse(r.best),r.cert,r.g)
const publicPeriod=p=>({start:p.start,until:p.until,v:p.v,group:p.g,trial:!!p.trial,phase:p.phase})

// Shares the identity transaction, clock high-water mark, session checks and receipt ledger.
export function seasons({db,one,all,exec,random,hash,check}){
  db.exec(`
  CREATE TABLE IF NOT EXISTS fleet_origin(id INTEGER PRIMARY KEY,at INTEGER NOT NULL);
  CREATE TABLE IF NOT EXISTS fleet_period(g INTEGER,start INTEGER,until INTEGER NOT NULL,v INTEGER NOT NULL,
    trial INTEGER NOT NULL,rule TEXT NOT NULL,phase TEXT NOT NULL DEFAULT 'open',PRIMARY KEY(g,start));
  CREATE TABLE IF NOT EXISTS fleet_access(pid TEXT PRIMARY KEY REFERENCES player(id) ON DELETE CASCADE,
    enabled INTEGER NOT NULL,month INTEGER NOT NULL,wild INTEGER NOT NULL);
  CREATE TABLE IF NOT EXISTS fleet_trip(id TEXT PRIMARY KEY,pid TEXT NOT NULL REFERENCES player(id) ON DELETE CASCADE,
    kind INTEGER NOT NULL,slot INTEGER NOT NULL,start INTEGER NOT NULL,v INTEGER NOT NULL,opened INTEGER NOT NULL,
    deadline INTEGER NOT NULL,ended INTEGER,line TEXT NOT NULL DEFAULT '',status TEXT NOT NULL DEFAULT 'live',
    gain INTEGER NOT NULL DEFAULT 0,reason INTEGER,verdict TEXT,rule TEXT NOT NULL);
  CREATE UNIQUE INDEX IF NOT EXISTS one_trip ON fleet_trip(pid) WHERE status='live';
  CREATE INDEX IF NOT EXISTS fleet_results ON fleet_trip(pid,kind,start,ended);
  CREATE TABLE IF NOT EXISTS fleet_move(run TEXT REFERENCES fleet_trip(id) ON DELETE CASCADE,step INTEGER,
    code INTEGER NOT NULL,at INTEGER NOT NULL,PRIMARY KEY(run,step));
  CREATE TABLE IF NOT EXISTS fleet_site(pid TEXT REFERENCES player(id) ON DELETE CASCADE,slot INTEGER,
    run TEXT NOT NULL REFERENCES fleet_trip(id) ON DELETE CASCADE,path TEXT NOT NULL DEFAULT '',caught INTEGER,PRIMARY KEY(pid,slot));
  CREATE TABLE IF NOT EXISTS fleet_part(run TEXT REFERENCES fleet_trip(id) ON DELETE CASCADE,step INTEGER,
    part INTEGER NOT NULL,at INTEGER NOT NULL,PRIMARY KEY(run,step));
  CREATE TABLE IF NOT EXISTS fleet_card(pid TEXT REFERENCES player(id) ON DELETE CASCADE,g INTEGER,start INTEGER,
    alias TEXT NOT NULL,pub INTEGER NOT NULL,best TEXT NOT NULL,cert INTEGER NOT NULL DEFAULT 0,
    final TEXT NOT NULL DEFAULT '{}',PRIMARY KEY(pid,g,start),UNIQUE(g,start,alias),
    FOREIGN KEY(g,start) REFERENCES fleet_period(g,start));
  CREATE INDEX IF NOT EXISTS fleet_ranks ON fleet_card(g,start,pub);
  CREATE TABLE IF NOT EXISTS fleet_fitted(pid TEXT REFERENCES player(id) ON DELETE CASCADE,g INTEGER,start INTEGER,
    slot INTEGER NOT NULL,PRIMARY KEY(pid,g),FOREIGN KEY(pid,g,start) REFERENCES fleet_card(pid,g,start) ON DELETE CASCADE);
  `)
  const access=pid=>one('SELECT * FROM fleet_access WHERE pid=?',pid)
  const period=(g,start)=>one('SELECT * FROM fleet_period WHERE g=? AND start=?',g,start)
  const nowPeriod=(g,now)=>period(g,periodAt(g,now).start)
  const card=(pid,p)=>one('SELECT * FROM fleet_card WHERE pid=? AND g=? AND start=?',pid,p.g,p.start)
  const get=id=>one('SELECT * FROM fleet_trip WHERE id=?',id)
  const active=pid=>one("SELECT * FROM fleet_trip WHERE pid=? AND status='live'",pid)
  const site=(pid,i)=>one('SELECT * FROM fleet_site WHERE pid=? AND slot=?',pid,i)
  const certified=(pid,end)=>all('SELECT slot FROM fleet_site WHERE pid=? AND caught<?',pid,end).reduce((bits,r)=>bits|1<<r.slot,0)
  function ensure(pid,p){
    const old=card(pid,p)
    if(old)return old
    const a=access(pid)
    let alias
    do{
      const key=parseInt(random().slice(0,12),16)
      alias=names[key%names.length]+' '+(1000+Math.floor(key/names.length)%9000)
    }while(one('SELECT 1 FROM fleet_card WHERE g=? AND start=? AND alias=?',p.g,p.start,alias))
    exec('INSERT INTO fleet_card(pid,g,start,alias,pub,best,cert) VALUES (?,?,?,?,?,?,?)',
      pid,p.g,p.start,alias,p.g?a.wild:a.month,JSON.stringify(blank(p.g)),p.g?certified(pid,p.until):0)
    return card(pid,p)
  }
  function settings(pid){
    const a=access(pid)
    return a?.enabled?{fleet:true,month:!!a.month,wild:!!a.wild}:{}
  }
  function permit(pid,enabled,month,wild,now){
    check([enabled,month,wild].every(x=>typeof x==='boolean')&&(enabled||!month&&!wild))
    const a=access(pid)
    if(enabled)check(now>=one('SELECT last FROM race_clock').last,'CLOCK')
    exec('INSERT OR REPLACE INTO fleet_access VALUES (?,?,?,?)',pid,+enabled,+month,+wild)
    if(!enabled)exec("UPDATE fleet_trip SET status='withdrawn',ended=? WHERE pid=? AND status='live'",now,pid)
    for(const [g,next] of [month,wild].entries()){
      if(enabled&&!!(g?a?.wild:a?.month)===next)continue
      exec('UPDATE fleet_card SET pub=0 WHERE pid=? AND g=?',pid,g)
      if(next)exec("UPDATE fleet_card SET pub=1 WHERE pid=? AND g=? AND start=?",pid,g,periodAt(g,now).start)
    }
    if(enabled&&certified(pid,now+1))ensure(pid,nowPeriod(1,now))
  }
  function rows(p,tab){
    if(p.trial||p.phase==='review')return []
    const out=all(`SELECT r.pid,r.alias,r.best,r.cert FROM fleet_card r JOIN player a ON a.id=r.pid
      JOIN fleet_access h ON r.pid=h.pid WHERE r.g=? AND r.start=? AND a.off=0 AND h.enabled=1
      AND r.pub=1 AND CASE r.g WHEN 0 THEN h.month ELSE h.wild END=1 ORDER BY alias`,p.g,p.start)
      .map(r=>({pid:r.pid,alias:r.alias,key:keyOf(tab,r)})).filter(r=>r.key[0])
    if(out.length<10)return []
    out.sort((a,b)=>compare(a.key,b.key))
    for(let i=0,j=0;i<out.length;i=j){
      j=i+1
      while(j<out.length&&!compare(out[i].key,out[j].key))j++
      for(let n=i;n<j;n++){out[n].rank=i+1;out[n].tied=j-i}
    }
    return out
  }
  function board(pid,p,b){
    check(num(b.tab,4)&&(b.page===-1||num(b.page,1000000))&&typeof b.version==='string'&&b.version.length<=64)
    const list=rows(p,b.tab)
    if(!list.length)return {hidden:true,trial:!!p.trial,review:p.phase==='review'}
    const version=hash(JSON.stringify(list)),reset=!!b.version&&b.version!==version
    const i=list.findIndex(r=>r.pid===pid),mine=list[i],pages=Math.ceil(list.length/30)
    const page=(reset||b.page===-1)&&mine?-1:reset?0:Math.max(0,Math.min(b.page,pages-1))
    const slice=page<0?list.slice(Math.max(i-2,0),i+3):list.slice(page*30,page*30+30)
    const view=({pid:id,...row})=>({...row,me:id===pid})
    return {page,pages,version,reset,rows:slice.map(view),me:mine?view(mine):null,
      gap:mine?.rank>1?difference(mine.key,list[mine.rank-2].key):null}
  }
  function show(r){
    if(!r)return null
    const {id,kind,slot,start,v,line,status,deadline,ended,gain,verdict}=r
    const t=replayTrip(kind,slot,v,line)
    if(!t)return null
    return {id,kind,slot,start,v,line,status,deadline,ended,gain:!!gain,verdict,stars:t.stars,steps:t.steps,moment:t.moment}
  }
  const summary=(id,t)=>({id,stars:t.stars,steps:t.steps})
  function improve(c,r,t){
    const best=JSON.parse(c.best)
    if(!better(t,best[r.slot]))return
    best[r.slot]=summary(r.id,t)
    exec('UPDATE fleet_card SET best=? WHERE pid=? AND g=? AND start=?',JSON.stringify(best),c.pid,c.g,c.start)
    exec('UPDATE fleet_trip SET gain=1 WHERE id=?',r.id)
  }
  function status(t){
    return !t.b.end?'live':t.qualified?'won':t.b.won?'missed':'lost'
  }
  function auditTrip(r){
    const log=all('SELECT * FROM fleet_move WHERE run=? ORDER BY step',r.id)
    if(!log.length||r.rule!==fleetRule||log.some((a,i)=>a.step!==i||!num(a.code,8)||a.at<r.opened||
      a.at>=r.deadline||i&&a.at<log[i-1].at)||log.at(-1).at!==r.ended)return
    const line=log.map(a=>a.code).join(''),t=replayTrip(r.kind,r.slot,r.v,line)
    if(!t?.b.end)return
    if(line!==r.line||status(t)!==r.status)
      exec("UPDATE fleet_trip SET line=?,status=?,verdict='fixed' WHERE id=?",line,status(t),r.id)
    return t
  }
  function proof(s){
    const r=get(s.run)
    if(!r||r.pid!==s.pid||r.kind!==1||r.slot!==s.slot||!auditTrip(r)?.qualified)return false
    const actions=all('SELECT * FROM fleet_part WHERE run=? ORDER BY step',s.run)
    if(actions.some((a,i)=>a.step!==i||!num(a.part,3)||a.at<r.ended||i&&a.at<actions[i-1].at))return false
    const path=actions.map(a=>a.part===3?'*':a.part).join('')
    return path===s.path&&siteProof(s.slot,path)?.caught===(s.caught!=null)&&(!s.caught||s.caught===actions.at(-1)?.at)
  }
  function verify(c,p){
    if(p.rule!==fleetRule)return false
    const best=blank(p.g)
    if(p.g)for(const s of all('SELECT * FROM fleet_site WHERE pid=? AND caught<?',c.pid,p.until))if(!proof(s))return false
    for(const r of all(`SELECT * FROM fleet_trip WHERE pid=? AND kind=? AND start=? AND status IN ('won','missed','lost')
      ORDER BY ended,rowid`,c.pid,p.g*2,p.start)){
      if(r.v!==p.v||r.opened<p.start||r.ended>=p.until)return false
      if(p.g){
        const s=site(c.pid,r.slot)
        if(!s?.caught||s.caught>r.opened)return false
      }
      const t=auditTrip(r)
      if(!t)return false
      if(t.qualified&&better(t,best[r.slot]))best[r.slot]=summary(r.id,t)
    }
    const cert=p.g?certified(c.pid,p.until):0,body=JSON.stringify(best)
    if(body!==c.best||c.cert!==cert){
      exec('UPDATE fleet_card SET best=?,cert=? WHERE pid=? AND g=? AND start=?',body,cert,c.pid,p.g,p.start)
      return 'fixed'
    }
    return 'ok'
  }
  function settle(p,now){
    const cards=all('SELECT * FROM fleet_card WHERE g=? AND start=?',p.g,p.start)
    const arrivals=p.g?all("SELECT * FROM fleet_trip WHERE kind=1 AND verdict='pending'"):[]
    const ok=arrivals.every(r=>auditTrip(r)&&(!site(r.pid,r.slot)||proof(site(r.pid,r.slot))))&&cards.every(c=>verify(c,p))
    const phase=!ok?'review':p.until<=now?'closed':'open'
    exec('UPDATE fleet_period SET phase=? WHERE g=? AND start=?',phase,p.g,p.start)
    if(!ok)return
    exec("UPDATE fleet_trip SET verdict='ok' WHERE kind=? AND start=? AND verdict='pending'",p.g*2,p.start)
    for(const r of arrivals)exec("UPDATE fleet_trip SET verdict='ok' WHERE id=? AND verdict='pending'",r.id)
    if(phase!=='closed')return
    const final=new Map()
    for(const tab of p.g?[1,2,3,4]:[0])for(const row of rows({...p,phase},tab)){
      if(!final.has(row.pid))final.set(row.pid,{})
      final.get(row.pid)[tab]=row.rank
    }
    for(const [pid,h] of final)exec('UPDATE fleet_card SET final=? WHERE pid=? AND g=? AND start=?',JSON.stringify(h),pid,p.g,p.start)
  }
  function tick(now){
    exec('INSERT OR IGNORE INTO fleet_origin VALUES (1,?)',now)
    const origin=one('SELECT at FROM fleet_origin').at
    exec("UPDATE fleet_trip SET status='timeout',ended=deadline WHERE status='live' AND deadline<=?",now)
    for(const p of all("SELECT * FROM fleet_period WHERE (phase='open' AND until<=?) OR phase='review'",now))settle(p,now)
    for(const g of [0,1]){
      const {start,until,index}=periodAt(g,now)
      if(period(g,start))continue
      exec('INSERT INTO fleet_period(g,start,until,v,trial,rule) VALUES (?,?,?,?,?,?)',
        g,start,until,(index-periodAt(g,origin).index)%4,+(origin>start),fleetRule)
      if(g)for(const r of all('SELECT DISTINCT s.pid FROM fleet_site s JOIN fleet_access a ON a.pid=s.pid WHERE s.caught IS NOT NULL AND a.enabled=1'))
        ensure(r.pid,{g,start,until})
    }
  }
  const weekly=pid=>one("SELECT id FROM race_run WHERE pid=? AND status='live'",pid)
  function current(pid,p,now,detail=true){
    const c=card(pid,p),a=access(pid),best=c?JSON.parse(c.best):blank(p.g),cert=c?.cert||0
    const dto={...publicPeriod(p),cert,final:JSON.parse(c?.final||'{}'),public:c?!!c.pub:!!(p.g?a.wild:a.month),
      best:detail?best.map(x=>x&&show(get(x.id))):best,award:prizes(best,cert,p.g),
      canStart:p.phase==='open'&&now<p.until-roundMs}
    if(detail)dto.latest=show(one(`SELECT * FROM fleet_trip WHERE pid=? AND kind=? AND start=? AND status IN ('won','lost','missed')
      ORDER BY ended DESC,rowid DESC LIMIT 1`,pid,p.g*2,p.start))
    if(dto.latest?.gain){
      dto.previous=show(one(`SELECT * FROM fleet_trip WHERE pid=? AND kind=? AND start=? AND slot=?
        AND gain=1 AND status='won' AND id<>? ORDER BY ended DESC,rowid DESC LIMIT 1`,
        pid,p.g*2,p.start,dto.latest.slot,dto.latest.id))
    }
    return dto
  }
  function outfit(pid){
    return all('SELECT * FROM fleet_fitted WHERE pid=?',pid).flatMap(f=>{
      const p=period(f.g,f.start),a=award(card(pid,p))
      if(p.phase==='review'||!a.mask||f.g&&!(a.mask&1<<f.slot))return []
      return [{group:f.g,start:p.start,slot:f.slot,trial:!!p.trial,...a}]
    })
  }
  function desk(pid,now){
    const periods=[nowPeriod(0,now),nowPeriod(1,now)],a=access(pid)
    check(periods.every(p=>p.rule===fleetRule),'UPGRADE')
    if(!a?.enabled)return {allowed:false,now,periods:periods.map(p=>({...publicPeriod(p),best:blank(p.g),cert:0}))}
    const sites=[0,1,2].map(slot=>{
      const r=site(pid,slot)
      return r?{slot,run:r.run,path:r.path,caught:r.caught,arrival:show(get(r.run))}:null
    })
    return {allowed:true,now,month:!!a.month,wild:!!a.wild,sites,active:show(active(pid)),weekly:!!weekly(pid),
      arrival:show(one("SELECT * FROM fleet_trip WHERE pid=? AND kind=1 AND status IN ('lost','won') ORDER BY ended DESC,rowid DESC LIMIT 1",pid)),
      periods:periods.map(p=>current(pid,p,now)),fitted:outfit(pid)}
  }
  function read(pid,b,now){
    if(b.op==='album'){
      check(num(b.group,1)&&num(b.page,1000000))
      const ps=all(`SELECT p.* FROM fleet_period p JOIN fleet_card c ON p.g=c.g AND p.start=c.start
        WHERE c.pid=? AND c.g=? ORDER BY p.start DESC LIMIT 9 OFFSET ?`,pid,b.group,8*b.page)
      return {items:ps.slice(0,8).map(p=>current(pid,p,now,false)),more:ps.length>8}
    }
    const g=b.op==='board'?groupOf(b.tab):b.group
    check(num(g,1)&&num(b.start))
    const p=period(g,b.start)
    check(p&&p.start<=now,'PERIOD')
    return b.op==='board'?board(pid,p,b):current(pid,p,now)
  }
  function mutate(pid,b,now){
    const {op,kind,slot,group,start}=b
    if(op==='hide'){
      check(num(group,1))
      const a=access(pid)
      permit(pid,true,!group?false:!!a.month,group?false:!!a.wild,now)
      return null
    }
    if(op==='wear'){
      check(num(group,1)&&num(start)&&num(slot,group?2:0))
      if(!start){exec('DELETE FROM fleet_fitted WHERE pid=? AND g=?',pid,group);return null}
      const p=period(group,start),r=p&&card(pid,p)
      check(r&&p.phase!=='review'&&award(r).mask&&(!group||award(r).mask&1<<slot),'NO_PRIZE')
      exec('INSERT OR REPLACE INTO fleet_fitted VALUES (?,?,?,?)',pid,group,start,slot)
      return null
    }
    if(op==='start'){
      check(validTrip(kind,slot,0)&&num(start))
      check(!active(pid)&&!weekly(pid),'IN_PLAY')
      const p=nowPeriod(groupOf(kind),now)
      if(kind===1)check(start===0&&!site(pid,slot),'SITE')
      else{
        check(start===p.start&&p.phase==='open'&&now<p.until-roundMs,'PERIOD')
        if(kind===2)check(site(pid,slot)?.caught,'SITE')
        ensure(pid,p)
      }
      const id=random()
      exec('INSERT INTO fleet_trip(id,pid,kind,slot,start,v,opened,deadline,rule) VALUES (?,?,?,?,?,?,?,?,?)',
        id,pid,kind,slot,start,kind===1?0:p.v,now,now+roundMs,fleetRule)
      return id
    }
    check(validId(b.run))
    const r=get(b.run)
    check(r&&r.pid===pid&&r.rule===fleetRule,'NO_RUN')
    const p=r.kind===1?nowPeriod(1,now):period(groupOf(r.kind),r.start)
    if(op==='review'){
      check(num(b.reason,2)&&['won','lost','missed'].includes(r.status)&&now-r.ended<weekMs,'PERIOD')
      if(r.reason==null){
        const state=r.kind===1?(auditTrip(r)&&(!site(pid,r.slot)||proof(site(pid,r.slot)))?'ok':false):verify(card(pid,p),p)
        const verdict=state?(get(r.id).verdict==='fixed'?'fixed':state):'pending'
        exec('UPDATE fleet_trip SET reason=?,verdict=? WHERE id=?',b.reason,verdict,r.id)
        if(!state)exec("UPDATE fleet_period SET phase='review' WHERE g=? AND start=?",p.g,p.start)
      }
      return r.id
    }
    if(op==='repair'){
      const s=site(pid,r.slot)
      check(r.kind===1&&s?.run===r.id&&r.status==='won'&&s.caught==null&&s.path.length===b.step&&num(b.part,3),'SITE')
      const path=s.path+(b.part===3?'*':b.part),next=siteProof(r.slot,path)
      check(next&&p.phase==='open'&&proof(s),'SITE')
      exec('INSERT INTO fleet_part VALUES (?,?,?,?)',r.id,b.step,b.part,now)
      exec('UPDATE fleet_site SET path=?,caught=? WHERE run=?',path,next.caught?now:null,r.id)
      if(next.caught){
        ensure(pid,p)
        exec('UPDATE fleet_card SET cert=? WHERE pid=? AND g=1 AND start=?',certified(pid,p.until),pid,p.start)
      }
      return r.id
    }
    check(r.deadline>now,'PERIOD')
    check(r.status==='live'&&b.step===r.line.length,'STEP')
    if(op==='quit'){
      exec("UPDATE fleet_trip SET status='quit',ended=? WHERE id=?",now,r.id)
      return r.id
    }
    check(r.kind===1||p.phase==='open'&&p.until>now,'PERIOD')
    check(op==='move'&&num(b.hero,2)&&num(b.lane,2))
    const code=b.hero*3+b.lane,line=r.line+code,t=replayTrip(r.kind,r.slot,r.v,line)
    check(t,'TARGET')
    exec('INSERT INTO fleet_move VALUES (?,?,?,?)',r.id,b.step,code,now)
    exec('UPDATE fleet_trip SET line=?,status=?,ended=? WHERE id=?',line,status(t),t.b.end?now:null,r.id)
    if(t.qualified){
      if(r.kind===1)exec('INSERT INTO fleet_site(pid,slot,run) VALUES (?,?,?)',pid,r.slot,r.id)
      else improve(card(pid,p),r,t)
    }
    return r.id
  }
  function handle(b,pid,now){
    check(typeof b.op==='string'&&Object.hasOwn(fields,b.op))
    const keys=('op tag rule '+fields[b.op]).trim().split(' ').sort()
    check(JSON.stringify(keys)===JSON.stringify(Object.keys(b).sort()))
    if(b.op==='desk')return desk(pid,now)
    check(access(pid)?.enabled,'FLEET_OFF')
    if(!('rid' in b))return read(pid,b,now)
    check(validId(b.rid))
    const digest=hash(JSON.stringify(keys.filter(k=>k!=='tag').map(k=>b[k])))
    const rec=one('SELECT * FROM race_receipt WHERE pid=? AND rid=?',pid,b.rid)
    if(rec)check(rec.digest===digest,'REUSED')
    const run=rec?rec.run:mutate(pid,b,now)
    if(!rec)exec('INSERT INTO race_receipt VALUES (?,?,?,?,?)',pid,b.rid,digest,run,now)
    return {...desk(pid,now),ack:{rid:b.rid,repeated:!!rec,run:run&&show(get(run))}}
  }
  return {tick,active,handle,settings,permit}
}
