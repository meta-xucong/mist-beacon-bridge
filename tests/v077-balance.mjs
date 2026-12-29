import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {ringTrack,traceRing,nextSpot,spent,compass} from '../src/domain/starRing.ts'
const ports=['1-3','1-4','1-5',...[2,3,4].flatMap(i=>[1,2,3,4,5].map(j=>i+'-'+j))]
const rows=[]
for(const long of [false,true]){
 const total={size:long?6:3,games:0,legal:long?2304:48,forks:0,trap:0,fixed:0,greedy:0,lookAhead:0,solutions:0}
 const layouts=new Set(),visible=new Set(),all=new Map()
 for(const node of ports){
  let prior=''
  for(let round=0;round<128;round++){
    const t=ringTrack(node,round,long)
    assert.deepEqual(ringTrack(node,round,long),t)
    // The boat is always drawn at noon. Rotating the entire ring is the same board.
    const key=JSON.stringify([t.racks,t.marks.map(x=>compass(x-t.start)).sort((a,b)=>a-b)])
    visible.add(key)
    assert.notEqual(key,prior)
    prior=key;layouts.add(JSON.stringify(t))
    assert.equal(new Set([...t.marks,t.start]).size,t.size+1)
    total.games++
    let greedy='',n=0
    const first=new Set()
    function paths(pos,line,used,seen){
      if(line.length===t.size){
        n++;first.add(line[0]);all.set(line,(all.get(line)??0)+1)
        assert.equal(traceRing(t,line).lit.length,t.size)
        return
      }
      for(let digit=0;digit<6;digit++){
        const bit=1<<(digit>>1)
        if(used&bit)continue
        const j=nextSpot(t,pos,line.length,digit)
        if(!t.marks.includes(j)||seen&(1<<j))continue
        if(!line)total.forks++
        paths(j,line+digit,(line.length+1)%3?used|bit:0,seen|(1<<j))
      }
    }
    paths(t.start,'',0,0)
    assert.ok(n>0)
    let choices=0
    for(let i=0;i<t.size;i++){
      const {pos,lit}=traceRing(t,greedy)
      const fresh=[0,1,2,3,4,5].filter(d=>!spent(greedy).includes(d>>1))
      const hits=fresh.filter(d=>{
        const step=t.racks[Math.floor(i/3)][d>>1]
        const j=compass(pos+(d%2?step:-step))
        return !lit.includes(j)&&t.marks.includes(j)
      })
      if(!i){choices=hits.length;assert.ok(choices>=2)}
      greedy+=hits[0]??fresh[0]
    }
    total.trap+=Number(first.size<choices)
    total.fixed+=Number(traceRing(t,'135135'.slice(0,t.size)).lit.length===t.size)
    total.greedy+=Number(traceRing(t,greedy).lit.length===t.size)
    total.solutions+=n
    total.lookAhead++
  }
 }
 const best=Math.max(...all.values())
 rows.push({...total,bestFixed:best,layouts:layouts.size,visible:visible.size})
 assert.ok(best<total.games*.12&&total.greedy<total.games*.85&&total.trap>total.games*.5)
}
mkdirSync('artifacts/v077',{recursive:true})
writeFileSync('artifacts/v077/balance.json',JSON.stringify(rows,null,2))
console.table(rows)
