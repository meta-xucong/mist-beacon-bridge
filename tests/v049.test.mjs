import {test} from 'node:test'
import assert from 'node:assert/strict'
import {mkdtempSync} from 'node:fs'
import {join} from 'node:path'
import {tmpdir} from 'node:os'
import {DatabaseSync} from 'node:sqlite'
import {rid} from './v047-fixture.mjs'
import {setup,sailor,grant,wrap,zero,school,fight,open,circuit,lines} from './v049-fixture.mjs'
import {trace} from '../src/domain/regatta.ts'
import {day,tryCard,assemble,tier,nextRank,earnedBadges,compareFinish,qualified,verdict,strength,draftPool,witnesses,training} from '../src/domain/ladder.ts'
const file=()=>join(mkdtempSync(join(tmpdir(),'port-duels-')),'test.sqlite')
const fails=(fn,name)=>assert.throws(fn,e=>e.message===name)
const board=(a,season=zero)=>a.board(season,0)
test('T120 · every secret draft has four fair outcomes and truly different halves',()=>{
  let total=0
  const seen=new Set()
  for(const boss of [0,1])for(const w of [0,1]){
    const pool=draftPool(boss,w)
    assert(pool.length>300)
    total+=pool.length
    for(const [left,right] of pool){
      assert.notEqual(left[0].chart,left[1].chart)
      assert.notEqual(right[0].chart,right[1].chart)
      for(const x of left)for(const y of right){
        const map=assemble(x,y),key=JSON.stringify([w,map])
        if(seen.has(key))continue
        seen.add(key)
        assert.equal(x.chart%2,boss);assert.equal(y.chart%2,boss)
        for(const [phase,h] of [x,y].entries())for(let k=0;k<3;k++){
          const first=tryCard(h,phase,w,k)
          assert.equal(first.left[k],Math.max(0,+first.left[k]))
          assert.equal(first.col,h.lamp)
          assert.equal(first.aim,k)
        }
        const gold=witnesses(x.chart,y.chart,w).map(r=>trace(map,w,r.line))
        assert(gold.every(r=>r.stars===3))
        assert(gold.some(r=>r.lights===2)&&gold.some(r=>r.lights<2))
      }
    }
  }
  assert.equal(total,9169);assert.equal(seen.size,470)
})
test('T120 · signed rounding, tie, finish, light, steps, withdrawal, threshold and ranks',()=>{
  assert.deepEqual([0,899,900,999,1000,1099,1100,1200,1300,9999].map(tier),[0,0,1,1,2,2,3,4,5,5])
  assert(!qualified(4,4)&&!qualified(6,2)&&qualified(5,3))
  assert.deepEqual([0,899,900,999,1000,1057,1099,1100,1200,1299,1300,9999].map(n=>nextRank(n)?.left??null),
    [900,1,100,1,100,43,1,100,100,1,null,null])
  assert.deepEqual([0,900,1000,1100,1200,1300].map(n=>nextRank(n)?.name??null),
    ['扬帆','破浪','领航','追星','灯塔大师',null])
  assert.deepEqual([0,900,1000,1100,1200,1300].map(earnedBadges),[1,3,7,15,31,63])
  assert.equal(strength(4,60),4)
  assert.equal(strength(-6,20),0)
  for(let i=-160;i<=160;i++)assert.equal(strength(1000+i,1000)+strength(1000-i,1000),24)
  const a={won:true,stars:3,lights:2,steps:6},b={...a,won:false}
  const score=y=>verdict(1000,1000,a,y)
  assert.deepEqual(verdict(0,0,a,b).delta,[0,0])
  assert(compareFinish(a,b).ahead&&!compareFinish(b,a).ahead)
  assert.deepEqual(score(a),{counts:true,reason:-1,delta:[0,0]})
  assert.deepEqual(score(b).delta,[12,-12])
  assert.equal(score({...a,stars:2,steps:4}).reason,1)
  assert.equal(score({...a,lights:1,steps:5}).reason,2)
  assert.equal(score({...a,steps:7}).reason,3)
  assert(!verdict(1000,1000,b,b).counts)
  assert.deepEqual(score(null),{counts:false,reason:4,delta:[12,-12]})
  assert.deepEqual(verdict(1000,1000,null,null).delta,[-12,-12])
})
test('F1 · isolated consent, family exclusion, mutual exclusion, hidden draft and idempotent last hit',async t=>{
  const h=setup(t),a=await sailor(h),b=await sailor(h)
  await a.a.enable()
  const pid=await a.a.add('另一艘')
  const twin=wrap(await a.a.join(pid))
  fails(()=>twin.act('join',{season:zero}),'RACE_OFF')
  fails(()=>twin.act('train',{line:school}),'RACE_OFF')
  await grant(a.a,pid)
  fails(()=>twin.join(),'CLOSED')
  fails(()=>twin.act('train',{line:'0'}),'TRAIN')
  twin.act('train',{line:school})
  a.join();twin.join()
  assert.equal(twin.live().state,'queue')
  fails(()=>a.c.open(),'IN_PLAY')
  twin.act('leave',{run:twin.live().id})
  b.join()
  const ready=b.live(),run=ready.id
  assert.deepEqual(Object.keys(ready).sort(),['deadline','id','ready','state','weapon'])
  a.ready();b.ready()
  const left=a.live()
  assert.equal(left.cards.length,2)
  assert.notEqual(left.side,b.live().side)
  fails(()=>twin.call('report',{run}),'NO_RUN')
  fails(()=>a.act('pick',{run,choice:2}),'STEP')
  a.pick()
  assert.equal(b.live().choice,null)
  assert(!('map' in b.live()))
  fails(()=>a.pick(1),'STEP')
  b.pick()
  const r=a.live(),w=lines(r.map,r.weapon)
  assert.deepEqual(b.live().map,r.map)
  fails(()=>a.act('move',{run,aim:0,step:0,score:999}),'INVALID')
  fails(()=>a.fire(r,3),'INVALID')
  a.play(w.gold)
  assert(!('rival' in b.live())&&!b.desk().last)
  fails(()=>a.call('report',{run}),'NO_RUN')
  b.play(w.silver.slice(0,-1))
  const k={rid:rid(),run,aim:+w.silver.at(-1),step:5}
  const v=b.act('move',k)
  assert.equal(v.card.points,988)
  assert.equal(v.last.reason,2)
  assert(!('line' in v.last.rival))
  assert(b.act('move',k).ack.repeated)
  fails(()=>b.act('move',{...k,aim:(k.aim+1)%3}),'REUSED')
  fails(()=>b.act('move',{...k,rid:rid()}),'STEP')
  fails(()=>twin.call('report',{run}),'NO_RUN')
  assert.equal(a.desk().card.points,1012)
  assert.equal(a.desk().card.games,1)
  a.join();b.join();assert.equal(a.live().state,'queue')
  h.at(zero+40000);assert.equal(a.live(),null)
})
test('T2 · ready timeout x3, idle exit, selected default, disconnect and restart',async t=>{
  const h=setup(t,zero,file()),a=await sailor(h),b=await sailor(h)
  for(let turn=0;turn<3;turn++){
    a.join();b.join();b.ready()
    h.at(h.now()+20000);assert.equal(a.live(),null)
  }
  fails(()=>a.join(),'CLOSED')
  assert.equal(a.desk().left,6)
  h.at(h.now()+300000);a.join();b.join();a.ready();b.ready()
  const set=a.live();b.pick(1)
  h.at(h.now()+30000);h.restart()
  assert.equal(a.live().choice,set.fallback)
  const m=b.live(),gold=lines(m.map,m.weapon).gold
  a.play(gold);b.fire(m,+gold[0]);h.restart();assert.equal(b.live().line,gold[0])
  h.at(m.deadline);assert.equal(a.desk().last.reason,4)
  assert.equal(b.desk().card.points,988)
  assert.equal(a.desk().card.games,0)
  h.at(h.now()+day);open(a,b)
  h.at(h.now()+301000);h.restart()
  assert(a.desk().last.void)
  assert.equal(a.desk().left,6)
})
test('T3 · simultaneous withdrawal, parent stop, erase, rematch windows, period and service close',async t=>{
  let cutoff=Infinity
  const h=setup(t,zero+1,':memory:',()=>cutoff),a=await sailor(h),b=await sailor(h)
  assert(a.desk().card.trial)
  open(a,b);a.quit();b.quit()
  assert.equal(a.desk().card.points,988);assert.equal(b.desk().card.points,988)
  h.at(zero+day+1);fight(a,b)
  h.at(zero+2*day+1);a.join();b.join();assert.equal(b.live().state,'queue')
  h.at(zero+7*day+1);open(a,b);cutoff=h.now();assert(a.desk().last.void)
  fails(()=>a.join(),'CLOSED')
  cutoff=Infinity
  open(a,b);a.a.manager=h.client();await a.a.manager.auth("login",a.a.credentials);await grant(a.a,a.a.first,false)
  const r=b.live();b.play(lines(r.map,r.weapon).gold)
  assert(!b.desk().last.counts)
  const end=b.desk().card.until
  h.at(end-359999);Object.assign(b,wrap(await b.a.join()));fails(()=>b.join(),'CLOSED')
  h.at(end);assert(!b.desk().card.trial);assert.equal(b.desk().card.points,1000)
})
test('F3 · qualification, score correction, same operator rejected, archive and season trophies',async t=>{
  const h=setup(t),a=await sailor(h)
  const list=[]
  for(let i=0;i<6;i++)list.push(fight(a,await sailor(h)))
  const d=a.desk(),start=d.card.start
  assert.equal(d.card.games,6)
  assert(d.card.mask)
  fails(()=>a.join(),'CLOSED')
  fails(()=>a.act('wear',{season:start,level:5}),'NO_PRIZE')
  a.act('wear',{season:start,level:tier(d.card.peak)})
  const run=list[5].id
  assert.equal(a.act('appeal',{run,reason:1}).last.review,'verified')
  assert(!h.review(run,'first','reverse'))
  fails(()=>h.review(run,'first','reverse'),'INVALID')
  assert(h.review(run,'second','reverse'))
  assert.equal(a.desk().card.points,d.card.points-list[5].delta)
  assert.equal(a.desk().card.games,5)
  fails(()=>h.review(run,'third','reverse'),'INVALID')
  const id=list[4].id
  a.act('appeal',{run:id,reason:0})
  h.review(id,'first','reverse');h.review(id,'second','reverse')
  assert.equal(a.desk().card.mask,0);assert(!a.desk().worn)
})
test('F4 · ten anonymous ranked players, published thresholds, ties across pages, consent and history',async t=>{
  const h=setup(t),list=await circuit(h,31)
  const [a,b]=list
  const page=board(a)
  assert.equal(page.rows.length,30)
  assert.equal(page.rows[0].tied,31)
  assert.equal(a.board(zero,1,page.version).rows.length,1)
  assert.equal(a.board(zero,1,page.version).rows[0].rank,1)
  assert(!('pid' in page.rows[0]))
  assert.equal(a.desk().card.mask,7)
  a.act('wear',{level:2,season:zero})
  b.act('hide')
  assert(a.board(zero,1,page.version).reset)
  assert(!b.board().rank)
  h.at(a.desk().card.until)
  for(const player of list.slice(0,23))Object.assign(player,wrap(await player.a.join()))
  assert.equal(a.desk().card.games,0)
  assert.equal(a.desk().worn.level,2)
  assert.equal(a.desk().trophies[0].final,1)
  for(const p of list.slice(2,22))p.act('hide')
  assert.equal(board(a).rows.length,10)
  list[22].act('hide')
  assert.equal(board(a).rows.length,0)
  b.a.manager=h.client();await b.a.manager.auth('login',b.a.credentials)
  await grant(b.a)
  assert.equal(board(a).rows.length,0)
  assert.equal(a.desk().trophies[0].final,1)
  assert.equal(board(a,a.desk().card.start).rows.length,0)
})
test('F4 · invalid action receipt holds the season; correction never awards results twice',async t=>{
  const f=file(),h=setup(t,zero,f),a=await sailor(h),b=await sailor(h)
  const {id}=fight(a,b)
  const db=new DatabaseSync(f)
  db.prepare('DELETE FROM duel_action WHERE run=? AND side=0 AND step=0').run(id)
  db.close()
  const d=a.act('appeal',{run:id,reason:2})
  assert.equal(d.card.state,'review')
  h.review(id,'one','reverse');h.review(id,'two','reverse')
  assert.equal(a.desk().card.state,'open')
  assert.equal(a.desk().card.points,1000)
  assert.equal(b.desk().card.points,1000)
})

test('T2 · both peers must wait before the wider band, and no phantom offer',async t=>{
  const f=file(),h=setup(t,zero,f),a=await sailor(h),b=await sailor(h)
  const db=new DatabaseSync(f)
  a.join();a.act('leave',{run:a.live().id})
  db.prepare('UPDATE duel_card SET points=1081 WHERE pid=?').run(a.a.first)
  db.close()
  a.join();h.at(zero+2000);b.join()
  for(let i=5;i<=15;i+=5){
    h.at(zero+i*1000)
    assert.equal(a.live().state,'queue');assert.equal(b.live().state,'queue')
  }
  h.at(zero+17000)
  assert.equal(a.live().state,'ready')
  a.act('leave',{run:a.live().id})
  assert.equal(b.live(),null)
  b.join();h.at(h.now()+40000)
  assert.equal(b.live(),null)
  assert.equal(b.desk().left,6)
})
test('F3 · closing an account while in play settles once and the rival can still review',async t=>{
  const h=setup(t),a=await sailor(h),b=await sailor(h)
  const m=open(a,b)
  const {roster}=await a.a.manager.auth('status')
  await a.a.manager.auth('close',{roster,confirm:true,password:a.a.credentials.password})
  const r=b.play(lines(m.map,m.weapon).gold)
  assert.equal(r.last.reason,4);assert.equal(r.card.points,1012)
  assert.equal(r.card.games,0)
  assert.equal(b.act('appeal',{run:m.id,reason:2}).last.review,'verified')
  fails(()=>a.desk(),'STALE')
})
