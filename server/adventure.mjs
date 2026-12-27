import {honorRule,combine,total,lasting,calendar,grace,awards,tier} from '../src/domain/achievements.ts'
import {validId} from '../src/domain/identity.mjs'
import {judge} from './adventure-proof.mjs'

const json=JSON.stringify,parse=JSON.parse
const columns=['points','a','b','c','d','e']
const fields={desk:'',board:'kind item page',sync:'batch',wear:'wear',appeal:'event'}
const within=(x,min,max)=>Number.isSafeInteger(x)&&min<=x&&x<=max
const kept=o=>Object.fromEntries(Object.entries(o).filter(([k])=>lasting(k)))
const fresh=()=>({marks:{},active:0})
const mascots=['银浪','星帆','云鲸','青岚','虹羽','琥珀','风铃','萤火']
const day=86400000

// The account service runs each method in the same SQLite write transaction as the session check.
export function adventureService({db,exec,one,all,check,hash,random,clock}){
  const legacy=!!one("SELECT 1 FROM sqlite_master WHERE type='table' AND name='duel_access'")
  if(legacy){
    db.exec("DELETE FROM duel_queue; UPDATE duel_access SET enabled=0,public=0; UPDATE duel_card SET pub=0;")
    exec("UPDATE duel_match SET state='void',ended=? WHERE state IN ('wait','ready','offer','pick','play','confirm')",clock())
  }
  db.exec(`
    CREATE TABLE IF NOT EXISTS honor_access(pid TEXT PRIMARY KEY REFERENCES player(id) ON DELETE CASCADE,
      gen TEXT, visible INTEGER NOT NULL, alias TEXT UNIQUE, wear INTEGER DEFAULT -1, known TEXT DEFAULT '{}');
    CREATE TABLE IF NOT EXISTS honor_period(k INTEGER, start INTEGER, until INTEGER, trial INTEGER,
      closed INTEGER DEFAULT 0, PRIMARY KEY(k,start));
    CREATE TABLE IF NOT EXISTS honor_stamp(pid TEXT REFERENCES player(id) ON DELETE CASCADE,
      gen TEXT, q INTEGER, pass TEXT UNIQUE, PRIMARY KEY(pid,gen,q));
    CREATE TABLE IF NOT EXISTS honor_event(pid TEXT REFERENCES player(id) ON DELETE CASCADE,
      id TEXT, at INTEGER, q INTEGER, m INTEGER, w INTEGER, past INTEGER, proof TEXT, state TEXT, digest TEXT,
      appeal INTEGER, reviewer TEXT, decision TEXT, changed INTEGER, PRIMARY KEY(pid,id));
    CREATE INDEX IF NOT EXISTS honor_inbox ON honor_event(pid,state,at);
    CREATE TABLE IF NOT EXISTS honor_card(pid TEXT REFERENCES player(id) ON DELETE CASCADE,
      k INTEGER, start INTEGER, marks TEXT, points INTEGER,a INTEGER,b INTEGER,c INTEGER,d INTEGER,e INTEGER,
      active INTEGER,pub INTEGER,eligible INTEGER,final TEXT,prize INTEGER DEFAULT 0,PRIMARY KEY(pid,k,start));
    CREATE INDEX IF NOT EXISTS honor_public ON honor_card(k,start,pub,active,points DESC);
    CREATE TABLE IF NOT EXISTS honor_audit(pid TEXT REFERENCES player(id) ON DELETE CASCADE,
      event TEXT, operator TEXT, action TEXT, at INTEGER);
    CREATE TABLE IF NOT EXISTS honor_install(since INTEGER);
  `)
  // Cover only live, positive scores. Visibility is still checked against current permission.
  db.exec('CREATE INDEX IF NOT EXISTS honor_visible ON honor_access(pid,alias) WHERE visible=1')
  for(const col of columns)db.exec(`CREATE INDEX IF NOT EXISTS honor_live_${col}
    ON honor_card(k,start,${col} DESC,pid) WHERE pub=1 AND active=1 AND ${col}>0`)
  if(!one('SELECT since FROM honor_install'))exec('INSERT INTO honor_install VALUES (?)',clock())
  const since=one('SELECT since FROM honor_install').since
  const access=pid=>one('SELECT * FROM honor_access WHERE pid=?',pid)
  const period=(k,start)=>one('SELECT * FROM honor_period WHERE k=? AND start=?',k,start)
  const card=(pid,k,start)=>one('SELECT * FROM honor_card WHERE pid=? AND k=? AND start=?',pid,k,start)
  const certs=pid=>Object.fromEntries(all('SELECT slot FROM fleet_site WHERE pid=? AND caught IS NOT NULL',pid).map(r=>['B'+r.slot,1]))
  const settings=pid=>{
    const a=access(pid)
    return a?.gen?{honors:a.gen,exhibit:!!a.visible}:{}
  }
  function permit(pid,enabled,visible,now){
    check(enabled||!visible)
    tick(now)
    let a=access(pid)
    if(!a){
      if(!enabled)return
      let alias
      let digits=3
      do{
        const code=parseInt(random(4),16)%(10**digits)
        alias=mascots[parseInt(random(1),16)%8]+['号','鲸','舟','岛','星','鱼','鹿','兔'][parseInt(random(1),16)%8]+'·'+String(code).padStart(digits,'0')
        digits=Math.min(8,digits+1)
      }while(one('SELECT 1 FROM honor_access WHERE alias=?',alias))
      exec('INSERT INTO honor_access(pid,visible,alias,known) VALUES(?,0,?,?)',pid,alias,json(certs(pid)))
      a=access(pid)
    }
    exec('UPDATE honor_access SET gen=?,visible=? WHERE pid=?',enabled?a.gen||random():null,+visible,pid)
    if(!enabled){
      exec('DELETE FROM honor_stamp WHERE pid=?',pid)
      exec("DELETE FROM honor_event WHERE pid=? AND state='waiting'",pid)
    }
    // A newly public ship enters live windows only. Never expose a closed private result.
    exec('UPDATE honor_card AS c SET pub=? WHERE pid=? AND (?=0 OR EXISTS (SELECT 1 FROM honor_period p WHERE p.k=c.k AND p.start=c.start AND p.closed=0))',+visible,pid,+visible)
  }
  function settle(p){
    const winners=new Map()
    for(const col of columns){
      const rows=all(`SELECT pid,rank() OVER (ORDER BY ${col} DESC) AS pos FROM honor_card
        WHERE k=? AND start=? AND eligible=1 AND active=1 AND ${col}>0`,p.k,p.start)
      if(p.trial||rows.length<10)continue
      for(const {pid,pos} of rows){
        if(!winners.has(pid))winners.set(pid,{})
        winners.get(pid)[col]=[pos,rows.length]
      }
    }
    exec('UPDATE honor_card SET final=NULL,prize=0 WHERE k=? AND start=?',p.k,p.start)
    for(const [pid,data] of winners){
      const prize=!p.k&&data.points?awards(...data.points):0
      exec('UPDATE honor_card SET final=?,prize=? WHERE pid=? AND k=? AND start=?',json(data),prize,pid,p.k,p.start)
    }
    exec('UPDATE honor_period SET closed=1 WHERE k=? AND start=?',p.k,p.start)
  }
  function tick(now){
    const current=calendar(now)
    current.forEach(({start,until},i)=>exec('INSERT OR IGNORE INTO honor_period(k,start,until,trial) VALUES (?,?,?,?)',i,start,until,+(!i&&start<since)))
    for(const p of all('SELECT * FROM honor_period WHERE closed=0 AND until+CASE WHEN k=0 THEN ? ELSE 0 END<=?',grace,now)){
      exec('UPDATE honor_card SET eligible=pub WHERE k=? AND start=?',p.k,p.start)
      settle(p)
    }
    return current
  }
  function save(pid,k,start,c,visible){
    const {items,points}=total(c.marks)
    exec(`INSERT INTO honor_card(pid,k,start,marks,points,a,b,c,d,e,active,pub) VALUES (?,?,?,?,?,?,?,?,?,?,?,?)
      ON CONFLICT(pid,k,start) DO UPDATE SET marks=excluded.marks,points=excluded.points,
      a=excluded.a,b=excluded.b,c=excluded.c,d=excluded.d,e=excluded.e,active=excluded.active`,
      pid,k,start,json(c.marks),points,...items,c.active,visible)
  }
  function apply(pid,now,rebuild=false){
    const a=access(pid),known=rebuild?certs(pid):parse(a.known),cache=new Map()
    const years=calendar(now)
    const take=(k,start)=>{
      const key=k+'/'+start
      if(!cache.has(key)){
        const prev=card(pid,k,start)
        cache.set(key,{k,start,marks:!rebuild&&prev?parse(prev.marks):k?{}:kept(known),active:!rebuild&&prev?prev.active:0})
      }
      return cache.get(key)
    }
    if(rebuild)for(const row of all('SELECT k,start FROM honor_card WHERE pid=?',pid))take(row.k,row.start)
    let work=all("SELECT rowid,* FROM honor_event WHERE pid=? AND state IN ("+(rebuild?"'waiting','ok','expired'":"'waiting'")+") ORDER BY rowid",pid)
    // A batch may contain dependent milestones in any order. Queue only well-formed missing prerequisites.
    while(work.length){
      const before=work.length,waiting=[]
      for(const e of work){
        const m=judge(parse(e.proof),!!e.past,known)
        if(m===null){waiting.push(e);continue}
        if(!m){
          exec("UPDATE honor_event SET state='invalid',proof=NULL WHERE rowid=?",e.rowid)
          continue
        }
        const gain=Object.fromEntries(Object.entries(m).filter(([k])=>!lasting(k)||!known[k]))
        combine(known,m)
        for(const [k,start] of [e.q,e.m,e.w].entries()){
          if(start===null||k&&e.past)continue
          const p=period(k,start)
          if(!p||p.closed&&!rebuild)continue
          const c=take(k,start)
          combine(c.marks,k?gain:m)
          if(!e.past&&total(gain).points>0)c.active=1
        }
        exec("UPDATE honor_event SET state=? WHERE rowid=?",e.q===null?'expired':'ok',e.rowid)
      }
      if(waiting.length===before)break
      work=waiting
    }
    if(rebuild&&work.length)for(const e of work)exec("UPDATE honor_event SET state='waiting' WHERE rowid=?",e.rowid)
    // Backfilling lifetime facts updates the new season too, without making the ship active.
    combine(take(0,years[0].start).marks,kept(known))
    if(rebuild)for(const c of cache.values())if(!c.k){
      // A later season retains earlier permanent milestones, never later ones.
      for(const v of cache.values())if(!v.k&&v.start<c.start)combine(c.marks,kept(v.marks))
    }
    exec('UPDATE honor_access SET known=? WHERE pid=?',json(known),pid)
    for(const c of cache.values()){
      save(pid,c.k,c.start,c,a.visible)
      const p=period(c.k,c.start)
      if(rebuild&&p.closed)settle(p)
    }
  }
  function receive(pid,batch,now,periods){
    check(Array.isArray(batch)&&within(batch.length,1,32))
    const [q,m,w]=periods,gen=access(pid).gen
    for(const entry of batch){
      check(Array.isArray(entry)&&entry.length===4)
      const [id,pass,past,proof]=entry
      check(validId(id)&&within(past,0,1)&&Array.isArray(proof)&&json(proof).length<12288)
      const digest=hash(json(entry)),old=one('SELECT digest FROM honor_event WHERE pid=? AND id=?',pid,id)
      if(old){check(old.digest===digest,'CONFLICT');continue}
      const stamp=pass===''?q:one('SELECT p.* FROM honor_stamp s JOIN honor_period p ON p.k=0 AND p.start=s.q WHERE s.pid=? AND s.gen=? AND s.pass=?',pid,gen,typeof pass==='string'?pass:'')
      check(stamp&&stamp.start<=q.start,'STALE')
      const live=stamp.start===q.start
      const qs=stamp.closed?null:stamp.start
      exec("INSERT INTO honor_event(pid,id,at,q,m,w,past,proof,state,digest) VALUES(?,?,?,?,?,?,?,?,'waiting',?)",
        pid,id,now,qs,live?m.start:null,live?w.start:null,past,json(proof),digest)
    }
    apply(pid,now)
    check(one("SELECT count(*) n FROM honor_event WHERE pid=? AND state='waiting'",pid).n<=512,'BUSY')
    return batch.map(([id])=>[id,one('SELECT state FROM honor_event WHERE pid=? AND id=?',pid,id).state])
  }
  function showcase(pid){
    const best=one('SELECT max(points) AS peak,max(prize) AS prize FROM honor_card WHERE k=0 AND pid=? AND active=1',pid)
    return {badge:tier(best.peak||0),prize:best.prize||0}
  }
  const canWear=(n,{badge,prize})=>within(n,-1,9)&&(n<6?n<=badge:n<6+prize)
  function board(pid,k,item,page,p){
    check(within(k,0,2)&&within(item,0,5)&&within(page,-1,1000000))
    const col=columns[item],a=access(pid),c=card(pid,k,p.start)
    const where=`FROM honor_card c JOIN honor_access u ON u.pid=c.pid WHERE c.k=? AND c.start=?
      AND c.active=1 AND c.pub=1 AND u.visible=1 AND c.${col}>0`
    // With at most 1000 distinct scores, assemble a score histogram instead of
    // ranking every single player and sorting the full table for each page.
    const groups=all(`SELECT c.${col} AS score,count(*) AS size ${where}
      GROUP BY c.${col} ORDER BY c.${col} DESC`,k,p.start)
    let n=0,above=0
    const ranks=new Map()
    for(const g of groups){
      ranks.set(g.score,{pos:n+1,tie:g.size>1,gap:above?above-g.score:0})
      n+=g.size
      above=g.score
    }
    const self=a.visible&&c?.pub&&c?.active&&c[col]>0
    const data={k,item,n:Math.min(n,10),page,rows:[],trial:!!p.trial,score:c?.[col]??0}
    if(p.trial||n<10)return data
    data.n=n
    const near=page<0&&self
    let start=0
    if(self){
      Object.assign(data,ranks.get(c[col]))
      if(near)start=data.pos-1+one(`SELECT count(*) AS same ${where} AND c.${col}=? AND u.alias<?`,k,p.start,c[col],a.alias).same
    }
    const offset=near?Math.max(0,start-2):Math.max(0,Math.min(page,Math.floor((n-1)/30)))*30
    const limit=near?Math.min(5,start+3):30
    data.page=near?-1:offset/30
    const at=i=>groups.find(g=>ranks.get(g.score).pos+g.size>i+1).score
    const high=at(offset),low=at(Math.min(n-1,offset+limit-1))
    const rows=all(`SELECT u.alias,u.wear,c.a,c.b,c.c,c.d,c.e,c.${col} AS score
      ${where} AND c.${col} BETWEEN ? AND ? ORDER BY score DESC,u.alias LIMIT ? OFFSET ?`,
      k,p.start,low,high,limit,offset+1-ranks.get(high).pos)
    const uAlias=a.alias
    data.rows=rows.map(({alias,wear,score,a,b,c,d,e})=>({pos:ranks.get(score).pos,alias,wear,score,items:[a,b,c,d,e],me:alias===uAlias}))
    return data
  }
  function handle(b,pid,now){
    const {op}=b
    check(typeof op==='string'&&Object.hasOwn(fields,op)&&json(Object.keys(b).sort())===json(('op tag gen rule '+fields[op]).trim().split(' ').sort()))
    check(b.rule===honorRule,'UPGRADE')
    const a=access(pid)
    check(a?.gen&&a.gen===b.gen,'DENIED')
    const windows=tick(now),q=windows[0]
    const ack=op==='sync'?receive(pid,b.batch,now,windows):[]
    if(op==='board'){
      check(within(b.kind,0,2))
      return board(pid,b.kind,b.item,b.page,period(b.kind,windows[b.kind].start))
    }
    if(op==='appeal'){
      check(validId(b.event))
      const row=one('SELECT * FROM honor_event WHERE pid=? AND id=?',pid,b.event)
      check(row&&row.at>now-7*day&&row.proof&&!row.changed,'EXPIRED')
      exec('UPDATE honor_event SET appeal=coalesce(appeal,?) WHERE pid=? AND id=?',now,pid,b.event)
    }
    const unlocked=showcase(pid)
    if(op==='wear'){
      check(canWear(b.wear,unlocked),'LOCKED')
      exec('UPDATE honor_access SET wear=? WHERE pid=?',b.wear,pid)
    }
    const me=access(pid)
    if(!card(pid,0,q.start))save(pid,0,q.start,{...fresh(),marks:kept(parse(me.known))},a.visible)
    exec('INSERT OR IGNORE INTO honor_stamp VALUES (?,?,?,?)',pid,a.gen,q.start,random())
    const pass=one('SELECT pass FROM honor_stamp WHERE pid=? AND gen=? AND q=?',pid,a.gen,q.start).pass
    const archive=all(`SELECT c.k,c.start,c.points,c.final,c.prize,p.closed,p.trial FROM honor_card c
      JOIN honor_period p ON p.k=c.k AND p.start=c.start WHERE pid=? AND c.active=1 AND p.until<=?
      ORDER BY c.start DESC LIMIT 36`,pid,now).map(r=>({...r,final:parse(r.final)}))
    const logs=all(`SELECT id,at,state,appeal,proof FROM honor_event WHERE pid=? AND at>? AND proof IS NOT NULL
      ORDER BY state='waiting' DESC,rowid DESC LIMIT 20`,pid,now-7*day).map(({proof,...e})=>({...e,goal:parse(proof).slice(0,2)}))
    const past={
      week:one('SELECT count(*) n FROM race_prize WHERE pid=?',pid).n,
      fleet:one('SELECT count(*) n FROM fleet_card WHERE pid=?',pid).n,
      old:legacy?all('SELECT start,mask,peak,final FROM duel_card WHERE pid=? AND mask>0',pid):[]
    }
    return {ack,now,pass,alias:a.alias,visible:!!a.visible,archive,logs,past,...unlocked,
      wear:canWear(me.wear,unlocked)?me.wear:-1,
      windows:windows.map((p,k)=>{
        const c=card(pid,k,p.start),m=c?parse(c.marks):{}
        return {...p,...total(m),marks:m,active:!!c?.active,trial:!!period(k,p.start).trial}
      })}
  }
  // Host-only correction. No browser can approve its own score or supply an operator identity.
  function review(pid,id,operator,decision,now){
    check(['keep','void'].includes(decision)&&typeof operator==='string'&&operator.trim().length>=3)
    const row=one('SELECT * FROM honor_event WHERE pid=? AND id=?',pid,id)
    check(row?.proof&&!row.changed,'EXPIRED')
    const by=hash(operator.trim())
    check(row.reviewer!==by&&(!row.decision||row.decision===decision),'DENIED')
    exec('INSERT INTO honor_audit VALUES(?,?,?,?,?)',pid,id,by,decision,now)
    if(!row.reviewer){
      exec('UPDATE honor_event SET reviewer=?,decision=? WHERE pid=? AND id=?',by,decision,pid,id)
      return 'pending'
    }
    exec('UPDATE honor_event SET changed=? WHERE pid=? AND id=?',now,pid,id)
    if(decision==='void'){
      exec("UPDATE honor_event SET state='void' WHERE pid=? AND id=?",pid,id)
      apply(pid,now,true)
      for(const r of all('SELECT pid,wear FROM honor_access WHERE wear>=0'))if(!canWear(r.wear,showcase(r.pid)))
        exec('UPDATE honor_access SET wear=-1 WHERE pid=?',r.pid)
    }
    return decision
  }
  return {tick,settings,permit,handle,review}
}
