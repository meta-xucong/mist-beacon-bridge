import {randomInt} from 'node:crypto'
import {validId,validKey} from '../src/domain/identity.mjs'
import {periodAt} from '../src/domain/starfleet.ts'
import {trace} from '../src/domain/regatta.ts'
import {ladderRule,band,day,dayOf,training,draftPool,assemble,verdict,earnedBadges,qualified,assess,turningPoint} from '../src/domain/ladder.ts'

const fields={
  desk:'',board:'season page version',history:'page',report:'run',
  train:'line rid',join:'season rid',leave:'run rid',ready:'run rid',pick:'run choice rid',
  move:'run step aim rid',quit:'run step rid',hide:'rid',wear:'season level rid',appeal:'run reason rid'
}
const number=(v,max=Number.MAX_SAFE_INTEGER)=>Number.isSafeInteger(v)&&v>=0&&v<=max
const alias=['翠鸟','小舟','白帆','极光','流星','弯月','潮音','晨曦']
const pairValues=(m,players)=>players.map(s=>s.finish==='done'?assess(m.map,m.weapon,s.line):null)
const extract=r=>({...r,map:JSON.parse(r.map),draft:JSON.parse(r.draft)})
const empty={points:1000,games:0,peers:0,peak:1000,mask:0,final:null}
const readyMs=20000,chooseMs=30000,playMs=300000,windowMs=360000

// The caller holds the same BEGIN IMMEDIATE transaction used by the solo referee.
export function ladder({db,one,all,exec,hash,random,check,until=()=>Infinity}){
  db.exec(`
    CREATE TABLE IF NOT EXISTS duel_access(
      pid TEXT PRIMARY KEY REFERENCES player(id) ON DELETE CASCADE,token TEXT NOT NULL UNIQUE,
      enabled INTEGER DEFAULT 0,public INTEGER DEFAULT 0,trained INTEGER DEFAULT 0,miss INTEGER DEFAULT 0,
      cooldown INTEGER DEFAULT 0,worn INTEGER,frame INTEGER);
    CREATE TABLE IF NOT EXISTS duel_period(start INTEGER PRIMARY KEY,until INTEGER,trial INTEGER,state TEXT);
    CREATE TABLE IF NOT EXISTS duel_card(
      pid TEXT REFERENCES player(id) ON DELETE CASCADE,start INTEGER REFERENCES duel_period(start),
      alias TEXT NOT NULL,pub INTEGER NOT NULL,points INTEGER DEFAULT 1000,games INTEGER DEFAULT 0,
      peers INTEGER DEFAULT 0,peak INTEGER DEFAULT 1000,mask INTEGER DEFAULT 0,final INTEGER,
      PRIMARY KEY(pid,start), UNIQUE(start,alias));
    CREATE TABLE IF NOT EXISTS duel_snapshot(
      pid TEXT REFERENCES player(id) ON DELETE CASCADE,start INTEGER,PRIMARY KEY(pid,start));
    CREATE TABLE IF NOT EXISTS duel_queue(
      pid TEXT PRIMARY KEY REFERENCES player(id) ON DELETE CASCADE,id TEXT UNIQUE,start INTEGER,
      entered INTEGER,seen INTEGER,session TEXT);
    CREATE TABLE IF NOT EXISTS duel_match(
      id TEXT PRIMARY KEY,start INTEGER,state TEXT,boss INTEGER,weapon INTEGER,draft TEXT,seed INTEGER,
      map TEXT,deadline INTEGER,locked INTEGER,ended INTEGER,reason INTEGER,counts INTEGER DEFAULT 0,
      rule TEXT,trial INTEGER,judge TEXT,decision TEXT,review TEXT);
    CREATE INDEX IF NOT EXISTS duel_due ON duel_match(state,deadline);
    CREATE TABLE IF NOT EXISTS duel_seat(
      run TEXT REFERENCES duel_match(id),side INTEGER,pid TEXT REFERENCES player(id) ON DELETE SET NULL,
      marker TEXT,ready INTEGER DEFAULT 0,choice INTEGER,base INTEGER,finish TEXT,line TEXT DEFAULT '',
      delta INTEGER,reverse INTEGER DEFAULT 0,appeal INTEGER, PRIMARY KEY(run,side), UNIQUE(run,pid));
    CREATE INDEX IF NOT EXISTS duel_player ON duel_seat(pid,run);
    CREATE TABLE IF NOT EXISTS duel_action(
      run TEXT,side INTEGER,step INTEGER,aim INTEGER,at INTEGER,PRIMARY KEY(run,side,step),
      FOREIGN KEY(run,side) REFERENCES duel_seat(run,side));
  `)
  const access=pid=>one('SELECT * FROM duel_access WHERE pid=?',pid)
  const period=start=>one('SELECT * FROM duel_period WHERE start=?',start)
  const record=(pid,start)=>one('SELECT * FROM duel_card WHERE pid=? AND start=?',pid,start)
  const get=id=>one('SELECT * FROM duel_match WHERE id=?',id)
  const seats=id=>all('SELECT * FROM duel_seat WHERE run=? ORDER BY side',id)
  const q=pid=>one('SELECT * FROM duel_queue WHERE pid=?',pid)
  const current=pid=>one(`SELECT m.* FROM duel_match m JOIN duel_seat s ON m.id=s.run
    WHERE s.pid=? AND m.state IN ('ready','pick','play')`,pid)
  const active=pid=>!!(q(pid)||current(pid))
  const other=pid=>one("SELECT id FROM race_run WHERE pid=? AND status='live' UNION ALL SELECT id FROM fleet_trip WHERE pid=? AND status='live'",pid,pid)
  function entry(pid,start){
    if(record(pid,start))return
    let name
    do{name=alias[randomInt(alias.length)]+' '+randomInt(1000,10000)}
    while(one('SELECT 1 FROM duel_card WHERE alias=? AND start=?',name,start))
    exec('INSERT INTO duel_card(pid,start,alias,pub) VALUES (?,?,?,?)',pid,start,name,access(pid).public)
  }
  function settings(pid){
    const a=access(pid)
    return a?.enabled?{ladder:true,...(a.public?{ranked:true}:{})}:{}
  }
  function publish(pid,visible,now){
    exec('UPDATE duel_access SET public=? WHERE pid=?',+visible,pid)
    if(!visible)exec('UPDATE duel_card SET pub=0 WHERE pid=?',pid)
    else exec('UPDATE duel_card SET pub=1 WHERE pid=? AND start=?',pid,periodAt(1,now).start)
  }
  function permit(pid,enabled,visible,now){
    check(enabled||!visible)
    if(!enabled)leave(pid,now)
    exec(`INSERT INTO duel_access(pid,token,enabled) VALUES (?,?,?)
      ON CONFLICT(pid) DO UPDATE SET enabled=excluded.enabled`,pid,random(),+enabled)
    publish(pid,visible,now)
  }
  function used(pid,now){
    return one(`SELECT count(*) AS n FROM duel_match m JOIN duel_seat s ON s.run=m.id
      WHERE s.pid=? AND m.locked>=? AND m.state NOT IN ('void','cancel')`,pid,dayOf(now)*day-28800000).n
  }
  function status(pid,p,now){
    const a=access(pid),limit=used(pid,now)
    return {left:Math.max(0,6-limit),cool:a?.cooldown||0,stop:p.state!=='open'||Math.min(until(pid,now),p.until)-now<windowMs}
  }
  function eligible(pid,p,now){
    const a=access(pid),x=status(pid,p,now)
    return a?.enabled&&a.trained&&x.left&&x.cool<=now&&!x.stop&&!other(pid)
  }
  function allowedPair(a,b,now){
    if(a.uid===b.uid||Math.abs(a.points-b.points)>Math.min(band(now-a.entered),band(now-b.entered)))return false
    const x=one(`SELECT COUNT(*) AS n, MAX(m.locked) AS last FROM duel_match m
      JOIN duel_seat a ON m.id=a.run JOIN duel_seat b ON b.run=m.id
      WHERE a.pid=? AND b.pid=? AND m.locked>? AND m.state NOT IN ('void','cancel')`,a.pid,b.pid,now-7*day)
    return x.n<2&&(!x.n||x.last<=now-day)
  }
  function match(p,now){
    const waiting=all(`SELECT q.*,a.uid,c.points,t.token FROM duel_queue q JOIN player a ON a.id=q.pid
      JOIN duel_card c ON c.pid=q.pid AND c.start=q.start JOIN duel_access t ON t.pid=q.pid
      JOIN session s ON s.id=q.session AND s.pid=q.pid AND s.deadline>?
      WHERE q.start=? AND q.seen>? AND a.off=0 ORDER BY q.entered,q.rowid`,now,p.start,now-7000)
    const available=waiting.map(v=>({...v,points:Math.max(0,v.points)})).filter(v=>eligible(v.pid,p,now))
    while(available.length>1){
      const a=available.shift()
      const options=available.filter(b=>allowedPair(a,b,now)).sort((x,y)=>x.entered-y.entered||Math.abs(a.points-x.points)-Math.abs(a.points-y.points))
      if(!options.length)continue
      const b=options[0]
      available.splice(available.indexOf(b),1)
      const boss=randomInt(2),weapon=randomInt(2),pool=draftPool(boss,weapon),id=random()
      const recent=[a,b].flatMap(v=>all(`SELECT m.seed FROM duel_match m JOIN duel_seat s ON s.run=m.id
        WHERE s.pid=? AND m.locked IS NOT NULL ORDER BY m.locked DESC LIMIT 3`,v.pid).map(r=>r.seed))
      let index=randomInt(pool.length)
      while(recent.includes(4*index+2*boss+weapon))index=(index+1)%pool.length
      const picks=pool[index].map(x=>({cards:randomInt(2)?x:[x[1],x[0]],fallback:randomInt(2)}))
      exec(`INSERT INTO duel_match(id,start,state,boss,weapon,draft,seed,deadline,rule,trial)
        VALUES (?,?,'ready',?,?,?,?,?,?,?)`,id,p.start,boss,weapon,JSON.stringify(picks),4*index+2*boss+weapon,now+readyMs,ladderRule,p.trial)
      const order=randomInt(2)?[a,b]:[b,a]
      order.forEach((v,i)=>{
        exec('DELETE FROM duel_queue WHERE pid=?',v.pid)
        exec('INSERT INTO duel_seat(run,side,pid,marker) VALUES (?,?,?,?)',id,i,v.pid,v.token)
      })
    }
  }
  function lock(m,p,now){
    const ss=seats(m.id)
    if(!ss.every(s=>s.ready))return
    if(!ss.every(s=>eligible(s.pid,p,now)))return cancel(m,now)
    for(const s of ss)exec('UPDATE duel_seat SET base=? WHERE run=? AND side=?',Math.max(0,record(s.pid,p.start).points),m.id,s.side)
    exec("UPDATE duel_match SET locked=?,deadline=?,state='pick' WHERE id=?",now,now+chooseMs,m.id)
  }
  function reveal(m,now,expired=false){
    const ss=seats(m.id),set=JSON.parse(m.draft)
    if(!expired&&ss.some(s=>s.choice==null))return
    const halves=ss.map((s,i)=>{
      const n=s.choice??set[i].fallback
      exec('UPDATE duel_seat SET choice=? WHERE run=? AND side=?',n,m.id,i)
      return set[i].cards[n]
    })
    exec("UPDATE duel_match SET state='play',map=?,deadline=? WHERE id=?",JSON.stringify(assemble(...halves)),(expired?m.deadline:now)+playMs,m.id)
  }
  function cancel(m,now){
    exec("UPDATE duel_match SET state='cancel',ended=? WHERE id=?",now,m.id)
  }
  function leave(pid,now){
    exec('DELETE FROM duel_queue WHERE pid=?',pid)
    const m=current(pid)
    if(!m)return
    if(m.state==='ready')return cancel(m,now)
    exec("UPDATE duel_seat SET finish='out' WHERE run=? AND pid=? AND finish IS NULL",m.id,pid)
    if(m.state==='pick'&&seats(m.id).every(s=>s.finish))reveal(m,now,true)
    finish(get(m.id),now)
  }
  // Rebuild ranks from immutable locked deltas. Reversals never change a later opponent's stake.
  function rebuild(pid,start){
    if(!pid)return
    const rows=all(`SELECT s.delta,s.reverse,m.state,m.counts,o.marker
      FROM duel_seat s JOIN duel_match m ON s.run=m.id JOIN duel_seat o ON o.run=m.id AND o.side<>s.side
      WHERE s.pid=? AND m.start=? AND m.state IN ('done','reversed') ORDER BY m.ended,m.rowid`,pid,start)
    let points=1000,games=0,mask=0,peak=0
    const peers=new Set()
    for(const r of rows){
      points+=r.delta+r.reverse
      if(r.state==='reversed')continue
      if(r.counts){games++;peers.add(r.marker)}
      if(qualified(games,peers.size)){
        peak=Math.max(peak,points)
        mask|=earnedBadges(points)
      }
    }
    exec('UPDATE duel_card SET points=?,games=?,peers=?,peak=?,mask=? WHERE pid=? AND start=?',
      points,games,peers.size,peak,mask,pid,start)
    const a=access(pid)
    if(a?.worn===start&&!(mask&(1<<a.frame)))exec('UPDATE duel_access SET worn=NULL,frame=NULL WHERE pid=?',pid)
  }
  function calculate(m,ss){
    const [a,b]=ss
    return verdict(a.base,b.base,...pairValues(m,ss))
  }
  function finish(raw,now){
    if(raw.state!=='play')return
    const m=extract(raw),ss=seats(m.id)
    if(!ss.every(s=>s.finish))return
    const v=calculate(m,ss)
    exec("UPDATE duel_match SET state='done',ended=?,reason=?,counts=? WHERE id=?",now,v.reason,+v.counts,m.id)
    for(const s of ss){
      exec('UPDATE duel_seat SET delta=? WHERE run=? AND side=?',v.delta[s.side],m.id,s.side)
      rebuild(s.pid,m.start)
    }
  }
  function valid(raw){
    try{
      const m=extract(raw)
      const ss=seats(m.id)
      if(m.rule!==ladderRule||ss.length!==2)return false
      const hs=ss.map((s,i)=>m.draft[i].cards[s.choice])
      if(JSON.stringify(assemble(...hs))!==JSON.stringify(m.map))return false
      for(const s of ss){
        const moves=all('SELECT * FROM duel_action WHERE run=? AND side=? ORDER BY step',m.id,s.side)
        if(moves.some((a,i)=>a.step!==i||a.at>=m.deadline||a.at<m.locked)||moves.map(a=>a.aim).join('')!==s.line)return false
        const r=trace(m.map,m.weapon,s.line)
        if(!r||s.finish!==(r.b.end?'done':'out'))return false
      }
      const v=calculate(m,ss)
      return v.reason===m.reason&&+v.counts===m.counts&&ss.every(s=>s.delta===v.delta[s.side])
    }catch{return false}
  }
  const rows=p=>{
    if(p.trial||p.state==='review')return []
    const list=all(`SELECT c.pid,c.points,c.alias FROM duel_card c JOIN duel_access a ON c.pid=a.pid
       JOIN player u ON u.id=c.pid WHERE c.start=? AND c.pub=1 AND a.enabled=1 AND a.public=1 AND u.off=0
       AND c.games>=5 AND c.peers>=3 ORDER BY c.points DESC,c.alias`,p.start)
    if(list.length<10)return []
    let lo=0,hi=0
    for(let i=0;i<list.length;i++){
      if(i>=hi){
        lo=i;hi++
        while(hi<list.length&&list[hi].points===list[i].points)hi++
      }
      list[i].rank=lo+1;list[i].tied=hi-lo
    }
    return list
  }
  function settle(p,now){
    if(p.until<=now&&p.state!=='closed'&&!p.trial){
      exec(`INSERT OR IGNORE INTO duel_snapshot SELECT c.pid,c.start FROM duel_card c
        JOIN duel_access a ON a.pid=c.pid WHERE c.start=? AND c.pub=1 AND a.public=1 AND a.enabled=1`,p.start)
    }
    const matches=all("SELECT * FROM duel_match WHERE start=? AND state='done'",p.start)
    const ok=matches.every(m=>m.review!=='hold'&&valid(m))
    const state=!ok?'review':p.until<=now?'closed':'open'
    exec('UPDATE duel_period SET state=? WHERE start=?',state,p.start)
    if(!ok)return
    for(const c of all('SELECT pid FROM duel_card WHERE start=?',p.start))rebuild(c.pid,p.start)
    if(state==='closed'){
      const pool=all(`SELECT c.pid,c.points FROM duel_card c JOIN duel_snapshot s
        ON s.pid=c.pid AND c.start=s.start WHERE c.start=? AND c.games>=5 AND c.peers>=3 ORDER BY c.points DESC`,p.start)
      exec('UPDATE duel_card SET final=NULL WHERE start=?',p.start)
      let rank=1
      if(pool.length>=10)pool.forEach((v,i)=>{
        if(i&&pool[i-1].points!==v.points)rank=i+1
        exec('UPDATE duel_card SET final=? WHERE pid=? AND start=?',rank,v.pid,p.start)
      })
    }
  }
  function review(id,operator,decision,now){
    // Host-only, never exposed through the player or family API. Two distinct review principals.
    const raw=get(id)
    check(raw?.state==='done'&&typeof operator==='string'&&operator.trim()&&['keep','reverse'].includes(decision))
    const m=extract(raw),ss=seats(id)
    check(ss.some(s=>s.appeal!=null)||m.review==='hold'||period(m.start).state==='review')
    check(!ss.some(s=>s.pid&&current(s.pid)),'IN_PLAY')
    if(!m.judge){
      exec("UPDATE duel_match SET judge=?,decision=?,review='hold' WHERE id=?",hash(operator.trim()),decision,id)
      exec("UPDATE duel_period SET state='review' WHERE start=?",m.start)
      return false
    }
    check(m.review==='hold'&&m.judge!==hash(operator.trim())&&m.decision===decision)
    if(decision==='keep')check(valid(raw))
    else{
      exec("UPDATE duel_match SET state='reversed' WHERE id=?",id)
      exec('UPDATE duel_seat SET reverse=-delta WHERE run=?',id)
      for(const s of ss)if(s.pid){
        rebuild(s.pid,m.start)
        exec('UPDATE duel_card SET final=NULL WHERE pid=? AND start=?',s.pid,m.start)
      }
    }
    exec('UPDATE duel_match SET review=? WHERE id=?',decision,id)
    settle(period(m.start),now)
    return true
  }
  let boot=true
  function tick(now,last){
    const p=periodAt(1,now)
    const warm=boot
    boot=false
    exec('DELETE FROM duel_queue WHERE entered<=? OR start<>? OR session NOT IN (SELECT id FROM session)',now-40000,p.start)
    for(const raw of all("SELECT * FROM duel_match WHERE state IN ('ready','pick','play')")){
      const ss=seats(raw.id)
      const closed=ss.some(s=>s.pid&&until(s.pid,now)<=now)
      if(closed||warm&&last<raw.deadline&&now>=raw.deadline&&(raw.state==='play'||raw.state==='pick'&&now>=raw.deadline+playMs)){
        exec("UPDATE duel_match SET state='void',ended=? WHERE id=?",now,raw.id)
        continue
      }
      if(raw.deadline>now)continue
      if(raw.state==='ready'){
        for(const s of ss)if(!s.ready&&s.pid)
          exec(`UPDATE duel_access SET cooldown=CASE WHEN miss=2 THEN ? ELSE cooldown END,
            miss=(miss+1)%3 WHERE pid=?`,raw.deadline+300000,s.pid)
        cancel(raw,raw.deadline)
        continue
      }
      if(raw.state==='pick')reveal(raw,now,true)
      const m=get(raw.id)
      if(now>=m.deadline){
        exec("UPDATE duel_seat SET finish='out' WHERE run=? AND finish IS NULL",m.id)
        finish(m,m.deadline)
      }
    }
    for(const season of all("SELECT * FROM duel_period WHERE state='open' AND until<=?",now))settle(season,now)
    if(!period(p.start)){
      const prior=one('SELECT 1 FROM duel_period LIMIT 1')
      exec("INSERT INTO duel_period VALUES (?,?,?,'open')",p.start,p.until,+(!prior&&now>p.start))
    }
  }
  function report(pid,id,now){
    const raw=get(id)
    check(raw&&['done','reversed','void'].includes(raw.state),'NO_RUN')
    const ss=seats(id),s=ss.find(v=>v.pid===pid)
    check(s,'NO_RUN')
    const m=extract(raw)
    if(m.state==='void')return {id,void:true}
    const side=s.side,v=pairValues(m,ss),other=ss[1-side]
    return {id,start:m.start,ended:m.ended,trial:!!m.trial,map:m.map,weapon:m.weapon,side,line:s.line,mine:v[side],rival:v[1-side],
      pivot:v.every(Boolean)?turningPoint(m.map,m.weapon,s.line,other.line):null,
      reason:m.reason,counts:!!m.counts&&m.state==='done',before:s.base,delta:s.delta+s.reverse,
      review:m.review,appealed:s.appeal!=null,canAppeal:s.appeal==null&&m.state==='done'&&now<m.ended+7*day}
  }
  function cardData(pid,p){
    const c=record(pid,p.start)||empty
    return {...p,points:Math.max(0,c.points),games:c.games,peers:c.peers,peak:c.peak,mask:c.mask,final:c.final}
  }
  function board(pid,b){
    const p=period(b.season)
    check(p&&Number.isInteger(b.page)&&b.page>=-1&&b.page<=100000&&(b.version===''||validKey(b.version)))
    const data=rows(p),version=hash(JSON.stringify(data))
    const reset=!!b.version&&version!==b.version
    const i=data.findIndex(v=>v.pid===pid)
    const pages=Math.ceil(data.length/30)
    const page=(reset||b.page===-1)&&i>=0?-1:reset?0:Math.max(0,Math.min(pages-1,b.page))
    const start=page<0?Math.max(0,i-2):page*30
    return {season:cardData(pid,p),version,reset,page,pages,rank:data[i]?.rank,
      gap:i>=0&&data[i].rank>1?data[data[i].rank-2].points-data[i].points:0,
      rows:data.slice(start,page<0?i+3:start+30).map(({pid:key,...v})=>({...v,me:pid===key}))}
  }
  function projection(pid,m){
    const ss=seats(m.id),s=ss.find(v=>v.pid===pid)
    const r={id:m.id,state:m.state,weapon:m.weapon,deadline:m.deadline}
    if(m.state==='ready')return {...r,ready:!!s.ready}
    const slot=JSON.parse(m.draft)[s.side]
    const shared={...r,boss:m.boss,side:s.side,choice:s.choice,done:!!s.finish}
    if(m.state==='pick')return {...shared,cards:slot.cards,fallback:slot.fallback}
    return {...shared,line:s.line,map:JSON.parse(m.map)}
  }
  function desk(pid,now){
    const a=access(pid),p=period(periodAt(1,now).start)
    if(!a?.enabled)return {now,allowed:false}
    const wait=q(pid),m=current(pid)
    const last=one(`SELECT m.id,m.state FROM duel_match m JOIN duel_seat s ON s.run=m.id
      WHERE s.pid=? AND m.ended IS NOT NULL ORDER BY m.ended DESC,m.rowid DESC LIMIT 1`,pid)
    return {now,allowed:true,trained:!!a.trained,visible:!!a.public,card:cardData(pid,p),...status(pid,p,now),
      solo:other(pid)?(one("SELECT 1 FROM race_run WHERE pid=? AND status='live'",pid)?1:2):0,
      live:m?projection(pid,m):wait?{id:wait.id,state:'queue',deadline:wait.entered+40000}:null,
      last:last&&last.state!=='cancel'?report(pid,last.id,now):null,
      trophies:all(`SELECT start,mask,peak,final FROM duel_card WHERE pid=? AND mask>0 ORDER BY start DESC`,pid),
      worn:a.worn!=null?{start:a.worn,level:a.frame}:null}
  }
  function mutate(pid,s,p,now,b){
    const {op,run}=b
    if(op==='train'){
      const v=trace(training,0,b.line)
      check(v?.b.won&&v.lights>0,'TRAIN')
      exec('UPDATE duel_access SET trained=1 WHERE pid=?',pid)
      return
    }
    if(op==='hide')return publish(pid,false,now)
    if(op==='wear'){
      const c=record(pid,b.season)
      check(number(b.level,5)&&c?.mask&(1<<b.level),'NO_PRIZE')
      exec('UPDATE duel_access SET worn=?,frame=? WHERE pid=?',b.season,b.level,pid)
      return
    }
    if(op==='appeal'){
      const view=report(pid,run,now)
      check(number(b.reason,2)&&view.canAppeal,'PERIOD')
      exec('UPDATE duel_seat SET appeal=? WHERE run=? AND pid=?',b.reason,run,pid)
      const clean=valid(get(run))
      exec('UPDATE duel_match SET review=coalesce(review,?) WHERE id=?',clean?'verified':'hold',run)
      if(!clean)exec("UPDATE duel_period SET state='review' WHERE start=?",view.start)
      return run
    }
    if(op==='join'){
      check(p.start===b.season,'PERIOD')
      check(!active(pid)&&!other(pid),'IN_PLAY')
      check(eligible(pid,p,now),'CLOSED')
      entry(pid,p.start)
      const id=random()
      exec('INSERT INTO duel_queue VALUES (?,?,?,?,?,?)',pid,id,p.start,now,now,s.id)
      match(p,now)
      return current(pid)?.id||id
    }
    if(op==='leave'&&q(pid)?.id===run)return leave(pid,now)
    const m=current(pid)
    check(m?.id===run,'STEP')
    const seat=seats(run).find(v=>v.pid===pid)
    check(!seat.finish,'STEP')
    if(op==='leave'){
      check(m.state==='ready','STEP')
      leave(pid,now)
    }else if(op==='ready'){
      check(m.state==='ready'&&!seat.ready,'STEP')
      exec('UPDATE duel_seat SET ready=1 WHERE run=? AND pid=?',run,pid)
      lock(m,p,now)
    }else if(op==='quit'){
      check(m.locked!=null&&b.step===seat.line.length,'STEP')
      leave(pid,now)
    }else if(op==='pick'){
      check(m.state==='pick'&&seat.choice==null&&number(b.choice,1),'STEP')
      exec('UPDATE duel_seat SET choice=? WHERE run=? AND pid=?',b.choice,run,pid)
      reveal(m,now)
    }else{
      check(op==='move'&&m.state==='play'&&seat.line.length===b.step,'STEP')
      check(number(b.aim,2))
      const line=seat.line+b.aim
      const v=trace(JSON.parse(m.map),m.weapon,line)
      check(v,'TARGET')
      exec('INSERT INTO duel_action VALUES (?,?,?,?,?)',run,seat.side,b.step,b.aim,now)
      exec('UPDATE duel_seat SET line=?,finish=? WHERE run=? AND pid=?',line,v.b.end?'done':null,run,pid)
      if(v.b.end)finish(m,now)
    }
    return run
  }
  function handle(b,s,now){
    const {op,rid}=b,pid=s.pid
    check(typeof op==='string'&&Object.hasOwn(fields,op))
    const keys=('op rule tag '+fields[op]).trim().split(' ').sort()
    check(JSON.stringify(keys)===JSON.stringify(Object.keys(b).sort()))
    if('season' in b)check(number(b.season))
    if('run' in b)check(validId(b.run))
    const p=period(periodAt(1,now).start)
    if(op==='desk'){
      if(q(pid)){
        exec('UPDATE duel_queue SET seen=?,session=? WHERE pid=?',now,s.id,pid)
        match(p,now)
      }
      return desk(pid,now)
    }
    check(access(pid)?.enabled,'RACE_OFF')
    if(op==='board')return board(pid,b)
    if(op==='report')return report(pid,b.run,now)
    if(op==='history'){
      check(number(b.page,10000))
      const list=all(`SELECT m.id FROM duel_match m JOIN duel_seat s ON s.run=m.id
        WHERE s.pid=? AND m.state IN ('done','reversed') ORDER BY m.ended DESC,m.rowid DESC LIMIT 7 OFFSET ?`,pid,b.page*6)
      return {list:list.slice(0,6).map(r=>report(pid,r.id,now)),next:list.length>6,page:b.page}
    }
    check(validId(rid))
    const sum=hash(JSON.stringify(keys.filter(k=>k!=='tag').map(k=>b[k])))
    const receipt=one('SELECT * FROM race_receipt WHERE pid=? AND rid=?',pid,rid)
    if(receipt)check(receipt.digest===sum,'REUSED')
    const run=receipt?receipt.run:mutate(pid,s,p,now,b)??null
    if(!receipt)exec('INSERT INTO race_receipt VALUES (?,?,?,?,?)',pid,rid,sum,run,now)
    return {...desk(pid,now),ack:{rid,run,repeated:!!receipt}}
  }
  return {tick,active,settings,permit,handle,review}
}
