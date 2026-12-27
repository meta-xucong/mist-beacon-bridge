import {readFileSync,existsSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import assert from 'node:assert/strict'
import {allQuestions,installLibrary} from '../src/domain/content.ts'
process.chdir(fileURLToPath(new URL('..',import.meta.url)))
const read=f=>readFileSync(f,'utf8')
const bank=JSON.parse(read('.local-bank/bank.json'))
installLibrary(bank)
const list=JSON.parse(read('.local-bank/ledger.json'))
const map=new Map(list.map(row=>[row.id,row]))
assert.equal(map.size,3200)
assert.equal(bank.courses.length,48)
assert.equal(list.filter(q=>q.card).length,3196)
assert.ok(list.every(q=>!('stem' in q)&&!('answer' in q)&&!('analysis' in q)&&!('concepts' in q)))
assert.equal(list.filter(q=>q.status==='合并'&&map.get(q.mergedInto)?.card).length,3)
assert.equal(list.filter(q=>q.status==='不纳入').length,1)
for(const course of bank.courses){
  const all=bank.items.filter(q=>q.ref.book===course.id&&q.kind==='base'&&!q.mailOrder)
  for(let rank=1;rank<=24;rank++){
    const groups=new Set(all.filter(q=>q.ref.rank===rank).map(q=>q.evidenceId))
    assert.ok(groups.size>=2,course.id+' '+rank)
  }
}
const inGame=new Set(bank.items.filter(q=>!q.ref.variant).map(q=>q.ref.raw))
for(const row of list){
  assert.equal(!!row.card,inGame.has(row.id))
  assert.ok(row.reason)
  if(row.card)assert.equal(row.status,'改造已接')
}
assert.deepEqual(new Set(bank.items.filter(q=>q.ref.book==='math_1a_rjb'&&q.kind==='base'&&!q.mailOrder).map(q=>q.ref.rank)),
  new Set(Array.from({length:24},(_,i)=>i+1)))
for(const q of bank.items){
  if(q.ref.variant){assert.ok(!map.has(q.ref.raw));continue}
  const r=map.get(q.ref.raw)
  assert.equal(q.prompt,r.card.prompt)
  assert.equal(q.answer,r.card.key[0])
  assert.equal(q.evidenceId,r.card.evidence)
  assert.equal(q.ref.book,r.bookId)
}
const ledger=read('dist/题库清册.html')
assert.equal(JSON.parse(ledger.match(/<script type="application\/json" id="source">([\s\S]*?)<\/script>/)[1]).length,3200)
assert.equal(ledger.split('</script>').length,3)
const csv=read('dist/题库明细.csv')
assert.equal(csv.charCodeAt(0),0xfeff)
const ids=html=>new Set(html.match(/Q_[a-z0-9_]+_rjb_[a-z0-9_]+/g)??[])
for(const [file,personal] of [['雾海灯塔队-个人题库.html',true],['wechat-personal/game.js',true],['雾海灯塔队.html',false],['wechat/game.js',false]]){
  const f='dist/'+file
  if(!personal&&!existsSync(f))continue
  assert.ok(!read(f).includes('xgteacher-self-study-skills/data/kgraph/'))
  const html=read(f)+(file==='wechat-personal/game.js'?read('dist/wechat-personal/lessons/game.js'):'')
  const packed=ids(html)
  const wanted=personal?new Set(bank.items.map(q=>q.id)):new Set()
  assert.equal(packed.size,wanted.size,file+' 题卡总数不一致');for(const id of wanted)assert.ok(packed.has(id),file+' '+id)
  assert.ok(!html.includes('id="source"'))
  const workshop=allQuestions.filter(q=>/^H(?:2[06]|33|41)_/.test(q.id))
  assert.equal(workshop.length,54)
  for(const q of workshop)assert.equal(html.includes(q.prompt),personal,file+' '+q.id)
  console.log(file,packed.size,'道原目录题 +',personal?workshop.length:0,'道自编题')
}
console.log('PASS 源题、计分卡、24站、清册与构建隔离')
