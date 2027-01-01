// Reproduce the pre-0.97 population from the unmodified personal package.
// No user profile, browser storage or network access is required.
import assert from 'node:assert/strict'
import {mkdirSync,readFileSync,writeFileSync} from 'node:fs'
import {build} from 'esbuild'
import {cardsFor,courses,question,installLibrary} from '../src/domain/content.ts'
import {guidance,coach,originalGuidance} from '../src/domain/coaching.ts'
import {lessonCue,stemNumber} from '../src/domain/lessonCue.ts'
import {soundFormat} from '../src/domain/response.ts'
import {recompute} from './recompute97.mjs'
import proof from '../tests/v097-review.json' with {type:'json'}
import cues from '../src/domain/studyCues.json' with {type:'json'}

const out='artifacts/v097/',bank=JSON.parse(readFileSync('.local-bank/bank.json','utf8'))
const before=bank.items.map(q=>q.ref?.recipe==='collinear'&&/^\(\d+,\d+\)与\(\d+,y\)共线/.test(q.prompt)
  ?{...q,prompt:'向量'+q.prompt.replace('与','与向量')}:q).filter(q=>originalGuidance(q).source==='读题')
const source=new Map(before.map(q=>[q.id,q]))
installLibrary(bank)
const all=courses.flatMap(c=>cardsFor(c.id))
assert.equal(all.length,12650)
assert.deepEqual(all.filter(q=>guidance(q).source==='读题').map(q=>q.id),[])
assert.deepEqual(Object.keys(proof).sort(),Object.keys(cues).sort())
assert.equal(source.size,1683)
assert.deepEqual([...source.keys()].sort(),Object.keys(cues).sort())

const report=[],totals={books:0,questions:0,paired:0,recomputed:0,sketches:0,revised:0,stems:0,options:0,reasons:0,solutions:0}
for(const [id,[answer,stamp,k]] of Object.entries(proof)){
  const old=source.get(id),q=question(id)
  assert.equal(stemNumber([old.prompt,...old.choices.map(v=>v.label),...old.reasons??[],old.explanation].join('|')),stamp,id)
  assert.equal(old.answer,answer,id)
  assert.equal(q.answer,answer,id)
  assert.equal(q.revision,old.revision,id)
  assert.equal(q.evidenceId,old.evidenceId,id)
  assert.ok(soundFormat(q),id)
  assert.deepEqual(q.choices.map(x=>x.id),old.choices.map(x=>x.id))
  const paired=q.format==='match',label=q.choices.find(c=>c.id===answer[0]).label
  const reason=paired?q.reasons['ABC'.indexOf(answer[1])]:''
  const hints=[1,2,3].map(n=>coach(q,n))
  assert.equal(new Set(hints).size,3,id)
  assert.equal(guidance(q).source,'逐题',id)
  assert.notEqual(guidance({...q,revision:q.revision+1}).source,'逐题',id)
  assert.equal(lessonCue(q.id,q.prompt+'改'),undefined)
  const blind={...q,choices:[...q.choices].reverse(),answer:'',reasons:q.reasons?.slice().reverse(),explanation:'',hint:''}
  assert.deepEqual([coach(blind,1),coach(blind,2)],hints.slice(0,2),id)
  assert.ok(hints[2].includes(label)&&hints[2].includes(reason),id)
  for(const line of hints.slice(0,2)){
    assert.ok(line.length>0&&line.length<=34&&!/正确答案|选项|备选|undefined|NaN/.test(line),id)
    if(label.length>1&&!q.prompt.includes(label))assert.ok(!line.includes(label),id+' '+label+' '+line)
  }
  const art=lessonCue(q.id,q.prompt).art
  const expected=recompute(k,q.prompt)
  if(expected!==undefined){
    const parts=label.replaceAll('−','-').replace(/[()]/g,'').split(/[∶/]/).map(parseFloat)
    if(typeof expected==='number')assert.ok(Math.abs(parts[0]/(parts[1]??1)-expected)<1e-8,id+' '+label+' vs '+expected)
    else assert.equal(label,expected,id)
    totals.recomputed++
  }
  totals.paired+=+paired;totals.sketches+=+!!art;totals.questions++
  const edits=[]
  for(const [key,name,file] of [['prompt','题意','stems'],['choices','候选','options'],['reasons','理由','reasons'],['explanation','讲解','solutions']]){
    if(JSON.stringify(old[key])!==JSON.stringify(q[key])){totals[file]++;edits.push(name)}
  }
  if(edits.length)totals.revised++
  report.push({id,topic:courses.find(c=>c.id===q.ref.book).points.find(p=>p.id===q.point).name,revision:q.revision,transfer:q.kind==='transfer',oldMethod:originalGuidance(old).method,book:q.ref.book,tag:courses.find(b=>b.id===q.ref.book).title,kind:paired?'判断配理由':'单选',
    prompt:q.prompt,choices:q.choices.map(x=>x.label),reason,reasons:q.reasons,answer:label,art,hints,edits,
    checked:expected!==undefined,prior:edits.length?{prompt:old.prompt,choices:old.choices.map(x=>x.label),reasons:old.reasons,solution:old.explanation}:undefined})
}
totals.books=new Set(report.map(x=>x.book)).size
assert.equal(totals.books,44)
assert.equal(totals.paired,229)
assert.equal(totals.recomputed,320)
assert.equal(totals.sketches,154)
assert.equal(totals.revised,140)
mkdirSync(out,{recursive:true})
writeFileSync(out+'review-stats.json',JSON.stringify(totals,null,2))
writeFileSync(out+'review-records.json',JSON.stringify(report))
const app=await build({
  stdin:{contents:`import {Paint} from './src/ui/paint.ts'
    import {studySketch} from './src/ui/studySketch.ts'
    window.drawLesson=(canvas,q)=>{
      const c=canvas.getContext('2d')
      c.scale(2,2)
      studySketch(new Paint(c,{}),q.prompt,q.art,2,0,0,300,80)
    }`,resolveDir:process.cwd(),loader:'ts'},
  bundle:true,write:false,format:'iife',minify:true
})
const template=readFileSync(new URL('./review97.html',import.meta.url),'utf8')
const text=template.replace('/*APP*/',()=>app.outputFiles[0].text)
  .replace('/*DATA*/',()=>JSON.stringify(report).replaceAll('<','\\u003c'))
writeFileSync(out+'逐题复核.html',text)
console.log(totals)
