// Replay each fresh log and change only the decisions, retaining its crew,
// star companion, edition and harbour. Neither route changes the player's book.
import assert from 'node:assert/strict'
import {readFileSync,writeFileSync} from 'node:fs'
import {board,changeWatch,codeOf,emptyRoute,havens,pilotAllowed,previewRun,relayHits,stars,surge} from '../src/domain/homeward.ts'
import {wing} from '../src/domain/starBow.ts'
import {sailingChoices} from '../src/ui/portGuide.ts'

const dir=process.argv[2]??'artifacts/v080/packaged/final/touch-fast'
const data=file=>readFileSync(dir+'/'+file,'utf8').trim()
const s=JSON.parse(readFileSync(process.argv[3]??'artifacts/v080/start-touch.json','utf8'))
assert.equal(s.growth.clears.length,24)
assert.equal(Object.keys(s.growth.families).length,10)
const actual=data('tidal.ndjson').split('\n').map(r=>JSON.parse(r))
assert.equal(actual.length,11)
const owned=s.growth.families,roster=Object.keys(owned).map(codeOf),home=s.voyage.homeward??emptyRoute()
const rows=[]
const book=structuredClone(home)
book.banners??={ports:{},crew:{}}
for(const {i,log,step,pearls,stars:rank} of actual){
 const original=previewRun(home,i,roster,false,wing(s))
 const check=line=>board(i,{...original,helm:3,log:line},owned)
 const result=check(log)
 assert.ok(result?.won,havens[i])
 assert.deepEqual([result.step,result.pearls,stars(result)],[step,pearls,rank])
 const summarize=b=>({won:b.won,step:b.step,hearts:b.hearts,stars:stars(b),pearls:b.pearls,freed:b.freed})
 let line='',f=+log[0],b=check(line)
 // Same first pilot and same available roster. Choose the first legal
 // substitute only at compulsory changes. Otherwise block the direct wave.
 while(!b.end){
  const run={...original,helm:3,log:line}
  if(changeWatch(b,run)||b.step===2)f=roster.find(id=>id!==b.previous&&pilotAllowed(b,run,id))
  assert.ok(f!==undefined)
  line+=String(f)+surge(b)+'0'
  b=check(line);assert.ok(b,line)
 }
 const row={i,name:havens[i],observed:summarize(result),direct:summarize(b),line}
 if(i===4||i===10){
  let prefix=''
  while(!check(prefix).wave)prefix=log.slice(0,prefix.length+3)
  const at=check(prefix),cards=sailingChoices(at,at.previous,roster,book)
  assert.deepEqual(cards.map(c=>c.name),['护船',i===4?'断缆':'避风'])
  row.phase2=cards.map(c=>({pilot:c.f,lane:c.j,name:c.name,damage:c.hit.total,hearts:c.hit.hearts,shield:c.hit.shields,release:!!c.hit.release,shelter:!!c.hit.sheltered,pearl:c.hit.pearl}))
  assert.equal(log.slice(prefix.length,prefix.length+3),String(cards[1].f)+cards[1].j+'p')
  assert.ok(i===4?row.phase2[1].release:row.phase2[1].shelter)
  console.log(havens[i],row.phase2)
 }
 for(const {f,side} of relayHits(log))book.banners.crew[2*f+side]??={i,run:{...original,helm:3,log}}
 rows.push(row)
}
for(const key of ['observed','direct'])console.log(key,Object.fromEntries(['won','step','stars','pearls'].map(k=>[k,rows.reduce((total,r)=>total+Number(r[key][k]),0)])))
writeFileSync('artifacts/v080/ports.json',JSON.stringify(rows,null,2))
