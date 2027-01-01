// Verify the real file receiver in a separate working directory. All records here are synthetic.
import {readFileSync as read,writeFileSync as write,copyFileSync,mkdirSync,readdirSync,existsSync} from 'node:fs'
import {resolve,join} from 'node:path'
import {spawnSync} from 'node:child_process'
import assert from 'node:assert/strict'
import {blind,checked} from '../scripts/review99-rules.mjs'
const dir='artifacts/v099/review',cwd=resolve('artifacts/v099/synthetic')
const meta=JSON.parse(read(dir+'/summary.json'))
const target=join(cwd,dir,'received')
const file='dist/public-game'
mkdirSync(join(cwd,file),{recursive:true})
for(const f of ['package.json','雾海灯塔队.html',file+'/manifest.json',...readdirSync(file).filter(f=>f.endsWith('.js')||f==='index.html'||f.startsWith('lessons-')).map(f=>file+'/'+f)])
 copyFileSync(f,join(cwd,f))
const [a,b,c]=read(dir+'/after-solve.jsonl','utf8').split('\n',3).map(s=>JSON.parse(s))
const answers=[a,b,c].map(({id,stamp,answer})=>({id,stamp,solution:answer}))
assert.ok(/^[A-D]$/.test(answers[0].solution))
answers[0].solution=a.answer==='A'?'B':'A'
const returns=answers.map((r,i)=>({...r,unique:true,drawing:i!==1,steps:true}))
const save=(kind,entries)=>write(join(cwd,kind+'.json'),JSON.stringify({version:meta.version,manifest:meta.manifest,kind,entries}))
const check=()=>spawnSync(process.execPath,[resolve('scripts/review99.mjs'),'--blind',blind+'.json','--returns',checked+'.json','--check'],{cwd,encoding:'utf8',windowsHide:true})
save(blind,answers);save(checked,returns)
const run=check()
assert.equal(run.status,2,run.stderr)
const dirName=run.stdout.trim().split(' ')[0]
assert.ok(resolve(cwd,dirName).startsWith(target))
const report=JSON.parse(read(join(cwd,dirName,'summary.json')))
assert.deepEqual([report.pending,report.solved,report.approved,report.held],[12323,3,1,2])
assert.deepEqual(read(join(cwd,dirName,'hold.jsonl'),'utf8').trim().split('\n').map(r=>JSON.parse(r).issues),[['answer'],['drawing']])
const before=readdirSync(target)
save(checked,[...returns.slice(0,2),{...returns[2],stamp:'old'}])
const bad=check()
assert.equal(bad.status,1)
assert.match(bad.stderr,/修订/)
assert.deepEqual(readdirSync(target),before)
assert.ok(existsSync(dir+'/ledger.jsonl'))
assert.equal(JSON.parse(read(dir+'/summary.json')).solved,0)
console.log('PASS isolated synthetic batch, answer disagreement and drawing dispute held, stale last row rejected without writes. No real approvals.')
