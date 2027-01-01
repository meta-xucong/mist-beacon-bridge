// Build an evidence page only from the two isolated runs on the shipped HTML.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {readFileSync,writeFileSync,existsSync} from 'node:fs'
import {example} from '../src/ui/portGuide.ts'
import {stars,board,isBossPort,havens} from '../src/domain/homeward.ts'
import {drift,shortestCatch} from '../src/domain/lanterns.ts'
const root='artifacts/v0994/'
const get=name=>readFileSync(root+name,'utf8').replace(/\r/g,'')
const list=(dir,key)=>get(dir+key+'.ndjson').trim().split('\n').map(line=>JSON.parse(line))
const hash=name=>createHash('sha256').update(readFileSync('dist/'+name)).digest('hex')
const html=hash('雾海灯塔队-V0.99.4.html'),zip=hash('mist-beacon-bridge-v0.99.4-full.zip')
for(const name of ['account-game.html','雾海灯塔队-个人题库.html'])assert.equal(html,hash(name))
const data={html,zip,profiles:[]}
const count=(rows,k)=>rows.reduce((s,r)=>s+r[k],0)
const doc=get('../../scripts/polish994.html')
const ledger=[]
for (const [type,dir] of [['touch','touch-fast'],['desktop','desktop-escort']]){
 const folder='verified/'+dir+'/',prior='../v0993/'+folder
 const log=get(type+'-verified.log')
 for(const phrase of ['V0.99.4','PASS 4-6','PASS 11 ports','9 ordinary port trials','PASS T143','PASS shipped HTML'])assert.ok(log.includes(phrase),phrase)
 if(type==='touch')assert.match(log,/PASS T149/)
 const route=list(folder,'route'),sea=list(folder,'tidal'),items=list(folder,'items')
 assert.equal(new Set(route.map(q=>q.node)).size,24)
 assert.equal(new Set(sea.map(q=>q.i)).size,11)
 assert.equal(route.at(-1).fam,10)
 const old=list(prior,'route')
 for(const k of ['route','tidal','items'])assert.deepEqual(list(folder,k),list('pass1/'+dir+'-',k))
 assert.deepEqual(route.map(r=>[r.node,r.questions,r.turns,r.shots,r.boats,r.treasure,r.cap]),old.map(r=>[r.node,r.questions,r.turns,r.shots,r.boats,r.treasure,r.cap]))
 assert.deepEqual(items.map(q=>q[2]),list(prior,'items').map(q=>q[2]))
 assert.deepEqual(sea.map(({run,...r})=>r),list(prior,'tidal'))
 const record={dir,type,stages:route.length,questions:items.length,turns:count(route,'turns'),pets:route.at(-1).fam,ports:sea.length,stars:count(sea,'stars'),pearls:count(sea,'pearls'),logs:[]}
 for(const {run,i,log,step,hearts} of sea){
   assert.equal(run.log,log)
   const win=board(i,run)
   assert.ok(win.won)
   if(isBossPort(i))continue
   const focus=example(i,run,24,hearts<3?1:2,undefined,undefined,true),a=focus.actual,t=focus.alternative
   assert.ok(focus.routes.length)
   const prefix=log.slice(0,focus.before.step*3)
   assert.deepEqual(board(i,{...run,log:prefix}),focus.before)
   for(const p of focus.routes){
     assert.deepEqual(board(i,{...run,log:prefix+p.f+p.target+p.tool}),p.after)
     assert.ok(log.match(/.../g).some(s=>+s[0]===p.f))
   }
   const saved=t?.after.won&&stars(t.after)===3?step-t.after.step:0
   const summary={i,port:havens[i],turn:focus.before.step+1,n:step,alternatives:focus.routes.length,old:a.hit.label,trial:t?.hit.label,saved,heart:t?t.after.hearts-a.after.hearts:0,pearl:t?t.after.pearls-a.after.pearls:0}
   record.logs.push(summary)
   ledger.push({type,...summary,prefix,star:stars(win),run})
 }
 record.later=record.logs.filter(q=>q.turn>1).length
 record.faster=record.logs.filter(q=>q.saved>0).length
 data.profiles.push(record)
}
const six=JSON.parse(get('verified/touch-fast/six-save.json')).voyage.lanterns.best
data.crowns=Object.values(six).filter(t=>shortestCatch(t.water,drift(t))).length
assert.equal(data.crowns,6)
const proof=JSON.parse(get('proof/branches.json'))
data.lanterns=JSON.parse(get('lanterns.json'))
assert.equal(data.lanterns.newPaths,61404)
assert.equal(data.lanterns.unique,162)
assert.equal(data.lanterns.rosters,6138)
assert.equal(data.lanterns.album,60)
assert.ok(data.lanterns.detours>0)
assert.match(get('replay-final.log'),/PASS uneven relay/)
assert.match(get('upgrade.log'),/PASS old crossing resumed/)
assert.equal(proof.length,4)
for(const q of proof){
 const test=data.profiles[0].logs.find(x=>x.i===q.i)
 assert.equal(test.saved,1)
 assert.ok(get('faster.log').includes('PASS official port '+q.i+' '+q.old+' '+q.end+' '+q.code))
 assert.equal(ledger.find(x=>x.i===q.i).run.log,q.original)
 for(const prefix of ['prepare','faster'])assert.ok(existsSync(root+'proof/'+prefix+'-'+q.i+'.png'))
}
const tests=get('suite-final.log')
data.passed=Number(tests.match(/ℹ pass (\d+)/)?.[1])
assert.ok(data.passed>=687&&/ℹ fail 0/.test(tests))
assert.ok(get('replay-final.log').includes('PASS 50 browser states'))
assert.match(get('ports.log'),/PASS 2 rehearsals reversible/)
assert.match(get('ui-final.log'),/PASS P1/)
assert.match(get('knot.log'),/PASS 10 reloads/)
const pics=Array.from(doc.matchAll(/data-(?:shot|right)="([^"]+)"/g),m=>m[1])
for (const name of pics)assert.ok(existsSync(root+name),name)
for(const {i} of data.profiles[0].logs)for(const mode of ['touch-fast/two-review-','original-touch-'])assert.ok(existsSync(root+'verified/'+mode+i+'.png'))
writeFileSync(root+'summary.json',JSON.stringify(data,null,2))
writeFileSync(root+'forks.json',JSON.stringify(ledger,null,2))
writeFileSync(root+'index.html',doc.replace('__DATA__',JSON.stringify(data)))
for(const {logs,...result} of data.profiles)console.log(result,logs.map(x=>x.turn))
console.log(data.passed,'tests',ledger.length,'reviews',pics.length,'gallery images',html,zip)
