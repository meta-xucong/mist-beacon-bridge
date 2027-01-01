// Build local, separable blind and post-solve review kits from shipped lessons.
// No original material is altered. No part of either kit is included in game builds.
import {readdirSync,readFileSync as read,writeFileSync as write,mkdirSync,existsSync} from 'node:fs'
import {join} from 'node:path'
import {createHash} from 'node:crypto'
import {parseArgs} from 'node:util'
import assert from 'node:assert/strict'
import {build} from 'esbuild'
import {edition} from './edition.mjs'
import {expand} from '../src/domain/compact.ts'
import {installLibrary,allQuestions,courses} from '../src/domain/content.ts'
import {lessonCue} from '../src/domain/lessonCue.ts'
import {coach} from '../src/domain/coaching.ts'
import {apparatus} from '../src/domain/manipulatives.ts'
import {soundFormat} from '../src/domain/response.ts'
import {accept,blind,checked,status,response,tests} from './review99-rules.mjs'

const {values:args}=parseArgs({options:{blind:{type:'string',multiple:true},returns:{type:'string',multiple:true},
  check:{type:'boolean'},pages:{type:'string'}}})
const hash=s=>createHash('sha256').update(s).digest('hex')
const json=file=>JSON.parse(read(file,'utf8'))
const {version}=json('package.json')
const root='artifacts/v'+version.split('.').slice(0,2).join('')+'/review'
const {bank,images}=edition(read('雾海灯塔队.html','utf8'))
const lib=expand(bank)
const builds=[]
for(const path of ['dist/public-game',...args.pages?[args.pages]:[]]){
  const homepage=read(join(path,'index.html'),'utf8')
  const manifest=path==='dist/public-game'?json(join(path,'manifest.json')):Object.fromEntries(
    readdirSync(path).filter(f=>/^(index\.html|(?:lessons|game)-[a-f0-9]{12}\.(?:js|json))$/.test(f)).map(f=>{
      const digest=hash(read(join(path,f)))
      if(f!=='index.html')assert.ok(f.includes(digest.slice(0,12))&&homepage.includes(f),f)
      return [f,digest]
    }))
  const lessons=Object.keys(manifest).filter(name=>/^lessons-[a-f0-9]+\.json$/.test(name))
  assert.equal(lessons.length,1)
  for(const name of ['index.html',...lessons,...Object.keys(manifest).filter(n=>n.endsWith('.js'))]){
    const raw=read(join(path,name))
    assert.equal(hash(raw),manifest[name],name)
    if(name==='index.html')assert.ok(raw.toString().includes('V'+version),'请先构建同版网页')
  }
  assert.deepEqual(expand(json(join(path,lessons[0]))),lib,'网页教材与单机不一致')
  builds.push({path,lessons:manifest[lessons[0]],files:hash(JSON.stringify(manifest))})
}
installLibrary(lib)
const all=allQuestions.filter(q=>q.ref)
assert.equal(courses.length,48)
assert.equal(all.length,12650)
assert.equal(new Set(all.map(q=>q.id)).size,all.length)
const bundle=async (entry,options={})=>(await build({absWorkingDir:join(import.meta.dirname,'..'),entryPoints:[entry],platform:'browser',minify:true,
  bundle:true,write:false,format:'iife',...options})).outputFiles[0].text
// Only the visual cue is needed at draw time. Never embed the solutions sheet in a blind viewer.
const render=await bundle('scripts/review99-canvas.mjs',{plugins:[{
  name:'cue-drawing-only',setup(b){
    b.onLoad({filter:/[\\/]lessonCue\.ts$/},()=>({contents:
      'export const lessonCue=(id,s)=>globalThis.drawCue;export function prepareLessons(items){return {rendered:items,commit(){}}}'}))
  }
}]})
const textures=['enamel','foundry','charms','dockyard'].map(key=>{
  assert.ok(images[key].startsWith('data:image/'))
  return '<img id="'+key+'" hidden class="atlas" alt="" src="'+images[key]+'">'
}).join('')
const renderer=hash(render+textures)
const ids=new Map(),cards=[],answers=[],changes=[]
const history='artifacts/v020/review/blind.jsonl'
const old=new Map(existsSync(history)?read(history,'utf8').trim().split(/\r?\n/).map(s=>{const q=JSON.parse(s);return [q.id,q]}):[])
for(const q of all){
  assert.ok(soundFormat(q)&&response(q,q.answer)===q.answer,q.id)
  const cue=lessonCue(q.id,q.prompt)
  const {id,revision,subject,point,prompt,format,choices,reasons,diagram}=q
  const item={id,revision,subject,book:q.ref.book,point,prompt,format,choices,reasons,diagram,aid:q.ref.aid,
    kit:apparatus(q),cue:cue?{art:cue.art}:undefined}
  const after={answer:q.answer,steps:[1,2,3].map(i=>coach(q,i)),explanation:q.explanation}
  assert.ok(after.steps.every(step=>step?.trim()),id)
  const stamp=hash(JSON.stringify([renderer,item,after]))
  cards.push({...item,stamp})
  answers.push({id,stamp,...after})
  ids.set(id,{...item,stamp,...after})
  const last=old.get(id),diff=[]
  if(!last)diff.push('新增')
  else{
    for(const k of ['prompt','choices','reasons','format','diagram','revision','book'])
      if(JSON.stringify(last[k])!==JSON.stringify(item[k]))diff.push(k)
    if(last.diagram==='text'&&cue?.art)diff.push('补图')
    if(cue)diff.push('逐题讲解')
  }
  if(diff.length)changes.push({id,book:item.book,revision,stamp,diff})
}
const manifest=hash(JSON.stringify([version,cards.map(c=>[c.id,c.stamp])]))
const books=courses.map(({id,title})=>({id,title}))
const meta={version,manifest,books}
let attempts=new Map(),reviews=new Map()
for(const file of args.blind||[])attempts=accept(json(file),meta,ids,blind,attempts)
for(const file of args.returns||[])reviews=accept(json(file),meta,ids,checked,reviews,attempts)
const tally=books.map(b=>{
  const qs=cards.filter(c=>c.book===b.id)
  const states=qs.map(c=>status(ids.get(c.id),reviews.get(c.id)))
  return [b.id,b.title,qs.length,qs.filter(c=>attempts.has(c.id)).length,...['待审','已核','隔离'].map(s=>states.filter(x=>x===s).length)]
})
assert.equal(tally.reduce((a,b)=>a+b[2],0),all.length)
const ledger=cards.map(({id,book,stamp})=>{
  const q=ids.get(id),r=reviews.get(id)
  return {id,book,stamp,state:status(q,r),issues:r?[...r.solution!==q.answer?['answer']:[],...tests.filter(k=>!r[k])]:[]}
})
const hold=ledger.filter(r=>r.state==='隔离')
const count=key=>old.size?changes.filter(c=>c.diff.includes(key)).length:null
const report={version,manifest,renderer,builds,books:books.length,total:cards.length,formats:Object.fromEntries([...new Set(cards.map(c=>c.format))].map(k=>[k,cards.filter(c=>c.format===k).length])),
  former:old.size||null,added:count('新增'),stems:count('prompt'),options:count('choices'),reasons:count('reasons'),art:count('补图'),
  unchangedRevision:old.size?changes.filter(c=>!c.diff.includes('新增')&&!c.diff.includes('revision')&&c.diff.some(k=>['prompt','choices','reasons','补图'].includes(k))).length:null,
  individual:cards.filter(c=>c.cue).length,solved:attempts.size,pending:cards.length-reviews.size,approved:reviews.size-hold.length,held:hold.length}
const target=args.blind||args.returns?join(root,'received',hash(JSON.stringify([[...attempts],[...reviews]])).slice(0,20)):root
mkdirSync(target,{recursive:true})
const out=(name,s)=>write(join(target,name),s)
const lines=(name,rows)=>out(name+'.jsonl',rows.map(r=>JSON.stringify(r)+'\n').join(''))
if(target===root){
  const ui=await bundle('scripts/review99-ui.mjs')
  const html=read('scripts/review99.html','utf8')
  for(const [name,key] of [['01-独立盲答',false],['02-图解复核',true]]){
    const data={...meta,cards,...key?{answers}:{}}
    out(name+'.html',html.replace('<!--TEXTURES-->',()=>textures).replace('/*DATA*/',()=>JSON.stringify(data).replaceAll('<','\\u003c')).replace('/*RENDER*/',()=>render).replace('/*UI*/',()=>ui))
  }
  lines('blind',cards)
  lines('after-solve',answers)
  if(old.size)lines('changes',changes)
}
out('books.csv','\ufeff册号,教材,总题,已盲答,待审,已核,隔离\r\n'+tally.map(row=>row.join(',')).join('\r\n')+'\r\n')
lines('ledger',ledger)
lines('hold',hold)
out('summary.json',JSON.stringify(report,null,2)+'\n')
console.log(target,JSON.stringify(report))
if(args.check&&(report.held||report.pending)){console.error('未签收，待审',report.pending,'隔离',report.held);process.exitCode=2}
