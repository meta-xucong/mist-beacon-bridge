// Standalone design verification. Run only as an isolated Node.js process.
import assert from 'node:assert/strict'
import {charts, replay, strike, rating} from '../../../src/domain/festival.ts'
import {board,stars} from '../../../src/domain/homeward.ts'
import {habitat} from '../../../src/domain/wild.ts'
import {compare,rank,transfer,review,trophy,week,sample} from './样例规则.mjs'

const [low,high]=sample.map(s=>review(6,0,s))
assert.deepEqual(trophy(low),[3,1,-6])
assert.deepEqual(trophy(high),[3,2,-6])
assert.deepEqual(low.history.map((v,i)=>[v.light,i+1]).filter(x=>x[0]!=='none'),[['spill',3],['direct',4]])
assert(compare(trophy(high),trophy(low))<0)
assert.throws(()=>review(6,0,sample[1]+'0'))
assert.throws(()=>review(6,0,'9'))
const hammer=review(6,0,'102122',[2,2]), thunder=review(6,1,'212202',[2,2])
assert.deepEqual(week([hammer,thunder]),[6,2,4,-12])
assert(compare([3,2,0,-16],[3,1,2,-6])<0)
assert(compare([3,2,5,-17],[2,2,6,-12])<0)
const rows=[[1098],[1012],[1012],[1000]]
assert.deepEqual(rows.map(x=>rank(rows,x)),[1,2,2,4])
assert.equal(transfer(1000,1000),12)
assert.equal(transfer(1000,1160),16)
assert.equal(transfer(1160,1000),8)
assert.equal(transfer(22,2),2)
let checks=0
for(let a=0;a<=2000;a+=5)for(let b=Math.max(0,a-160);b<=a+160;b++){
  const d=transfer(a,b)
  assert(d>=0&&d<=Math.min(b,16))
  assert.equal(a+d+(b-d),a+b)
  checks++
}
console.log('积分转移与守恒',checks,'周榜双武器',week([hammer,thunder]),'天梯两条',trophy(high),trophy(low))

// Generate an isolated extra chart of the same boss parity in this test process.
// Evaluate every terminal line. Replay the gold lines separately with the actual lamp rules.
const pool=structuredClone(charts)
function walk(i,j,w){
  const old=charts.length,id=old+i%2
  const wins=[]
  try{
    charts.push(pool[0],[...pool[1]])
    charts[id]=[pool[i][0],pool[j][1]]
    function step(b,s,broken){
      if(b.end){
        if(rating(b)===3){
          assert.deepEqual(b,replay(id,w,s))
          assert.equal(b.steps,6)
          wins.push({s,broken})
        }
        return
      }
      for(let k=0;k<3;k++){
        const next=strike(b,k)
        if(!next)continue
        const direct=next.phase!==b.phase||!next.left[k]
        step(next,s+k,direct?broken|(1<<(3*b.phase+k)):broken)
      }
    }
    step(replay(id,w,''),'',0)
    const valid=[]
    if(i%2===j%2)for(let u=0;u<3;u++)for(let v=0;v<3;v++){
      let both=0
      for(const win of wins){
        const mask=(1<<u)|(1<<(3+v))
        const two=(win.broken&mask)===mask
        assert.equal(review(id,w,win.s,[u,v]).lights===2,two)
        both+=+two
      }
      if(both>0&&both<wins.length)valid.push([u,v])
    }
    return {valid,unwinnable:!wins.length}
  }finally{charts.length=old}
}
const counts=[],invalid=[0,0],reachable=new Set()
for(const w of [0,1])for(const boss of [0,1]){
  const options=new Map(),unique=new Set()
  let sets=0
  for(let i=boss;i<pool.length;i+=2)for(let j=0;j<pool.length;j++){
    const {valid,unwinnable}=walk(i,j,w)
    if(unwinnable)invalid[w]++
    for(const [a,b] of valid){
      const k=pool[i][0]+'-'+a,m=pool[j][1]+'-'+b
      unique.add(k+'/'+m)
      if(!options.has(k))options.set(k,new Set())
      options.get(k).add(m)
    }
  }
  for(const [x,xs] of options)for(const [y,ys] of options){
    if(x.slice(0,5)>=y.slice(0,5))continue
    const common=[...xs].filter(k=>ys.has(k))
    for(const a of common)for(const b of common){
      if(a.slice(0,5)>=b.slice(0,5))continue
      sets++
      for(const i of [x,y])for(const j of [a,b])reachable.add([w,boss,i,j].join('/'))
    }
  }
  counts.push([unique.size,sets])
}
assert.deepEqual(charts,pool)
assert.deepEqual(invalid,[30,0])
assert.deepEqual(counts,[[60,570],[96,910],[168,4363],[146,3326]])
assert.equal(reachable.size,470)
console.log('任意拼图无三星数',invalid,'有意义的灯位与选图组合',counts,'总组合',counts.reduce((a,x)=>a+x[1],0),'实际终局',reachable.size)

const pair={lead:0,mate:1,mood:'brave',path:'chase'}
function sea(i,log,extra={}){
  assert.match(log,/^(?:[012][012]0)+$/)
  const b=board(i,{edition:33,aid:0,log,...extra})
  assert(b?.won&&stars(b)===3)
  if(extra.friend)assert(b.helped&&b.friend===extra.friend)
  if(extra.pair)assert(b.paired)
  return b.step
}
const moon=['020010000','020000100120110','010010120100200110210120','020000000020010200110110010000020']
assert.match(moon[0],/^(?:0..)+$/)
assert.equal(board(5,{edition:33,aid:0,log:moon[1].slice(0,3)}).pearls,1)
assert.equal(new Set(moon[3].match(/.../g).map(t=>t[0])).size,3)
const flags=[sea(1,moon[0]),sea(5,moon[1]),sea(4,moon[2],{pair}),sea(10,moon[3])]
assert.deepEqual(flags,[3,5,8,11])
const arrivals=[sea(3,'000110220000'),sea(4,'210120020100200110210120'),sea(10,moon[3])]
assert.deepEqual(arrivals,[4,8,11])
console.log('三处抵达关',arrivals)
const pets=[sea(4,'210000000020200110210120',{friend:1}),sea(5,'000110210120000',{friend:2}),sea(10,'020120000010200010020120000010',{friend:3})]
assert.deepEqual(pets,[8,5,10])
for(let id=1;id<=3;id++){
  let path=''
  while(!habitat(id,1,path).ready){assert(path.length<10);path+=habitat(id,1,path).options[0]}
  assert(habitat(id,1,path+'*').caught)
}
console.log('四旗三星',flags,'稀有三星且实际协助',pets,'三处栖地可完成。以上为设计试算。')
