import {DatabaseSync} from 'node:sqlite'
import {randomBytes,randomInt,createHash} from 'node:crypto'
import {scoreboard,stormWeek,period,validateOrder,alias,playWeek,matchView,type Run} from '../src/domain/contest.ts'
import type {Weekly,Order} from '../src/platform/week.ts'
export {period}

const fresh=()=>randomBytes(24).toString('base64url')
const hash=(token:string)=>createHash('sha256').update(token).digest('hex')
export function league(file:string){
  const db=new DatabaseSync(file)
  db.exec(`PRAGMA busy_timeout=2000;
    CREATE TABLE IF NOT EXISTS player(id INTEGER PRIMARY KEY,auth TEXT NOT NULL UNIQUE);
    CREATE TABLE IF NOT EXISTS contest(w TEXT,p INTEGER,body TEXT NOT NULL,best INTEGER NOT NULL DEFAULT 0,PRIMARY KEY(w,p));
    CREATE TABLE IF NOT EXISTS handoff(p INTEGER PRIMARY KEY,digest TEXT NOT NULL UNIQUE,expires INTEGER NOT NULL);
    CREATE INDEX IF NOT EXISTS scoreboard ON contest(w,best DESC,p);`)
  function prune(now:number){
    db.prepare('DELETE FROM handoff WHERE expires<=?').run(now)
    db.prepare('DELETE FROM contest WHERE w<?').run(period(now-8*604800000))
  }
  function boat(body:{op:'issue'|'restore'|'forget';token?:string;code?:string},now=Date.now()){
    if(!body||!['issue','restore','forget'].includes(body.op))throw Error('INPUT')
    const restoring=body.op==='restore',key=restoring?body.code:body.token
    if(typeof key!=='string'||!key||Object.keys(body).sort().join()!==(restoring?'code,op':'op,token'))throw Error('IDENTITY')
    db.exec('BEGIN IMMEDIATE')
    try{
      prune(now)
      const user=restoring?db.prepare('SELECT p AS id FROM handoff WHERE digest=? AND expires>?').get(hash(key),now)
        :db.prepare('SELECT id FROM player WHERE auth=?').get(hash(key))
      if(!user)throw Error('IDENTITY')
      const p=Number(user.id),result:{token?:string;code?:string;erased?:boolean}={}
      db.prepare('DELETE FROM handoff WHERE p=?').run(p)
      if(restoring){
        result.token=fresh()
        db.prepare('UPDATE player SET auth=? WHERE id=?').run(hash(result.token),p)
      }else if(body.op==='issue'){
        result.code=fresh()
        db.prepare('INSERT INTO handoff VALUES(?,?,?)').run(p,hash(result.code),now+600000)
      }else{
        db.prepare('DELETE FROM contest WHERE p=?').run(p)
        db.prepare('DELETE FROM player WHERE id=?').run(p)
        result.erased=true
      }
      db.exec('COMMIT')
      return result
    }catch(err){db.exec('ROLLBACK');throw err}
  }
  const request=(body:Order&{token?:string},now=Date.now())=>{
    validateOrder(body)
    let token=body.token
    const week=period(now),w=week+'/'+scoreboard
    db.exec('BEGIN IMMEDIATE')
    try{
      prune(now)
      if(typeof token!=='string'||!token){
        if(body.op!=='open')throw Error('IDENTITY')
        token=fresh()
        db.prepare('INSERT INTO player(auth) VALUES(?)').run(hash(token))
      }
      const user=db.prepare('SELECT id FROM player WHERE auth=?').get(hash(token))
      if(!user)throw Error('IDENTITY')
      const p=Number(user.id)
      const row=db.prepare('SELECT body,best FROM contest WHERE w=? AND p=?').get(w,p)
      const run=playWeek(row?JSON.parse(String(row.body)) as Run:undefined,body,fresh,randomInt,stormWeek(week),Number(row?.best??0))
      let best=Number(row?.best??0)
      if(run&&body.op!=='open'){
        best=Math.max(best,run.score??0)
        db.prepare('INSERT INTO contest VALUES(?,?,?,?) ON CONFLICT(w,p) DO UPDATE SET body=excluded.body,best=excluded.best')
          .run(w,p,JSON.stringify(run),best)
      }
      const rows=db.prepare('SELECT p,best,rank() OVER (ORDER BY best DESC) AS rank FROM contest WHERE w=? AND best>0 ORDER BY best DESC,p LIMIT 30').all(w)
        .map(x=>({alias:alias(Number(x.p)),score:Number(x.best),rank:Number(x.rank)}))
      const rank=best?Number(db.prepare('SELECT count(*) AS n FROM contest WHERE w=? AND best>?').get(w,best)!.n)+1:0
      const view:Weekly={period:week,alias:alias(p),best,rank,rows}
      if(run)view.match=matchView(run)
      db.exec('COMMIT')
      return {token:body.token?undefined:token,view}
    }catch(err){db.exec('ROLLBACK');throw err}
  }
  return {request,boat,close:()=>db.close()}
}
