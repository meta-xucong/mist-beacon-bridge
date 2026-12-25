import {DatabaseSync} from 'node:sqlite'
import {randomBytes,randomInt,createHash} from 'node:crypto'
import {allQuestions,stage,question,type Skill} from '../src/domain/content.ts'
import {resolve} from '../src/domain/battle.ts'
import {sequence} from '../src/domain/voyage.ts'
import type {Weekly,Order} from '../src/platform/week.ts'

const d=stage('1-6')
const fresh=()=>randomBytes(24).toString('base64url')
const hash=(token:string)=>createHash('sha256').update(token).digest('hex')
const day=86400000
export function period(now:number){
  const ms=now+8*3600000
  const date=new Date(ms)
  return new Date(ms-((date.getUTCDay()+6)%7)*day).toISOString().slice(0,10)
}
const bank=allQuestions.filter(q=>q.kind==='base'&&q.subject==='M'&&q.unit==='MA1')
type Run={id:string;step:number;phase:'fight'|'ask'|'rope'|'win'|'loss'
  health:number;fog:number;roundsDone:number;energy:number;rope:number;skill?:Skill;quiz:string[];removed:string[];score?:number}
function start():Run{
  const pool=bank.slice(),quiz:string[]=[]
  while(pool.length)quiz.push(pool.splice(randomInt(pool.length),1)[0].id)
  return {id:fresh(),step:0,phase:'fight',health:32,fog:d.initialFog,roundsDone:0,energy:0,rope:0,quiz,removed:[]}
}
function advance(r:Run,key:string){
  if(r.phase==='fight'){
    if(!['light','guard','burst'].includes(key)||key==='burst'&&r.energy!==2)throw Error('MOVE')
    r.skill=key as Skill;r.phase='ask'
  }else if(r.phase==='ask'){
    const q=question(r.quiz[r.roundsDone])
    if(!q.choices.some(c=>c.id===key)||r.removed.includes(key))throw Error('OPTION')
    if(q.answer!==key)r.removed.push(key)
    else{
      Object.assign(r,resolve({...r,active:'F02',rank:2,limit:32},r.skill!,d.intent[r.roundsDone%3],d.element))
      delete r.skill;r.removed=[]
      if(!r.fog){
        r.phase='win'
        // Only tactics count. No bonus for speed, first answers or grinding.
        r.score=100+5*r.health+(10-r.roundsDone)*10
      }else if(r.health<=0)r.phase='loss'
      else r.phase=r.fog<=d.initialFog/2&&r.rope<3?'rope':'fight'
    }
  }else if(r.phase==='rope'){
    if(sequence(d.node)[r.rope]!==key)throw Error('ROPE')
    if(++r.rope===3)r.phase='fight'
  }else throw Error('DONE')
  r.step++
}
export function league(file:string){
  const db=new DatabaseSync(file)
  db.exec(`PRAGMA busy_timeout=2000;
    CREATE TABLE IF NOT EXISTS player(id INTEGER PRIMARY KEY,auth TEXT NOT NULL UNIQUE);
    CREATE TABLE IF NOT EXISTS contest(w TEXT,p INTEGER,body TEXT NOT NULL,best INTEGER NOT NULL DEFAULT 0,PRIMARY KEY(w,p));
    CREATE INDEX IF NOT EXISTS scoreboard ON contest(w,best DESC,p);`)
  const alias=(p:number)=>['珊瑚','晨风','潮汐','星光','蓝鲸','贝壳'][p%6]+'号'+String(p).padStart(3,'0')
  const request=(body:Order&{token?:string},now=Date.now())=>{
    if(!body||!['open','start','move','exit'].includes(body.op)||Object.keys(body).some(k=>!['op','id','step','key','token'].includes(k)))throw Error('INPUT')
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
      let run:Run|undefined=row?JSON.parse(String(row.body)):undefined
      let best=Number(row?.best??0)
      if(body.op==='start'){
        if(!run||['win','loss'].includes(run.phase))run=start()
      }else if(body.op!=='open'){
        if(!run||run.id!==body.id||run.step!==body.step||['win','loss'].includes(run.phase))throw Error('STALE')
        if(body.op==='exit'){run.phase='loss';run.step++}
        else{
          if(typeof body.key!=='string')throw Error('KEY')
          advance(run,body.key)
        }
      }
      if(run&&body.op!=='open'){
        best=Math.max(best,run.score??0)
        db.prepare('INSERT INTO contest VALUES(?,?,?,?) ON CONFLICT(w,p) DO UPDATE SET body=excluded.body,best=excluded.best')
          .run(w,p,JSON.stringify(run),best)
      }
      const rows=db.prepare('SELECT p,best,rank() OVER (ORDER BY best DESC) AS rank FROM contest WHERE w=? AND best>0 ORDER BY best DESC,p LIMIT 30').all(w)
        .map(x=>({alias:alias(Number(x.p)),score:Number(x.best),rank:Number(x.rank)}))
      const rank=best?Number(db.prepare('SELECT count(*) AS n FROM contest WHERE w=? AND best>?').get(w,best)!.n)+1:0
      const view:Weekly={period:w,alias:alias(p),best,rank,rows}
      if(run){
        const q=run.phase==='ask'?question(run.quiz[run.roundsDone]):undefined
        view.match={id:run.id,step:run.step,phase:run.phase,hp:run.health,fog:run.fog,energy:run.energy,
          round:run.roundsDone+1,incoming:d.intent[run.roundsDone%3],rope:run.rope,removed:run.removed,
          prompt:q?.prompt,options:q?.choices,score:run.score}
      }
      db.exec('COMMIT')
      return {token:body.token?undefined:token,view}
    }catch(err){db.exec('ROLLBACK');throw err}
  }
  return {request,close:()=>db.close()}
}
