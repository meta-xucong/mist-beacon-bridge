import test from 'node:test'
import assert from 'node:assert/strict'
import {mkdtempSync} from 'node:fs'
import {join} from 'node:path'
import {tmpdir} from 'node:os'
import {DatabaseSync} from 'node:sqlite'
import {fixture,rid,pass} from './v047-fixture.mjs'
import {AccountError} from '../server/accounts.mjs'
import {zero,player,allow,seed,pennants,arrivals,photos,parts} from './v048-fixture.mjs'
import {periodAt,demonstrates,rehearsal,merit,forecast,replayTrip,siteProof} from '../src/domain/starfleet.ts'
import {compare,roundMs} from '../src/domain/regatta.ts'
const fail=(fn,code)=>assert.throws(fn,e=>e instanceof AccountError&&e.message===code)
function setup(t,time=zero,file=':memory:'){
  const h=fixture(file,time)
  t.after(()=>h.close())
  return h
}
async function crew(h){
  const a=await h.family()
  await allow(a)
  return {a,q:player(await a.join())}
}
test('V048 R3 · every calendar flag, arrival, photo and habitat is winnable with truthful previews',()=>{
  for(const [kind,maps] of [pennants,[arrivals],photos].entries())for(const [v,lines] of maps.entries())
    for(const [slot,s] of lines.entries()){
      const run=line=>replayTrip(kind,slot,v,line)
      if(kind!==1){
        const d=rehearsal(kind,slot,v)
        assert(d&&[0,1,2].some(j=>demonstrates(kind,slot,run(d.line),d.hero,j)))
        assert(!run(d.line).b.end)
      }
      let b=run('').b
      for(let i=0;i<s.length;i++){
        const a=forecast(b,Math.floor(+s[i]/3),s[i]%3)
        b=run(s.slice(0,i+1)).b
        assert.equal(a.hearts,b.hearts)
        assert.equal(!!a.help,b.helped===b.step)
        assert.equal(!!a.tandem,b.paired===b.step)
      }
      assert.equal(run(s).stars,3)
      assert(run(s).qualified)
      assert(!run(s+'1'))
      if(kind===2)assert.equal(b.helped,run(s).moment)
    }
  for(const [slot,line] of [[1,'023474186'],[2,'735865330567'],[3,'55634587545357463']]){
    const t=replayTrip(0,slot,0,line)
    assert(t.b.won&&!t.qualified)
  }
  assert(!replayTrip(2,0,0,'7688658610').qualified)
  for(let i=0;i<3;i++)assert(siteProof(i,parts(i).replace('3','*')).caught)
  assert(!siteProof(0,'*')&&!siteProof(2,'022*')&&!replayTrip(0,0,0,'4'))
  const x=(stars,steps)=>({stars,steps})
  assert(compare(merit(0,[x(2,6),x(1,4)],0),merit(0,[x(3,3)],0))<0)
  assert(compare(merit(1,[x(2,5),x(3,7)],7),merit(1,[x(3,3),x(3,4)],3))<0)
})
test('V048 R4 · confirmed results, twelve stars, equipment, personal best, restart and receipt review',async t=>{
  const file=join(mkdtempSync(join(tmpdir(),'fleet-')),'test.sqlite')
  const h=setup(t,zero,file),{q}=await crew(h)
  fail(()=>q.act('wear',{group:0,start:zero,slot:0}),'NO_PRIZE')
  assert.equal(q.play(0,1,'023474186').ack.run.status,'missed')
  assert.equal(q.desk().periods[0].award.mask,0)
  const early=q.play(0,0,'01220')
  for(const k of [2,1,3,0])q.play(0,k)
  const first=q.desk().periods[0]
  assert.equal(first.previous.id,early.ack.run.id)
  assert.deepEqual(merit(0,first.best,0),[12,4,4,-27])
  const worse=q.play(0,0,'01220')
  assert.equal(worse.ack.run.gain,false)
  assert.deepEqual(worse.periods[0].best,first.best)
  q.act('wear',{group:0,start:zero,slot:0})
  h.restart()
  assert(q.desk().fitted[0].complete)
  const db=new DatabaseSync(file)
  t.after(()=>db.close())
  db.prepare("UPDATE fleet_card SET best='[null,null,null,null]' WHERE g=0").run()
  const review=q.act('review',{run:first.best[0].id,reason:2})
  assert.equal(review.ack.run.verdict,'fixed')
  assert(review.periods[0].award.complete)
  const id=first.best[2].id
  const move=db.prepare('SELECT * FROM fleet_move WHERE run=? AND step=1').get(id)
  db.prepare('DELETE FROM fleet_move WHERE run=? AND step=1').run(id)
  const stop=q.act('review',{run:id,reason:1})
  assert(!stop.periods[0].canStart&&q.board().review)
  fail(()=>q.open(0,0),'PERIOD')
  db.prepare('INSERT INTO fleet_move VALUES (?,?,?,?)').run(id,1,move.code,move.at)
  assert(q.desk().periods[0].canStart)
  assert.equal(q.desk().fitted.length,1)
})
test('V048 P1 · no imported pets, partial repairs persist, real assist or no credit, three photos',async t=>{
  const h=setup(t,zero,join(mkdtempSync(join(tmpdir(),'fleet-site-')),'test.sqlite')),{q}=await crew(h),x=(await crew(h)).q
  fail(()=>q.open(2,0),'SITE')
  let s=q.play(1,0).sites[0]
  fail(()=>q.repair(s,3),'SITE')
  fail(()=>x.repair(s,2),'NO_RUN')
  const id=rid()
  q.repair(s,2,{rid:id})
  assert(q.repair(s,2,{rid:id}).ack.repeated)
  fail(()=>q.repair(s,2),'SITE')
  h.restart()
  s=q.desk().sites[0]
  assert.equal(s.path,'2')
  for(const d of parts(0).slice(1))s=q.repair(s,d).sites[0]
  assert(s.caught)
  fail(()=>q.open(1,0),'SITE')
  fail(()=>q.repair(s,3),'SITE')
  assert.equal(q.play(2,0,'7688658610').ack.run.status,'missed')
  assert(!q.desk().periods[1].best[0])
  for(let i=0;i<3;i++){
    if(i)q.catchPet(i)
    assert(q.play(2,i).ack.run.moment>0)
  }
  const before=q.desk().periods[1]
  assert.deepEqual(merit(1,before.best,before.cert),[3,3,9,-23])
  assert(before.award.complete)
  q.play(2,0,'700275118632')
  assert.deepEqual(q.desk().periods[1].best,before.best)
  q.act('wear',{group:1,start:zero,slot:2})
  assert.equal(q.desk().fitted[0].slot,2)
  fail(()=>x.act('wear',{group:1,start:zero,slot:2}),'NO_PRIZE')
  assert.equal(x.desk().periods[1].cert,0)
})
test('V048 F1 · separate opt-in, one live game across all boards, stale devices and duplicate final moves',async t=>{
  const h=setup(t),a=await h.family(),u=await a.join(),q=player(u),r=player(await a.join())
  await a.enable()
  assert(!q.desk().allowed)
  fail(()=>q.open(0,0),'FLEET_OFF')
  await allow(a)
  const w=u.open()
  fail(()=>q.open(1,0),'IN_PLAY')
  u.act('quit',{run:w.id,step:0})
  const b=q.open(0,0)
  fail(()=>u.open(),'IN_PLAY')
  fail(()=>q.move(b,3),'TARGET')
  fail(()=>q.move(b,2,{stars:3}),'INVALID')
  fail(()=>q.move(b,2,{step:1}),'STEP')
  fail(()=>q.move(b,2,{lane:3}),'INVALID')
  fail(()=>q.move(b,2,{tool:1}),'INVALID')
  const first=q.move(b,2).active
  fail(()=>r.move(b,2),'STEP')
  const last=r.move(first,1).active,id=rid()
  const fin=q.move(last,0,{rid:id})
  assert(fin.ack.run.gain&&r.move(last,0,{rid:id}).ack.repeated)
  fail(()=>q.move(last,2,{rid:id}),'REUSED')
  fail(()=>q.move(last,0),'STEP')
  const x=q.open(0,1)
  await allow(a,a.first,false)
  fail(()=>q.move(x,2),'FLEET_OFF')
  await allow(a)
  fail(()=>q.move(x,2),'STEP')
  assert(u.desk().allowed)
})
test('V048 T1 · partial month, leap year, closing window, arrival across quarter, permanent album',async t=>{
  const feb=periodAt(0,Date.UTC(2024,1,29))
  assert.equal(feb.until-feb.start,29*86400000)
  const h=setup(t,zero+1),{a,q}=await crew(h)
  assert(q.desk().periods.every(p=>p.trial))
  q.play(0,0);q.catchPet(0);q.play(2,0)
  const end=periodAt(1,zero).until
  h.at(end-roundMs)
  const r=player(await a.join())
  fail(()=>r.open(2,0),'PERIOD')
  fail(()=>r.open(0,1),'PERIOD')
  const s=r.play(1,1).sites[1]
  h.at(end)
  h.tick()
  assert.equal(r.desk().periods[1].cert,1)
  assert.equal(r.desk().periods[1].award.mask,0)
  assert.equal(r.desk().periods[0].award.mask,0)
  assert.equal(r.desk().sites[1].run,s.run)
  for(const d of parts(1))r.repair(r.desk().sites[1],d)
  const old=r.call('past',{group:1,start:zero})
  assert.equal(old.cert,1)
  assert.equal(old.award.mask,1)
  assert.equal(r.desk().periods[1].cert,3)
  assert(r.play(2,1).ack.run.gain)
  assert.equal(r.call('album',{group:1,page:0}).items.length,2)
  const b=r.open(0,0)
  h.at(end+roundMs)
  fail(()=>r.move(b,2),'PERIOD')
  assert(!r.desk().active)
  h.at(end-1)
  fail(()=>r.desk(),'CLOCK')
})
test('V048 P2 · separate monthly, total, single-species publication, ties and historical withdrawal',async t=>{
  const h=setup(t),people=await seed(h,9),q=people[0]
  for(const k of [0,1,2,3,4])assert(q.board(k).hidden)
  const {q:r,a}=await crew(h)
  r.play(0,0);r.catchPet(0);r.play(2,0)
  for(const k of [0,1,2]){
    const b=r.board(k,zero,0)
    assert.equal(b.me.tied,10)
    assert(!/pid|email|line|家里的船|@|slot|run|星帆林/.test(JSON.stringify(b)))
  }
  assert(r.board(3).hidden)
  r.act('hide',{group:0})
  assert(r.board(0).hidden&&r.board(1).me)
  await allow(a)
  r.play(0,1)
  assert.equal(q.board(0).me.rank,2)
  assert.equal(r.board(0).me.rank,1)
  const end=periodAt(0,zero).until
  h.at(end);h.tick()
  const after=player(await a.join())
  assert.equal(after.call('past',{group:0,start:zero}).final[0],1)
  after.act('hide',{group:0})
  assert(after.board(0,zero).hidden)
  assert.equal(after.call('past',{group:0,start:zero}).final[0],1)
})
test('V048 P3 · ties cross pages, stale page resets, no historical republication, disabled player stays private',async t=>{
  const h=setup(t)
  const list=await seed(h,30,false)
  const email='winter@example.org',a=await h.family(email)
  await allow(a)
  const p=player(await a.join())
  p.play(0,0)
  const top=p.board(0,zero,0)
  assert.equal(top.rows.length,30)
  assert.equal(top.me.tied,31)
  assert.equal(p.board(0,zero,1,top.version).rows[0].rank,1)
  list[0].play(0,1)
  const refreshed=p.board(0,zero,1,top.version)
  assert(refreshed.reset&&refreshed.me.rank===2&&refreshed.rows.length<=5)
  h.at(periodAt(0,zero).until)
  h.tick()
  const q=player(await a.join())
  assert.equal(q.call('past',{group:0,start:zero}).final[0],2)
  q.act('hide',{group:0})
  const manager=h.client()
  const info=await manager.auth('login',{email,password:pass,device:0})
  await manager.auth('fleetPermit',{player:a.first,roster:info.roster,enabled:true,month:true,wild:true})
  assert(q.desk().month)
  assert.equal(q.board(0,zero).me,null)
  await manager.auth('add',{name:'留守',icon:2})
  q.open(1,2)
  await manager.auth('archive',{player:a.first,off:true})
  fail(()=>q.desk(),'STALE')
  await manager.auth('archive',{player:a.first,off:false})
  const rejoined=player(await a.join())
  assert(!rejoined.desk().allowed)
})
test('V048 early closing window and independent approvals leave the other board accessible',async t=>{
  const h=setup(t),{q,a}=await crew(h)
  await allow(a,a.first,true,false,true)
  const open=q.desk()
  assert(!open.month&&open.wild)
  h.at(open.periods[0].until-roundMs)
  const r=player(await a.join())
  assert(!r.desk().periods[0].canStart)
  assert(r.desk().periods[1].canStart)
  r.catchPet(2)
  assert(r.play(2,2).ack.run.gain)
  assert.equal(r.desk().periods[0].award.mask,0)
})
