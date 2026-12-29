// Compare both campaigns with the preceding version. V0.64 also keeps a post-review rerun.
// No answer bits, IDs or item texts are written to the report.
import {existsSync,readFileSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {installLibrary,question,cardsFor} from '../src/domain/content.ts'
import {apparatus} from '../src/domain/manipulatives.ts'
installLibrary(JSON.parse(readFileSync('.local-bank/bank.json','utf8')))
const latest=process.argv.includes('--v064')
const root=latest?'artifacts/v064/':'artifacts/v063/',branch=latest&&process.argv.includes('--rerun')?'final':'release'
const read=(dir,file)=>readFileSync(dir+'/'+file+'.ndjson','utf8').trim().split(/\r?\n/).map(s=>JSON.parse(s))
const classify=q=>apparatus(q)?.type||q.format||'single'
const summarize={}
for(const side of ['touch-fast','desktop-escort']){
 const here=root+branch+'/'+side,baseline=(latest?'artifacts/v063/release/':'artifacts/v062/final/')+side
 const rows=read(here,'items'),route=read(here,'route'),before=existsSync(baseline+'/items.ndjson')?read(baseline,'items'):null
 assert.equal(route.length,24)
 assert.equal(route.at(-1).fam,10)
 const unique=new Set(rows.map(i=>i[2]))
 assert.equal(rows.length,unique.size)
 const issued=read(existsSync(here+'/controls.ndjson')?here:root+'inputs/'+side,'controls')
 assert.deepEqual(issued.map(x=>x.id),rows.map(r=>r[2]))
 const list=rows.map(([n,node,id,text])=>{
   const q=question(id)
   assert.equal(text,q.prompt)
   const real=issued[n-1]
   const format=real.work||classify(q)
   const button={axis:'rail',rods:'rail',number:'digit',single:'option',blocks:'pad',match:'concept',sequence:'place',write:'rail'}[format]
   assert(button&&real.keys.includes(button),'unobserved '+n+' '+format+' '+real.keys.join(','))
   return {n,node,id,format,button,task:real.kind,kind:q.kind,d:q.difficulty,family:q.family,point:q.point,
     shape:q.prompt.replace(/\d+/g,'#'),book:q.ref?.book}
 })
 const sum={items:list.length,unique:unique.size,unchanged:before&&before.length===list.length&&before.every((r,i)=>r[2]===list[i].id),
   formats:{},sameAction:0,sameControl:0,longest:1,sameSteps:[],adjacentTemplates:[],adjacentFamily:[],samePoint:[],interchangeable:[],
   twoTurns:route.filter(t=>t.volley&&t.turns===2).length,rainbows:route.at(-1).rainbow,
   actions:route.reduce((n,r)=>n+r.turns,0),bows:route.filter(t=>t.volley).length}
 let streak=1
 for(const [k,a] of list.entries()){
   sum.formats[a.format]=(sum.formats[a.format]||0)+1
   if(!k)continue
   const prev=list[k-1]
   if(a.button===prev.button)sum.sameControl++
   if(a.format===prev.format){sum.sameAction++;streak++}else streak=1
   sum.longest=Math.max(streak,sum.longest)
   if(a.shape===prev.shape)sum.adjacentTemplates.push(a.n)
   if(a.family===prev.family)sum.adjacentFamily.push(a.n)
   if(a.point===prev.point){
     sum.samePoint.push(a.n)
     if(a.format===prev.format)sum.sameSteps.push(a.n)
     if(a.format===prev.format&&a.d===prev.d&&a.kind===prev.kind&&a.task===prev.task){
       const others=cardsFor(a.book).filter(c=>c.kind===a.kind&&c.difficulty===a.d&&c.point===a.point&&c.format!==question(a.id).format&&!unique.has(c.id))
       sum.interchangeable.push({at:a.n,other:others.length})
     }
   }
 }
 if(before){
   for(const f of ['route','items','story','tidal','flow',...side.startsWith('touch')?['night']:[]]){
     const actual=read(here,f)
     assert.deepEqual(actual,read(baseline,f),side+' '+f)
     if(f==='tidal'){
       assert.equal(actual.length,11)
       sum.stars=actual.reduce((s,k)=>s+k.stars,0)
       sum.seaMoves=actual.reduce((s,k)=>s+(k.steps??k.step),0)
     }
     if(f==='flow'){
       sum.golds=actual.filter(v=>v.grade===3).length
       sum.flowMoves=actual.reduce((n,v)=>n+v.moves,0)
     }
     if(f==='night'){
       const last=actual.at(-1)
       assert.equal(last.medals,33)
       assert.equal(last.lap,9)
       sum.nights=actual.length;sum.medals=last.medals;sum.laps=last.lap;sum.nightMoves=actual.reduce((n,v)=>n+v.steps,0)
     }
   }
 }
 console.log(side,JSON.stringify(sum))
 summarize[side]=sum
}
writeFileSync(root+branch+'-review.json',JSON.stringify(summarize,null,2)+'\n')
