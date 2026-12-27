import {DatabaseSync} from 'node:sqlite'
import {randomBytes,createHash} from 'node:crypto'
import {alias} from '../src/domain/contest.ts'
import {advance,checkOrder,cupDay,emptyCard,rankings,row,type Card,type Envelope,type Reply} from '../src/domain/cup.ts'

const fresh=()=>randomBytes(16).toString('hex')
const digest=(v:string)=>createHash('sha256').update(v).digest('hex')
const idle=30*86400000
export function openCup(file:string){
  const db=new DatabaseSync(file)
  db.exec(`PRAGMA busy_timeout=2000;
    CREATE TABLE IF NOT EXISTS tide_room(id INTEGER PRIMARY KEY,room TEXT NOT NULL,day TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS tide_boat(
      id INTEGER PRIMARY KEY AUTOINCREMENT, auth TEXT UNIQUE NOT NULL, used INTEGER NOT NULL,
      card TEXT, receipt TEXT
    );`)
  db.prepare("INSERT OR IGNORE INTO tide_room VALUES (1,?,'')").run(fresh())
  const room=String(db.prepare('SELECT room FROM tide_room WHERE id=1').get()!.room)
  function request(o:Envelope,now=Date.now()):Reply{
    checkOrder(o,room)
    const day=cupDay(now)
    db.exec('BEGIN IMMEDIATE')
    try{
      const answer=act(o,day,now)
      db.exec('COMMIT')
      return answer
    }catch(e){db.exec('ROLLBACK');throw e}
  }
  function act(o:Envelope,day:string,now:number):Reply{
    if(o.op==='forget'){
      // Idempotent even if the client lost the previous deletion acknowledgement.
      db.prepare('DELETE FROM tide_boat WHERE auth=?').run(digest(o.token!))
      return {erased:true}
    }
    const stored=String(db.prepare('SELECT day FROM tide_room WHERE id=1').get()!.day)
    if(stored>day)throw Error('CLOCK')
    if(day!==stored){
      db.exec('UPDATE tide_boat SET card=NULL, receipt=NULL')
      db.prepare('UPDATE tide_room SET day=? WHERE id=1').run(day)
    }
    db.prepare('DELETE FROM tide_boat WHERE used<=?').run(now-idle)
    const issued=o.op==='join'?randomBytes(24).toString('hex'):undefined
    const auth=digest(issued??o.token!)
    if(issued)db.prepare('INSERT INTO tide_boat(auth,used) VALUES(?,?)').run(auth,now)
    const owner=db.prepare('SELECT id,card,receipt FROM tide_boat WHERE auth=?').get(auth)
    if(!owner)throw Error('IDENTITY')
    const id=Number(owner.id),name=alias(id)
    let card:Card=owner.card?JSON.parse(String(owner.card)):emptyCard()
    if('day' in o){
      const key=JSON.stringify([o.day,o.rev,o.op,...o.op==='start'?[o.weapon]:[o.id,o.step,o.lane]])
      if(key!==owner.receipt){
        card=advance(day,card,o,fresh)
        db.prepare('UPDATE tide_boat SET card=?,receipt=? WHERE id=?').run(JSON.stringify(card),key,id)
      }
    }
    db.prepare('UPDATE tide_boat SET used=? WHERE id=?').run(now,id)
    // Only the server's committed transcripts feed the scoreboard. Ties keep boat order.
    const all=rankings(db.prepare('SELECT id,card FROM tide_boat WHERE card IS NOT NULL ORDER BY id').all()
      .map(r=>row(day,alias(Number(r.id)),JSON.parse(String(r.card)))))
    const me=all.find(r=>r.alias===name)??row(day,name,card)
    return {board:{day,me,rows:all.slice(0,30),rev:card.rev,run:card.run},token:issued}
  }
  return {room,request,close:()=>db.close()}
}
