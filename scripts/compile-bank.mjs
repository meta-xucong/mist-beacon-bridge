import {clarify,aid} from './clarity.mjs'
import {extendTransfer} from './transfer-bank.mjs'
import {extend,supply} from "./extend-bank.mjs"
import fs from 'node:fs'
import {createHash} from 'node:crypto'
import {fileURLToPath} from 'node:url'
import assert from 'node:assert/strict'
import {writeLedger} from './ledger.mjs'
process.chdir(fileURLToPath(new URL('..',import.meta.url)))
const base='xgteacher-self-study-skills/data/kgraph/',out='.local-bank'
const hash=content=>createHash('sha256').update(content).digest('hex')
const hashes={
  biology:'21759ed2f3ea3bb7a505723613508681364505c3294fb07bd6ca689a8d2d40d0',
  'chemistry-exercises':'d38e6e1e1e0bab01818b924467cbfed7079901aeeddd98ecf0a5ef4fee87d777',
  chemistry:'343d0694525e1b604d45a1421cb381b2fb4ed9a8109721e0ccc4ddfc7a9b1784',
  'math-exercises':'13536dfc2d553518cc44d2eec48f415576d3bfdb51782b438ee63b73a802b609',
  math:'4f5a6a51818d5daa87ca41c9abe7435fb6fab8324689d1aa359a3acf487bd024',
  physics:'a088964114bf2164bf0bdd39fe7c0c05565931be6c4b3e849fb3978c947f77d0'
}
const subjects={math:['M','数学'],physics:['P','物理'],chemistry:['C','化学'],biology:['B','生物']}
const read=file=>{
  const content=fs.readFileSync(base+file+'.json','utf8')
  assert.equal(hash(content.replace(/\r\n/g,'\n')),hashes[file],'原包版本或源文件变动，需按题号重新核对 '+file)
  return JSON.parse(content)
}
const version=JSON.parse(fs.readFileSync(base+'../../version.json','utf8')).version
assert.equal(version,'1.7.3')
const rows=[],books=[]
for(const [k,[subject,name]] of Object.entries(subjects)){
  const g=read(k),links={}
  for(const [a,b,type] of g.edges)if(['tests_skill','tests_concept'].includes(type))(links[a]??=[]).push(b)
  for(const b of g.books)books.push({id:b.id,subject,name,book:b.short,stage:b.stage,title:name+' · '+b.short})
  const add=(id,q,file,pointer,refs)=>{
    const b=g.books.find(b=>b.id===q.book||q.chapter?.startsWith(b.id+'_'))
    const chapter=b?.chapters.find(c=>c.id===q.chapter)
    assert.ok(b&&id&&q.stem&&q.answer,id)
    rows.push({id,subject,name,stage:b.stage,book:b.short,bookId:b.id,chapterId:q.chapter,chapter:chapter?.name??'待核章节',
      file:file+'.json',pointer,stem:q.stem,answer:q.answer,analysis:q.analysis||'',difficulty:q.difficulty,type:q.type,
      concepts:[...new Set(refs??[])].map(r=>g.nodes[r]?.name).filter(Boolean),digest:hash([id,q.stem,q.answer].join('\n')).slice(0,16)})
  }
  for(const [id,q] of Object.entries(g.nodes))if(q.kind==='exercise')add(id,q,k,'nodes.'+id,links[id])
  if(hashes[k+'-exercises'])read(k+'-exercises').exercises.forEach((q,i)=>add(q.id,q,k+'-exercises','exercises['+i+']',q.nodes))
}
const byId=new Map(rows.map(row=>[row.id,row]))
assert.equal(rows.length,3200)
assert.equal(byId.size,3200)
assert.equal(rows.filter(q=>q.stage==='小学').length,274)
assert.equal(rows.filter(q=>q.analysis).length,2903)
assert.equal(new Set(rows.map(q=>q.stem.replace(/\s/g,''))).size,3200)
const notes=JSON.parse(fs.readFileSync('personal/review.json','utf8'))
const trim=s=>s.replace(/\s+/g,' ').trim()
const split=(q)=>{
 const ans=q.answer.trim().replace(/[。.]$/,'')
 let stem=q.stem
 if(/[\\$]|如图|看图|图所示|下表|图中|据图|下图|示意图|图[甲乙丙丁\d]|图片/.test(stem))return
 if(q.type==='判断题'){
  const key=ans.match(/^(正确|错误|√|×|对|错)(?:[（(。，,]|$)/)?.[1];if(!key)return
  const prompt=trim(stem.replace(/^判断下列说法是否正确。正确的画“√”，错误的画“×”。/,'').replace(/^[（(]\d[）)]/,''))
  return {prompt,labels:['对','错'],answer:['正确','√','对'].includes(key)?'A':'B'}
 }
 if(!/^[A-D]$/.test(ans))return
 const parts=stem.split(/[（(]([ABCD])[）)]|([ABCD])(?:[．.、：:]|\s+)/).filter(x=>x!==undefined)
 const labels=[],prompt=trim(parts.shift())
 while(parts.length){
   if(parts.shift()!=='ABCD'[labels.length])return
   labels.push(trim(parts.shift()).replace(/[;；。]$/,''))
 }
 if(labels.length<3||labels.length>4||!labels['ABCD'.indexOf(ans)])return
 return {prompt,labels,answer:ans}
}

const courses=new Map(),items=[],keys=new Set()
const aliases=new Map([['math_1a_rjb_exe32','E-M02'],['math_1a_rjb_exe36','E-M11'],['math_1a_rjb_exe34','E-M01']])
const rewrite=new Map(fs.readFileSync('personal/rephrase.psv','utf8').trim().split(/\r?\n/).map(line=>[line.split(' ')[0],line.slice(line.indexOf(' ')+1)]))
assert.equal(rewrite.size,269)
const manualLevel={
  math_1a_rjb_exe3:1, math_1a_rjb_exe1:2, math_1a_rjb_exe2:3, math_1a_rjb_exe4:6,
  math_1a_rjb_exe5:14, math_1a_rjb_exe7:8, math_1a_rjb_exe17:11, math_1a_rjb_exe28:10,
  math_1a_rjb_exe29:9, math_1a_rjb_exe31:12, math_1a_rjb_exe39:5,
  math_1a_rjb_exe26:1, math_1a_rjb_exe13:2, math_1a_rjb_exe8:3, math_1a_rjb_exe19:4,
  math_1a_rjb_exe20:6, math_1a_rjb_exe11:7, math_1a_rjb_exe16:8, math_1a_rjb_exe18:9,
  math_1a_rjb_exe6:10, math_1a_rjb_exe21:11, math_1a_rjb_exe35:12, math_1a_rjb_exe37:13,
  math_1a_rjb_exe22:14, math_1a_rjb_exe23:15, math_1a_rjb_exe32:16, math_1a_rjb_exe36:17,
  math_1a_rjb_exe27:18, math_1a_rjb_exe24:19, math_1a_rjb_exe33:20, math_1a_rjb_exe34:21,
  math_1a_rjb_exe15:22, math_1a_rjb_exe12:24
}
const difficulty=(r,prompt,labels,kind)=>{
  if(kind==='transfer')return 20
  if(kind==='diagnostic')return 2
  if(manualLevel[r.id])return manualLevel[r.id]
  const load=prompt.length+Math.max(...labels.map(s=>s.length))
  const steps=(prompt.match(/[＋×÷+−]|(?<=\d)-(?=\d)/g)||[]).length
  const reasoning=/至少|至多|若|几种|几分之几|每隔|余数|恰好|求证|分成|比例尺|可能性|最少|最快|哪种情况下|不正确|错误的是|最多|平均每|打八五折/.test(prompt)
  return Math.min(24,1+4*(r.difficulty-1)+Math.min(8,Math.floor(load/6))+Math.max(0,steps-1)*4+
    (reasoning?4:0)+(labels.length===4?2:0)+(r.type==='判断题'?0:1))
}
function addCard(r,topic,hint,role,card,reason){
  assert.ok(!keys.has(r.id),r.id);keys.add(r.id)
  let course=courses.get(r.bookId)
  if(!course){
    course={...books.find(b=>b.id===r.bookId),points:[]}
    courses.set(course.id,course)
  }
  let point=course.points.find(p=>p.name===topic)
  if(!point){
    point={id:'K'+r.bookId+'_'+(course.points.length+1),subject:r.subject,unit:'U'+r.bookId,name:topic,prerequisites:[],demonstration:'text',order:course.points.length+1,guide:hint}
    course.points.push(point)
  }
  const {labels,answer,explanation}=card
  const prompt=rewrite.get(r.id)??card.prompt
  const compact=s=>s.normalize('NFKC').replace(/[\s，。？?：:（）()]/g,'')
  assert.notEqual(compact(prompt),compact(r.stem),r.id)
  if(!r.method)r.method='首批任务再编，保留旧档答键'
  if(rewrite.has(r.id))reason=notes[r.id]??r.method
  const norm=label=>label.normalize('NFKC').replace(/\s/g,'')
  assert.ok(prompt&&prompt.length<=56&&labels.length>=2&&labels.length<=4&&labels.every(v=>v&&v.length<=24)&&explanation&&explanation.length<=65,r.id+' '+JSON.stringify(card))
  assert.equal(new Set(labels.map(norm)).size,labels.length,r.id)
  assert.ok('ABCD'.slice(0,labels.length).includes(answer),r.id)
  const kind=role==='d'?'diagnostic':role?'transfer':'base',score=card.score??difficulty(r,card.prompt,labels,kind)
  const item={id:'Q_'+r.id,point:point.id,subject:r.subject,unit:point.unit,revision:notes[r.id]?2:1,evidenceId:aliases.get(r.id)??'E-'+r.id,
    kind,changedContext:kind==='transfer',family:role&&role!=='d'?point.id+'-'+role:point.id,priority:score,mailOrder:0,
    difficulty:kind==='transfer'?2:score<=8?1:score<=16?2:3,
    choices:labels.map((label,i)=>({id:'ABCD'[i],label})),prompt,answer,explanation,hint,requires:[],mustHave:[],
    source:'xgteacher-1.7.3/'+r.id,format:'single',diagram:'text',voice:'instructions-only',status:'personal',
    ref:{raw:r.id,book:r.bookId,chapter:r.chapterId,tag:r.name+' '+r.book,score,adapted:true,...(card.tag?{recipe:card.tag}:{})}}
  r.status=reason?'改造已接':'原题直用'
  r.reason=reason||'题干与答项含义不变，拆出选项或提供对错键，补充游戏讲解'
  r.card=item;r.topic=topic;items.push(item)
}
for(const type of ['adapt','objective']){
  let topic,hint
  for(const line of fs.readFileSync('personal/'+type+'.psv','utf8').trim().split(/\r?\n/)){
    if(line.startsWith('#')){[topic,hint]=line.slice(1).split('|');continue}
    const offset=line.indexOf(' '),[id,role]=line.slice(0,offset).split(':')
    const r=byId.get(id)
    assert.ok(r,'不存在的题号 '+id)
    const [key,explanation,newPrompt]=line.slice(offset+1).split('|')
    if(type==='objective'){
      const orig=split(r)
      assert.ok(orig,id)
      if(!notes[id])assert.equal(key,orig.answer,id)
      if(id==='physics_8a_rjb_exe1'){
        orig.prompt=orig.prompt.slice(0,-1)+'？';orig.labels[3]='河岸'
      }
      addCard(r,topic,hint,role,{...orig,answer:key,explanation},notes[id])
    }else{
      const labels=key.split('/').map(s=>s.replaceAll('／','/'))
      const prompt=newPrompt||trim(r.stem)
      const correct=labels[0]
      // Stable per-source placement. Neither UI order nor option length sets the answer.
      const at=parseInt(hash(id).slice(0,6),16)%labels.length
      labels.splice(at,0,labels.shift())
      const answer='ABCD'[labels.indexOf(correct)]
      const reason=notes[id]??'改写为自足的短问，复核答键、干扰项与讲解'
      addCard(r,topic,hint,role,{prompt,labels,answer,explanation},reason)
    }
  }
}
extend({rows,books,byId,courses,addCard})
supply({items,books,courses})
for(const row of rows)if(row.card)row.topic=courses.get(row.bookId).points.find(p=>p.id===row.card.point).name
const similar=new Map()
for(const r of rows){
  const norm=r.stem.normalize('NFKC').replace(/[\s，。；,.：:（）()!?？！、]/g,'').replace(/^(判断题|选择题|计算|判断正误|判断)/,'')
  if(norm.length>=8){const key=r.subject+norm;const list=similar.get(key)??[];list.push(r);similar.set(key,list)}
  const flags=r.flags=[]
  if(/如图|看图|图示|见图|[上右左右下该此]图|图中|图\s*[\d甲乙丙]|图所示|插图|读图|图表|下表|统计表|导游图|电路图|折线图|示意图|表中数据|连一连|连线|下列图形|下列各图|方格中|下列各幅图/.test(r.stem+' '+r.answer.slice(0,36)))flags.push('图表或连线依赖')
  if(/见教材|视图示|答案不唯一|言之有理|答案略|图略|略[。.]?$|按实际|因人而异|答案示例|根据教材|根据图片|示例答案|开放性/.test(r.answer))flags.push('答案需核')
  if(/(?:[（(]\s*[2-9]\s*[）)]|[？?].{2,}[？?]|[①-⑨]|分别|各为|各是多少)/s.test(r.stem))flags.push('多问或多项')
  if(/[$\\]|\\frac|\\begin|\\sqrt/.test(r.stem+r.answer))flags.push('公式排版')
  if(r.stem.length>56)flags.push('长题')
  if(!r.analysis)flags.push('缺原解析')
  if(!r.concepts.length)flags.push('缺原知识关联')
  if(notes[r.id])flags.push('专项复核')
  assert.ok(r.status,r.id)
}
for(const list of similar.values())if(list.length>1)for(const r of list){
  r.similar=list.filter(o=>o!==r).map(o=>o.id)
  r.flags.push('近似题干复核')
}
assert.ok(rows.filter(r=>r.stage==='小学'&&!r.card).every(r=>notes[r.id]),'小学未接入题需要明确的逐题结论')
const pack={version:'personal-1.7.3-5',attribution:'K12-KGraph · Hao Liang 等，经 xgteacher 1.7.3 整理，个人改编 · CC BY-NC-SA 4.0',
  courses:books.map(b=>courses.get(b.id)).filter(Boolean),items}
extendTransfer(pack)
let changed=0
for(const q of items){
  const before=JSON.stringify(q)
  clarify(q)
  if(before!==JSON.stringify(q))changed++
  const figure=aid(q)
  if(figure){
    assert.ok(!/undefined|NaN/.test(figure),q.id)
    q.ref.aid=figure
  }
}
console.log('题面、选项或解析调整',changed,'张，新增图示和关系式',items.filter(q=>q.ref.aid).length)
fs.mkdirSync(out,{recursive:true})
fs.writeFileSync(out+'/bank.json',JSON.stringify(pack))
fs.writeFileSync(out+'/hashes.json',JSON.stringify(hashes,null,2))
fs.copyFileSync(base+'LICENSE',out+'/LICENSE.txt')
writeLedger(rows,pack,books,out)
console.log('题库',pack.courses.length,'册',items.length,'张',Object.fromEntries(Object.keys(subjects).map(k=>[k,items.filter(q=>q.subject===subjects[k][0]).length])))
