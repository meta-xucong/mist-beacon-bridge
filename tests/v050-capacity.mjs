// A temporary SQLite database only. Direct service timings do not include the Internet.
import {DatabaseSync} from 'node:sqlite'
import {mkdtemp} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
import {setTimeout as pause} from 'node:timers/promises'
import {fixture,rid} from './v047-fixture.mjs'
import {circuit} from './v0491-fixture.mjs'
const file=resolve(await mkdtemp(resolve(tmpdir(),'mist-scale-')),'perf.sqlite')
const start=Date.UTC(2026,9,1)-28800000
const h=fixture(file,start)
try{
  const players=await circuit(h,100)
  const db=new DatabaseSync(file)
  try{
    const uid=db.prepare('SELECT id FROM family LIMIT 1').get().id
    const add=db.prepare('INSERT INTO player(id,uid,name,icon) VALUES(?,?,?,0)')
    const alias=db.prepare('INSERT INTO honor_access(pid,visible,alias) VALUES(?,1,?)')
    const card=db.prepare("INSERT INTO honor_card(pid,k,start,marks,points,a,b,c,d,e,active,pub) VALUES(?,0,?,'{}',?,0,?,0,0,0,1,1)")
    db.exec('BEGIN')
    for(let i=100;i<10000;i++){
      const id=rid(),n=1+i%100
      add.run(id,uid,'load'+i)
      alias.run(id,'stand'+i)
      card.run(id,start,n,n)
    }
    db.exec('COMMIT')
  }finally{db.close()}
  const timings=[],visible=[],duration=[]
  const begin=performance.now()
  for(let i=0;i<100;i++){
    await pause(Math.max(0,begin+50*i-performance.now()))
    const t=performance.now()
    const r=players[i].send([[rid(),'',0,['pet',(i+1)%3,1,-1]]])
    timings.push(performance.now()-t)
    assert.equal(r.ack[0][1],'ok')
    const b=players[i].board()
    assert.equal(b.n,10000)
    assert.equal(b.score,r.windows[0].points)
    assert(b.rows.some(row=>row.me&&row.score===b.score))
    visible.push(performance.now()-t)
    duration.push(performance.now()-begin)
  }
  const p95=a=>Math.ceil(a.sort((x,y)=>x-y)[94]*10)/10
  console.log({sessions:100,rows:10000,actualMs:Math.round(duration.at(-1)),actionP95ms:p95(timings),visibleP95ms:p95(visible)})
  assert(p95(timings)<300&&p95(visible)<3000)
}finally{h.close()}
