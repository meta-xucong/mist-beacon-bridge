import assert from 'node:assert/strict'
import {caps,grade,order,reward,list,me,example,start,action,tally} from './冒险榜规则.mjs'
import {pairs,twinRun} from '../../../src/domain/twins.ts'
import {board,fire,havens,source,stars,pennantCount} from '../../../src/domain/homeward.ts'
import {twelve} from '../../../tests/v026-fixtures.mjs'

// Ordinary local play, two independent windows over a fixed public sample.
const old=me(start),next=me(start.concat(action[0]))
const rank=s=>order([...example,s]).find(x=>!x.id).rank
assert.equal(old.points,492);assert.equal(rank(old),13)
assert.equal(next.points,532);assert.equal(rank(next),9)
assert.equal(grade(492),2);assert.equal(grade(532),3)
assert.equal(reward(13,100).at(-1),'月光船帆')
assert.equal(reward(9,100).at(-1),'极光尾迹')
for(const r of [...example,old,next])r.items.forEach((v,i)=>assert(v>=0&&v<=caps[i]))
assert.deepEqual(tally(start.concat(action[0],action[0])),tally(start.concat(action[0])))
assert.equal(tally([['rare',1],['help',1,1],['help',1,1],['help',1,2],['help',1,3]]).points,80)
assert.equal(tally([['help',2,3]]).points,0)
assert.equal(tally([['stars',1,1],['stars',1,3],['stars',1,1]]).points,12)
const full=[...list('route',35),...list('family',10,3),...list('mark',4),...list('rare',3),
 ...list('help',3,1),...list('help',3,2),...list('lock',4),...list('net',2),
 ...[2,3,4].flatMap(v=>list('chart',12,v)),...list('stars',11,3),...list('flag',12)]
assert.deepEqual(tally(full),{points:1000,items:caps,season:600,kept:400})
assert.deepEqual(tally(full),tally([...full,...full].reverse()))
assert.equal(tally([]).points,0)
assert.equal(tally(full.slice(0,52)).points,400)
assert.equal(grade(0),-1);assert.equal(grade(1000),5)
for(const k of [150,300,500,700,900])assert.equal(grade(k),1+grade(k-1))
for(const f of [['stars',1,4],['points',1,999],['chart',12,1],['help',2,0],['rare',-1,1],['flag',0,0]])assert.throws(()=>tally([f]))
const ties=Array.from({length:100},(_,id)=>({...next,id,points:id<9?980:id<13?890:600}))
assert.equal(order(ties)[12].rank,10);assert.equal(order(ties)[13].rank,14)
assert.equal(reward(10,100).length,3);assert.equal(reward(11,100).length,2)
assert.equal(order(ties.slice(0,10)).length,10)
for(const key of ['visible','active'])assert.equal(order([...ties.slice(0,9),{...next,[key]:false}]).length,0)
assert.deepEqual(reward(1,9),[]);assert.equal(reward(1,10).length,4)
console.log('PASS 492 -> 532, 13 -> 9, 400 + 600, caps, grades, ties, visibility, reorders & duplicates')

// Verify that every offered stamp is reachable under the current game code.
let seals=0
for(const [i,pair] of pairs.entries()){
  const found=new Set()
  function walk(path){
    if(found.size===3)return
    const r=twinRun(i,path)
    if(!r)return
    if(r.stamp)found.add(r.stamp)
    if(path.length<pair.rows.length)for(const c of 'ABCDE')walk(path+c)
  }
  walk('')
  assert.equal(found.size,3,'chart '+i);seals+=found.size
}
console.log('PASS charts',pairs.length,'stamps',seals)
const h=twelve().voyage.homeward
const best=havens.map((_,i)=>stars(board(i,h.ports[i].best)))
console.log('ports',best.join(''), 'pennants',pennantCount(h))
assert.equal(best.reduce((x,y)=>x+y),33);assert.equal(pennantCount(h),12)

function find(i,friend,aid){
  const seen=new Set()
  function search(b,path){
    if(b.end)return b.won&&b.helped&&stars(b)>=2?path:null
    if(b.step>=13)return
    const key=[b.left,b.wave,b.turn,b.step,b.hearts,b.pearls,b.ward,b.previous,b.last,b.freed,!!b.helped].join('/')
    if(seen.has(key))return
    seen.add(key)
    const paths=[]
    for(let j=0;j<3;j++)if(b.left[j])for(let f=0;f<3;f++){
      const v=fire(b,f,j,0)
      if(v.hearts)paths.push({v,path:path+f+j+'0',cost:(v.helped?20:0)+v.hearts*2+v.pearls*3-v.left.reduce((a,b)=>a+b,0)})
    }
    for(const x of paths.sort((a,b)=>b.cost-a.cost)){
      const ok=search(x.v,x.path)
      if(ok)return ok
    }
  }
  const log=search(source(i,aid,33,friend),'')
  if(!log)return false
  const v=board(i,{log,aid,friend,edition:33},{F01:1,F02:1,F03:1})
  return v?.won&&!!v.helped&&stars(v)>=2
}
for(const friend of [1,2,3]){
  const ids=[5,6,0,1,2,3,7,8,9,4,10].filter(i=>find(i,friend,3))
  console.log('rare',friend,ids.map(i=>havens[i]).join(' / '))
  assert(ids.length>=2)
  if(friend===2)assert(ids.includes(5)&&ids.includes(6))
}
console.log('PASS actual single-player paths with 3 companions across distinct ports')
