import test from 'node:test'
import assert from 'node:assert/strict'
import {board,surge} from '../src/domain/homeward.ts'
import {guides} from '../src/domain/guides.ts'
import {branch} from '../src/ui/waveSwap.ts'

const crew=Array.from({length:10},(_,i)=>i)
const strike=(f,j)=>({f,j,tool:0})

// Every visible second move must replay from the prefix of the selected
// branch, even when the two options differ in target but share a captain.
test('V0.96 普通港换招后仍需合法的第三棒，回看不能借用后面的航迹',()=>{
 let checked=0
 for(const i of [0,1,2,3,5,6,7,8,9]){
   for(const f of crew){
     const r={aid:0,edition:33,helm:3,log:''}
     r.log=f+String(surge(board(i,r)))+'0'
     const before=board(i,r)
     for(const actor of crew)if(f!==actor){
       const j=surge(before),a=strike(actor,j)
       const choice={before,helm:3,hands:crew,log:r.log+actor+j+'0'+'120',choices:[a,strike(actor,(j+1)%3)],next:[],review:true}
       const first=branch(choice,0).first
       if(first.end)continue
       assert.equal(branch({...choice,hands:[f,actor]},0).mate,undefined)
       for(const [k,v] of first.left.entries())if(v){
         const shot=branch({...choice,next:[k]},0)
         assert.equal(shot.follow,k)
         assert.ok(crew.includes(shot.mate)&&shot.mate!==f&&shot.mate!==actor)
         const expected=board(i,{...r,log:r.log+actor+j+'0'+shot.mate+k+'0'})
         assert.ok(expected)
         assert.deepEqual(shot.after,expected)
         checked++
       }
     }
   }
 }
 assert.ok(checked>=500)
 console.log('Verified legal third moves',checked)
})

test('V0.96 向导来自能出手的伙伴或当地向导，跨分支试接不写入原航迹',()=>{
 for(const i of [5,6,7,8,9]){
   const [f,g]=crew.filter(q=>!guides(i).includes(q))
   for(const charter of ['crew','local']){
     const r={aid:0,edition:33,helm:3,charter,log:''}
     const before=board(i,r),j=surge(before)
     const hands=charter==='crew'?[f,g,guides(i)[1]]:crew.filter(q=>!guides(i).includes(q))
     const test={hands,helm:3,log:'',before,choices:[strike(f,j),strike(g,j)],next:[],review:false}
     const snapshot=structuredClone(test)
     for(const k of [0,1]){
       const {mate,first}=branch(test,k)
       assert.ok(guides(i).includes(mate))
       if(charter==='crew')assert.ok(hands.includes(mate))
       const next=surge(first)
       const shot=branch({...test,next:[next,next]},k)
       assert.deepEqual(shot.after,board(i,{...r,log:''+test.choices[k].f+j+'0'+mate+next+'0'}))
       const stalled=branch({...test,next:[3,3]},k)
       assert.equal(stalled.follow,undefined)
       assert.deepEqual(stalled.after,first)
     }
     assert.deepEqual(test,snapshot)
   }
 }
})
