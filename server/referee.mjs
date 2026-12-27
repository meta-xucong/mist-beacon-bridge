import {ladder} from './ladder.mjs'
import {ladderRule} from '../src/domain/ladder.ts'
import {seasons} from './seasons.mjs'
import {fleetRule} from '../src/domain/starfleet.ts'
import {validId} from '../src/domain/identity.mjs'
import {compare,course,difference,example,places,roundMs,rule,scoreKey,total,trace,weekKey,weekMs,weekOf} from '../src/domain/regatta.ts'

// All calls, including the weekly roll and receipt writes, are inside BEGIN IMMEDIATE.
const fields={
  desk:'',board:'week page version',album:'page',past:'week',closet:'page',
  start:'week weapon rid',shoot:'run step aim rid',quit:'run step rid',
  hide:'rid',reveal:'week kind rid',equip:'week kind wear rid',review:'run reason rid'
}
const integer=(n,max=Number.MAX_SAFE_INTEGER)=>Number.isSafeInteger(n)&&n>=0&&n<=max
const names=['金帆','飞鱼','蓝鲸','星河','月贝','银翼','云雀','海风','朝霞','小鹿','流萤','青竹']
const trialLimit=10
export function referee({db,one,all,exec,hash,random,check,until}){
  db.exec(`
    CREATE TABLE IF NOT EXISTS race_clock(id INTEGER PRIMARY KEY,origin INTEGER NOT NULL,last INTEGER NOT NULL);
    CREATE TABLE IF NOT EXISTS race_week(
      week INTEGER PRIMARY KEY,edition TEXT NOT NULL,chart INTEGER NOT NULL,lamps TEXT NOT NULL,trial INTEGER NOT NULL,
      phase TEXT NOT NULL DEFAULT 'open');
    CREATE TABLE IF NOT EXISTS race_permit(
      pid TEXT PRIMARY KEY REFERENCES player(id) ON DELETE CASCADE,
      enabled INTEGER NOT NULL,visible INTEGER NOT NULL,stamp TEXT NOT NULL,updated INTEGER NOT NULL);
    CREATE TABLE IF NOT EXISTS race_run(
      id TEXT PRIMARY KEY,pid TEXT NOT NULL REFERENCES player(id) ON DELETE CASCADE,week INTEGER NOT NULL REFERENCES race_week(week),
      weapon INTEGER NOT NULL,line TEXT NOT NULL DEFAULT '',status TEXT NOT NULL DEFAULT 'live',
      opened INTEGER NOT NULL,deadline INTEGER NOT NULL,ended INTEGER,prev TEXT,gain INTEGER NOT NULL DEFAULT 0,
      review INTEGER,reason INTEGER,verdict TEXT);
    CREATE UNIQUE INDEX IF NOT EXISTS solo ON race_run(pid) WHERE status='live';
    CREATE INDEX IF NOT EXISTS logs ON race_run(pid,week,ended);
    CREATE TABLE IF NOT EXISTS race_move(
      run TEXT NOT NULL REFERENCES race_run(id) ON DELETE CASCADE,step INTEGER NOT NULL,
      aim INTEGER NOT NULL,at INTEGER NOT NULL,PRIMARY KEY(run,step));
    CREATE TABLE IF NOT EXISTS race_record(
      pid TEXT NOT NULL REFERENCES player(id) ON DELETE CASCADE,week INTEGER NOT NULL REFERENCES race_week(week),
      alias TEXT NOT NULL,stamp TEXT,hammer TEXT,bolt TEXT,
      stars INTEGER NOT NULL DEFAULT 0,count INTEGER NOT NULL DEFAULT 0,lights INTEGER NOT NULL DEFAULT 0,steps INTEGER NOT NULL DEFAULT 0,
      final INTEGER, PRIMARY KEY(pid,week),UNIQUE(week,alias));
    CREATE INDEX IF NOT EXISTS winners ON race_record(week,stars DESC,count DESC,lights DESC,steps,alias);
    CREATE TABLE IF NOT EXISTS race_prize(
      pid TEXT NOT NULL REFERENCES player(id) ON DELETE CASCADE,week INTEGER NOT NULL REFERENCES race_week(week),
      kind INTEGER NOT NULL,seen INTEGER NOT NULL DEFAULT 0,worn INTEGER NOT NULL DEFAULT 0,PRIMARY KEY(pid,week,kind));
    CREATE UNIQUE INDEX IF NOT EXISTS fitted ON race_prize(pid,kind) WHERE worn=1;
    CREATE TABLE IF NOT EXISTS race_receipt(
      pid TEXT NOT NULL REFERENCES player(id) ON DELETE CASCADE,rid TEXT NOT NULL,digest TEXT NOT NULL,
      run TEXT,at INTEGER NOT NULL,PRIMARY KEY(pid,rid));
  `)
  const fleet=seasons({db,one,all,exec,random,hash,check})
  const duel=ladder({db,one,all,exec,hash,random,check,until})
  const grant=pid=>one('SELECT * FROM race_permit WHERE pid=?',pid)
  const weekRow=w=>one('SELECT * FROM race_week WHERE week=?',w)
  const record=(pid,w)=>one('SELECT * FROM race_record WHERE pid=? AND week=?',pid,w)
  const map=r=>({chart:r.chart,lanterns:JSON.parse(r.lamps)})
  const meta=r=>({...map(r),week:r.week,trial:!!r.trial,phase:r.phase,edition:r.edition})
  const runOf=id=>id&&one('SELECT * FROM race_run WHERE id=?',id)
  const live=pid=>one("SELECT * FROM race_run WHERE pid=? AND status='live'",pid)
  function settings(pid){
    const p=grant(pid)
    return {...duel.settings(pid),...fleet.settings(pid),...(p?.enabled?{regatta:true,...(p.visible?{published:true}:{})}:{})}
  }
  function permit(pid,enabled,visible,now){
    check(typeof enabled==='boolean'&&typeof visible==='boolean'&&(!visible||enabled))
    const old=grant(pid)
    if(!!old?.enabled===enabled&&!!old?.visible===visible)return
    const stamp=random()
    exec('INSERT OR REPLACE INTO race_permit VALUES (?,?,?,?,?)',pid,+enabled,+visible,stamp,now)
    if(!enabled)exec("UPDATE race_run SET status='withdrawn',ended=? WHERE pid=? AND status='live'",now,pid)
    // A new grant may republish this week only. Revoked historic rows never reappear.
    exec('UPDATE race_record SET stamp=NULL WHERE pid=?',pid)
    if(visible){
      const w=weekOf(now),last=one('SELECT last FROM race_clock').last
      check(now>=last,'CLOCK')
      exec("UPDATE race_record SET stamp=? WHERE pid=? AND week=? AND EXISTS(SELECT 1 FROM race_week WHERE week=? AND phase='open')",stamp,pid,w,w)
    }
  }
  function entry(pid,week){
    const old=record(pid,week)
    if(old)return old
    const g=grant(pid)
    let alias
    do{
      const n=parseInt(random().slice(0,10),16)
      alias=names[n%names.length]+' '+(1000+Math.floor(n/names.length)%9000)
    }while(one('SELECT 1 FROM race_record WHERE week=? AND alias=?',week,alias))
    exec('INSERT INTO race_record(pid,week,alias,stamp) VALUES (?,?,?,?)',pid,week,alias,g.visible?g.stamp:null)
    return record(pid,week)
  }
  function ranked(w){
    if(w.trial||w.phase==='review')return []
    const rows=all(`SELECT r.pid,r.alias,r.stars,r.count,r.lights,r.steps FROM race_record r
      JOIN race_permit a ON a.pid=r.pid AND r.stamp=a.stamp AND a.enabled=1 AND a.visible=1
      JOIN player p ON p.id=r.pid AND p.off=0 WHERE r.week=? AND r.count>0
      ORDER BY r.stars DESC,r.count DESC,r.lights DESC,r.steps,r.alias`,w.week)
    return rows.length<trialLimit?[]:places(rows)
  }
  function leaderboard(pid,w,b){
    check((b.page===-1||integer(b.page,1000000))&&typeof b.version==='string'&&b.version.length<=64)
    const allRows=ranked(w)
    if(!allRows.length)return {hidden:true,trial:!!w.trial,review:w.phase==='review'}
    const version=hash(JSON.stringify(allRows))
    const index=allRows.findIndex(r=>r.pid===pid)
    const reset=!!b.version&&b.version!==version
    const near=(reset||b.page===-1)&&index>=0
    const pages=Math.ceil(allRows.length/30)
    const page=near?-1:reset?0:Math.max(0,Math.min(b.page,pages-1))
    const start=near?Math.max(0,index-2):page*30
    const slice=allRows.slice(start,near?index+3:start+30)
    const view=({pid:owner,...r})=>({...r,me:pid===owner})
    const me=index>=0?allRows[index]:null
    const above=me?.rank>1?allRows[me.rank-2]:null
    return {rows:slice.map(view),me:me&&view(me),page,pages,version,reset,
      gap:above?difference(weekKey(me),weekKey(above)):null}
  }
  const play=(w,r)=>trace(map(w),r.weapon,r.line)
  function result(r,w){
    if(!r)return null
    const t=play(w,r)
    if(!t)return null
    return {id:r.id,weapon:r.weapon,line:r.line,status:r.status,deadline:r.deadline,
      stars:t.stars,lights:t.lights,steps:t.steps,ended:r.ended,verdict:r.verdict,gain:!!r.gain}
  }
  function pair(row,w){
    return [row?.hammer,row?.bolt].map(id=>id?result(runOf(id),w):null)
  }
  function setBests(row,w,ids){
    const best=ids.map(id=>id?result(runOf(id),w):null)
    const t=total(best)
    exec('UPDATE race_record SET hammer=?,bolt=?,stars=?,count=?,lights=?,steps=? WHERE pid=? AND week=?',
      ...ids,t.stars,t.count,t.lights,t.steps,row.pid,w.week)
    for(const [kind,earned] of [t.count===2,t.stars===6&&t.lights===4].entries()){
      if(earned)exec('INSERT OR IGNORE INTO race_prize(pid,week,kind) VALUES (?,?,?)',row.pid,w.week,kind)
      else exec('DELETE FROM race_prize WHERE pid=? AND week=? AND kind=?',row.pid,w.week,kind)
    }
  }
  function finish(r,w,t){
    const row=entry(r.pid,r.week),ids=[row.hammer,row.bolt]
    const before=ids[r.weapon]
    const gain=t.b.won&&(!before||compare(scoreKey(t),scoreKey(play(w,runOf(before))))<0)
    exec('UPDATE race_run SET prev=?,gain=? WHERE id=?',before,+gain,r.id)
    if(!gain)return
    ids[r.weapon]=r.id
    setBests(row,w,ids)
  }
  // Replay the independent, ordered move receipts before freezing honours or reviewing a dispute.
  function verify(row,w){
    if(w.edition!==rule)return false
    const best=[null,null],ids=[null,null]
    let corrected=false
    for(const r of all("SELECT * FROM race_run WHERE pid=? AND week=? AND status IN ('won','lost') ORDER BY ended,rowid",row.pid,w.week)){
      const moves=all('SELECT step,aim,at FROM race_move WHERE run=? ORDER BY step',r.id)
      const line=moves.map(m=>m.aim).join('')
      const t=trace(map(w),r.weapon,line)
      if(!t?.b.end||moves.some((m,i)=>m.step!==i||m.at<r.opened||m.at>=r.deadline||!integer(m.aim,2)))return false
      if(line!==r.line||t.b.won!==(r.status==='won')){
        exec("UPDATE race_run SET line=?,status=?,verdict='fixed' WHERE id=?",line,t.b.won?'won':'lost',r.id)
        corrected=true
      }
      if(!t.b.won)continue
      const x=r.weapon
      if(!best[x]||compare(scoreKey(t),scoreKey(best[x]))<0){best[x]=t;ids[x]=r.id}
    }
    const expected=total(best)
    if(ids[0]!==row.hammer||ids[1]!==row.bolt||compare(weekKey(expected),weekKey(row))!==0||
       prizes(row.pid,'AND p.week=?',w.week).length!==Number(expected.count===2)+Number(expected.stars===6&&expected.lights===4))corrected=true
    setBests(row,w,ids)
    return corrected?'fixed':'ok'
  }
  function settle(w){
    const rows=all('SELECT * FROM race_record WHERE week=?',w.week)
    for(const row of rows)if(!verify(row,w)){
      exec("UPDATE race_week SET phase='review' WHERE week=?",w.week)
      return
    }
    exec("UPDATE race_run SET verdict='ok' WHERE week=? AND verdict='pending'",w.week)
    exec("UPDATE race_week SET phase='closed' WHERE week=?",w.week)
    for(const r of ranked({...w,phase:'closed'}))
      exec('UPDATE race_record SET final=? WHERE pid=? AND week=?',r.rank,r.pid,w.week)
  }
  function tick(now){
    const start=weekOf(now)
    exec('INSERT OR IGNORE INTO race_clock VALUES (1,?,?)',now,now)
    const {origin,last}=one('SELECT * FROM race_clock WHERE id=1')
    if(now<last)return
    exec('UPDATE race_clock SET last=? WHERE id=1',now)
    exec("UPDATE race_run SET status='timeout',ended=deadline WHERE status='live' AND deadline<=?",now)
    fleet.tick(now)
    duel.tick(now,last)
    for(const w of all("SELECT * FROM race_week WHERE week<? AND phase IN ('open','review') ORDER BY week",start))settle(w)
    const held=weekRow(start)
    if(held?.phase==='review'&&all('SELECT * FROM race_record WHERE week=?',start).every(row=>verify(row,held))){
      exec("UPDATE race_week SET phase='open' WHERE week=?",start)
      exec("UPDATE race_run SET verdict='ok' WHERE week=? AND verdict='pending'",start)
    }
    if(!weekRow(start)){
      const c=course((start-weekOf(origin))/weekMs)
      exec('INSERT INTO race_week(week,edition,chart,lamps,trial) VALUES (?,?,?,?,?)',
        start,rule,c.chart,JSON.stringify(c.lanterns),+(start<origin&&start===weekOf(origin)))
    }
    return weekRow(start)
  }
  const prizes=(pid,filter='',...args)=>all(`SELECT p.kind,p.week,p.seen,p.worn,w.trial FROM race_prize p
    JOIN race_week w ON p.week=w.week WHERE p.pid=? `+filter+' ORDER BY p.week DESC,p.kind',pid,...args)
  function summary(pid,w,now){
    const row=record(pid,w.week),best=pair(row,w)
    const last=one("SELECT * FROM race_run WHERE pid=? AND week=? AND status IN ('won','lost') ORDER BY ended DESC,rowid DESC LIMIT 1",pid,w.week)
    return {map:meta(w),best,score:total(best),final:row?.final??null,
      latest:result(last,w),previous:last?.prev?result(runOf(last.prev),w):null,
      reviewable:!!last&&now-last.ended<weekMs,prizes:prizes(pid,'AND p.week=?',w.week)}
  }
  function desk(pid,w,now){
    const g=grant(pid)
    const common={now,map:meta(w),allowed:!!g?.enabled,visible:!!g?.visible,canStart:w.phase==='open'&&now<w.week+weekMs-roundMs}
    if(!g?.enabled)return common
    const r=live(pid)
    return {...common,...summary(pid,w,now),active:result(r,w),
      fitted:prizes(pid,'AND p.worn=1'),unseen:prizes(pid,'AND p.seen=0'),
      previousWeek:one("SELECT max(week) AS week FROM race_week WHERE phase='closed' AND week<?",w.week).week}
  }
  function read(pid,w,now,b){
    if(b.op==='board'||b.op==='past'){
      const chosen=weekRow(b.week)
      check(chosen&&chosen.week<=w.week,'PERIOD')
      if(b.op==='board')return leaderboard(pid,chosen,b)
      const s=summary(pid,chosen,now)
      if(chosen.phase==='closed'&&chosen.week<w.week&&chosen.edition===rule)
        s.examples=[0,1].map(k=>example(map(chosen),k))
      return s
    }
    check(integer(b.page,1000000))
    const offset=8*b.page
    if(b.op==='closet'){
      const rows=prizes(pid)
      return {items:rows.slice(offset,offset+8),more:rows.length>offset+8}
    }
    const rows=all(`SELECT week,stars,count,lights,steps,final FROM race_record
      WHERE pid=? ORDER BY week DESC LIMIT 9 OFFSET ?`,pid,offset)
    const peak=one(`SELECT week,stars,count,lights,steps,final FROM race_record WHERE pid=? AND count>0
      ORDER BY stars DESC,count DESC,lights DESC,steps,week DESC LIMIT 1`,pid)
    return {peak,items:rows.slice(0,8).map(r=>({...r,map:meta(weekRow(r.week))})),more:rows.length>8}
  }
  function mutate(pid,w,now,b){
    const {op,kind,weapon,week}=b
    if(op==='hide'){permit(pid,true,false,now);return null}
    if(op==='start'){
      check(w.phase==='open'&&integer(weapon,1),'PERIOD')
      check(week===w.week&&now<week+weekMs-roundMs,'PERIOD')
      check(!duel.active(pid)&&!live(pid)&&!fleet.active(pid),'IN_PLAY')
      entry(pid,week)
      const id=random()
      exec('INSERT INTO race_run(id,pid,week,weapon,opened,deadline) VALUES (?,?,?,?,?,?)',
        id,pid,week,weapon,now,now+roundMs)
      return id
    }
    if(op==='equip'||op==='reveal'){
      check(integer(kind,1)&&one('SELECT 1 FROM race_prize WHERE pid=? AND week=? AND kind=?',pid,week,kind),'NO_PRIZE')
      if(op==='equip'){
        check(typeof b.wear==='boolean')
        if(b.wear)exec('UPDATE race_prize SET worn=0 WHERE pid=? AND kind=?',pid,kind)
        exec('UPDATE race_prize SET worn=? WHERE pid=? AND week=? AND kind=?',+b.wear,pid,week,kind)
      }
      exec('UPDATE race_prize SET seen=1 WHERE pid=? AND week=? AND kind=?',pid,week,kind)
      return null
    }
    check(validId(b.run))
    const r=runOf(b.run)
    check(r&&r.pid===pid,'NO_RUN')
    if(op==='review'){
      check(integer(b.reason,2)&&['won','lost'].includes(r.status)&&now-r.ended<weekMs,'PERIOD')
      if(!r.review){
        const row=record(pid,r.week),week=weekRow(r.week)
        const ok=verify(row,week)
        const verdict=ok?(runOf(r.id).verdict==='fixed'?'fixed':ok):'pending'
        exec('UPDATE race_run SET review=?,reason=?,verdict=? WHERE id=?',now,b.reason,verdict,r.id)
        if(!ok)exec("UPDATE race_week SET phase='review' WHERE week=?",r.week)
      }
      return r.id
    }
    check(r.week===w.week&&r.deadline>now,'PERIOD')
    check(r.status==='live'&&r.line.length===b.step,'STEP')
    if(op==='quit'){
      exec("UPDATE race_run SET status='quit',ended=? WHERE id=?",now,r.id)
      return r.id
    }
    check(w.phase==='open','PERIOD')
    check(op==='shoot'&&integer(b.aim,2))
    const line=r.line+b.aim,t=trace(map(w),r.weapon,line)
    check(t,'TARGET')
    const status=t.b.end?t.b.won?'won':'lost':'live'
    exec('INSERT INTO race_move VALUES (?,?,?,?)',r.id,b.step,b.aim,now)
    exec('UPDATE race_run SET line=?,status=?,ended=? WHERE id=?',line,status,t.b.end?now:null,r.id)
    if(t.b.end)finish({...r,line},w,t)
    return r.id
  }
  function handle(b,s,now){
    const {op,rid}=b,pid=s.pid
    if(b.rule===ladderRule){
      check(tick(now),'CLOCK')
      return duel.handle(b,s,now)
    }
    if(b.rule===fleetRule){
      check(tick(now),'CLOCK')
      if(op==='start'&&duel.active(pid))check(validId(b.rid)&&one('SELECT 1 FROM race_receipt WHERE pid=? AND rid=?',pid,b.rid),'IN_PLAY')
      return fleet.handle(b,pid,now)
    }
    check(typeof op==='string'&&Object.hasOwn(fields,op))
    const keys=('op tag rule '+fields[op]).trim().split(' ').sort()
    check(JSON.stringify(Object.keys(b).sort())===JSON.stringify(keys))
    check(b.rule===rule,'UPGRADE')
    if('week'in b)check(integer(b.week))
    const w=tick(now)
    check(w,'CLOCK')
    check(w.edition===rule,'UPGRADE')
    if(op==='desk')return desk(pid,w,now)
    check(grant(pid)?.enabled,'RACE_OFF')
    if(!('rid'in b))return read(pid,w,now,b)
    check(validId(rid))
    const digest=hash(JSON.stringify(keys.filter(k=>k!=='tag').map(k=>b[k])))
    const receipt=one('SELECT * FROM race_receipt WHERE pid=? AND rid=?',pid,rid)
    let run
    if(receipt){
      check(receipt.digest===digest,'REUSED')
      run=receipt.run
    }else{
      run=mutate(pid,w,now,b)
      exec('INSERT INTO race_receipt VALUES (?,?,?,?,?)',pid,rid,digest,run,now)
    }
    const ack={run,rid,repeated:!!receipt}
    if(op==='review'){
      const r=runOf(run)
      ack.review=result(r,weekRow(r.week))
    }
    // Review can place the period on hold inside this very transaction.
    return {...desk(pid,weekRow(w.week),now),ack}
  }
  return {handle,settings,permit,tick,duel,fleetPermit:fleet.permit}
}
