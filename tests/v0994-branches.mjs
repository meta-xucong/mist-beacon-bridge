// Uses public expedition actions on an isolated first-chapter finish.
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {play} from './seas-fixtures.mjs'
import {example} from '../src/ui/portGuide.ts'
import {stars,board,isBossPort,familyId} from '../src/domain/homeward.ts'
import assert from 'node:assert/strict'
const dir='artifacts/v0994/',out=dir+'proof/'
mkdirSync(out,{recursive:true})
const first=process.argv.includes('--previous')
const data=readFileSync(dir+(first?'pass1/touch-fast-':'verified/touch-fast/')+'tidal.ndjson','utf8').trim().split('\n').map(t=>JSON.parse(t))
const source=JSON.parse(readFileSync(dir+'verified/start-touch.json'))
const g=play(source),examples=[]
const send=(q,i,code,step)=>q.act('expedition',{area:i,action:step,key:step?'cast':'portCast',family:familyId(+code[0]),option:code.slice(1)})
for(const {i,run} of data){
 const r=isBossPort(i)?undefined:example(i,run,24,2,undefined,undefined,true)
 const t=r?.alternative,n=r?.before.step
 for(let k=0;k<run.log.length/3;k++){
   if(k===n&&t?.after.won&&stars(t.after)===3&&t.after.step<r.steps){
     const q=play(structuredClone(g.state))
     const pre=q.state
     writeFileSync(out+'before-'+i+'.json',JSON.stringify(pre))
     const code=''+t.f+t.target+t.tool
     send(q,i,code,k);q.reload()
     const edited=q.state.voyage.homeward.ports[i].run
     assert.deepEqual(board(i,edited),t.after)
     assert.equal(stars(board(i,edited)),3)
     assert.deepEqual(q.state.study,pre.study)
     assert.deepEqual(q.state.growth,pre.growth)
     examples.push({i,code,at:k,original:run.log,log:edited.log,old:r.steps,end:t.after.step})
   }
   send(g,i,run.log.slice(k*3,k*3+3),k)
 }
 assert.deepEqual(g.state.voyage.homeward.ports[i].run,run)
}
assert.equal(examples.length,4)
writeFileSync(out+'branches.json',JSON.stringify(examples,null,2))
console.log('PASS official branches',examples)
