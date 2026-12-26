import assert from 'node:assert/strict'
import {aim,fire,source,surge,stars,havens,board} from '../src/domain/homeward.ts'
import fs from 'node:fs'
const path='artifacts/v033/'
const input=process.argv.includes('--reference')?'before-active-tidal':'final/active/tidal'
const list=fs.readFileSync(path+input+'.ndjson','utf8').trim().split(/\r?\n/).map(JSON.parse)
assert.equal(list.length,havens.length)
const table=[['海域','招次','战术','伤害增加','保住护盾','避免扣心','多捞一珠']]
const samples=new Set()
let simple=0,route=0
for(const {i,log,steps} of list){
  const aid=i<2?0:i<4?1:3
  let naive=source(i,aid,33),b=source(i,aid,33)
  while(!naive.end)naive=fire(naive,2,surge(naive),0)
  assert.equal(naive.hearts,3)
  assert.ok(naive.won)
  simple+=naive.step
  route+=steps
  for(let n=0;n<log.length;n+=3){
    const move=Array.from(log.slice(n,n+3),Number)
    const hit=aim(b,...move)
    const after=fire(b,...move)
    if(hit.trick){
      // Isolate the change for this stroke, keeping the actual pre-move board.
      // This counterfactual does not represent a playable 24 log.
      const old={...b,edition:24},prior=aim(old,...move)
      const more=hit.damage.reduce((total,h,j)=>total+h-prior.damage[j],0)
      const ward=Number(prior.ward)-Number(hit.ward)
      const hearts=after.hearts-fire(old,...move).hearts
      const pearl=after.pearls-fire(old,...move).pearls
      table.push([havens[i],n/3+1,hit.trick,more,ward,hearts,pearl])
      if(more+ward+hearts+pearl>0)samples.add(hit.trick)
    }
    b=after
  }
  assert.deepEqual(board(i,{aid,log,edition:33}),b)
  assert.equal(stars(b),3)
}
console.log('F03 同等支援固定拦浪',simple,'主动换手与选道具',route)
console.log(table.map(r=>r.join(' ')).join('\n'))
console.log('本轮直接改变伤害、盾、心或珠的战术',samples.size)
fs.writeFileSync(path+'单招对照.csv','\ufeff'+table.map(r=>r.join(',')).join('\r\n'))

// A separate controlled example: same families, route, support, tool and target.
// Look for a complete legal three-star log where one ice bonus saves one action.
function iceExample(){
  const i=2,aid=1
  function search(s,old,log,bonus){
    if(s.end){
      if(stars(s)!==3||old.end||old.left.reduce((a,b)=>a+b,0)!==1||bonus!==1)return
      const extra='2'+surge(old)+'0'
      assert.deepEqual(board(i,{log,aid,edition:33}),s)
      assert.deepEqual(board(i,{log,aid,edition:24}),old)
      const next=board(i,{log:log+extra,aid,edition:24})
      assert.ok(next?.won)
      return {log,extra,now:s.step,previous:next.step,remaining:old.left}
    }
    if(s.step>=4||old.end||s.hearts<3)return
    for(const j of [surge(s),0,1,2])if(s.left[j]&&old.left[j]){
      for(let f=0;f<10;f++)for(const tool of s.spent?[0]:[0,3]){
        const hit=aim(s,f,j,tool),prior=aim(old,f,j,tool)
        if(surge(s)!==surge(old)||hit.hurt||prior.hurt)continue
        const addition=hit.trick==='破冰'?hit.damage[j]-prior.damage[j]:0
        const found=search(fire(s,f,j,tool),fire(old,f,j,tool),log+f+j+tool,bonus+addition)
        if(found)return found
      }
    }
  }
  return search(source(i,aid,33),source(i,aid,24),'',0)
}
const ice=iceExample()
assert.ok(ice)
console.log('单独验证炉心破冰，非浏览器实录',ice)
