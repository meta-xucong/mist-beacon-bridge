// Usage from the repository root after both isolated full games and the UI checks.
import {readFileSync,writeFileSync,existsSync} from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
const root='artifacts/v0993/'
const read=k=>readFileSync(root+k,'utf8').replace(/\r/g,'')
const get=k=>JSON.parse(read(k))
const records=(dir,k)=>read(dir+k+'.ndjson').trim().split('\n').map(row=>JSON.parse(row))
const sum=(rows,k)=>rows.reduce((n,r)=>n+(r[k]||0),0)
const hash=k=>createHash('sha256').update(readFileSync('dist/'+k)).digest('hex')
const pack='雾海灯塔队-V0.99.3.html'
const zip='mist-beacon-bridge-v0.99.3-full.zip'
const digest=hash(pack)
assert.equal(digest,hash('雾海灯塔队-个人题库.html'))
assert.equal(digest,hash('account-game.html'))
const tests=read('suite-final.log')
const passed=Number(tests.match(/ℹ pass (\d+)/)?.[1])
const ready=passed>=681&&/ℹ fail 0/.test(tests)
const proof=read('rules.log')
const rows=JSON.parse(proof.match(/^SHORE_DATA (.*)$/m)[1])
const [,patterns,maxBonus,maxSpeed,alternatives]=proof.match(/SHORE_FIXED (\d+) (\d+) (\d+) (\d+)/).map(Number)
const data={version:'0.99.3',files:{html:digest,zip:hash(zip)},rules:{patterns,maxBonus,maxSpeed,alternatives,rows},passed,layout:[],runs:{}}
assert.match(read('ports.log'),/PASS 2 rehearsals reversible/)
assert.match(read('ui-final.log'),/PASS P1/)
assert.match(read('knot.log'),/PASS 10 reloads/)
assert.equal(rows.length,15)
assert.equal(sum(rows.map(q=>({fast:q.scene[1]})),'fast'),15)
const labels=get('experience/icons.json'),early=get('experience/icons-before.json')
assert.equal(labels.length,30)
assert.ok(labels.every(q=>q.label.endsWith('，接手')))
assert.equal(early.length,30)
data.portraits={before:early.filter(q=>q.lead==='light'&&q.sweep).length,now:labels.filter(q=>q.lead==='light'&&q.sweep).length}
assert.deepEqual(data.portraits,{before:11,now:7})
const choices=get('experience/choices.json')
data.choices=Object.fromEntries(['mentor','team'].map(mode=>{
 const set=choices.filter(q=>q.mode===mode)
 assert.equal(set.length,15)
 return [mode,{questions:sum(set,'questions'),gain:sum(set,'gain'),mentor:set.filter(q=>q.target).length}]
}))
assert.deepEqual(data.choices,{mentor:{questions:15,gain:90,mentor:15},team:{questions:15,gain:165,mentor:0}})
const before=get('experience/before.json')
const after=get('experience/after.json')
assert.equal(before.length,30)
for(const [idx,item] of after.entries()){
 const old=before[idx]
 const {i,W,H,keys}=item
 assert.deepEqual([old.i,old.W,old.H],[i,W,H])
 assert.ok(keys.length<old.keys.length)
 assert.ok(!keys.some(k=>/^(shadow-assist-|bring-)/.test(k)))
 const modes=i===10?['','-crew','-kit']:['']
 for(const mode of modes){
  const controls=get('experience/after-'+i+'-'+W+mode+'.json').filter(r=>!r.disabled)
  for(const [j,r] of controls.entries()){
    assert.ok(r.x>=-1&&r.y>=-1&&r.x+r.w<=W+1&&r.y+r.h<=H+1,[i,W,mode,r.id].join('/'))
    for(const t of controls.slice(0,j)){
      const overlap=(d,m)=>Math.min(r[d]+r[m],t[d]+t[m])-Math.max(r[d],t[d])
      assert.ok(overlap('x','w')<=1||overlap('y','h')<=1,[i,W,mode,r.id,t.id].join('/'))
    }
  }
 }
 data.layout.push({i,W,H,before:old.keys.length,after:keys.length})
}
for(const name of ['touch-fast','desktop-escort']){
 const dir='verified/'+name+'/',prior='../v0992/verified/'+name+'/'
 const land=records(dir,'route'),sea=records(dir,'tidal'),items=records(dir,'items')
 const prev=records(prior,'route'),was=records(prior,'items')
 const log=read(name.split('-')[0]+'-verified.log')
 assert.match(log,/PASS shipped HTML from new game to all 24 island battles, 10 pets and 11 ports/)
 assert.match(log,/PASS T143/)
 assert.equal((log.match(/^WAVE /gm)||[]).length,9)
 if(name==='touch-fast')assert.match(log,/PASS T149/)
 assert.equal(new Set(land.map(r=>r.node)).size,24)
 assert.equal(land.at(-1).fam,10)
 assert.equal(new Set(sea.map(r=>r.i)).size,11)
 assert.deepEqual(land.map(r=>r.questions),prev.map(r=>r.questions))
 assert.deepEqual(land.slice(0,6),prev.slice(0,6))
 assert.deepEqual(sea,records(prior,'tidal'))
 for(const field of ['route','tidal','items']){
  assert.deepEqual(records(dir,field),records('experience/'+name+'-first-',field))
 }
 assert.deepEqual(items.map(x=>x[2]),was.map(x=>x[2]))
 assert.equal(items.length,35)
 const ordinary=land.filter(r=>/^[234]-[1-5]$/.test(r.node))
 assert.equal(ordinary.length,15)
 assert.ok(ordinary.every(x=>x.boats===2))
 data.runs[name]={fights:land.length,turns:sum(land,'turns'),oldTurns:sum(prev,'turns'),pets:land.at(-1).fam,questions:items.length,
   quick:ordinary.filter(r=>r.turns===3).length,bonus:ordinary.filter(r=>r.treasure).length,
   ports:sea.length,stars:sum(sea,'stars'),pearls:sum(sea,'pearls'),full:sea.filter(r=>r.hearts===3).length,
   ordinary:ordinary.map(({node,shots,actors,turns,questions,treasure,boats})=>({node,shots,actors,turns,questions,treasure,boats}))}
}
assert.ok(ready,'The final regression suite is still incomplete')
const report=JSON.stringify(data,null,2)
writeFileSync(root+'summary.json',report)
const doc=read('../../scripts/polish993.html')
const pictures=[...doc.split('<script')[0].matchAll(/(?:src="|data-pic=")([^"]+\.png)"/g)].map(s=>s[1])
for(const n of [2,3,4])for(let k=1;k<=6;k++){
 for(const build of ['','../v0992/']){
  const base=build+'verified/touch-fast/'
  pictures.push(base+(k===6?'battle-':'choose-')+n+'-'+k+(k===6?'':'-0')+'.png')
 }
 pictures.push('verified/touch-fast/win-'+n+'-'+k+'.png')
}
for(const f of pictures)assert.ok(existsSync(root+f),f)
writeFileSync(root+'index.html',doc.replace('__DATA__',report))
for(const [name,q] of Object.entries(data.runs))console.log(name,q.turns,q.questions,q.quick,q.bonus,q.stars,q.pearls,q.full)
console.log('Verified',pictures.length,'images, 30 matched board comparisons, 40 layouts and',passed,'tests')
