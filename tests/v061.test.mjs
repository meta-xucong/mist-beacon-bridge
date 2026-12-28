import test from 'node:test'
import assert from 'node:assert/strict'
import {grade,tide,startTide,stroke,tideId} from '../src/domain/tides.ts'
import {impact,fracture,missingGold} from '../src/ui/tideRead.ts'
import {railValue} from '../src/ui/draft.ts'
import {bowView} from '../src/domain/starBow.ts'

test('V0.61 数线两端、空格、零和越界输入',()=>{
 for(const signed of [false,true]){
   assert.equal(railValue('sea-zero','',signed),'0')
   assert.equal(railValue('rail-axis','',signed,signed?.5:0),'0')
   const lo=signed?-12:0
   for(let n=lo;n<=12;n++)assert.equal(railValue('rail-axis','',signed,(n-lo)/(12-lo)),String(n))
   for(const q of [undefined,NaN,-.01,1.01,Infinity])assert.equal(railValue('rail-axis','',signed,q),undefined)
 }
 assert.equal(railValue('sea-plus','0',false),'1')
 assert.equal(railValue('sea-minus','1',false),'0')
})

test('V0.61 每列预演等于实际伤害。两波、回流、留冠、同击清波和旧版',()=>{
 let n=0,lit=0,close=0,early=0,splash=0,wave=0,co=0
 for(let i=0;i<11;i++)for(let j=0;j<30;j++){
   const q=tideId(i,j)
   let b=startTide(q),log=''
   while(!b.end){
     const pre=JSON.stringify(b)
     for(let pet=0;pet<10;pet++)for(let col=0;col<3;col++)if(b.left[col]){
       const {hit,other,caption}=impact(b,pet,col)
       assert.deepEqual(hit,stroke(b,pet,col))
       assert.equal(other,hit.damage.findIndex((x,k)=>x>0&&k!==col))
       for(const [k,d] of hit.damage.entries())if(d)assert.ok(caption.includes('左中右'[k]+'列减'+d))
       assert.equal(caption.includes('碎冠')||caption.includes('没留一格'),hit.early)
       if(hit.early&&!b.broken){
         const run={q,log:log+pet+col,v:60},proof=fracture(hit.next,run)
         assert.deepEqual([proof.from,proof.to,proof.wave],[col,b.crown,b.wave])
         if(other===b.crown)splash++
         early++
       }
       if(hit.closing&&other>=0)co++
       n++;lit+=+hit.lit;close+=+hit.closing;wave+=+b.wave
     }
     assert.equal(JSON.stringify(b),pre)
     const k=b.flow.start,f=(i+j+b.step)%10
     log+=String(f)+k
     b=stroke(b,f,k).next
     assert.ok(b.step<=31)
   }
   assert.equal(!missingGold(b).length&&!b.broken,grade(b)===3)
   const r={q,log,v:60}
   if(b.broken){
     const proof=fracture(b,r)
     assert(proof&&proof.wave<=b.wave)
     assert.equal(fracture(b,{...r,q:q+1}),undefined)
   }
 }
 console.log({n,lit,close,early,splash,wave,co})
 for(const c of [n,lit,close,early,splash,wave,co])assert(c>0)
 const old=tide(0,{q:0,log:'2251'})
 assert.equal(grade(old),3)
 assert.equal(fracture(old,{q:0,log:'2251'}),undefined)
})

test('V0.61 新星与本岛已满三颗后首次经过另一站分开，预览不写记录',()=>{
 for(const count of [0,2,3,4]){
   const lights={'2-5':{star:'now'},'3-1':{star:'elsewhere'}}
   for(let i=1;i<=count;i++)lights['2-'+i]={star:'past'+i}
   const model={activity:{id:'now',volley:{},node:'2-5',turns:[]},voyage:{lights}}
   const old=structuredClone(model)
   assert.equal(bowView(model).raised,count<3)
   assert.deepEqual(model,old)
   model.activity.id='again'
   assert.equal(bowView(model).raised,false)
 }
})
