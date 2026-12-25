import {DatabaseSync} from 'node:sqlite'
import {randomBytes,randomInt,createHash} from 'node:crypto'
import {period,validateOrder,alias,playWeek,matchView,type Run} from '../src/domain/contest.ts'
import type {Weekly,Order} from '../src/platform/week.ts'
export {period}

const fresh=()=>randomBytes(24).toString('base64url')
const hash=(token:string)=>createHash('sha256').update(token).digest('hex')
export function league(file:string){
  const db=new DatabaseSync(file)
  db.exec(`PRAGMA busy_timeout=2000;
    CREATE TABLE IF NOT EXISTS player(id INTEGER PRIMARY KEY,auth TEXT NOT NULL UNIQUE);
    CREATE TABLE IF NOT EXISTS contest(w TEXT,p INTEGER,body TEXT NOT NULL,best INTEGER NOT NULL DEFAULT 0,PRIMARY KEY(w,p));
    CREATE INDEX IF NOT EXISTS scoreboard ON contest(w,best DESC,p);`)
  const request=(body:Order&{token?:string},now=Date.now())=>{
    validateOrder(body)
    let token=body.token
    const w=period(now)
    db.exec('BEGIN IMMEDIATE')
    try{
      if(typeof token!=='string'||!token){
        if(body.op!=='open')throw Error('IDENTITY')
        token=fresh()
        db.prepare('INSERT INTO player(auth) VALUES(?)').run(hash(token))
      }
      const user=db.prepare('SELECT id FROM player WHERE auth=?').get(hash(token))
      if(!user)throw Error('IDENTITY')
      const p=Number(user.id)
      const row=db.prepare('SELECT body,best FROM contest WHERE w=? AND p=?').get(w,p)
      const run=playWeek(row?JSON.parse(String(row.body)) as Run:undefined,body,fresh,randomInt)
      let best=Number(row?.best??0)
      if(run&&body.op!=='open'){
        best=Math.max(best,run.score??0)
        db.prepare('INSERT INTO contest VALUES(?,?,?,?) ON CONFLICT(w,p) DO UPDATE SET body=excluded.body,best=excluded.best')
          .run(w,p,JSON.stringify(run),best)
      }
      const rows=db.prepare('SELECT p,best,rank() OVER (ORDER BY best DESC) AS rank FROM contest WHERE w=? AND best>0 ORDER BY best DESC,p LIMIT 30').all(w)
        .map(x=>({alias:alias(Number(x.p)),score:Number(x.best),rank:Number(x.rank)}))
      const rank=best?Number(db.prepare('SELECT count(*) AS n FROM contest WHERE w=? AND best>?').get(w,best)!.n)+1:0
      const view:Weekly={period:w,alias:alias(p),best,rank,rows}
      if(run)view.match=matchView(run)
      db.exec('COMMIT')
      return {token:body.token?undefined:token,view}
    }catch(err){db.exec('ROLLBACK');throw err}
  }
  return {request,close:()=>db.close()}
}
